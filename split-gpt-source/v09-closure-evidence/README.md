# V09 rollback / 834 mapping / fail-blocked-untested registry

NO-GO. Complete source NO-GO. No pack/deploy/upload/overwrite. Classic 1.0.89 BANNED.
Baseline: 8e831bf9387c0915377b1dc1798beefd52ab0761

- REPORT-V09.md — full report (rollback drill, 834 mapping, registry)
- rollback_drill.py + rollback-results.csv/.json — isolated synthetic
  mechanism drill, 22 items PASS16 FAIL3 BLOCKED3; product code NOT executed
- 834-mapping.csv — 834 item-by-item master (historical + strict verdict)
- 834-fail-blocked-untested.csv — 85 rows fail/blocked/untested
- registry.csv — 46 fail/blocked/untested/pending items, none PASS

Rerun: `python3 rollback_drill.py`
Gate: `python3 gate_v09.py .`
Negatives: `python3 neg_test_v09.py .`
Verify: `python3 verify_hashes.py .`
Rebuild mapping: `python3 build_834_mapping.py --detail <csv> --verdict <csv>`

Actions: place v09-independent-rerun.yml under .github/workflows/ on audit branch; uploads rerun-out artifact.
