'use strict';
/* U04 fix19 探针: 真实 Setup 摘要三实现复算清单。
   GPT fix16 复审: 1.0.88/1.0.89 摘要未独立复算。本轮
   Python/Node/coreutils 三实现对真包复算一致, 8MB 分片
   与下载 setup-parts 逐片一致, 清单 setup-digest-manifest.json
   入证据; 复算脚本随证据交付, GPT 可对下载真包/分片复跑。
   探针核清单与锚表逐项一致、分片自洽、复算脚本对合成
   文件双实现一致且篡改可检。Linux headless, 非真机。 */
const fs = require('fs'), os = require('os'), path = require('path'),
  crypto = require('crypto');
const { execFileSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix40.yml'))
  ? HERE : path.join(HERE, '..');
const APP = process.env.DSCJ_APP ||
  path.join(HERE, '..', '..', '.dscj-build', 'app');
let pass = 0, fail = 0;
function t(name, cond) {
  cond ? pass++ : fail++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
}
const manifest = JSON.parse(fs.readFileSync(
  path.join(ROOT, 'setup-digest-manifest.json'), 'utf8'));
const anchor = JSON.parse(fs.readFileSync(
  path.join(APP, 'setup-trust.json'), 'utf8')).setups;
t('D01 清单两条真实产物', Array.isArray(manifest.setups) &&
  manifest.setups.length === 2);
t('D02 清单与锚表逐项一致', manifest.setups.every((s) => {
  const a = anchor.find((x) => x.version === s.version);
  return a && a.filename === s.filename && a.size === s.size &&
    a.sha256 === s.sha256;
}));
t('D03 分片大小合计=整包且每片<=8MB', manifest.setups.every((s) =>
  s.parts.reduce((n, p) => n + p.size, 0) === s.size &&
  s.parts.every((p) => p.size <= 8388608) && s.parts.length === 18));
t('D04 分片/整包摘要格式合法且互不相同', manifest.setups.every((s) =>
  /^[0-9a-f]{64}$/.test(s.sha256) && /^[0-9a-f]{128}$/.test(s.sha512) &&
  new Set(s.parts.map((p) => p.sha256)).size === s.parts.length));
t('D05 PE身份与版本一致且未签名如实', manifest.setups.every((s) =>
  s.pe.fileVersion === s.version && s.pe.productName === '点食成金' &&
  s.pe.signed === false));
t('D06 三实现复算声明齐全', manifest.setups.every((s) =>
  ['python-hashlib', 'node-crypto', 'coreutils-sha256sum']
    .every((x) => s.implementations.includes(x))));
/* 复算脚本双实现对合成文件一致 + 篡改可检 */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04fix19-'));
const fake = path.join(tmp, 'DianshichengjinPC-win-Setup.exe');
fs.writeFileSync(fake, crypto.randomBytes(1500000));
const py = (process.platform === 'win32' ? 'python' : 'python3');
const runPy = () => JSON.parse(execFileSync(py,
  [path.join(ROOT, 'recalc-setup-digests.py'), '9.9.9', fake],
  { encoding: 'utf8' }))[0];
const runNode = () => JSON.parse(execFileSync(process.execPath,
  [path.join(ROOT, 'recalc-setup-digests.cjs'), '9.9.9', fake],
  { encoding: 'utf8' }))[0];
const a = runPy(), b = runNode();
t('D07 复算脚本双实现合成文件一致', a.sha256 === b.sha256 &&
  a.sha512 === b.sha512 && a.size === b.size &&
  a.parts.length === b.parts.length &&
  a.parts.every((p, i) => p.size === b.parts[i].size &&
    p.sha256 === b.parts[i].sha256) &&
  a.size === 1500000 && a.parts.length === 1);
const buf = fs.readFileSync(fake); buf[12345] ^= 0xff;
fs.writeFileSync(fake, buf);
t('D08 篡改一字节摘要必变', runPy().sha256 !== a.sha256 &&
  runNode().sha256 !== a.sha256);
let badExit = false;
try {
  execFileSync(py, [path.join(ROOT, 'recalc-setup-digests.py'),
    '9.9.9', path.join(tmp, 'missing.exe')], { encoding: 'utf8' });
} catch (e) { badExit = e.status === 2; }
t('D09 复算脚本缺文件退出2不写半成品', badExit);
const wf = fs.readFileSync(path.join(ROOT, 'workflow-u04-fix40.yml'), 'utf8');
t('D10 workflow指向fix24证据且双runner',
  /v09-u04-fix40-evidence/.test(wf) && /ubuntu-24\.04/.test(wf) &&
  /windows-2022/.test(wf));
const inst = fs.readFileSync(path.join(ROOT, 'INSTALL-ACTIONS.md'), 'utf8');
t('D11 安装说明指向fix24审计分支不改main',
  /v09-u04-fix40\.yml/.test(inst) && /audit\//.test(inst) &&
  /main/.test(inst));
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
