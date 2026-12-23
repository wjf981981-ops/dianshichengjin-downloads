'use strict';
/* U04 fix35 probe: GPT fix34 blockers -- (1) full-codepoint
   test covered Python only, Node had no full differential;
   (2) a non-15.0.0 unicodedata oracle was silently skipped
   instead of failing closed; (3) NFC_QC=M had no context
   composition validation; (4) HASHES + vectors still need the
   independent runner (this probe makes the runner assert the
   exact HASHES count with both verifiers; vectors run in
   probe33 and in the differential dupkey category).
   Local/headless only; independent Actions still required. */
const fs = require('fs'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix35.yml'))
  ? HERE : path.join(HERE, '..');
const py = process.env.DSCJ_PYTHON || 'python3';
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const runPy = (args) => {
  const r = spawnSync(py, args, { encoding: 'utf8',
    env: Object.assign({}, process.env,
      { DSCJ_NODE: process.execPath }) });
  return { status: r.status, out: (r.stdout || '') + (r.stderr || '') };
};

/* K01 oracle fail-closed: wrong version FAILs, never skips */
{
  let ok = true; const detail = [];
  for (const script of ['unicode-full-test.py',
                        'unicode-full-differential.py']) {
    for (const v of ['14.0.0', '16.0.0']) {
      const r = runPy([path.join(ROOT, script),
        '--simulate-oracle-version', v]);
      if (r.status === 0 || !/FAIL oracle-version/.test(r.out) ||
          /PASS/.test(r.out)) {
        ok = false; detail.push(script + '@' + v + ':' + r.status);
      }
    }
  }
  /* static: no silent-skip oracle conditional remains */
  for (const script of ['unicode-full-test.py',
                        'unicode-full-differential.py']) {
    const s = read(script);
    if (/ORACLE\s*=|oracle.*only when|silently compare/.test(s) &&
        !/never\s*\n?\s*silently|never silently/.test(s)) {
      ok = false; detail.push(script + ':skip-conditional');
    }
    if (!/actual != '15\.0\.0'/.test(s)) {
      ok = false; detail.push(script + ':no-fail-closed');
    }
  }
  t('K01 oracle version !=15.0.0 fail-closed both scripts', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* K02+K03 full differential py=node=oracle, M contexts */
let diffOut = '';
{
  const r = runPy([path.join(ROOT, 'unicode-full-differential.py')]);
  diffOut = r.out;
  const cats = ['singles-nfc count 1112064',
    'singles-casefold count 1112064',
    'casefold-mappings count 1530', 'decomp-strings count 2061',
    'comp-pairs count 941', 'hangul count 11172',
    'ccc-order count 2970', 'nfc-qc-entries count 1231',
    'nfc-qc-m-contexts count 370', 'path-vector-dupkeys count 45'];
  const ok = r.status === 0 &&
    /UNICODE-DIFFERENTIAL PASS categories 10/.test(r.out) &&
    /oracle mismatches 0/.test(r.out) &&
    cats.every((c) => r.out.includes('diff ' + c + ' py=node'));
  t('K02 full differential py=node=oracle15 all categories', ok);
  if (!ok) console.log(r.out.slice(-3000));
}
{
  const ok = /"aloneUnchanged": 111/.test(diffOut) &&
    /"composingChanged": 111/.test(diffOut) &&
    /"noncomposingUnchanged": 111/.test(diffOut) &&
    /"blocked": 37/.test(diffOut) &&
    /"blockedNotComposed": 37/.test(diffOut) &&
    /"m": 111/.test(diffOut);
  t('K03 NFC_QC=M contexts 111 alone/compose/noncompose +37 blocked', ok);
}

/* K04 workflow/install fix35 */
{
  const wf = read('workflow-u04-fix35.yml'), inst = read('INSTALL-ACTIONS.md');
  t('K04 workflow+install pin fix35 audit branch/blob/python3.12',
    /audit\/v09-u04-fix35-rerun/.test(wf) &&
    /v09-u04-fix35-evidence\/workflow-u04-fix35\.yml/.test(wf) &&
    /audit\/v09-u04-fix35-rerun/.test(inst) &&
    /python-version: '3\.12'/.test(wf) &&
    /node-version: '22'/.test(wf));
}

/* K05 source-diff current */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('K05 source-diff current fix35 vs fix34', /^fix35 vs fix34/.test(sd));
}

/* K06 HASHES exact count, both verifiers, on this evidence dir.
   In the runner ROOT is the evidence dir and HASHES.csv exists;
   the wrapper asserts the same count independently. */
{
  const manifest = path.join(ROOT, 'HASHES.csv');
  let ok = false, detail = 'no-manifest';
  if (fs.existsSync(manifest)) {
    const rows = fs.readFileSync(manifest, 'utf8').split('\n')
      .filter((r) => r && !r.startsWith('./HASHES.csv,'));
    const a = runPy([path.join(ROOT, 'verify-hashes.py'), ROOT]);
    const b = spawnSync(process.execPath,
      [path.join(ROOT, 'verify-hashes.cjs'), ROOT],
      { encoding: 'utf8' });
    const want = 'checked=' + rows.length + ' mismatch=0';
    ok = a.status === 0 && b.status === 0 &&
      a.out.trim() === want &&
      ((b.stdout || '') + (b.stderr || '')).trim() === want;
    detail = want + ' py=' + a.out.trim() + ' cjs=' +
      ((b.stdout || '') + (b.stderr || '')).trim();
  }
  t('K06 HASHES dual verifiers exact checked count mismatch=0', ok);
  if (!ok) console.log('  detail ' + detail);
}

/* K07 pinned tables byte-identical + shared vectors present */
{
  const extract = (src) => {
    const names = ['CASEFOLD_DATA', 'DECOMP_DATA', 'CCC_DATA',
                   'COMP_DATA'];
    const out = {}; let cursor = 0;
    for (let i = 0; i < names.length; i++) {
      const m = new RegExp('\\b' + names[i] + '\\b')
        .exec(src.slice(cursor));
      const start = cursor + m.index;
      let end;
      if (i + 1 < names.length) {
        const n = new RegExp('\\b' + names[i + 1] + '\\b')
          .exec(src.slice(start + names[i].length));
        end = start + names[i].length + n.index;
      } else {
        const tail = src.slice(start);
        end = start + tail.search(/\n\)|;\n/);
      }
      cursor = end;
      out[names[i]] = [...src.slice(start, end)
        .matchAll(/'([0-9a-f;:,]+)'/g)].map((x) => x[1]).join('');
    }
    return out;
  };
  const a = extract(read('verify-hashes.py'));
  const b = extract(read('verify-hashes.cjs'));
  const counts = { CASEFOLD_DATA: 1530, DECOMP_DATA: 2061,
                   CCC_DATA: 922, COMP_DATA: 941 };
  let ok = Object.keys(counts).every((n) =>
    a[n] === b[n] && a[n].split(';').length === counts[n]);
  const vec = JSON.parse(read('unicode-path-vectors.json'));
  ok = ok && vec.cases.length === 26;
  t('K07 pinned tables byte-identical py/cjs + 26 vectors', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
