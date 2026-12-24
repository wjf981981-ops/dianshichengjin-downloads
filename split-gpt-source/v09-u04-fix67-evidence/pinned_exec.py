"""fix45: candidate output captured as BYTES and decoded
strict UTF-8 -- never locale/codepage dependent (no
text mode); invalid UTF-8 => False (fail closed),
identical rule in pinned-exec.cjs. fix44: .cmd/.bat
candidates execute via cmd.exe /c
(direct subprocess of batch files fails on Windows, which
would fake a version rejection). fix41: PATH-independent pinned executable resolution.

Unified highest-version-only policy, same algorithm as
pinned-exec.cjs (GPT fix40 blockers A+C):
- Toolcache present (any numeric version dirs): ONLY the
  highest version dir matching the pinned prefix counts
  (Python 3.12.x, Node 22.x), numeric sort, never string.
  No matching prefix => fail closed; NO fallback to other
  majors, lower versions, or system paths.
- Toolcache absent (local dev only): ONLY the first
  existing fixed system candidate counts.
- The single selected candidate must be an absolute regular
  executable file outside cwd/evidence/home/tmp and pass
  executed version verification (Python 3.12.x +
  unicodedata 15.0.0; toolcache Node v22.x; system Node
  parseable vX.Y.Z). Any failure => None => callers fail
  closed; a lower version is NEVER tried.
PATH and environment are never consulted.
"""
import os
import pathlib
import re
import subprocess
import sys
import tempfile

_VER_RE = re.compile(r'^([0-9]+)\.([0-9]+)\.([0-9]+)$')
PY_PREFIX = '3.12.'
NODE_PREFIX = '22.'


def _version_dirs(base, prefix=None):
    """Numeric-desc version dir names under base, optionally
    restricted to a pinned prefix ('3.12.' / '22.')."""
    try:
        names = os.listdir(base)
    except OSError:
        return []
    out = []
    for n in names:
        m = _VER_RE.match(n)
        if not m:
            continue
        if prefix and not n.startswith(prefix):
            continue
        out.append((tuple(int(x) for x in m.groups()), n))
    out.sort(reverse=True)
    return [n for _, n in out]


def _pick_candidate(base, prefix, rel_exe, system_candidates):
    """Single-candidate selection (fix41). Returns
    (candidate_path, source) or None. Toolcache with version
    dirs but none matching prefix => None (fail closed, no
    system fallback)."""
    if _version_dirs(base):
        matching = _version_dirs(base, prefix)
        if not matching:
            return None
        return (os.path.join(base, matching[0], rel_exe),
                'toolcache')
    for c in system_candidates:
        if os.path.exists(c):
            return (c, 'system')
    return None


def _run_candidate(real, args, env):
    """fix44: batch files cannot be launched directly on
    Windows; route .cmd/.bat through fixed system cmd.exe
    /c so verify truly executes the candidate and rejection
    means bad version output, never launch failure."""
    batch = (sys.platform == 'win32'
             and real.lower().endswith(('.cmd', '.bat')))
    if batch:
        cmd = [r'C:\Windows\System32\cmd.exe', '/c', real] + args
        env = dict(env, SystemRoot=r'C:\Windows')
    else:
        cmd = [real] + args
    # fix45: bytes out (no text mode): stdout/stderr stay
    # bytes; decoding is explicit strict UTF-8 in _verify,
    # so Windows locale/codepage cannot garble output.
    return subprocess.run(cmd, capture_output=True,
                          timeout=15, env=env)


def _decode_utf8_strict(raw):
    """fix45: strict UTF-8 decode of candidate output
    bytes; None on any invalid sequence (never locale
    decoding, never replacement). Same rule as
    pinned-exec.cjs decodeUtf8Strict."""
    try:
        return (raw or b'').decode('utf-8')
    except UnicodeDecodeError:
        return None


def _verify(name, real, source):
    """Execute the single candidate and verify its version."""
    try:
        if name in ('python', 'python3'):
            r = _run_candidate(
                real, ['-c',
                 'import sys,unicodedata;'
                 'sys.stdout.write("%d.%d.%d %s" % '
                 '(sys.version_info[0],sys.version_info[1],'
                 'sys.version_info[2],unicodedata.unidata_version))'],
                {'PYTHONDONTWRITEBYTECODE': '1'})
            out = _decode_utf8_strict(r.stdout)
            return (r.returncode == 0 and out is not None
                    and bool(re.match(
                        r'^3\.12\.[0-9]+ 15\.0\.0$',
                        out.strip())))
        if name == 'node':
            r = _run_candidate(real, ['--version'], {})
            if r.returncode != 0:
                return False
            out = _decode_utf8_strict(r.stdout)
            if out is None:
                return False
            v = out.strip()
            if source == 'toolcache':
                return bool(re.match(r'^v22\.[0-9]+\.[0-9]+$', v))
            return bool(re.match(r'^v[0-9]+\.[0-9]+\.[0-9]+$', v))
    except (OSError, subprocess.SubprocessError):
        return False
    return True


