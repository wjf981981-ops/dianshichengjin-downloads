#!/usr/bin/env python3
import csv,hashlib,os,sys
root=sys.argv[1] if len(sys.argv)>1 else os.path.dirname(os.path.abspath(__file__))
rows=list(csv.DictReader(open(os.path.join(root,"HASHES.csv"),encoding="utf-8")))
bad=0
for r in rows:
    p=os.path.join(root,r["path"])
    if not os.path.isfile(p): print("MISSING",r["path"]);bad+=1;continue
    h=hashlib.sha256(open(p,"rb").read()).hexdigest()
    if h!=r["sha256"] or os.path.getsize(p)!=int(r["bytes"]):
        print("MISMATCH",r["path"]);bad+=1
print(f"checked={len(rows)} mismatch={bad}")
sys.exit(1 if bad else 0)
