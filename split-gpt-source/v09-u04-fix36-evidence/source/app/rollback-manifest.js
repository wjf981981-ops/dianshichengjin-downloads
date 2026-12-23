'use strict';
/* V09 U04 稳定版完整文件清单(纯逻辑可单测)。
   完整集合 = 程序目录(resources/app)递归枚举的全部文件:
   界面/主进程/预载/数据层/图标/语音/驱动/tools/node_modules
   无一遗漏, 不是只挑核心文件。唯一排除:
   - *.bak* 编辑备份(打包从不带入, 非运行文件);
   - *.tmp-<pid> 本模块恢复时的瞬时文件。
   排除规则收集/校验/恢复三处共用同一谓词, 不会出现
   清单里没有却被当额外文件删除的情况。 */
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');
/* 缺任一必需文件说明程序目录不完整, 收集直接抛错阻止升级 */
const REQUIRED_CORE = ['index.html', 'waiter.html', 'main.js', 'preload.js',
  'db.js', 'devices.js', 'hot-update.js', 'rollback-guard.js',
  'rollback-manifest.js', 'rollback-deferred.js', 'rollback-helper.js', 'rollback-setup.js',
  'pe-identity.js', 'setup-trust.js', 'setup-trust.json',
  'setup-fallback.js', 'tools-agent.js',
  'package.json', 'icon.ico'];
function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
/* Windows 路径语义(GPT U04 第四轮): 清单名按 Windows 文件
   系统判定合法性, 不能只按 POSIX。拒绝: 反斜杠/冒号(盘符与
   ADS)/控制字符/尾点尾空格别名/DOS 保留名(CON/PRN/AUX/NUL/
   COM1-9/LPT1-9 含扩展名)/单段>255 字节/空点段。 */
const DOS_RESERVED = /^(con|prn|aux|nul|com[1-9]|lpt[1-9])(\..*)?$/i;
function validName(n) {
  if (typeof n !== 'string' || !n || n.length > 512) return false;
  if (n.includes('\\') || n.includes(':') || n.includes('\0')) return false;
  if (/[\x00-\x1f\x7f]/.test(n) || path.isAbsolute(n)) return false;
  if (n !== n.normalize('NFC')) return false;
  return n.split('/').every(seg => seg && seg !== '.' && seg !== '..' &&
    !seg.endsWith('.') && !seg.endsWith(' ') &&
    Buffer.byteLength(seg, 'utf8') <= 255 && !DOS_RESERVED.test(seg));
}
/* Windows 大小写不敏感+NFC: 两名仅大小写/规范化不同=同一文件 */
function nameKey(n) { return String(n).normalize('NFC').toLowerCase(); }
function isExcluded(rel) {
  return rel.split('/').some(seg =>
    /(^|\.)bak($|[-.])/.test(seg) || /\.tmp-\d+$/.test(seg));
}
function validManifest(files) {
  if (!Array.isArray(files) || !files.length) return false;
  const seen = new Set();
  for (const f of files) {
    if (!f || typeof f !== 'object' || Array.isArray(f)) return false;
    if (!validName(f.name) || seen.has(nameKey(f.name))) return false;
    seen.add(nameKey(f.name));
    if (!/^[0-9a-f]{64}$/.test(String(f.sha256 || ''))) return false;
    if (!Number.isInteger(f.size) || f.size < 0) return false;
  }
  return true;
}
function manifestDigest(files) {
  const canon = files.map(f => [f.name, f.sha256, f.size])
    .sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0));
  return sha256(Buffer.from(JSON.stringify(canon), 'utf8'));
}
function cleanFiles(files) {
  return files.map(f => ({ name: f.name, sha256: f.sha256, size: f.size }));
}
function assertNoWinDuplicates(names) {
  const seen = new Map();
  for (const n of names) {
    const k = nameKey(n);
    if (seen.has(k) && seen.get(k) !== n) {
      throw new Error('windows_duplicate_path:' + seen.get(k) + '|' + n);
    }
    seen.set(k, n);
  }
}
function walkFiles(baseDir) {
  const out = [];
  const stack = [''];
  while (stack.length) {
    const rel = stack.pop();
    const dir = rel ? path.join(baseDir, rel) : baseDir;
    for (const name of fs.readdirSync(dir)) {
      const r = rel ? rel + '/' + name : name;
      const st = fs.lstatSync(path.join(baseDir, r));
      if (st.isDirectory() && !st.isSymbolicLink()) stack.push(r);
      else out.push(r);
    }
  }
  return out.sort();
}
/* 递归收集程序目录完整集合。overrides={name:absPath} 用于热版
   界面文件(内容在热版目录, 清单名仍是 index.html/waiter.html)。
   符号链接/缺必需文件/空目录一律抛错, 不生成残缺清单。 */
