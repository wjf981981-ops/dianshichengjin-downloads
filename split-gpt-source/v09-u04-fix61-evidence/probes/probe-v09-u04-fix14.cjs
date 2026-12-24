'use strict';
/* U04 fix14 回归探针(fix19 适配: workflow 文件名改指 fix19,
   其余断言不变): 独立 Actions 复跑件本身可核验。
   wrapper 计数/退出码用假探针真跑; workflow 固定 SHA 输入、
   HEAD 断言、双 runner、artifact/summary 静态核。
   Linux headless, 非 Windows 真机, 不冒充独立 PASS。 */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix61.yml'))
  ? HERE : path.join(HERE, '..');
const EVID = process.env.DSCJ_EVIDENCE || ROOT;
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
function read(name) {
  for (const d of [EVID, HERE, path.join(HERE, '..')])
    if (d && fs.existsSync(path.join(d, name)))
      return fs.readFileSync(path.join(d, name), 'utf8');
  return '';
}
/* 假证据目录: 真 verify 脚本 + 假探针, 真跑 wrapper */
function fakeEvidence(probeBodies) {
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f14-'));
  fs.mkdirSync(path.join(dir, 'source', 'app'), { recursive: true });
  fs.mkdirSync(path.join(dir, 'probes'), { recursive: true });
  fs.writeFileSync(path.join(dir, 'source', 'app', 'main.js'), '//m');
  for (const n of ['verify-hashes.py', 'verify-hashes.cjs', 'run-probes.cjs', 'pinned-exec.cjs'] /* fix41 unified resolver */)
    fs.copyFileSync(path.join(ROOT, n), path.join(dir, n));
  for (const [n, body] of Object.entries(probeBodies))
    fs.writeFileSync(path.join(dir, 'probes', n + '.cjs'), body);
  const rows = [];
  (function walk(d) {
    for (const e of fs.readdirSync(d, { withFileTypes: true })) {
      const p = path.join(d, e.name);
      if (e.isDirectory()) walk(p);
      else if (e.name !== 'HASHES.csv') {
        const b = fs.readFileSync(p);
        rows.push('./' + path.relative(dir, p).split(path.sep).join('/') +
          ',' + crypto.createHash('sha256').update(b).digest('hex') +
          ',' + b.length);
      }
    }
  })(dir);
  rows.sort(); rows.push('./HASHES.csv,,0');
  fs.writeFileSync(path.join(dir, 'HASHES.csv'), rows.join('\n') + '\n');
  return dir;
}
function runWrapper(dir, probes) {
  const out = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f14out-'));
  const r = spawnSync(process.execPath,
    [path.join(dir, 'run-probes.cjs'), dir].concat(probes),
    { encoding: 'utf8', timeout: 120000,
      env: Object.assign({}, process.env, { DSCJ_RUNNER_OUT: out }) });
  let summary = null;
  try { summary = JSON.parse(fs.readFileSync(path.join(out, 'summary.json'), 'utf8')); } catch (e) {}
  return { status: r.status, out: (r.stdout || '') + (r.stderr || ''), summary, outDir: out };
}
{
  const dir = fakeEvidence({
    'fake-ok': "console.log('PASS a');console.log('PASS b');console.log('SKIP c');",
    'fake-skip': "console.log('SKIP only');",
  });
  const r = runWrapper(dir, ['fake-ok', 'fake-skip']);
  t('W01 全过 wrapper 退出0', r.status === 0);
  t('W02 计数 PASS/SKIP 分开 SKIP不计PASS',
    r.summary && r.summary.pass === 3 && r.summary.skip === 2 /* fix24 adaptation: +1 hashes-count PASS */ && r.summary.fail === 0);
  t('W03 summary.txt/json 与逐探针日志落盘',
    fs.existsSync(path.join(r.outDir, 'summary.txt')) &&
    fs.existsSync(path.join(r.outDir, 'fake-ok.log')) &&
    fs.existsSync(path.join(r.outDir, 'verify-hashes-py.log')));
}
{
  const dir = fakeEvidence({
    'fake-bad': "console.log('PASS a');console.log('FAIL b');process.exit(1);",
    'fake-crash': "throw new Error('boom');",
  });
  const r = runWrapper(dir, ['fake-bad', 'fake-crash']);
  t('W04 FAIL/崩溃 wrapper 退出非零', r.status === 1);
  t('W05 崩溃无FAIL行也计FAIL不吞',
    r.summary && r.summary.fail === 2 && r.summary.pass === 2 /* fix24 adaptation: +1 hashes-count PASS */);
}
{
  const dir = fakeEvidence({ 'fake-ok': "console.log('PASS a');" });
  fs.appendFileSync(path.join(dir, 'probes', 'fake-ok.cjs'), '//tamper');
  const r = runWrapper(dir, ['fake-ok']);
  t('W06 HASHES篡改 wrapper 失败', r.status === 1 && r.summary && r.summary.fail >= 1);
}
{
  const wf = read('workflow-u04-fix61.yml');
  t('W07 workflow 存在', wf.length > 0);
  t('W08 dispatch 输入固定SHA且格式校验',
    /workflow_dispatch/.test(wf) && /inputs\.sha/.test(wf) &&
    /\^\[0-9a-f\]\{40\}\$/.test(wf));
  t('W09 checkout 固定SHA且HEAD断言',
    /ref:\s*\$\{\{\s*inputs\.sha\s*\}\}/.test(wf) &&
    /git rev-parse HEAD/.test(wf));
  t('W10 ubuntu+windows-2022 双runner',
    /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf));
  t('W11 setup-node/python 固定版本',
    /setup-node@v4/.test(wf) && /node-version: '22'/.test(wf) &&
    /setup-python@v5/.test(wf) && /python-version: '3\.12'/.test(wf));
  t('W12 wrapper真跑+artifact含summary日志',
    /run-probes\.cjs/.test(wf) && /upload-artifact@v4/.test(wf) &&
    /summary\.txt/.test(wf) && /if-no-files-found: error/.test(wf));
  const inst = read('INSTALL-ACTIONS.md');
  t('W13 安装说明写明审计分支路径与dispatch SHA',
    /\.github\/workflows\//.test(inst) && /audit\//.test(inst) &&
    /sha/.test(inst) && /不修改 main/.test(inst));
}
console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
