'use strict';
/* U04 fix10 探针: stale rollback-verified.json 跨事务复用 P0。
   journal 唯一 transactionId(crypto 随机, readJournal 严格
   校验), stage 清旧标记且清除失败 fail-closed 不 stage,
   main 标记带 journal transactionId(无 journal 写空),
   helper poll 要求 transactionId+version+digest 全一致。
   负测: 同 version 同 digest 不同 transactionId 旧标记
   拒绝/超时不报成功、清除失败、helper 重启/STAGED resume
   同事务可完成、标记篡改。Linux headless, 非真机。 */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const APP = process.env.DSCJ_APP ||
  path.join(__dirname, '..', '..', '.dscj-build', 'app');
const D = require(path.join(APP, 'rollback-deferred.js'));
const M = require(path.join(APP, 'rollback-manifest.js'));
let pass = 0, fail = 0;
function t(name, cond) {
  cond ? pass++ : fail++;
  console.log((cond ? 'PASS ' : 'FAIL ') + name);
}
/* helper 子进程在两平台均真跑:
   Linux 用 sh wrapper 启动 Node; Windows 用 Node.exe 副本作为
   合成安装 exe, NODE_OPTIONS preload 模拟稳定版启动/写复验标记。 */
const WIN = process.platform === 'win32';
function th(name, hs, cond) {
  if (WIN && !cond && hs) console.log('DEBUG ' + name + ' ' +
    JSON.stringify({ status: hs.status, log: hs.log,
      journalPhase: hs.journalPhase,
      error: hs.error && hs.error.message,
      stdout: hs.stdout, stderr: hs.stderr }));
  t(name, cond);
}
function tree(dir, exeBody) {
  fs.mkdirSync(path.join(dir, 'resources/app'), { recursive: true });
  const exe = path.join(dir, 'Dianshichengjin.exe');
  if (WIN) {
    try { fs.linkSync(process.execPath, exe); }
    catch (e) { fs.copyFileSync(process.execPath, exe); }
    fs.writeFileSync(path.join(dir, 'resources/app/main.js'),
      '//main\\n' + String(exeBody));
  } else {
    fs.writeFileSync(exe, exeBody);
    fs.writeFileSync(path.join(dir, 'resources/app/main.js'), '//main');
  }
  fs.writeFileSync(path.join(dir, 'resources/app/rollback-guard.js'), '//guard');
}
function manifestOf(dir) {
  return M.buildManifest(['Dianshichengjin.exe', 'resources/app/main.js',
    'resources/app/rollback-guard.js']
    .map(n => ({ name: n, path: path.join(dir, n) })));
}
function scenario(exeBody) {
  const base = fs.mkdtempSync(path.join(os.tmpdir(), 'u04f10-'));
  const root = path.join(base, 'userData');
  fs.mkdirSync(root, { recursive: true });
  const target = path.join(base, 'install'); tree(target, 'FAILED');
  const backup = path.join(root, 'stable-backup', '1.0.88');
  tree(backup, exeBody);
  fs.chmodSync(path.join(backup, 'Dianshichengjin.exe'), 0o755);
  return { base, root, target, backup, exeBody, files: manifestOf(backup) };
}
function runHelper(s, verifyMs) {
  const helperDir = path.join(s.root, 'rollback-helper');
  fs.mkdirSync(path.join(helperDir, 'runtime'), { recursive: true });
  for (const n of ['rollback-helper.js', 'rollback-deferred.js',
      'rollback-manifest.js'])
    fs.copyFileSync(path.join(APP, n), path.join(helperDir, n));
  const runtimeExe = path.join(helperDir, 'runtime', 'Dianshichengjin.exe');
  if (process.platform !== 'win32') {
    /* 不硬链接/复制当前正在运行的 Node ELF: Linux 可能 ETXTBSY。
       可执行 wrapper 在新进程中调用同一 Node runtime。 */
    fs.writeFileSync(runtimeExe,
      '#!/bin/sh\nexec ' + JSON.stringify(process.execPath) + ' "$@"\n');
  } else {
    try { fs.linkSync(process.execPath, runtimeExe); }
    catch (e) { fs.copyFileSync(process.execPath, runtimeExe); }
  }
  fs.chmodSync(runtimeExe, 0o755);
  const env = Object.assign({}, process.env, {
    ELECTRON_RUN_AS_NODE: '1', DSCJ_RB_RETRY_MS: '100',
    DSCJ_RB_RETRY_MAX: '5', DSCJ_RB_VERIFY_MS: String(verifyMs || 900),
    DSCJ_MARKER: D.verifiedMarkerFile(s.root),
    DSCJ_DIGEST: s.journal.digest, DSCJ_TX: s.journal.transactionId });
  if (WIN) {
    const match = String(s.exeBody).match(/printf '%s' "((?:\\.|[^"])*)" > "\$DSCJ_MARKER"/);
    const template = match ? match[1].replace(/\\"/g, '"') : null;
    const preload = path.join(helperDir, 'helper-test-preload.cjs');
    const preloadDebug = path.join(helperDir, 'helper-preload-debug.log');
    fs.writeFileSync(preload,
      "'use strict';\n" +
      "const fs = require('fs');\n" +
      "const template = " + JSON.stringify(template) + ";\n" +
      "const isHelper = process.argv.some(a => String(a).toLowerCase().endsWith('rollback-helper.js'));\n" +
      "fs.appendFileSync(" + JSON.stringify(preloadDebug) + ", JSON.stringify({argv:process.argv,execPath:process.execPath,isHelper,template})+'\\n');\n" +
      "if (!isHelper) {\n" +
      "  if (template !== null) {\n" +
      "    const body = template.replace(/\$DSCJ_TX/g, process.env.DSCJ_TX || '')" +
      ".replace(/\$DSCJ_DIGEST/g, process.env.DSCJ_DIGEST || '');\n" +
      "    fs.writeFileSync(process.env.DSCJ_MARKER, body);\n" +
      "  }\n" +
      "  setTimeout(() => process.exit(0), 2500);\n" +
      "}\n");
    env.NODE_OPTIONS = '--require="' + preload.replace(/\\/g, '/') + '"';
  }
  const dead = spawnSync(process.execPath, ['-e', 'process.exit(0)'],
    { timeout: 5000, encoding: 'utf8' });
  if (!Number.isInteger(dead.pid) || dead.status !== 0) {
    throw new Error('could_not_create_dead_helper_wait_pid');
  }
  const run = spawnSync(runtimeExe,
    [path.join(helperDir, 'rollback-helper.js'), s.root, String(dead.pid),
     path.join(s.target, 'Dianshichengjin.exe'),
     path.join(helperDir, 'ready.json')],
    { env, timeout: 30000, encoding: 'utf8' });
  /* Windows 测试 exe 是 Node.exe 副本; 等 detached 稳定版进程
     结束后再清理其安装目录, 避免删除仍被占用的 exe。 */
  if (WIN) spawnSync(process.execPath, ['-e', 'setTimeout(() => {}, 2600)'],
    { timeout: 4000 });
  let log = '';
  try { log = fs.readFileSync(path.join(s.root, 'rollback-helper.log'), 'utf8'); }
  catch (e) {}
  let preloadDebug = '';
  try { preloadDebug = fs.readFileSync(path.join(helperDir, 'helper-preload-debug.log'), 'utf8'); } catch (e) {}
  return { status: run.status, log, preloadDebug,
    error: run.error && { message: run.error.message, code: run.error.code },
    stdout: run.stdout, stderr: run.stderr };
}
function cleanup(s) { try { fs.rmSync(s.base, { recursive: true, force: true }); } catch (e) {} }
const writeMarkerExe = body =>
  '#!/bin/sh\nprintf \'%s\' "' + body + '" > "$DSCJ_MARKER"\nsleep 2\n';
