#!/usr/bin/env python3
"""V10 true clean-clone rerun entry (F10-REPRO-04, fail-closed).

Modes:
  --self-test [--evidence-dir DIR]
      Verify this package honestly reports known gaps; exit 0 means the
      reporting logic works, NOT that V10 passes.
  --clone-dir DIR [--expected-sha SHA] [--evidence-subdir PATH]
      Read-only check of an existing clone: git repo, HEAD exactly the
      fixed SHA, working tree clean (porcelain empty incl. untracked),
      generator inputs / dependency declaration present, then EXECUTE
      the runnable tests found in the clone (evidence probe wrapper +
      HASHES dual verify) and report their real exit codes.
  --clone-url URL --dest DIR [--expected-sha SHA]
      True clean clone: git clone URL into a fresh DEST (must not
      exist), checkout --detach the fixed SHA, then the same checks
      as --clone-dir. This is the only mode that writes, and only
      into the explicitly given DEST.

Exit codes: 0 only for --self-test success. Clone modes exit 1 if any
FAIL or BLOCKED gap remains (gaps are never silently passed), 2 on
usage/setup errors. Known V10 gaps (generator inputs, dependency
declaration, HOME deps, probe BLOCKEDs, three-edition/real-device,
834 BLOCKED 745) keep clone modes nonzero until fixed in a new SHA
and independently rerun.
"""
import argparse, json, os, subprocess, sys

FIXED_SHA = "4a6d3a87828a2c3833d334c7b1d0bb60db8aa915"  # joint-regression-fix7
EVIDENCE_SUBDIR = "split-gpt-source/joint-regression-fix7-evidence"
GAPS = [
    ("FAIL", "generator inputs not in repo: split-deep/app split-deep2/app audit-fail-fix"),
    ("FAIL", "build-gpt.cjs not independently rebuildable in repo"),
    ("FAIL", "no package.json; acorn/playwright-core via HOME local path"),
    ("FAIL", "tests/build HOME dependency 6 places; source not replaced"),
    ("BLOCKED", "probe-equiv needs external original db.js (exit=2)"),
    ("BLOCKED", "patched probe-renderer needs locked playwright/chromium (exit=2)"),
    ("BLOCKED", "three-edition packaging/real-device not done; classic 1.0.89 banned"),
    ("BLOCKED", "834 BLOCKED 745 unclosed"),
]
INPUTS = ["split-deep/app", "split-deep2/app", "audit-fail-fix",
          "build-gpt.cjs", "package.json"]
# runnable tests inside a clone, relative to evidence subdir:
# (label, argv template with {E}=evidence dir, {CLONE}=clone root)
RUNNABLE = [
    ("evidence probe wrapper", ["node", "{E}/run-probes.cjs", "{E}"]),
    ("hashes verify python", [sys.executable, "{E}/verify-hashes.py", "{E}"]),
    ("hashes verify node", ["node", "{E}/verify-hashes.cjs", "{E}"]),
]

def diag(argv, status, signal, error, stdout, stderr):
    return ("DIAG command=%r args=%r status=%r signal=%r error=%r "
            "stdout=%r stderr=%r" % (argv[0] if argv else None,
            list(argv[1:]) if argv else [], status, signal, error,
            stdout, stderr))

def run(argv, cwd=None, timeout=300):
    # F10-FIX14-WIN-01: explicit utf-8 decoding (Windows default
    # locale encoding must never decide), full diagnostics on
    # any subprocess failure (command/args/status/signal/error/
    # stdout/stderr), never a bare opaque failure.
    try:
        p = subprocess.run(argv, cwd=cwd, capture_output=True,
                           text=True, encoding="utf-8",
                           errors="replace", timeout=timeout)
        out = (p.stdout or "") + (p.stderr or "")
        if p.returncode != 0:
            sig = -p.returncode if p.returncode < 0 else None
            out += "\n" + diag(argv, p.returncode, sig, None,
                                p.stdout or "", p.stderr or "")
        return p.returncode, out
    except Exception as e:  # missing binary, timeout, ...
        return 127, diag(argv, None, None,
                         "%s: %s" % (type(e).__name__, e), "", "")

