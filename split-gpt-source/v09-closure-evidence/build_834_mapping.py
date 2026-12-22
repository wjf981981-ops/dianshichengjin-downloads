#!/usr/bin/env python3
"""Build 834 item-by-item mapping master table.

Inputs (read-only, paths given by caller):
  --detail  accept-pack 834 detail CSV (id,group,historical status,name,evidence,...)
  --verdict vpack24 834-EXIT-VERDICT.csv (strict exit-bound verdict per item)
Output: 834-mapping.csv + 834-fail-blocked-untested.csv in this directory.
Historical status is preserved verbatim; strict verdict is a separate
column; neither is re-graded here. Known label/evidence mismatches from
the 2026-12-21 count reconciliation are flagged, not silently fixed.
"""
import argparse, csv, hashlib, json, pathlib, re, sys
from collections import Counter

ROOT = pathlib.Path(__file__).resolve().parent
ROLLBACK_IDS = {"T005","T016","T558","T559","T562","T598","T600","T619",
                "T624","T625","T626","T629","T630","T734","T745","T746","T747","T800"}
# label vs evidence mismatches (count-reconciliation 2026-12-21, items 2-3)
MISMATCH = {
 "T680": "label=untested but evidence verdict=fail (known defect)",
 "T681": "label=untested but evidence verdict=fail (known defect)",
 "T735": "label=untested but evidence verdict=fail (known defect)",
 "T548": "label=untested but nature=blocked (platform not connected)",
 "T630": "label=untested but nature=blocked (needs Windows real device)",
 "T583": "label=blocked but evidence verdict=pass, no blocked reason given",
}
HIST_MAP = {"通过":"PASS","失败":"FAIL","阻塞":"BLOCKED","未测试":"UNTESTED"}

def sha(p): return hashlib.sha256(pathlib.Path(p).read_bytes()).hexdigest()

def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--detail", required=True)
    ap.add_argument("--verdict", required=True)
    a = ap.parse_args()
    detail = list(csv.DictReader(open(a.detail, encoding="utf-8-sig")))
    verdict = {r["id"]: r for r in csv.DictReader(open(a.verdict, encoding="utf-8-sig"))}
    rows = []
    for r in detail:
        i = r["编号"].strip()
        v = verdict.get(i, {})
        name = (r.get("名称(证据首段)") or "").strip()
        if name in ("groups", i, ""):  # recover name from evidence "T558 / name / ..."
            m = re.search(re.escape(i) + r"\s*/\s*([^/]{1,60}?)\s*/", r.get("证据摘要") or "")
            name = m.group(1).strip() if m else name
        hist = (r.get("状态") or "").strip()
        rows.append({
            "id": i, "group": (r.get("组") or "").strip(), "name": name,
            "historical_status": hist,
            # fail rows carry long status strings e.g. 失败（局域网明文…）; map by prefix
            "historical_mapped": next((v for k, v in HIST_MAP.items() if hist.startswith(k)), "UNKNOWN"),
            "strict_verdict": v.get("gate_verdict", "MISSING"),
            "strict_probe": v.get("probe", ""), "strict_exit": v.get("exit", ""),
            "rollback_related": "YES" if i in ROLLBACK_IDS else "",
            "label_evidence_mismatch": MISMATCH.get(i, ""),
            "evidence_summary": re.sub(r"\s+", " ", (r.get("证据摘要") or "")).strip()[:600],
        })
    ids = [r["id"] for r in rows]
    hist_counts = Counter(r["historical_mapped"] for r in rows)
    strict_counts = Counter(
        "PASS" if r["strict_verdict"] == "PASS_item" or r["strict_verdict"].startswith("PASS")
        else "FAIL" if r["strict_verdict"].startswith("FAIL")
        else "EXPECTED_REJECTION" if "EXPECTED" in r["strict_verdict"]
        else "BLOCKED" if r["strict_verdict"].startswith("BLOCKED")
        else r["strict_verdict"] for r in rows)
    summary = {
        "total": len(rows), "unique_ids": len(set(ids)),
        "historical": dict(hist_counts), "strict": dict(strict_counts),
        "strict_raw": dict(Counter(r["strict_verdict"] for r in rows)),
        "rollback_related_ids": sorted(ROLLBACK_IDS & set(ids)),
        "mismatch_ids": sorted(MISMATCH),
        "detail_sha256": sha(a.detail), "verdict_sha256": sha(a.verdict),
        "note": "A-F cross-module chains are NOT in the 834 rows (809 T + 25 R); "
                "historical PASS is suite-level, strict verdict is exit-bound per item; "
                "the two columns must not be merged",
    }
    with open(ROOT/"834-mapping.csv","w",newline="",encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(rows)
    bad = [r for r in rows if r["historical_mapped"] in ("FAIL","BLOCKED","UNTESTED")
           or r["label_evidence_mismatch"]]
    with open(ROOT/"834-fail-blocked-untested.csv","w",newline="",encoding="utf-8") as f:
        w = csv.DictWriter(f, fieldnames=list(rows[0].keys())); w.writeheader(); w.writerows(bad)
    summary["fail_blocked_untested_rows"] = len(bad)
    (ROOT/"834-mapping-summary.json").write_text(
        json.dumps(summary, ensure_ascii=False, indent=1), encoding="utf-8")
    print(json.dumps(summary, ensure_ascii=False, indent=1))
    ok = (len(rows) == 834 and len(set(ids)) == 834
          and hist_counts == Counter({"PASS":749,"FAIL":5,"BLOCKED":75,"UNTESTED":5}))
    print("mapping_ok", ok)
    sys.exit(0 if ok else 1)

if __name__ == "__main__":
    main()
