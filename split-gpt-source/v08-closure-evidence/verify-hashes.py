#!/usr/bin/env python3
import csv,hashlib,sys
from pathlib import Path
pack=Path(__file__).parent; bad=0; total=0
for name in ("HASHES.csv","LOG-SHA256.csv"):
 for r in csv.DictReader(open(pack/name,encoding="utf-8")):
  total+=1; p=pack/r["path"]
  h=hashlib.sha256(p.read_bytes()).hexdigest() if p.exists() else "MISSING"
  if h!=r["sha256"] or (p.exists() and p.stat().st_size!=int(r["bytes"])): bad+=1; print("MISMATCH",r["path"])
print(f"total={total} mismatch={bad}")
sys.exit(1 if bad else 0)
