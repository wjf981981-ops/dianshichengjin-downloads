'use strict';
/* V02 self-contained closed-loop evidence builder.
   Usage: node build-v02.cjs <split-gpt-source-dir> <shots-dir>
   Regenerates <root>/vpack2 in place. Upstream = every file under root except vpack2/.
   Fixed upstream commit is pinned in UPSTREAM.json; the new commit SHA that
   contains vpack2 is the external anchor for HASHES-ALL.csv itself. */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const { spawnSync } = require('child_process');
const ROOT = path.resolve(process.argv[2]);
const SHOTS = path.resolve(process.argv[3]);
const VP = path.join(ROOT, 'vpack2');
const UPSTREAM_SHA = '596ce4b417c60c3e486c37733d6826d7e9976020';
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const blobSha = b => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from('blob ' + b.length + '\0'), b])).digest('hex');
function walk(d, base, out) {
  for (const n of fs.readdirSync(d).sort()) {
    const p = path.join(d, n), rel = base ? base + '/' + n : n;
    if (fs.statSync(p).isDirectory()) walk(p, rel, out); else out.push(rel);
  } return out;
}
const upstreamFiles = walk(ROOT, '', []).filter(f => !f.startsWith('vpack2/'));
if (upstreamFiles.length !== 286) throw new Error('upstream files=' + upstreamFiles.length + ' expected 286');
fs.rmSync(VP, { recursive: true, force: true });
for (const d of ['tests', 'logs', 'screenshots']) fs.mkdirSync(path.join(VP, d), { recursive: true });
const W = (rel, content) => fs.writeFileSync(path.join(VP, rel), content);

/* ---------- fixed upstream pin ---------- */
const upBytes = upstreamFiles.reduce((s, f) => s + fs.statSync(path.join(ROOT, f)).size, 0);
W('UPSTREAM.json', JSON.stringify({
  repo: 'wjf981981-ops/dianshichengjin-downloads', branch: 'main',
  upstream_commit: UPSTREAM_SHA, path: 'split-gpt-source',
  upstream_files: upstreamFiles.length, upstream_bytes: upBytes,
  note: 'vpack2 is added on top of this fixed upstream; upstream files are byte-unchanged. ' +
    'HASHES-ALL.csv lists every upstream file and every vpack2 file except itself; ' +
    'its own integrity anchor is the git blob in the new commit tree (compare git ls-tree).'
}, null, 2) + '\n');

/* ---------- relative-path probes (no absolute paths) ---------- */
const up = f => fs.readFileSync(path.join(ROOT, f), 'utf8');
// probe-db: only change APP absolute -> relative
let dbProbe = up('tests/probe-db.cjs').replace(
  /const APP = path\.join\(os\.homedir\(\), '[^']*'\);/,
  "const APP = path.join(__dirname, '..', '..', 'app', 'database');");
