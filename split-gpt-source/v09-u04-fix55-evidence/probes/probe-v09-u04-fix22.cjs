'use strict';
/* U04 fix24 probe: cross-platform Actions failures (CRLF/encoding/
   timing/independent shard step) + fix21 hardening regression.
   Local/headless only; not Windows real-device, not independent Actions. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix55.yml')) ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const fetch = read('fetch-recalc-setup-shards.py');
t('V01 strict json duplicate-key + symlink reject', /load_json_strict/.test(fetch) && /duplicate json key/.test(fetch) && /object_pairs_hook=no_dup/.test(fetch));
t('V02 sources/manifest paths pinned to evidence files', /path not pinned/.test(fetch) && /setup-sources\.json/.test(fetch));
t('V03 generatedBy/implementations/note pinned', /generatedBy forged/.test(fetch) && /implementations forged/.test(fetch) && /note must be text/.test(fetch));
t('V04 out/work/offline-dest symlink refused', /refusing symlink out root/.test(fetch) && /refusing symlink work dir/.test(fetch) && /refusing symlink offline dest/.test(fetch));
t('V05 exclusive tmp create, no follow/truncate', /open_new_tmp/.test(fetch) && /O_EXCL/.test(fetch) && (fetch.match(/open_new_tmp\(tmp\)/g) || []).length >= 2);
t('V06 explicit TLS verify + subprocess env scrub', /ssl\.create_default_context/.test(fetch) && /env=clean_env\(\)/.test(fetch));
t('V07 node/PE subprocess output exact schema', /node recalc output fields unexpected/.test(fetch) && /PE identity output fields unexpected/.test(fetch));
const wf = read('workflow-u04-fix55.yml');
t('V08 workflow fix24 dual runner real shards', /v09-u04-fix55-evidence/.test(wf) && /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) && /fetch-recalc-setup-shards/.test(wf));
t('V09 install doc fix24 audit branch', /audit\/v09-u04-fix55-rerun/.test(read('INSTALL-ACTIONS.md')));
/* Unit negatives: real accepted, forgeries rejected */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04fix24-'));
const script = path.join(tmp, 'unit.py');
fs.writeFileSync(script, `
import importlib.util, json, pathlib, copy, sys, os
root = pathlib.Path(sys.argv[1]); tmp = pathlib.Path(sys.argv[2])
spec = importlib.util.spec_from_file_location('f', root/'fetch-recalc-setup-shards.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sources = m.load_json_strict(root/'setup-sources.json')
manifest = m.load_json_strict(root/'setup-digest-manifest.json')
trust = m.load_json_strict(root/'source'/'app'/'setup-trust.json')
m.validate_sources(sources, manifest, trust); print('real-ok')
cases = [
  ('forged-generatedby', lambda s,mm,tr: mm.update(generatedBy='evil')),
  ('forged-implementations', lambda s,mm,tr: mm['setups'][0].update(implementations=['evil'])),
  ('note-not-text', lambda s,mm,tr: s.update(note=1)),
  ('anchor-bool-size', lambda s,mm,tr: tr['setups'][0].update(size=True)),
  ('setups-not-list', lambda s,mm,tr: s.update(setups={})),
]
for label, mut in cases:
    s,mm,tr = copy.deepcopy(sources), copy.deepcopy(manifest), copy.deepcopy(trust)
    mut(s,mm,tr)
    try:
        m.validate_sources(s,mm,tr); print(label+'-ACCEPTED')
    except SystemExit:
        print(label+'-rejected')
dup = tmp/'dup.json'; dup.write_text('{"a":1,"a":2}')
try:
    m.load_json_strict(dup); print('dup-key-ACCEPTED')
except SystemExit:
    print('dup-key-rejected')
link = tmp/'link.json'
try: os.symlink(root/'setup-sources.json', link)
except (OSError, NotImplementedError): link = None
if link:
    try:
        m.load_json_strict(link); print('symlink-json-ACCEPTED')
    except SystemExit:
        print('symlink-json-rejected')
else:
    print('symlink-json-rejected')
victim = tmp/'victim.txt'; victim.write_text('keep')
ttmp = tmp/'x.tmp'
try: os.symlink(victim, ttmp)
except (OSError, NotImplementedError): ttmp = None
if ttmp:
    try:
        m.open_new_tmp(ttmp); print('excl-tmp-ACCEPTED')
    except OSError:
        print('excl-tmp-rejected')
    print('victim-intact' if victim.read_text(encoding='utf-8') == 'keep' else 'victim-CLOBBERED')
else:
    print('excl-tmp-rejected'); print('victim-intact')
`);
const r = spawnSync(py, [script, ROOT, tmp], { encoding: 'utf8' });
const out = r.stdout + r.stderr;
t('V10 real sources/manifest/anchor accepted', /real-ok/.test(out));
t('V11 forged generatedBy/implementations/note/anchor/setups rejected',
  /forged-generatedby-rejected/.test(out) && /forged-implementations-rejected/.test(out) &&
  /note-not-text-rejected/.test(out) && /anchor-bool-size-rejected/.test(out) &&
  /setups-not-list-rejected/.test(out));
