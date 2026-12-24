#!/usr/bin/env python3
"""Fetch the 36 published 8MB Setup shards and independently recalc them.

Default mode downloads the exact HTTPS URLs in setup-sources.json.  Every
shard must match setup-digest-manifest.json by size and SHA-256; shards are
then concatenated in order and the whole file is checked by Python hashlib,
Node crypto, and the strict PE identity parser shipped in source/app.
Any mismatch exits non-zero.  Downloaded binaries are working files only and
are not evidence artifacts.

Offline maintainer check:
  fetch-recalc-setup-shards.py --offline-root <root> --out <dir>
where <root>/<version>/setup1..7/<shard-name> already exists.
"""
import argparse
import hashlib
import json
import os
import re
import pathlib
import shutil
import ssl
import subprocess
import sys
import time
import urllib.error
import urllib.parse
import urllib.request

sys.path.insert(0, str(pathlib.Path(__file__).resolve().parent))
from pinned_exec import pinned_executable, clean_path

# fix29: prints may carry non-ASCII (PE productName, paths);
# Windows cp1252 stdout must not crash the recalc.
sys.stdout.reconfigure(encoding='utf-8', errors='backslashreplace')

HERE = pathlib.Path(__file__).resolve().parent
CHUNK = 1024 * 1024


def fail(message):
    print('FAIL ' + message, flush=True)
    raise SystemExit(1)


VERSIONS = ('1.0.88', '1.0.89')
SETUP_FILENAME = 'DianshichengjinPC-win-Setup.exe'


HEX64 = re.compile(r'^[0-9a-f]{64}$')
HEX128 = re.compile(r'^[0-9a-f]{128}$')
PART_SIZE = 8388608


def _is_int(x):
    return isinstance(x, int) and not isinstance(x, bool)


def load_json_strict(path):
    # Duplicate keys must not silently last-win (fix21), and the
    # pinned evidence JSON files must not be symlinks.
    path = pathlib.Path(path)
    if path.is_symlink() or not path.is_file():
        fail('pinned json missing/symlink ' + str(path))
    def no_dup(pairs):
        obj = {}
        for k, v in pairs:
            if k in obj:
                fail('duplicate json key %r in %s' % (k, path))
            obj[k] = v
        return obj
    return json.loads(path.read_text(encoding='utf-8'),
                      object_pairs_hook=no_dup)


def open_new_tmp(tmp):
    # Exclusive create: a pre-planted tmp (symlink or file) is
    # never followed/truncated; caller removes stale regular tmp.
    flags = os.O_WRONLY | os.O_CREAT | os.O_EXCL
    if hasattr(os, 'O_NOFOLLOW'):
        flags |= os.O_NOFOLLOW
    if hasattr(os, 'O_BINARY'):
        flags |= os.O_BINARY
    return os.fdopen(os.open(tmp, flags, 0o600), 'wb')


def clean_env():
    # fix41: inherited PATH/proxy vars dropped; fixed PATH only,
    # so no PATH-shadowed binary or credentialed proxy reaches
    # any child process.
    keep = ('SystemRoot', 'TEMP', 'TMP', 'HOME')
    env = {k: os.environ[k] for k in keep if k in os.environ}
    env['PATH'] = clean_path()
    return env


