'use strict';
/* V09 U04 第五轮: 缓存上一版 Setup 兜底的身份/完整性/启动结果校验。
   原 findPreviousSetup 只看目录里有 >1MB 的 .exe 就打开: 任意文件
   改名、截断包、错版本包都会被当上一版安装, 且 shell.openPath
   未 await 未查返回值, 打开失败也报"已打开"并退出。
   现: 下载完成时 setup-fallback 落 sidecar 清单(版本/文件名/大小/
   sha256); 回滚前 verifyPreviousSetup 逐项核对 sidecar 版本=
   previous、文件名纯名、文件非符号链接、大小+sha256 全对、PE
   头 MZ; 任一不符拒绝打开。launchSetup await openPath 并查
   返回的错误字符串, 失败/抛错一律报失败给调用方 fail-closed。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
let peId = null, setupTrust = null;
try { peId = require('./pe-identity.js'); } catch (e) { peId = null; }
try { setupTrust = require('./setup-trust.js'); } catch (e) { setupTrust = null; }

const SIDECAR = 'setup-manifest.json';
const MAX_TOTAL = 320 * 1024 * 1024;

function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }
function sha256File(p) {
  const h = crypto.createHash('sha256');
  const fd = fs.openSync(p, 'r');
  try {
    const buf = Buffer.alloc(1024 * 1024);
    for (;;) {
      const n = fs.readSync(fd, buf, 0, buf.length, null);
      if (!n) break;
      h.update(buf.subarray(0, n));
    }
  } finally { fs.closeSync(fd); }
  return h.digest('hex');
}

/* sidecar 落盘: 与整包同目录, 原子写+fsync。下载校验通过后调用。 */
function writeSetupSidecar(dir, manifest) {
  const rec = { version: manifest.version, filename: manifest.filename,
    size: manifest.size, sha256: manifest.sha256 };
  const p = path.join(dir, SIDECAR);
  const tmp = p + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeFileSync(fd, JSON.stringify(rec), 'utf8'); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(tmp, p);
  return p;
}

/* 核对缓存 Setup 就是 previous 版且完整。返回 {ok,path,version}
   或 {ok:false,error}; 不抛错, 调用方据此 fail-closed。 */
function verifyPreviousSetup(root, previous, opts) {
  try {
    if (!root || !isVer(previous)) return { ok: false, error: 'bad_previous' };
    const dir = path.join(root, 'setup-download', previous);
    let rec;
    try { rec = JSON.parse(fs.readFileSync(path.join(dir, SIDECAR), 'utf8')); }
    catch (e) { return { ok: false, error: 'sidecar_missing' }; }
    if (!rec || rec.version !== previous) return { ok: false, error: 'version_mismatch' };
    if (!/^[\w.\-]+\.exe$/i.test(String(rec.filename || '')) ||
        String(rec.filename).includes('..'))
      return { ok: false, error: 'bad_filename' };
    if (!Number.isInteger(rec.size) || rec.size <= 1024 * 1024 ||
        rec.size > MAX_TOTAL) return { ok: false, error: 'bad_size' };
    if (!/^[0-9a-f]{64}$/.test(String(rec.sha256 || '')))
      return { ok: false, error: 'bad_sha256' };
    const p = path.join(dir, rec.filename);
    const st = fs.lstatSync(p);
    if (!st.isFile() || st.isSymbolicLink()) return { ok: false, error: 'not_regular_file' };
    if (st.size !== rec.size) return { ok: false, error: 'size_mismatch' };
    const fd = fs.openSync(p, 'r');
    try {
      const head = Buffer.alloc(2);
      if (fs.readSync(fd, head, 0, 2, 0) !== 2 ||
          head[0] !== 0x4d || head[1] !== 0x5a)
        return { ok: false, error: 'not_pe' };
    } finally { fs.closeSync(fd); }
    const digest = sha256File(p);
    if (digest !== rec.sha256) return { ok: false, error: 'hash_mismatch' };
    /* 第九轮信任锚: sidecar 与 exe 同处可写目录, 自洽不算身份。
       previous 必须在应用内嵌锚表(随包发布、受稳定清单保护)
       且文件名/大小/摘要与锚逐项一致; 无锚拒绝, fail-closed。 */
    if (!setupTrust) return { ok: false, error: 'setup_trust_missing' };
    const table = (opts && Array.isArray(opts.anchorTable)) ? opts.anchorTable
      : setupTrust.loadAnchorTable();
    const anchor = setupTrust.anchorFor(table, previous);
    if (!anchor) return { ok: false, error: 'no_trust_anchor' };
    if (anchor.filename !== rec.filename || anchor.size !== rec.size ||
        anchor.sha256 !== digest)
      return { ok: false, error: 'trust_anchor_mismatch' };
    /* PE 身份真实解析(资源目录 VS_VERSIONINFO), 非字符串扫描 */
    if (!peId) return { ok: false, error: 'pe_identity_missing' };
    let id;
    try { id = peId.parsePeIdentity(fs.readFileSync(p)); }
    catch (e) { return { ok: false, error: String(e && e.message || e) }; }
    if (id.fileVersion !== previous && id.fileVersion !== previous + '.0')
      return { ok: false, error: 'pe_version_mismatch:' + id.fileVersion };
    if (!/点[食石]成金/.test(id.productName))
      return { ok: false, error: 'pe_product_mismatch:' + id.productName };
    return { ok: true, path: p, version: previous, size: rec.size,
      signed: id.signed, anchored: true };
  } catch (e) {
    return { ok: false, error: 'verify_exception:' + String(e && e.message || e) };
  }
}

