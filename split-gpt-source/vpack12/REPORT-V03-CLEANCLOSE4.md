# V03 clean-clone full verification (vpack12)

Fixed base: vpack11 `ffdaa8e8d6fe14a033e90e32f9fa69ed76a71f6e`
Repo `wjf981981-ops/dianshichengjin-downloads`, path `split-gpt-source/vpack12/`

## Clean clone raw evidence
`logs/cleanclone-raw.log` records actual commands/outputs: sparse blobless
clone, sparse-checkout set, checkout of fixed SHA, rev-parse HEAD (= fixed
SHA), sparse list, full `git status --porcelain --untracked-files=all`
before AND after (0 lines both). Copied untracked files into clone: 0.
Tracked code run: `split-gpt-source/vpack9/gate-v03.cjs`,
`split-gpt-source/vpack11/param-test.cjs`,
`split-gpt-source/vpack9/neg-extra.cjs`.
Staging code run: vpack12 `verify-hashes.py`. Owner approved running.

## Results (raw stdout/stderr/exit in logs/)
- gate `--require-git` exit 0, GIT-LIVE 8/8, double-run 34/34,
  stdout_sha256 6f3e75ef... identical, foreign-cwd no-args exit 0,
  N1-N8 8/8 rejected, RESULT PASS
- param-test (tracked vpack11) exit 0, P1-P15 15/15 incl. P14/P15
  log-dir no-positional; matrix logdir{none,separate,equals} x
  positional{yes,no} covered; full commands in PARAM_CMD lines
- neg-extra exit 0, N9/N10/N11-no-logdir/N11-with-logdir 4/4 rejected
- hash recalc exit 0: vpack10 HASHES 17/17 + LOG 12/12, vpack11
  HASHES 19/19 + LOG 13/13, mismatch 0, RESULT PASS.
  `verify-hashes.py` rerunnable; also checks vpack12 LOG-SHA256.csv
  when present beside it.

## Boundary
headless node:sqlite, not real device / not production better-sqlite3;
big-data/HTTP/true dual-machine uncovered. NO-GO maintained, pending GPT
re-review at new SHA; V03 not self-claimed passed. Not packaged/deployed/
overwritten.
