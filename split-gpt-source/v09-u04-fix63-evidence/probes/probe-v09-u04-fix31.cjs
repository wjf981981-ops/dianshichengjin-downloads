'use strict';
/* U04 fix41 probe: GPT fix30 review conditions A+B, evidenced.
   A) shard-count validation must reject per-version imbalance
      even when the 36 total still holds (17+19), wrong parts
      counts, and a missing version in sources/manifest.
   B) shared unicode vectors carry explicit expected
      checked/mismatch; both verifiers must match them exactly
      from real execution, and non-ASCII rows must be rejected
      as non-nfc (fix41 complete casefold; not merely deduplicated).
   Local/headless only. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix63.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');

/* --- A) functional matrix against validate_sources --- */
{
  const code = [
    'import importlib.util, json, pathlib, copy, sys',
    'root = pathlib.Path(sys.argv[1])',
    "spec = importlib.util.spec_from_file_location('fetcher', root/'fetch-recalc-setup-shards.py')",
    'm = importlib.util.module_from_spec(spec); spec.loader.exec_module(m)',
    "src = json.loads((root/'setup-sources.json').read_text(encoding='utf-8'))",
    "man = json.loads((root/'setup-digest-manifest.json').read_text(encoding='utf-8'))",
    "trust = {'setups': [{'version': s['version'], 'filename': s['filename'],",
    "  'size': s['size'], 'sha256': s['sha256']} for s in man['setups']]}",
    'def run(name, s, mm):',
    '    try:',
    '        m.validate_sources(copy.deepcopy(s), copy.deepcopy(mm), copy.deepcopy(trust))',
    "        print(name, 'ACCEPTED')",
    '    except SystemExit:',
    "        print(name, 'REJECTED')",
    "run('GOOD-18-18', src, man)",
    's = copy.deepcopy(src); s["setups"][0]["shards"] = s["setups"][0]["shards"][:17]',
    "run('SHARDS-17-18', s, man)",
    's = copy.deepcopy(src); s["setups"][1]["shards"] = s["setups"][1]["shards"][:17]',
    "run('SHARDS-18-17', s, man)",
    's = copy.deepcopy(src)',
    's["setups"][0]["shards"] = s["setups"][0]["shards"][:17]',
    's["setups"][1]["shards"] = s["setups"][1]["shards"] + [dict(s["setups"][1]["shards"][-1], index=19)]',
    "run('SHARDS-17-19-TOTAL36', s, man)",
    'mm = copy.deepcopy(man); mm["setups"][0]["parts"] = mm["setups"][0]["parts"][:17]',
    "run('PARTS-17-18', src, mm)",
    'mm = copy.deepcopy(man)',
    'mm["setups"][0]["parts"] = mm["setups"][0]["parts"][:17]',
    'mm["setups"][1]["parts"] = mm["setups"][1]["parts"] + [dict(mm["setups"][1]["parts"][-1])]',
    "run('PARTS-17-19-TOTAL36', src, mm)",
    'mm = copy.deepcopy(man); mm["setups"] = mm["setups"][:1]',
    "run('MANIFEST-MISSING-VERSION', src, mm)",
    's = copy.deepcopy(src); s["setups"] = s["setups"][:1]',
    "run('SOURCES-MISSING-VERSION', s, man)",
  ].join('\n');
  const r = spawnSync(py, ['-c', code, ROOT], { encoding: 'utf8',
    env: Object.assign({}, process.env, { PYTHONDONTWRITEBYTECODE: '1' }) });
  const out = (r.stdout || '') + (r.stderr || '');
  const want = ['GOOD-18-18 ACCEPTED', 'SHARDS-17-18 REJECTED',
    'SHARDS-18-17 REJECTED', 'SHARDS-17-19-TOTAL36 REJECTED',
    'PARTS-17-18 REJECTED', 'PARTS-17-19-TOTAL36 REJECTED',
    'MANIFEST-MISSING-VERSION REJECTED', 'SOURCES-MISSING-VERSION REJECTED'];
  t('G01 shard matrix 18+18 ok, 17+18/18+17/17+19/parts/missing rejected',
    r.status === 0 && want.every((w) => out.includes(w)) &&
    !/ACCEPTED/.test(out.replace('GOOD-18-18 ACCEPTED', '')));
  if (r.status !== 0) console.log(out);
}

