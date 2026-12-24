'use strict';
/* U04 fix45: candidate output captured as BYTES and decoded
   strict UTF-8 (TextDecoder fatal) -- never locale/codepage
   dependent, never lossy replacement; invalid UTF-8 =>
   null (fail closed), identical rule in pinned_exec.py.
   fix44: .cmd/.bat candidates execute via cmd.exe /c
   (direct spawn of batch files fails on Windows, which
   would fake a version rejection). fix41: unified validated absolute-path resolution for
   python/node. GPT fix40 blockers A+C unified policy, same
   algorithm as pinned_exec.py:
   - Toolcache present (any numeric version dirs): ONLY the
     highest version dir matching the pinned prefix counts
     (Python 3.12.x, Node 22.x); numeric sort, never string.
     No matching prefix => fail closed, NO fallback to other
     majors, lower versions, or system paths.
   - Toolcache absent (local dev only): ONLY the first
     existing fixed system candidate counts.
   - The single selected candidate must pass realpath
     forbidden-zone + executable-bit checks and executed
     version verification (Python 3.12.x + unicodedata
     15.0.0; toolcache Node v22.x; system Node parseable
     vX.Y.Z, recorded in toolchain evidence). Any failure
     => null => callers fail closed; a lower version is
     NEVER tried. No bare names, no inherited PATH. */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawnSync } = require('child_process');

const PY_PREFIX = '3.12.', NODE_PREFIX = '22.';
function versionDirs(base, prefix) {
  let names = [];
  try { names = fs.readdirSync(base); } catch (e) { return []; }
  return names
    .filter((n) => /^[0-9]+\.[0-9]+\.[0-9]+$/.test(n))
    .filter((n) => !prefix || n.startsWith(prefix))
    .sort((a, b) => {
      const x = a.split('.').map(Number), y = b.split('.').map(Number);
      return y[0] - x[0] || y[1] - x[1] || y[2] - x[2];
    });
}
/* Single-candidate selection (fix41): returns
   {candidate, source:'toolcache'|'system'} or null.
   Toolcache with version dirs but none matching prefix
   => null (fail closed, no system fallback). */
