'use strict';
/* V09 U04 第十三轮: PE 身份严格边界解析。
   fix9 已删全文字符串扫描, 但解析仍多处容错: 版本子块损坏
   break 静默跳过、重复键后写覆盖、资源目录偏移只核文件
   长度不核资源节范围、RVA 映射用 max(vSize,rawSize) 可把
   零填充区映射到文件别处数据、命名资源条目可冒充 ID 16、
   证书表任意 blob 即 signed。GPT 复审定为唯一优先。
   本轮全部 fail-closed: 任一偏移/长度/对齐/重复/越界/
   结构不一致一律抛 pe_parse, 不返回部分身份。
   容器块 wType 与 dwStrucVersion 真包生成器不一(0/1、0/1.x)
   只核范围不作身份依据。证书表只核 WIN_CERTIFICATE 结构,
   不冒充 Authenticode 发布方验证: 当前包未签名, 身份信任
   靠 setup-trust 内嵌锚摘要。 */

function fail(msg) { const e = new Error('pe_parse:' + msg); e.code = 'pe_parse'; throw e; }
function isOff(o) { return Number.isSafeInteger(o) && o >= 0; }
function u16(b, o) {
  if (!isOff(o) || o + 2 > b.length) fail('oob_u16');
  return b.readUInt16LE(o);
}
function u32(b, o) {
  if (!isOff(o) || o + 4 > b.length) fail('oob_u32');
  return b.readUInt32LE(o);
}
function align4(n) { return (n + 3) & ~3; }
function align8(n) { return (n + 7) & ~7; }
function range(b, off, size, what) {
  if (!isOff(off) || !isOff(size) || off + size > b.length) fail(what);
}
function zeroPad(b, from, to, what) {
  if (from > to) fail(what);
  for (let i = from; i < to; i++) if (b[i] !== 0) fail(what);
}
function utf16(b, off, end, what) {
  if ((end - off) % 2) fail(what);
  for (let i = off; i + 1 < end; i += 2) {
    const c = b.readUInt16LE(i);
    if (c >= 0xd800 && c <= 0xdbff) {
      if (i + 3 >= end) fail(what);
      const d = b.readUInt16LE(i + 2);
      if (d < 0xdc00 || d > 0xdfff) fail(what);
      i += 2;
    } else if (c >= 0xdc00 && c <= 0xdfff) fail(what);
  }
  return b.toString('utf16le', off, end);
}

/* VS_VERSIONINFO 通用块头: 长度/值长/类型/键/零填充全核。
   返回 {len, vLen, type, key, valueOff, end}。 */
function blockHead(b, off, parentEnd, what) {
  if (off % 4 || off + 6 > parentEnd) fail(what + '_head');
  const len = u16(b, off), vLen = u16(b, off + 2), type = u16(b, off + 4);
  if (len < 6 || off + len > parentEnd) fail(what + '_length');
  const end = off + len;
  let k = off + 6, keyEnd = -1;
  while (k + 1 < end) {
    if (b[k] === 0 && b[k + 1] === 0) { keyEnd = k; break; }
    k += 2;
  }
  if (keyEnd < 0 || keyEnd === off + 6) fail(what + '_key');
  const key = utf16(b, off + 6, keyEnd, what + '_key_utf16');
  if (/[\0-\x1f\x7f]/.test(key)) fail(what + '_key_chars');
  const valueOff = align4(keyEnd + 2);
  if (valueOff > end) fail(what + '_value_off');
  zeroPad(b, keyEnd + 2, valueOff, what + '_pad');
  return { len, vLen, type, key, valueOff, end };
}
/* 子块序列必须恰好填满父块(尾部只许 <4 字节零填充),
   损坏/截断/重复键一律拒绝, 不再 break 静默跳过。 */
function children(b, start, parentEnd, what, fn) {
  const seen = new Set();
  let p = start;
  while (p < parentEnd) {
    if (parentEnd - p < 6) { zeroPad(b, p, parentEnd, what + '_tail'); break; }
    const h = blockHead(b, p, parentEnd, what);
    if (seen.has(h.key)) fail(what + '_dup_' + h.key);
    seen.add(h.key);
    fn(h, p);
    const next = p + align4(h.len);
    if (next > parentEnd) {
      if (p + h.len !== parentEnd) fail(what + '_align');
      break;
    }
    zeroPad(b, p + h.len, next, what + '_child_pad');
    p = next;
  }
  return seen;
}

