# V03 clean-clone raw evidence + hash recalc (vpack10)

Fixed SHA: `ec169a277361d707562b40f92020d5c41c1b2713` (vpack9)
Repo: `wjf981981-ops/dianshichengjin-downloads`
Owner approved running 2026-12-22.

## True clean clone (no copied files)
Fresh `git clone --filter=blob:none --sparse --no-checkout`, sparse
`split-deep2-source split-gpt-source`, checkout fixed SHA.
HEAD matched, `git status --porcelain` 0 lines before and after,
copied untracked files into clone = 0. Tracked vpack9 code run directly.
Raw stdout/stderr/exit for every command in `logs/` (see cleanclone-meta.log).

- gate: `node split-gpt-source/vpack9/gate-v03.cjs --require-git --log-dir <vpack10/logs>`
  exit 0, GIT-LIVE 8/8, double-run 34/34, stdout_sha256
  `6f3e75ef6dc20cd9f3c2a6a4a2ef3fab9f1f3f2c980387a2249e84c75241601c` identical,
  default no-args foreign cwd exit 0, N1-N8 8/8 rejected, RESULT PASS.
- param-test: exit 0, P1-P13 13/13 (incl. P9 no-logdir/no-positional,
  P10 --log-dir DIR + positionals, P11 single-dash -x exit 2,
  P12 foreign-cwd default, P13 foreign-cwd positional).
- neg-extra: exit 0, N9 output-diff / N10 state-diff /
  N11-no-logdir / N11-with-logdir 4/4 rejected exit 1.

## Hash recalc (independent)
`logs/hash-recalc.stdout.log`: vpack9 HASHES.csv and LOG-SHA256.csv
recomputed byte-for-byte from tracked clone files, mismatch 0, RESULT PASS.
Recompute anytime: `python3 split-gpt-source/vpack10/verify-hashes.py`
(also covers vpack10 LOG-SHA256.csv).

## Rerun
```
git clone --filter=blob:none --sparse https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git sparse-checkout set split-deep2-source split-gpt-source
git checkout <vpack10 new SHA>
node split-gpt-source/vpack9/gate-v03.cjs --require-git
node split-gpt-source/vpack9/param-test.cjs
node split-gpt-source/vpack9/neg-extra.cjs
python3 split-gpt-source/vpack10/verify-hashes.py
```

## Boundary
headless node:sqlite, not real device / not production better-sqlite3;
big-data/HTTP/true dual-machine uncovered; NO-GO maintained,
not self-claimed V03 pass. Not packaged/deployed/overwriting usable version.
Old vpack8/vpack9 evidence retained.
