const fs=require('fs'),path=require('path');
const E=require('./engine.cjs');
function walk(d){let o=[];for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())o.push(...walk(p));else if(p.endsWith('.js'))o.push(p)}return o}
function originalCases(root){
  const merges=JSON.parse(fs.readFileSync(path.join(__dirname,'merges.json'),'utf8'));
  const map={};
  const consider=(rel,src)=>{let ast;try{ast=E.parse(src)}catch(e){return}
    E.walkAll(ast,n=>{if(n.type==='FunctionDeclaration'&&n.id&&/^handle\w*Act$/.test(n.id.name)){
      const sw=n.body.body.find(s=>s.type==='SwitchStatement');
      if(sw)map[n.id.name]=sw.cases.map(c=>c.test?String(c.test.value):'__default');
    }})};
  for(const f of walk(root)){const rel=path.relative(root,f);if(rel.includes('.parts/'))continue;consider(rel,fs.readFileSync(f,'utf8'))}
  for(const m of merges){if(!m.target.endsWith('.js'))continue;
    const pdir=path.join(root,m.target.replace(/\.(js|css)$/,'.parts'));
    consider(m.target,m.parts.map(p=>fs.readFileSync(path.join(pdir,p),'utf8')).join(''))}
  return map;
}
function tableKeys(root){
  const map={};
  for(const f of walk(root)){
    const src=fs.readFileSync(f,'utf8');
    const re=/__T_(handle\w*Act)\[("(?:[^"\\]|\\.)*")\]=/g;let m;
    while((m=re.exec(src))){(map[m[1]]=map[m[1]]||[]).push(JSON.parse(m[2]))}
  }
  return map;
}
const orig=originalCases('/home/hatch/workspace/proactivity/split-integrated/app');
const after=tableKeys(path.join(__dirname,'app'));
let pass=0,fail=0;
for(const name of Object.keys(orig).sort()){
  const a=orig[name],b=after[name]||[];
  const ok=JSON.stringify([...a].sort())===JSON.stringify([...b].sort());
  console.log(ok?'PASS':'FAIL',name,a.length,b.length);
  ok?pass++:fail++;
}
console.log('TOTAL dispatchers',Object.keys(orig).length,'pass',pass,'fail',fail,
  'cases',Object.values(orig).reduce((s,a)=>s+a.length,0));
process.exit(fail?1:0);