const goodExe = writeMarkerExe(
  '{\\"transactionId\\":\\"$DSCJ_TX\\",\\"version\\":\\"1.0.88\\",' +
  '\\"digest\\":\\"$DSCJ_DIGEST\\"}');
const idleExe = '#!/bin/sh\nsleep 2\n';

/* 1 journal transactionId 生成与严格校验 */
{
  const s = scenario(idleExe);
  const st = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  t('T01 stage生成32hex transactionId入journal',
    st.ok && /^[0-9a-f]{32}$/.test(st.journal.transactionId) &&
    JSON.parse(fs.readFileSync(D.journalFile(s.root), 'utf8'))
      .transactionId === st.journal.transactionId);
  t('T02 readJournal接受合法ID',
    D.readJournal(s.root, s.target).ok === true);
  const jf = D.journalFile(s.root);
  const orig = JSON.parse(fs.readFileSync(jf, 'utf8'));
  let allRejected = true;
  for (const bad of [undefined, '', 'abc', 'A'.repeat(32),
      'g'.repeat(32), 12345, null, orig.transactionId + '00']) {
    const j = Object.assign({}, orig);
    if (bad === undefined) delete j.transactionId;
    else j.transactionId = bad;
    fs.writeFileSync(jf, JSON.stringify(j));
    if (D.readJournal(s.root, s.target).ok) allRejected = false;
  }
  t('T03 readJournal拒绝缺失/空/坏格式transactionId', allRejected);
  const j2 = Object.assign({}, orig, { stableVersion: '' });
  fs.writeFileSync(jf, JSON.stringify(j2));
  t('T04 readJournal拒绝空stableVersion',
    D.readJournal(s.root, s.target).ok === false);
  fs.writeFileSync(jf, JSON.stringify(orig));
  /* 新事务(清 journal 后再 stage)ID 必须不同 */
  D.clearJournal(s.root);
  fs.rmSync(orig.stagingDir, { recursive: true, force: true });
  const st2 = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  t('T05 新事务transactionId不同',
    st2.ok && st2.journal.transactionId !== orig.transactionId);
  t('T06 stage无stableVersion拒绝',
    D.stageDeferredRollback(s.root, s.backup, s.target, s.files).error ===
      'invalid_stable_version');
  cleanup(s);
}