DIAG_FIELDS = ("DIAG command=", " args=", " status=", " signal=",
               " error=", " stdout=", " stderr=")

def diag_complete(out):
    # F10-FIX17-PROBE-01: diagCompleteOk locks this actual
    # logic (splitlines/pos/line.find(field, pos)/advance).
    # F10-FIX16-DIAG-01: a DIAG counts as present ONLY when all
    # seven fields appear, in order, on one line. A lone
    # "DIAG command=" substring (e.g. inside an untracked file
    # name in porcelain output) never suppresses the append.
    for line in (out or "").splitlines():
        pos = 0
        for field in DIAG_FIELDS:
            i = line.find(field, pos)
            if i < 0:
                break
            pos = i + len(field)
        else:
            return True
    return False

def fail_full(fail, msg, argv, rc, out):
    # F10-FIX15-DIAG-01 retained: every subprocess failure
    # branch prints the COMPLETE out untruncated (never
    # last-line-only, never a fixed-length slice).
    # F10-FIX16-DIAG-01: append the full seven-field DIAG
    # unless diag_complete() confirms all seven fields are
    # already present; incomplete output (including a spoofed
    # "DIAG command=" in a file name) unconditionally gets the
    # complete DIAG appended, so the final output always
    # carries command/args/status/signal/error/stdout/stderr.
    fail(msg)
    if out:
        sys.stdout.write(out if out.endswith("\n") else out + "\n")
    if not diag_complete(out or ""):
        sig = -rc if isinstance(rc, int) and rc < 0 else None
        print(diag(argv, rc, sig,
                   "unexpected output; full output printed above",
                   out or "", ""))

def git(clone, *args):
    return run(["git", "-C", clone] + list(args), timeout=120)

