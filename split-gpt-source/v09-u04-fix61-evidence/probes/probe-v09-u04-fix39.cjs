'use strict';
/* U04 fix39 probe: GPT fix38 NO-GO -- main protection (main
   blocker) + PATH/proxy/log supplements in one package.
   P01 main protected=false readback + authorization boundary
       + exact admin ruleset steps (BLOCKED, not PASS),
   P02 JS pinnedPython forbidden-realpath + exec-bit,
   P03 no bare python/node spawn anywhere in evidence code,
   P04 proxy redaction/URL/CA-env selftest (12 cases),
   P05 workflow clears all proxy + interpreter-injection env,
   P06 runner log header/footer/rotation/summary-sha.
   Local/headless only; independent Actions still required. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix61.yml'))
  ? HERE : path.join(HERE, '..');
let pass = 0, fail = 0;
const t = (n, c) => { c ? pass++ : fail++; console.log((c ? 'PASS ' : 'FAIL ') + n); };
const read = (n) => fs.readFileSync(path.join(ROOT, n), 'utf8');
const pyAbs = require(path.join(ROOT, 'pinned-exec.cjs')).pinnedPython(); /* fix41 unified validated absolute path */

/* P01 main protection: historical snapshot vs current (fix41) */
{
  const e = read('MAIN-PROTECTION-EVIDENCE.md');
  const cur = read('logs/main-protection-current.log');
  const ok = /历史快照/.test(e) && /protected=false/.test(e) &&
    /3569c2c67a57abfff994e192e5375572e8990b13/.test(e) &&
    /protected=true/.test(e) && /30341435/.test(e) &&
    /protect-main/.test(e) && /non_fast_forward/.test(e) &&
    /P01 的 PASS 只证明/.test(e) &&
    /protected=true/.test(cur) && /30341435/.test(cur) &&
    /supersedes historical/.test(cur);
  t('P01 main protection historical-vs-current distinguished', ok);
}

/* P02 JS pinned forbidden realpath */
{
  const both = read('run-probes.cjs') + read('independent-recalc.cjs') +
    read('pinned-exec.cjs'); /* fix41 unified module */
  const ok = (both.match(/forbidden/g) || []).length >= 4 &&
    /os\.homedir\(\)/.test(both) && /X_OK/.test(both) &&
    /real\.startsWith\(r \+ path\.sep\)/.test(both);
  t('P02 JS pinnedPython refuses writable-tree realpath', ok);
}

/* P03 no bare-name spawn in evidence code */
{
  const files = fs.readdirSync(ROOT).filter((n) => /\.(cjs|py)$/.test(n));
  const probeDir = path.join(ROOT, 'probes');
  if (fs.existsSync(probeDir))
    for (const n of fs.readdirSync(probeDir))
      if (n.endsWith('.cjs')) files.push('probes/' + n);
  let bad = [];
  for (const f of files) {
    if (f.includes('fix39') || f.includes('fix40') || f.includes('fix41') || f.includes('fix42') || f.includes('fix44')) continue; /* this probe's patterns */
    const s = read(f);
    if (/execFileSync\(\(process\.platform/.test(s) ||
        /spawnSync\('(node|python3?|sha256sum)'/.test(s) ||
        /subprocess\.run\(\['(node|python3?)'/.test(s) ||
        /shutil\.which\(/.test(s.replace(/shutil\.which\(\) trusts/g, '')))
      bad.push(f);
  }
  const fix3 = fs.existsSync(path.join(ROOT, 'probes',
      'probe-regression-fix3.cjs'))
    ? read('probes/probe-regression-fix3.cjs')
    : read('probe-regression-fix3.cjs');
  const ok = bad.length === 0 && /PINNED_PYTHON/.test(fix3);
  t('P03 no bare python/node/sha256sum spawn in evidence', ok);
  if (!ok) console.log('  bad=' + bad.join(','));
}

/* P04 proxy selftest expanded */
{
  const r = spawnSync(pyAbs,
    [path.join(ROOT, 'fetch-recalc-setup-shards.py'),
     '--self-test-proxy-credentials'],
    { encoding: 'utf8', timeout: 60000,
      env: Object.assign({}, process.env, {
        https_proxy: 'http://eviluser:evilpass@127.0.0.1:9',
        PYTHONDONTWRITEBYTECODE: '1' }) });
  const out = (r.stdout || '') + (r.stderr || '');
  const ok = r.status === 0 &&
    /proxy-credentials-selftest PASS cases=12/.test(out) &&
    /redact-url ok/.test(out) && /ca-env-stripped ok/.test(out) &&
    !/evilpass/.test(out);
  t('P04 proxy redaction/URL-allowlist/CA-env negatives', ok);
  if (!ok) console.log(out.slice(-1200));
}

/* P05 workflow env clearing complete */
{
  const wf = read('workflow-u04-fix61.yml');
  /* fix61: GitHub env keys are case-insensitive; duplicate
     case-variant keys fail workflow validation (zero jobs,
     fix53 audit run 51489424978). Uppercase proxy vars stay in
     env x3 steps; lowercase variants cleared by unset as
     first run line; no lowercase env lines may remain. */
  const upper = ['HTTP_PROXY', 'HTTPS_PROXY', 'ALL_PROXY',
    'FTP_PROXY', 'SOCKS_PROXY', 'NO_PROXY', 'NODE_OPTIONS',
    'NODE_PATH', 'PYTHONPATH', 'PYTHONHOME', 'PYTHONSTARTUP',
    'SSL_CERT_FILE', 'SSL_CERT_DIR'];
  const lower = ['http_proxy', 'https_proxy', 'all_proxy',
    'ftp_proxy', 'socks_proxy', 'no_proxy'];
  const unsetLine = 'unset ' + lower.join(' ');
  const ok = upper.every((v) =>
    (wf.match(new RegExp(v + ": ''", 'g')) || []).length >= 3) &&
    lower.every((v) =>
      (wf.match(new RegExp('^\\s+' + v + ": ''", 'gm')) || [])
        .length === 0) &&
    (wf.match(new RegExp(unsetLine, 'g')) || []).length >= 3 &&
    /audit\/v09-u04-fix61-rerun/.test(wf) &&
    /34446040ae6118b59cd534ef5b3db91acd9ea751/.test(wf);
  t('P05 workflow clears proxy+interpreter-injection env x3 steps', ok);
}

/* P06 log framing/rotation/summary */
{
  const w = read('run-probes.cjs');
  const ok = /# check=/.test(w) && /# exit=/.test(w) &&
    /renameSync\(logPath/.test(w) && /logSha256/.test(w) &&
    /startedAt/.test(w);
  t('P06 runner logs framed, rotated not overwritten, sha in summary', ok);
}

console.log('SUMMARY pass=' + pass + ' fail=' + fail);
process.exit(fail ? 1 : 0);
