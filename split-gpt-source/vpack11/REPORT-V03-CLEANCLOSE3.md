# V03 P14/P15 + clean-clone raw + hash recalc (vpack11)

Fixed base: vpack10 `5018d8659a2230531ca132396a640b72bd302216`
Repo `wjf981981-ops/dianshichengjin-downloads`, path `split-gpt-source/vpack11/`

## Clean clone raw evidence
`logs/cleanclone-raw.log` records the actual commands and outputs:
`git clone --filter=blob:none --sparse --no-checkout`, `sparse-checkout set
split-deep2-source split-gpt-source`, `checkout 5018d86...`, `rev-parse HEAD`
(= fixed SHA), sparse list, and full
`git status --porcelain --untracked-files=all` before AND after (0 lines both,
full output in raw log). Copied untracked files into clone: 0.
Tracked code run: `split-gpt-source/vpack9/gate-v03.cjs`, `neg-extra.cjs`.
Staging code run: vpack11 `param-test.cjs` (spawns tracked vpack9 gate),
`verify-hashes.py`. Owner approved running.

## Results (raw stdout/stderr/exit in logs/)
- gate `--require-git` exit 0, GIT-LIVE 8/8, double-run 34/34,
  stdout_sha256 6f3e75ef... identical, N1-N8 8/8 rejected, RESULT PASS
- param-test exit 0, P1-P15 15/15. New: P14 `--log-dir DIR` NO positional
  exit 0; P15 `--log-dir=DIR` NO positional exit 0. Full commands in
  PARAM_CMD lines. Matrix logdir{none,separate,equals} x positional{yes,no}
  now fully covered (P1,P3,P9,P10,P14,P15).
- neg-extra exit 0, N9/N10/N11-no-logdir/N11-with-logdir 4/4 rejected
- hash recalc exit 0: vpack9 HASHES 19/19 + LOG 10/10, vpack10 HASHES 17/17
  + LOG 12/12, mismatch 0, RESULT PASS. `verify-hashes.py` rerunnable;
  it also checks vpack11 LOG-SHA256.csv when present beside it.

## Boundary
headless node:sqlite, not real device / not production better-sqlite3;
big-data/HTTP/true dual-machine uncovered. NO-GO maintained, pending GPT
re-review at new SHA; V03 not self-claimed passed. Not packaged/deployed/
overwritten.
