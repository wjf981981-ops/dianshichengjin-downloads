'use strict';
/* split-deep: 原 db.js 第13-54行逐字切分 (图片结构校验/哈希/日期) */
const crypto = require('crypto');
const IMG_RE = /^data:image\/(png|jpe?g|gif|webp);base64,([A-Za-z0-9+/=]+)$/;
const IMG_MIN = 2048; // 小于2KB的小图不外置, 免得文件碎片
const IMG_MAX_BYTES = 4 * 1024 * 1024; // T681 单图上限4MB: 前端先缩放压缩, 超限不进库
function __fsc1419(L){
if (!(L.buf[0]===0x89&&L.buf[1]===0x50&&L.buf[2]===0x4e&&L.buf[3]===0x47&&
          L.buf[4]===0x0d&&L.buf[5]===0x0a&&L.buf[6]===0x1a&&L.buf[7]===0x0a)) return {__r:1,v:(false)}
if (L.buf.toString('ascii',12,16) !== 'IHDR') return {__r:1,v:(false)}
L.tail=(L.buf.slice(Math.max(0, L.buf.length - 64)));
L.i=(L.tail.indexOf(Buffer.from([0x49,0x45,0x4e,0x44,0xae,0x42,0x60,0x82])));
if (L.i < 0) return {__r:1,v:(false)}
}
function __fsc1420(L){
for (L.j=(L.i + 8); L.j < L.tail.length; L.j++) if (L.tail[L.j] !== 0 && L.tail[L.j] !== 0x0a && L.tail[L.j] !== 0x0d && L.tail[L.j] !== 0x20) return {__r:1,v:(false)}
return {__r:1,v:(true)}
}
function __fsc1424(L){
if (!L.buf || L.buf.length < 12) return {__r:1,v:(false)}
if(L.ext === 'png'){var __fshs1422=[__fsc1419,__fsc1420],__fso1421=null;for(var __fsi1423=0;__fsi1423<__fshs1422.length;__fsi1423++){__fso1421=__fshs1422[__fsi1423](L);if(__fso1421)break}if(__fso1421){if(__fso1421.__r)return __fso1421;}}
}
function __fsc1425(L){
if (L.ext === 'jpeg') {
    if (!(L.buf[0]===0xff&&L.buf[1]===0xd8&&L.buf[2]===0xff)) return {__r:1,v:(false)}
    // 须有 EOI(FFD9); 容忍动态照片等在 EOI 后附加数据, 截断图无 EOI 被拒
    for (L.i=(L.buf.length - 2); L.i >= 2; L.i--) if (L.buf[L.i]===0xff&&L.buf[L.i+1]===0xd9) return {__r:1,v:(true)}
    return {__r:1,v:(false)}
  }
if (L.ext === 'gif') {
    if (!/^GIF8[79]a$/.test(L.buf.toString('ascii',0,6))) return {__r:1,v:(false)}
    let end = L.buf.length - 1;
    while (end > 0 && L.buf[end] === 0) end--;
    return {__r:1,v:(L.buf[end] === 0x3b)} // GIF trailer
  }
}
function __fsc1426(L){
if (L.ext === 'webp') {
    if (!(L.buf.toString('ascii',0,4)==='RIFF'&&L.buf.toString('ascii',8,12)==='WEBP')) return {__r:1,v:(false)}
    const riffSize = L.buf.readUInt32LE(4);
    return {__r:1,v:(Math.abs(riffSize + 8 - L.buf.length) <= 1)} // RIFF 尺寸与实际长度自洽(容忍奇数填充)
  }
return {__r:1,v:(false)}
}
function imgMagicOk(buf,ext){var L={__this:this,__args:arguments};L.buf=buf;L.ext=ext;var __hs=[__fsc1424,__fsc1425,__fsc1426];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}

function __fsc1418(L){
return {__r:1,v:(crypto.createHash('sha256').update(L.buf).digest('hex'))}
}
function sha256(buf){var L={__this:this,__args:arguments};L.buf=buf;var __hs=[__fsc1418];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
function __fsc1417(L){
L.d = L.d || new Date();
L.p=(n => String(n).padStart(2, '0'));
return {__r:1,v:(L.d.getFullYear() + '-' + L.p(L.d.getMonth() + 1) + '-' + L.p(L.d.getDate()))}
}
function todayStr(d){var L={__this:this,__args:arguments};L.d=d;var __hs=[__fsc1417];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](L);if(__o&&__o.__r)return __o.v}}
module.exports = { IMG_RE, IMG_MIN, IMG_MAX_BYTES, imgMagicOk, sha256, todayStr };
