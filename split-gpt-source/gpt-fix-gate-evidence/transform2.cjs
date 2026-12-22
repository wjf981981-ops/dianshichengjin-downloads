'use strict';
/* Round 2: split ALL remaining over-limit functions (lines>100 or cx>15, checker metric),
   named or anonymous. One target at a time with syntax check; failures blacklisted
   per-function so one bad fn doesn't revert the whole file. Iterate passes. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const E=require('./engine.cjs');
const ROOT=path.join(__dirname,'app');
const merges=JSON.parse(fs.readFileSync(path.join(__dirname,'merges.json'),'utf8'));
const stats={passes:[],done:[],fail:[],skipped:[]};
const blacklist=new Set(); // rel|name|lines|cx|hashprefix
const noRetryFs=new Set(); // rel: __fs helpers make no progress

function eachWithParent(n,parent,anc,fn){if(!n||typeof n.type!=='string')return;fn(n,parent,anc);
  for(const k in n){if(k==='start'||k==='end')continue;const v=n[k];
    if(Array.isArray(v))v.forEach(c=>{if(c&&typeof c.type==='string')eachWithParent(c,n,anc.concat([n]),fn)});
    else if(v&&typeof v==='object'&&typeof v.type==='string')eachWithParent(v,n,anc.concat([n]),fn)}}
function overLimit(src,fn){const s=E.fnSize(src,fn);return s.lines>100||s.cx>15}
function sig(rel,src,fn){const s=E.fnSize(src,fn);
  const h=crypto.createHash('sha256').update(src.slice(fn.start,fn.end)).digest('hex').slice(0,12);
  return rel+'|'+(fn.id?fn.id.name:'<anon>')+'|'+s.lines+'|'+s.cx+'|'+h}
function unsplittable(parent,fn){
  return fn.generator||!fn.body||fn.body.type!=='BlockStatement'||
    (parent&&parent.type==='MethodDefinition')||
    (parent&&parent.type==='Property'&&(parent.method||parent.kind==='get'||parent.kind==='set'));
}

function findTargets(rel,src){
  const ast=E.parse(src);const found=[];
  eachWithParent(ast,null,[],(n,parent,anc)=>{
    if(!E.isFn(n)||!overLimit(src,n))return;
    if(unsplittable(parent,n)){stats.skipped.push(rel+':'+(n.id?n.id.name:'<anon>')+' unsplittable');return}
    found.push({fn:n,parent,anc});
  });
  const outer=found.filter(t=>!found.some(o=>o!==t&&t.anc.includes(o.fn)));
  const seen=new Set();const targets=[];
  for(const t of outer){
    const ancFns=t.anc.filter(a=>E.isFn(a));
    if(!ancFns.length){targets.push(t);continue}
    const topFn=ancFns[0];
    if(seen.has(topFn))continue;seen.add(topFn);
    const idx=t.anc.indexOf(topFn);
    const topParent=idx>0?t.anc[idx-1]:null;
    if(unsplittable(topParent,topFn)){
      stats.skipped.push(rel+':'+(t.fn.id?t.fn.id.name:'<anon>')+' nested-in-unsplittable');continue;
    }
    targets.push({fn:topFn,parent:topParent,anc:t.anc.slice(0,idx)});
  }
  return targets.filter(t=>{
    if(blacklist.has(sig(rel,src,t.fn)))return false;
    if(noRetryFs.has(rel)&&t.fn.id&&/^__fs/.test(t.fn.id.name))return false;
    return true;
  });
}

function processVirtual(rel,src){
  let out=src,progress=0;
  for(let iter=0;iter<400;iter++){
    const targets=findTargets(rel,out);
    if(!targets.length)break;
    const t=targets[0];
    const fileHelpers=[];
    let replacement;
    try{
      replacement=E.transformFunction(out,t.fn,{outer:new Map(),fileHelpers,
        fileTag:rel+':'+(t.fn.id?t.fn.id.name:'<anon@'+t.fn.start+'>')});
    }catch(e){
      blacklist.add(sig(rel,out,t.fn));
      stats.fail.push(rel+':'+(t.fn.id?t.fn.id.name:'<anon>')+' transform '+e.message);
      continue;
    }
    const helpersText=fileHelpers.length?fileHelpers.join('\n')+'\n':'';
    const stmt=t.anc.length>1?t.anc[1]:t.fn;
    let start,end,text;
    if(stmt===t.fn){start=t.fn.start;end=t.fn.end;text=helpersText+replacement}
    else{
      start=stmt.start;end=stmt.end;
      text=helpersText+out.slice(stmt.start,t.fn.start)+replacement+out.slice(t.fn.end,stmt.end);
    }
    const candidate=out.slice(0,start)+text+out.slice(end);
    try{E.parse(candidate)}catch(e){
      blacklist.add(sig(rel,out,t.fn));
      stats.fail.push(rel+':'+(t.fn.id?t.fn.id.name:'<anon>')+' syntax '+e.message);
      continue;
    }
    if(t.fn.id&&/^__fs/.test(t.fn.id.name)&&overCount(candidate)>=overCount(out)){
      blacklist.add(sig(rel,out,t.fn));
      stats.skipped.push(rel+':'+t.fn.id.name+' helper-no-progress');
      continue;
    }
    out=candidate;progress++;
    stats.done.push(rel+':'+(t.fn.id?t.fn.id.name:'<anon>'));
  }
  return progress?out:null;
}

function splitIntoParts(text,minParts){
  const ast=E.parse(text);const stmts=ast.body;
  const chunks=[];let curStart=0;
  const lines=s=>s.split('\n').length;
  for(let i=0;i<stmts.length;i++){
    const end=i+1<stmts.length?stmts[i+1].start:text.length;
    if(i>0&&lines(text.slice(curStart,end))>450&&lines(text.slice(curStart,stmts[i].start))>0){
      chunks.push(text.slice(curStart,stmts[i].start));curStart=stmts[i].start;
    }
  }
  chunks.push(text.slice(curStart));
  while(chunks.length<minParts)chunks.push('/* func-split-622: merged into earlier part */\n');
  return chunks;
}
function walkFiles(d){let o=[];for(const e of fs.readdirSync(d,{withFileTypes:true})){const p=path.join(d,e.name);if(e.isDirectory())o.push(...walkFiles(p));else if(p.endsWith('.js'))o.push(p)}return o}
function overCount(src){ // checker-metric over-limit count in one virtual file
  const clean=src.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*.*?\*\//gs,"''");
  let n=0;const re=/function\s*([A-Za-z_$][\w$]*)?\s*\([^)]*\)\s*\{/g;let m;
  while((m=re.exec(clean))){let depth=1,i=re.lastIndex;
    while(i<clean.length&&depth){depth+=(clean[i]==='{')-(clean[i]==='}');i++}
    const body=clean.slice(m.index,i);
    if(body.split('\n').length>100||1+((body.match(/\b(if|for|while|case|catch)\b|&&|\|\|/g)||[]).length)>15)n++;
  }
  return n;
}