def self_test(evidence_dir):
    ok = True
    refs = json.load(open(os.path.join(evidence_dir, "REFERENCES.json"),
                          encoding="utf-8"))
    if refs.get("parent") != FIXED_SHA:
        print("FAIL parent binding"); ok = False
    else:
        print("PASS parent binding", FIXED_SHA[:8])
    sib = refs.get("sibling_negative", {})
    if sib.get("sha") != "e3d4f6a4078a526a182988c2de0b7ccd172e35e1" or sib.get("parent") != "e4d0c159754bd4293ea608daa5857317135ce895":
        print("FAIL sibling binding"); ok = False
    else:
        print("PASS sibling binding e3d4f6a4")
    for key, sha, label in [("jointfix6_sibling_negative", "c1ceb8e3dbfc1d1f0a7049c0713b75ef1701b839", "c1ceb8e3"),
                            ("jointfix5_sibling_negative", "427d1183cc8ca66831d8593044256220b54d39f2", "427d1183"),
                            ("jointfix4_sibling_negative", "2b1715332d4a127162095831cc6a2e1a4f36e9cb", "2b171533"),
                            ("jointfix3_sibling_negative", "92265df8de99ea18e7b9a4403595d008b8938956", "92265df8"),
                            ("jointfix2_sibling_negative", "f912f6c717f8a8dbba1790bb6063ce15462e3c6a", "f912f6c7"),
                            ("jointfix1_sibling_negative", "70c81de4e400b0231a5daeab98abf37fa0db0ac3", "70c81de4"),
                            ("joint_sibling_negative", "c6a68d8439dcbbb9b5bf6c1d9482d5491b76bfa9", "c6a68d84"),
                            ("fix18_sibling_negative", "35ee8d2567429d1756e04cf7424ef497fbacfffa", "35ee8d25"),
                            ("fix17_sibling_negative", "96468b80a0b92781177d190f6dc63c484b1d0b3d", "96468b80"),
                            ("fix16_sibling_negative", "5dfd1f6594ce818d28715c9a1f073bf82658a274", "5dfd1f65"),
                            ("fix15_sibling_negative", "075b98d1ef60e469006b3986936f60570b94f798", "075b98d1"),
                            ("fix14_sibling_negative", "4f86cfb886810d0e98e67249eb8b5250c96fa277", "4f86cfb8"),
                            ("fix13_sibling_negative", "7d2814b6fcfd3790f7589cddccf1723c7134b030", "7d2814b6"),
                            ("fix12_sibling_negative", "9df4d098eeb904ede2c0cedeb31e94314593c117", "9df4d098"),
                            ("fix11_sibling_negative", "bf0a93c1760f9020807088ee4219d3050345c9f3", "bf0a93c1"),
                            ("fix10_sibling_negative", "e4764b07ed0e81067c3e8444b5ddec5c998dada3", "e4764b07"),
                            ("fix9_sibling_negative", "3b6523f4c2c5d37483140fa55cb3719f75e9867b", "3b6523f4"),
                            ("fix8_sibling_negative", "5c9fc8dea1aab4465bd061504a42625650c4fa05", "5c9fc8de"),
                            ("fix7_sibling_negative", "c4bf09130645c95f02ea3a3a2ebc3ba3291b3618", "c4bf0913"),
                            ("fix6_sibling_negative", "66ac0c2515727eaacd36cf473a20fb9bfd4a39a0", "66ac0c25"),
                            ("fix5_sibling_negative", "9ad9e068e7baaaeee08937d80379072eef370ba1", "9ad9e068"),
                            ("fix4_sibling_negative", "af35c1e3b18c2d9cc500c798e4566f0cfaee6408", "af35c1e3"),
                            ("fix3_sibling_negative", "de6f1f956656edc3794c7131b1dd964097ccdeeb", "de6f1f95"),
                            ("fix2_sibling_negative", "29dfbc43d2565df206151c511de61e76ad547347", "29dfbc43"),
                            ("fix1_sibling_negative", "bb7790d5302a732af900f3e4eedc635712c47089", "bb7790d5"),
                            ("fix28_sibling_negative", "ca1d8a6cfba5f977813078b7619a10f802331fd4", "ca1d8a6c")]:
        if refs.get(key, {}).get("sha") != sha:
            print("FAIL sibling binding", label); ok = False
        else:
            print("PASS sibling binding", label)
    jr = refs.get("joint_regression", {})
    exp_base = [("U04", "b59e00810ef498c689b4764f8aeb8b99cca0a31d", 51593712131),
                ("M03", "3e271d76443d16a3f67d992bb1f29e77ac173530", 51686634906),
                ("S06", "1c225a473fc590cc1f150503fa8092910e20044f", 51702638894),
                ("V09-full", "f63747581e6923d7c433d5223711ffd9bb418c5b", 51772054944),
                ("V10", "d0e790b118dc4a4060f5023b9232cc098f08422c", 51806849372)]
    got_base = [(b.get("stage"), b.get("sha"), b.get("audit_run_id"))
                for b in jr.get("baselines", [])]
    if got_base != exp_base:
        print("FAIL joint baselines exact"); ok = False
    else:
        print("PASS joint baselines five exact")
    if [c[:5] for c in jr.get("cases", [])] != ["JR-01", "JR-02", "JR-03", "JR-04", "JR-05"]:
        print("FAIL joint cases JR-01..05"); ok = False
    else:
        print("PASS joint cases JR-01..05")
    import hashlib as _hl
    _canon = json.dumps(
        [{"audit_run_id": b.get("audit_run_id"), "sha": b.get("sha"),
          "stage": b.get("stage")} for b in jr.get("baselines", [])],
        separators=(",", ":"), sort_keys=True)
    if _hl.sha256(_canon.encode("utf-8")).hexdigest() != \
            "62b79567f82e47e9dde3b7ecf5d6f36ac9768171382cb1e7c50489a314a702da" or \
            jr.get("evidence_sha256") != \
            "62b79567f82e47e9dde3b7ecf5d6f36ac9768171382cb1e7c50489a314a702da":
        print("FAIL joint evidence sha256 fixed"); ok = False
    else:
        print("PASS joint evidence sha256 fixed")
    if "does NOT substitute" not in jr.get("synthetic_note", ""):
        print("FAIL synthetic-not-substitute note"); ok = False
    else:
        print("PASS synthetic does NOT substitute real materials")
    s = json.load(open(os.path.join(evidence_dir, "mapping834",
                                    "834-mapping-summary.json"),
                       encoding="utf-8"))
    if sum(s["strict"].values()) != 834 or sum(s["historical"].values()) != 834 \
            or s["strict"].get("BLOCKED") != 745:
        print("FAIL 834 totals"); ok = False
    else:
        print("PASS 834 dual totals 834/834 strict BLOCKED=745")
    doc = open(os.path.join(evidence_dir, "v10", "V10-REPRODUCE.md"),
               encoding="utf-8").read()
    for needle in ["历史编号保留",
                   "F10-FIX10-DOC-01 已由 v10-fix11 修复关闭",
                   "F10-FIX9-DOC-01 已由 v10-fix10 修复关闭",
                   "F10-FIX8-IDENTITY-01 与 F10-FIX8-DOC-01 已由 v10-fix9 修复关闭",
                   "F10-FIX7-IDENTITY-01 与 F10-FIX7-DOC-01 已由 v10-fix8 修复关闭"]:
        if needle not in doc:
            print("FAIL reproduce doc missing", needle); ok = False
    DOC_BANNED_CANONICAL = ["结论", "状态", "NO-GO", "未闭合", "FAIL", "BLOCKED",
                   "当前阻塞", "唯一阻塞", "待修复", "阻塞", "未关闭",
                   "未解决", "已通过", "签字", "放行", "禁装", "PASS",
                   "UNTESTED", "EXPECTED_REJECTION", "sole blocker",
                   "current blocker", "status", "conclusion", "unclosed",
                   "pending", "not closed", "V10 NOT CLOSED"]
    if refs.get("doc_banned_canonical") != DOC_BANNED_CANONICAL:
        print("FAIL doc_banned_canonical exact content/count/order"); ok = False
    else:
        print("PASS doc_banned_canonical exact", len(DOC_BANNED_CANONICAL))
    for banned in DOC_BANNED_CANONICAL:
        if banned.lower() in doc.lower():
            print("FAIL reproduce doc status wording present", banned); ok = False
    print("PASS reproduce doc history-only, no status wording")
    for level, msg in GAPS:
        print(level, msg)
    print("V10 NOT CLOSED - NO-GO")
    return 0 if ok else 1

