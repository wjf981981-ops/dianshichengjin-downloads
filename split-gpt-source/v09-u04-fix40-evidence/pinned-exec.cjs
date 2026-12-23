'use strict';
/* U04 fix40: unified validated absolute-path resolution for
   python/node (GPT fix39 blockers 1-3). No bare names, no
   inherited PATH, no string sort of toolcache versions:
   version dirs are parsed numerically, Python is restricted
   to 3.12.x, and every candidate is executed and verified
   BEFORE use -- Python must report 3.12.x and
   unicodedata.unidata_version === '15.0.0', node must report
   a parseable vX.Y.Z. Realpath must not land under
   cwd/evidence/home/tmp; executable bit required.
   Not found / version mismatch => null => callers fail closed. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');

function versionDirs(base, only312) {
  let names = [];
  try { names = fs.readdirSync(base); } catch (e) { return []; }
  return names
    .filter((n) => /^\d+\.\d+\.\d+$/.test(n))
    .filter((n) => !only312 || n.startsWith('3.12.'))
    .sort((a, b) => {
      const x = a.split('.').map(Number), y = b.split('.').map(Number);
      return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
    });
}
function forbiddenRoots() {
  return [process.cwd(), __dirname, os.homedir(), os.tmpdir()]
    .map((r) => { try { return fs.realpathSync(r); } catch (e) {
      return path.resolve(r); } });
}
function acceptable(cand) {
  try {
    const real = fs.realpathSync(cand);
    if (!fs.statSync(real).isFile()) return null;
    if (process.platform !== 'win32')
      fs.accessSync(real, fs.constants.X_OK);
    if (forbiddenRoots().some((r) => real === r ||
        real.startsWith(r + path.sep))) return null;
    return real;
  } catch (e) { return null; }
}
const PY_PROBE = 'import sys,unicodedata;' +
  'sys.stdout.write("%d.%d.%d %s" % (sys.version_info[0],' +
  'sys.version_info[1],sys.version_info[2],' +
  'unicodedata.unidata_version))';
function verifyPython(real) {
  const r = spawnSync(real, ['-c', PY_PROBE],
    { encoding: 'utf8', timeout: 15000,
      env: { PYTHONDONTWRITEBYTECODE: '1' } });
  if (r.error || r.status !== 0) return null;
  const m = String(r.stdout || '').trim()
    .match(/^(3\.12\.\d+) (15\.0\.0)$/);
  return m ? { path: real, version: m[1], unicodedata: m[2] } : null;
}
function verifyNode(real) {
  const r = spawnSync(real, ['--version'],
    { encoding: 'utf8', timeout: 15000, env: {} });
  if (r.error || r.status !== 0) return null;
  const m = String(r.stdout || '').trim().match(/^(v\d+\.\d+\.\d+)$/);
  return m ? { path: real, version: m[1] } : null;
}
function pythonCandidates() {
  const cands = [];
  if (process.platform === 'win32') {
    const base = 'C:\\hostedtoolcache\\windows\\Python';
    for (const v of versionDirs(base, true))
      cands.push(path.join(base, v, 'x64', 'python.exe'));
    cands.push('C:\\Program Files\\Python312\\python.exe');
  } else {
    const base = '/opt/hostedtoolcache/Python';
    for (const v of versionDirs(base, true))
      cands.push(base + '/' + v + '/x64/bin/python3');
    cands.push('/usr/local/bin/python3.12', '/usr/bin/python3.12',
      '/usr/local/bin/python3', '/usr/bin/python3', '/bin/python3');
  }
  return cands;
}
function nodeCandidates() {
  const cands = [process.execPath];
  if (process.platform === 'win32') {
    const base = 'C:\\hostedtoolcache\\windows\\node';
    for (const v of versionDirs(base, false))
      cands.push(path.join(base, v, 'x64', 'node.exe'));
    cands.push('C:\\Program Files\\nodejs\\node.exe');
  } else {
    const base = '/opt/hostedtoolcache/node';
    for (const v of versionDirs(base, false))
      cands.push(base + '/' + v + '/x64/bin/node');
    cands.push('/usr/local/bin/node', '/usr/bin/node', '/bin/node');
  }
  return cands;
}
let pyCache, nodeCache;
function pinnedPythonInfo() {
  if (pyCache !== undefined) return pyCache;
  pyCache = null;
  for (const c of pythonCandidates()) {
    const real = acceptable(c);
    if (!real) continue;
    const info = verifyPython(real);
    if (info) { pyCache = info; break; }
  }
  return pyCache;
}
function pinnedNodeInfo() {
  if (nodeCache !== undefined) return nodeCache;
  nodeCache = null;
  for (const c of nodeCandidates()) {
    const real = acceptable(c);
    if (!real) continue;
    const info = verifyNode(real);
    if (info) { nodeCache = info; break; }
  }
  return nodeCache;
}
function pinnedPython() {
  const i = pinnedPythonInfo(); return i ? i.path : null;
}
function pinnedNode() {
  const i = pinnedNodeInfo(); return i ? i.path : null;
}
/* Fixed child PATH: highest numeric version dir only per tool,
   Python restricted to 3.12.x; inherited PATH dropped. */
function fixedPath() {
  if (process.platform === 'win32') {
    const parts = ['C:\\Windows\\System32', 'C:\\Windows',
      'C:\\Program Files\\nodejs', 'C:\\Program Files\\Git\\cmd',
      'C:\\Program Files\\Git\\usr\\bin'];
    const nb = 'C:\\hostedtoolcache\\windows\\node';
    const nv = versionDirs(nb, false)[0];
    if (nv) parts.push(path.join(nb, nv, 'x64'));
    const pb = 'C:\\hostedtoolcache\\windows\\Python';
    const pv = versionDirs(pb, true)[0];
    if (pv) parts.push(path.join(pb, pv, 'x64'));
    return parts.join(';');
  }
  const parts = [];
  const nv = versionDirs('/opt/hostedtoolcache/node', false)[0];
  if (nv) parts.push('/opt/hostedtoolcache/node/' + nv + '/x64/bin');
  const pv = versionDirs('/opt/hostedtoolcache/Python', true)[0];
  if (pv) parts.push('/opt/hostedtoolcache/Python/' + pv + '/x64/bin');
  parts.push('/usr/local/bin', '/usr/bin', '/bin');
  return parts.join(':');
}
module.exports = { versionDirs, verifyPython, verifyNode,
  pinnedPython, pinnedPythonInfo, pinnedNode, pinnedNodeInfo,
  fixedPath };
if (require.main === module) {
  const py = pinnedPythonInfo(), nd = pinnedNodeInfo();
  console.log('python ' + (py ? py.path + ' ' + py.version +
    ' unicodedata=' + py.unicodedata : 'NOT-FOUND'));
  console.log('node ' + (nd ? nd.path + ' ' + nd.version : 'NOT-FOUND'));
  process.exit(py && nd ? 0 : 1);
}
