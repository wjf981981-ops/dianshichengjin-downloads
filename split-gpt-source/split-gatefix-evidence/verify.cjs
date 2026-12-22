const fs=require('fs'),path=require('path'),vm=require('vm');
let allPass=true;
for(const ed of ['luxury','classic','android']){
  const APP=path.join(__dirname,'dist',ed,'app');let pass=0,fail=0;const fails=[];
  const ok=(n,c,x)=>{c?pass++:(fail++,fails.push(n+':'+JSON.stringify(x||'').slice(0,200)))};
  const walk=(d,o=[])=>{for(const n of fs.readdirSync(d)){const p=path.join(d,n);fs.statSync(p).isDirectory()?walk(p,o):o.push(p)}return o};
  const js=walk(APP).filter(f=>f.endsWith('.js'));let syn=[];
  for(const f of js){try{new vm.Script(fs.readFileSync(f,'utf8'))}catch(e){syn.push(path.relative(APP,f))}}
  ok('syntax '+js.length,syn.length===0,syn);
  const loader=fs.readFileSync(path.join(APP,'renderer/app/loader.js'),'utf8');
  const mods=[...loader.match(/var MODULES=\[(.*?)\];/s)[1].matchAll(/"([^"]+)"/g)].map(x=>x[1]);
  ok('loader '+mods.length,mods.length===146&&mods.every(m=>fs.existsSync(path.join(APP,'renderer',m))),mods.filter(m=>!fs.existsSync(path.join(APP,'renderer',m))));
  const html=fs.readFileSync(path.join(APP,'renderer/index.html'),'utf8');
  ok('edition flag',html.includes('__DSCJ_EDITION__="'+ed+'"'));
  if(ed!=='luxury')ok('hide13+noeffects',html.includes('__DSCJ_HIDE13__')&&html.includes('__DSCJ_NO_EFFECTS__=true'));
  else ok('luxury no hide',!html.includes('__DSCJ_HIDE13__'));
  const alljs=js.map(f=>fs.readFileSync(f,'utf8')).join('\n');
  ok('md5hex single def',(alljs.match(/function md5hex\(/g)||[]).length===1);
  ok('md5hexPrint def',(alljs.match(/function md5hexPrint\(/g)||[]).length===1);
  console.log(ed,pass+'/'+(pass+fail),fails.join(' | '));
  if(fail)allPass=false;
}
console.log(allPass?'VERIFY PASS':'VERIFY FAIL');process.exit(allPass?0:1);
