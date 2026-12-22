#!/usr/bin/env python3
"""V10 reproduce gate: fresh full clone, checkout baseline, inventory
generators/inputs/deps, run probes, verify HASHES, negative tests.
Exit 0 only if every item PASS; raw logs always written to --out."""
import argparse, csv, hashlib, json, os, shutil, subprocess, sys, tempfile

BASE = "8e831bf9387c0915377b1dc1798beefd52ab0761"
REPO = "https://github.com/wjf981981-ops/dianshichengjin-downloads.git"
ap = argparse.ArgumentParser()
ap.add_argument("--out", default="rerun-out")
ap.add_argument("--clone", default="", help="existing clone (skip fresh clone)")
ap.add_argument("--baseline", default=BASE)
a = ap.parse_args()
OUT = os.path.abspath(a.out); os.makedirs(OUT, exist_ok=True)
items = []
def log(name, text):
    open(os.path.join(OUT, name), "w").write(text)
def run(name, cmd, cwd=None, timeout=300):
    try:
        r = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True, timeout=timeout)
        rc, out = r.returncode, r.stdout + r.stderr
    except subprocess.TimeoutExpired as e:
        rc, out = 124, (e.stdout or b"").decode(errors="replace") + "\nTIMEOUT"
    log(name, f"$ {' '.join(cmd)}\nexit={rc}\n{out}")
    return rc, out
def item(name, ok, detail):
    items.append({"item": name, "result": "PASS" if ok else "FAIL", "detail": detail})
    print(("PASS " if ok else "FAIL ") + name + " " + detail)

clone = a.clone
if not clone:
    clone = os.path.join(tempfile.mkdtemp(prefix="v10-clone-"), "repo")
    rc, _ = run("cleanclone-clone.log", ["git", "clone", REPO, clone], timeout=1800)
    if rc != 0:
        item("clean_clone", False, f"clone exit={rc}"); sys.exit(1)
    rc, _ = run("cleanclone-checkout.log",
                ["git", "-C", clone, "checkout", "--detach", a.baseline])
    if rc != 0:
        item("clean_clone_checkout", False, f"exit={rc}"); sys.exit(1)
else:
    log("cleanclone-clone.log", "existing clone supplied via --clone (not fresh)\n")
rc1, head = run("cleanclone-head.log", ["git", "-C", clone, "rev-parse", "HEAD"])
rc2, status = run("cleanclone-status.log", ["git", "-C", clone, "status", "--porcelain"])
head = head.strip().splitlines()[-1].strip() if head.strip() else ""
status_lines = [l for l in status.splitlines()[2:] if l.strip()]
item("head_match", rc1 == 0 and head == a.baseline, f"head={head} rev_parse_exit={rc1}")
item("status_clean", rc2 == 0 and not status_lines,
     f"status_exit={rc2} porcelain_lines={len(status_lines)}")

gens = ["split-deep2-source/build-deep2.cjs", "split-gpt-source/build-gpt.cjs",
        "split-deep2-source/vpack/build-vpack.cjs"]
item("generators_present", all(os.path.exists(os.path.join(clone, g)) for g in gens),
     ",".join(gens))
inputs = {"split-deep/app": "split-deep/app", "split-deep2/app": "split-deep2/app",
          "audit-fail-fix": "audit-fail-fix"}
missing = [k for k, v in inputs.items() if not os.path.exists(os.path.join(clone, v))]
item("generator_inputs_in_repo", not missing, "missing=" + ",".join(missing))
pkgs = [p for p in ["split-gpt-source/package.json", "split-deep2-source/package.json"]
        if os.path.exists(os.path.join(clone, p))]
item("deps_declared", bool(pkgs), "package_json=" + (",".join(pkgs) or "none")
     + " acorn/playwright-core resolved from local HOME paths in scripts")

sg = os.path.join(clone, "split-gpt-source")
probes = [("probe-boundaries", ["node", "tests/probe-boundaries.cjs"]),
          ("probe-main", ["node", "tests/probe-main.cjs", "app/main/app.js"]),
          ("probe-db", ["node", "tests/probe-db.cjs"]),
          ("probe-equiv", ["node", "tests/probe-equiv.cjs"]),
          ("probe-renderer", ["node", "tests/probe-renderer.cjs"])]
for name, cmd in probes:
    rc, _ = run(f"{name}.log", cmd, cwd=sg, timeout=120)
    item(name, rc == 0, f"exit={rc}")

rows = list(csv.DictReader(open(os.path.join(sg, "HASHES.csv"))))
bad = 0
for r in rows:
    f = os.path.join(sg, r["path"])
    if not (os.path.exists(f) and os.path.getsize(f) == int(r["bytes"])
            and hashlib.sha256(open(f, "rb").read()).hexdigest() == r["sha256"]):
        bad += 1
log("hashes-verify.log", f"rows={len(rows)} mismatch={bad}\n")
item("split_gpt_hashes", bad == 0, f"rows={len(rows)} mismatch={bad}")

# negative tests against a copy of this evidence manifest format
neg = []
src = os.path.join(os.path.dirname(os.path.abspath(__file__)), "HASHES.csv")
cases = ["baseline", "missing", "empty", "header-only", "delete-record",
         "duplicate", "extra", "bad-header", "malformed"]
for case in cases:
    d = tempfile.mkdtemp(prefix="v10-neg-")
    pack = os.path.dirname(os.path.abspath(__file__))
    shutil.copytree(pack, d, dirs_exist_ok=True)
    hp = os.path.join(d, "HASHES.csv")
    if case == "missing": os.remove(hp)
    elif case == "empty": open(hp, "w").close()
    elif case == "header-only": open(hp, "w").write("path,bytes,sha256\n")
    elif case == "bad-header":
        t = open(hp).read().replace("path,bytes,sha256", "x,y,z", 1); open(hp, "w").write(t)
    elif case in ("delete-record", "duplicate", "extra", "malformed"):
        lines = open(hp).read().splitlines()
        if case == "delete-record": lines = lines[:-1]
        elif case == "duplicate": lines = lines + [lines[1]]
        elif case == "extra": lines = lines + ["extra.txt,1," + "0" * 64]
        else: lines = lines + ['"unclosed,1,2']
        open(hp, "w").write("\n".join(lines) + "\n")
    rc, out = run(f"neg-{case}.log", [sys.executable, "verify-hashes.py"], cwd=d)
    ok = (rc == 0) if case == "baseline" else (rc == 1 and "MISMATCH" in out)
    neg.append({"case": case, "exit": rc, "result": "PASS" if ok else "FAIL"})
item("negative_tests", all(n["result"] == "PASS" for n in neg),
     f"{sum(n['result']=='PASS' for n in neg)}/{len(neg)}")

summary = {"gate": "V10", "baseline_sha": a.baseline, "items": items,
           "negative": neg,
           "pass": sum(i["result"] == "PASS" for i in items), "total": len(items)}
json.dump(summary, open(os.path.join(OUT, "SUMMARY.json"), "w"), indent=1)
print(f"total={summary['total']} pass={summary['pass']} fail={summary['total']-summary['pass']}")
sys.exit(0 if summary["pass"] == summary["total"] else 1)