/* PE 身份(第九轮真实解析): 保留导出名兼容旧探针, 内部走
   pe-identity 资源目录解析; 解析失败返回空身份不放行。 */
function peIdentity(buf) {
  try {
    const id = peId.parsePeIdentity(buf);
    return { fileVersions: [id.fileVersion], productNames: [id.productName],
      signed: id.signed };
  } catch (e) { return { fileVersions: [], productNames: [], signed: false }; }
}
/* Setup 安装尝试标记: openPath 成功只证明打开, 不证明装完。
   启动前记 attempts, 装完重启 cur===previous 复验通过才清;
   同一 previous 已试 2 次仍没装上, 不再循环打开, fail-closed。 */
const ATTEMPT = 'setup-attempt.json';
function readSetupAttempt(root) {
  try {
    const r = JSON.parse(fs.readFileSync(path.join(root, ATTEMPT), 'utf8'));
    if (r && isVer(r.previous) && Number.isInteger(r.attempts)) return r;
  } catch (e) {}
  return null;
}
function noteSetupAttempt(root, previous) {
  const cur = readSetupAttempt(root);
  const rec = { previous, attempts: (cur && cur.previous === previous ? cur.attempts : 0) + 1,
    at: new Date().toISOString() };
  const p = path.join(root, ATTEMPT), tmp = p + '.tmp-' + process.pid;
  const fd = fs.openSync(tmp, 'w');
  try { fs.writeFileSync(fd, JSON.stringify(rec), 'utf8'); fs.fsyncSync(fd); }
  finally { fs.closeSync(fd); }
  fs.renameSync(tmp, p);
  return rec;
}
function clearSetupAttempt(root) {
  try { fs.unlinkSync(path.join(root, ATTEMPT)); } catch (e) {}
}

/* 启动安装包并确认结果: Electron shell.openPath 返回 Promise<string>,
   空串=成功, 非空=错误信息。必须 await, 失败不许报已打开。 */
async function launchSetup(openPath, setupPath) {
  try {
    const err = await openPath(setupPath);
    if (err) return { ok: false, error: String(err) };
    return { ok: true };
  } catch (e) {
    return { ok: false, error: String(e && e.message || e) };
  }
}

module.exports = { SIDECAR, writeSetupSidecar, verifyPreviousSetup, launchSetup,
  peIdentity, readSetupAttempt, noteSetupAttempt, clearSetupAttempt };
