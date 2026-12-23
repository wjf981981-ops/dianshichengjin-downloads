'use strict';
/* U04 fix19 probe: shard fetch hardening. Local/headless only. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix19.yml')) ? HERE : path.join(HERE, '..');
const py = process.env.DSCJ_PYTHON || (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const fetch = read('fetch-recalc-setup-shards.py');
t('T01 exact allowlist validator present', /def validate_sources/.test(fetch) && /dianshichengjin-setup%d\.pages\.dev/.test(fetch));
t('T02 redirects refused + final URL checked', /class NoRedirect/.test(fetch) && /redirect refused/.test(fetch) && /final url mismatch/.test(fetch));
t('T03 manifest cross-checked vs pinned trust anchor', /setup-trust\.json/.test(fetch) && /manifest\/trust-anchor mismatch/.test(fetch));
t('T04 PE parser pinned, no env override', !/DSCJ_PE_IDENTITY/.test(fetch) && /source' \/ 'app' \/ 'pe-identity\.js/.test(fetch));
t('T05 offline symlink shard rejected in code', /src\.is_symlink\(\)/.test(fetch));
const wf = read('workflow-u04-fix19.yml');
t('T06 workflow fix19 dual runner real shards', /v09-u04-fix19-evidence/.test(wf) && /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) && /fetch-recalc-setup-shards/.test(wf));
t('T07 install doc fix19 audit branch', /audit\/v09-u04-fix19-rerun/.test(read('INSTALL-ACTIONS.md')));
/* Unit-test validator via import: evil host / traversal / anchor tamper rejected, real files accepted */
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'u04fix19-'));
const script = path.join(tmp, 'unit.py');
fs.writeFileSync(script, `
import importlib.util, json, pathlib, copy, sys
root = pathlib.Path(sys.argv[1])
spec = importlib.util.spec_from_file_location('f', root/'fetch-recalc-setup-shards.py')
m = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)
sources = json.loads((root/'setup-sources.json').read_text(encoding='utf-8'))
manifest = json.loads((root/'setup-digest-manifest.json').read_text(encoding='utf-8'))
trust_path = root/'source'/'app'/'setup-trust.json'
trust = json.loads(trust_path.read_text(encoding='utf-8'))
m.validate_sources(sources, manifest, trust); print('real-ok')
for label, mut in [
  ('evil-host', lambda s,mm,tr: s['setups'][0]['shards'][0].update(url='https://evil.example/setup-1.0.88.part01')),
  ('traversal', lambda s,mm,tr: s['setups'][0]['shards'][0].update(name='../evil')),
  ('anchor-tamper', lambda s,mm,tr: tr['setups'][0].update(sha256='0'*64)),
  ('extra-version', lambda s,mm,tr: s['setups'].append(copy.deepcopy(s['setups'][0]))),
  ('filename', lambda s,mm,tr: s['setups'][0].update(filename='evil.exe')),
]:
    s,mm,tr = copy.deepcopy(sources), copy.deepcopy(manifest), copy.deepcopy(trust)
    mut(s,mm,tr)
    try:
        m.validate_sources(s,mm,tr); print(label+'-ACCEPTED')
    except SystemExit:
        print(label+'-rejected')
`);
const r = spawnSync(py, [script, ROOT], { encoding: 'utf8' });
const out = r.stdout + r.stderr;
console.log('PYTHON_UNIT status=' + r.status + ' error=' + (r.error ? r.error.message : 'none') + '\\n' + out);
t('T08 real sources/manifest/anchor accepted', /real-ok/.test(out));
t('T09 evil host rejected', /evil-host-rejected/.test(out));
t('T10 traversal name rejected', /traversal-rejected/.test(out));
t('T11 anchor tamper rejected', /anchor-tamper-rejected/.test(out));
t('T12 extra version + filename rejected', /extra-version-rejected/.test(out) && /filename-rejected/.test(out));
console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
