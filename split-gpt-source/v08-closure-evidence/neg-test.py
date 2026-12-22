#!/usr/bin/env python3
"""Negative tests: tampered copies of the pack must make gate-v08.py exit nonzero."""
import argparse,csv,shutil,subprocess,sys,tempfile
from pathlib import Path
ap=argparse.ArgumentParser(); ap.add_argument("--clone",required=True); a=ap.parse_args()
pack=Path(__file__).parent; cases=[]
def run_case(name,mutate):
 with tempfile.TemporaryDirectory() as td:
  dst=Path(td)/"pack"; shutil.copytree(pack,dst,ignore=shutil.ignore_patterns("logs","shots"))
  mutate(dst)
  cp=subprocess.run([sys.executable,str(dst/"gate-v08.py"),"--clone",a.clone,"--pack",str(dst)],text=True,stdout=subprocess.PIPE,stderr=subprocess.PIPE)
  ok=cp.returncode!=0; cases.append(ok); print(name,"exit",cp.returncode,"PASS" if ok else "FAIL (gate accepted tamper)")
def tamper_mapping(dst):
 p=dst/"mapping-original-to-split.csv"; t=p.read_text(encoding="utf-8"); p.write_text(t.replace("identical-to-deep2","identical-to-deep2",1).replace(",227",",227",1),encoding="utf-8")
 lines=p.read_text(encoding="utf-8").splitlines(); parts=lines[1].split(","); parts[2]="0"*64; lines[1]=",".join(parts); p.write_text("\n".join(lines)+"\n",encoding="utf-8")
def drop_row(dst):
 p=dst/"mapping-original-to-split.csv"; lines=p.read_text(encoding="utf-8").splitlines(); p.write_text("\n".join(lines[:-1])+"\n",encoding="utf-8")
def hide_fail(dst):
 p=dst/"results.csv"; p.write_text(p.read_text(encoding="utf-8").replace(",FAIL,",",PASS,",1),encoding="utf-8")
def fake_rebuild(dst):
 p=dst/"rebuild-diff.csv"; p.write_text(p.read_text(encoding="utf-8").replace("tests/probe-boundaries.cjs,,","tests/probe-boundaries.cjs,"+"0"*64+","),encoding="utf-8")
def tamper_summary(dst):
 import json; p=dst/"SUMMARY.json"; d=json.loads(p.read_text(encoding="utf-8")); d["counts"]["FAIL"]=0; p.write_text(json.dumps(d),encoding="utf-8")
def tamper_lock(dst):
 import json; p=dst/"INPUT-LOCK.json"; d=json.loads(p.read_text(encoding="utf-8")); d["inputs"][0]["tree_sha256"]="0"*64; p.write_text(json.dumps(d),encoding="utf-8")
def hide_blocked(dst):
 p=dst/"results.csv"; p.write_text(p.read_text(encoding="utf-8").replace(",BLOCKED,",",PASS,",1),encoding="utf-8")
for n,m in [("tamper-mapping-sha",tamper_mapping),("drop-mapping-row",drop_row),("hide-known-fail",hide_fail),("fake-rebuild-probe",fake_rebuild),("tamper-summary-counts",tamper_summary),("tamper-input-lock",tamper_lock),("hide-known-blocked",hide_blocked)]:
 run_case(n,m)
print("NEG",f"{sum(cases)}/{len(cases)}")
sys.exit(0 if all(cases) else 1)
