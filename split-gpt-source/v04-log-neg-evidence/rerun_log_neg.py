#!/usr/bin/env python3
"""GPT independent rerun entry: V04 LOG-SHA256.csv eleven destructive negatives + baseline.

Usage:
  python3 rerun_log_neg.py [--out DIR] [--keep-work]
Clones the public repo fresh (full clone, no reuse), checks out the fixed
baseline SHA, copies split-gpt-source/vpack17 into isolated case dirs,
tampers only LOG-SHA256.csv (content-tamper tampers a listed log file),
runs each case as an independent subprocess `python3 verify-hashes.py`,
and writes per-case raw logs + results.csv into --out (default ./rerun-out).
Exit 0 only if baseline + all eleven negatives match expected exit/diagnostic.
No repository files are modified; all work happens in a temp directory.
"""
import argparse, csv, hashlib, os, shutil, subprocess, sys, tempfile

REPO = "https://github.com/wjf981981-ops/dianshichengjin-downloads.git"
BASELINE = "8122193ea49a766c1f044b0fed5aa7accb31eda2"
CASES = [
    ("00-baseline", 0, "verify total=13 mismatch=0"),
    ("01-missing", 1, "MISMATCH LOG-SHA256.csv missing"),
    ("02-empty", 1, "MISMATCH LOG-SHA256.csv empty"),
    ("03-header-only", 1, "MISMATCH LOG-SHA256.csv row-count=0 expected=7"),
    ("04-delete-record", 1, "MISMATCH missing-record:logs/cleanclone-raw.log"),
    ("05-duplicate", 1, "MISMATCH duplicate:logs/cleanclone-raw.log"),
    ("06-extra", 1, "MISMATCH unexpected-path:extra.txt"),
    ("07-malformed-bytes", 1, "MISMATCH bad-bytes:logs/cleanclone-raw.log"),
    ("08-malformed-sha", 1, "MISMATCH bad-sha256:logs/cleanclone-raw.log"),
    ("09-content-tamper", 1, "MISMATCH logs/gate.stdout.log"),
    ("10-bad-header", 1, "MISMATCH LOG-SHA256.csv bad-header"),
    ("11-csv-malformed", 1, "MISMATCH malformed:logs/cleanclone-raw.log"),
]

def run(cmd, cwd=None):
    p = subprocess.run(cmd, cwd=cwd, capture_output=True, text=True)
    return p.returncode, p.stdout, p.stderr

