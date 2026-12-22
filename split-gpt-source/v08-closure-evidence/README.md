# V08 closure evidence (upstream lock / rebuild mapping)

Baseline: 8e831bf9387c0915377b1dc1798beefd52ab0761
Repo: wjf981981-ops/dianshichengjin-downloads, split tree split-gpt-source (286 files mapped)

Findings: build inputs NOT commit-locked at baseline (build-gpt.cjs expects ../split-deep2
+ ../audit-fail-fix; repo has split-deep2-source and lacks audit-fail-fix 6 files);
acorn 8.19.2 via absolute local fallback, unpinned; monolith original not in repo and
local index/main drifted from split-time hashes. Mapping 286 rows per-file SHA.
Isolated rebuild with full inputs: generated scope 281/281 byte-identical;
tests/probe-boundaries.cjs is a manual post-build addition (rebuild misses it).
Clone-alone rebuild BLOCKED (raw logs in logs/).

Rerun (GPT): sparse clone (split-gpt-source + split-deep2-source), checkout baseline, then
  python3 gate-v08.py --clone <repo>
  python3 neg-test.py --clone <repo>
  python3 verify-hashes.py
NO-GO maintained. Not packaged; evidence uploaded for GPT review. Headless, not real-device.

Rerun: python3 rerun_v08.py --out rerun-out
