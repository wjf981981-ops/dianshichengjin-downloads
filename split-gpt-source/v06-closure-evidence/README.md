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
