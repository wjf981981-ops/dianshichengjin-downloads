#!/usr/bin/env python3
"""V10 clean-clone rerun entry (fail-closed, read-only).

--self-test: verify this package honestly reports known gaps; exit 0
  means reporting logic works, NOT that V10 passes.
--clone-dir DIR: read-only check an existing clean clone for generator
  inputs / dependency declaration; any missing item -> FAIL, exit 1.
No cloning, no network, no writes in either mode.
"""
import argparse, json, os, sys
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
def self_test(evidence_dir):
    ok = True
    refs = json.load(open(os.path.join(evidence_dir, "REFERENCES.json")))
    if refs.get("parent") != "f63747581e6923d7c433d5223711ffd9bb418c5b":
        print("FAIL parent binding"); ok = False
    else:
        print("PASS parent binding f6374758")
    s = json.load(open(os.path.join(evidence_dir, "mapping834", "834-mapping-summary.json")))
    if sum(s["strict"].values()) != 834 or sum(s["historical"].values()) != 834:
        print("FAIL 834 totals"); ok = False
    else:
        print("PASS 834 dual totals 834/834 strict BLOCKED=745")
    doc = open(os.path.join(evidence_dir, "v10", "V10-REPRODUCE.md")).read()
    for needle in ["split-deep/app", "audit-fail-fix", "package.json", "BLOCKED", "1.0.89"]:
        if needle not in doc:
            print("FAIL reproduce doc missing", needle); ok = False
    print("PASS reproduce doc gap list present")
    for level, msg in GAPS:
        print(level, msg)
    print("V10 NOT CLOSED - NO-GO")
    return 0 if ok else 1
def check_clone(clone):
    fails = 0
    for rel in ["split-deep/app", "split-deep2/app", "audit-fail-fix", "package.json"]:
        if os.path.exists(os.path.join(clone, rel)):
            print("PASS present", rel)
        else:
            print("FAIL missing in clean clone", rel); fails += 1
    for level, msg in GAPS:
        print(level, msg)
    print("V10 NOT CLOSED - NO-GO")
    return 1 if fails else 1  # gaps remain BLOCKED even if inputs appear; needs new SHA rerun
if __name__ == "__main__":
    ap = argparse.ArgumentParser()
    ap.add_argument("--self-test", action="store_true")
    ap.add_argument("--clone-dir")
    ap.add_argument("--evidence-dir", default=os.path.dirname(os.path.dirname(os.path.abspath(__file__))))
    a = ap.parse_args()
    if a.clone_dir:
        sys.exit(check_clone(a.clone_dir))
    sys.exit(self_test(a.evidence_dir))
