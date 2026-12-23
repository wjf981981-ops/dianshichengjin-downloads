"""fix39: PATH-independent pinned executable resolution.

shutil.which() trusts the inherited PATH: a writable directory
placed first in PATH (workspace, tmp, home) can shadow node /
python / sha256sum with an attacker binary.  This module never
consults PATH or any environment variable.  Executables are
resolved only from fixed system / hosted-toolcache candidate
directories, must be absolute regular files, and must not live
under cwd, the evidence tree, home or the temp dir.  Not found
=> None => callers fail closed.
"""
import glob
import os
import pathlib
import sys
import tempfile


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
    if sys.platform == 'win32':
        dirs = [r'C:\Program Files\nodejs',
                r'C:\Program Files\Git\usr\bin',
                r'C:\Windows\System32']
        # GitHub hosted toolcache (setup-node / setup-python)
        for pat in (r'C:\hostedtoolcache\windows\node\*\x64',
                    r'C:\hostedtoolcache\windows\Python\*\x64',
                    r'C:\hostedtoolcache\windows\Python\*\x64\Scripts'):
            dirs.extend(sorted(glob.glob(pat), reverse=True))
        return dirs
    dirs = []
    for pat in ('/opt/hostedtoolcache/node/*/x64/bin',
                '/opt/hostedtoolcache/Python/*/x64/bin'):
        dirs.extend(sorted(glob.glob(pat), reverse=True))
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
        return str(real)
    return None


def clean_path():
    """Fixed PATH for child processes; inherited PATH dropped."""
    if sys.platform == 'win32':
        parts = [r'C:\Windows\System32', r'C:\Windows',
                 r'C:\Program Files\nodejs',
                 r'C:\Program Files\Git\cmd',
                 r'C:\Program Files\Git\usr\bin']
        for pat in (r'C:\hostedtoolcache\windows\node\*\x64',
                    r'C:\hostedtoolcache\windows\Python\*\x64'):
            parts.extend(sorted(glob.glob(pat), reverse=True))
        return ';'.join(parts)
    parts = []
    for pat in ('/opt/hostedtoolcache/node/*/x64/bin',
                '/opt/hostedtoolcache/Python/*/x64/bin'):
        parts.extend(sorted(glob.glob(pat), reverse=True))
    parts += ['/usr/local/bin', '/usr/bin', '/bin']
    return ':'.join(parts)


if __name__ == '__main__':
    for n in sys.argv[1:]:
        print(n, pinned_executable(n) or 'NOT-FOUND')