def validate_sources(sources, manifest, trust):
    # Exact allowlist + exact field sets (fix20): a tampered
    # sources/manifest/trust cannot redirect the download, rename
    # outputs, smuggle extra fields, duplicate an anchor version,
    # or forge the PE/sha512 expectations the recalc compares to.
    if not all(isinstance(x, dict) for x in (sources, manifest, trust)):
        fail('sources/manifest/trust must be objects')
    if set(sources) != {'note', 'setups'} or set(manifest) != {'generatedBy', 'note', 'setups'}:
        fail('sources/manifest top-level fields unexpected')
    if not isinstance(sources.get('note'), str) or not isinstance(manifest.get('note'), str):
        fail('sources/manifest note must be text')
    if manifest.get('generatedBy') != ('recalc-setup-digests.py + '
            'recalc-setup-digests.cjs + sha256sum (three implementations agree)'):
        fail('manifest generatedBy forged')
    if not all(isinstance(x.get('setups'), list) for x in (sources, manifest, trust)):
        fail('setups must be lists')
    if set(trust) != {'setups'} or len(trust.get('setups', [])) != 2:
        fail('trust anchor must contain exactly two setups')
    if [x.get('version') for x in sources.get('setups', [])] != list(VERSIONS):
        fail('sources versions must be exactly %r' % (VERSIONS,))
    if [x.get('version') for x in manifest.get('setups', [])] != list(VERSIONS):
        fail('manifest versions must be exactly %r' % (VERSIONS,))
    anchors = {a.get('version'): a for a in trust.get('setups', [])}
    if sorted(anchors) != sorted(VERSIONS):
        fail('trust anchor versions must be exactly %r' % (VERSIONS,))
    # fix32 (GPT A): explicit totals, 18 shards x 2 versions = 36.
    if sum(len(x.get('shards', [])) for x in sources['setups']) != 36 or \
            sum(len(x.get('parts', [])) for x in manifest['setups']) != 36:
        fail('shard count must be 18 per version (36 total)')
    for src, exp in zip(sources['setups'], manifest['setups']):
        v = src['version']
        if set(src) != {'version', 'filename', 'shards'}:
            fail('source fields unexpected ' + v)
        if set(exp) != {'filename', 'partSize', 'parts', 'sha256', 'sha512',
                        'size', 'version', 'pe', 'implementations'}:
            fail('manifest fields unexpected ' + v)
        if src.get('filename') != SETUP_FILENAME or exp.get('filename') != SETUP_FILENAME:
            fail('setup filename mismatch ' + v)
        anchor = anchors[v]
        if set(anchor) != {'version', 'filename', 'size', 'sha256'}:
            fail('trust anchor fields unexpected ' + v)
        if (anchor.get('filename') != SETUP_FILENAME or
                anchor.get('size') != exp.get('size') or
                anchor.get('sha256') != exp.get('sha256')):
            fail('manifest/trust-anchor mismatch ' + v)
        if exp.get('implementations') != ['python-hashlib', 'node-crypto',
                                           'coreutils-sha256sum']:
            fail('manifest implementations forged ' + v)
        if not _is_int(anchor.get('size')) or not HEX64.match(anchor.get('sha256') or ''):
            fail('trust anchor size/digest invalid ' + v)
        if exp.get('partSize') != PART_SIZE or not _is_int(exp.get('size')):
            fail('manifest partSize/size invalid ' + v)
        if not HEX64.match(exp.get('sha256') or '') or not HEX128.match(exp.get('sha512') or ''):
            fail('manifest digest format invalid ' + v)
        if exp.get('pe') != {'fileVersion': v, 'productName': '\u70b9\u98df\u6210\u91d1', 'signed': False}:
            fail('manifest PE expectation forged ' + v)
        if len(src.get('shards', [])) != 18 or len(exp.get('parts', [])) != 18:
            fail('shard count must be 18 per version (36 total) for ' + v)
        if sum(part.get('size', -1) for part in exp['parts']
               if _is_int(part.get('size'))) != exp['size'] or \
                any(not _is_int(part.get('size')) for part in exp['parts']):
            fail('manifest part sizes do not sum to whole ' + v)
        for i, (shard, part) in enumerate(zip(src['shards'], exp['parts']), 1):
            name = 'DianshichengjinPC-%s-Setup.exe.part%03d' % (v, i - 1)
            # fix28: pages.dev 22MB shards for 1.0.88 were overwritten
            # by the 1.0.89 deploy (35-byte SPA fallback) and the
            # maintainer Cloudflare scope lacks page.read. Both
            # versions' 8MB shards already live in the downloads
            # repo pc/ (totals match manifest sizes); manifest
            # SHA-256 pins content regardless of host. fix28: URL ref
            # pinned to parent fix26 SHA 35ba365e... (immutable),
            # not mutable main; pc/ shards identical at fix26/fix27.
            url = ('https://raw.githubusercontent.com/wjf981981-ops/'
                   'dianshichengjin-downloads/35ba365ef13eb22e2a52381ca17fbaaed7dfbcab/pc/%s' % name)
            if set(shard) != {'index', 'name', 'url'}:
                fail('shard source fields unexpected %s #%d' % (v, i))
            if shard.get('index') != i or shard.get('name') != name or shard.get('url') != url:
                fail('shard source not allowlisted %s #%d' % (v, i))
            if set(part) != {'sha256', 'size'}:
                fail('shard manifest fields unexpected %s #%d' % (v, i))
            if not HEX64.match(part.get('sha256') or ''):
                fail('shard digest format invalid %s #%d' % (v, i))
            want = PART_SIZE if i < 18 else exp['size'] - 17 * PART_SIZE
            if part['size'] != want or not (0 < want <= PART_SIZE):
                fail('shard size pattern invalid %s #%d' % (v, i))