function parseStringTable(b, h, out) {
  if (h.vLen !== 0 || h.type > 1) fail('stringtable_head');
  let tables = 0;
  children(b, h.valueOff, h.end, 'stringtable', (t) => {
    tables++;
    if (!/^[0-9a-fA-F]{8}$/.test(t.key)) fail('stringtable_lang');
    if (t.vLen !== 0 || t.type > 1) fail('stringtable_table_head');
    children(b, t.valueOff, t.end, 'string', (s) => {
      if (s.type !== 1) fail('string_type');
      if (s.vLen < 1) fail('string_value_len');
      const vEnd = s.valueOff + s.vLen * 2;
      if (vEnd > s.end) fail('string_value_bounds');
      zeroPad(b, vEnd, s.end, 'string_tail');
      const raw = utf16(b, s.valueOff, vEnd, 'string_value_utf16');
      if (!raw.endsWith('\0') || raw.slice(0, -1).includes('\0')) {
        fail('string_value_nul');
      }
      const value = raw.slice(0, -1);
      if (/[\0-\x1f\x7f]/.test(value)) fail('string_value_chars');
      if (Object.prototype.hasOwnProperty.call(out, s.key)) {
        fail('string_dup_' + s.key);
      }
      out[s.key] = value;
    });
  });
  if (!tables) fail('stringtable_empty');
}

function parseVersionInfo(buf, off, size) {
  range(buf, off, size, 'versioninfo_bounds');
  if (size < 40) fail('versioninfo_size');
  const end = off + size;
  const h = blockHead(buf, off, end, 'versioninfo');
  if (h.key !== 'VS_VERSION_INFO') fail('versioninfo_key');
  if (h.type !== 0 || h.vLen !== 52) fail('versioninfo_value_head');
  if (h.valueOff + 52 > h.end) fail('fixed_bounds');
  zeroPad(buf, h.end, end, 'versioninfo_tail');
  const p = h.valueOff;
  if (u32(buf, p) !== 0xFEEF04BD) fail('fixed_signature');
  const strucVer = u32(buf, p + 4);
  if (strucVer !== 0 && (strucVer >>> 16) !== 1) fail('fixed_struc_version');
  const fvMS = u32(buf, p + 8), fvLS = u32(buf, p + 12);
  const pvMS = u32(buf, p + 16), pvLS = u32(buf, p + 20);
  const fileType = u32(buf, p + 36);
  if (fileType !== 1 && fileType !== 2) fail('fixed_file_type');
  const fixedVersion = [fvMS >>> 16, fvMS & 0xffff,
    fvLS >>> 16, fvLS & 0xffff].join('.');
  const productVersion = [pvMS >>> 16, pvMS & 0xffff,
    pvLS >>> 16, pvLS & 0xffff].join('.');
  const strings = {};
  let sfi = 0;
  const childStart = align4(p + 52);
  if (childStart > h.end) fail('versioninfo_children_off');
  zeroPad(buf, p + 52, childStart, 'versioninfo_child_pad');
  children(buf, childStart, h.end, 'versioninfo_child', (c) => {
    if (c.key === 'StringFileInfo') { sfi++; parseStringTable(buf, c, strings); }
    else if (c.key === 'VarFileInfo') {
      if (c.vLen !== 0 || c.type > 1) fail('varfileinfo_head');
      children(buf, c.valueOff, c.end, 'var', (v) => {
        if (v.key !== 'Translation' || v.type !== 0 || v.vLen < 4 ||
            v.valueOff + v.vLen > v.end) fail('var_translation');
        zeroPad(buf, v.valueOff + v.vLen, v.end, 'var_tail');
      });
    } else fail('versioninfo_child_unknown_' + c.key);
  });
  if (sfi !== 1) fail('stringfileinfo_count');
  return { fixedVersion, productVersion, strings };
}

/* 资源目录一层: 偏移必须落在资源节 [0,rsrcSize) 内,
   条目命名/ID 分区、升序、无重复, 目标对齐且在节内。 */
