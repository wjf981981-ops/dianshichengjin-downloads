'use strict';
/* U04 fix24 probe: fetch-chain trust-boundary hardening round 2.
   Local/headless only; not Windows real-device, not independent Actions. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix50.yml')) ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const fetch = read('fetch-recalc-setup-shards.py');
t('U01 node executable pinned, no env override', !/DSCJ_NODE/.test(fetch) && /pinned_executable\('node'\)/.test(fetch) && !/shutil\.which/.test(fetch));
t('U02 exact field sets for sources/manifest/trust', /top-level fields unexpected/.test(fetch) && /manifest fields unexpected/.test(fetch) && /trust anchor fields unexpected/.test(fetch));
t('U03 PE + sha512 expectations pinned in validator', /manifest PE expectation forged/.test(fetch) && /HEX128/.test(fetch));
t('U04 part size pattern + sum pinned', /part sizes do not sum/.test(fetch) && /shard size pattern invalid/.test(fetch));
t('U05 symlink download/setup targets refused', /refusing symlink download target/.test(fetch) && /refusing symlink setup target/.test(fetch));
t('U06 offline parent symlink + containment checked', /root\.resolve\(\) not in src\.resolve\(\)\.parents/.test(fetch));
t('U07 Content-Length/Encoding checked, subprocess timeouts', /Content-Length/.test(fetch) && /Content-Encoding/.test(fetch) && (fetch.match(/timeout=300/g) || []).length === 2);
const wf = read('workflow-u04-fix50.yml');
t('U08 workflow fix24 dual runner real shards', /v09-u04-fix50-evidence/.test(wf) && /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) && /fetch-recalc-setup-shards/.test(wf));
t('U09 install doc fix24 audit branch', /audit\/v09-u04-fix50-rerun/.test(read('INSTALL-ACTIONS.md')));
/* Validator unit negatives: real accepted, forgeries rejected */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04fix24-'));
const script = path.join(tmp, 'unit.py');
fs.writeFileSync(script, `
import importlib.util, json, pathlib, copy, sys
root = pathlib.Path(sys.argv[1])
spec = importlib.util.spec_from_file_location('f', root/'fetch-recalc-setup-shards.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sources = json.loads((root/'setup-sources.json').read_text(encoding='utf-8'))
manifest = json.loads((root/'setup-digest-manifest.json').read_text(encoding='utf-8'))
trust = json.loads((root/'source'/'app'/'setup-trust.json').read_text(encoding='utf-8'))
m.validate_sources(sources, manifest, trust); print('real-ok')
cases = [
  ('extra-top-field', lambda s,mm,tr: s.update(evil=1)),
  ('extra-shard-field', lambda s,mm,tr: s['setups'][0]['shards'][0].update(evil=1)),
  ('dup-anchor', lambda s,mm,tr: tr['setups'].append(copy.deepcopy(tr['setups'][0]))),
  ('forged-pe', lambda s,mm,tr: mm['setups'][0]['pe'].update(signed=True)),
  ('forged-sha512', lambda s,mm,tr: mm['setups'][0].update(sha512='0'*128)),
  ('bad-part-size', lambda s,mm,tr: mm['setups'][0]['parts'][0].update(size=1)),
  ('bool-size', lambda s,mm,tr: mm['setups'][0].update(size=True)),
  ('extra-anchor-field', lambda s,mm,tr: tr['setups'][0].update(evil=1)),
]
# forged-sha512 is format-valid; validator alone cannot know the true
# value, the whole-file recalc compares it -- assert format gate only
# rejects malformed sha512 instead:
cases[4] = ('forged-sha512', lambda s,mm,tr: mm['setups'][0].update(sha512='zz'))
for label, mut in cases:
    s,mm,tr = copy.deepcopy(sources), copy.deepcopy(manifest), copy.deepcopy(trust)
    mut(s,mm,tr)
    try:
        m.validate_sources(s,mm,tr); print(label+'-ACCEPTED')
    except SystemExit:
        print(label+'-rejected')
`);
const r = spawnSync(py, [script, ROOT], { encoding: 'utf8' });
const out = r.stdout + r.stderr;
t('U10 real sources/manifest/anchor accepted', /real-ok/.test(out));
t('U11 extra fields + duplicate anchor rejected', /extra-top-field-rejected/.test(out) && /extra-shard-field-rejected/.test(out) && /dup-anchor-rejected/.test(out) && /extra-anchor-field-rejected/.test(out));
t('U12 forged PE/sha512-format/part-size/bool-size rejected', /forged-pe-rejected/.test(out) && /forged-sha512-rejected/.test(out) && /bad-part-size-rejected/.test(out) && /bool-size-rejected/.test(out));
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