def _forbidden_roots():
    roots = []
    for p in (pathlib.Path.cwd(), pathlib.Path(__file__).resolve().parent,
              pathlib.Path.home(), pathlib.Path(tempfile.gettempdir())):
        try:
            roots.append(p.resolve())
        except OSError:
            pass
    return roots


def _tool_spec(name):
    """(toolcache_base, prefix, rel_exe, system_candidates)
    for python/node; None for other tools."""
    win = sys.platform == 'win32'
    if name in ('python', 'python3'):
        if win:
            return (r'C:\hostedtoolcache\windows\Python', PY_PREFIX,
                    r'x64\python.exe',
                    [r'C:\Program Files\Python312\python.exe'])
        return ('/opt/hostedtoolcache/Python', PY_PREFIX,
                'x64/bin/python3',
                ['/usr/local/bin/python3.12', '/usr/bin/python3.12',
                 '/usr/local/bin/python3', '/usr/bin/python3',
                 '/bin/python3'])
    if name == 'node':
        if win:
            return (r'C:\hostedtoolcache\windows\node', NODE_PREFIX,
                    r'x64\node.exe',
                    [r'C:\Program Files\nodejs\node.exe'])
        return ('/opt/hostedtoolcache/node', NODE_PREFIX,
                'x64/bin/node',
                ['/usr/local/bin/node', '/usr/bin/node', '/bin/node'])
    return None


def pinned_executable(name):
    """Absolute path of `name` under the unified
    highest-version-only policy, or None (fail closed)."""
    if not name or '/' in name or '\\' in name or name in ('.', '..'):
        return None
    exe = name + ('.exe' if sys.platform == 'win32' else '')
    spec = _tool_spec(name)
    if spec is not None:
        picked = _pick_candidate(*spec)
        if picked is None:
            return None
        cand, source = picked
    else:
        # Other fixed tools (e.g. sha256sum): first existing
        # fixed system candidate only, no retry loop.
        if sys.platform == 'win32':
            dirs = [r'C:\Program Files\Git\usr\bin',
                    r'C:\Windows\System32']
        else:
            dirs = ['/usr/local/bin', '/usr/bin', '/bin',
                    '/usr/local/sbin', '/usr/sbin', '/sbin']
        cand = None
        for d in dirs:
            if os.path.exists(os.path.join(d, exe)):
                cand = os.path.join(d, exe)
                break
        if cand is None:
            return None
        source = 'system'
    # Verify the ONE selected candidate; failure => None,
    # never a lower-version/system retry (fix41).
    try:
        p = pathlib.Path(cand)
        if p.is_symlink():
            p = p.resolve()
        if not p.is_file() or not os.access(p, os.X_OK):
            return None
        real = p.resolve()
    except OSError:
        return None
    if any(real == r or r in real.parents
           for r in _forbidden_roots()):
        return None
    if not _verify(name, str(real), source):
        return None
    return str(real)


def clean_path():
    """Fixed PATH for child processes; inherited PATH dropped.
    Highest numeric matching version dir only (Python
    3.12.x, Node 22.x); no matching dir => omitted, never a
    lower/other-major dir."""
    if sys.platform == 'win32':
        parts = [r'C:\Windows\System32', r'C:\Windows',
                 r'C:\Program Files\nodejs',
                 r'C:\Program Files\Git\cmd',
                 r'C:\Program Files\Git\usr\bin']
        for tool, prefix in (('node', NODE_PREFIX),
                             ('Python', PY_PREFIX)):
            base = r'C:\hostedtoolcache\windows' + '\\' + tool
            vers = _version_dirs(base, prefix)
            if vers:
                parts.append(base + '\\' + vers[0] + r'\x64')
        return ';'.join(parts)
    parts = []
    for tool, prefix in (('node', NODE_PREFIX),
                         ('Python', PY_PREFIX)):
        base = '/opt/hostedtoolcache/' + tool
        vers = _version_dirs(base, prefix)
        if vers:
            parts.append(base + '/' + vers[0] + '/x64/bin')
    parts += ['/usr/local/bin', '/usr/bin', '/bin']
    return ':'.join(parts)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(n, pinned_executable(n) or 'NOT-FOUND')
