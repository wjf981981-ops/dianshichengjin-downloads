# V05 closure evidence

Baseline (V04 PASS): 886028f06c0007374bf53ac7bbedf4a7a6743f62
Repo: wjf981981-ops/dianshichengjin-downloads, split tree split-gpt-source/app (183 JS)

Gap closed vs vpack16: old regex string-stripper missed 49 renderer functions
(extractor bug). Proper lexer (strings/templates/regex/comments) recomputes
3446 function declarations, renderer missing vs deep2 map = 0, extra = 34
(loader/idb-era additions, listed). Extended forms inventoried separately
(arrow-assign 195, funcexpr-assign 128). Hot-update (19) + setup-fallback (12)
functions inventoried in hot-setup-inventory.csv; main missing-4
(baseVersion/fullFallback/hotRoot/initHotState) located in hot-update-v3 main.js.
md5hex x2 top-level duplicate: bodies differ (global override finding, unfixed).

Rerun (GPT): sparse clone, checkout baseline, then
  python3 gate-v05.py --clone <repo>
  python3 neg-test.py --clone <repo>
  python3 verify-hashes.py
NO-GO maintained. Not packaged/deployed. Headless, not real-device.

Fix round: template ${} lexer (stack, nested, fail-closed) + template-neg-test.py 13/13; md5hex winner=devices by loader order, equivalence 13/13 vs Node crypto, md5hex-rename.patch renames shadowed print copy (evidence only, not applied to tree).
Rerun: python3 template-neg-test.py; python3 md5hex-handling.py --clone <repo>
