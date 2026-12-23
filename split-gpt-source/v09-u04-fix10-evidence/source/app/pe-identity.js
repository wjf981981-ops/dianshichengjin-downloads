'use strict';
/* V09 U04 第九轮: PE 身份真实解析, 不再全文扫描 UTF-16 字符串。
   字符串扫描挡不住伪造: 任意文件尾部拼一段 "FileVersion\0
   1.0.89\0ProductName\0点食成金" 就能冒充。现按 PE 规范逐层
   解析: DOS e_lfanew -> PE 签名 -> COFF -> Optional Header
   数据目录(资源表/证书表) -> 节表 RVA 映射 -> 资源目录
   RT_VERSION -> VS_VERSIONINFO(FixedFileInfo + StringFileInfo)。
   任一偏移/长度越界、签名不符、结构截断一律抛错拒绝。
   证书表只核存在与边界(WIN_CERTIFICATE 长度), 不冒充已验
   发布方: 当前包未签名, 身份信任靠 setup-trust 内嵌锚摘要。 */

function fail(msg) { const e = new Error('pe_parse:' + msg); e.code = 'pe_parse'; throw e; }
function u16(b, o) { if (o + 2 > b.length) fail('oob_u16'); return b.readUInt16LE(o); }
function u32(b, o) { if (o + 4 > b.length) fail('oob_u32'); return b.readUInt32LE(o); }
function align4(n) { return (n + 3) & ~3; }

/* 解析 VS_VERSIONINFO: 返回 {fixedVersion, strings:{}} */
function parseVersionInfo(buf, off, size) {
  const end = off + size;
  if (size < 40 || end > buf.length) fail('versioninfo_bounds');
  const wLength = u16(buf, off);
  if (wLength < 40 || off + wLength > end) fail('versioninfo_length');
  if (u16(buf, off + 4) > 1) fail('versioninfo_type');
  const key = buf.toString('utf16le', off + 6, off + 6 + 32);
  if (key !== 'VS_VERSION_INFO\0') fail('versioninfo_key');
  let p = align4(off + 6 + 32);
  if (u32(buf, p) !== 0xFEEF04BD) fail('fixed_signature');
  const fvMS = u32(buf, p + 8), fvLS = u32(buf, p + 12);
  const fixedVersion = [fvMS >>> 16, fvMS & 0xffff, fvLS >>> 16, fvLS & 0xffff].join('.');
  p = align4(p + 52);
  const strings = {};
  while (p + 6 <= off + wLength) {
    const childLen = u16(buf, p);
    if (childLen < 6 || p + childLen > off + wLength) break;
    const childKeyEnd = (() => {
      for (let q = p + 6; q + 1 < p + childLen; q += 2)
        if (buf[q] === 0 && buf[q + 1] === 0) return q;
      return -1;
    })();
    if (childKeyEnd < 0) break;
    const childKey = buf.toString('utf16le', p + 6, childKeyEnd);
    if (childKey === 'StringFileInfo') parseStringTable(buf, p, childLen, strings);
    p += align4(childLen);
  }
  return { fixedVersion, strings };
}
function parseStringTable(buf, off, len, out) {
  const end = off + len;
  let p = off + 6;
  while (p + 1 < end && !(buf[p] === 0 && buf[p + 1] === 0)) p += 2;
  p = align4(p + 2);
  while (p + 6 <= end) {
    const tableLen = u16(buf, p);
    if (tableLen < 6 || p + tableLen > end) break;
    let q = p + 6;
    while (q + 1 < p + tableLen && !(buf[q] === 0 && buf[q + 1] === 0)) q += 2;
    q = align4(q + 2);
    while (q + 6 <= p + tableLen) {
      const sLen = u16(buf, q), vLen = u16(buf, q + 2);
      if (sLen < 6 || q + sLen > p + tableLen) break;
      let k = q + 6;
      while (k + 1 < q + sLen && !(buf[k] === 0 && buf[k + 1] === 0)) k += 2;
      const name = buf.toString('utf16le', q + 6, k);
      const vOff = align4(k + 2);
      if (vLen > 0 && vOff + vLen * 2 <= q + sLen)
        out[name] = buf.toString('utf16le', vOff, vOff + vLen * 2).replace(/\0+$/, '').trim();
      q += align4(sLen);
    }
    p += align4(tableLen);
  }
}

/* 资源目录一层: 返回 [{id, offset, isDir}] */
function resourceLevel(buf, base, off) {
  if (off + 16 > buf.length) fail('rsrc_bounds');
  const named = u16(buf, off + 12), ids = u16(buf, off + 14);
  const count = named + ids;
  if (count > 512 || off + 16 + count * 8 > buf.length) fail('rsrc_count');
  const out = [];
  for (let i = 0; i < count; i++) {
    const e = off + 16 + i * 8;
    out.push({ name: u32(buf, e), target: u32(buf, e + 4) });
  }
  return out;
}

