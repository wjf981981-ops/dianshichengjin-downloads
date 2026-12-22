// 用 main.js 里修好的 cmpVer + 增量链判定, 对线上双镜像清单实跑
import fs from 'fs';
const main = fs.readFileSync(process.env.HOME + '/workspace/.dscj-build/app/main.js', 'utf8');
const cmpSrc = main.match(/function cmpVer[\s\S]*?\n}/)[0];
const cmpVer = eval('(' + cmpSrc.replace('function cmpVer', 'function') + ')');
console.log('cmpVer NaN guard:', cmpVer('1.0.x', '1.0.89') < 0 ? 'PASS' : 'FAIL');
for (const url of ['https://dianshichengjin-downloads.pages.dev/updates/pc/',
                   'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/pc/']) {
  const data = await (await fetch(url + 'releases.win.json')).json();
  const vers = data.Assets.map(a => a.Version).sort(cmpVer);
  const latest = vers[vers.length - 1];
  const deltas = new Set(data.Assets.filter(a => a.Type === 'Delta').map(a => a.Version));
  console.log('\n源:', url, '最新:', latest);
  for (const cur of ['1.0.56','1.0.57','1.0.72','1.0.74','1.0.85','1.0.88','1.0.89']) {
    let chainOk = true;
    const cp = cur.split('.').map(Number), lp = latest.split('.').map(Number);
    if (cp[0] === lp[0] && cp[1] === lp[1]) {
      for (let n = cp[2] + 1; n <= lp[2]; n++) if (!deltas.has(cp[0] + '.' + cp[1] + '.' + n)) chainOk = false;
    } else if (cmpVer(latest, cur) > 0) chainOk = false;
    const has = cmpVer(latest, cur) > 0;
    console.log(` 当前 ${cur}: ${!has ? '已最新' : chainOk ? '增量链完整,可在线升' : '链断->引导下载安装包(旧逻辑:下全量包404失败)'}`);
  }
  // 全量包可达性实测
  const full = data.Assets.find(a => a.Version === latest && a.Type === 'Full');
  const r = await fetch(url + full.FileName, { method: 'HEAD' });
  console.log(' 全量包', full.FileName, full.Size, '字节 HEAD:', r.status);
}
