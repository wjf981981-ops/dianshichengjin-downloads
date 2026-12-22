#!/usr/bin/env python3
'''V07 independent rerun: fresh sparse clone -> checkout base -> patch probe paths -> run probes+negatives.
Usage: python3 rerun_v07.py --out rerun-out [--clone existing-repo]'''
import argparse,os,subprocess,sys,shutil
BASE='8e831bf9387c0915377b1dc1798beefd52ab0761'
REPO='https://github.com/wjf981981-ops/dianshichengjin-downloads.git'
ap=argparse.ArgumentParser();ap.add_argument('--out',default='rerun-out');ap.add_argument('--clone',default='')
a=ap.parse_args();os.makedirs(a.out,exist_ok=True)
def run(cmd,log,cwd=None):
    p=subprocess.run(cmd,cwd=cwd,capture_output=True,text=True)
    open(os.path.join(a.out,log),'w',encoding='utf-8').write(
        '$ '+' '.join(cmd)+f'\nexit={p.returncode}\n--- stdout ---\n{p.stdout}\n--- stderr ---\n{p.stderr}')
    print(log,'exit',p.returncode);return p
repo=a.clone
if not repo:
    repo=os.path.join(a.out,'repo')
    if os.path.exists(repo):shutil.rmtree(repo)
    p=run(['git','clone','--filter=blob:none','--sparse',REPO,repo],'clone.log')
    if p.returncode:sys.exit(p.returncode)
    run(['git','sparse-checkout','set','split-gpt-source'],'sparse.log',repo)
    p=run(['git','checkout','--detach',BASE],'checkout.log',repo)
    if p.returncode:sys.exit(p.returncode)
head=run(['git','rev-parse','HEAD'],'head.log',repo).stdout.strip()
st=run(['git','status','--porcelain'],'status.log',repo)
print('HEAD',head,'match',head==BASE,'status_lines',len(st.stdout.splitlines()))
if head!=BASE or st.returncode or st.stdout.strip():sys.exit(1)
sg=os.path.join(repo,'split-gpt-source');app=os.path.join(sg,'app','database')
work=os.path.join(a.out,'work');os.makedirs(work,exist_ok=True)
def patched(src,dst,repls):
    t=open(src,encoding='utf-8').read()
    for x,y in repls:t=t.replace(x,y)
    open(dst,'w',encoding='utf-8').write(t);return dst
p1=patched(os.path.join(sg,'tests/probe-db.cjs'),os.path.join(work,'probe-db.cjs'),
  [("path.join(os.homedir(), 'workspace/proactivity/split-gpt/app/database')",repr(app))])
p2=patched(os.path.join(sg,'tests/probe-equiv.cjs'),os.path.join(work,'probe-equiv.cjs'),
  [("path.join(process.env.HOME, 'workspace/.dscj-build/app/db.js')",repr(os.path.join(sg,'vpack13/original/db.js'))),
   ("path.join(process.env.HOME, 'workspace/proactivity/split-gpt/app/database/db.js')",repr(os.path.join(app,'db.js')))])
here=os.path.dirname(os.path.abspath(__file__))
results=[]
for name,cmd in [('probe-db',['node',p1]),('probe-equiv',['node',p2]),
                 ('neg-db',['node',os.path.join(here,'neg-db.cjs'),app])]:
    p=run(cmd,name+'.log');results.append((name,p.returncode))
print('RESULTS',results)
sys.exit(0 if all(rc==0 for _,rc in results) else 1)
