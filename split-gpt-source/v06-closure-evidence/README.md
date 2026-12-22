# V06 closure evidence (IPC对照)

Baseline: 8e831bf9387c0915377b1dc1798beefd52ab0761 (V05 evidence HEAD)
Repo: wjf981981-ops/dianshichengjin-downloads
Orig: split-gpt-source/vpack21/source-app/main.js + preload.js
Split: split-gpt-source/app/main/** + app/preload/**

Result: main registrations 90=90 (86 ipcMain.* + 4 wrapper _handle/_on:
dscj-session-set/login/lock, dscj-pbkdf2), channels equal, types equal,
no duplicates. Preload refs 106=106, channels 95=95, types equal.
Union 96 channels in ipc-map.csv. Every invoke has a handle; every send
has an on. Dynamic channel names: 0.
Old vpack V06 counted 86/95 (missed wrapper registrations); corrected here.

Rerun (GPT/Actions): sparse clone, checkout baseline, then
  python3 gate-v06.py --clone <repo>
  python3 neg-test.py --clone <repo>
  python3 verify-hashes.py
Actions prep: v06-rerun.yml in this pack (copy to .github/workflows/ on audit branch).
NO-GO maintained. Not packaged/deployed. Headless static, not real-device.

## Contract extension (per-channel params/return/permission/caller, forged sender, migration)

Runtime probe (mock Electron, real main/preload/db code, node:sqlite adapter,
global fetch stubbed offline): 563 cases = 535 PASS / 13 FAIL / 15 BLOCKED,
plus preload suite 13/13. Raw log logs/probe.log, machine results
probe-results.json + probe-results-preload.json + ipc-results.csv.
Per-channel contract: ipc-inventory.csv (96 rows: 90 inbound = 75 handle +
15 on, 6 push; handler params, permission class, preload bridge/method/
validation, renderer caller files, return hints). Permission: admin-only 40,
sender-only 46, session-self 3, drawer 1. No preload bridge:
dscj-print-agent-token-rotate only. Zero renderer caller: 27 channels
(listed in SUMMARY.json; renderer-tree scan only, main-injected calls excluded).

Forged sender matrix 360/360 blocked (90 channels x not-a-window / remote
frame / file-other-page / null sender). Admin channels unauthenticated
40/40 blocked. Session upgrade/downgrade/lock/expiry/token-restore,
schema v1->v2 upgrade, payload schema stamp, pre-migration encrypted
backup (upgrade and downgrade), data-dir copy conflict/identical/symlink:
probed, see ipc-results.csv.

FAIL findings (open, not fixed here): sender check unanchored
/index.html/ regex (any-path/subframe/missing-frame spoofs pass);
unauthenticated pay-sign/pay-verify oracle; unauthenticated remember-get
returns stored password; unauthenticated db-load discloses passHash
(documented residual); drawer gate accepts self-reported cashier role /
checkout flag; schema downgrade error swallowed (createDb/info ok:true,
save cryptic error). BLOCKED: network/hardware/Windows valid paths and
real installer upgrade/downgrade (15 cases).

Rerun contract probe (Node >=22 for node:sqlite):
  node probe-ipc.cjs --clone <repo> --out probe-results.json
  python3 inventory.py --clone <repo>
Gate PASS = evidence consistency only; FAIL findings remain. NO-GO.