/* 主解析: 返回 {fileVersion, productName, companyName, signed,
   certSize} 或抛 pe_parse。fileVersion 取 StringFileInfo,
   并与 FixedFileInfo 交叉核对(允许尾 .0 差异)。 */
function parsePeIdentity(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 512) fail('too_small');
  if (buf[0] !== 0x4d || buf[1] !== 0x5a) fail('no_mz');
  const peOff = u32(buf, 0x3c);
  if (peOff < 64 || peOff + 24 > buf.length) fail('pe_offset');
  if (buf.toString('latin1', peOff, peOff + 4) !== 'PE\0\0') fail('no_pe_sig');
  const coff = peOff + 4;
  const numSections = u16(buf, coff + 2);
  const optSize = u16(buf, coff + 16);
  const opt = coff + 20;
  if (numSections < 1 || numSections > 96) fail('sections');
  if (opt + optSize > buf.length || optSize < 96) fail('optional_bounds');
  const magic = u16(buf, opt);
  if (magic !== 0x20b && magic !== 0x10b) fail('optional_magic');
  const ddBase = opt + (magic === 0x20b ? 112 : 96);
  const numDirs = u32(buf, ddBase - 4);
  if (numDirs < 5 || ddBase + 5 * 8 > opt + optSize) fail('data_dirs');
  const rsrcRva = u32(buf, ddBase + 2 * 8), rsrcSize = u32(buf, ddBase + 2 * 8 + 4);
  const certOff = u32(buf, ddBase + 4 * 8), certSize = u32(buf, ddBase + 4 * 8 + 4);
  if (!rsrcRva || !rsrcSize) fail('no_resource_dir');
  let signed = false;
  if (certOff || certSize) {
    if (!certOff || certSize < 8 || certOff + certSize > buf.length) fail('cert_bounds');
    const winCertLen = u32(buf, certOff);
    if (winCertLen < 8 || winCertLen > certSize) fail('cert_length');
    signed = true;
  }
  const secBase = opt + optSize;
  const sections = [];
  for (let i = 0; i < numSections; i++) {
    const s = secBase + i * 40;
    if (s + 40 > buf.length) fail('section_bounds');
    sections.push({ vSize: u32(buf, s + 8), vAddr: u32(buf, s + 12),
      rawSize: u32(buf, s + 16), rawPtr: u32(buf, s + 20) });
  }
  function rvaToOff(rva) {
    for (const s of sections) {
      const span = Math.max(s.vSize, s.rawSize);
      if (rva >= s.vAddr && rva < s.vAddr + span) {
        const off = s.rawPtr + (rva - s.vAddr);
        if (off >= buf.length) fail('rva_oob');
        return off;
      }
    }
    fail('rva_unmapped');
  }
  const rsrcOff = rvaToOff(rsrcRva);
  const level1 = resourceLevel(buf, rsrcOff, rsrcOff);
  const verEntry = level1.find(e => (e.name & 0x7fffffff) === 16 && (e.target & 0x80000000));
  if (!verEntry) fail('no_rt_version');
  const level2 = resourceLevel(buf, rsrcOff, rsrcOff + (verEntry.target & 0x7fffffff));
  if (!level2.length || !(level2[0].target & 0x80000000)) fail('rt_version_name');
  const level3 = resourceLevel(buf, rsrcOff, rsrcOff + (level2[0].target & 0x7fffffff));
  if (!level3.length || (level3[0].target & 0x80000000)) fail('rt_version_lang');
  const dataEntry = rsrcOff + level3[0].target;
  const dataRva = u32(buf, dataEntry), dataSize = u32(buf, dataEntry + 4);
  if (!dataSize || dataSize > 1024 * 1024) fail('version_data_size');
  const vi = parseVersionInfo(buf, rvaToOff(dataRva), dataSize);
  const fileVersion = vi.strings.FileVersion || '';
  if (!/^\d+\.\d+\.\d+(\.\d+)?$/.test(fileVersion)) fail('no_file_version');
  const norm = v => v.replace(/(\.0)+$/, '');
  if (norm(fileVersion) !== norm(vi.fixedVersion)) fail('version_fixed_mismatch');
  return { fileVersion, fixedVersion: vi.fixedVersion,
    productName: vi.strings.ProductName || '',
    companyName: vi.strings.CompanyName || '',
    signed, certSize: signed ? certSize : 0 };
}

module.exports = { parsePeIdentity };