def tamper(case, vdir):
    fp = os.path.join(vdir, "LOG-SHA256.csv")
    if case == "00-baseline":
        return
    if case == "01-missing":
        os.remove(fp); return
    raw = open(fp, encoding="utf-8").read()
    lines = raw.rstrip("\n").split("\n")
    if case == "02-empty":
        open(fp, "w").close()
    elif case == "03-header-only":
        open(fp, "w", encoding="utf-8").write(lines[0] + "\n")
    elif case == "04-delete-record":
        open(fp, "w", encoding="utf-8").write("\n".join([lines[0]] + lines[2:]) + "\n")
    elif case == "05-duplicate":
        open(fp, "w", encoding="utf-8").write(raw.rstrip("\n") + "\n" + lines[1] + "\n")
    elif case == "06-extra":
        open(fp, "w", encoding="utf-8").write(raw.rstrip("\n") + "\nextra.txt,1," + "0" * 64 + "\n")
    elif case == "07-malformed-bytes":
        p = lines[1].split(","); p[1] = "abc"; lines[1] = ",".join(p)
        open(fp, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    elif case == "08-malformed-sha":
        p = lines[1].split(","); p[2] = "zz" + p[2][2:]; lines[1] = ",".join(p)
        open(fp, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    elif case == "09-content-tamper":
        with open(os.path.join(vdir, "logs/gate.stdout.log"), "ab") as f:
            f.write(b"TAMPER\n")
    elif case == "10-bad-header":
        lines[0] = "path,bytes,sha"
        open(fp, "w", encoding="utf-8").write("\n".join(lines) + "\n")
    elif case == "11-csv-malformed":
        lines[1] = lines[1] + ",extra-field"
        open(fp, "w", encoding="utf-8").write("\n".join(lines) + "\n")

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--out", default="rerun-out")
    ap.add_argument("--keep-work", action="store_true")
    a = ap.parse_args()
    out = os.path.abspath(a.out); os.makedirs(out, exist_ok=True)
    work = tempfile.mkdtemp(prefix="v04-log-neg-")
    rows = []
    try:
        repo = os.path.join(work, "repo")
        rc, so, se = run(["git", "clone", REPO, repo])
        open(os.path.join(out, "cleanclone-clone.log"), "w").write(
            f"$ git clone {REPO} <tmp>/repo\nexit={rc}\n--- stdout ---\n{so}--- stderr ---\n{se}")
        assert rc == 0, "clone failed"
        rc, so, se = run(["git", "-C", repo, "checkout", "--detach", BASELINE])
        open(os.path.join(out, "cleanclone-checkout.log"), "w").write(
            f"$ git checkout --detach {BASELINE}\nexit={rc}\n--- stdout ---\n{so}--- stderr ---\n{se}")
        assert rc == 0, "checkout failed"
        rc, head, se = run(["git", "-C", repo, "rev-parse", "HEAD"])
        rc2, status, se2 = run(["git", "-C", repo, "status", "--porcelain"])
        open(os.path.join(out, "cleanclone-head-status.log"), "w").write(
            f"baseline={BASELINE}\nHEAD={head.strip()}\nmatch={head.strip() == BASELINE}\n"
            f"rev_parse_exit={rc}\nstatus_exit={rc2}\n"
            f"status_porcelain_lines={len([l for l in status.splitlines() if l])}\n"
            f"--- rev-parse stderr ---\n{se}--- status stdout ---\n{status}--- status stderr ---\n{se2}")
        if rc != 0:
            raise SystemExit(f"FAIL-CLOSED git rev-parse HEAD exit={rc}: {se.strip()}")
        if rc2 != 0:
            raise SystemExit(f"FAIL-CLOSED git status --porcelain exit={rc2}: {se2.strip()}")
        assert head.strip() == BASELINE and not status.strip()
        src = os.path.join(repo, "split-gpt-source/vpack17")
        for name, exp_exit, exp_diag in CASES:
            cdir = os.path.join(work, "case-" + name)
            vdir = os.path.join(cdir, "vpack17")
            shutil.copytree(src, vdir)
            tamper(name, vdir)
            rc, so, se = run([sys.executable, "verify-hashes.py"], cwd=vdir)
            log = (f"case={name}\ncommand={sys.executable} verify-hashes.py\n"
                   f"cwd=<isolated>/case-{name}/vpack17\nexit={rc}\n"
                   f"expected_exit={exp_exit}\nexpected_diagnostic={exp_diag}\n"
                   f"--- stdout ---\n{so}--- stderr ---\n{se}")
            lname = f"case-{name}.log"
            open(os.path.join(out, lname), "w", encoding="utf-8").write(log)
            found = exp_diag in (so + se)
            ok = (rc == exp_exit and found)
            rows.append([name, "python3 verify-hashes.py", exp_exit, rc, exp_diag,
                         str(found).lower(), "PASS" if ok else "FAIL", "logs/" + lname,
                         hashlib.sha256(log.encode()).hexdigest()])
            print(name, "exit", rc, "PASS" if ok else "FAIL")
        with open(os.path.join(out, "results.csv"), "w", newline="") as f:
            w = csv.writer(f)
            w.writerow(["case", "command", "expected_exit", "actual_exit",
                        "expected_diagnostic", "diagnostic_found", "result", "log", "log_sha256"])
            w.writerows(rows)
        passed = sum(1 for r in rows if r[6] == "PASS")
        print(f"total={len(rows)} pass={passed} fail={len(rows)-passed}")
        return 0 if passed == len(rows) else 1
    finally:
        if not a.keep_work:
            shutil.rmtree(work, ignore_errors=True)
        else:
            print("work kept at", work)

if __name__ == "__main__":
    sys.exit(main())