function resourceLevel(buf, base, relOff, rsrcSize) {
  if (!isOff(relOff) || relOff % 4 || relOff + 16 > rsrcSize) {
    fail('rsrc_bounds');
  }
  const off = base + relOff;
  const named = u16(buf, off + 12), ids = u16(buf, off + 14);
  const count = named + ids;
  if (count < 1 || count > 512 || relOff + 16 + count * 8 > rsrcSize) {
    fail('rsrc_count');
  }
  const out = [];
  let prevNamed = -1, prevId = -1;
  for (let i = 0; i < count; i++) {
    const e = off + 16 + i * 8;
    const name = u32(buf, e), target = u32(buf, e + 4);
    const isNamed = !!(name & 0x80000000);
    if (i < named) {
      if (!isNamed) fail('rsrc_named_partition');
      const nameOff = name & 0x7fffffff;
      if (nameOff + 2 > rsrcSize) fail('rsrc_name_bounds');
      const nameLen = u16(buf, base + nameOff);
      if (nameOff + 2 + nameLen * 2 > rsrcSize) fail('rsrc_name_len');
      if (nameOff <= prevNamed) fail('rsrc_named_order');
      prevNamed = nameOff;
    } else {
      if (isNamed || name > 0xffff) fail('rsrc_id_partition');
      if (name <= prevId) fail('rsrc_id_order');
      prevId = name;
    }
    const targetOff = target & 0x7fffffff;
    if (targetOff % 4 || targetOff + 16 > rsrcSize) fail('rsrc_target');
    out.push({ name, isNamed, target,
      isDir: !!(target & 0x80000000), targetOff });
  }
  return out;
}

function parseCertTable(buf, certOff, certSize, sizeOfHeaders) {
  if (!certOff && !certSize) return false;
  if (!certOff || !certSize) fail('cert_half');
  if (certOff % 8 || certSize % 8 || certSize < 8) fail('cert_align');
  if (certOff < sizeOfHeaders) fail('cert_in_headers');
  range(buf, certOff, certSize, 'cert_bounds');
  let p = certOff, signed = false;
  const end = certOff + certSize;
  while (p < end) {
    if (p + 8 > end) fail('cert_entry_bounds');
    const len = u32(buf, p);
    const revision = u16(buf, p + 4), certType = u16(buf, p + 6);
    if (len < 8 || p + align8(len) > end) fail('cert_length');
    if (revision !== 0x0200) fail('cert_revision');
    if (certType !== 0x0002) fail('cert_type');
    zeroPad(buf, p + len, p + align8(len), 'cert_pad');
    signed = true;
    p += align8(len);
  }
  if (p !== end || !signed) fail('cert_chain');
  return true;
}

