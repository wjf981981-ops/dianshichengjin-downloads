import csv,json,pathlib,shutil,subprocess,sys,tempfile
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else ".").resolve()
cases=[]
def run_case(name,mutate,expect):
 with tempfile.TemporaryDirectory() as td:
  dst=pathlib.Path(td)/"pkg"; shutil.copytree(root,dst,ignore=shutil.ignore_patterns("drill-work"))
  mutate(dst)
  p=subprocess.run([sys.executable,str(dst/"gate_v09.py"),str(dst)],capture_output=True,text=True)
  out=p.stdout+p.stderr; ok=p.returncode==1 and expect in out
  print(name,"exit",p.returncode,"expect",expect,"found",expect in out,"PASS" if ok else "FAIL")
  cases.append(ok)
def edit_csv(fn):
 def m(dst):
  rows=list(csv.DictReader(open(dst/"registry.csv",encoding="utf-8"))); fn(rows)
  with open(dst/"registry.csv","w",newline="",encoding="utf-8") as f:
   w=csv.DictWriter(f,fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
 return m
def edit_json(fn):
 def m(dst):
  s=json.load(open(dst/"SUMMARY.json",encoding="utf-8")); fn(s)
  (dst/"SUMMARY.json").write_text(json.dumps(s),encoding="utf-8")
 return m
run_case("remove-item",edit_csv(lambda r:r.pop()),"count_matches")
run_case("duplicate-id",edit_csv(lambda r:r.__setitem__(1,{**r[1],"id":r[0]["id"]})),"unique_ids")
run_case("go-flip",edit_json(lambda s:s.__setitem__("verdict","GO")),"no_go")
run_case("pass-flip",edit_csv(lambda r:r[0].__setitem__("status","PASS")),"no_pass_status")
run_case("834-break",edit_json(lambda s:s["strict834"].__setitem__("PASS",834)),"strict834_sum")
run_case("classic-unban",edit_json(lambda s:s.__setitem__("classic_1_0_89","OK")),"classic_banned")
def edit_file(name,fn):
 def m(dst):
  p=dst/name; fn(p)
 return m
def drop_mapping_row(p):
 rows=list(csv.DictReader(open(p,encoding="utf-8",errors="replace"))); rows.pop()
 with open(p,"w",newline="",encoding="utf-8") as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
run_case("mapping-remove-row",edit_file("834-mapping.csv",drop_mapping_row),"mapping_834")
def flip_rollback(p):
 d=json.load(open(p,encoding="utf-8"))
 for r in d["results"]:
  if r["id"]=="U04": r["result"]="PASS"
 p.write_text(json.dumps(d),encoding="utf-8")
run_case("rollback-flip-fail",edit_file("rollback-results.json",flip_rollback),"rollback_counts")
def break_mapping_status(p):
 rows=list(csv.DictReader(open(p,encoding="utf-8",errors="replace"))); rows[0]["historical_mapped"]="FAIL"
 with open(p,"w",newline="",encoding="utf-8") as f:
  w=csv.DictWriter(f,fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
run_case("mapping-status-break",edit_file("834-mapping.csv",break_mapping_status),"mapping_historical")
print(f"neg total={len(cases)} pass={sum(cases)} fail={len(cases)-sum(cases)}")
sys.exit(0 if all(cases) else 1)