/* --- B) shared vectors: exact expected counts, both verifiers --- */
{
  const vec = JSON.parse(read('unicode-path-vectors.json'));
  const shaX = crypto.createHash('sha256').update('x').digest('hex');
  let ok = vec.cases.length >= 20 &&
    vec.cases.every((c) => Number.isInteger(c.expectChecked) &&
      Number.isInteger(c.expectMismatch));
  const detail = [];
  for (const c of vec.cases) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f31vh-'));
    for (const rel of c.files) {
      if (process.platform === 'win32' &&
          /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9]|com[\u00b9\u00b2\u00b3]|lpt[\u00b9\u00b2\u00b3])(\.|$)/i
            .test(path.basename(rel))) continue;
      const p = path.join(d, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, 'x');
    }
    const rows = c.paths.map((p) => './' + p + ',' + shaX + ',1');
    rows.push('./HASHES.csv,,0');
    fs.writeFileSync(path.join(d, 'HASHES.csv'), rows.join('\n') + '\n');
    const a = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), d],
      { encoding: 'utf8' });
    const b = spawnSync(process.execPath,
      [path.join(ROOT, 'verify-hashes.cjs'), d], { encoding: 'utf8' });
    const grab = (r) => {
      const m = ((r.stdout || '') + (r.stderr || ''))
        .match(/checked=([0-9]+) mismatch=([0-9]+)/);
      return m ? m[1] + '/' + m[2] : 'none';
    };
    const wantMismatch = process.platform === 'win32' &&
      Number.isInteger(c.expectMismatchWin32)
      ? c.expectMismatchWin32 : c.expectMismatch;
    const want = c.expectChecked + '/' + wantMismatch;
    const wantPass = c.expect === 'pass';
    /* fix41 adaptation: complete casefold allows NFC non-ASCII;
       non-NFC listed rows must be named non-nfc by both, proving
       rejection, not just dedup/count drift. A listed path is
       non-NFC iff it differs from its NFC form. */
    const nonNfcPaths = c.paths.filter((p) => p.normalize('NFC') !== p);
    const named = nonNfcPaths.every((p) =>
      ((a.stdout || '') + (a.stderr || '')).includes('./' + p + ' non-nfc') &&
      ((b.stdout || '') + (b.stderr || '')).includes('./' + p + ' non-nfc'));
    const caseOk = (wantPass ? a.status === 0 && b.status === 0
      : a.status !== 0 && b.status !== 0) &&
      grab(a) === want && grab(b) === want && named;
    if (!caseOk) {
      ok = false;
      detail.push(c.name + ':' + a.status + '/' + b.status + ' ' +
        grab(a) + '|' + grab(b) + ' want ' + want +
        (named ? '' : ' unnamed-non-nfc'));
    }
  }
  t('G02 shared vectors exact expected checked/mismatch both impls (' +
    vec.cases.length + ' cases)', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* --- workflow/install fix32 --- */
{
  const wf = read('workflow-u04-fix63.yml'), inst = read('INSTALL-ACTIONS.md');
  t('G03 workflow+install pin fix41 audit branch/blob binding',
    /audit\/v09-u04-fix63-rerun/.test(wf) &&
    /v09-u04-fix63-evidence\/workflow-u04-fix63\.yml/.test(wf) &&
    /audit\/v09-u04-fix63-rerun/.test(inst));
}

/* --- source-diff current --- */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('G04 source-diff current fix63 vs fix62', /^fix63 vs fix62/.test(sd));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
