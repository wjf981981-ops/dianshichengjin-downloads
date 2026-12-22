#!/usr/bin/env python3
import argparse,pathlib,subprocess,sys
a=argparse.ArgumentParser(); a.add_argument("--sha",required=True); a.add_argument("--out",default="rerun-out"); x=a.parse_args()
out=pathlib.Path(x.out); out.mkdir(parents=True,exist_ok=True); repo=out/"repo"
def run(cmd,cwd=None):
 r=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True); print("$"," ".join(cmd)); print(r.stdout); print(r.stderr,file=sys.stderr)
 if r.returncode: raise SystemExit(r.returncode)
 return r
if not repo.exists(): run(["git","clone","--filter=blob:none","--sparse","https://github.com/wjf981981-ops/dianshichengjin-downloads.git",str(repo)])
run(["git","-C",str(repo),"sparse-checkout","set","split-gpt-source/split-rest58-evidence"])
run(["git","-C",str(repo),"checkout","--detach",x.sha])
head=run(["git","-C",str(repo),"rev-parse","HEAD"]).stdout.strip()
status=run(["git","-C",str(repo),"status","--porcelain"]).stdout
print("HEAD",head,"match",head==x.sha,"status_lines",len(status.splitlines()))
if head!=x.sha or status.strip(): raise SystemExit(1)
ev=repo/"split-gpt-source/split-rest58-evidence"
run([sys.executable,"verify-rest58.py"],cwd=ev); run([sys.executable,"neg-test.py"],cwd=ev)
print("RERUN PASS")
