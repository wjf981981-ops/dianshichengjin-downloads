"""fix40: PATH-independent pinned executable resolution.

shutil.which() trusts the inherited PATH: a writable directory
placed first in PATH (workspace, tmp, home) can shadow node /
python / sha256sum with an attacker binary.  This module never
consults PATH or any environment variable.  Executables are
resolved only from fixed system / hosted-toolcache candidate
directories, must be absolute regular files, and must not live
under cwd, the evidence tree, home or the temp dir.  Not found
=> None => callers fail closed.

fix40 (GPT fix39 blockers): toolcache version dirs are parsed
and sorted NUMERICALLY (never string sort), Python dirs are
restricted to 3.12.x, only the highest version dir per tool is
used, and python/node candidates are executed and
version-verified before use (Python 3.12.x + unicodedata
15.0.0; node parseable vX.Y.Z).  Mismatch => candidate
rejected; none left => None => fail closed.
"""
import os
import pathlib
import re
import subprocess
import sys
import tempfile

_VER_RE = re.compile(r'^(\d+)\.(\d+)\.(\d+)$')


def _version_dirs(base, only312=False):
    """Numeric-desc version dir names under base (fix40)."""
    try:
        names = os.listdir(base)
    except OSError:
        return []
    out = []
    for n in names:
        m = _VER_RE.match(n)
        if not m:
            continue
        if only312 and not n.startswith('3.12.'):
            continue
        out.append((tuple(int(x) for x in m.groups()), n))
    out.sort(reverse=True)
    return [n for _, n in out]


def _verify(name, real):
    """Execute candidate and verify version before use (fix40)."""
    try:
        if name in ('python', 'python3'):
            r = subprocess.run(
                [real, '-c',
                 'import sys,unicodedata;'
                 'sys.stdout.write("%d.%d.%d %s" % '
                 '(sys.version_info[0],sys.version_info[1],'
                 'sys.version_info[2],unicodedata.unidata_version))'],
                capture_output=True, text=True, timeout=15,
                env={'PYTHONDONTWRITEBYTECODE': '1'})
            return r.returncode == 0 and bool(re.match(
                r'^3\.12\.\d+ 15\.0\.0$', r.stdout.strip()))
        if name == 'node':
            r = subprocess.run([real, '--version'],
                               capture_output=True, text=True,
                               timeout=15, env={})
            return r.returncode == 0 and bool(re.match(
                r'^v\d+\.\d+\.\d+$', r.stdout.strip()))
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


def _candidate_dirs(name):
    only312 = name in ('python', 'python3')
    if sys.platform == 'win32':
        dirs = [r'C:\Program Files\nodejs',
                r'C:\Program Files\Git\usr\bin',
                r'C:\Windows\System32']
        # GitHub hosted toolcache: numeric sort, Python 3.12.x
        # only, highest version dir only per tool (fix40).
        for tool, sub in (('node', 'x64'), ('Python', 'x64'),
                          ('Python', r'x64\Scripts')):
            base = r'C:\hostedtoolcache\windows' + '\\' + tool
            vers = _version_dirs(base, only312 and tool == 'Python')
            if vers:
                dirs.append(base + '\\' + vers[0] + '\\' + sub)
        return dirs
    dirs = []
    for tool in ('node', 'Python'):
        base = '/opt/hostedtoolcache/' + tool
        vers = _version_dirs(base, only312 and tool == 'Python')
        if vers:
            dirs.append(base + '/' + vers[0] + '/x64/bin')
    dirs += ['/usr/local/bin', '/usr/bin', '/bin',
             '/usr/local/sbin', '/usr/sbin', '/sbin']
    return dirs


def pinned_executable(name):
    """Absolute path of `name` from fixed dirs only, or None."""
    if not name or '/' in name or '\\' in name or name in ('.', '..'):
        return None
    exe = name + ('.exe' if sys.platform == 'win32' else '')
    forbidden = _forbidden_roots()
    # The running interpreter's own directory is trusted for
    # sibling tools only when it is itself outside forbidden
    # roots (it is sys.executable, already executing).
    dirs = _candidate_dirs(name)
    sib = str(pathlib.Path(sys.executable).resolve().parent)
    if sib not in dirs:
        dirs = dirs + [sib]
    for d in dirs:
        cand = pathlib.Path(d) / exe
        try:
            if cand.is_symlink():
                cand = cand.resolve()
            if not cand.is_file() or not os.access(cand, os.X_OK):
                continue
            real = cand.resolve()
        except OSError:
            continue
        if any(real == r or r in real.parents for r in forbidden):
            continue
        if not _verify(name, str(real)):
            continue
        return str(real)
    return None


def clean_path():
    """Fixed PATH for child processes; inherited PATH dropped.
    Highest numeric version dir only; Python 3.12.x only."""
    if sys.platform == 'win32':
        parts = [r'C:\Windows\System32', r'C:\Windows',
                 r'C:\Program Files\nodejs',
                 r'C:\Program Files\Git\cmd',
                 r'C:\Program Files\Git\usr\bin']
        for tool, only312 in (('node', False), ('Python', True)):
            base = r'C:\hostedtoolcache\windows' + '\\' + tool
            vers = _version_dirs(base, only312)
            if vers:
                parts.append(base + '\\' + vers[0] + r'\x64')
        return ';'.join(parts)
    parts = []
    for tool, only312 in (('node', False), ('Python', True)):
        base = '/opt/hostedtoolcache/' + tool
        vers = _version_dirs(base, only312)
        if vers:
            parts.append(base + '/' + vers[0] + '/x64/bin')
    parts += ['/usr/local/bin', '/usr/bin', '/bin']
    return ':'.join(parts)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(n, pinned_executable(n) or 'NOT-FOUND')
