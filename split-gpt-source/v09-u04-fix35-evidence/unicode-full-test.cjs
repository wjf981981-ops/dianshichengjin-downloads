'use strict';
/* Node side of the fix35 full Unicode differential.
   Loads casefold()/nfc() and the pinned tables from
   verify-hashes.cjs (head only, before its CLI body) and emits
   one JSON line per category: exact case count + SHA-256 over
   the canonical encoding "inHex>outHex\n" of every case.
   unicode-full-differential.py computes the identical digests
   with the Python implementation and with the Unicode 15.0.0
   unicodedata oracle; equality of all three is required.
   Node's own ICU/Unicode version is NOT used as an oracle
   (it is not 15.0.0 on current runners); it is only reported. */
const fs = require('fs'), path = require('path');
const crypto = require('crypto');
const W = __dirname;
const src = fs.readFileSync(path.join(W, 'verify-hashes.cjs'), 'utf8');
const head = src.split('const root = path.resolve')[0];
const api = new Function('require', '__dirname', '__filename', head +
  ';return {casefold, nfc, CASEFOLD, DECOMP, CCC, COMP};')(
  require, W, path.join(W, 'verify-hashes.cjs'));
const { casefold, nfc, CASEFOLD, DECOMP, CCC, COMP } = api;
const cps = (s) => [...s].map((c) => c.codePointAt(0));
const hex = (a) => a.map((x) => x.toString(16)).join(',');
function digestCategory(name, cases) {
  const h = crypto.createHash('sha256');
  let count = 0;
  for (const [input, output] of cases) {
    h.update(hex(input) + '>' + hex(output) + '\n');
    count++;
  }
  console.log(JSON.stringify(
    { category: name, count, sha256: h.digest('hex') }));
  return count;
}
function* singles(fn) {
  for (let cp = 0; cp < 0x110000; cp++) {
    if (cp >= 0xD800 && cp <= 0xDFFF) continue;
    yield [[cp], cps(fn(String.fromCodePoint(cp)))];
  }
}
console.log(JSON.stringify({ node: process.version,
  nodeUnicode: process.versions.unicode || 'unknown' }));
digestCategory('singles-nfc', singles(nfc));
digestCategory('singles-casefold', singles(casefold));
digestCategory('casefold-mappings',
  [...CASEFOLD.keys()].sort((a, b) => a - b)
    .map((cp) => [[cp], cps(casefold(String.fromCodePoint(cp)))]));
digestCategory('decomp-strings',
  [...DECOMP.keys()].sort((a, b) => a - b).map((cp) => {
    const input = DECOMP.get(cp);
    return [input, cps(nfc(String.fromCodePoint(...input)))];
  }));
digestCategory('comp-pairs',
  [...COMP.keys()].sort((a, b) => a - b).map((k) => {
    const input = [Math.floor(k / 0x110000), k % 0x110000];
    return [input, cps(nfc(String.fromCodePoint(...input)))];
  }));
digestCategory('hangul', (function* () {
  for (let cp = 0xAC00; cp < 0xAC00 + 11172; cp++)
    yield [[cp], cps(nfc(String.fromCodePoint(cp)))];
})());
{
  const marks = new Map();
  for (const [cp, v] of CCC) if (!marks.has(v[0])) marks.set(v[0], cp);
  const vals = [...marks.keys()].sort((a, b) => a - b);
  digestCategory('ccc-order', (function* () {
    for (const a of vals) for (const b of vals) {
      if (a === b) continue;
      const input = [0x61, marks.get(a), marks.get(b)];
      yield [input, cps(nfc(String.fromCodePoint(...input)))];
    }
  })());
}
/* Official NFC_QC classes (DerivedNormalizationProps 15.0.0). */
const qc = new Map();
for (const raw of fs.readFileSync(path.join(W,
    'unicode-official/DerivedNormalizationProps.txt'), 'utf8')
    .split('\n')) {
  const f = raw.split('#')[0].split(';').map((x) => x.trim());
  if (f.length >= 3 && f[1] === 'NFC_QC') {
    const [lo, hi] = f[0].split('..');
    for (let cp = parseInt(lo, 16);
         cp <= parseInt(hi || lo, 16); cp++) qc.set(cp, f[2]);
  }
}
digestCategory('nfc-qc-entries',
  [...qc.keys()].sort((a, b) => a - b)
    .map((cp) => [[cp], cps(nfc(String.fromCodePoint(cp)))]));
