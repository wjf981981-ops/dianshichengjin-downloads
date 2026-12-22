#!/usr/bin/env python3
import hashlib,pathlib,sys
root=pathlib.Path(__file__).parent
fail=0
for name in ["HASHES.csv","LOG-SHA256.csv"]:
    rows=[l.split(",") for l in (root/name).read_text().splitlines()[1:] if l]
    ok=0
    for rel,byt,sha in rows:
        p=root/rel; b=p.read_bytes() if p.exists() else b""
        good=p.exists() and len(b)==int(byt) and hashlib.sha256(b).hexdigest()==sha
        ok+=good; fail+=not good
        print(name,rel,"OK" if good else "MISMATCH")
    print(name,f"{ok}/{len(rows)}")
print("RESULT PASS" if not fail else f"RESULT FAIL {fail}")
sys.exit(1 if fail else 0)
