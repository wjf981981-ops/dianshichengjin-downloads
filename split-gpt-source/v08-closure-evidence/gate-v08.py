#!/usr/bin/env python3
"""V08 gate: verify mapping/input-lock/rebuild-diff against a clone at baseline.
Usage: python3 gate-v08.py --clone <repo>   (repo sparse incl. split-gpt-source, split-deep2-source)
Exit 0 only if evidence internally consistent AND known FAIL/BLOCKED items still recorded as such."""
import argparse,csv,hashlib,json,os,sys
from pathlib import Path
BASE="8e831bf9387c0915377b1dc1798beefd52ab0761"
def sha(p): return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def tree(root):
 d={}
 for dp,dn,fn in os.walk(root):
  dn.sort()
  for n in sorted(fn):
   p=Path(dp)/n; d[str(p.relative_to(root))]=sha(p)
 return d
def tree_hash(d):
 h=hashlib.sha256()
 for k in sorted(d): h.update(f"{k}\0{d[k]}\n".encode())
 return h.hexdigest()
ap=argparse.ArgumentParser(); ap.add_argument("--clone",required=True); ap.add_argument("--pack",default=str(Path(__file__).parent))
a=ap.parse_args(); clone=Path(a.clone); pack=Path(a.pack); fails=[]
def ok(name,cond,detail=""):
 print(("PASS " if cond else "FAIL ")+name+" "+detail)
 if not cond: fails.append(name)
rows=list(csv.DictReader(open(pack/"mapping-original-to-split.csv",encoding="utf-8")))
ok("mapping-286",len(rows)==286,f"rows={len(rows)}")
bad=[r["split_path"] for r in rows if not (clone/r["split_path"]).exists() or sha(clone/r["split_path"])!=r["sha256"]]
ok("mapping-sha-vs-clone",not bad,f"bad={bad[:5]}")
lock=json.loads((pack/"INPUT-LOCK.json").read_text(encoding="utf-8"))
ok("lock-baseline",lock["baseline_sha"]==BASE)
d2=tree(clone/"split-deep2-source/app")
ok("deep2-tree-lock",tree_hash(d2)==lock["inputs"][0]["tree_sha256"],tree_hash(d2)[:16])
diff=list(csv.DictReader(open(pack/"rebuild-diff.csv",encoding="utf-8")))
gen=[r for r in diff if r["path"]!="tests/probe-boundaries.cjs"]
ok("rebuild-generated-281-zero-mismatch",len(gen)==281 and all(r["match"]=="true" for r in gen))
ok("rebuild-manual-probe-recorded",any(r["path"]=="tests/probe-boundaries.cjs" and r["match"]=="false" and r["rebuilt_sha256"]=="" and len(r["clone_sha256"])==64 for r in diff))
res={r["item"]:r["status"] for r in csv.DictReader(open(pack/"results.csv",encoding="utf-8"))}
ok("known-fail-blocked-not-hidden",res.get("V08-02b build inputs pinned to commit in baseline repo")=="FAIL"
 and res.get("V08-04a rebuild from baseline clone alone")=="BLOCKED"
 and res.get("V08-04d full tree reproducible by build alone")=="FAIL",str(res))

summ=json.loads((pack/"SUMMARY.json").read_text(encoding="utf-8"))
ok("summary-baseline",summ.get("baseline_sha")==BASE and summ.get("head")==BASE)
ok("summary-counts",summ.get("counts")=={"PASS":5,"FAIL":4,"BLOCKED":2},str(summ.get("counts")))
ok("summary-mapping-286",summ.get("mapping_rows")==286 and sum(summ.get("relation_counts",{}).values())==286)
ok("summary-inputs-258",summ.get("input_files")==258)
ok("summary-rebuild",summ.get("rebuild_compared")==282 and summ.get("rebuild_mismatch")==1)
ok("results-11-rows",len(res)==11,f"rows={len(res)}")
from collections import Counter
ok("results-counts-match-summary",Counter(res.values())==Counter({"PASS":5,"FAIL":4,"BLOCKED":2}),str(Counter(res.values())))
inrows=list(csv.DictReader(open(pack/"input-files.csv",encoding="utf-8")))
ok("input-files-258",len(inrows)==258,f"rows={len(inrows)}")
ok("input-files-sha-format",all(len(r["sha256"])==64 and int(r["bytes"])>=0 for r in inrows))
ok("lock-inputs",len(lock.get("inputs",[]))==4 and lock["inputs"][2].get("pinned_commit") is None and lock["inputs"][3].get("version")=="8.19.2")
ok("lock-build-script-sha",sha(clone/lock["build_script"]["path"])==lock["build_script"]["sha256"])
mono=json.loads((pack/"monolith-original.json").read_text(encoding="utf-8"))
ok("monolith-drift-recorded",mono["files"]["index.html"]["match_report"] is False and mono["files"]["main.js"]["match_report"] is False and mono["files"]["db.js"]["match_report"] is True)
ok("report-complete",all(s in (pack/"REPORT-V08.md").read_text(encoding="utf-8") for s in ["V08-01","V08-02b","V08-04a","V08-05","NO-GO","rerun_v08.py"]))
ok("rerun-entry-present",(pack/"rerun_v08.py").exists() and (pack/"workflow/v08-independent-rerun.yml").exists())
print("GATE", "FAIL "+",".join(fails) if fails else "PASS 21/21 (evidence consistent; V08 itself still has FAIL/BLOCKED items, NO-GO)")
sys.exit(1 if fails else 0)
