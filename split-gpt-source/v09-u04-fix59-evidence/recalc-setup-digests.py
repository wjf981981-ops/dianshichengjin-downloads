#!/usr/bin/env python3
"""独立复算真实 Setup 摘要(Python 实现): 流式 sha256/sha512 +
8MB 分片 sha256(与下载分片同口径)。用法:
  recalc-setup-digests.py <version> <Setup.exe> [...]
输出 JSON 一行; 文件不存在/过小退出 2, 不写半成品。"""
import hashlib, json, os, re, sys
PART = 8388608
def recalc(path):
    h256, h512, size, parts = hashlib.sha256(), hashlib.sha512(), 0, []
    cur, cur_size = hashlib.sha256(), 0
    with open(path, 'rb') as f:
        while True:
            chunk = f.read(1024 * 1024)
            if not chunk: break
            h256.update(chunk); h512.update(chunk); size += len(chunk)
            off = 0
            while off < len(chunk):
                take = min(PART - cur_size, len(chunk) - off)
                cur.update(chunk[off:off+take]); cur_size += take; off += take
                if cur_size == PART:
                    parts.append({'size': cur_size, 'sha256': cur.hexdigest()})
                    cur, cur_size = hashlib.sha256(), 0
    if cur_size or not parts:
        parts.append({'size': cur_size, 'sha256': cur.hexdigest()})
    return {'filename': os.path.basename(path), 'size': size,
            'sha256': h256.hexdigest(), 'sha512': h512.hexdigest(),
            'partSize': PART, 'parts': parts}
def main():
    if len(sys.argv) < 3 or not re.fullmatch(r'[0-9]+\.[0-9]+\.[0-9]+', sys.argv[1]):
        print('usage: recalc-setup-digests.py <version> <setup.exe> [...]'); return 2
    out = []
    for p in sys.argv[2:]:
        if not os.path.isfile(p) or os.path.getsize(p) <= 1024 * 1024:
            print('bad setup file', p); return 2
        r = recalc(p); r['version'] = sys.argv[1]; out.append(r)
    print(json.dumps(out, ensure_ascii=False, sort_keys=True)); return 0
if __name__ == '__main__':
    sys.exit(main())
