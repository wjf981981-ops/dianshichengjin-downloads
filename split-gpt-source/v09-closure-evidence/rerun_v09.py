import argparse,pathlib,subprocess,sys,os
ap=argparse.ArgumentParser(); ap.add_argument("--out",default="rerun-out"); ap.add_argument("--baseline",default="8e831bf9387c0915377b1dc1798beefd52ab0761"); a=ap.parse_args()
out=pathlib.Path(a.out).resolve(); out.mkdir(parents=True,exist_ok=True)
here=pathlib.Path(__file__).resolve().parent
def run(name,cmd,cwd=None):
 p=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True)
 (out/f"{name}.log").write_text("$ "+" ".join(cmd)+f"\nexit={p.returncode}\n"+p.stdout+p.stderr,encoding="utf-8")
 print(name,"exit",p.returncode); return p
repo=out/"repo"
if not repo.exists():
 p=run("cleanclone-clone",["git","clone","https://github.com/wjf981981-ops/dianshichengjin-downloads.git",str(repo)])
 if p.returncode: sys.exit(p.returncode)
p=run("cleanclone-checkout",["git","-C",str(repo),"checkout","--detach",a.baseline])
if p.returncode: sys.exit(p.returncode)
h=run("cleanclone-head",["git","-C",str(repo),"rev-parse","HEAD"])
if h.returncode or h.stdout.strip()!=a.baseline: print("HEAD mismatch",h.stdout.strip()); sys.exit(1)
st=run("cleanclone-status",["git","-C",str(repo),"status","--porcelain"])
if st.returncode or st.stdout.strip(): print("status not clean"); sys.exit(1)
for name,script,arg in [("gate","gate_v09.py",str(here)),("neg","neg_test_v09.py",str(here)),("verify","verify_hashes.py",str(here))]:
 p=run(name,[sys.executable,str(here/script),arg])
 if p.returncode: sys.exit(p.returncode)
print("rerun PASS baseline",a.baseline)
