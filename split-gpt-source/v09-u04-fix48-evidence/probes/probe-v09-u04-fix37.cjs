'use strict';
/* U04 fix41 probe: GPT fix34 blockers -- (1) full-codepoint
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
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix48.yml'))
  ? HERE : path.join(HERE, '..');
const py = (process.platform === 'win32' ? 'python' : 'python3');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const runPy = (args, extraEnv) => {
  const r = spawnSync(py, args, { encoding: 'utf8',
    timeout: 600000, maxBuffer: 64 * 1024 * 1024,
    env: Object.assign({}, process.env,
      { PYTHONDONTWRITEBYTECODE: '1' }, extraEnv || {}) });
  return { status: r.error ? null : r.status,
    out: (r.stdout || '') + (r.stderr || '') +
      (r.error ? '\nFAIL subprocess-' + (r.error.code || '') : '') };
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

/* K04 workflow/install fix41 */
{
  const wf = read('workflow-u04-fix48.yml'), inst = read('INSTALL-ACTIONS.md');
  t('K04 workflow+install pin fix41 audit branch/blob/python3.12',
    /audit\/v09-u04-fix48-rerun/.test(wf) &&
    /v09-u04-fix48-evidence\/workflow-u04-fix48\.yml/.test(wf) &&
    /audit\/v09-u04-fix48-rerun/.test(inst) &&
    /python-version: '3\.12'/.test(wf) &&
    /node-version: '22'/.test(wf));
}

/* K05 source-diff current */
{
  const sd = fs.existsSync(path.join(ROOT, 'logs/source-diff.txt'))
    ? read('logs/source-diff.txt') : read('source-diff.txt');
  t('K05 source-diff current fix48 vs fix47', /^fix48 vs fix47/.test(sd));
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
      { encoding: 'utf8', timeout: 120000,
        maxBuffer: 64 * 1024 * 1024 });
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


/* L01 strict Node-output parser fault injection (fix41):
   order/unique/total/category, dup keys, key order, number
   types, sha format, surrogate/illegal scalar, invalid UTF-8 */
{
  const r = runPy([path.join(ROOT, 'unicode-full-differential.py'),
    '--self-test-node-parser']);
  const ok = r.status === 0 &&
    /node-parser-selftest valid=1 rejected=42\/42 vectors-rejected=17\/17/
      .test(r.out) && !/ACCEPTED-BAD/.test(r.out);
  t('L01 node-output strict parser fault-injection 42+17 rejected', ok);
  if (!ok) console.log(r.out.slice(-2000));
}

/* L02 subprocess timeout fail-closed: differential node helper,
   this probe harness, wrapper, workflow timeouts */
{
  const r = runPy([path.join(ROOT, 'unicode-full-differential.py'),
    '--self-test-node-timeout']);
  const sleep = spawnSync(process.execPath,
    ['-e', 'setTimeout(()=>{},30000)'],
    { encoding: 'utf8', timeout: 300 });
  const wf = read('workflow-u04-fix48.yml');
  const wrapper = read('run-probes.cjs');
  const ok = r.status === 0 && /node-timeout-selftest PASS/.test(r.out) &&
    sleep.error && sleep.error.code === 'ETIMEDOUT' &&
    /timeout: 600000/.test(wrapper) &&
    /subprocess-/.test(wrapper) &&
    /timeout-minutes:/.test(wf);
  t('L02 subprocess timeout fail-closed differential+probe+wrapper+workflow', ok);
}