/* 2 stage 清旧标记 / 清除失败 fail-closed */
{
  const s = scenario(idleExe);
  const digest = M.manifestDigest(s.files);
  fs.writeFileSync(D.verifiedMarkerFile(s.root), JSON.stringify({
    transactionId: '0'.repeat(32), version: '1.0.88', digest }));
  const st = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  t('T07 stage清除同version同digest旧标记',
    st.ok && !fs.existsSync(D.verifiedMarkerFile(s.root)) &&
    st.journal.transactionId !== '0'.repeat(32));
  cleanup(s);
}
{
  const s = scenario(idleExe);
  const markerDir = D.verifiedMarkerFile(s.root);
  fs.mkdirSync(path.join(markerDir, 'sub'), { recursive: true });
  fs.writeFileSync(path.join(markerDir, 'sub', 'x'), 'x');
  const st = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  t('T08 清除失败fail-closed不stage',
    !st.ok && st.error === 'stale_verified_marker_clear_failed' &&
    !fs.existsSync(D.journalFile(s.root)) &&
    (WIN
      ? fs.readFileSync(path.join(s.target, 'resources/app/main.js'), 'utf8') ===
        '//main\\nFAILED'
      : fs.readFileSync(path.join(s.target, 'Dianshichengjin.exe'), 'utf8') ===
        'FAILED'));
  const digest = M.manifestDigest(s.files);
  const staging = s.target + '.rb-staging-' + digest.slice(0, 8);
  t('T09 清除失败不建staging目录', !fs.existsSync(staging));
  cleanup(s);
}

/* 3 helper poll 三项全一致(负测真跑) */
function helperCase(exeBody, plantMarker) {
  const s = scenario(exeBody);
  const st = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  if (!st.ok) return { status: -1, log: 'stage ' + st.error, s };
  s.journal = st.journal;
  if (plantMarker) plantMarker(s);
  const h = runHelper(s, 900);
  let journalPhase = '';
  try { journalPhase = JSON.parse(
    fs.readFileSync(D.journalFile(s.root), 'utf8')).phase; } catch (e) {}
  const out = Object.assign(h, { s, journalPhase });
  cleanup(s);
  return out;
}
{
  /* stage 后塞入 stale 标记: 同 version 同 digest 异 ID,
     稳定版不写新标记 -> helper 必须超时非零, 不报成功 */
  const h = helperCase(idleExe, s => {
    fs.writeFileSync(D.verifiedMarkerFile(s.root), JSON.stringify({
      transactionId: 'f'.repeat(32), version: '1.0.88',
      digest: s.journal.digest }));
  });
  th('T10 stale标记异transactionId helper拒绝超时', h,
    h.status === 5 && !h.log.includes('relaunch-verified') &&
    h.log.includes('relaunch-verify-timeout') &&
    h.journalPhase === 'DONE');
}
{
  const h = helperCase(goodExe);
  th('T11 本事务标记三项一致 helper成功', h,
    h.status === 0 && h.log.includes('relaunch-verified') &&
    h.log.includes('transactionId=' + h.s.journal.transactionId));
}
{
  /* 旧格式标记(无 transactionId) */
  const exe = writeMarkerExe(
    '{\\"version\\":\\"1.0.88\\",\\"digest\\":\\"$DSCJ_DIGEST\\"}');
  const h = helperCase(exe);
  th('T12 无transactionId旧格式标记拒绝', h,
    h.status === 5 && !h.log.includes('relaunch-verified'));
}
{
  /* 空 transactionId(无 journal 时 main 写空) */
  const exe = writeMarkerExe(
    '{\\"transactionId\\":\\"\\",\\"version\\":\\"1.0.88\\",' +
    '\\"digest\\":\\"$DSCJ_DIGEST\\"}');
  const h = helperCase(exe);
  th('T13 空transactionId标记拒绝', h,
    h.status === 5 && !h.log.includes('relaunch-verified'));
}
{
  /* 标记篡改: ID 改一位 / version 改 / digest 改 */
  const tamperTx = writeMarkerExe(
    '{\\"transactionId\\":\\"00000000000000000000000000000000\\",' +
    '\\"version\\":\\"1.0.88\\",\\"digest\\":\\"$DSCJ_DIGEST\\"}');
  const h1 = helperCase(tamperTx);
  const tamperVer = writeMarkerExe(
    '{\\"transactionId\\":\\"$DSCJ_TX\\",\\"version\\":\\"1.0.87\\",' +
    '\\"digest\\":\\"$DSCJ_DIGEST\\"}');
  const h2 = helperCase(tamperVer);
  const tamperDigest = writeMarkerExe(
    '{\\"transactionId\\":\\"$DSCJ_TX\\",\\"version\\":\\"1.0.88\\",' +
    '\\"digest\\":\\"' + '0'.repeat(64) + '\\"}');
  const h3 = helperCase(tamperDigest);
  th('T14 标记篡改ID/version/digest均拒绝', h1,
    [h1, h2, h3].every(h => h.status === 5 &&
      !h.log.includes('relaunch-verified')));
}