function collectEntries(appDir, overrides) {
  const names = walkFiles(appDir).filter(n => !isExcluded(n));
  assertNoWinDuplicates(names);
  const entries = [];
  for (const name of names) {
    const p = (overrides && overrides[name]) || path.join(appDir, name);
    const st = fs.lstatSync(p);
    if (st.isSymbolicLink() || !st.isFile()) {
      throw new Error('invalid_app_file:' + name);
    }
    entries.push({ name, path: p });
  }
  const have = new Set(entries.map(e => e.name));
  for (const core of REQUIRED_CORE) {
    if (!have.has(core)) throw new Error('missing_core_file:' + core);
  }
  return entries;
}
/* 安装目录根: 生产布局 <安装根>/resources/app(main.js 所在),
   Velopack 的 app-<版本> 目录与 NSIS 的 $INSTDIR 都是这个根,
   安装包升级替换的正是这一整棵树(Electron 运行时 exe/dll/pak/
   locales + resources/app)。非生产布局(源码目录直跑)返回
   appDir 本身。 */
function installRootOf(appDir) {
  const dir = path.resolve(appDir);
  if (path.basename(dir) === 'app' &&
      path.basename(path.dirname(dir)) === 'resources') {
    return path.dirname(path.dirname(dir));
  }
  return dir;
}
/* GPT U04 第三轮: 清单范围=安装包升级替换范围。生产布局下
   递归枚举安装根全部文件, 清单名相对安装根(如
   Dianshichengjin.exe、locales/zh-CN.pak、
   resources/app/main.js), 运行时文件不再漏在清单外;
   overrides 仍按 app 相对名传(index.html 等热版映射)。
   缺根目录 exe/resources.pak/icudtl.dat 说明运行时不完整,
   抛错阻止升级。非生产布局退回 app 目录完整集合。 */
/* GPT U04 第六轮: 运行时 23 项逐项必需(与真实 Velopack
   slim-stage / NSIS payload 运行时清单逐项一致), 缺任一项
   收集抛错阻止升级, 不许只查 4 项就放行残缺运行时。 */
const REQUIRED_RUNTIME = ['Dianshichengjin.exe', 'LICENSE',
  'LICENSES.chromium.html', 'chrome_100_percent.pak',
  'chrome_200_percent.pak', 'd3dcompiler_47.dll', 'ffmpeg.dll',
  'icon.ico', 'icudtl.dat', 'libEGL.dll', 'libGLESv2.dll',
  'locales/en-US.pak', 'locales/ja.pak', 'locales/ko.pak',
  'locales/zh-CN.pak', 'locales/zh-TW.pak', 'resources.pak',
  'snapshot_blob.bin', 'v8_context_snapshot.bin', 'version',
  'vk_swiftshader.dll', 'vk_swiftshader_icd.json', 'vulkan-1.dll'];
function collectInstallEntries(appDir, overrides) {
  const root = installRootOf(appDir);
  if (root === path.resolve(appDir)) return collectEntries(appDir, overrides);
  const names = walkFiles(root).filter(n => !isExcluded(n));
  assertNoWinDuplicates(names);
  const entries = [];
  for (const name of names) {
    const appRel = name.startsWith('resources/app/')
      ? name.slice('resources/app/'.length) : null;
    const p = (appRel && overrides && overrides[appRel]) ||
      path.join(root, name);
    const st = fs.lstatSync(p);
    if (st.isSymbolicLink() || !st.isFile()) {
      throw new Error('invalid_install_file:' + name);
    }
    entries.push({ name, path: p });
  }
  const have = new Set(entries.map(e => e.name));
  for (const core of REQUIRED_CORE) {
    if (!have.has('resources/app/' + core)) {
      throw new Error('missing_core_file:resources/app/' + core);
    }
  }
  for (const rt of REQUIRED_RUNTIME) {
    if (!have.has(rt)) throw new Error('missing_runtime_file:' + rt);
  }
  return entries;
}
/* entries=[{name,path}] -> [{name,sha256,size}] */
function buildManifest(entries) {
  if (!Array.isArray(entries) || !entries.length) throw new Error('invalid_manifest');
  const files = [];
  for (const e of entries) {
    if (!e || !validName(e.name) || typeof e.path !== 'string') {
      throw new Error('invalid_manifest');
    }
    const buf = fs.readFileSync(e.path);
    files.push({ name: e.name, sha256: sha256(buf), size: buf.length });
  }
  if (!validManifest(files)) throw new Error('invalid_manifest');
  return files;
}
/* 完整集合校验: 清单内逐文件哈希 + 目录里不许有清单外文件
   (新版独有文件残留=混合版本, 不算回滚成功; 排除规则内
   的编辑备份/瞬时文件不计)。opts.allowExtra 仅供校验混杂
   目录时显式放宽。 */
