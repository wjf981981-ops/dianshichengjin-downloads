# V10 closure evidence — clean rebuild

Baseline 8e831bf9387c0915377b1dc1798beefd52ab0761, repo wjf981981-ops/dianshichengjin-downloads.
Clean env: env -i, PATH=/usr/bin:/bin, empty HOME in /tmp, foreign cwd=/tmp
(VM proxy/CA var names passed through for network only).

Rerun: `python3 run-v10.py` (clones to /tmp/v10-clean-rebuild, writes this dir).
Verify: `python3 verify-hashes.py`

21 items: 14 PASS / 4 FAIL / 3 BLOCKED. NO-GO maintained.
Not packaged, not deployed, not uploaded, not real-device.
Key gaps: build-gpt.cjs not self-contained (../split-deep2, ../audit-fail-fix,
acorn HOME fallback); original tests/build still contain HOME deps (patched/
relative-path replacements provided, source untouched); three-edition
real-device verification BLOCKED, classic 1.0.89 still banned.

V04-standard rerun: `python3 rerun_v10.py --out rerun-out` (fresh full clone,
checkout baseline; 12 items 7 PASS / 5 FAIL, exit 1). Negative tests 9/9.
GitHub Actions: v10-independent-rerun.yml uploads raw rerun-out artifact.