/* 4 STAGED resume 同事务 + helper 重启同事务 */
{
  const s = scenario(goodExe);
  const st = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  const busy = () => { const e = new Error('busy'); e.code = 'EPERM'; throw e; };
  const c = D.commitDeferredRollback(s.root,
    { expectedTargetDir: s.target, renameSync: busy });
  const rec = D.recoverDeferredRollback(s.root, { expectedTargetDir: s.target });
  /* 续跑前塞 stale 标记, main 续跑 re-stage 必须清掉且同 ID */
  fs.writeFileSync(D.verifiedMarkerFile(s.root), JSON.stringify({
    transactionId: 'e'.repeat(32), version: '1.0.88',
    digest: st.journal.digest }));
  const st2 = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  t('T15 STAGED resume同transactionId且清stale标记',
    !c.ok && rec.ok && rec.action === 'staged' && st2.ok &&
    st2.journal.transactionId === st.journal.transactionId &&
    !fs.existsSync(D.verifiedMarkerFile(s.root)));
  s.journal = st2.journal;
  const h = runHelper(s, 8000);
  th('T16 STAGED resume helper同事务完成', h,
    h.status === 0 && h.log.includes('relaunch-verified'));
  cleanup(s);
}
{
  /* helper 首跑超时(稳定版未写标记), main 后写本事务标记,
     helper 重启同 journal 必须能完成 */
  const s = scenario(idleExe);
  const st = D.stageDeferredRollback(s.root, s.backup, s.target, s.files, '1.0.88');
  s.journal = st.journal;
  const h1 = runHelper(s, 900);
  fs.writeFileSync(D.verifiedMarkerFile(s.root), JSON.stringify({
    transactionId: st.journal.transactionId, version: '1.0.88',
    digest: st.journal.digest }));
  const h2 = runHelper(s, 8000);
  th('T17 helper重启同事务标记可完成', h2,
    h1.status === 5 && h2.status === 0 &&
    h2.log.includes('relaunch-verified'));
  cleanup(s);
}

/* 5 main/helper 接线静态 */
{
  const main = fs.readFileSync(path.join(APP, 'main.js'), 'utf8');
  const helper = fs.readFileSync(path.join(APP, 'rollback-helper.js'), 'utf8');
  /* fix11 适配: 标记经 finalizeVerifiedRollback 写入+回读
     后才清 journal, main 不再内联 JSON.stringify 写标记。 */
  t('T18 main标记带journal transactionId无journal写空',
    main.includes('jr.journal.transactionId') &&
    main.includes("let transactionId = '';") &&
    main.includes('finalizeVerifiedRollback(root, rbInstallDir(),') &&
    main.includes('{ transactionId, version: r.previous, digest,'));
  t('T19 helper poll三项全一致+清stale',
    helper.includes('m.transactionId === r.journal.transactionId') &&
    helper.includes('m.version === r.journal.stableVersion') &&
    helper.includes('m.digest === r.journal.digest') &&
    helper.includes('stale-verified-marker-cleared'));
}

console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
