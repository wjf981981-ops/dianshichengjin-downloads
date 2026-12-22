# V03 true clean-clone + param/N11 dual-mode (vpack9)

Fixed SHA: `67591727a333df28854f04bde0fac3cd2cba9313` (vpack8)
Repo: `wjf981981-ops/dianshichengjin-downloads`
Owner approved running 2026-12-22.

## True clean clone
Fresh sparse clone, checkout fixed SHA, HEAD matched, tracked status 0 before/after.
Tracked gate run directly from repo (no copied files):
`node split-gpt-source/vpack8/gate-v03.cjs --require-git --log-dir <logs/tracked>`
exit 0, GIT-LIVE 8/8, double-run 34/34, stdout_sha256 6f3e75ef... identical.
vpack9 gate also exit 0 same results (logs/gate.log).

## Param combos P1-P13 (logs/param-test.log)
P9 no --log-dir + no positional: exit 0 PASS.
P10 --log-dir DIR separate + positionals: exit 0 PASS.
P11 single-dash -x: exit 2 USAGE ERROR (gate now rejects any leading-dash unknown).
P12 foreign cwd gate defaults: exit 0 PASS.
P13 foreign cwd explicit positionals no --log-dir: exit 0 PASS.
param_tests=13/13.

## N11 dual mode (logs/neg-extra.log)
N9 output-diff, N10 state-diff, N11-no-logdir, N11-with-logdir: 4/4 rejected exit 1.

## Log hashes
See LOG-SHA256.csv (10 logs, bytes+sha256 recomputable).

## Rerun
```
git clone --filter=blob:none --sparse https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git sparse-checkout set split-deep2-source split-gpt-source
git checkout <vpack9 new SHA>
node split-gpt-source/vpack9/gate-v03.cjs --require-git
node split-gpt-source/vpack9/param-test.cjs
node split-gpt-source/vpack9/neg-extra.cjs
```

## Boundary
headless node:sqlite, not real device / not production better-sqlite3;
big-data/HTTP/true dual-machine uncovered; NO-GO maintained, not self-claimed V03 pass.
Not packaged/deployed/overwriting usable version. Old vpack8 evidence retained.
