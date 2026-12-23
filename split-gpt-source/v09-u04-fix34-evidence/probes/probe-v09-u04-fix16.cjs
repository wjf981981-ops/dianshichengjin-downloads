'use strict';
/* U04 fix19 探针: Setup 信任锚登记真实已发布产物。
   GPT fix15 复审: setup-trust.json 空表 BLOCKED。本轮用
   gen-setup-trust.py 对真实 1.0.88/1.0.89 豪华版 Setup
   算 size/sha256 登记入应用内锚表(PE 身份已实测:
   fileVersion=版本/productName=点食成金/signed=false)。
   探针核锚表内容与默认核验行为; 真包不在仓库, 摘要以
   登记值为准, 本地另以真包复算日志为据(见 REPORT)。
   Linux headless, 非 Windows 真机, 不冒充独立 PASS。 */
const fs = require('fs'), os = require('os'), path = require('path'),
  crypto = require('crypto');
const APP = process.env.DSCJ_APP ||
  path.join(__dirname, '..', '..', '.dscj-build', 'app');
const trust = require(path.join(APP, 'setup-trust.js'));
const rbSetup = require(path.join(APP, 'rollback-setup.js'));
let pass = 0, fail = 0;
function t(name, cond) {
  cond ? pass++ : fail++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
}
const EXPECT = {
  '1.0.88': { filename: 'DianshichengjinPC-win-Setup.exe',
    size: 149810493,
    sha256: '1f6e1f30c814019cee61e204a6b13dddcf32a134cc155fd69392e5386bce64cc' },
  '1.0.89': { filename: 'DianshichengjinPC-win-Setup.exe',
    size: 149920972,
    sha256: 'd20ef9c48cdf40f3574b2d061b2a5702b20582cd03db511dac117e26a91db5d7' }
};
const table = trust.loadAnchorTable(APP);
t('A01 应用内锚表非空且结构合法', Array.isArray(table) && table.length === 2);
for (const v of Object.keys(EXPECT)) {
  const e = trust.anchorFor(table, v), x = EXPECT[v];
  t('A02 锚条目 ' + v + ' 文件名/大小/摘要与真实产物登记一致',
    !!e && e.filename === x.filename && e.size === x.size &&
    e.sha256 === x.sha256);
}
t('A03 锚表版本升序无重复',
  table[0].version === '1.0.88' && table[1].version === '1.0.89');
/* 合成缓存包: sidecar 自洽但与真实锚不符 => 默认核验拒绝 */
function mkCache(version) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f16-'));
  const dir = path.join(root, 'setup-download', version);
  fs.mkdirSync(dir, { recursive: true });
  const buf = Buffer.alloc(1024 * 1024 + 64);
  buf[0] = 0x4d; buf[1] = 0x5a;
  const name = 'DianshichengjinPC-win-Setup.exe';
  fs.writeFileSync(path.join(dir, name), buf);
  rbSetup.writeSetupSidecar(dir, { version, filename: name,
    size: buf.length,
    sha256: crypto.createHash('sha256').update(buf).digest('hex') });
  return root;
}
const r89 = rbSetup.verifyPreviousSetup(mkCache('1.0.89'), '1.0.89');
t('A04 合成包冒充1.0.89被真实锚拒绝(非无锚)',
  r89.ok === false && r89.error === 'trust_anchor_mismatch');
const r88 = rbSetup.verifyPreviousSetup(mkCache('1.0.88'), '1.0.88');
t('A05 合成包冒充1.0.88被真实锚拒绝',
  r88.ok === false && r88.error === 'trust_anchor_mismatch');
const r87 = rbSetup.verifyPreviousSetup(mkCache('1.0.87'), '1.0.87');
t('A06 未登记版本仍无锚拒绝',
  r87.ok === false && r87.error === 'no_trust_anchor');
/* 锚表任一条目被改坏 => 整表作废 */
const raw = JSON.parse(fs.readFileSync(
  path.join(APP, 'setup-trust.json'), 'utf8'));
const bad = JSON.parse(JSON.stringify(raw));
bad.setups[0].sha256 = 'zz' + bad.setups[0].sha256.slice(2);
t('A07 锚条目摘要改坏整表作废',
  trust.validateAnchorTable(bad) === null);
const dup = JSON.parse(JSON.stringify(raw));
dup.setups.push(dup.setups[0]);
t('A08 锚表重复版本整表作废',
  trust.validateAnchorTable(dup) === null);
/* workflow/安装说明指向 fix19 */
const HERE = __dirname;
function read(name) {
  for (const d of [HERE, path.join(HERE, '..')])
    if (fs.existsSync(path.join(d, name)))
      return fs.readFileSync(path.join(d, name), 'utf8');
  return '';
}
const wf = read('workflow-u04-fix34.yml');
t('A09 workflow指向fix24证据且双runner',
  /v09-u04-fix34-evidence/.test(wf) && /ubuntu-24\.04/.test(wf) &&
  /windows-2022/.test(wf));
const inst = read('INSTALL-ACTIONS.md');
t('A10 安装说明指向fix24审计分支不改main',
  /v09-u04-fix34\.yml/.test(inst) && /audit\//.test(inst) &&
  /不修改 main/.test(inst));
console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