/* NFC_QC=M context cases: M means "maybe" -- the character is
   unchanged alone and in a non-composing context, but changes
   in a composing context (and an equal-CCC intervening mark
   blocks composition). Generation mirrors the Python driver
   exactly; semantic counts are emitted for assertion there. */
{
  const seconds = new Map();
  for (const [k, v] of COMP) {
    const second = k % 0x110000;
    if (!seconds.has(second)) seconds.set(second, []);
    seconds.get(second).push([Math.floor(k / 0x110000), v[0]]);
  }
  for (const list of seconds.values()) list.sort((a, b) => a[0] - b[0]);
  const cccOf = (cp) => (CCC.has(cp) ? CCC.get(cp)[0] : 0);
  const mList = [...qc.keys()].filter((cp) => qc.get(cp) === 'M')
    .sort((a, b) => a - b);
  const cases = [];
  const sem = { m: mList.length, aloneUnchanged: 0,
    composingChanged: 0, noncomposingUnchanged: 0, blocked: 0,
    blockedNotComposed: 0 };
  for (const cp of mList) {
    const alone = cps(nfc(String.fromCodePoint(cp)));
    cases.push([[cp], alone]);
    if (alone.length === 1 && alone[0] === cp) sem.aloneUnchanged++;
    let starter, composed;
    if (seconds.has(cp)) [starter, composed] = seconds.get(cp)[0];
    else if (cp >= 0x1161 && cp <= 0x1175) {
      starter = 0x1100;
      composed = 0xAC00 + (cp - 0x1161) * 28;
    } else if (cp >= 0x11A8 && cp <= 0x11C2) {
      starter = 0xAC00; composed = 0xAC00 + (cp - 0x11A7);
    } else throw new Error('no composing starter for M ' + cp.toString(16));
    const compOut = cps(nfc(String.fromCodePoint(starter, cp)));
    cases.push([[starter, cp], compOut]);
    if (!(compOut.length === 2 && compOut[0] === starter &&
          compOut[1] === cp)) sem.composingChanged++;
    let noncomp = null;
    for (const cand of [0x62, 0x20, 0x61, 0x3B2, 0x4E2D]) {
      const out = cps(nfc(String.fromCodePoint(cand, cp)));
      if (out.length === 2 && out[0] === cand && out[1] === cp) {
        noncomp = [cand, out]; break;
      }
    }
    if (!noncomp) throw new Error('no noncomposing ctx ' + cp.toString(16));
    cases.push([[noncomp[0], cp], noncomp[1]]);
    sem.noncomposingUnchanged++;
    const cc = cccOf(cp);
    if (cc > 0 && seconds.has(cp)) {
      let blocker = null;
      for (const [other, v] of CCC)
        if (v[0] === cc && other !== cp &&
            (blocker === null || other < blocker)) blocker = other;
      if (blocker !== null) {
        const input = [starter, blocker, cp];
        const out = cps(nfc(String.fromCodePoint(...input)));
        cases.push([input, out]);
        sem.blocked++;
        if (!(out.length === 1 && out[0] === composed) &&
            out.includes(cp)) sem.blockedNotComposed++;
      }
    }
  }
  digestCategory('nfc-qc-m-contexts', cases);
  console.log(JSON.stringify({ category: 'nfc-qc-m-semantics',
    ...sem }));
}
/* Shared path vectors: dupKey = NFC(casefold(path)) per path. */
{
  const vec = JSON.parse(fs.readFileSync(
    path.join(W, 'unicode-path-vectors.json'), 'utf8'));
  const cases = [];
  for (const c of vec.cases)
    for (const p of c.paths)
      cases.push([cps(p), cps(nfc(casefold(p)))]);
  digestCategory('path-vector-dupkeys', cases);
}
