#!/usr/bin/env python3
import hashlib,pathlib,sys
root=pathlib.Path(__file__).parent
rows=[l.rstrip("\n").split(",") for l in (root/"HASHES.csv").read_text().splitlines() if l]
bad=0;checked=0
for rel,sha,size in rows:
 if rel=="./HASHES.csv": continue
 f=root/rel[2:]; checked+=1
 if not f.exists() or hashlib.sha256(f.read_bytes()).hexdigest()!=sha or f.stat().st_size!=int(size):
  print("MISMATCH",rel);bad+=1
print(f"checked={checked} mismatch={bad}")
sys.exit(1 if bad else 0)
