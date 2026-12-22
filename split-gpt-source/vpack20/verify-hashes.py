import csv,hashlib,pathlib,sys
root=pathlib.Path(sys.argv[1]) if len(sys.argv)>1 else pathlib.Path(__file__).parent
total=bad=0
for mf in ["HASHES.csv","LOG-SHA256.csv"]:
    p=root/mf
    if not p.exists() or p.stat().st_size==0: print(f"FAIL missing_or_empty {mf}"); sys.exit(1)
    rows=list(csv.DictReader(open(p,encoding="utf8")))
    if not rows: print(f"FAIL header_only {mf}"); sys.exit(1)
    seen=set()
    for r in rows:
        total+=1
        if r["path"] in seen: bad+=1; continue
        seen.add(r["path"]); f=root/r["path"]
        if not f.exists() or f.stat().st_size!=int(r["bytes"]) or hashlib.sha256(f.read_bytes()).hexdigest()!=r["sha256"]: bad+=1
print(f"VERIFY total={total} mismatch={bad}")
sys.exit(1 if bad else 0)
