#!/usr/bin/env python3
"""V06 IPC inventory: static contract per channel from a clone of baseline
8e831bf9387c0915377b1dc1798beefd52ab0761 (V05 closure HEAD).
Usage: python3 inventory.py --clone <repo> [--out ipc-inventory.csv]
Recomputes: main inbound registrations (ipcMain.handle/on + _handle/_on in
ipc-session), preload bridges/methods/validation hints, admin-only set,
renderer callers per bridge method, main->renderer push channels.
"""
import argparse, csv, os, re, sys
from collections import defaultdict

ap = argparse.ArgumentParser()
ap.add_argument('--clone', required=True)
ap.add_argument('--out', default=None)
a = ap.parse_args()
SRC = os.path.join(a.clone, 'split-gpt-source')
APP = os.path.join(SRC, 'app')
if not os.path.isdir(APP):
    print('FAIL no split-gpt-source/app under', a.clone); sys.exit(2)

def read(p):
    with open(p, encoding='utf-8', errors='ignore') as f:
        return f.read()

def rel(p):
    return os.path.relpath(p, SRC).replace(os.sep, '/')

# --- main registrations -------------------------------------------------
REG = re.compile(r"(ipcMain\.(handle|on)|_handle|_on)\(\s*'(dscj-[a-z0-9-]+)'\s*,\s*(?:async\s*)?\(([^)]*)\)")
main = {}   # channel -> dict
dups = []
for root, _, files in os.walk(os.path.join(APP, 'main')):
    for fn in sorted(files):
        if not fn.endswith('.js'):
            continue
        p = os.path.join(root, fn)
        lines = read(p).splitlines()
        for i, line in enumerate(lines, 1):
            m = REG.search(line)
            if not m:
                continue
            kind = m.group(2) or ('handle' if m.group(1) == '_handle' else 'on')
            ch = m.group(3)
            params = [x.strip() for x in m.group(4).split(',') if x.strip()]
            # return-shape hints: scan handler body until next registration
            body = []
            depth = 0; started = False
            for j in range(i - 1, min(len(lines), i + 400)):
                if j > i - 1 and REG.search(lines[j]) and depth <= 0:
                    break
                body.append(lines[j])
                code = re.sub(r"'(?:\\.|[^'\\])*'|\"(?:\\.|[^\"\\])*\"", "''", lines[j])
                depth += code.count('{') - code.count('}')
                if '{' in code:
                    started = True
                if started and depth <= 0 and j > i - 1:
                    break
            rets = []
            for b in body:
                for rm in re.finditer(r"(?:return|event\.returnValue\s*=)\s*(\{[^}]{0,90}\}|[A-Za-z_$][\w$.]*(?:\([^)]{0,40}\))?|null|''|true|false)", b):
                    s = re.sub(r'\s+', ' ', rm.group(1)).strip()
                    if s.startswith(('path.', 'path2.', 'fs.', 'fs2.')):
                        continue
                    if s and s not in rets:
                        rets.append(s)
                if len(rets) >= 6:
                    break
            rec = dict(channel=ch, direction='renderer->main', kind=kind,
                       main_file=rel(p), main_line=i,
                       handler_params=','.join(params[1:]) if params else '',
                       return_hints=' | '.join(rets[:6]))
            if ch in main:
                dups.append(ch)
            main[ch] = rec

# conditional registration note (device-ipc gated on single-instance lock)
dev = read(os.path.join(APP, 'main/devices/device-ipc.js'))
cond = set()
if 'if (ctx.gotSingleLock && ctx.dscjDevices)' in dev:
    cond = {c for c, r in main.items() if r['main_file'].endswith('devices/device-ipc.js')}

# --- permission sets ----------------------------------------------------
sess = read(os.path.join(APP, 'main/security/ipc-session.js'))
m = re.search(r'IPC_ADMIN_ONLY = \{(.*?)\};', sess, re.S)
admin = set(re.findall(r"'(dscj-[a-z0-9-]+)'", m.group(1))) if m else set()
m2 = re.search(r'IPC_ADMIN_ROLES = \{([^}]*)\}', sess)
admin_roles = re.findall(r"'([^']+)'", m2.group(1)) if m2 else []
m3 = re.search(r'IPC_DRAWER_ROLES = \{([^}]*)\}', sess)
drawer_roles = re.findall(r"'([^']+)'", m3.group(1)) if m3 else []

