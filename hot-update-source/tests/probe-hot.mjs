import http from 'http'; import fs from 'fs'; import path from 'path'; import os from 'os';
import { createRequire } from 'module';
const hot = createRequire(import.meta.url)(process.env.HOME + '/workspace/.dscj-build/app/hot-update.js');
let pass=0, fail=0; const t=(n,c)=>{ c?pass++:fail++; console.log((c?'PASS ':'FAIL ')+n); };
// 本地双镜像: /m1/hot/ 正常, /bad/hot/ 篡改包
const pkg='/tmp/hotpkg';
const srv=http.createServer((req,res)=>{
  const u=req.url; let f=null;
  if(u.startsWith('/m1/hot/')) f=path.join(pkg,path.basename(u));
  else if(u.startsWith('/bad/hot/')) f=path.join(pkg,path.basename(u));
  if(!f||!fs.existsSync(f)){res.writeHead(404);return res.end();}
  let buf=fs.readFileSync(f);
  if(u.startsWith('/bad/')&&u.endsWith('.gz')){buf=Buffer.from(buf);buf[100]^=0xff;}
  res.writeHead(200);res.end(buf);
});
await new Promise(r=>srv.listen(0,'127.0.0.1',r));
const port=srv.address().port;
const M1=`http://127.0.0.1:${port}/m1/hot/`, BAD=`http://127.0.0.1:${port}/bad/hot/`, DEAD=`http://127.0.0.1:1/hot/`;
const root=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
// 1 旧版1.0.74直跳1.0.91(跳过增量链17版)
let best=await hot.fetchHotManifest([DEAD,M1],'1.0.74','1.0.74');
t('死镜像自动切活镜像+查到1.0.91', !!best && best.manifest.version==='1.0.91');
let r=await hot.downloadHot([M1],best.manifest,root);
t('下载切换成功', r.ok);
let st=hot.loadHotState(root,'1.0.74');
t('启动加载热版index', !!st && st.version==='1.0.91' && fs.existsSync(st.indexPath) && !!st.waiterPath);
hot.markHotGood(root,'1.0.91');
st=hot.loadHotState(root,'1.0.74');
t('标记好后重复启动仍用热版', !!st && st.good);
// 2 底包太旧(minBase)拒绝, 走全量兜底
t('底包1.0.72<minBase拒绝', !(await hot.fetchHotManifest([M1],'1.0.72','1.0.72')));
// 3 已是该版不重复下
t('当前已1.0.91不重复', !(await hot.fetchHotManifest([M1],'1.0.74','1.0.91')));
// 4 篡改包哈希不符, 不切换
const root2=fs.mkdtempSync(path.join(os.tmpdir(),'hot-'));
r=await hot.downloadHot([BAD],best.manifest,root2);
t('篡改包被拒且无标记', !r.ok && !hot.readMarker(root2));
// 5 恶意清单
const evil=(mut)=>{const m=JSON.parse(JSON.stringify(best.manifest));mut(m);return hot.validateManifest(m,'1.0.74','1.0.74').ok;};
t('白名单外main.js拒', !evil(m=>m.files[0].name='main.js'));
t('路径穿越包名拒', !evil(m=>m.files[0].gz='../evil.gz'));
t('降级版拒', !evil(m=>m.version='1.0.70'));
t('超大文件拒', !evil(m=>m.files[0].size=99999999));
t('坏哈希拒', !evil(m=>m.files[0].sha256='xyz'));
// 6 新版启动失败2次自动回滚上一版
const m92=JSON.parse(JSON.stringify(best.manifest)); m92.version='1.0.92';
r=await hot.downloadHot([M1],m92,root); // 同文件内容, 版本号92
t('升1.0.92切换', r.ok);
let s1=hot.loadHotState(root,'1.0.74'), s2=hot.loadHotState(root,'1.0.74'), s3=hot.loadHotState(root,'1.0.74');
t('未确认好启动3次回滚1.0.91', s1.version==='1.0.92' && s2.version==='1.0.92' && s3 && s3.version==='1.0.91');
// 7 取消撤销
r=await hot.downloadHot([M1],m92,root);
t('rollbackHot撤销回1.0.91', r.ok && hot.rollbackHot(root,'1.0.92') && hot.readMarker(root).version==='1.0.91');
// 8 磁盘文件被改坏, 启动复验失败清掉用内置
fs.appendFileSync(path.join(root,'1.0.91','index.html'),'x');
t('磁盘篡改启动复验拒绝', hot.loadHotState(root,'1.0.74')===null);
srv.close();
console.log(`\n${pass} pass / ${fail} fail`);
process.exit(fail?1:0);