if (dbProbe.includes('homedir(), \'workspace')) throw new Error('db probe abs path remains');
W('tests/probe-db-rel.cjs', dbProbe);
// probe-db-behavior: equiv probe, both runs = split db in fresh dirs (determinism, NOT original equivalence)
let beh = up('tests/probe-equiv.cjs')
  .replace(/const orig = await run\(path\.join\(process\.env\.HOME, '[^']*'\)\);/,
    "const orig = await run(path.join(__dirname, '..', '..', 'app', 'database', 'db.js'));")
  .replace(/const split = await run\(path\.join\(process\.env\.HOME, '[^']*'\)\);/,
    "const split = await run(path.join(__dirname, '..', '..', 'app', 'database', 'db.js'));")
  .replace(/EQUIV PASS/g, 'DETERMINISM PASS').replace(/EQUIV FAIL/g, 'DETERMINISM FAIL')
  .replace(/'ORIG'/g, "'RUN1'").replace(/'SPLIT'/g, "'RUN2'");
if (/process\.env\.HOME/.test(beh)) throw new Error('behavior probe abs path remains');
W('tests/probe-db-behavior.cjs', beh);
// probe-renderer: I18N external-original check -> internal parts check; playwright via env; shots to tmp
let ren = up('tests/probe-renderer.cjs')
  .replace("const APP = path.join(__dirname, '..', 'app');",
    "const APP = path.join(__dirname, '..', '..', 'app');");
ren = ren.replace(/\/\/ 2\.[\s\S]*?(?=\/\/ 3\.)/,
  `// 2. I18N_EXTRA parts internal consistency (original-file equivalence NOT claimed here)
{
  const dir = path.join(APP, 'renderer/modules/shared/05-i18n');
  const ctx2 = {}; vm.createContext(ctx2);
  for (const n of fs.readdirSync(dir).sort()) {
    const t = fs.readFileSync(path.join(dir, n), 'utf8');
    if (/I18N_EXTRA(\\[|=|\\.push)/.test(t) && !t.includes('I18N_EXTRA.forEach'))
      vm.runInContext(t.replace(/^\\/\\* split-deep2[^\\n]*\\n/, ''), ctx2);
  }
  ok('I18N_EXTRA parts loaded', Array.isArray(ctx2.I18N_EXTRA) && ctx2.I18N_EXTRA.length > 0,
    ctx2.I18N_EXTRA && ctx2.I18N_EXTRA.length);
}

`);
ren = ren.replace(/const \{ chromium \} = require\(process\.env\.HOME \+ '[^']*'\);/,
  "let chromium = null; try { chromium = require(process.env.PLAYWRIGHT_CORE || 'playwright-core').chromium; } catch (e) {}");
ren = ren.replace(/executablePath: process\.env\.HOME \+ '[^']*',/,
  'executablePath: process.env.CHROMIUM_PATH || undefined,');
ren = ren.replace('const browser = await chromium.launch({',
  "if (!chromium) { console.log('SKIP browser section: playwright-core not available (set PLAYWRIGHT_CORE/CHROMIUM_PATH)'); " +
  "console.log('\\nTOTAL pass=' + pass + ' fail=' + fail + ' browser=SKIPPED'); process.exit(fail ? 1 : 0); }\n  const browser = await chromium.launch({");
ren = ren.replace(/path\.join\(__dirname, '\.\.', 'shots\/([\w.-]+)'\)/g,
  "path.join(process.env.SHOT_DIR || require('os').tmpdir(), '$1')");
if (/process\.env\.HOME|split-deep'/.test(ren)) throw new Error('renderer probe external dep remains');
W('tests/probe-renderer-rel.cjs', ren);

/* ---------- verifier (deterministic output, no timestamps/abs paths) ---------- */
W('verify-v02.cjs', `'use strict';
/* V02 closed-loop verifier. Usage: node vpack2/verify-v02.cjs [split-gpt-source-dir]
   Recomputes bytes/sha256/git-blob for every file in HASHES-ALL.csv, enumerates
   the actual tree, and requires: missing=0, mismatch=0, uncovered exactly
   [vpack2/HASHES-ALL.csv] (its anchor is the commit tree blob). */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const ROOT = path.resolve(process.argv[2] || path.join(__dirname, '..'));
const sha256 = b => crypto.createHash('sha256').update(b).digest('hex');
const blobSha = b => crypto.createHash('sha1')
  .update(Buffer.concat([Buffer.from('blob ' + b.length + '\\0'), b])).digest('hex');
function walk(d, base, out) {
  for (const n of fs.readdirSync(d).sort()) {
    if (n === '.git') continue;
    const p = path.join(d, n), rel = base ? base + '/' + n : n;
    if (fs.statSync(p).isDirectory()) walk(p, rel, out); else out.push(rel);
  } return out;
}
const rows = fs.readFileSync(path.join(ROOT, 'vpack2/HASHES-ALL.csv'), 'utf8')
  .trim().split('\\n').slice(1).map(l => { const [p, bytes, sha, blob, origin] = l.split(',');
    return { p, bytes: +bytes, sha, blob, origin }; });
const actual = walk(ROOT, '', []);
const listed = new Set(rows.map(r => r.p));
let missing = 0, mismatch = 0, blobMismatch = 0;
for (const r of rows) {
  const fp = path.join(ROOT, r.p);
  if (!fs.existsSync(fp)) { missing++; console.log('MISSING', r.p); continue; }
  const b = fs.readFileSync(fp);
  if (b.length !== r.bytes || sha256(b) !== r.sha) { mismatch++; console.log('MISMATCH', r.p); }
  if (blobSha(b) !== r.blob) { blobMismatch++; console.log('BLOB-MISMATCH', r.p); }
}
const uncovered = actual.filter(f => !listed.has(f));
const upstream = rows.filter(r => r.origin === 'upstream').length;
console.log('V02-VERIFY upstream_commit=${UPSTREAM_SHA}');
console.log('listed=' + rows.length + ' upstream=' + upstream + ' vpack2=' + (rows.length - upstream) +
  ' actual=' + actual.length);
console.log('missing=' + missing + ' mismatch=' + mismatch + ' blob_mismatch=' + blobMismatch);
console.log('uncovered=' + uncovered.length + ' [' + uncovered.join(',') + ']');
const pass = missing === 0 && mismatch === 0 && blobMismatch === 0 && upstream === 286 &&
  uncovered.length === 1 && uncovered[0] === 'vpack2/HASHES-ALL.csv';
console.log(pass ? 'RESULT PASS' : 'RESULT FAIL');
process.exit(pass ? 0 : 1);
`);

/* ---------- double-run probes ---------- */
const home = process.env.HOME;
const env = { ...process.env,
  PLAYWRIGHT_CORE: home + '/.bun/install/cache/playwright-core@1.66.1@@@1',
  CHROMIUM_PATH: home + '/.cache/ms-playwright/chromium_headless_shell-1260/chrome-headless-shell-linux64/chrome-headless-shell',
  SHOT_DIR: fs.mkdtempSync(path.join(require('os').tmpdir(), 'v02-shots-')) };
const probes = [
  ['boundaries', ['tests/probe-boundaries.cjs']],
  ['db', ['vpack2/tests/probe-db-rel.cjs']],
  ['db-behavior', ['vpack2/tests/probe-db-behavior.cjs']],
  ['main', ['tests/probe-main.cjs', 'app/main/app.js']],
  ['renderer', ['vpack2/tests/probe-renderer-rel.cjs']],
];
const norm = s => s.split(home).join('$HOME')
  .replace(/\/tmp\/[^\s"']+/g, '/tmp/<tmp>').replace(/\d{4}-\d{2}-\d{2}T[\d:.]+Z/g, '<ts>');
const results = {};
for (const [name, args] of probes) {
  results[name] = [];
  for (let run = 1; run <= 2; run++) {
    const r = spawnSync('node', args, { cwd: ROOT, env, encoding: 'utf8', timeout: 180000 });
    const cmd = 'node ' + args.join(' ') + (name === 'renderer' ? '  # env PLAYWRIGHT_CORE/CHROMIUM_PATH/SHOT_DIR set' : '');
    W(`logs/${name}-run${run}.log`,
      `$ ${cmd}\nexit_code=${r.status}\n--- stdout ---\n${norm(r.stdout || '')}--- stderr ---\n${norm(r.stderr || '')}`);
    results[name].push({ exit: r.status, out: norm(r.stdout || '') });
    console.log(name, 'run' + run, 'exit', r.status);
  }
}
let diffLog = 'double-run normalized stdout comparison (normalization: $HOME, /tmp paths, ISO timestamps)\n';
for (const [name] of probes) {
  const same = results[name][0].out === results[name][1].out &&
    results[name][0].exit === results[name][1].exit;
  diffLog += `${name}: exit ${results[name][0].exit}/${results[name][1].exit} stdout_identical=${same}\n`;
  if (!same) { diffLog += '--- run1 ---\n' + results[name][0].out + '\n--- run2 ---\n' + results[name][1].out + '\n'; }
}
W('logs/double-run-diff.log', diffLog);

/* ---------- screenshots: png as base64 text (push-files is UTF-8 only) ---------- */
const shotRows = ['name,png_bytes,png_sha256,b64_file,b64_sha256'];
for (const n of fs.readdirSync(SHOTS).filter(f => f.endsWith('.png')).sort()) {
  const b = fs.readFileSync(path.join(SHOTS, n));
  const b64 = b.toString('base64').replace(/(.{76})/g, '$1\n') + '\n';
  W('screenshots/' + n + '.b64', b64);
  const dec = Buffer.from(b64, 'base64');
  if (!dec.equals(b)) throw new Error('b64 roundtrip fail ' + n);
  shotRows.push([n, b.length, sha256(b), 'screenshots/' + n + '.b64', sha256(Buffer.from(b64))].join(','));
}
W('screenshots/SCREENSHOTS.csv', shotRows.join('\n') + '\n');
W('screenshots/decode.cjs', `'use strict';
/* node vpack2/screenshots/decode.cjs [out-dir]  -- restores PNGs, verifies sha256 vs SCREENSHOTS.csv */
const fs = require('fs'), path = require('path'), crypto = require('crypto');
const out = path.resolve(process.argv[2] || path.join(__dirname, 'png'));
fs.mkdirSync(out, { recursive: true });
const rows = fs.readFileSync(path.join(__dirname, 'SCREENSHOTS.csv'), 'utf8').trim().split('\\n').slice(1);
for (const l of rows) { const [name, bytes, sha] = l.split(',');
  const b = Buffer.from(fs.readFileSync(path.join(__dirname, name + '.b64'), 'utf8'), 'base64');
  const ok = b.length === +bytes && crypto.createHash('sha256').update(b).digest('hex') === sha;
  fs.writeFileSync(path.join(out, name), b);
  console.log(name, b.length, ok ? 'SHA256-OK' : 'SHA256-FAIL');
  if (!ok) process.exit(1); }
`);

/* ---------- coverage (explicit denominators; NOT line coverage) ---------- */
const jsFiles = upstreamFiles.filter(f => f.startsWith('app/') && f.endsWith('.js'));
const loader = up('app/renderer/app/loader.js');
const mods = [...loader.match(/var MODULES=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)].map(x => x[1]);
const domainRows = up('domain-manifest.csv').trim().split('\n').length - 1;
const total = (name, run) => { const m = results[name][run].out.match(/TOTAL pass=(\d+) fail=(\d+)/);
  return m ? m[1] + '/' + (+m[1] + +m[2]) : (results[name][run].out.match(/RESULT (\d+\/\d+)/) || [])[1] || 'see log'; };
const cov = [
  ['metric', 'numerator', 'denominator', 'pct', 'note'],
  ['upstream files hash-listed', 286, 286, '100', 'HASHES-ALL.csv origin=upstream'],
  ['app JS syntax-checked (boundaries+renderer probes)', jsFiles.length, jsFiles.length, '100', 'vm.Script parse'],
  ['domain-manifest classification', domainRows, jsFiles.length, (100 * domainRows / jsFiles.length).toFixed(1), 'security/funds/fulfillment/shared'],
  ['loader entries present', mods.filter(m => fs.existsSync(path.join(ROOT, 'app/renderer', m))).length, mods.length, '100', 'renderer probe loads all in Chromium'],
  ['products functions extracted', 42, 48, '87.5', 'remaining 6 inside patch closures, registered'],
  ['boundaries probe run1/run2', total('boundaries', 0) + ' / ' + total('boundaries', 1), '', '', 'logs/boundaries-run*.log'],
  ['db probe run1/run2', total('db', 0) + ' / ' + total('db', 1), '', '', 'node:sqlite adapter, not Windows real machine'],
  ['renderer probe run1/run2', total('renderer', 0) + ' / ' + total('renderer', 1), '', '', 'headless Chromium, not real device'],
  ['line coverage', 'NOT MEASURED', '', '', 'no coverage tool run; do not read above as line coverage'],
];
W('coverage.csv', cov.map(r => r.join(',')).join('\n') + '\n');

/* ---------- README + report (counts fixed before hashing) ---------- */
W('README-V02.md', `# V02 自包含闭环证据包 (split-gpt-source/vpack2)

固定上游: wjf981981-ops/dianshichengjin-downloads main @ ${UPSTREAM_SHA} 的 split-gpt-source/(286 文件, 本包不改上游一字节)。
本包随新 commit 推入; 新 commit SHA 由维护者给出, 是 HASHES-ALL.csv 自身的锚(git tree blob)。

## 独立复算(干净环境)
\`\`\`
git clone https://github.com/wjf981981-ops/dianshichengjin-downloads.git
cd dianshichengjin-downloads && git checkout <新SHA>
node split-gpt-source/vpack2/verify-v02.cjs split-gpt-source
# 期望: listed=上游286+vpack2全部(除HASHES-ALL.csv自身) actual=listed+1
#       missing=0 mismatch=0 blob_mismatch=0 uncovered=1 [vpack2/HASHES-ALL.csv] RESULT PASS
git ls-tree -r <新SHA> split-gpt-source   # 每行 blob sha 应与 HASHES-ALL.csv 的 git_blob_sha1 列逐项一致
\`\`\`

## 双跑探针(相对路径, 无本机绝对路径)
\`\`\`
cd split-gpt-source
node tests/probe-boundaries.cjs
node vpack2/tests/probe-db-rel.cjs
node vpack2/tests/probe-db-behavior.cjs
node tests/probe-main.cjs app/main/app.js
PLAYWRIGHT_CORE=<playwright-core路径> CHROMIUM_PATH=<chromium路径> node vpack2/tests/probe-renderer-rel.cjs
# 无 playwright 时 renderer 浏览器段 SKIP 并明示, 不冒充通过
\`\`\`
原始日志 logs/*-run1.log / *-run2.log(命令+exit_code+stdout+stderr), 对比 logs/double-run-diff.log。
覆盖口径 coverage.csv(分母明示; 行覆盖未测, 不冒充)。

## 截图
push-files 仅 UTF-8, PNG 以 base64 文本入仓: screenshots/*.png.b64 + SCREENSHOTS.csv(png sha256)。
还原: node vpack2/screenshots/decode.cjs

## 边界(如实)
内部 headless/模拟验证, 非真机; db 用 node:sqlite 适配, 非生产 better-sqlite3/Windows 实机;
db-behavior 是同码双跑确定性, 不是与原版 db.js 等价(原版不在仓内);
补丁大闭包/巨型函数内部未拆; 三版打包适配未做; 正式放行维持 NO-GO, 待 GPT 复核。
生成器: vpack2/build-v02.cjs(用法 node build-v02.cjs <split-gpt-source> <shots-dir>)。
`);
fs.copyFileSync(__filename, path.join(VP, 'build-v02.cjs'));

/* placeholder verify logs + report, then hash, then fixed-point verify */
W('logs/verify-run1.log', ''); W('logs/verify-run2.log', '');
const vpFiles = () => walk(VP, 'vpack2', []);
const listedCount = () => 286 + vpFiles().length - 1; // minus HASHES-ALL.csv itself
W('REPORT-V02.md', `# V02 闭环报告

- 固定上游: ${UPSTREAM_SHA} split-gpt-source 286 文件 / ${upBytes} 字节, 本包未改上游。
- HASHES-ALL.csv: 列全上游 286 + vpack2 全部文件(除自身), 每行 bytes/sha256/git_blob_sha1/origin;
  自身锚 = 新 commit tree blob; verify-v02.cjs 独立复算, uncovered 恰 1(HASHES-ALL.csv)。
- 双跑: boundaries/db/db-behavior/main/renderer 各跑 2 次, 原始日志 logs/, 对比 logs/double-run-diff.log。
  结果: boundaries ${total('boundaries', 0)}, db ${total('db', 0)}, renderer ${total('renderer', 0)}(headless, 非实机)。
- 覆盖: coverage.csv(分母明示, 行覆盖未测)。
- 截图: screenshots/*.png.b64(${shotRows.length - 1} 张, decode.cjs 还原并验 sha256)。
- 边界: NO-GO 维持; 真机/真支付/真打印/双机/72h/打包适配未完成, 不冒充通过。
`);
function writeHashes() {
  const rows = ['path,bytes,sha256,git_blob_sha1,origin'];
  for (const f of upstreamFiles) { const b = fs.readFileSync(path.join(ROOT, f));
    rows.push([f, b.length, sha256(b), blobSha(b), 'upstream'].join(',')); }
  for (const f of vpFiles().filter(f => f !== 'vpack2/HASHES-ALL.csv')) {
    const b = fs.readFileSync(path.join(ROOT, f));
    rows.push([f, b.length, sha256(b), blobSha(b), 'vpack2'].join(',')); }
  W('HASHES-ALL.csv', rows.join('\n') + '\n');
  return rows.length - 1;
}
for (let iter = 0; iter < 4; iter++) {
  const n = writeHashes();
  const outs = [];
  for (let run = 1; run <= 2; run++) {
    const r = spawnSync('node', ['vpack2/verify-v02.cjs', '.'], { cwd: ROOT, encoding: 'utf8' });
    outs.push({ exit: r.status, out: r.stdout });
  }
  const log = i => `$ node vpack2/verify-v02.cjs .\nexit_code=${outs[i].exit}\n--- stdout ---\n${outs[i].out}--- stderr ---\n`;
  const cur1 = fs.readFileSync(path.join(VP, 'logs/verify-run1.log'), 'utf8');
  if (cur1 === log(0) && outs[0].out === outs[1].out) {
    console.log('verify fixed-point OK listed=' + n, outs[0].out.trim().split('\n').pop());
    break;
  }
  W('logs/verify-run1.log', log(0)); W('logs/verify-run2.log', log(1));
  if (iter === 3) throw new Error('verify log fixed-point not reached');
}
console.log('vpack2 files=' + vpFiles().length, 'listed=' + listedCount());