def permission(ch):
    if ch in admin:
        return 'admin-only(verified)'
    if ch == 'dscj-print-drawer':
        return 'drawer(checkout-role/flag or admin)'
    if ch in ('dscj-session-set', 'dscj-session-login', 'dscj-session-lock'):
        return 'session-self(sender-only)'
    if ch == 'dscj-data-path-choose':
        return 'admin-only(verified)'
    return 'sender-only(any role incl unauthenticated)'

# --- preload bridges ------------------------------------------------------
pre_path = os.path.join(APP, 'preload/index.js')
pre = read(pre_path)
pre_lines = pre.splitlines()
# bridge blocks: exposeInMainWorld('name', { ... }) and printBridge const
bridges = {}  # channel -> list of (bridge, method, mode, validation_hint)
expose_names = []
cur_bridge = None
brace = 0
for i, line in enumerate(pre_lines, 1):
    em = re.search(r"exposeInMainWorld\('([A-Za-z_$][\w$]*)'", line)
    if em:
        expose_names.append(em.group(1))
        cur_bridge = em.group(1)
    if re.search(r'const printBridge = \{', line):
        cur_bridge = 'dscjPrint/PCPosNative(printBridge)'
    for cm in re.finditer(r"ipcRenderer\.(invoke|send|sendSync|on)\(\s*'(dscj-[a-z0-9-]+)'", line):
        mode, ch = cm.group(1), cm.group(2)
        # method name: nearest "name:" before on this line / previous lines
        method = ''
        mm = re.search(r'([A-Za-z_$][\w$]*)\s*:\s*(?:\([^)]*\)\s*=>|\([^)]*\)\s*\{)', line)
        if mm:
            method = mm.group(1)
        else:
            for k in range(i - 2, max(-1, i - 6), -1):
                mm = re.search(r'^\s*([A-Za-z_$][\w$]*)\s*:', pre_lines[k])
                if mm:
                    method = mm.group(1); break
        # validation hint: guards from method definition line to channel line
        mstart = i
        for k in range(i - 1, max(-1, i - 8), -1):
            if re.search(r'^\s*[A-Za-z_$][\w$]*\s*:', pre_lines[k]):
                mstart = k + 1; break
        ctx_lines = ' '.join(pre_lines[mstart - 1:i])
        hints = []
        for pat, label in [(r'\.slice\(0,', 'slice-cap'), (r'_DRIVER_KEYS|_SOFT_KEYS', 'key-whitelist'),
                           (r'_BACKUP_RE', 'backup-name-regex'), (r'_payBodyOk', 'pay-body-check'),
                           (r"u\.protocol !== 'https:'", 'https-only'), (r'11 \* 1024', 'size-cap'),
                           (r'bad_params|_bad\(', 'bad_params-reject'), (r'Array\.isArray', 'array-check'),
                           (r"typeof \w+ !== 'string'", 'string-check'), (r'Math\.max\(1000', 'iter-clamp'),
                           (r'Math\.max\(1, Math\.min\(365', 'days-clamp')]:
            if re.search(pat, ctx_lines):
                hints.append(label)
        bridges.setdefault(ch, []).append((cur_bridge or '?', method, mode, '+'.join(hints)))

# --- renderer callers -----------------------------------------------------
renderer_files = []
for root, _, files in os.walk(os.path.join(APP, 'renderer')):
    for fn in sorted(files):
        if fn.endswith(('.js', '.html')):
            renderer_files.append(os.path.join(root, fn))
renderer_text = {p: read(p) for p in renderer_files}
direct_ipc = [rel(p) for p, t in renderer_text.items()
              if 'ipcRenderer' in t or "require('electron')" in t or 'require("electron")' in t]

GENERIC_METHODS = {'get','set','open','call','status','load','save','info','check','apply',
                   'quit','lock','login','sign','verify','connect','config','machine','drivers'}
_file_tokens = {p: set(re.findall(r'[A-Za-z_$][\w$]*', t)) for p, t in renderer_text.items()}

