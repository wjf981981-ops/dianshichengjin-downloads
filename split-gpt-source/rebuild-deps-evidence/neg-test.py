#!/usr/bin/env python3
import argparse, pathlib, shutil, subprocess, sys, tempfile, os
ap=argparse.ArgumentParser(); ap.add_argument("--root",required=True); a=ap.parse_args()
root=pathlib.Path(a.root)
def gate(r): return subprocess.run([sys.executable,str(r/"split-gpt-source/rebuild-deps-evidence/gate-rebuild-deps.py"),"--root",str(r)],capture_output=True,text=True).returncode
cases=[]
def case(name,fn,expect_fail=True):
    with tempfile.TemporaryDirectory() as td:
        r=pathlib.Path(td)/"repo"
        for d in ["audit-fail-fix-source","split-gpt-source","split-deep2-source"]:
            src=root/d
            if d=="split-deep2-source":
                (r/d/"app").mkdir(parents=True); (r/d/"tests").mkdir(parents=True)
            else: shutil.copytree(src,r/d,ignore=shutil.ignore_patterns("app","tests","vpack*","*-evidence"))
        # evidence dir was excluded by *-evidence; copy it back
        shutil.copytree(root/"split-gpt-source/rebuild-deps-evidence",r/"split-gpt-source/rebuild-deps-evidence")
        if fn: fn(r)
        rc=gate(r); ok=(rc!=0) if expect_fail else (rc==0)
        cases.append(ok); print(("PASS " if ok else "FAIL ")+name+f" gate_exit={rc}")
case("baseline",None,expect_fail=False)
case("tamper-audit-input",lambda r:(r/"audit-fail-fix-source/database/CTX.md").write_text("x",encoding="utf-8"))
case("delete-vendor-acorn",lambda r:(r/"split-gpt-source/vendor/acorn/dist/acorn.js").unlink())
case("tamper-manual-probe",lambda r:(r/"split-gpt-source/rebuild-inputs/manual-tests/probe-boundaries.cjs").write_text("x",encoding="utf-8"))
case("home-fallback-reintroduced",lambda r:(r/"split-gpt-source/build-gpt.repo.cjs").write_text((r/"split-gpt-source/build-gpt.repo.cjs").read_text(encoding="utf-8")+"\nprocess.env.HOME\n",encoding="utf-8"))
case("lock-version-drift",lambda r:(r/"split-gpt-source/package-lock.json").write_text((r/"split-gpt-source/package-lock.json").read_text(encoding="utf-8").replace("8.19.2","8.19.1"),encoding="utf-8"))
print(f"neg total={len(cases)} pass={sum(cases)}")
sys.exit(0 if all(cases) else 1)
