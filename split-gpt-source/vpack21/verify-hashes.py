#!/usr/bin/env python3
import csv,hashlib,os,sys
ROOT=os.path.dirname(os.path.abspath(__file__))
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
def walk():
    out=[]
    for dp,_,fns in os.walk(ROOT):
        for fn in fns:
            rel=os.path.relpath(os.path.join(dp,fn),ROOT)
            if rel not in ('HASHES.csv','LOG-SHA256.csv'): out.append(rel)
    return sorted(out)
allf=walk(); total=0; mismatch=0
for mf,prefix in [('HASHES.csv',''),('LOG-SHA256.csv','logs/')]:
    p=os.path.join(ROOT,mf)
    if not os.path.exists(p) or os.path.getsize(p)==0:
        print('FAIL missing_or_empty',mf); sys.exit(1)
    rows=list(csv.DictReader(open(p)))
    if not rows: print('FAIL header_only',mf); sys.exit(1)
    expect=[f for f in allf if f.startswith('logs/')==bool(prefix)]
    if sorted(r['path'] for r in rows)!=expect:
        print('FAIL manifest_set',mf,len(rows),len(expect)); sys.exit(1)
    for r in rows:
        total+=1; fp=os.path.join(ROOT,r['path'])
        if not os.path.exists(fp) or sha(fp)!=r['sha256'] or os.path.getsize(fp)!=int(r['bytes']):
            mismatch+=1; print('MISMATCH',r['path'])
print(f'VERIFY total={total} mismatch={mismatch}')
print('RESULT','PASS' if mismatch==0 and total>0 else 'FAIL')
sys.exit(0 if mismatch==0 and total>0 else 1)
