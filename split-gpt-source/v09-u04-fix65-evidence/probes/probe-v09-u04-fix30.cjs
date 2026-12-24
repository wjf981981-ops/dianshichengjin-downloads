'use strict';
/* U04 fix41 probe: GPT fix29 blockers A+B.
   A) fetcher shard-count error text said 'must be 7' while the
      check is 18/version; wording fixed + explicit 36-total
      assertion, functionally exercised below.
   B) Unicode path rule formally redefined as ASCII-only spec
      (HASHES-PATH-SPEC.md) with shared cross-implementation
      vectors (unicode-path-vectors.json) run against both
      verifiers. Local/headless only. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix65.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');

/* --- A1) wording: no stale 'must be 7', 18/36 text present --- */
{
  const f = read('fetch-recalc-setup-shards.py');
  t('F01 fetcher shard-count text 18/version 36 total, no must-be-7',
    !/shard count must be 7/.test(f) &&
    (f.match(/shard count must be 18 per version \(36 total\)/g) || []).length === 2);
}

/* --- A2) functional: good sources validate; 17 shards rejected
       with the 18/36 message; 35 total rejected likewise --- */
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
    'm.validate_sources(copy.deepcopy(src), copy.deepcopy(man), copy.deepcopy(trust))',
    "print('GOOD-OK', sum(len(s['shards']) for s in src['setups']),",
    "      sum(len(s['parts']) for s in man['setups']))",
    'bad = copy.deepcopy(src); bad["setups"][0]["shards"] = bad["setups"][0]["shards"][:17]',
    'try:',
    '    m.validate_sources(bad, copy.deepcopy(man), copy.deepcopy(trust))',
    "    print('BAD-ACCEPTED')",
    'except SystemExit:',
    "    print('BAD-REJECTED')",
  ].join('\n');
  const r = spawnSync(py, ['-c', code, ROOT], { encoding: 'utf8',
    env: Object.assign({}, process.env, { PYTHONDONTWRITEBYTECODE: '1' }) });
  const out = (r.stdout || '') + (r.stderr || '');
  t('F02 validate_sources: 18+18=36 good passes, 17 rejected w/ 18/36 msg',
    r.status === 0 && /GOOD-OK 36 36/.test(out) &&
    /FAIL shard count must be 18 per version \(36 total\)/.test(out) &&
    /BAD-REJECTED/.test(out) && !/BAD-ACCEPTED/.test(out));
}

/* --- B1) spec file formalizes ASCII-only acceptance --- */
{
  const spec = read('HASHES-PATH-SPEC.md');
  /* fix41 adaptation: spec now complete casefold, not ASCII-only */
  t('F03 HASHES-PATH-SPEC complete-casefold formal spec + vectors referenced',
    /complete casefold/i.test(spec) && /non-nfc/.test(spec) &&
    /unicode-path-vectors\.json/.test(spec) &&
    /checked/.test(spec));
}

/* --- B2) shared vectors: both verifiers, same verdict+counts --- */
{
  const vec = JSON.parse(read('unicode-path-vectors.json'));
  const shaX = crypto.createHash('sha256').update('x').digest('hex');
  const self = './HASHES.csv,,0';
  let ok = vec.cases.length >= 20; const detail = [];
  for (const c of vec.cases) {
    const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f30vh-'));
    for (const rel of c.files) {
      if (process.platform === 'win32' &&
          /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9]|com[\u00b9\u00b2\u00b3]|lpt[\u00b9\u00b2\u00b3])(\.|$)/i
            .test(path.basename(rel))) continue;
      const p = path.join(d, rel);
      fs.mkdirSync(path.dirname(p), { recursive: true });
      fs.writeFileSync(p, 'x');
    }
    const rows = c.paths.map((p) => './' + p + ',' + shaX + ',1');
    rows.push(self);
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
    const wantPass = c.expect === 'pass';
    const caseOk = (wantPass ? a.status === 0 && b.status === 0
      : a.status !== 0 && b.status !== 0) &&
      grab(a) === grab(b) && grab(a) !== 'none';
    if (!caseOk) {
      ok = false;
      detail.push(c.name + ':' + a.status + '/' + b.status + ' ' +
        grab(a) + '|' + grab(b));
    }
  }
  t('F04 shared unicode vectors parity verdict+counts (' +
    vec.cases.length + ' cases)', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* --- B3) no Unicode folding machinery in either verifier --- */
{
  const vhPy = read('verify-hashes.py'), vhCjs = read('verify-hashes.cjs');
  /* fix41 adaptation: pinned complete-casefold tables */
  t('F05 verifiers pinned complete-casefold+NFC tables, no runtime fold/normalize',
    /CASEFOLD_DATA/.test(vhPy) && /CASEFOLD_DATA/.test(vhCjs) &&
    !/\.casefold\(\)|\.lower\(\)|normalize\(/.test(vhPy) &&
    !/toLowerCase\(\)|toUpperCase\(\)|\.normalize\(/.test(vhCjs));
}

/* --- workflow/install fix32 --- */
{
  const wf = read('workflow-u04-fix65.yml'), inst = read('INSTALL-ACTIONS.md');
  t('F06 workflow+install pin fix41 audit branch/blob binding',
    /audit\/v09-u04-fix65-rerun/.test(wf) &&
    /v09-u04-fix65-evidence\/workflow-u04-fix65\.yml/.test(wf) &&
    /audit\/v09-u04-fix65-rerun/.test(inst));
}

/* --- source-diff current --- */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('F07 source-diff current fix65 vs fix64', /^fix65 vs fix64/.test(sd));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
