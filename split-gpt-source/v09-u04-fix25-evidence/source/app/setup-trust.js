'use strict';
/* V09 U04 第九轮: Setup 信任锚。sidecar 与未签名 exe 同处
   userData 可写目录, 两者一起被换时哈希自洽也证明不了身份
   (GPT P0)。信任锚随应用发布、位于安装树 resources/app 内,
   受稳定清单整树哈希保护: setup-trust.json 记录每个已发布
   Setup 的 version/filename/size/sha256, 打包时由
   gen-setup-trust.py 对真实产物计算后写入下一版应用。
   回滚核验时 previous 版必须在锚内且大小/摘要逐项一致;
   无锚条目一律拒绝打开缓存 Setup(fail-closed), 不以
   sidecar+PE 自报身份放行。Authenticode 签名当前没有,
   不冒充发布方验证; 将来签名后仍保留锚摘要双核。 */
const fs = require('fs');
const path = require('path');

function isVer(v) { return /^\d+\.\d+\.\d+$/.test(String(v || '')); }

/* 校验锚表结构, 任一条目不合法整表作废(防锚被改一半放行) */
function validateAnchorTable(t) {
  if (!t || typeof t !== 'object' || !Array.isArray(t.setups)) return null;
  const seen = new Set();
  for (const e of t.setups) {
    if (!e || !isVer(e.version) || seen.has(e.version)) return null;
    seen.add(e.version);
    if (!/^[\w.\-]+\.exe$/i.test(String(e.filename || '')) ||
        String(e.filename).includes('..')) return null;
    if (!Number.isInteger(e.size) || e.size <= 1024 * 1024 ||
        e.size > 320 * 1024 * 1024) return null;
    if (!/^[0-9a-f]{64}$/.test(String(e.sha256 || ''))) return null;
  }
  return t.setups;
}

/* 读应用内锚表(与本模块同目录); 缺失/损坏返回 null */
function loadAnchorTable(dir) {
  try {
    const raw = fs.readFileSync(path.join(dir || __dirname, 'setup-trust.json'), 'utf8');
    return validateAnchorTable(JSON.parse(raw));
  } catch (e) { return null; }
}

function anchorFor(setups, version) {
  if (!Array.isArray(setups)) return null;
  return setups.find(e => e.version === version) || null;
}

module.exports = { validateAnchorTable, loadAnchorTable, anchorFor };
