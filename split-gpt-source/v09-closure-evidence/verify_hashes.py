import csv,hashlib,sys,pathlib
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else ".")
rows=list(csv.DictReader(open(root/"EVIDENCE-SHA256.csv",encoding="utf-8")))
mis=0
for r in rows:
 p=root/r["path"]
 if not p.is_file(): print("MISMATCH missing",r["path"]); mis+=1; continue
 data=p.read_bytes(); h=hashlib.sha256(data).hexdigest()
 if len(data)!=int(r["bytes"]) or h!=r["sha256"]: print("MISMATCH",r["path"]); mis+=1
print(f"verify total={len(rows)} mismatch={mis}")
sys.exit(1 if mis else 0)
