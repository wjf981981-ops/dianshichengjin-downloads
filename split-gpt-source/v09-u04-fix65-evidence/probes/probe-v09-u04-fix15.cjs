'use strict';
/* U04 fix19 探针: workflow 输入处理加固(GPT fix14 复审)。
   run shell 内零表达式插值, inputs.sha 只经 env 传递并严格
   校验; 恶意输入真跑校验片段负测(不执行注入)。
   Linux headless, 非 Windows 真机, 不冒充独立 PASS。 */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');
const HERE = __dirname;
const ROOT = fs.existsSync(path.join(HERE, 'workflow-u04-fix65.yml'))
  ? HERE : path.join(HERE, '..');
const EVID = process.env.DSCJ_EVIDENCE || ROOT;
let pass = 0, fail = 0;
function t(name, cond) { cond ? pass++ : fail++; console.log((cond ? 'PASS ' : 'FAIL ') + name); }
function read(name) {
  for (const d of [EVID, HERE, path.join(HERE, '..')])
    if (d && fs.existsSync(path.join(d, name)))
      return fs.readFileSync(path.join(d, name), 'utf8');
  return '';
}
const wf = read('workflow-u04-fix65.yml');
/* 提取全部 run: | 块(按缩进), 块内不得有表达式插值 */
function runBlocks(yaml) {
  const lines = yaml.split('\n'), blocks = [];
  for (let i = 0; i < lines.length; i++) {
    const m = lines[i].match(/^(\s*)run:\s*\|\s*$/);
    if (!m) continue;
    const indent = m[1].length, body = [];
    for (let j = i + 1; j < lines.length; j++) {
      const l = lines[j];
      if (l.trim() === '') { body.push(l); continue; }
      if (l.match(/^\s*/)[0].length <= indent) break;
      body.push(l);
    }
    blocks.push(body.join('\n'));
  }
  return blocks;
}
const blocks = runBlocks(wf);
t('X01 workflow 存在且 run 块齐全', wf.length > 0 && blocks.length === 9); /* fix52 adaptation: validate actual wrapper log 步新增, run 块 8->9 */
t('X02 run shell 内零表达式插值',
  blocks.every(b => !b.includes('${{')));
t('X03 inputs.sha 只出现在 env/with 非 shell 处',
  (wf.match(/inputs\.sha/g) || []).length === 2 &&
  (wf.match(/FIXED_SHA:\s*\$\{\{\s*inputs\.sha\s*\}\}/g) || []).length === 1 &&
  /ref:\s*\$\{\{\s*inputs\.sha\s*\}\}/.test(wf));
t('X04 resolve 步先严格校验再用',
  (wf.match(/\[\[ ! "\$FIXED_SHA" =~ \^\[0-9a-f\]\{40\}\$ \]\]/g) || []).length === 1);
t('X05 shell 内变量全引号使用',
  blocks.every(b => !/\$FIXED_SHA(?![A-Za-z0-9_"])/.test(b.replace(/"\$FIXED_SHA"/g, ''))) &&
  blocks.every(b => !/\$MATRIX_OS(?![A-Za-z0-9_"])/.test(b.replace(/"\$MATRIX_OS"/g, ''))));
t('X06 最小权限与不留凭据',
  /permissions:\s*\n\s+contents: read/.test(wf) &&
  /persist-credentials: false/.test(wf));
t('X07 双runner/固定版本/artifact 不回退',
  /ubuntu-24\.04/.test(wf) && /windows-2022/.test(wf) &&
  /node-version: '22'/.test(wf) && /python-version: '3\.12'/.test(wf) &&
  /upload-artifact@v4/.test(wf) && /if-no-files-found: error/.test(wf) &&
  /v09-u04-fix65-evidence/.test(wf));
/* 真跑校验片段: env 传值, 恶意输入只被拒绝不被执行 */
const validate = 'if [[ ! "$FIXED_SHA" =~ ^[0-9a-f]{40}$ ]]; then ' +
  'echo "bad sha input"; exit 1; fi; echo ok';
const BASH = (() => {
  if (process.platform !== 'win32') return 'bash';
  const bases = [process.env.ProgramFiles, process.env['ProgramFiles(x86)'],
    'C:\\Program Files', 'C:\\Program Files (x86)'];
  /* fix65: 经 PATH 中 git.exe 定位 Git 安装根(runner 实测
     ProgramFiles 环境未指向 Git 时仍可发现真 bash) */
  for (const d of (process.env.PATH || '').split(';')) {
    if (!d) continue;
    for (const rel of ['git.exe', '..\\git.exe'])
      if (fs.existsSync(path.join(d, rel)))
        bases.push(path.resolve(d, '..'), path.resolve(d, '..', '..'));
  }
  for (const base of bases) {
    if (!base) continue;
    for (const rel of ['Git\\bin\\bash.exe', 'Git\\usr\\bin\\bash.exe',
                       'bin\\bash.exe', 'usr\\bin\\bash.exe']) {
      const cand = path.join(base, rel);
      if (fs.existsSync(cand)) return cand;
    }
  }
  return null; /* 无 Git bash 如实 SKIP, 不拿 WSL stub 冒充 */
})();
function runValidate(value) {
  if (!BASH) return -1;
  const r = spawnSync(BASH, ['-c', validate],
    { encoding: 'utf8', timeout: 30000,
      env: Object.assign({}, process.env, { FIXED_SHA: value }) });
  return r.status;
}
const marker = path.join(os.tmpdir(), 'u04f15-pwn-' + process.pid).replace(/\\/g, '/');
try { fs.rmSync(marker, { force: true }); } catch (e) {}
tb('X08 合法40位小写hex放行',
  runValidate('402c1e9ea84408fe7f11736d6e8aae2959b9a07e') === 0);
tb('X09 命令替换注入拒绝且未执行',
  runValidate('$(touch ' + marker + ')') === 1 && !fs.existsSync(marker));
tb('X10 反引号/分号/引号注入拒绝',
  runValidate('`touch ' + marker + '`') === 1 &&
  runValidate('a'.repeat(40) + ';touch ' + marker) === 1 &&
  runValidate('";touch ' + marker + ';echo "') === 1 &&
  !fs.existsSync(marker));
tb('X11 大写/长度不对/空/换行拒绝',
  runValidate('A'.repeat(40)) === 1 &&
  runValidate('a'.repeat(39)) === 1 &&
  runValidate('a'.repeat(41)) === 1 &&
  runValidate('') === 1 &&
  runValidate('a'.repeat(40) + '\n' + 'b'.repeat(40)) === 1);
function tb(name, cond) {
  if (!BASH) { console.log('SKIP ' + name + ' (win32 无 Git bash)'); return; }
  t(name, cond);
}
const inst = read('INSTALL-ACTIONS.md');
t('X12 安装说明指向fix24审计分支与env输入',
  /v09-u04-fix65\.yml/.test(inst) && /audit\//.test(inst) &&
  /不修改 main/.test(inst) && /env/.test(inst));
console.log('TOTAL ' + pass + '/' + (pass + fail));
process.exit(fail ? 1 : 0);
