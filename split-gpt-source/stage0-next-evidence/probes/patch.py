#!/usr/bin/env python3
"""Stage0 next: V06-491 pay-config-status auth gate + V06-555 downgrade error semantics.
Applies to split product source (gpt-fix-gate/app) AND formal source (.dscj-build/app).
Idempotent-guarded: each replacement asserted exactly once, refuses if already applied."""
import pathlib, sys

def patch(path, old, new, label):
    p = pathlib.Path(path); s = p.read_text()
    if new in s:
        print(f"SKIP already-applied {label}"); return
    assert s.count(old) == 1, f"{label}: old count={s.count(old)} in {path}"
    p.write_text(s.replace(old, new)); print(f"OK {label}")

SPLIT = pathlib.Path.home()/"workspace/proactivity/gpt-fix-gate/app"
FORMAL = pathlib.Path.home()/"workspace/.dscj-build/app"

# 1) V06-491 split: require verified session (same gate as pay-sign/pay-verify).
#    Renderer has NO configStatus caller (grep: only preload exposure), so no pre-login need.
patch(SPLIT/"main/ipc/pay-tools.js",
"""__fsL101589.ipcMain.handle('dscj-pay-config-status', async () => {
  const cfg = __fsL101589.paySecretFromDb();""",
"""__fsL101589.ipcMain.handle('dscj-pay-config-status', async () => {
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' }; // V06-491: 配置状态不向未验真会话披露
  const cfg = __fsL101589.paySecretFromDb();""",
"split pay-config-status gate")

# 1b) V06-491 formal
patch(FORMAL/"main.js",
"""ipcMain.handle('dscj-pay-config-status', async () => {
  const cfg = paySecretFromDb();""",
"""ipcMain.handle('dscj-pay-config-status', async () => {
  if (!ipcProofOk()) return { ok: false, error: 'ipc_not_allowed' }; // V06-491: 配置状态不向未验真会话披露
  const cfg = paySecretFromDb();""",
"formal pay-config-status gate")

# 2) V06-555 split: schema check BEFORE pre-migration backup in open().
#    Previously backup validateDbFile rejected sv>SCHEMA_VERSION -> verify_failed ->
#    pre_migration_backup_failed masked the real schema_too_new downgrade refusal.
patch(SPLIT/"database/schema/schema-open.js",
"""if (L.chk !== 'ok') throw new Error('integrity:' + L.chk);
L.__up.preMigrationBackupIfNeeded();""",
"""if (L.chk !== 'ok') throw new Error('integrity:' + L.chk);
{ // V06-555: 降级先报 schema_too_new, 不许被迁移前备份校验失败掩盖
  let _sv0 = 0;
  try { const r0 = L.__up.ctx.db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); _sv0 = r0 ? (+r0.v || 0) : 0; } catch (e) {}
  if (_sv0 > L.__up.SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + _sv0 + ' 高于本程序支持的 ' + L.__up.SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
}
L.__up.preMigrationBackupIfNeeded();""",
"split schema early check")

# 2b) V06-555 formal
patch(FORMAL/"db.js",
"""    if (chk !== 'ok') throw new Error('integrity:' + chk);
    preMigrationBackupIfNeeded(); // DB005: 失败抛错中止, 不带病迁移""",
"""    if (chk !== 'ok') throw new Error('integrity:' + chk);
    { // V06-555: 降级先报 schema_too_new, 不许被迁移前备份校验失败掩盖
      let _sv0 = 0;
      try { const r0 = db.prepare("SELECT v FROM meta WHERE k='schema_version'").get(); _sv0 = r0 ? (+r0.v || 0) : 0; } catch (e) {}
      if (_sv0 > SCHEMA_VERSION) throw new Error('schema_too_new: 数据库版本 ' + _sv0 + ' 高于本程序支持的 ' + SCHEMA_VERSION + '，请升级软件后再打开，不要用旧版营业');
    }
    preMigrationBackupIfNeeded(); // DB005: 失败抛错中止, 不带病迁移""",
"formal schema early check")
print("ALL PATCHED")
