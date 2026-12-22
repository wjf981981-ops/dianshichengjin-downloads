#!/usr/bin/env python3
import csv, hashlib, pathlib, sys
ev=pathlib.Path(__file__).parent; total=0; bad=0
for name in ["HASHES.csv","LOG-SHA256.csv"]:
    with open(ev/name,encoding="utf-8") as f:
        for row in csv.DictReader(f):
            total+=1; p=ev/row["path"]
            ok=p.exists() and hashlib.sha256(p.read_bytes()).hexdigest()==row["sha256"]
            if not ok: bad+=1; print("MISMATCH",row["path"])
print(f"verify total={total} mismatch={bad}")
sys.exit(1 if bad else 0)