def redact_url(url):
    # fix41: never log userinfo (credentialed proxy/URL passwords
    # must not reach stdout, artifacts or job summaries).
    try:
        p = urllib.parse.urlsplit(url)
        host = p.hostname or ''
        if p.port:
            host += ':%d' % p.port
        return urllib.parse.urlunsplit(
            (p.scheme, host, p.path, '', ''))
    except Exception:
        return '<unparseable-url>'


class NoRedirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self, req, fp, code, msg, headers, newurl):
        raise OSError('redirect refused %s -> %s'
                      % (code, redact_url(newurl)))

def build_opener():
    # fix41: ProxyHandler({}) is explicit.  build_opener()
    # otherwise installs a default ProxyHandler that reads
    # http_proxy/https_proxy/ALL_PROXY from the environment,
    # so an injected credentialed proxy (user:pass@host)
    # would receive shard requests and leak credentials.
    # No proxy is ever used; redirects stay refused.
    # fix41: injected CA env (SSL_CERT_FILE & friends) must not
    # widen trust for shard downloads; strip before context.
    for k in ('SSL_CERT_FILE', 'SSL_CERT_DIR', 'PYTHONHTTPSVERIFY',
              'REQUESTS_CA_BUNDLE', 'CURL_CA_BUNDLE'):
        os.environ.pop(k, None)
    return urllib.request.build_opener(
        urllib.request.ProxyHandler({}),
        NoRedirect,
        urllib.request.HTTPSHandler(
            context=ssl.create_default_context()))


def validate_download_url(url):
    p = urllib.parse.urlsplit(url)
    if p.scheme != 'https' or not p.hostname:
        fail('non-https shard url ' + redact_url(url))
    if p.username or p.password or '@' in p.netloc:
        fail('credentialed shard url refused')
    if p.fragment:
        fail('fragment in shard url refused')
    # fix41: exact host allowlist, no query, no non-443 port,
    # no percent-encoded netloc tricks.
    if p.hostname != 'raw.githubusercontent.com':
        fail('shard url host not allowlisted ' + redact_url(url))
    if p.query:
        fail('query in shard url refused')
    if p.port not in (None, 443):
        fail('non-443 port in shard url refused')
    if '%' in p.netloc:
        fail('percent-encoded netloc in shard url refused')
    return url


