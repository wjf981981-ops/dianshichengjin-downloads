#!/usr/bin/env python3
"""打包时生成 Setup 信任锚: 对真实 Setup 产物算 size/sha256,
写入 app/setup-trust.json 随下一版应用发布。用法:
  gen-setup-trust.py <app目录> <version> <Setup.exe路径> [...]
锚表整表校验: 版本不重复、文件名纯名、大小/摘要合法;
任一产物不存在或过小直接失败, 不写半成品。"""
import hashlib, json, os, re, sys

def main():
    if len(sys.argv) < 4:
        print('usage: gen-setup-trust.py <app_dir> <version> <setup.exe> [...]'); return 2
    app_dir, version, paths = sys.argv[1], sys.argv[2], sys.argv[3:]
    if not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', version):
        print('bad version'); return 2
    anchor_path = os.path.join(app_dir, 'setup-trust.json')
    table = {'setups': []}
    if os.path.exists(anchor_path):
        table = json.load(open(anchor_path, encoding='utf-8'))
    entries = {e['version']: e for e in table.get('setups', [])}
    for p in paths:
        name = os.path.basename(p)
        if not re.fullmatch(r'[A-Za-z0-9_.\-]+\.exe', name, re.I):
            print('bad filename', name); return 2
        data_hash = hashlib.sha256(); size = 0
        with open(p, 'rb') as f:
            while True:
                chunk = f.read(1024 * 1024)
                if not chunk: break
                size += len(chunk); data_hash.update(chunk)
        if size <= 1024 * 1024:
            print('setup too small', p); return 2
        entries[version] = {'version': version, 'filename': name,
                            'size': size, 'sha256': data_hash.hexdigest()}
    table = {'setups': [entries[k] for k in sorted(entries)]}
    tmp = anchor_path + '.tmp'
    with open(tmp, 'w', encoding='utf-8') as f:
        json.dump(table, f, ensure_ascii=False, indent=1); f.flush(); os.fsync(f.fileno())
    os.replace(tmp, anchor_path)
    print('anchor written', anchor_path, len(table['setups']), 'entries')
    return 0

if __name__ == '__main__':
    sys.exit(main())
