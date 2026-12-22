'use strict';
/* split-deep: 原 db.js 第13-54行逐字切分 (图片结构校验/哈希/日期) */
const crypto = require('crypto');
const IMG_RE = /^data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
const IMG_MIN = 2048; // 小于2KB的小图不外置, 免得文件碎片
const IMG_MAX_BYTES = 4 * 1024 * 1024; // T681 单图上限4MB: 前端先缩放压缩, 超限不进库
function imgMagicOk(buf, ext) { // T680 内容校验: 魔数+结构完整(头尾), 魔数对的垃圾/截断图不进库
  if (!buf || buf.length < 12) return false;
  if (ext === 'png') {
    if (!(buf[0]===0x89&&buf[1]===0x50&&buf[2]===0x4e&&buf[3]===0x47&&
          buf[4]===0x0d&&buf[5]===0x0a&&buf[6]===0x1a&&buf[7]===0x0a)) return false;
    if (buf.toString('ascii',12,16) !== 'IHDR') return false;
    // IEND 块须在文件尾部(容忍尾随空白/零填充)
    const tail = buf.slice(Math.max(0, buf.length - 64));
    const i = tail.indexOf(Buffer.from([0x49,0x45,0x4e,0x44,0xae,0x42,0x60,0x82]));
    if (i < 0) return false;
    for (let j = i + 8; j < tail.length; j++) if (tail[j] !== 0 && tail[j] !== 0x0a && tail[j] !== 0x0d && tail[j] !== 0x20) return false;
    return true;
  }
  if (ext === 'jpeg') {
    if (!(buf[0]===0xff&&buf[1]===0xd8&&buf[2]===0xff)) return false;
    // 须有 EOI(FFD9); 容忍动态照片等在 EOI 后附加数据, 截断图无 EOI 被拒
    for (let i = buf.length - 2; i >= 2; i--) if (buf[i]===0xff&&buf[i+1]===0xd9) return true;
    return false;
  }
  if (ext === 'gif') {
    if (!/^GIF8[79]a$/.test(buf.toString('ascii',0,6))) return false;
    let end = buf.length - 1;
    while (end > 0 && buf[end] === 0) end--;
    return buf[end] === 0x3b; // GIF trailer
  }
  if (ext === 'webp') {
    if (!(buf.toString('ascii',0,4)==='RIFF'&&buf.toString('ascii',8,12)==='WEBP')) return false;
    const riffSize = buf.readUInt32LE(4);
    return Math.abs(riffSize + 8 - buf.length) <= 1; // RIFF 尺寸与实际长度自洽(容忍奇数填充)
  }
  return false;
}

function sha256(buf) { return crypto.createHash('sha256').update(buf).digest('hex'); }
function todayStr(d) {
  d = d || new Date();
  const p = n => String(n).padStart(2, '0');
  return d.getFullYear() + '-' + p(d.getMonth() + 1) + '-' + p(d.getDate());
}
module.exports = { IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr };
