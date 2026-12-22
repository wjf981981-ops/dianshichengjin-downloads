// 线上镜像可下载实测(只读): 清单/增量/全量/热包/setup清单/Setup分片
const bases = [
  'https://dianshichengjin-downloads.pages.dev/updates/pc/',
  'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/pc/'
];
const files = ['releases.win.json',
  'DianshichengjinPC-1.0.89-delta.nupkg', 'DianshichengjinPC-1.0.89-full.nupkg',
  'hot/hot.json', 'hot/index-1.0.91.html.gz', 'setup.json'];
for (const b of bases) for (const f of files) {
  const u = b + f;
  try {
    const r = await fetch(u, { headers: { Range: 'bytes=0-1023' }, signal: AbortSignal.timeout(25000) });
    let n = 0;
    if (r.body) { const rd = r.body.getReader(); const c = await rd.read(); n = c.value ? c.value.length : 0; await rd.cancel(); }
    console.log(r.status, 'firstChunk=' + n, 'len=' + (r.headers.get('content-length') || '-'), u);
  } catch (e) { console.log('ERR', String(e.message || e), u); }
}
for (const u of [
  'https://dianshichengjin-downloads.pages.dev/',
  'https://cdn.jsdelivr.net/gh/wjf981981-ops/dianshichengjin-downloads@main/pc/DianshichengjinPC-1.0.89-Setup.exe.part000',
  'https://cdn.jsdelivr.net/gh/wjf981981-ops/dianshichengjin-downloads@main/pc/DianshichengjinPC-1.0.89-Setup.exe.part017']) {
  try {
    const r = await fetch(u, { headers: { Range: 'bytes=0-1023' }, signal: AbortSignal.timeout(25000) });
    let n = 0;
    if (r.body) { const rd = r.body.getReader(); const c = await rd.read(); n = c.value ? c.value.length : 0; await rd.cancel(); }
    console.log(r.status, 'firstChunk=' + n, u);
  } catch (e) { console.log('ERR', String(e.message || e), u); }
}
