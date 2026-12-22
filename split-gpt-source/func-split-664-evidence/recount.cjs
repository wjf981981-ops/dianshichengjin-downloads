const fs=require('fs'),path=require('path');
const E=require('./engine.cjs');
// checker-compatible funcs() from check-code-size.py
function funcs(text){
  const clean=text.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*.*?\*\//gs,"''");
  const out=[];const re=/function\s*([A-Za-z_$][\w$]*)?\s*\([^)]*\)\s*\{/g;let m;
  while((m=re.exec(clean))){
    let depth=1,i=re.lastIndex;
    while(i<clean.length&&depth){depth+=(clean[i]==='{')-(clean[i]==='}');i++}
    const body=clean.slice(m.index,i);
    out.push({name:m[1]||'<anon>',lines:body.split('\n').length,cx:1+((body.match(/\b(if|for|while|case|catch)\b|&&|\|\|/g)||[]).length)});
  }
  return out;
}
function scan(root){
  let files=[];(function walk(d){for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())walk(p);else if(p.endsWith('.js'))files.push(p)}})(root);
  let over=[],total=0,syntaxFail=[];
  for(const f of files){
    const rel=path.relative(root,f),text=fs.readFileSync(f,'utf8');
    if(!rel.includes('.parts/')){try{E.parse(text)}catch(e){syntaxFail.push(rel+': '+e.message)}}
    for(const fn of funcs(text)){total++;if(fn.lines>100||fn.cx>15)over.push({file:rel,...fn})}
  }
  return{files:files.length,total,over,syntaxFail};
}
const before=scan('/home/hatch/workspace/proactivity/split-integrated/app');
const after=scan(path.join(__dirname,'app'));
for(const [label,r] of [['before',before],['after',after]]){
  console.log(label,'files',r.files,'functions',r.total,'over-limit',r.over.length,'syntaxFail',r.syntaxFail.length);
  r.syntaxFail.slice(0,10).forEach(x=>console.log(' SYNTAX',x));
}
const cats={switch:0,data:0,view:0,other:0};
for(const o of after.over){
  if(/^handle\w*Act$/.test(o.name))cats.switch++;
  else if(o.file.startsWith('database/'))cats.data++;
  else if(/^(v[A-Z]|rep)/.test(o.name))cats.view++;
  else cats.other++;
}
console.log('after over by cat',JSON.stringify(cats));
after.over.filter(o=>/^handle\w*Act$/.test(o.name)||o.file.startsWith('database/')||/^(v[A-Z]|rep)/.test(o.name))
  .slice(0,40).forEach(o=>console.log(' RESIDUAL',o.lines,o.cx,o.file,o.name));
fs.writeFileSync(path.join(__dirname,'logs','recount.json'),JSON.stringify({before:{files:before.files,total:before.total,over:before.over.length},after:{files:after.files,total:after.total,over:after.over.length,cats},residual:after.over},null,1));