def callers(bridge, method):
    if not bridge or not method:
        return []
    names = [bridge.split('(')[0]]
    if '/' in names[0]:
        names = names[0].split('/')
    hits = []
    for p, t in renderer_text.items():
        toks = _file_tokens[p]
        if method not in toks:
            continue
        mentioned = [n for n in names if n in toks]
        if not mentioned:
            continue
        direct = any(re.search(r'\b' + re.escape(n) + r'\s*(?:\.\s*' + re.escape(method) +
                               r'\b|\[\s*[\'"]' + re.escape(method) + r'[\'"]\s*\])', t)
                     for n in mentioned)
        # alias form: const b = window.dscjKdsLan; b.setState(...) -- bridge and
        # a distinctive method name co-occur in one file
        alias = method not in GENERIC_METHODS and len(method) >= 5
        if direct or alias:
            hits.append(rel(p))
    return sorted(set(hits))

# --- push channels (main -> renderer) ------------------------------------
push = {}
for root, _, files in os.walk(os.path.join(APP, 'main')):
    for fn in sorted(files):
        if not fn.endswith('.js'):
            continue
        p = os.path.join(root, fn)
        for i, line in enumerate(read(p).splitlines(), 1):
            for pm in re.finditer(r"webContents\.send\(\s*'(dscj-[a-z0-9-]+)'\s*(?:,\s*([^)]{0,60}))?", line):
                ch = pm.group(1)
                if ch not in push:
                    push[ch] = dict(channel=ch, direction='main->renderer', kind='push',
                                    main_file=rel(p), main_line=i,
                                    handler_params=(pm.group(2) or '').strip(),
                                    return_hints='(no return; preload on-callback)')

rows = []
for ch in sorted(set(main) | set(push)):
    if ch in main:
        r = dict(main[ch])
        r['permission'] = permission(ch)
        r['conditional'] = 'single-instance-lock+devices' if ch in cond else ''
    else:
        r = dict(push[ch])
        r['permission'] = 'main-initiated(no renderer gate)'
        r['conditional'] = ''
    bl = bridges.get(ch, [])
    r['preload_bridge'] = ';'.join(sorted({b[0] for b in bl}))
    r['preload_method'] = ';'.join(sorted({b[1] for b in bl if b[1]}))
    r['preload_mode'] = ';'.join(sorted({b[2] for b in bl}))
    r['preload_validation'] = ';'.join(sorted({b[3] for b in bl if b[3]})) or ('none' if bl else 'NO-PRELOAD-BRIDGE')
    cf = []
    for b in bl:
        cf += callers(b[0], b[1])
    cf = sorted(set(cf))
    r['renderer_caller_count'] = len(cf)
    r['renderer_caller_files'] = ';'.join(cf)
    rows.append(r)

cols = ['channel', 'direction', 'kind', 'main_file', 'main_line', 'handler_params',
        'permission', 'conditional', 'preload_bridge', 'preload_method', 'preload_mode',
        'preload_validation', 'renderer_caller_count', 'renderer_caller_files', 'return_hints']
out = a.out or os.path.join(os.path.dirname(os.path.abspath(__file__)), 'ipc-inventory.csv')
with open(out, 'w', newline='', encoding='utf-8') as f:
    w = csv.DictWriter(f, fieldnames=cols)
    w.writeheader()
    for r in rows:
        w.writerow({c: r.get(c, '') for c in cols})

inbound = [r for r in rows if r['direction'] == 'renderer->main']
print(f"inbound={len(inbound)} handle={sum(1 for r in inbound if r['kind']=='handle')} "
      f"on={sum(1 for r in inbound if r['kind']=='on')} push={len(rows)-len(inbound)} total={len(rows)}")
print(f"admin_only={len(admin)} admin_roles={','.join(admin_roles)} drawer_roles={','.join(drawer_roles)}")
print(f"conditional_device_channels={len(cond)} {','.join(sorted(cond))}")
print(f"exposed_bridges={len(expose_names)} {','.join(expose_names)}")
print(f"no_preload_bridge={','.join(sorted(r['channel'] for r in inbound if not r['preload_bridge']))}")
print(f"zero_renderer_caller={','.join(sorted(r['channel'] for r in rows if r['renderer_caller_count']==0))}")
print(f"renderer_direct_ipc_files={len(direct_ipc)} {','.join(direct_ipc)}")
print(f"duplicate_registrations={','.join(dups) if dups else 'none'}")
print('wrote', out)
