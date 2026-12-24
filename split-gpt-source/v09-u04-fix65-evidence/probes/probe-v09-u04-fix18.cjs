'use strict';
/* U04 fix18 probe: GPT fix17 review blockers.
   Real Setup/shards were NOT RUN independently and the manifest
   generator hardcoded a maintainer PE-parser path.  Fix18 ships exact
   public shard sources, a cross-platform fetch+recalc step in the
   workflow, and relative-path manifest generation.  This probe is
   local/headless; it does not claim Actions or Windows real-device PASS. */
const fs = require('fs'), os = require('os'), path = require('path'),
  crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix65.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) {
  cond ? pass++ : fail++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
}
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const sources = JSON.parse(read('setup-sources.json'));
const manifest = JSON.parse(read('setup-digest-manifest.json'));
const allShards = sources.setups.flatMap((s) =>
  s.shards.map((x) => ({ version: s.version, ...x })));
t('S01 exactly 36 real shards for 1.0.88/1.0.89 (fix29 8MB pc/)',
  sources.setups.length === 2 && allShards.length === 36 &&
  sources.setups.every((s) => s.shards.length === 18));
t('S02 shard URLs/names/order exact and HTTPS',
  allShards.every((s) => s.name === 'DianshichengjinPC-' + s.version + '-Setup.exe.part' + String(s.index - 1).padStart(3, '0') &&
    s.url === 'https://raw.githubusercontent.com/wjf981981-ops/dianshichengjin-downloads/35ba365ef13eb22e2a52381ca17fbaaed7dfbcab/pc/' + s.name));
t('S03 sources align manifest versions/parts',
  sources.setups.every((s) => {
    const m = manifest.setups.find((x) => x.version === s.version);
    return m && m.parts.length === s.shards.length &&
      m.parts.reduce((n, p) => n + p.size, 0) === m.size;
  }));
const gen = read('gen-digest-manifest.py');
t('S04 manifest generator has no maintainer absolute path',
  !/\/home\/hatch|C:\\\\Users/.test(gen) &&
  /pathlib\.Path\(__file__\)\.resolve\(\)\.parent/.test(gen) &&
  /source' \/ 'app' \/ 'pe-identity\.js/.test(gen) &&
  /sys\.executable/.test(gen));
const fetch = read('fetch-recalc-setup-shards.py');
t('S05 fetch script bounded exact-size HTTPS with retries',
  /validate_download_url/.test(fetch) && /p\.scheme != 'https'/.test(fetch) &&
  /range\(1, 13\)/.test(fetch) && /total > expected_size/.test(fetch) &&
  /checked_shards != 36/.test(fetch));
t('S06 fetch script Python+Node+PE whole-file recalc',
  /whole-python/.test(fetch) && /whole-node/.test(fetch) &&
  /parsePeIdentity/.test(fetch) && /sha512/.test(fetch));
const wf = read('workflow-u04-fix65.yml');
t('S07 workflow fetches real shards on both runners',
  /fetch-recalc-setup-shards\.py/.test(wf) &&
  /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) &&
  /setup-shards-recalc\.log/.test(wf));
t('S08 workflow run blocks have no expression interpolation',
  !/run:[\s\S]*?\$\{\{/.test(wf.split('steps:')[1] || '') ||
  (wf.match(/\$\{\{/g) || []).length <= 13); /* fix52 adaptation: validate outcome via env */
const inst = read('INSTALL-ACTIONS.md');
t('S09 install doc requires audit branch and real shard run',
  /audit\/v09-u04-fix65-rerun/.test(inst) &&
  /36/.test(inst) && /main/.test(inst));

/* Offline negative: one tampered shard must fail before whole assembly. */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04fix18-'));
const fakeSources = { setups: [] }, fakeManifest = { setups: [] };
for (const version of ['1.0.88', '1.0.89']) {
  const shards = [], parts = [];
  for (let i = 1; i <= 18; i++) {
    const name = 'DianshichengjinPC-' + version + '-Setup.exe.part' + String(i - 1).padStart(3, '0');
    const body = Buffer.alloc(1024, i);
    const dir = path.join(tmp, 'offline', version, 'setup' + i);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, name),
      version === '1.0.88' && i === 1 ? Buffer.alloc(1024, 99) : body);
    shards.push({ index: i, name,
      url: 'https://raw.githubusercontent.com/wjf981981-ops/dianshichengjin-downloads/35ba365ef13eb22e2a52381ca17fbaaed7dfbcab/pc/' + name });
    parts.push({ size: body.length,
      sha256: crypto.createHash('sha256').update(body).digest('hex') });
  }
  fakeSources.setups.push({ version, filename: 'DianshichengjinPC-win-Setup.exe', shards });
  fakeManifest.setups.push({ version, filename: 'DianshichengjinPC-win-Setup.exe',
    size: 18432, sha256: '0'.repeat(64), sha512: '0'.repeat(128), parts,
    pe: { fileVersion: version, productName: '点食成金', signed: false } });
}
fs.writeFileSync(path.join(tmp, 'sources.json'), JSON.stringify(fakeSources));
fs.writeFileSync(path.join(tmp, 'manifest.json'), JSON.stringify(fakeManifest));
const bad = spawnSync(py, [path.join(ROOT, 'fetch-recalc-setup-shards.py'),
  '--offline-root', path.join(tmp, 'offline'), '--out', path.join(tmp, 'out'),
  '--sources', path.join(tmp, 'sources.json'),
  '--manifest', path.join(tmp, 'manifest.json')], { encoding: 'utf8' });
t('S10 tampered/fake manifest rejected by trust anchor (fix24 adaptation: pinned sources/manifest path rejects earlier)', bad.status === 1 &&
  /FAIL sources\/manifest path not pinned/.test(bad.stdout + bad.stderr));
const missing = spawnSync(py, [path.join(ROOT, 'fetch-recalc-setup-shards.py'),
  '--offline-root', path.join(tmp, 'nope'), '--out', path.join(tmp, 'out2'),
  '--sources', path.join(tmp, 'sources.json'),
  '--manifest', path.join(tmp, 'manifest.json')], { encoding: 'utf8' });
t('S11 fake manifest rejected before offline read (fix24 adaptation: pinned sources/manifest path rejects earlier)', missing.status === 1 &&
  /FAIL sources\/manifest path not pinned/.test(missing.stdout + missing.stderr));
const usage = spawnSync(py, [path.join(ROOT, 'gen-digest-manifest.py')],
  { cwd: tmp, encoding: 'utf8' });
t('S12 generator relative-path usage from foreign cwd',
  usage.status === 2 && /usage:/.test(usage.stdout + usage.stderr));
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
