#!/usr/bin/env python3
import csv, hashlib, os, sys
P=os.path.dirname(os.path.abspath(__file__))
def sha(p): return hashlib.sha256(open(p,'rb').read()).hexdigest()
bad=0; total=0
for name in ['HASHES.csv','LOG-SHA256.csv']:
    for row in csv.DictReader(open(os.path.join(P,name),encoding='utf-8')):
        total+=1; fp=os.path.join(P,row['path'])
        ok=os.path.exists(fp) and os.path.getsize(fp)==int(row['bytes']) and sha(fp)==row['sha256']
        print(('OK ' if ok else 'MISMATCH ')+row['path'])
        if not ok: bad+=1
print(f'verify total={total} mismatch={bad}')
sys.exit(1 if bad else 0)
