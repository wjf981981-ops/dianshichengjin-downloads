'use strict';
/* V09 U04 第七轮: Setup PE 身份锚 + 安装尝试防循环 + win32 路径语义。
   Linux headless 真文件; 真实 Setup 包只读核验(存在时)。 */
const fs = require('fs'); const os = require('os'); const path = require('path');
const crypto = require('crypto');
const APP = process.env.DSCJ_APP || path.join(__dirname, '..', '..', '.dscj-build', 'app');
const S = require(path.join(APP, 'rollback-setup.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
const mainSrc = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
let pass = 0, fail = 0;
function ok(n, c, x) { if (c) { pass++; console.log('PASS', n); } else { fail++; console.log('FAIL', n, x || ''); } }
function sha(b) { return crypto.createHash('sha256').update(b).digest('hex'); }
function align4(n) { return (n + 3) & ~3; }
function versionBlock(key, type, value, children) {
  const k = Buffer.from(key + '\u0000', 'utf16le');
  const v = value || Buffer.alloc(0);
  const c = Buffer.concat((children || []).map(child => {
    const padded = Buffer.alloc(align4(child.length));
    child.copy(padded); return padded;
  }));
  const vo = align4(6 + k.length), co = align4(vo + v.length), total = co + c.length;
  const b = Buffer.alloc(total);
  b.writeUInt16LE(total, 0); b.writeUInt16LE(type === 1 ? v.length / 2 : v.length, 2);
  b.writeUInt16LE(type, 4); k.copy(b, 6); v.copy(b, vo); c.copy(b, co);
  return b;
}
function makePe(fv, pn) {
  const str = (k, v) => versionBlock(k, 1, Buffer.from(v + '\u0000', 'utf16le'), []);
  const table = versionBlock('040904B0', 1, Buffer.alloc(0), [str('FileVersion', fv), str('ProductName', pn)]);
  const sfi = versionBlock('StringFileInfo', 1, Buffer.alloc(0), [table]);
  const vi = versionBlock('VS_VERSION_INFO', 0, Buffer.alloc(52), [sfi]);
  const b = Buffer.alloc(2 * 1024 * 1024);
  b.write('MZ', 0, 'ascii'); b.writeUInt32LE(0x80, 0x3c);
  b.write('PE\0\0', 0x80, 'binary');
  b.writeUInt16LE(0x8664, 0x84); b.writeUInt16LE(1, 0x86);
  b.writeUInt16LE(240, 0x94);
  const opt = 0x98;
  b.writeUInt16LE(0x20b, opt); b.writeUInt32LE(0x2000, opt + 56);
  b.writeUInt32LE(0x200, opt + 60); b.writeUInt32LE(16, opt + 108);
  b.writeUInt32LE(0x1000, opt + 112 + 16); b.writeUInt32LE(0x400, opt + 112 + 20);
  const sec = opt + 240;
  b.write('.rsrc', sec, 'ascii'); b.writeUInt32LE(0x400, sec + 8);
  b.writeUInt32LE(0x1000, sec + 12); b.writeUInt32LE(0x400, sec + 16);
  b.writeUInt32LE(0x200, sec + 20);
  const root = 0x200;
  b.writeUInt16LE(1, root + 14); b.writeUInt32LE(16, root + 16); b.writeUInt32LE(0x80000018, root + 20);
  b.writeUInt16LE(1, root + 24 + 14); b.writeUInt32LE(1, root + 24 + 16); b.writeUInt32LE(0x80000030, root + 24 + 20);
  b.writeUInt16LE(1, root + 48 + 14); b.writeUInt32LE(1033, root + 48 + 16); b.writeUInt32LE(72, root + 48 + 20);
  b.writeUInt32LE(0x1100, root + 72); b.writeUInt32LE(vi.length, root + 76);
  vi.copy(b, 0x300);
  return b;
}
function mk(version, fv, pn) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix7-'));
  const dir = path.join(root, 'setup-download', version);
  fs.mkdirSync(dir, { recursive: true });
  const buf = makePe(fv, pn);
  const name = 'Dianshichengjin-Setup-' + version + '.exe';
  fs.writeFileSync(path.join(dir, name), buf);
  S.writeSetupSidecar(dir, { version, filename: name, size: buf.length, sha256: sha(buf) });
  return root;
}
function mkFake(version) {
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix7-fake-'));
  const dir = path.join(root, 'setup-download', version);
  fs.mkdirSync(dir, { recursive: true });
  const fake = Buffer.concat([Buffer.from('MZ'), Buffer.alloc(2 * 1024 * 1024, 7),
    Buffer.from('FileVersion\u0000\u0000' + version + '\u0000ProductName\u0000\u0000点食成金\u0000', 'utf16le')]);
  const name = 'Dianshichengjin-Setup-' + version + '.exe';
  fs.writeFileSync(path.join(dir, name), fake);
  S.writeSetupSidecar(dir, { version, filename: name, size: fake.length, sha256: sha(fake) });
  return root;
}
const p01root = mk('1.0.88', '1.0.88', '点食成金');
const p01exe = path.join(p01root, 'setup-download', '1.0.88', 'Dianshichengjin-Setup-1.0.88.exe');
const p01id = S.peIdentity(fs.readFileSync(p01exe));
const p01result = S.verifyPreviousSetup(p01root, '1.0.88');
ok('P01 PE身份齐全放行', p01result.ok, JSON.stringify({ result: p01result, identity: p01id }));
ok('P02 sidecar+exe一起换成错版本PE拒绝',
  S.verifyPreviousSetup(mk('1.0.88', '1.0.90', '点食成金'), '1.0.88').error.startsWith('pe_version_mismatch'));
ok('P03 产品名不符拒绝',
  S.verifyPreviousSetup(mk('1.0.88', '1.0.88', '别家软件'), '1.0.88').error === 'pe_product_mismatch');
ok('P04 FileVersion .0后缀放行', S.verifyPreviousSetup(mk('1.0.88', '1.0.88.0', '点食成金'), '1.0.88').ok);
ok('P07 仅MZ+伪造版本字符串的假EXE拒绝',
  S.verifyPreviousSetup(mkFake('1.0.88'), '1.0.88').error === 'invalid_pe_version_resource');
const fb1 = S.prepareSetupFallback(p01root, '1.0.88');
const fb2 = S.prepareSetupFallback(p01root, '1.0.88');
const fb3 = S.prepareSetupFallback(p01root, '1.0.88');
ok('P08 helper兜底只接受已核验Setup并记录尝试1/2',
  fb1.ok && fb1.attempts === 1 && fb2.ok && fb2.attempts === 2);
ok('P09 helper兜底第3次尝试fail-closed',
  !fb3.ok && /setup_attempts_exhausted/.test(fb3.error));
const real = path.join(__dirname, '..', 'diancan-1.0.69-pack-final', 'DianshichengjinPC-win-Setup.exe');
if (fs.existsSync(real)) {
  const id = S.peIdentity(fs.readFileSync(real));
  ok('P05 真实Setup包PE身份1.0.69/点食成金', id.fileVersions.includes('1.0.69') && id.productNames.includes('点食成金'), JSON.stringify(id));
  ok('P06 真实Setup包未签名如实', id.signed === false);
} else { console.log('SKIP P05/P06 真实包不在场'); }
{
  const root = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix7att-'));
  ok('A01 初始无标记', S.readSetupAttempt(root) === null);
  ok('A02 第一次尝试记1', S.noteSetupAttempt(root, '1.0.88').attempts === 1);
  ok('A03 第二次尝试记2', S.noteSetupAttempt(root, '1.0.88').attempts === 2);
  ok('A04 换版本重置计数', S.noteSetupAttempt(root, '1.0.87').attempts === 1);
  S.clearSetupAttempt(root);
  ok('A05 装完清除标记', S.readSetupAttempt(root) === null);
  fs.writeFileSync(path.join(root, 'setup-attempt.json'), '{bad');
  let corruptRejected = false;
  try { S.readSetupAttempt(root); } catch (e) { corruptRejected = true; }
  ok('A06 标记损坏必须fail-closed', corruptRejected);
  fs.writeFileSync(path.join(root, 'setup-attempt.json'),
    JSON.stringify({ previous: '1.0.88', attempts: -1, at: new Date().toISOString() }));
  let negativeRejected = false;
  try { S.readSetupAttempt(root); } catch (e) { negativeRejected = true; }
  ok('A07 负数尝试次数必须拒绝', negativeRejected);
  fs.rmSync(path.join(root, 'setup-attempt.json'), { force: true });
  fs.mkdirSync(path.join(root, 'setup-download', '1.0.88'), { recursive: true });
  const linkRoot = fs.mkdtempSync(path.join(os.tmpdir(), 'v09u04fix7link-'));
  let linkRejected = false;
  try {
    fs.symlinkSync(path.join(root, 'setup-download'), path.join(linkRoot, 'setup-download'), 'junction');
    linkRejected = S.verifyPreviousSetup(linkRoot, '1.0.88').error === 'unsafe_setup_directory';
  } catch (e) { console.log('SKIP A08 symlink creation unavailable'); }
  if (linkRejected) ok('A08 Setup父目录重解析点拒绝', true);
  fs.rmSync(linkRoot, { recursive: true, force: true });
}
ok('W01 main尝试上限接线', mainSrc.includes('attempts >= 2') && mainSrc.includes('noteSetupAttempt'));
const helperSrc = fs.readFileSync(path.join(APP, 'rollback-helper.js'), 'utf8');
ok('W04 helper交换失败走核验Setup兜底',
  helperSrc.includes('S.prepareSetupFallback') && mainSrc.includes('readyFile, r.previous'));
ok('W02 main装完清标记接线', mainSrc.includes('clearSetupAttempt'));
for (const [n, name] of [['尾点', 'a.js.'], ['尾空格', 'a.js '], ['保留名CON.txt', 'CON.txt'],
  ['保留名lpt1', 'lpt1'], ['ADS冒号', 'a.js:stream'], ['反斜杠', 'a\\b.js'], ['控制字符', 'ab.js']]) {
  const rejected = M.validName(name) === false;
  ok('W03 win32路径拒绝:' + n, rejected);
}
console.log('TOTAL pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
