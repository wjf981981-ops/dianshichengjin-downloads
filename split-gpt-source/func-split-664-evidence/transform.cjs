'use strict';
const fs=require('fs'),path=require('path');
const E=require('./engine.cjs');
const ROOT=path.join(__dirname,'app');
const merges=JSON.parse(fs.readFileSync(path.join(__dirname,'merges.json'),'utf8'));
const base=JSON.parse(fs.readFileSync('/home/hatch/workspace/proactivity/code-size-gate/staging/split-gpt-source/code-size-gate/CODE_SIZE_BASELINE.json','utf8')).functions;
const stats={switchDone:[],switchFail:[],dataDone:[],dataFail:[],cases:0,handlers:0};
function eachWithParent(n,parent,anc,fn){if(!n||typeof n.type!=='string')return;fn(n,parent,anc);
  for(const k in n){if(k==='start'||k==='end')continue;const v=n[k];
    if(Array.isArray(v))v.forEach(c=>{if(c&&typeof c.type==='string')eachWithParent(c,n,anc.concat([n]),fn)});
    else if(v&&typeof v==='object'&&typeof v.type==='string')eachWithParent(v,n,anc.concat([n]),fn)}}
function isTarget(rel,name){
  if(!name)return false;
  if(/^handle\w*Act$/.test(name))return 'switch';
  if(rel.startsWith('database/'))return 'data';
  if(/^(v[A-Z]|rep)/.test(name))return 'data';
  return false;
}
function endsWithExit(stmt){
  if(!stmt)return false;
  if(['BreakStatement','ReturnStatement','ThrowStatement','ContinueStatement'].includes(stmt.type))return true;
  if(stmt.type==='BlockStatement')return endsWithExit(stmt.body[stmt.body.length-1]);
  return false;
}
function transformSwitch(src,fn,rel,fileHelpers){
  const body=fn.body.body;
  const swIdx=body.findIndex(s=>s.type==='SwitchStatement');
  if(swIdx<0)throw new Error('no switch');
  const sw=body[swIdx];
  const pre=body.slice(0,swIdx),post=body.slice(swIdx+1);
  const own=E.collectLocals(fn);
  // shared var names across cases -> dispatcher L
  const caseVarNames=new Set();
  for(const cs of sw.cases)for(const s of cs.consequent)
    E.walkAll(s,n=>{if(E.isFn(n))return;});
  (function scan(n){if(!n||typeof n.type!=='string')return;if(E.isFn(n))return;
    if(n.type==='VariableDeclaration'&&n.kind==='var')n.declarations.forEach(d=>E.boundNames(d.id,caseVarNames));
    for(const k in n){const v=n[k];if(Array.isArray(v))v.forEach(scan);else if(v&&typeof v==='object')scan(v)}})(sw);
  caseVarNames.forEach(x=>own.add(x));
  const tableName='__T_'+fn.id.name;
  const paramNames=[];fn.params.forEach(p=>E.boundNames(p).forEach(x=>paramNames.push(x)));
  const paramsText=fn.params.map(p=>src.slice(p.start,p.end)).join(',');
  // resolve next non-empty case
  const nonEmpty=sw.cases.map((c,i)=>c.consequent.length?i:-1);
  function nextNonEmpty(i){for(let j=i+1;j<sw.cases.length;j++)if(sw.cases[j].consequent.length)return j;return -1}
  const assignments=[];const aliases=[];
  sw.cases.forEach((cs,i)=>{
    stats.cases++;
    const key=cs.test?cs.test.value:'__default';
    if(!cs.consequent.length){
      const nx=nextNonEmpty(i);
      aliases.push({key,next:nx>=0?(sw.cases[nx].test?sw.cases[nx].test.value:'__default'):null});
      return;
    }
    stats.handlers++;
    const fakeFn={type:'FunctionExpression',id:null,params:fn.params,body:{type:'BlockStatement',body:cs.consequent},async:fn.async,generator:false,start:cs.start,end:cs.end};
    const handlerOwn=E.collectLocals(fakeFn);
    // var names shared via dispatcher L, unless param
    for(const v of caseVarNames)if(!paramNames.includes(v))handlerOwn.delete(v);
    const outer=new Map();
    for(const name of own)if(!paramNames.includes(name))outer.set(name,'L.__up.');
    const dispName=E.freshName({src},'h');
    const fall=!endsWithExit(cs.consequent[cs.consequent.length-1]);
    const nx=nextNonEmpty(i);
    let endReturn='return null;';
    if(fall&&nx>=0){
      const nk=sw.cases[nx].test?sw.cases[nx].test.value:'__default';
      endReturn='return '+tableName+'['+JSON.stringify(nk)+'].call(L.__this,L.__up'+(paramNames.length?','+paramNames.map(p=>'L.'+p).join(','):'')+');';
    }
    E.transformFunction(src,fakeFn,{outer,fileHelpers,fileTag:rel+':'+fn.id.name+':'+key,dispName,nested:true,breakMode:'return',returnObj:true,endReturn,ownOverride:handlerOwn});
    assignments.push(tableName+'['+JSON.stringify(key)+']=function(Lup'+(paramsText?','+paramsText:'')+'){return '+dispName+'(Lup,this,arguments'+(paramNames.length?','+paramNames.join(','):'')+')};');
  });
  for(const a of aliases){
    if(a.next!=null)assignments.push(tableName+'['+JSON.stringify(a.key)+']='+tableName+'['+JSON.stringify(a.next)+'];');
    else assignments.push(tableName+'['+JSON.stringify(a.key)+']=function(){return null};');
  }
  // dispatcher via generic chunking of pre/post + lookup unit
  const env={src,own,outer:new Map(),fileHelpers,fileTag:rel+':'+fn.id.name,breakMode:null,asyncTop:!!fn.async};
  const ctx=E.baseCtx();
  const discText=E.rewriteText(env,sw.discriminant,ctx);
  const lookup='var __h=Object.prototype.hasOwnProperty.call('+tableName+','+discText+')?'+tableName+'['+discText+']:'+tableName+'.__default;'+
    'if(__h){var __o='+(fn.async?'await ':'')+'__h.call(L.__this,L'+(paramNames.length?','+paramNames.map(p=>'L.'+p).join(','):'')+');if(__o&&__o.__r)return __o.v;}';
  const preHelpers=pre.length?E.chunkHelpers(env,E.flattenStmts(pre),ctx):[];
  const postHelpers=post.length?E.chunkHelpers(env,E.flattenStmts(post),ctx):[];
  const init='var L={__this:this,__args:arguments};'+paramNames.map(p=>'L.'+p+'='+p+';').join('');
  let bodyText=init;
  if(preHelpers.length)bodyText+='var __hs=['+preHelpers.join(',')+'];for(var __i=0;__i<__hs.length;__i++){var __o='+(env.asyncTop?'await ':'')+'__hs[__i](L);if(__o&&__o.__r)return __o.v}';
  bodyText+=lookup;
  if(postHelpers.length)bodyText+='var __hs2=['+postHelpers.join(',')+'];for(var __j=0;__j<__hs2.length;__j++){var __o='+(env.asyncTop?'await ':'')+'__hs2[__j](L);if(__o&&__o.__r)return __o.v}';
  const dispatcher=(fn.async?'async ':'')+'function '+fn.id.name+'('+paramsText+'){'+bodyText+'}';
  // table assignments compacted 8 per line
  let tableText='var '+tableName+'=Object.create(null);\n';
  for(let i=0;i<assignments.length;i+=8)tableText+=assignments.slice(i,i+8).join('')+'\n';
  return tableText+dispatcher;
}
function processVirtual(rel,src){
  const ast=E.parse(src);
  const found=[];
  eachWithParent(ast,null,[],(n,parent,anc)=>{
    if(E.isFn(n)&&n.id){
      const cat=isTarget(rel,n.id.name);
      if(cat)found.push({fn:n,cat,anc});
    }
  });
  // outermost only
  const targets=found.filter(t=>!found.some(o=>o!==t&&t.anc.includes(o.fn)));
  if(!targets.length)return null;
  targets.sort((a,b)=>b.fn.start-a.fn.start);
  let out=src;const done=[];
  for(const t of targets){
    const fileHelpers=[];
    let replacement;
    try{
      if(t.cat==='switch')replacement=transformSwitch(src,t.fn,rel,fileHelpers);
      else replacement=E.transformFunction(src,t.fn,{outer:new Map(),fileHelpers,fileTag:rel+':'+t.fn.id.name});
    }catch(e){
      (t.cat==='switch'?stats.switchFail:stats.dataFail).push(rel+':'+t.fn.id.name+' '+e.message);
      continue;
    }
    const helpersText=fileHelpers.length?fileHelpers.join('\n')+'\n':'';
    // find enclosing top-level statement
    const topStmt=t.anc.find(a=>a.type==='Program')?null:t.anc[1]||t.fn;
    // anc[0]=Program, anc[1]=top-level statement (if fn nested deeper, anc[1] is top stmt)
    const stmt=t.anc.length>1?t.anc[1]:t.fn;
    let start,end,text;
    if(stmt===t.fn){start=t.fn.start;end=t.fn.end;text=helpersText+replacement}
    else{
      start=stmt.start;end=stmt.end;
      text=helpersText+src.slice(stmt.start,t.fn.start)+replacement+src.slice(t.fn.end,stmt.end);
    }
    out=out.slice(0,start)+text+out.slice(end);
    done.push(t);
    (t.cat==='switch'?stats.switchDone:stats.dataDone).push(rel+':'+t.fn.id.name);
  }
  if(!done.length)return null;
  E.parse(out); // syntax check, throws -> caller reverts
  return out;
}
function splitIntoParts(text,partCount){
  const ast=E.parse(text);
  const stmts=ast.body;
  const chunks=[];let curStart=0,curLines=0;
  for(let i=0;i<stmts.length;i++){
    const end=i+1<stmts.length?stmts[i+1].start:text.length;
    const seg=text.slice(curStart,end);
    if(curLines>0&&lines(seg)>450){chunks.push(text.slice(curStart,stmts[i].start));curStart=stmts[i].start}
  }
  chunks.push(text.slice(curStart));
  function lines(s){return s.split('\n').length}
  while(chunks.length<partCount)chunks.push('/* func-split: merged into earlier part */\n');
  return chunks;
}
function walkFiles(d){let o=[];for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())o.push(...walkFiles(p));else if(p.endsWith('.js'))o.push(p)}return o}
// merged parts first
const mergedTargets=new Set(merges.map(m=>m.target));
for(const m of merges){
  if(!m.target.endsWith('.js'))continue;
  const pdir=path.join(ROOT,m.target.replace(/\.(js|css)$/,'.parts'));
  const src=m.parts.map(p=>fs.readFileSync(path.join(pdir,p),'utf8')).join('');
  let out=null;
  try{out=processVirtual(m.target,src)}catch(e){console.log('MERGED FAIL',m.target,e.message)}
  if(out&&out!==src){
    const chunks=splitIntoParts(out,m.parts.length);
    if(chunks.length>m.parts.length){console.log('PARTS OVERFLOW',m.target,chunks.length,'>',m.parts.length);continue}
    chunks.forEach((c,i)=>fs.writeFileSync(path.join(pdir,m.parts[i]),c));
    console.log('merged transformed',m.target);
  }
}
for(const f of walkFiles(ROOT)){
  const rel=path.relative(ROOT,f);
  if(rel.includes('.parts/'))continue;
  const src=fs.readFileSync(f,'utf8');
  let out=null;
  try{out=processVirtual(rel,src)}catch(e){console.log('FILE FAIL',rel,e.message)}
  if(out&&out!==src){fs.writeFileSync(f,out);console.log('transformed',rel)}
}
fs.writeFileSync(path.join(__dirname,'logs','transform-stats.json'),JSON.stringify({stats,warnings:E.warnings},null,1));
console.log('switch done',stats.switchDone.length,'fail',stats.switchFail.length);
console.log('data done',stats.dataDone.length,'fail',stats.dataFail.length);
console.log('cases',stats.cases,'handlers',stats.handlers);
console.log('warnings',E.warnings.length);
E.warnings.slice(0,40).forEach(w=>console.log('WARN',w));
stats.switchFail.concat(stats.dataFail).forEach(w=>console.log('FAIL',w));
