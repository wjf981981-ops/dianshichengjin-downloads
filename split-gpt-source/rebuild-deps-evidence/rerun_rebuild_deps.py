#!/usr/bin/env python3
"""Fresh sparse clone -> checkout SHA -> gate + neg + full rebuild byte-diff. Usage: rerun_rebuild_deps.py --sha <SHA> --out <dir>"""
import argparse, hashlib, json, os, pathlib, shutil, subprocess, sys
ap=argparse.ArgumentParser(); ap.add_argument("--sha",required=True); ap.add_argument("--out",default="rerun-out"); a=ap.parse_args()
out=pathlib.Path(a.out); out.mkdir(parents=True,exist_ok=True); clone=out/"clone"
def run(cmd,cwd=None,clean=False):
    e={"PATH":os.environ["PATH"],"HOME":str(out/"empty-home"),"LANG":"C.UTF-8"} if clean else dict(os.environ)
    (out/"empty-home").mkdir(exist_ok=True)
    r=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True,env=e); print("$"," ".join(cmd)); print(r.stdout); print(r.stderr,file=sys.stderr); return r
def sha(p): return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()
def tree(root): return {str(p.relative_to(root)):sha(p) for p in sorted(pathlib.Path(root).rglob("*")) if p.is_file()}
assert run(["git","clone","--filter=blob:none","--sparse","https://github.com/wjf981981-ops/dianshichengjin-downloads.git",str(clone)]).returncode==0
assert run(["git","-C",str(clone),"sparse-checkout","set","split-gpt-source","split-deep2-source","audit-fail-fix-source"]).returncode==0
assert run(["git","-C",str(clone),"checkout",a.sha]).returncode==0
head=run(["git","-C",str(clone),"rev-parse","HEAD"]).stdout.strip(); assert head==a.sha,head
assert run(["git","-C",str(clone),"status","--porcelain"]).stdout==""
ev=clone/"split-gpt-source/rebuild-deps-evidence"
assert run([sys.executable,str(ev/"gate-rebuild-deps.py"),"--root",str(clone)]).returncode==0
assert run([sys.executable,str(ev/"neg-test.py"),"--root",str(clone)]).returncode==0
assert run([sys.executable,str(ev/"verify-hashes.py")]).returncode==0
ref={d:tree(clone/"split-gpt-source"/d) for d in ["app","tests"]}
assert run(["node","build-gpt.repo.cjs"],cwd=clone/"split-gpt-source",clean=True).returncode==0
new={d:tree(clone/"split-gpt-source"/d) for d in ["app","tests"]}
assert ref==new, "rebuild diff"
print("RERUN PASS rebuild byte-identical app",len(ref["app"]),"tests",len(ref["tests"]))
