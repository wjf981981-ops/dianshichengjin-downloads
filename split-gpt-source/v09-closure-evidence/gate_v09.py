import csv,json,sys,pathlib
root=pathlib.Path(sys.argv[1] if len(sys.argv)>1 else ".")
checks=[]
def ck(name,ok,detail=""):
 checks.append((name,bool(ok),detail)); print(("PASS " if ok else "FAIL ")+name+(" "+detail if detail else ""))
try:
 rows=list(csv.DictReader(open(root/"registry.csv",encoding="utf-8")))
 s=json.load(open(root/"SUMMARY.json",encoding="utf-8"))
except Exception as e:
 print("FAIL load",e); sys.exit(1)
ids=[r["id"] for r in rows]
ck("unique_ids",len(ids)==len(set(ids)),str(len(ids)))
ck("count_matches",s["registry_count"]==len(rows))
ck("no_go",s["verdict"]=="NO-GO" and s["complete_source"]=="NO-GO" and s["pack_allowed"] is False)
ck("classic_banned",s["classic_1_0_89"]=="BANNED" and any(r["id"]=="CLASSIC-BAN" and r["status"]=="BANNED" for r in rows))
ck("no_pass_status",all(r["status"]!="PASS" for r in rows))
ck("allowed_categories",all(r["category"] in {"FAIL","BLOCKED","UNTESTED","PENDING_REVIEW","ACCEPTED_RISK"} for r in rows))
ck("strict834_sum",sum(s["strict834"][k] for k in ["PASS","FAIL","EXPECTED_REJECTION","BLOCKED"])==834==s["strict834"]["total"])
ck("historical834_sum",sum(s["historical834"][k] for k in ["PASS","FAIL","BLOCKED","UNTESTED"])==834)
ck("required_gates",all(any(r["id"]==x for r in rows) for x in ["G-V05","G-V06","G-V07","G-V08","G-V10"]))
ck("required_blockers",all(any(r["id"]==x for r in rows) for x in ["FUND","RUN72","REAL-PAY","CLASSIC-BAN","HOT-UPDATE"]))
ck("evidence_nonempty",all(r["evidence"].strip() and r["next_gate"].strip() for r in rows))
ck("counts_match",all(s["counts"].get(c,0)==sum(1 for r in rows if r["category"]==c) for c in s["counts"]))
try:
 rb=json.load(open(root/"rollback-results.json",encoding="utf-8"))
 mp=list(csv.DictReader(open(root/"834-mapping.csv",encoding="utf-8",errors="replace")))
 ms=json.load(open(root/"834-mapping-summary.json",encoding="utf-8"))
except Exception as e:
 print("FAIL load_v09_ext",e); sys.exit(1)
from collections import Counter
rc=Counter(r["result"] for r in rb["results"])
ck("rollback_counts",rb["summary"]["total"]==len(rb["results"])==22 and rc==Counter({"PASS":16,"FAIL":3,"BLOCKED":3}),str(dict(rc)))
ck("rollback_fail_ids",rb["summary"]["fail_ids"]==["U04","M03","S06"] and rb["summary"]["blocked_ids"]==["U05","M08","S07"])
ck("rollback_baseline",rb["summary"]["baseline"]==s["baseline_head"])
ck("rollback_consistency",all(r["before_fingerprint"] and r["after_fingerprint"] for r in rb["results"] if r["result"]=="PASS" and r["id"] not in ("M05","M06")))
ck("mapping_834",len(mp)==834 and len({r["id"] for r in mp})==834 and ms["total"]==834)
hc=Counter(r["historical_mapped"] for r in mp)
ck("mapping_historical",hc==Counter({"PASS":749,"FAIL":5,"BLOCKED":75,"UNTESTED":5}),str(dict(hc)))
sc=Counter("PASS" if r["strict_verdict"].startswith("PASS") else "FAIL" if r["strict_verdict"].startswith("FAIL") else "EXPECTED_REJECTION" if "EXPECTED" in r["strict_verdict"] else "BLOCKED" for r in mp)
ck("mapping_strict",sc==Counter({"PASS":74,"FAIL":14,"EXPECTED_REJECTION":1,"BLOCKED":745}),str(dict(sc)))
ck("mapping_mismatch",{r["id"] for r in mp if r["label_evidence_mismatch"]}=={"T548","T583","T630","T680","T681","T735"})
ck("mapping_rollback_ids",{r["id"] for r in mp if r["rollback_related"]=="YES"}=={"T005","T016","T558","T559","T562","T598","T600","T619","T624","T625","T626","T629","T630","T734","T745","T746","T747","T800"})
ck("summary_ext_match",s.get("rollback",{}).get("counts")=={"PASS":16,"FAIL":3,"BLOCKED":3} and s.get("mapping834",{}).get("total")==834)
bad=[c for c in checks if not c[1]]
print(f"gate total={len(checks)} pass={len(checks)-len(bad)} fail={len(bad)}")
sys.exit(1 if bad else 0)