def proxy_selftest():
    """Negative tests: credentialed proxy env must be inert."""
    import os as _os
    saved = dict(_os.environ)
    cases = 0
    try:
        for k in ('http_proxy', 'https_proxy', 'HTTP_PROXY',
                   'HTTPS_PROXY', 'ALL_PROXY', 'all_proxy'):
            _os.environ[k] = 'http://eviluser:evilpass@127.0.0.1:9'
        opener = build_opener()
        proxies = [h.proxies for h in opener.handlers
                   if isinstance(h, urllib.request.ProxyHandler)]
        # empty ProxyHandler is dropped from handlers but
        # blocks the env-reading default: none may carry proxies
        assert all(p == {} for p in proxies), 'proxy handler present'
        cases += 1
        print('proxy-env-ignored handlers=%r' % (proxies,))
        # credentialed / non-https / fragment URLs refused
        for bad in ('https://user:pass@raw.githubusercontent.com/x',
                    'https://user@raw.githubusercontent.com/x',
                    'http://raw.githubusercontent.com/x',
                    'https://raw.githubusercontent.com/x#frag',
                    'https://example.com/x',
                    'https://raw.githubusercontent.com/x?token=1',
                    'https://raw.githubusercontent.com:8443/x',
                    'https://raw%2egithubusercontent.com/x'):
            try:
                validate_download_url(bad)
            except SystemExit:
                cases += 1
                print('reject', bad.split('@')[-1])
            else:
                print('ACCEPTED-BAD', bad)
                return 1
        # fix41: redaction strips credentials/query/fragment
        red = redact_url(
            'https://user:evilpass@raw.githubusercontent.com'
            '/x?token=evilpass#evilpass')
        assert 'evilpass' not in red and '@' not in red, red
        cases += 1
        print('redact-url ok', red)
        # fix41: injected CA env stripped by build_opener
        _os.environ['SSL_CERT_FILE'] = '/tmp/evil-ca.pem'
        _os.environ['REQUESTS_CA_BUNDLE'] = '/tmp/evil-ca.pem'
        build_opener()
        assert 'SSL_CERT_FILE' not in _os.environ
        assert 'REQUESTS_CA_BUNDLE' not in _os.environ
        cases += 1
        print('ca-env-stripped ok')
        # child env carries no proxy variables at all
        env = clean_env()
        assert not any('proxy' in k.lower() for k in env), env
        cases += 1
        print('child-env proxy-free keys=%s' % sorted(env))
    finally:
        _os.environ.clear(); _os.environ.update(saved)
    print('proxy-credentials-selftest PASS cases=%d' % cases)
    return 0


def sha256_file(path):
    h = hashlib.sha256()
    with open(path, 'rb') as f:
        while True:
            chunk = f.read(CHUNK)
            if not chunk:
                break
            h.update(chunk)
    return h.hexdigest()


def download(url, dest, expected_size):
    validate_download_url(url)
    tmp = dest.with_name(dest.name + '.tmp')
    if dest.is_symlink() or tmp.is_symlink() or dest.parent.is_symlink():
        fail('refusing symlink download target ' + str(dest))
    # fix28: fix25 Actions run 51283672034 shards step failed on
    # both runners in ~7s; maintainer repro got intermittent
    # 35-byte 200 responses from the pages.dev shard hosts
    # (rate-limit style small body, no Content-Length) and the
    # old 3 attempts with 2/4s sleeps exhausted. Retry more
    # with exponential backoff; size/SHA-256 checks unchanged,
    # a small/wrong body is never accepted.
    last = None
    for attempt in range(1, 13):
        try:
            req = urllib.request.Request(
                url, headers={
                    'User-Agent': 'v09-u04-fix41-independent-rerun',
                    'Accept': 'application/octet-stream',
                    'Accept-Encoding': 'identity'})
            total = 0
            opener = build_opener()
            tmp.unlink(missing_ok=True)
            with opener.open(req, timeout=180) as res, open_new_tmp(tmp) as out:
                if res.geturl() != url:
                    raise OSError('final url mismatch ' + res.geturl())
                if getattr(res, 'status', 200) != 200:
                    raise OSError('HTTP %s' % res.status)
                clen = res.headers.get('Content-Length')
                if clen is not None and int(clen) != expected_size:
                    raise OSError('Content-Length %s != %s' % (clen, expected_size))
                if res.headers.get('Content-Encoding'):
                    raise OSError('unexpected Content-Encoding')
                while True:
                    chunk = res.read(CHUNK)
                    if not chunk:
                        break
                    total += len(chunk)
                    if total > expected_size:
                        raise OSError('shard larger than manifest')
                    out.write(chunk)
                out.flush()
                os.fsync(out.fileno())
            if total != expected_size:
                detail = ''
                if total <= 4096:
                    body = tmp.read_bytes() if tmp.is_file() else b''
                    detail = ' body=%r' % body[:200]
                raise OSError('shard size %s != %s%s' %
                              (total, expected_size, detail))
            os.replace(tmp, dest)
            return
        except Exception as e:  # retry transient network failures only
            last = e
            try:
                tmp.unlink()
            except FileNotFoundError:
                pass
            print('retry %s attempt=%s error=%s' % (url, attempt, e), flush=True)
            if attempt < 12:
                delay = min(60, 5 * (2 ** (attempt - 1)))
                retry_after = getattr(e, 'headers', None)
                if retry_after is not None:
                    ra = retry_after.get('Retry-After')
                    if ra and ra.isdigit():
                        delay = max(delay, min(120, int(ra)))
                print('retry %s sleeping %ss' % (url, delay), flush=True)
                time.sleep(delay)
    fail('download failed %s: %s' % (url, last))


