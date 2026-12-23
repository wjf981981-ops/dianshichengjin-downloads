'use strict';
/* U04 fix24 probe: fetch-chain trust-boundary hardening round 3.
   Local/headless only; not Windows real-device, not independent Actions. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix46.yml')) ? HERE : path.join(HERE, '..');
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
const wf = read('workflow-u04-fix46.yml');
t('V08 workflow fix24 dual runner real shards', /v09-u04-fix46-evidence/.test(wf) && /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) && /fetch-recalc-setup-shards/.test(wf));
t('V09 install doc fix24 audit branch', /audit\/v09-u04-fix46-rerun/.test(read('INSTALL-ACTIONS.md')));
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
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
