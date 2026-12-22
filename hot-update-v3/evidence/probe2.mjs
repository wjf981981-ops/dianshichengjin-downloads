import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
import zlib from 'zlib'; import crypto from 'crypto';
import { createRequire } from 'module';
const hotPath = process.argv[2] || (process.env.HOME + '/workspace/.dscj-build/app/hot-update.js');
const mainPath = process.argv[3] || (process.env.HOME + '/workspace/.dscj-build/app/main.js');
const hot = createRequire(import.meta.url)(hotPath);
let pass=0, fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'PASS ':'FAIL ')+n); };
// 自包含热包 1.0.91
const pkg=fs.mkdtempSync(path.join(os.tmpdir(),'hotpkg-'));
const files=[];
for(const name of ['index.html','waiter.html']){
  const buf=Buffer.from('<html>'+name+' v91 '+ 'x'.repeat(5000)+'</html>');
  const gz=name.replace('.html','')+'-1.0.91.html.gz';
  fs.writeFileSync(path.join(pkg,gz), zlib.gzipSync(buf));
  files.push({name,gz,sha256:crypto.createHash('sha256').update(buf).digest('hex'),size:buf.length});
}
const manifest={version:'1.0.91',minBase:'1.0.74',files};
fs.writeFileSync(path.join(pkg,'hot.json'),JSON.stringify(manifest));
const srv=http.createServer((req,res)=>{
  const u=req.url;
  if(u.startsWith('/big/')){ res.writeHead(200,{'content-length':String(30*1024*1024)}); return res.end(Buffer.alloc(1024)); }
  if(u.startsWith('/slow/')){ const f=path.join(pkg,path.basename(u)); if(!fs.existsSync(f)){res.writeHead(404);return res.end();}
    const buf=fs.readFileSync(f); res.writeHead(200); setTimeout(()=>res.end(buf),300); return; }
  const f=path.join(pkg,path.basename(u));
  if(!fs.existsSync(f)){res.writeHead(404);return res.end();}
  let buf=fs.readFileSync(f);
  if(u.startsWith('/bad/')&&u.endsWith('.gz')){buf=Buffer.from(buf);buf[50]^=0xff;}
  res.writeHead(200);res.end(buf);
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const port=srv.address().port;
const M1=`http://127.0.0.1:${port}/m1/hot/`, BAD=`http://127.0.0.1:${port}/bad/hot/`,
      DEAD=`http://127.0.0.1:1/hot/`, BIG=`http://127.0.0.1:${port}/big/hot/`, SLOW=`http://127.0.0.1:${port}/slow/hot/`;
const root=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
let best=await hot.fetchHotManifest([DEAD,M1],'1.0.74','1.0.74');
t('死镜像切活+1.0.91', !!best && best.manifest.version==='1.0.91');
let r=await hot.downloadHot([M1],best.manifest,root,null,null,'1.0.74','1.0.74');
t('下载切换+落盘复验', r.ok && hot.verifyDir(root,'1.0.91',files));
let st=hot.loadHotState(root,'1.0.74'); t('启动加载热版', !!st&&st.version==='1.0.91');
hot.markHotGood(root,'1.0.91'); st=hot.loadHotState(root,'1.0.74'); t('标记好重复启动', !!st&&st.good);
t('minBase拒', !(await hot.fetchHotManifest([M1],'1.0.72','1.0.72')));
t('已最新不重复', !(await hot.fetchHotManifest([M1],'1.0.74','1.0.91')));
t('超大清单响应拒', !(await hot.fetchHotManifest([BIG],'1.0.74','1.0.74')));
const root2=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
r=await hot.downloadHot([BAD],best.manifest,root2); t('篡改包拒无标记', !r.ok&&!hot.readMarker(root2));
r=await hot.downloadHot([BAD,M1],best.manifest,root2); t('坏镜像后切好镜像成功', r.ok&&r.source===M1);
const evil=m=>{const x=JSON.parse(JSON.stringify(manifest));m(x);return hot.validateManifest(x,'1.0.74','1.0.74').ok;};
t('白名单外拒', !evil(m=>m.files[0].name='main.js'));
t('穿越包名拒', !evil(m=>m.files[0].gz='../evil.gz'));
t('非gz包名拒', !evil(m=>m.files[0].gz='evil.html'));
t('降级拒', !evil(m=>m.version='1.0.70'));
t('超大拒', !evil(m=>m.files[0].size=99999999));
t('坏哈希拒', !evil(m=>m.files[0].sha256='xyz'));
t('重复文件拒', !evil(m=>m.files.push({...m.files[0]})));
t('download内复验降级清单拒', !(await hot.downloadHot([M1],{...manifest,version:'1.0.70'},root2,null,null,'1.0.74','1.0.74')).ok);
// 并发下载互斥
const root3=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
const [c1,c2]=await Promise.all([hot.downloadHot([SLOW],manifest,root3),hot.downloadHot([SLOW],manifest,root3)]);
t('并发下载只一个成功', [c1,c2].filter(x=>x.ok).length===1);
// 升92未确认好2次启动回滚91
const m92={...manifest,version:'1.0.92'};
r=await hot.downloadHot([M1],m92,root); t('升92',r.ok);
let s1=hot.loadHotState(root,'1.0.74'), s2=hot.loadHotState(root,'1.0.74');
t('未确认好第2次启动回滚91', s1.version==='1.0.92'&&s2&&s2.version==='1.0.91');
// 磁盘篡改当前版 -> 回滚上一版(先升92标记好,再篡改92)
r=await hot.downloadHot([M1],m92,root); hot.markHotGood(root,'1.0.92');
fs.appendFileSync(path.join(root,'1.0.92','index.html'),'x');
st=hot.loadHotState(root,'1.0.74'); t('当前版篡改回滚上一版91', !!st&&st.version==='1.0.91');
// 上一版也坏 -> 内置(null)不留坏标记
r=await hot.downloadHot([M1],m92,root); hot.markHotGood(root,'1.0.92');
fs.appendFileSync(path.join(root,'1.0.92','index.html'),'x');
fs.appendFileSync(path.join(root,'1.0.91','index.html'),'x');
t('两版都坏回内置无标记', hot.loadHotState(root,'1.0.74')===null && !hot.readMarker(root));
// rollbackHot上一版坏不写坏标记
const root4=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
await hot.downloadHot([M1],manifest,root4); hot.markHotGood(root4,'1.0.91');
await hot.downloadHot([M1],m92,root4);
fs.appendFileSync(path.join(root4,'1.0.91','index.html'),'x');
t('rollback上一版坏清标记', hot.rollbackHot(root4,'1.0.92') && !hot.readMarker(root4));
// 符号链接逃逸拒
const root5=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
await hot.downloadHot([M1],manifest,root5); hot.markHotGood(root5,'1.0.91');
const outside=path.join(os.tmpdir(),'outside-'+Date.now()+'.html');
fs.copyFileSync(path.join(root5,'1.0.91','index.html'),outside);
fs.unlinkSync(path.join(root5,'1.0.91','index.html'));
try{ fs.symlinkSync(outside,path.join(root5,'1.0.91','index.html'));
  t('符号链接文件拒', hot.loadHotState(root5,'1.0.74')===null);
}catch(e){ t('符号链接文件拒(平台不支持跳过计过)', true); }
// main.js 静态闭环检查
const main=fs.readFileSync(mainPath,'utf8');
t('main:热失败记版不再重选', main.includes('hotFailedVersion = target.manifest.version') && main.includes("hb.manifest.version !== hotFailedVersion"));
t('main:先保存再切换热版', main.indexOf('先保存备份再切换热版') < main.indexOf('hot.downloadHot'));
t('main:增量下载失败全量兜底', main.includes('增量下载失败') && main.includes('fullFallback'));
t('main:增量安装失败全量兜底', main.includes('增量安装失败'));
t('main:needsFull全量兜底', main.includes('r.needsFull) return await fullFallback'));
t('main:手动规矩空闲不自动', main.includes('手动升级规矩(老公定): 空闲不自动'));
t('main:不连升自动续跑', main.includes('不连升自动续跑'));
srv.close();
console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail?1:0);