def node_recalc(version, setup):
    node = pinned_executable('node')
    if not node:
        fail('node executable not found')
    script = HERE / 'recalc-setup-digests.cjs'
    if script.is_symlink() or not script.is_file():
        fail('node recalc script missing/symlink')
    out = subprocess.check_output(
        [node, str(script), version, str(setup)],
        text=True, encoding='utf-8', timeout=300, env=clean_env())
    rows = json.loads(out)
    if not isinstance(rows, list) or len(rows) != 1 or not isinstance(rows[0], dict):
        fail('node recalc output shape invalid')
    row = rows[0]
    if set(row) != {'filename', 'size', 'sha256', 'sha512', 'partSize',
                    'parts', 'version'}:
        fail('node recalc output fields unexpected')
    if (row.get('version') != version or row.get('filename') != setup.name
            or row.get('partSize') != PART_SIZE
            or not _is_int(row.get('size'))
            or not HEX64.match(row.get('sha256') or '')
            or not HEX128.match(row.get('sha512') or '')
            or not isinstance(row.get('parts'), list)
            or any(not isinstance(x, dict) or set(x) != {'size', 'sha256'}
                   or not _is_int(x.get('size'))
                   or not HEX64.match(x.get('sha256') or '')
                   for x in row['parts'])):
        fail('node recalc output values invalid')
    return row