function pickCandidate(base, prefix, relExe, systemCandidates) {
  const all = versionDirs(base, null);
  if (all.length > 0) {
    const matching = versionDirs(base, prefix);
    if (matching.length === 0) return null;
    return { candidate: path.join(base, matching[0], relExe),
             source: 'toolcache', versionDir: matching[0] };
  }
  for (const c of systemCandidates)
    if (fs.existsSync(c)) return { candidate: c, source: 'system' };
  return null;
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
/* fix44: batch files cannot be spawned directly on
   Windows (CreateProcess EINVAL); route .cmd/.bat through
   the fixed system cmd.exe /c so verify truly executes
   the candidate and rejection means bad version output,
   never launch failure. Args are fixed probe strings. */
function runCandidate(real, args, env) {
  const batch = process.platform === 'win32' &&
    /\.(cmd|bat)$/i.test(real);
  const cmd = batch ? 'C:\\Windows\\System32\\cmd.exe' : real;
  const argv = batch ? ['/c', real].concat(args) : args;
  const e = batch ? Object.assign({ SystemRoot: 'C:\\Windows' }, env) : env;
  /* fix45: bytes out, no encoding option => stdout/stderr
     are Buffers; decoding is explicit strict UTF-8 below,
     so Windows console codepage/locale cannot garble or
     silently replace candidate output. */
  return spawnSync(cmd, argv, { timeout: 15000, env: e });
}
/* fix45: strict UTF-8 decode of candidate output bytes.
   Returns string, or null on any invalid sequence (never
   U+FFFD replacement). Same rule as pinned_exec.py
   _decode_utf8_strict (bytes.decode('utf-8') strict). */
function decodeUtf8Strict(buf) {
  try {
    return new TextDecoder('utf-8', { fatal: true })
      .decode(buf || Buffer.alloc(0));
  } catch (e) { return null; }
}
function verifyPython(real) {
  const r = runCandidate(real, ['-c', PY_PROBE],
    { PYTHONDONTWRITEBYTECODE: '1' });
  if (r.error || r.status !== 0) return null;
  const out = decodeUtf8Strict(r.stdout);
  if (out === null) return null;
  const m = out.trim()
    .match(/^(3\.12\.[0-9]+) (15\.0\.0)$/);
  return m ? { path: real, version: m[1], unicodedata: m[2] } : null;
}
function verifyNode(real, require22) {
  const r = runCandidate(real, ['--version'], {});
  if (r.error || r.status !== 0) return null;
  const out = decodeUtf8Strict(r.stdout);
  if (out === null) return null;
  const m = out.trim().match(/^(v[0-9]+\.[0-9]+\.[0-9]+)$/);
  if (!m) return null;
  if (require22 && !/^v22\.[0-9]+\.[0-9]+$/.test(m[1])) return null;
  return { path: real, version: m[1] };
}
function toolSpec(kind) {
  const win = process.platform === 'win32';
  if (kind === 'python') return {
    base: win ? 'C:\\hostedtoolcache\\windows\\Python'
              : '/opt/hostedtoolcache/Python',
    prefix: PY_PREFIX,
    relExe: win ? path.join('x64', 'python.exe')
                : path.join('x64', 'bin', 'python3'),
    system: win ? ['C:\\Program Files\\Python312\\python.exe']
      : ['/usr/local/bin/python3.12', '/usr/bin/python3.12',
         '/usr/local/bin/python3', '/usr/bin/python3', '/bin/python3'],
  };
  return {
    base: win ? 'C:\\hostedtoolcache\\windows\\node'
              : '/opt/hostedtoolcache/node',
    prefix: NODE_PREFIX,
    relExe: win ? path.join('x64', 'node.exe')
                : path.join('x64', 'bin', 'node'),
    system: win ? ['C:\\Program Files\\nodejs\\node.exe']
      : ['/usr/local/bin/node', '/usr/bin/node', '/bin/node'],
  };
}
/* Resolve ONE candidate and verify it; failure => null,
   never a lower-version retry (fix41, same as pinned_exec.py). */
function resolveInfo(kind) {
  const spec = toolSpec(kind);
  const picked = pickCandidate(spec.base, spec.prefix,
    spec.relExe, spec.system);
  if (!picked) return null;
  const real = acceptable(picked.candidate);
  if (!real) return null;
  const info = kind === 'python' ? verifyPython(real)
    : verifyNode(real, picked.source === 'toolcache');
  if (!info) return null;
  info.source = picked.source;
  return info;
}
let pyCache, nodeCache;
function pinnedPythonInfo() {
  if (pyCache !== undefined) return pyCache;
  pyCache = resolveInfo('python');
  return pyCache;
}
function pinnedNodeInfo() {
  if (nodeCache !== undefined) return nodeCache;
  nodeCache = resolveInfo('node');
  return nodeCache;
}
function pinnedPython() {
  const i = pinnedPythonInfo(); return i ? i.path : null;
}
function pinnedNode() {
  const i = pinnedNodeInfo(); return i ? i.path : null;
}
/* Fixed child PATH: highest numeric matching version dir
   only per tool (Python 3.12.x, Node 22.x); inherited
   PATH dropped. No matching dir => toolcache dir omitted,
   never a lower/other-major dir. */
function fixedPath() {
  if (process.platform === 'win32') {
    const parts = ['C:\\Windows\\System32', 'C:\\Windows',
      'C:\\Program Files\\nodejs', 'C:\\Program Files\\Git\\cmd',
      'C:\\Program Files\\Git\\usr\\bin'];
    const nb = 'C:\\hostedtoolcache\\windows\\node';
    const nv = versionDirs(nb, NODE_PREFIX)[0];
    if (nv) parts.push(path.join(nb, nv, 'x64'));
    const pb = 'C:\\hostedtoolcache\\windows\\Python';
    const pv = versionDirs(pb, PY_PREFIX)[0];
    if (pv) parts.push(path.join(pb, pv, 'x64'));
    return parts.join(';');
  }
  const parts = [];
  const nv = versionDirs('/opt/hostedtoolcache/node', NODE_PREFIX)[0];
  if (nv) parts.push('/opt/hostedtoolcache/node/' + nv + '/x64/bin');
  const pv = versionDirs('/opt/hostedtoolcache/Python', PY_PREFIX)[0];
  if (pv) parts.push('/opt/hostedtoolcache/Python/' + pv + '/x64/bin');
  parts.push('/usr/local/bin', '/usr/bin', '/bin');
  return parts.join(':');
}
module.exports = { versionDirs, pickCandidate, runCandidate, decodeUtf8Strict, verifyPython,
  verifyNode, pinnedPython, pinnedPythonInfo, pinnedNode,
  pinnedNodeInfo, fixedPath, PY_PREFIX, NODE_PREFIX };
if (require.main === module) {
  const py = pinnedPythonInfo(), nd = pinnedNodeInfo();
  console.log('python ' + (py ? py.path + ' ' + py.version +
    ' unicodedata=' + py.unicodedata : 'NOT-FOUND'));
  console.log('node ' + (nd ? nd.path + ' ' + nd.version : 'NOT-FOUND'));
  process.exit(py && nd ? 0 : 1);
}