const mergesDirty=new Set();
function onePass(passNo){
  let changed=0;
  for(const m of merges){
    if(!m.target.endsWith('.js'))continue;
    const pdir=path.join(ROOT,m.target.replace(/\.(js|css)$/,'.parts'));
    const src=m.parts.map(p=>fs.readFileSync(path.join(pdir,p),'utf8')).join('');
    let out=null;
    try{out=processVirtual(m.target,src)}catch(e){console.log('MERGED FAIL',m.target,e.message);stats.fail.push(m.target+' '+e.message)}
    if(out&&out!==src){
      if(overCount(out)>=overCount(src)&&overCount(src)>0)noRetryFs.add(m.target);
      const chunks=splitIntoParts(out,m.parts.length);
      while(m.parts.length<chunks.length){
        const n='part-'+String(m.parts.length+1).padStart(2,'0')+'.js';
        m.parts.push(m.parts.includes(n)?'part-x'+m.parts.length+'.js':n);
        mergesDirty.add(m.target);
        console.log('PARTS GROWN',m.target,'->',m.parts.length);
      }
      chunks.forEach((c,i)=>fs.writeFileSync(path.join(pdir,m.parts[i]),c));
      changed++;console.log('pass'+passNo,'merged transformed',m.target,'over',overCount(src),'->',overCount(out));
    }
  }
  const mergedParts=new Set();
  for(const m of merges){const pd=m.target.replace(/\.(js|css)$/,'.parts');
    m.parts.forEach(p=>mergedParts.add(pd+'/'+p))}
  for(const f of walkFiles(ROOT)){
    const rel=path.relative(ROOT,f);
    if(mergedParts.has(rel))continue;
    const src=fs.readFileSync(f,'utf8');
    let out=null;
    try{out=processVirtual(rel,src)}catch(e){console.log('FILE FAIL',rel,e.message);stats.fail.push(rel+' '+e.message)}
    if(out&&out!==src){
      if(overCount(out)>=overCount(src)&&overCount(src)>0)noRetryFs.add(rel);
      fs.writeFileSync(f,out);changed++;
      console.log('pass'+passNo,'transformed',rel,'over',overCount(src),'->',overCount(out));
    }
  }
  return changed;
}

for(let pass=1;pass<=8;pass++){
  const before=stats.done.length;
  const changed=onePass(pass);
  stats.passes.push({pass,filesChanged:changed,functionsDone:stats.done.length-before});
  console.log('PASS',pass,'files',changed,'functions',stats.done.length-before);
  if(!changed)break;
}
if(mergesDirty.size)fs.writeFileSync(path.join(__dirname,'merges.json'),JSON.stringify(merges,null,1));
fs.writeFileSync(path.join(__dirname,'logs','transform2-stats.json'),
  JSON.stringify({stats:{passes:stats.passes,doneCount:stats.done.length,fail:stats.fail,
    skipped:[...new Set(stats.skipped)],blacklist:[...blacklist],noRetryFs:[...noRetryFs]},
    warnings:E.warnings},null,1));
console.log('done total',stats.done.length,'fail',stats.fail.length,'skipped',new Set(stats.skipped).size,'warnings',E.warnings.length);
[...new Set(E.warnings.map(w=>w.replace(/ in .*$/,'')))].forEach(w=>console.log('WARN',w));
stats.fail.forEach(w=>console.log('FAIL',w));
[...new Set(stats.skipped)].forEach(w=>console.log('SKIP',w));