def pe_identity(setup):
    node = pinned_executable('node')
    parser = HERE / 'source' / 'app' / 'pe-identity.js'
    if not node or parser.is_symlink() or not parser.is_file():
        fail('node or PE parser missing: %s' % parser)
    code = (
        "const fs=require('fs');"
        "const {parsePeIdentity}=require(process.argv[1]);"
        "const b=fs.readFileSync(process.argv[2]);"
        "console.log(JSON.stringify(parsePeIdentity(b)))")
    out = subprocess.check_output([node, '-e', code, str(parser), str(setup)],
                                  text=True, encoding='utf-8', timeout=300, env=clean_env())
    pe = json.loads(out)
    if not isinstance(pe, dict) or set(pe) != {
            'fileVersion', 'fixedVersion', 'productVersion', 'productName',
            'companyName', 'signed', 'certSize'}:
        fail('PE identity output fields unexpected')
    if pe.get('signed') is not False or pe.get('certSize') != 0 or \
            not all(isinstance(pe.get(k), str) for k in
                    ('fileVersion', 'fixedVersion', 'productVersion',
                     'productName', 'companyName')):
        fail('PE identity output values invalid')
    return pe


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('--out', default='setup-recalc-out')
    ap.add_argument('--offline-root')
    ap.add_argument('--self-test-proxy-credentials',
                    action='store_true')
    ap.add_argument('--sources', default=str(HERE / 'setup-sources.json'))
    ap.add_argument('--manifest', default=str(HERE / 'setup-digest-manifest.json'))
    args = ap.parse_args()
    if args.self_test_proxy_credentials:
        return proxy_selftest()

    for given, pinned in ((args.sources, HERE / 'setup-sources.json'),
                          (args.manifest, HERE / 'setup-digest-manifest.json')):
        if pathlib.Path(given).resolve() != pinned.resolve():
            fail('sources/manifest path not pinned: %s' % given)
    sources = load_json_strict(args.sources)
    manifest = load_json_strict(args.manifest)
    trust = load_json_strict(HERE / 'source' / 'app' / 'setup-trust.json')
    validate_sources(sources, manifest, trust)
    expected = {s['version']: s for s in manifest['setups']}
    if pathlib.Path(args.out).is_symlink():
        fail('refusing symlink out root ' + args.out)
    out_root = pathlib.Path(args.out).resolve()
    out_root.mkdir(parents=True, exist_ok=True)
    checked_shards = 0

    for source in sources['setups']:
        version = source['version']
        exp = expected.get(version)
        if not exp or len(source['shards']) != len(exp['parts']):
            fail('source/manifest shard count mismatch ' + version)
        work = out_root / version
        if work.is_symlink():
            fail('refusing symlink work dir ' + str(work))
        work.mkdir(parents=True, exist_ok=True)
        shard_paths = []
        for shard, part in zip(source['shards'], exp['parts']):
            dest = work / shard['name']
            if args.offline_root:
                root = pathlib.Path(args.offline_root)
                src = (root / version / ('setup%s' % shard['index']) /
                       shard['name'])
                if (root.is_symlink() or (root / version).is_symlink() or
                        (root / version / ('setup%s' % shard['index'])).is_symlink() or
                        src.is_symlink() or not src.is_file() or
                        root.resolve() not in src.resolve().parents):
                    fail('offline shard missing/symlink ' + str(src))
                if dest.is_symlink():
                    fail('refusing symlink offline dest ' + str(dest))
                if src.resolve() != dest.resolve():
                    shutil.copyfile(src, dest)
            else:
                if checked_shards:
                    time.sleep(2)  # fix28: ease per-host rate limiting
                download(shard['url'], dest, part['size'])
            size = dest.stat().st_size
            digest = sha256_file(dest)
            if size != part['size'] or digest != part['sha256']:
                fail('shard mismatch %s %s size=%s sha256=%s' %
                     (version, shard['name'], size, digest))
            checked_shards += 1
            shard_paths.append(dest)
            print('PASS shard %s %s size=%s sha256=%s' %
                  (version, shard['name'], size, digest), flush=True)

        setup = work / exp['filename']
        tmp = setup.with_name(setup.name + '.tmp')
        if setup.is_symlink() or tmp.is_symlink() or work.is_symlink():
            fail('refusing symlink setup target ' + str(setup))
        h256, h512, total = hashlib.sha256(), hashlib.sha512(), 0
        tmp.unlink(missing_ok=True)
        with open_new_tmp(tmp) as out:
            for shard_path in shard_paths:
                with open(shard_path, 'rb') as f:
                    while True:
                        chunk = f.read(CHUNK)
                        if not chunk:
                            break
                        out.write(chunk)
                        h256.update(chunk)
                        h512.update(chunk)
                        total += len(chunk)
            out.flush()
            os.fsync(out.fileno())
        os.replace(tmp, setup)
        if total != exp['size'] or h256.hexdigest() != exp['sha256'] or \
                h512.hexdigest() != exp['sha512']:
            fail('whole setup python recalc mismatch ' + version)
        print('PASS whole-python %s size=%s sha256=%s sha512=%s' %
              (version, total, h256.hexdigest(), h512.hexdigest()), flush=True)

        node = node_recalc(version, setup)
        if node['size'] != exp['size'] or node['sha256'] != exp['sha256'] or \
                node['sha512'] != exp['sha512'] or node['parts'] != exp['parts']:
            fail('whole setup node recalc mismatch ' + version)
        print('PASS whole-node %s sha256=%s' % (version, node['sha256']),
              flush=True)

        pe = pe_identity(setup)
        got = {k: pe.get(k) for k in ('fileVersion', 'productName', 'signed')}
        if got != exp['pe']:
            fail('PE identity mismatch %s %r != %r' % (version, got, exp['pe']))
        print('PASS pe %s %s' % (version, json.dumps(got, ensure_ascii=True)),
              flush=True)

    if checked_shards != 36:
        fail('checked shard count %s != 36' % checked_shards)
    print('SUMMARY setup-shards PASS=%s FAIL=0' % checked_shards)
    return 0


if __name__ == '__main__':
    sys.exit(main())
