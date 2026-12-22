#!/usr/bin/env python3
"""Independent rerun: fresh sparse clone, direct checkout baseline, gate+neg+verify.
Usage: python3 rerun_v08.py --out rerun-out
Exit 0 only if HEAD==baseline, status clean, gate/neg/verify exit 0.
Gate PASS = evidence consistent; V08 FAIL/BLOCKED remain, NO-GO maintained."""
import argparse,subprocess,sys
from pathlib import Path
BASE="8e831bf9387c0915377b1dc1798beefd52ab0761"
REPO="https://github.com/wjf981981-ops/dianshichengjin-downloads.git"
ap=argparse.ArgumentParser(); ap.add_argument("--out",default="rerun-out"); a=ap.parse_args()
out=Path(a.out).resolve(); out.mkdir(parents=True,exist_ok=True)
pack=Path(__file__).resolve().parent
def run(name,cmd):
    cp=subprocess.run(cmd,text=True,stdout=subprocess.PIPE,stderr=subprocess.STDOUT)
    (out/f"{name}.log").write_text(f"$ {' '.join(map(str,cmd))}\nexit={cp.returncode}\n"+cp.stdout,encoding="utf-8")
    print(name,"exit",cp.returncode); print(cp.stdout)
    if cp.returncode!=0: raise SystemExit(f"FAIL {name} exit={cp.returncode}")
    return cp.stdout
repo=out/"repo"
run("clone",["git","clone","--filter=blob:none","--sparse",REPO,str(repo)])
run("sparse-checkout",["git","-C",str(repo),"sparse-checkout","set","split-gpt-source","split-deep2-source"])
run("checkout",["git","-C",str(repo),"checkout","--detach",BASE])
head=run("head",["git","-C",str(repo),"rev-parse","HEAD"]).strip().splitlines()[-1]
if head!=BASE: raise SystemExit(f"FAIL HEAD {head} != {BASE}")
status=run("status",["git","-C",str(repo),"status","--porcelain"])
if status.strip().splitlines()[2:]: raise SystemExit("FAIL status not clean: "+status)
run("gate",[sys.executable,str(pack/"gate-v08.py"),"--clone",str(repo)])
run("neg",[sys.executable,str(pack/"neg-test.py"),"--clone",str(repo)])
run("verify",[sys.executable,str(pack/"verify-hashes.py")])
print("RERUN PASS gate21 neg7 verify; V08 FAIL/BLOCKED remain NO-GO")
