#!/usr/bin/env python3
import csv,hashlib,os,sys
ROOT=os.path.dirname(os.path.abspath(__file__))
total=0;bad=0
for mf in ['HASHES.csv','LOG-SHA256.csv']:
    rows=list(csv.DictReader(open(os.path.join(ROOT,mf))))
    if not rows: print('FAIL empty',mf);bad+=1;continue
    for r in rows:
        total+=1;p=os.path.join(ROOT,r['path'])
        if not os.path.exists(p): print('FAIL missing',r['path']);bad+=1;continue
        data=open(p,'rb').read()
        if len(data)!=int(r['bytes']) or hashlib.sha256(data).hexdigest()!=r['sha256']:
            print('FAIL mismatch',r['path']);bad+=1
print(f'VERIFY total={total} mismatch={bad}')
sys.exit(0 if bad==0 else 1)
