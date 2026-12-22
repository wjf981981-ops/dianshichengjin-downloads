#!/usr/bin/env python3
import csv,hashlib,pathlib,subprocess,sys,tempfile,os
root=pathlib.Path(__file__).resolve().parent
def sha(b): return hashlib.sha256(b).hexdigest()
fails=0; total=0
for r in csv.DictReader(open(root/"CONCAT.csv",encoding="utf-8")):
 total+=1
 try: data=b"".join((root/p).read_bytes() for p in r["parts"].split(";"))
 except Exception as e:
  print("FAIL "+r["group"]+" missing "+str(e)); fails+=1; continue
 ok=sha(data)==r["expected_sha256"]
 print(("PASS " if ok else "FAIL ")+r["group"]+" sha="+sha(data))
 if not ok: fails+=1
 if r["kind"]=="js":
  with tempfile.NamedTemporaryFile("wb",suffix=".js",delete=False) as t: t.write(data); name=t.name
  rc=subprocess.run(["node","--check",name],capture_output=True,text=True)
  print(("PASS " if rc.returncode==0 else "FAIL ")+"node-check "+r["group"])
  if rc.returncode: fails+=1; print(rc.stderr)
  os.unlink(name)
for p in sorted((root/"products-parts").glob("*.js")):
 rc=subprocess.run(["node","--check",str(p)],capture_output=True,text=True)
 print(("PASS " if rc.returncode==0 else "FAIL ")+"node-check products/"+p.name)
 if rc.returncode: fails+=1
print(f"concat total={total} fails={fails}")
sys.exit(1 if fails else 0)