def check_clone(clone, expected_sha, evidence_subdir):
    fails = 0
    def fail(msg):
        nonlocal fails; fails += 1; print("FAIL", msg)
    if not os.path.isdir(clone):
        print("FAIL clone dir missing", clone)
        print("V10 NOT CLOSED - NO-GO"); return 1
    rc, out = git(clone, "rev-parse", "--is-inside-work-tree")
    if rc != 0 or out.strip() != "true":
        fail_full(fail, "not a git work tree: " + clone,
                  ["git", "-C", clone, "rev-parse",
                   "--is-inside-work-tree"], rc, out)
        print("V10 NOT CLOSED - NO-GO"); return 1
    print("PASS git work tree")
    rc, head_out = git(clone, "rev-parse", "HEAD")
    head = head_out.strip() if rc == 0 else ""
    if rc != 0 or head != expected_sha:
        fail_full(fail, "HEAD %s != fixed SHA %s"
                  % (head or "?", expected_sha),
                  ["git", "-C", clone, "rev-parse", "HEAD"],
                  rc, head_out)
    else:
        print("PASS HEAD exact fixed SHA", expected_sha)
    rc, porc = git(clone, "status", "--porcelain")
    if rc != 0 or porc.strip():
        fail_full(fail, "working tree not clean (porcelain)",
                  ["git", "-C", clone, "status", "--porcelain"],
                  rc, porc)
    else:
        print("PASS clean working tree (porcelain empty)")
    for rel in INPUTS:
        if os.path.exists(os.path.join(clone, rel)):
            print("PASS present", rel)
        else:
            fail("missing in clean clone " + rel)
    # dependency declaration content check when package.json exists
    pkg = os.path.join(clone, "package.json")
    if os.path.isfile(pkg):
        try:
            deps = {}
            data = json.load(open(pkg, encoding="utf-8"))
            for k in ("dependencies", "devDependencies"):
                deps.update(data.get(k, {}))
            for need in ("acorn", "playwright-core"):
                if need in deps:
                    print("PASS dependency declared", need, deps[need])
                else:
                    fail("dependency not declared in package.json: " + need)
        except Exception as e:
            fail("package.json unreadable: " + str(e))
    # execute runnable tests actually present in the clone
    ev = os.path.join(clone, evidence_subdir)
    ran = 0
    for label, tmpl in RUNNABLE:
        argv = [a.format(E=ev, CLONE=clone) for a in tmpl]
        script = argv[1]
        if not os.path.isfile(script):
            fail("runnable test missing: %s (%s)" % (label, script))
            continue
        rc, out = run(argv, cwd=clone)
        ran += 1
        if rc == 0:
            print("PASS executed %s exit=0" % label)
        else:
            fail_full(fail, "executed %s exit=%d" % (label, rc),
                      argv, rc, out)
    if ran == 0:
        fail("no runnable tests executed")
    for level, msg in GAPS:
        print(level, msg)
    print("V10 NOT CLOSED - NO-GO")
    # gaps remain FAIL/BLOCKED: nonzero even if every check above passed
    return 1

