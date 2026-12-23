'use strict';
/* U04 fix41 probe: GPT official-Unicode blocker. fix34 tables
   were only proven identical between implementations, not
   correct. fix41 ships the official Unicode 15.0.0 UCD files,
   a generator that re-derives all four pinned tables from them
   entry-by-entry, and a full-codepoint NFC/casefold test.
   Local/headless only. */
const fs = require('fs'), path = require('path');
const crypto = require('crypto');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix45.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');

/* J01 official UCD files present, pinned SHA-256 + version */
{
  const want = {
    'CaseFolding.txt':
      'cdd49e55eae3bbf1f0a3f6580c974a0263cb86a6a08daa10fbf705b4808a56f7',
    'UnicodeData.txt':
      '806e9aed65037197f1ec85e12be6e8cd870fc5608b4de0fffd990f689f376a73',
    'DerivedNormalizationProps.txt':
      'd5687a48c95c7d6e1ec59cb29c0f2e8b052018eb069a4371b7368d0561e12a29',
  };
  let ok = true; const detail = [];
  for (const [n, h] of Object.entries(want)) {
    const p = path.join(ROOT, 'unicode-official', n);
    if (!fs.existsSync(p)) { ok = false; detail.push(n + ':missing'); continue; }
    const got = crypto.createHash('sha256')
      .update(fs.readFileSync(p)).digest('hex');
    if (got !== h) { ok = false; detail.push(n + ':sha'); }
  }
  const cf = read('unicode-official/CaseFolding.txt');
  if (!cf.startsWith('# CaseFolding-15.0.0.txt')) { ok = false; detail.push('version'); }
  t('J01 official Unicode 15.0.0 UCD files pinned sha256', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* J02 generator re-derives tables from official, byte-equal both impls */
{
  const r = spawnSync(py, [path.join(ROOT, 'gen-unicode-tables.py')],
    { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  t('J02 gen-unicode-tables official re-derive MATCH py+cjs all 4',
    r.status === 0 && /OFFICIAL-TABLES PASS/.test(out) &&
    (out.match(/MATCH/g) || []).length === 8 &&
    /CASEFOLD 1530/.test(out) && /DECOMP 2061/.test(out) &&
    /CCC 922/.test(out) && /COMP 941/.test(out));
  if (r.status !== 0) console.log(out);
}

/* J03 full-codepoint NFC/casefold + official NFC_QC */
{
  const r = spawnSync(py, [path.join(ROOT, 'unicode-full-test.py')],
    { encoding: 'utf8' });
  const out = (r.stdout || '') + (r.stderr || '');
  t('J03 unicode-full-test all codepoints + NFC_QC PASS',
    r.status === 0 && /UNICODE-FULL-OFFICIAL PASS/.test(out) &&
    /singles checked 1112064 bad 0/.test(out) &&
    /NFC_QC entries 1231 bad 0/.test(out));
  if (r.status !== 0) console.log(out);
}

/* J04 workflow/install fix41 */
{
  const wf = read('workflow-u04-fix45.yml'), inst = read('INSTALL-ACTIONS.md');
  t('J04 workflow+install pin fix41 audit branch/blob binding',
    /audit\/v09-u04-fix45-rerun/.test(wf) &&
    /v09-u04-fix45-evidence\/workflow-u04-fix45\.yml/.test(wf) &&
    /audit\/v09-u04-fix45-rerun/.test(inst));
}

/* J05 source-diff current */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('J05 source-diff current fix45 vs fix44', /^fix45 vs fix44/.test(sd));
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
