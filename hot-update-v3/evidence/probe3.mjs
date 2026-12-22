import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os'; import crypto from 'crypto';
import { createRequire } from 'module';
const fbPath = process.argv[2] || (process.env.HOME + '/workspace/.dscj-build/app/setup-fallback.js');
const mainPath = process.argv[3] || (process.env.HOME + '/workspace/.dscj-build/app/main.js');
const fb = createRequire(import.meta.url)(fbPath);
let pass=0, fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'PASS ':'FAIL ')+n); };
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
// 自包含假 Setup 1.0.91, 3 分片
const exe=Buffer.concat([Buffer.from('MZ-fake-setup-'), crypto.randomBytes(300000)]);
const shardBufs=[exe.subarray(0,100000),exe.subarray(100000,200000),exe.subarray(200000)];
const pkg=fs.mkdtempSync(path.join(os.tmpdir(),'setuppkg-'));
let srv, port;
const hits={};
srv=http.createServer((req,res)=>{
  const u=req.url; hits[u]=(hits[u]||0)+1;
  const name=path.basename(u);
  if(u.startsWith('/dead/')){res.writeHead(404);return res.end();}
  const f=path.join(pkg,name);
  if(!fs.existsSync(f)){res.writeHead(404);return res.end();}
  let buf=fs.readFileSync(f);
  if(u.startsWith('/bad/')&&name.includes('.part')){buf=Buffer.from(buf);buf[10]^=0xff;}
  if(req.headers.range){res.writeHead(206,{'content-range':`bytes 0-0/${buf.length}`});return res.end(buf.subarray(0,1));}
  res.writeHead(200,{'content-length':String(buf.length)});res.end(buf);
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r)); port=srv.address().port;
const M1=`http://127.0.0.1:${port}/m1/`, BAD=`http://127.0.0.1:${port}/bad/`, DEAD=`http://127.0.0.1:1/`;
const shards=shardBufs.map((b,i)=>{
  const name=`DianshichengjinPC-1.0.91-Setup.exe.part00${i}`;
  fs.writeFileSync(path.join(pkg,name),b);
  return {name,size:b.length,sha256:sha(b),urls:[BAD+name,M1+name]};
});
const manifest={version:'1.0.91',filename:'DianshichengjinPC-1.0.91-Setup.exe',size:exe.length,sha256:sha(exe),shards};
fs.writeFileSync(path.join(pkg,'setup.json'),JSON.stringify(manifest));
// 镜像可下载探针
t('probeAsset活资产true', await fb.probeAsset(M1+shards[0].name));
t('probeAsset404false', !(await fb.probeAsset(M1+'nope.part000')));
t('probeAsset死镜像false', !(await fb.probeAsset(DEAD+'x')));
// 清单双镜像
let found=await fb.fetchSetupManifest([DEAD,M1+'setup.json']);
t('死镜像切活查到setup清单', !!found&&found.manifest.version==='1.0.91');
t('清单双404返回null落下载页', !(await fb.fetchSetupManifest([M1+'no.json'])));
// 坏镜像逐片切好镜像 + 整包校验
const dest=fs.mkdtempSync(path.join(os.tmpdir(),'setupdl-'));
let r=await fb.downloadSetup(manifest,dest);
t('坏片切好镜像下载合并成功', r.ok&&fs.readFileSync(r.path).equals(exe));
t('整包sha256与清单一致', sha(fs.readFileSync(r.path))===manifest.sha256);
// 已下好整包直接恢复不重下
const hitsBefore={...hits};
r=await fb.downloadSetup(manifest,dest);
t('整包已校验直接恢复不重下', r.ok&&r.resumed&&JSON.stringify(hits)===JSON.stringify(hitsBefore));
// 断点恢复: 删整包+坏一片, 只重下坏片
fs.unlinkSync(r.path);
const shard1=path.join(dest,'1.0.91','shards',shards[1].name);
fs.appendFileSync(shard1,'x');
const m1hits0=hits['/m1/'+shards[0].name]||0, m1hits1=hits['/m1/'+shards[1].name]||0;
r=await fb.downloadSetup(manifest,dest);
t('坏片只重下坏片恢复成功', r.ok&&r.downloadedShards===1&&(hits['/m1/'+shards[0].name]||0)===m1hits0&&(hits['/m1/'+shards[1].name]||0)===m1hits1+1);
// 中断恢复: 分片全坏镜像 -> 失败可恢复标记, 已下分片保留
const dest2=fs.mkdtempSync(path.join(os.tmpdir(),'setupdl-'));
const badOnly=JSON.parse(JSON.stringify(manifest));
badOnly.shards.forEach(s=>s.urls=[BAD+s.name]);
r=await fb.downloadSetup(badOnly,dest2);
t('全坏镜像失败不交付整包', !r.ok&&r.resumable&&!fs.existsSync(path.join(dest2,'1.0.91',manifest.filename)));
r=await fb.downloadSetup(manifest,dest2);
t('恢复后重试成功', r.ok&&fs.readFileSync(r.path).equals(exe));
// 整包哈希不符不交付
const dest3=fs.mkdtempSync(path.join(os.tmpdir(),'setupdl-'));
const wrongWhole={...manifest,sha256:sha(Buffer.from('other'))};
r=await fb.downloadSetup(wrongWhole,dest3);
t('整包哈希不符删包不交付', !r.ok&&!fs.existsSync(path.join(dest3,'1.0.91',manifest.filename)));
// 恶意清单
const evil=m=>{const x=JSON.parse(JSON.stringify(manifest));m(x);return fb.validateSetupManifest(x).ok;};
t('穿越文件名拒', !evil(m=>m.filename='../evil.exe'));
t('非exe拒', !evil(m=>m.filename='evil.bat'));
t('分片和不符拒', !evil(m=>m.size+=1));
t('http外网地址拒', !evil(m=>m.shards[0].urls=['http://example.com/x']));
t('坏分片哈希拒', !evil(m=>m.shards[0].sha256='xyz'));
t('重复分片拒', !evil(m=>m.shards.push({...m.shards[0]})));
t('超大整包拒', !evil(m=>{m.size=999999999;}));
// 并发互斥
const dest4=fs.mkdtempSync(path.join(os.tmpdir(),'setupdl-'));
const [c1,c2]=await Promise.all([fb.downloadSetup(manifest,dest4),fb.downloadSetup(manifest,dest4)]);
t('并发下载只一个成功', [c1,c2].filter(x=>x.ok).length===1);
// main 静态闭环
const main=fs.readFileSync(mainPath,'utf8');
t('main:检查探镜像资产可下载', main.includes('probeAsset(url + need)'));
t('main:资产缺失标记断链', main.includes('if (!assetOk) chainOk = false'));
t('main:全量兜底先分片校验下载', main.includes('downloadSetup(found.manifest')&&main.includes('校验完成，正在打开安装'));
t('main:setup防降级', main.includes('cmpVer(found.manifest.version, currentVersion()) > 0'));
t('main:经典版不下豪华Setup', main.includes('if (setupFb && velopack && win)'));
t('main:兜底失败落下载页', main.includes('shell.openExternal(DOWNLOAD_PAGE)'));
srv.close();
console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail?1:0);
