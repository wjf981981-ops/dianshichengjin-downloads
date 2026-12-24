'use strict';
/* U04 fix41 probe: GPT complete-casefold blocker. ASCII-only
   (fix25-fix32) superseded: listed HASHES paths may be
   non-ASCII, must be NFC, duplicate identity is
   NFC(casefold(path)) with COMPLETE CaseFolding C+F mappings.
   Neither runtime casefold/toLowerCase nor runtime normalize
   is used (not equivalent across Python/Node/Unicode
   versions); both verifiers embed identical pinned Unicode
   15.0.0 tables (CASEFOLD/DECOMP/CCC/COMP) and run the
   identical algorithm. Local/headless only. */
const fs = require('fs'), os = require('os'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix66.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const vhPy = read('verify-hashes.py'), vhCjs = read('verify-hashes.cjs');

/* --- I01 pinned tables byte-identical in both verifiers --- */
function extractTables(src) {
  const names = ['CASEFOLD_DATA', 'DECOMP_DATA', 'CCC_DATA', 'COMP_DATA'];
  const out = {};
  let cursor = 0;
  for (let i = 0; i < names.length; i++) {
    /* word-boundary search: DECOMP_DATA contains COMP_DATA */
    const m = new RegExp('\\b' + names[i] + '\\b').exec(src.slice(cursor));
    const start = cursor + m.index;
    let end;
    if (i + 1 < names.length) {
      const n = new RegExp('\\b' + names[i + 1] + '\\b')
        .exec(src.slice(start + names[i].length));
      end = start + names[i].length + n.index;
    } else {
      /* last table ends at its closing paren/semicolon line */
      const tail = src.slice(start);
      const close = tail.search(/\n\)|;\n/);
      end = start + close;
    }
    cursor = end;
    const slice = src.slice(start, end);
    /* data chunks are single-quoted hex/;:, strings only */
    const chunks = [...slice.matchAll(/'([0-9a-f;:,]+)'/g)].map((m) => m[1]);
    out[names[i]] = chunks.join('');
  }
  return out;
}
{
  const a = extractTables(vhPy), b = extractTables(vhCjs);
  const counts = { CASEFOLD_DATA: 1530, DECOMP_DATA: 2061,
                   CCC_DATA: 922, COMP_DATA: 941 };
  let ok = true; const detail = [];
  for (const n of Object.keys(counts)) {
    const entries = a[n] ? a[n].split(';').length : 0;
    if (a[n] !== b[n] || entries !== counts[n]) {
      ok = false; detail.push(n + ':' + entries + '/' +
        (b[n] ? b[n].split(';').length : 0) +
        (a[n] === b[n] ? '' : ' bytes-differ'));
    }
  }
  t('I01 pinned Unicode 15.0 tables byte-identical py/cjs ' +
    '(casefold1530 decomp2061 ccc922 comp941)', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* --- I02 no runtime folding/normalization anywhere --- */
t('I02 no runtime casefold/lower/toLowerCase/normalize in verifiers',
  !/\.casefold\(\)|\.lower\(\)|normalize\(/.test(vhPy) &&
  !/toLowerCase\(\)|toUpperCase\(\)|\.normalize\(/.test(vhCjs) &&
  /NFC\(casefold\(path\)\)/.test(vhPy) && /NFC\(casefold\(path\)\)/.test(vhCjs));

/* --- functional harness --- */
const shaX = crypto.createHash('sha256').update('x').digest('hex');
const self = './HASHES.csv,,0';
function caseDir(rows, files) {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f33vh-'));
  for (const rel of files || []) {
    if (process.platform === 'win32' &&
        /^(con|prn|aux|nul|conin\$|conout\$|com[1-9]|lpt[1-9]|com[\u00b9\u00b2\u00b3]|lpt[\u00b9\u00b2\u00b3])(\.|$)/i
          .test(path.basename(rel))) continue;
    const p = path.join(d, rel);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, 'x');
  }
  fs.writeFileSync(path.join(d, 'HASHES.csv'), rows.join('\n') + '\n');
  return d;
}
function both(dir) {
  const a = spawnSync(py, [path.join(ROOT, 'verify-hashes.py'), dir],
    { encoding: 'utf8' });
  const b = spawnSync(process.execPath,
    [path.join(ROOT, 'verify-hashes.cjs'), dir], { encoding: 'utf8' });
  const grab = (r) => {
    const m = ((r.stdout || '') + (r.stderr || ''))
      .match(/checked=([0-9]+) mismatch=([0-9]+)/);
    return m ? m[1] + '/' + m[2] : 'none';
  };
  return { py: a.status, cjs: b.status, counts: grab(a) + '|' + grab(b),
           outPy: (a.stdout || '') + (a.stderr || ''),
           outCjs: (b.stdout || '') + (b.stderr || '') };
}
/* fix66: manifest-internal duplicate only -- create ONE disk
   spelling; Q/q (and micro/mu) collide on Windows FS. */
const pair = (x, y) => caseDir(
  ['./' + x + ',' + shaX + ',1', './' + y + ',' + shaX + ',1', self], [x]);

/* --- I03 shared vectors exact counts + named reasons --- */
{
  const vec = JSON.parse(read('unicode-path-vectors.json'));
  let ok = vec.cases.length >= 29; const detail = [];
  for (const c of vec.cases) {
    const rows = c.paths.map((p) => './' + p + ',' + shaX + ',1');
    rows.push(self);
    const r = both(caseDir(rows, c.files));
    const wantMismatch = process.platform === 'win32' &&
      Number.isInteger(c.expectMismatchWin32)
      ? c.expectMismatchWin32 : c.expectMismatch;
    const want = c.expectChecked + '/' + wantMismatch;
    const wantPass = c.expect === 'pass';
    const nonNfc = c.paths.filter((p) => p.normalize('NFC') !== p);
    const named = nonNfc.every((p) =>
      r.outPy.includes('./' + p + ' non-nfc') &&
      r.outCjs.includes('./' + p + ' non-nfc'));
    const caseOk = (wantPass ? r.py === 0 && r.cjs === 0
      : r.py !== 0 && r.cjs !== 0) &&
      r.counts === want + '|' + want && named;
    if (!caseOk) {
      ok = false;
      detail.push(c.name + ':' + r.py + '/' + r.cjs + ' ' + r.counts +
        ' want ' + want + (named ? '' : ' unnamed-non-nfc'));
    }
  }
  t('I03 shared vectors exact counts both impls (' +
    vec.cases.length + ' cases, complete casefold)', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* --- I04 fold pairs beyond first table chunk + controls --- */
{
  /* Q is in the second CASEFOLD_DATA chunk: guards the JS
     adjacent-string-literal trap (table silently truncated). */
  const cases = [
    ['Q-q-duplicate', pair('Q.txt', 'q.txt'), 1, '1/1', 'DUPLICATE'],
    ['micro-mu-duplicate', pair('µ.txt', 'μ.txt'), 1, '1/1', 'DUPLICATE'],
    ['bidi-format-control', caseDir(
      ['./a\u202eb.txt,' + shaX + ',1', self], []), 1, '0/1', 'format-control'],
    ['c1-control', caseDir(
      ['./a\u0085b.txt,' + shaX + ',1', self], []), 1, '0/1', 'control-char'],
    ['segment-256-utf16-units', caseDir(
      ['./' + '\u{10400}'.repeat(128) + ',' + shaX + ',1', self], []),
      1, '0/1', 'segment-too-long'],
    ['non-nfc-manifest-only', caseDir(
      ['./cafe\u0301.txt,' + shaX + ',1', self], []), 1, '0/1', 'non-nfc'],
  ];
  let ok = true; const detail = [];
  for (const [name, dir, want, counts, reason] of cases) {
    const r = both(dir);
    const caseOk = (want === 0 ? r.py === 0 && r.cjs === 0
      : r.py !== 0 && r.cjs !== 0) && r.counts === counts + '|' + counts &&
      r.outPy.includes(reason) && r.outCjs.includes(reason);
    if (!caseOk) {
      ok = false;
      detail.push(name + ':' + r.py + '/' + r.cjs + ' ' + r.counts);
    }
  }
  t('I04 fold/control/segment cases exact counts+reasons both impls', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* --- I05 spec formalizes complete casefold --- */
{
  const spec = read('HASHES-PATH-SPEC.md');
  t('I05 HASHES-PATH-SPEC complete casefold pinned 15.0 + vectors',
    /complete casefold/i.test(spec) && /15\.0\.0/.test(spec) &&
    /non-nfc/.test(spec) && /unicode-path-vectors\.json/.test(spec));
}

/* --- I06 workflow/install fix41 --- */
{
  const wf = read('workflow-u04-fix66.yml'), inst = read('INSTALL-ACTIONS.md');
  t('I06 workflow+install pin fix41 audit branch/blob binding',
    /audit\/v09-u04-fix66-rerun/.test(wf) &&
    /v09-u04-fix66-evidence\/workflow-u04-fix66\.yml/.test(wf) &&
    /audit\/v09-u04-fix66-rerun/.test(inst));
}

/* --- I07 source-diff current --- */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('I07 source-diff current fix66 vs fix65', /^fix66 vs fix65/.test(sd));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