function parsePeIdentity(buf) {
  if (!Buffer.isBuffer(buf) || buf.length < 512) fail('too_small');
  if (buf[0] !== 0x4d || buf[1] !== 0x5a) fail('no_mz');
  const peOff = u32(buf, 0x3c);
  if (peOff < 64 || peOff % 4 || peOff + 24 > buf.length) fail('pe_offset');
  if (buf.toString('latin1', peOff, peOff + 4) !== 'PE\0\0') fail('no_pe_sig');
  const coff = peOff + 4;
  const numSections = u16(buf, coff + 2);
  const optSize = u16(buf, coff + 16);
  const opt = coff + 20;
  if (numSections < 1 || numSections > 96) fail('sections');
  range(buf, opt, optSize, 'optional_bounds');
  const magic = u16(buf, opt);
  if (magic !== 0x20b && magic !== 0x10b) fail('optional_magic');
  const ddBaseRel = magic === 0x20b ? 112 : 96;
  if (optSize < ddBaseRel + 4) fail('optional_size');
  const numDirs = u32(buf, opt + ddBaseRel - 4);
  if (numDirs < 5 || numDirs > 16 ||
      ddBaseRel + numDirs * 8 > optSize) fail('data_dirs');
  const ddBase = opt + ddBaseRel;
  const sizeOfHeaders = u32(buf, opt + 60);
  const secBase = opt + optSize;
  if (secBase + numSections * 40 > sizeOfHeaders ||
      sizeOfHeaders > buf.length) fail('headers_size');
  const rsrcRva = u32(buf, ddBase + 2 * 8);
  const rsrcSize = u32(buf, ddBase + 2 * 8 + 4);
  const certOff = u32(buf, ddBase + 4 * 8);
  const certSize = u32(buf, ddBase + 4 * 8 + 4);
  if (!rsrcRva || !rsrcSize) fail('no_resource_dir');
  const signed = parseCertTable(buf, certOff, certSize, sizeOfHeaders);
  const sections = [];
  for (let i = 0; i < numSections; i++) {
    const s = secBase + i * 40;
    const vSize = u32(buf, s + 8), vAddr = u32(buf, s + 12);
    const rawSize = u32(buf, s + 16), rawPtr = u32(buf, s + 20);
    if (!vAddr) fail('section_vaddr');
    if (rawSize) {
      if (rawPtr < sizeOfHeaders) fail('section_raw_in_headers');
      range(buf, rawPtr, rawSize, 'section_raw_bounds');
    }
    sections.push({ vSize, vAddr, rawSize, rawPtr,
      vSpan: Math.max(vSize, rawSize) });
  }
  for (let i = 0; i < sections.length; i++) {
    for (let j = i + 1; j < sections.length; j++) {
      const a = sections[i], b = sections[j];
      if (a.vAddr < b.vAddr + b.vSpan && b.vAddr < a.vAddr + a.vSpan) {
        fail('section_virtual_overlap');
      }
      if (a.rawSize && b.rawSize &&
          a.rawPtr < b.rawPtr + b.rawSize &&
          b.rawPtr < a.rawPtr + a.rawSize) fail('section_raw_overlap');
    }
  }
  /* RVA 必须完整落在某节原始数据内(不用 vSize 零填充区)。 */
  function rvaToOff(rva, size) {
    for (const s of sections) {
      if (rva >= s.vAddr && rva + size <= s.vAddr + s.rawSize &&
          rva - s.vAddr + size <= s.rawSize) {
        return s.rawPtr + (rva - s.vAddr);
      }
    }
    fail('rva_unmapped');
  }
  const rsrcOff = rvaToOff(rsrcRva, rsrcSize);
  const level1 = resourceLevel(buf, rsrcOff, 0, rsrcSize);
  const verEntries = level1.filter(e => !e.isNamed && e.name === 16);
  if (verEntries.length !== 1 || !verEntries[0].isDir) fail('rt_version');
  const level2 = resourceLevel(buf, rsrcOff,
    verEntries[0].targetOff, rsrcSize);
  if (level2.length !== 1 || !level2[0].isDir) fail('rt_version_name');
  const level3 = resourceLevel(buf, rsrcOff,
    level2[0].targetOff, rsrcSize);
  if (level3.length !== 1 || level3[0].isDir) fail('rt_version_lang');
  const dataEntry = rsrcOff + level3[0].targetOff;
  const dataRva = u32(buf, dataEntry), dataSize = u32(buf, dataEntry + 4);
  if (u32(buf, dataEntry + 12) !== 0) fail('version_data_reserved');
  if (!dataSize || dataSize > 1024 * 1024) fail('version_data_size');
  if (dataRva < rsrcRva || dataRva + dataSize > rsrcRva + rsrcSize) {
    fail('version_data_outside_rsrc');
  }
  const vi = parseVersionInfo(buf, rvaToOff(dataRva, dataSize), dataSize);
  const fileVersion = vi.strings.FileVersion || '';
  const productName = vi.strings.ProductName || '';
  if (!/^\d+\.\d+\.\d+(\.\d+)?$/.test(fileVersion)) fail('no_file_version');
  if (!productName) fail('no_product_name');
  const norm = v => v.replace(/(\.0)+$/, '');
  if (norm(fileVersion) !== norm(vi.fixedVersion)) {
    fail('version_fixed_mismatch');
  }
  return { fileVersion, fixedVersion: vi.fixedVersion,
    productVersion: vi.productVersion, productName,
    companyName: vi.strings.CompanyName || '',
    signed, certSize: signed ? certSize : 0 };
}

module.exports = { parsePeIdentity };