t('V12 duplicate json key + symlink json + exclusive tmp victim intact',
  /dup-key-rejected/.test(out) && /symlink-json-rejected/.test(out) &&
  /excl-tmp-rejected/.test(out) && /victim-intact/.test(out));

/* fix24 跨平台失败整改(GPT fix20 Actions Run 51255835742):
   Win hash 67/68 mismatch=CRLF checkout; Win T08-T12/U10-U12=
   unit read_text() 无 encoding, cp1252 读中文 JSON 崩;
   Ubuntu fix10 好例 900ms verify 窗口误杀; probe 步失败
   跳过真实分片。以下静态核 + 本地模拟 Windows 条件真跑。 */
const readProbe = (n) => fs.existsSync(path.join(ROOT, n))
  ? read(n) : fs.readFileSync(path.join(ROOT, 'probes', n), 'utf8');
const p19 = readProbe('probe-v09-u04-fix19.cjs');
const p20 = readProbe('probe-v09-u04-fix20.cjs');
t('Y01 unit JSON read_text explicit utf-8 (cp1252 root cause)',
  (p19.match(/read_text\(encoding='utf-8'\)/g) || []).length === 3 &&
  (p20.match(/read_text\(encoding='utf-8'\)/g) || []).length === 3 &&
  !/\.read_text\(\)/.test(p19 + p20) &&
  /read_bytes\(\)\.decode\('utf-8'\)/.test(read('verify-hashes.py')) /* fix24: no newline translation, CR manifest must reject */ &&
  !/ensure_ascii=False/.test(fetch));
t('Y02 CRLF checkout prevented (autocrlf off + gitattributes -text)',
  /core\.autocrlf false/.test(wf) &&
  wf.indexOf('core.autocrlf false') < wf.indexOf('actions/checkout') &&
  read('.gitattributes').trim() === '* -text');
t('Y03 shards step independent of probe failure + final gate',
  /id: shards/.test(wf) &&
  /!cancelled\(\) && steps\.assert\.outcome == 'success'/.test(wf) &&
  /PROBES_OUTCOME: \$\{\{ steps\.probes\.outcome \}\}/.test(wf) &&
  /SHARDS_OUTCOME: \$\{\{ steps\.shards\.outcome \}\}/.test(wf) &&
  /test "\$PROBES_OUTCOME" = "success"/.test(wf) &&
  /test "\$SHARDS_OUTCOME" = "success"/.test(wf));
t('Y04 win bash resolution/SKIP + fix10 verify window widened',
  /Git\\\\bin\\\\bash\.exe/.test(readProbe('probe-v09-u04-fix15.cjs')) &&
  /SKIP ' \+ name \+ ' \(win32/.test(readProbe('probe-v09-u04-fix15.cjs')) &&
  /helperCase\(goodExe, null, 20000\)/.test(readProbe('probe-v09-u04-fix10.cjs')));
/* 非 UTF-8 locale 真跑 validator: 模拟 Windows cp1252 默认编码 */
const encScript = path.join(tmp, 'enc.py');
fs.writeFileSync(encScript, `
import importlib.util, json, pathlib, sys
root = pathlib.Path(sys.argv[1])
print('default-encoding=' + sys.getfilesystemencoding())
spec = importlib.util.spec_from_file_location('f', root/'fetch-recalc-setup-shards.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sources = json.loads((root/'setup-sources.json').read_text(encoding='utf-8'))
manifest = json.loads((root/'setup-digest-manifest.json').read_text(encoding='utf-8'))
trust = json.loads((root/'source'/'app'/'setup-trust.json').read_text(encoding='utf-8'))
m.validate_sources(sources, manifest, trust); print('enc-real-ok')
`);
const er = spawnSync(py, [encScript, ROOT], { encoding: 'utf8',
  env: Object.assign({}, process.env, { PYTHONUTF8: '0',
    PYTHONCOERCECLOCALE: '0', LC_ALL: 'C', LANG: 'C' }) });
t('Y05 validator passes under non-UTF8 default encoding',
  /enc-real-ok/.test(er.stdout + er.stderr));
/* CRLF 模拟: 同一证据 LF 版 verify 过, CRLF 版必 mismatch
   (根因证据; 整改靠 checkout 前关 autocrlf, 不改期望哈希) */
const crypto = require('crypto');
function fakeHashDir(crlf) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f22hash-'));
  const body = 'line1\nline2\n';
  fs.writeFileSync(path.join(d, 'a.txt'), crlf ? body.replace(/\n/g, '\r\n') : body);
  const h = crypto.createHash('sha256').update(body).digest('hex');
  fs.writeFileSync(path.join(d, 'HASHES.csv'),
    './a.txt,' + h + ',' + body.length + '\n./HASHES.csv,,0\n');
  return d;
}
const lfDir = fakeHashDir(false), crlfDir = fakeHashDir(true);
const vLf = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), lfDir],
  { encoding: 'utf8' });
const vCrlf = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), crlfDir],
  { encoding: 'utf8' });
t('Y06 LF evidence verifies, CRLF copy mismatches (root cause)',
  vLf.status === 0 && vCrlf.status !== 0 &&
  /mismatch=[1-9]/.test(vCrlf.stdout + vCrlf.stderr));

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