/* L03 vector fault injection through BOTH strict loaders */
{
  const os = require('os');
  const raw = fs.readFileSync(path.join(ROOT,
    'unicode-path-vectors.json'));
  const muts = [
    ['dup-key', Buffer.from(raw.toString('utf8').replace(
      '"cases":', '"cases":[],"cases":'))],
    ['invalid-utf8', Buffer.concat([raw.slice(0, 40),
      Buffer.from([0xff]), raw.slice(41)])],
    ['surrogate-escape', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\\ud800ascii'))],
    ['count-float', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":1.0'))],
    ['count-bool', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":true'))],
    ['key-order', Buffer.from(raw.toString('utf8').replace(
      '{"expect":"pass","files":', '{"files":[],"expect":"pass","x":'))],
    ['c1-raw-utf8', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\u0085ascii'))],
    ['c1-escape', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\\u009fascii'))],
    ['count-minus-zero', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":-0'))],
    ['count-huge-lexeme', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":9007199254740993'))],
  ];
  let ok = true; const detail = [];
  for (const [name, data] of muts) {
    const a0 = spawnSync(py,
      [path.join(ROOT, 'unicode-full-differential.py'),
       '--validate-vectors-stdin'],
      { input: data, encoding: 'utf8', timeout: 60000,
        env: Object.assign({}, process.env,
          { PYTHONDONTWRITEBYTECODE: '1' }) });
    const a = { status: a0.error ? null : a0.status };
    const b = spawnSync(process.execPath,
      [path.join(ROOT, 'unicode-full-test.cjs'),
       '--validate-vectors-stdin'],
      { input: data, encoding: 'utf8', timeout: 60000 });
    if (a.status === 0 || b.status === 0 || b.error) {
      ok = false; detail.push(name + ':' + a.status + '/' + b.status);
    }
  }
  t('L03 vectors fault-injection rejected both loaders (10 muts)', ok);
  if (!ok) console.log('  detail ' + detail.join(' '));
}

/* L04 independent runner recalc: HASHES + all vectors */
{
  const wf = read('workflow-u04-fix48.yml');
  let ok = /independent-recalc\.cjs/.test(wf) &&
    /RECALC_OUTCOME/.test(wf);
  let detail = '';
  if (fs.existsSync(path.join(ROOT, 'HASHES.csv'))) {
    const r = spawnSync(process.execPath,
      [path.join(ROOT, 'independent-recalc.cjs'), ROOT],
      { encoding: 'utf8', timeout: 300000,
        maxBuffer: 64 * 1024 * 1024,
        env: Object.assign({}, process.env) });
    const out = (r.stdout || '') + (r.stderr || '');
    ok = ok && r.status === 0 && !r.error &&
      /PASS recalc-hashes-dual checked=[0-9]+ mismatch=0/.test(out) &&
      /PASS recalc-vectors-functional all-26/.test(out) &&
      /SUMMARY pass=5 fail=0/.test(out);
    detail = out.trim().split('\n').slice(-2).join(' | ');
  } else { ok = false; detail = 'no-manifest'; }
  t('L04 independent recalc HASHES+vectors exact (runner step)', ok);
  if (!ok) console.log('  detail ' + detail);
}

/* L05 differential output itself was strict-parsed (K02 run) */
{
  const ok = /node-output strict ok lines=12 categories=10 total=2244448/
    .test(diffOut);
  t('L05 live node output strict order/unique/total verified', ok);
  if (!ok) console.log(diffOut.slice(-1500));
}


/* M01-M06 GPT fix36 six blockers (fix41) */
{
  const gov = read('MAIN-GOVERNANCE.md');
  const wf = read('workflow-u04-fix48.yml');
  const inst = read('INSTALL-ACTIONS.md');
  const ok = /3569c2c67a57abfff994e192e5375572e8990b13/.test(gov) &&
    /禁止 force-push/.test(gov) && /不强退/.test(gov) &&
    /v09-u04-fix48-evidence/.test(gov) &&
    /PARENT_SHA/.test(wf) &&
    /66cb9bc9d5df6d4ae3fe69ea3d7f96ee9b6a39da/.test(wf) &&
    /MAIN-GOVERNANCE/.test(inst);
  t('M01 main governance no-force-revert branch+parent pinned', ok);
}
{
  const diff = read('unicode-full-differential.py');
  const nodeRuns = (diff.match(/run_node_helper\(\s*\[node,/g) || []).length;
  const pySingles = (diffOut.match(/^py singles-nfc /gm) || []).length;
  const strictOnce = (diffOut.match(/node-output strict ok/g) || []).length;
  const ok = nodeRuns === 1 && pySingles === 1 && strictOnce === 1 &&
    !/json\.loads\(line\)/.test(diff) &&
    !/DSCJ_NODE_TIMEOUT/.test(diff);
  t('M02 duplicate Node run deleted single strict execution', ok);
}
function stdinRejects(muts) {
  const raw = fs.readFileSync(path.join(ROOT,
    'unicode-path-vectors.json'));
  let ok = true; const detail = [];
  for (const [name, data] of muts(raw)) {
    const a = spawnSync(py,
      [path.join(ROOT, 'unicode-full-differential.py'),
       '--validate-vectors-stdin'],
      { input: data, encoding: 'utf8', timeout: 60000,
        env: Object.assign({}, process.env,
          { PYTHONDONTWRITEBYTECODE: '1' }) });
    const b = spawnSync(process.execPath,
      [path.join(ROOT, 'unicode-full-test.cjs'),
       '--validate-vectors-stdin'],
      { input: data, encoding: 'utf8', timeout: 60000 });
    if (a.status === 0 || b.status === 0 || a.error || b.error) {
      ok = false; detail.push(name + ':' + a.status + '/' + b.status);
    }
  }
  return { ok, detail };
}
{
  const r = stdinRejects((raw) => [
    ['minus-zero', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":-0'))],
    ['exponent', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":1e0'))],
    ['huge', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":9007199254740993'))],
    ['plus', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":+1'))],
    ['leading-zero', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":01'))],
    ['dot-boundary', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":1.'))],
    ['hex-boundary', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":0x1'))],
    ['alpha-boundary', Buffer.from(raw.toString('utf8').replace(
      '"expectChecked":1', '"expectChecked":1abc'))],
  ]);
  t('M03 number lexeme boundaries rejected both loaders (8)', r.ok);
  if (!r.ok) console.log('  detail ' + r.detail.join(' '));
}
{
  const evil = { DSCJ_NODE: '/bin/false',
    DSCJ_VECTORS_FILE: '/nonexistent/evil.json',
    DSCJ_PYTHON: '/bin/false', DSCJ_PE_IDENTITY: '/bin/false' };
  const a = runPy([path.join(ROOT,
    'unicode-full-differential.py'), '--validate-vectors-only'],
    evil);
  const b = spawnSync(process.execPath,
    [path.join(ROOT, 'unicode-full-test.cjs'),
     '--validate-vectors-only'],
    { encoding: 'utf8', timeout: 60000,
      env: Object.assign({}, process.env, evil) });
  const statics = ['unicode-full-differential.py',
    'unicode-full-test.cjs', 'independent-recalc.cjs',
    'gen-digest-manifest.py'].map(read).join('\n');
  const wrapper = read('run-probes.cjs');
  const ok = a.status === 0 && b.status === 0 && !b.error &&
    !/environ\.get\('DSCJ_|process\.env\.DSCJ_(NODE|VECTORS|PYTHON|PE)/.test(statics) &&
    !/process\.env\.DSCJ_PYTHON/.test(wrapper) &&
    /childEnv/.test(wrapper) && /pinned_executable\('node'\)/.test(read('unicode-full-differential.py')) &&
    !/shutil\.which/.test(read('unicode-full-differential.py'));
  t('M04 subprocess env injection ignored pinned executables', ok);
}
{
  const r = stdinRejects((raw) => [
    ['c1-raw', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\u0085ascii'))],
    ['c1-escape', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\\u009fascii'))],
    ['del-escape', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\\u007fascii'))],
    ['surrogate-escape', Buffer.from(raw.toString('utf8').replace(
      'good-ascii', 'good-\\ud800ascii'))],
    ['surrogate-utf8', Buffer.concat([
      raw.slice(0, raw.indexOf('good-ascii') + 5),
      Buffer.from([0xED, 0xA0, 0x80]),
      raw.slice(raw.indexOf('good-ascii') + 5)])],
    ['overlong-utf8', Buffer.concat([
      raw.slice(0, raw.indexOf('good-ascii') + 5),
      Buffer.from([0xC0, 0xAF]),
      raw.slice(raw.indexOf('good-ascii') + 5)])],
  ]);
  t('M05 surrogate/C1/DEL/overlong UTF-8 rejected both (6)', r.ok);
  if (!r.ok) console.log('  detail ' + r.detail.join(' '));
}
{
  const wf = read('workflow-u04-fix48.yml');
  const recalc = read('independent-recalc.cjs');
  const ok = wf.indexOf('Independent HASHES') <
      wf.indexOf('Run U04 probes') &&
    /RECALC_OUTCOME/.test(wf) && /--dump-vectors/.test(recalc) &&
    /recalc-oracle15\+parser-selftest/.test(recalc) &&
    !/JSON\.parse\(fs\.readFileSync\(\s*path\.join\(E, 'unicode-path-vectors/.test(recalc);
  t('M06 independent recalc prepared strict dump+oracle+gate', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
