#!/usr/bin/env python3
import csv,hashlib,os,sys
P=os.path.dirname(os.path.abspath(__file__))
bad=0;total=0
for name in ['HASHES.csv','LOG-SHA256.csv']:
    fp=os.path.join(P,name)
    if not os.path.exists(fp):print('MISMATCH',name,'missing');bad+=1;continue
    rows=list(csv.DictReader(open(fp,encoding='utf-8')))
    if not rows:print('MISMATCH',name,'empty');bad+=1;continue
    seen=set()
    for row in rows:
        total+=1;path=row['path']
        if path in seen:print('MISMATCH duplicate:'+path);bad+=1;continue
        seen.add(path);f=os.path.join(P,path)
        try:b=int(row['bytes'])
        except Exception:print('MISMATCH bad-bytes:'+path);bad+=1;continue
        if len(row['sha256'])!=64 or any(c not in '0123456789abcdef' for c in row['sha256']):
            print('MISMATCH bad-sha256:'+path);bad+=1;continue
        ok=os.path.exists(f) and os.path.getsize(f)==b and hashlib.sha256(open(f,'rb').read()).hexdigest()==row['sha256']
        print(('OK ' if ok else 'MISMATCH ')+path)
        if not ok:bad+=1
print(f'verify total={total} mismatch={bad}')
sys.exit(1 if bad else 0)