def clone_fresh(url, dest, expected_sha, evidence_subdir):
    if os.path.exists(dest):
        print("FAIL dest already exists (refusing to reuse):", dest)
        print("V10 NOT CLOSED - NO-GO"); return 2
    argv = ["git", "clone", "--no-local", url, dest]
    rc, out = run(argv, timeout=1800)
    if rc != 0:
        fail_full(lambda m: print("FAIL", m),
                  "git clone exit=%d" % rc, argv, rc, out)
        print("V10 NOT CLOSED - NO-GO"); return 1
    print("PASS git clone --no-local ->", dest)
    rc, out = git(dest, "checkout", "--detach", expected_sha)
    if rc != 0:
        fail_full(lambda m: print("FAIL", m),
                  "checkout fixed SHA exit=%d" % rc,
                  ["git", "-C", dest, "checkout", "--detach",
                   expected_sha], rc, out)
        print("V10 NOT CLOSED - NO-GO"); return 1
    print("PASS checkout --detach", expected_sha)
    return check_clone(dest, expected_sha, evidence_subdir)

if __name__ == "__main__":
    for _stream in (sys.stdout, sys.stderr):
        try:
            _stream.reconfigure(encoding="utf-8", errors="replace")
        except Exception:
            pass
    ap = argparse.ArgumentParser()
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--clone-dir")
    ap.add_argument("--clone-url")
    ap.add_argument("--dest")
    ap.add_argument("--expected-sha", default=FIXED_SHA)
    ap.add_argument("--evidence-subdir", default=EVIDENCE_SUBDIR)
    ap.add_argument("--evidence-dir",
                    default=os.path.dirname(os.path.dirname(
                        os.path.abspath(__file__))))
    a = ap.parse_args()
    if a.clone_url:
        if not a.dest:
            print("FAIL --clone-url requires --dest"); sys.exit(2)
        sys.exit(clone_fresh(a.clone_url, a.dest, a.expected_sha,
                             a.evidence_subdir))
    if a.clone_dir:
        sys.exit(check_clone(a.clone_dir, a.expected_sha,
                             a.evidence_subdir))
    sys.exit(self_test(a.evidence_dir))