function verifyManifest(files, baseDir, opts) {
  const mismatches = [];
  if (!validManifest(files)) return { ok: false, mismatches: ['<invalid-manifest>'] };
  for (const f of files) {
    try {
      const p = path.join(baseDir, f.name);
      const st = fs.lstatSync(p);
      if (!st.isFile() || st.isSymbolicLink() || st.size !== f.size) { mismatches.push(f.name); continue; }
      if (sha256(fs.readFileSync(p)) !== f.sha256) mismatches.push(f.name);
    } catch (e) { mismatches.push(f.name); }
  }
  if (!(opts && opts.allowExtra)) {
    try {
      const want = new Set(files.map(f => nameKey(f.name)));
      for (const rel of walkFiles(baseDir)) {
        if (!want.has(nameKey(rel)) && !isExcluded(rel)) mismatches.push('extra:' + rel);
      }
    } catch (e) { mismatches.push('<unreadable-dir>'); }
  }
  return { ok: mismatches.length === 0, mismatches };
}
/* entries 集合与清单是否逐文件一致(热版回滚后目录不在一处,
   按 entries 映射校验完整集合, 不降标准)。 */
function verifyEntries(files, entries) {
  if (!validManifest(files)) return { ok: false, mismatches: ['<invalid-manifest>'] };
  let actual;
  try { actual = buildManifest(entries); } catch (e) {
    return { ok: false, mismatches: ['<unreadable-entries>'] };
  }
  const mismatches = [];
  const want = new Map(files.map(f => [nameKey(f.name), f]));
  const got = new Map(actual.map(f => [nameKey(f.name), f]));
  for (const [key, f] of want) {
    const g = got.get(key);
    if (!g || g.sha256 !== f.sha256 || g.size !== f.size) mismatches.push(f.name);
  }
  for (const [key, g] of got) {
    if (!want.has(key)) mismatches.push('extra:' + g.name);
  }
  return { ok: mismatches.length === 0, mismatches };
}
/* 安装范围对照(GPT U04 第四轮): 清单树=安装包替换的整棵树;
   树外项逐项登记不假装覆盖: Velopack 的 Update.exe/packages
   在 current 树外(升级器自身/版本包缓存, 回滚不触碰);
   NSIS 的卸载.exe 在 $INSTDIR 树内会被清单收集, 快捷方式/
   注册表在树外(指向同一 exe 路径, 回滚后仍有效)。 */
function installScopeInfo(appDir) {
  const root = installRootOf(appDir);
  const parent = path.dirname(root);
  const outside = [];
  let layout = root === path.resolve(appDir) ? 'source' : 'installed-tree';
  if (path.basename(root) === 'current' &&
      fs.existsSync(path.join(parent, 'Update.exe'))) {
    layout = 'velopack-current';
    outside.push('Update.exe', 'packages/');
  }
  if (fs.existsSync(path.join(root, '卸载.exe'))) layout = 'nsis-installed';
  return { root, layout, outside,
    tree: 'exe/dll/pak/locales + resources/app (recursive, exact set)' };
}
module.exports = { REQUIRED_CORE, REQUIRED_RUNTIME, sha256, validName, nameKey,
  installScopeInfo,
  isExcluded, validManifest, manifestDigest, cleanFiles, walkFiles,
  collectEntries, installRootOf, collectInstallEntries,
  buildManifest, verifyManifest, verifyEntries };
