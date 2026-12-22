'use strict';
const acorn=(()=>{const c=[];if(process.env.ACORN_PATH)c.push(process.env.ACORN_PATH);c.push('acorn');c.push(require('path').join(__dirname,'vendor/acorn/dist/acorn.js'));for(const x of c){try{return require(x)}catch(_){}}throw new Error('acorn not found; set ACORN_PATH')})();
const MAXL=88, MAXCX=13;
let uid=100000; // avoid colliding with round-1 __fs* globals in other files
const warnings=[];
function warn(m){warnings.push(m)}
function parse(src){return acorn.parse(src,{ecmaVersion:2022,locations:false})}
function isFn(n){return n&&(n.type==='FunctionDeclaration'||n.type==='FunctionExpression'||n.type==='ArrowFunctionExpression')}
function boundNames(p,out){out=out||new Set();if(!p)return out;
  if(p.type==='Identifier')out.add(p.name);
  else if(p.type==='ObjectPattern')p.properties.forEach(x=>boundNames(x.type==='RestElement'?x.argument:x.value,out));
  else if(p.type==='ArrayPattern')p.elements.forEach(x=>boundNames(x,out));
  else if(p.type==='RestElement')boundNames(p.argument,out);
  else if(p.type==='AssignmentPattern')boundNames(p.left,out);
  return out}
function eachChild(n,fn){for(const k in n){if(k==='start'||k==='end')continue;const v=n[k];
  if(Array.isArray(v))v.forEach(c=>{if(c&&typeof c.type==='string')fn(c,k)});
  else if(v&&typeof v==='object'&&typeof v.type==='string')fn(v,k)}}
function walkAll(n,fn){if(!n||typeof n.type!=='string')return;fn(n);eachChild(n,c=>walkAll(c,fn))}
// collect var names + top-level let/const/class/function in a function body (flatten blocks at top)
function collectLocals(fn){
  const own=new Set(); fn.params.forEach(p=>boundNames(p,own));
  // fn.id is NOT a local: declaration id lives in enclosing scope (outer mapping
  // handles it), named function-expression id is its own binding (shadow handles it)
  {const stack=[fn.body],seen=new Set();
   while(stack.length){const n=stack.pop();if(!n||typeof n.type!=='string'||seen.has(n))continue;seen.add(n);
     if(isFn(n)&&n!==fn)continue;
     if(n.type==='VariableDeclaration'&&n.kind==='var')n.declarations.forEach(d=>boundNames(d.id,own));
     eachChild(n,c=>stack.push(c))}}
  const flat=flattenStmts(fn.body&&fn.body.body?fn.body.body:[]);
  for(const s of flat){
    if(s.type==='VariableDeclaration')s.declarations.forEach(d=>boundNames(d.id,own));
    if(s.type==='FunctionDeclaration'&&s.id)own.add(s.id.name);
    if(s.type==='ClassDeclaration'&&s.id)own.add(s.id.name);
  }
  return own;
}
function flattenStmts(stmts){const out=[];for(const s of stmts){if(s.type==='BlockStatement')out.push(...flattenStmts(s.body));else out.push(s)}return out}
function hoistedIn(fn){ // var + function decls anywhere not nested fn (for shadow of nested fn)
  const s=new Set(); fn.params.forEach(p=>boundNames(p,s)); if(fn.id)s.add(fn.id.name);
  {const stack=[fn.body],seen=new Set();
   while(stack.length){const n=stack.pop();if(!n||typeof n.type!=='string'||seen.has(n))continue;seen.add(n);
     if(isFn(n)&&n!==fn)continue;
     if(n.type==='VariableDeclaration'&&n.kind==='var')n.declarations.forEach(d=>boundNames(d.id,s));
     if(n.type==='FunctionDeclaration'&&n.id)s.add(n.id.name);
     eachChild(n,c=>stack.push(c))}}
  if(fn.body&&fn.body.body)for(const st of fn.body.body){
    if(st.type==='VariableDeclaration')st.declarations.forEach(d=>boundNames(d.id,s));
    if(st.type==='ClassDeclaration'&&st.id)s.add(st.id.name);}
  return s;
}
function cxOf(text){const clean=text.replace(/'(?:\\.|[^'\\])*'|"(?:\\.|[^"\\])*"|`(?:\\.|[^`\\])*`|\/\/[^\n]*|\/\*.*?\*\//gs,"''");
  return 1+((clean.match(/\b(if|for|while|case|catch)\b|&&|\|\|/g)||[]).length)}
function linesOf(text){return text.split('\n').length}
function fnSize(src,fn){const t=src.slice(fn.start,fn.end);return{lines:linesOf(t),cx:cxOf(t)}}
function applyEdits(src,start,end,edits){
  const rel=edits.filter(e=>e.start>=start&&e.end<=end).sort((a,b)=>b.start-a.start||b.end-a.end);
  let out=src.slice(start,end);
  for(const e of rel)out=out.slice(0,e.start-start)+e.text+out.slice(e.end-start);
  return out;
}
/* Env: {src, own:Set, outer:Map(name->prefix), fileHelpers:[], fileTag, breakMode:null|'return'|'flag', asyncTop:bool} */
function freshName(env,base){let n;do{n='__fs'+base+(++uid)}while(env.src.includes(n));return n}

function rewriteText(env,node,ctx){
  const edits=[];visit(env,node,ctx,edits);
  return applyEdits(env.src,node.start,node.end,edits);
}
function baseCtx(){return{shadow:new Set(),fnDepth:0,thisDepth:0,argsDepth:0,loopDepth:0,switchDepth:0,topStmt:false}}
function cloneCtx(ctx,add){const c=Object.assign({},ctx);c.shadow=new Set(ctx.shadow);if(add)add.forEach(x=>c.shadow.add(x));return c}

function patternToAssign(env,pat,ctx,edits){
  // returns text of assignment pattern with locals -> L.x / outer prefix
  if(pat.type==='Identifier'){
    const acc=accessFor(env,pat.name,ctx);return acc||pat.name;
  }
  if(pat.type==='ObjectPattern'){
    const parts=pat.properties.map(p=>{
      if(p.type==='RestElement')return '...'+patternToAssign(env,p.argument,ctx,edits);
      const key=p.computed?'['+rewriteText(env,p.key,ctx)+']':env.src.slice(p.key.start,p.key.end);
      return key+':'+patternToAssign(env,p.value,ctx,edits);
    });return '{'+parts.join(',')+'}';
  }
  if(pat.type==='ArrayPattern')return '['+pat.elements.map(e=>e?patternToAssign(env,e,ctx,edits):'').join(',')+']';
  if(pat.type==='RestElement')return '...'+patternToAssign(env,pat.argument,ctx,edits);
  if(pat.type==='AssignmentPattern')return patternToAssign(env,pat.left,ctx,edits)+'='+rewriteText(env,pat.right,ctx);
  if(pat.type==='MemberExpression')return rewriteText(env,pat,ctx);
  return env.src.slice(pat.start,pat.end);
}
function accessFor(env,name,ctx){
  if(ctx.shadow.has(name))return null;
  if(env.own.has(name))return env.Lname+'.'+name;
  if(env.outer.has(name))return env.outer.get(name)+name;
  return null;
}
function declToAssign(env,node,ctx,noSemi){
  const parts=[];
  for(const d of node.declarations){
    const target=patternToAssign(env,d.id,ctx,[]);
    if(d.init)parts.push((d.id.type==='ObjectPattern'?'(':'')+target+'=('+rewriteText(env,d.init,ctx)+')'+(d.id.type==='ObjectPattern'?')':''));
    else if(d.id.type==='Identifier'){const acc=accessFor(env,d.id.name,ctx);if(acc)parts.push(acc+'='+acc)}
  }
  return parts.length?parts.join(';')+(noSemi?'':';'):'';
}

function visit(env,node,ctx,edits){
  if(!node||typeof node.type!=='string')return;
  const T=node.type;
  if(T==='Identifier'){
    if(node.name==='eval'&&!ctx.shadow.has('eval'))warn('eval reference in '+env.fileTag);
    if(node.name==='arguments'&&ctx.argsDepth===0&&!ctx.shadow.has('arguments')){edits.push({start:node.start,end:node.end,text:env.Lname+'.__args'});return}
    const acc=accessFor(env,node.name,ctx);
    if(acc)edits.push({start:node.start,end:node.end,text:acc});
    return;
  }
  if(T==='ThisExpression'){if(ctx.thisDepth===0)edits.push({start:node.start,end:node.end,text:env.Lname+'.__this'});return}
  if(T==='AwaitExpression'){if(ctx.fnDepth===0)env.asyncTop=true;visit(env,node.argument,ctx,edits);return}
  if(T==='YieldExpression'){warn('yield in '+env.fileTag);if(node.argument)visit(env,node.argument,ctx,edits);return}
  if(T==='ReturnStatement'&&ctx.fnDepth===0){
    const arg=node.argument?rewriteText(env,node.argument,ctx):null;
    edits.push({start:node.start,end:node.end,text:arg?('return {__r:1,v:('+arg+')};'):'return {__r:1,v:undefined};'});
    return;
  }
  if(T==='BreakStatement'&&!node.label&&ctx.fnDepth===0&&ctx.loopDepth===0&&ctx.switchDepth===0&&env.breakMode){
    edits.push({start:node.start,end:node.end,text:env.breakMode==='return'?'return null;':'return {__b:1};'});return;
  }
  if(T==='ContinueStatement'&&!node.label&&ctx.fnDepth===0&&ctx.loopDepth===0&&env.breakMode==='flag'){
    edits.push({start:node.start,end:node.end,text:'return {__c:1};'});return;
  }
  if(T==='VariableDeclaration'){
    const allAccess=node.declarations.every(d=>[...boundNames(d.id)].every(n=>accessFor(env,n,ctx)));
    const convert=ctx.topStmt||(node.kind==='var'&&allAccess);
    if(convert){edits.push({start:node.start,end:node.end,text:declToAssign(env,node,ctx)});return}
    if(node.kind==='var'){
      // nested-function local vars: keep declaration, visit inits
      for(const d of node.declarations){visitPatternDefaults(env,d.id,ctx,edits);if(d.init)visit(env,d.init,ctx,edits)}
      return;
    }
    // nested let/const: keep, visit inits + pattern defaults/computed
    for(const d of node.declarations){visitPatternDefaults(env,d.id,ctx,edits);if(d.init)visit(env,d.init,ctx,edits)}
    return;
  }
  if(T==='FunctionDeclaration'&&ctx.topStmt){
    // handled by unit maker normally; fallback convert
    edits.push({start:node.start,end:node.end,text:env.Lname+'.'+node.id.name+'='+nestedFnText(env,node,ctx)+';'});return;
  }
  if(T==='ClassDeclaration'&&ctx.topStmt){
    const inner=cloneCtx(ctx,new Set([node.id.name]));
    const txt=env.Lname+'.'+node.id.name+'='+rewriteText(env,Object.assign({},node,{type:'ClassExpression'}),inner)+';';
    edits.push({start:node.start,end:node.end,text:txt});return;
  }
  if(isFn(node)){ // nested function
    const size=fnSize(env.src,node);
    if(size.lines>MAXL||size.cx>MAXCX){
      edits.push({start:node.start,end:node.end,text:extractNested(env,node,ctx)});return;
    }
    visitNestedFn(env,node,ctx,edits);return;
  }
  if(T==='BlockStatement'){
    const add=new Set();
    for(const s of node.body){
      if(s.type==='VariableDeclaration'&&s.kind!=='var')s.declarations.forEach(d=>boundNames(d.id,add));
      if(s.type==='FunctionDeclaration'&&s.id)add.add(s.id.name);
      if(s.type==='ClassDeclaration'&&s.id)add.add(s.id.name);
    }
    const c=cloneCtx(ctx,add);c.topStmt=false;
    node.body.forEach(s=>visit(env,s,c,edits));return;
  }
  if(T==='CatchClause'){
    const add=node.param?boundNames(node.param):new Set();
    const c=cloneCtx(ctx,add);c.topStmt=false;
    if(node.param)visitPatternDefaults(env,node.param,ctx,edits);
    visit(env,node.body,c,edits);return;
  }
  if(T==='ForStatement'||T==='ForInStatement'||T==='ForOfStatement'){
    const c=cloneCtx(ctx);c.loopDepth=ctx.loopDepth+1;c.topStmt=false;
    const init=node.init||node.left;
    if(init&&init.type==='VariableDeclaration'&&init.kind!=='var'){
      const add=new Set();init.declarations.forEach(d=>boundNames(d.id,add));add.forEach(x=>c.shadow.add(x));
    }
    const initNode=node.init||node.left;
    if(initNode&&initNode.type==='VariableDeclaration'&&loopCaptureRisk(node)){
      eachChild(node,ch=>visit(env,ch,c,edits));return;
    }
    if(initNode&&initNode.type==='VariableDeclaration'){
      if(node.type==='ForStatement'){
        initNode.declarations.forEach(d=>boundNames(d.id).forEach(x=>{env.own.add(x);c.shadow.delete(x)}));
        edits.push({start:initNode.start,end:initNode.end,text:declToAssign(env,initNode,c,true)})
      }else{
        const d=initNode.declarations[0];
        d.id&&boundNames(d.id).forEach(x=>{env.own.add(x);c.shadow.delete(x)});
        edits.push({start:initNode.start,end:initNode.end,text:patternToAssign(env,d.id,c,[])});
      }
      if(node.test)visit(env,node.test,c,edits);
      if(node.update)visit(env,node.update,c,edits);
      if(node.right)visit(env,node.right,c,edits);
      visit(env,node.body,c,edits);return;
    }
    eachChild(node,ch=>visit(env,ch,c,edits));return;
  }
  if(T==='WhileStatement'||T==='DoWhileStatement'){
    const c=cloneCtx(ctx);c.loopDepth=ctx.loopDepth+1;c.topStmt=false;
    eachChild(node,ch=>visit(env,ch,c,edits));return;
  }
  if(T==='SwitchStatement'){
    const add=new Set();
    for(const cs of node.cases)for(const s of cs.consequent){
      if(s.type==='VariableDeclaration'&&s.kind!=='var')s.declarations.forEach(d=>boundNames(d.id,add));
      if(s.type==='FunctionDeclaration'&&s.id)add.add(s.id.name);
      if(s.type==='ClassDeclaration'&&s.id)add.add(s.id.name);
    }
    const c=cloneCtx(ctx,add);c.switchDepth=ctx.switchDepth+1;c.topStmt=false;
    visit(env,node.discriminant,ctx,edits);
    for(const cs of node.cases){if(cs.test)visit(env,cs.test,c,edits);cs.consequent.forEach(s=>visit(env,s,c,edits))}
    return;
  }
  if(T==='MemberExpression'){
    visit(env,node.object,ctx,edits);
    if(node.computed)visit(env,node.property,ctx,edits);
    return;
  }
  if(T==='Property'){
    if(node.computed)visit(env,node.key,ctx,edits);
    if(node.shorthand&&node.value.type==='Identifier'){
      const acc=accessFor(env,node.value.name,ctx);
      if(acc){edits.push({start:node.start,end:node.end,text:node.key.name+':'+acc});return}
      return;
    }
    visit(env,node.value,ctx,edits);return;
  }
  if(T==='MethodDefinition'||T==='PropertyDefinition'){
    if(node.computed)visit(env,node.key,ctx,edits);
    if(node.value)visit(env,node.value,ctx,edits);
    return;
  }
  if(T==='ClassDeclaration'||T==='ClassExpression'){
    if(node.superClass)visit(env,node.superClass,ctx,edits);
    const c=node.id?cloneCtx(ctx,new Set([node.id.name])):ctx;
    visit(env,node.body,c,edits);return;
  }
  if(T==='LabeledStatement'){visit(env,node.body,ctx,edits);return}
  if(T==='BreakStatement'||T==='ContinueStatement'){return}
  if(T==='ObjectPattern'||T==='ArrayPattern'){visitPatternDefaults(env,node,ctx,edits);return}
  // generic
  const c=cloneCtx(ctx);c.topStmt=false;
  eachChild(node,ch=>visit(env,ch,c,edits));
}
function visitPatternDefaults(env,pat,ctx,edits){
  if(!pat)return;
  if(pat.type==='AssignmentPattern'){visitPatternDefaults(env,pat.left,ctx,edits);visit(env,pat.right,ctx,edits)}
  else if(pat.type==='ObjectPattern')pat.properties.forEach(p=>{
    if(p.type==='RestElement')visitPatternDefaults(env,p.argument,ctx,edits);
    else{if(p.computed)visit(env,p.key,ctx,edits);visitPatternDefaults(env,p.value,ctx,edits)}});
  else if(pat.type==='ArrayPattern')pat.elements.forEach(e=>visitPatternDefaults(env,e,ctx,edits));
  else if(pat.type==='RestElement')visitPatternDefaults(env,pat.argument,ctx,edits);
  else if(pat.type==='MemberExpression')visit(env,pat,ctx,edits);
}
function visitNestedFn(env,node,ctx,edits){
  const shadow=hoistedIn(node);
  const c=cloneCtx(ctx,shadow);
  c.fnDepth=ctx.fnDepth+1;c.loopDepth=0;c.switchDepth=0;c.topStmt=false;
  if(node.type!=='ArrowFunctionExpression'){c.thisDepth=ctx.thisDepth+1;c.argsDepth=ctx.argsDepth+1}
  // param defaults: shadow includes params; outer refs rewritten
  node.params.forEach(p=>visitPatternDefaults(env,p,c,edits));
  if(node.body)visit(env,node.body,c,edits);
}
function nestedFnText(env,node,ctx){
  const size=fnSize(env.src,node);
  if(size.lines>MAXL||size.cx>MAXCX)return extractNested(env,node,ctx);
  const c=cloneCtx(ctx);c.topStmt=false;
  return rewriteText(env,node,c);
}
/* Extract a big nested function to file-level dispatcher+helpers; return wrapper text. */
function extractNested(env,node,ctx){
  // bail if nested fn references block-scoped shadow vars not capturable via L
  const ownNested=hoistedIn(node);let bad=null;
  (function scan(n,parent,key){
    if(!n||typeof n.type!=='string'||bad)return;
    if(n.type==='Identifier'&&ctx.shadow.has(n.name)&&!env.own.has(n.name)&&!env.outer.has(n.name)&&!ownNested.has(n.name)){
      const isKey=parent&&((parent.type==='MemberExpression'&&key==='property'&&!parent.computed)||
        (parent.type==='Property'&&key==='key'&&!parent.computed)||
        (parent.type==='MethodDefinition'&&key==='key'&&!parent.computed)||
        key==='id'||key==='label'||key==='param');
      if(!isKey)bad=n.name;
    }
    for(const k in n){const v=n[k];
      if(Array.isArray(v))v.forEach(c=>scan(c,n,k));
      else if(v&&typeof v==='object')scan(v,n,k)}
  })(node,null,null);
  if(bad){warn('nested extraction blocked by block var '+bad+' in '+env.fileTag);
    const edits=[];visitNestedFn(env,node,ctx,edits);return applyEdits(env.src,node.start,node.end,edits)}
  const dispName=freshName(env,'d');
  const outer2=new Map();
  for(const [k,v] of env.outer)outer2.set(k,v.replace(env.Lname+'.',env.Lname+'.__up.'));
  for(const name of env.own)if(!outer2.has(name))outer2.set(name,env.Lname+'.__up.');
  const sub=transformFunction(env.src,node,{outer:outer2,fileHelpers:env.fileHelpers,fileTag:env.fileTag,dispName,nested:true,Lname:env.Lname});
  const paramNames=[];let ok=true;
  for(const p of node.params){if(p.type!=='Identifier')ok=false;else paramNames.push(p.name)}
  if(!ok)warn('nested extraction with non-identifier params in '+env.fileTag+' '+(node.id?node.id.name:'anon'));
  const call=dispName+'('+env.Lname+','+(node.type==='ArrowFunctionExpression'?env.Lname+'.__this,'+env.Lname+'.__args':'this,arguments')+(paramNames.length?','+paramNames.join(','):'')+')';
  const paramsText=node.params.map(p=>env.src.slice(p.start,p.end)).join(',');
  const asyncKw=node.async?'async ':'';
  if(node.type==='ArrowFunctionExpression')return asyncKw+'('+paramsText+')=>'+call;
  return asyncKw+'function '+(node.id?node.id.name:'')+'('+paramsText+'){return '+call+'}';
}
/* Build units from statements; each unit {text,lines,cx} */
function makeUnits(env,stmts,ctx){
  const units=[];
  for(const s of stmts){
    const raw=env.src.slice(s.start,s.end);
    const l=linesOf(raw),c=cxOf(raw);
    if(l<=MAXL&&c<=MAXCX){
      const cc=cloneCtx(ctx);cc.topStmt=true;
      const text=rewriteText(env,s,cc);
      units.push({text,lines:linesOf(text),cx:cxOf(text)});continue;
    }
    units.push(...decompose(env,s,ctx));
  }
  return units;
}
function subchunkCall(env,stmts,ctx,opts){
  opts=opts||{};
  const helpers=chunkHelpers(env,stmts,ctx,opts);
  const o=freshName(env,'o');
  const aw=env.asyncTop?'await ':'';
  let text='var '+o+'='+aw+helpers[0]+'('+env.Lname+');';
  for(let i=1;i<helpers.length;i++)text+='if(!'+o+')'+o+'='+aw+helpers[i]+'('+env.Lname+');';
  if(opts.inLoop)text+='if('+o+'){if('+o+'.__b)break;if('+o+'.__c)continue;if('+o+'.__r)return '+o+'}';
  else if(opts.inSwitch)text+='if('+o+'){if('+o+'.__b)break;if('+o+'.__r||'+o+'.__c)return '+o+'}';
  else if(opts.manual)text+='if('+o+'){if('+o+'.__r||'+o+'.__c)return '+o+';if('+o+'.__b)return {__m:1}}';
  else text+='if('+o+'&&('+o+'.__r||'+o+'.__b||'+o+'.__c))return '+o+';';
  return text;
}
function loopCaptureRisk(s){
  const init=s.init||s.left;
  if(!init||init.type!=='VariableDeclaration'||init.kind==='var')return false;
  const names=new Set();init.declarations.forEach(d=>boundNames(d.id,names));
  let risk=false;
  (function scan(n,parent,key,inFn){
    if(!n||typeof n.type!=='string'||risk)return;
    const nowFn=inFn||isFn(n);
    if(nowFn&&n.type==='Identifier'&&names.has(n.name)){
      const isKey=parent&&((parent.type==='MemberExpression'&&key==='property'&&!parent.computed)||
        (parent.type==='Property'&&key==='key'&&!parent.computed)||key==='id'||key==='label');
      if(!isKey)risk=true;
    }
    for(const k in n){const v=n[k];
      if(Array.isArray(v))v.forEach(c=>scan(c,n,k,nowFn));
      else if(v&&typeof v==='object')scan(v,n,k,nowFn)}
  })(s.body,null,null,false);
  return risk;
}
function decompose(env,s,ctx){
  const cc=cloneCtx(ctx);cc.topStmt=true;
  if(s.type==='BlockStatement')return makeUnits(env,flattenStmts(s.body),ctx);
  if(s.type==='FunctionDeclaration'){
    const text=env.Lname+'.'+s.id.name+'='+extractNested(env,s,ctx)+';';
    return[{text,lines:linesOf(text),cx:cxOf(text)}];
  }
  if(s.type==='IfStatement'){
    const cond=rewriteText(env,s.test,ctx);
    const cons=s.consequent.type==='BlockStatement'?flattenStmts(s.consequent.body):[s.consequent];
    let text='if('+cond+'){'+subchunkCall(env,cons,ctx)+'}';
    if(s.alternate){
      const alt=s.alternate.type==='BlockStatement'?flattenStmts(s.alternate.body):[s.alternate];
      text+='else{'+subchunkCall(env,alt,ctx)+'}';
    }
    return[{text,lines:linesOf(text),cx:cxOf(text)}];
  }
  if(s.type==='TryStatement'){
    let text='try{'+subchunkCall(env,flattenStmts(s.block.body),ctx)+'}';
    if(s.handler){
      const eName=freshName(env,'e');
      let pre='';
      if(s.handler.param){
        if(s.handler.param.type==='Identifier'){env.own.add(s.handler.param.name);pre=env.Lname+'.'+s.handler.param.name+'='+eName+';'}
        else pre=patternToAssign(env,s.handler.param,ctx,[])+'='+eName+';';
        if(s.handler.param.type==='ObjectPattern')pre='('+pre.slice(0,-1)+');';
      }
      text+='catch('+eName+'){'+pre+subchunkCall(env,flattenStmts(s.handler.body.body),ctx)+'}';
    }
    if(s.finalizer){
      let hasRet=false;walkAll(s.finalizer,n=>{if(n.type==='ReturnStatement')hasRet=true});
      if(hasRet)warn('return in finally '+env.fileTag);
      text+='finally{'+subchunkCall(env,flattenStmts(s.finalizer.body),ctx)+'}';
    }
    return[{text,lines:linesOf(text),cx:cxOf(text)}];
  }
  if(['ForStatement','ForInStatement','ForOfStatement','WhileStatement','DoWhileStatement'].includes(s.type)){
    if(loopCaptureRisk(s)){warn('loop let capture kept inline '+env.fileTag);const text=rewriteText(env,s,cc);return[{text,lines:linesOf(text),cx:cxOf(text)}]}
    const bodyStmts=s.body.type==='BlockStatement'?flattenStmts(s.body.body):[s.body];
    const loopInit=s.init||s.left;
    if(loopInit&&loopInit.type==='VariableDeclaration')loopInit.declarations.forEach(d=>boundNames(d.id,env.own));
    const savedBreak=env.breakMode;env.breakMode='flag';
    const call=subchunkCall(env,bodyStmts,ctx,{inLoop:true});
    env.breakMode=savedBreak;
    let text;
    if(s.type==='WhileStatement')text='while('+rewriteText(env,s.test,ctx)+'){'+call+'}';
    else if(s.type==='DoWhileStatement')text='do{'+call+'}while('+rewriteText(env,s.test,ctx)+');';
    else if(s.type==='ForStatement'){
      let init='';
      if(s.init&&s.init.type==='VariableDeclaration'){s.init.declarations.forEach(d=>boundNames(d.id,env.own));init=declToAssign(env,s.init,ctx,true)}
      else if(s.init)init=rewriteText(env,s.init,ctx);
      text='for('+init+';'+(s.test?rewriteText(env,s.test,ctx):'')+';'+(s.update?rewriteText(env,s.update,ctx):'')+'){'+call+'}';
    }else{
      let left;
      if(s.left.type==='VariableDeclaration'){
        const d=s.left.declarations[0];
        boundNames(d.id).forEach(x=>env.own.add(x));
        left=patternToAssign(env,d.id,ctx,[]);
        if(s.left.kind!=='var')warn('let/const for-of head converted '+env.fileTag);
      }else left=rewriteText(env,s.left,ctx);
      text='for('+left+(s.type==='ForInStatement'?' in ':' of ')+rewriteText(env,s.right,ctx)+'){'+call+'}';
    }
    if(s.await)text='for await'+text.slice(3);
    return[{text,lines:linesOf(text),cx:cxOf(text)}];
  }
  if(s.type==='SwitchStatement'){
    for(const cs of s.cases)for(const st of cs.consequent){
      if(st.type==='VariableDeclaration')st.declarations.forEach(d=>boundNames(d.id,env.own));
      if(st.type==='FunctionDeclaration'&&st.id)env.own.add(st.id.name);
    }
    const defIdx=s.cases.findIndex(c=>!c.test);
    const caseCost=c=>c.consequent.length?5+(c.test?cxOf(env.src.slice(c.test.start,c.test.end)):0)
                                          :(c.test?cxOf(env.src.slice(c.test.start,c.test.end)):1);
    const estCx=s.cases.reduce((a,c)=>a+caseCost(c),1);
    if(estCx>10){
      // chained match-group helpers + fallthrough helpers; default may be anywhere
      const isAsync=hasTopAwait(s);if(isAsync)env.asyncTop=true;
      const aw=isAsync?'await ':'';
      const discName=freshName(env,'disc');
      const groups=[];let cur=[],curCx=2;
      for(const cs of s.cases){
        const c=caseCost(cs);
        if(cur.length&&curCx+c>13){groups.push(cur);cur=[];curCx=2}
        cur.push(cs);curCx+=c;
      }
      if(cur.length)groups.push(cur);
      const gNames=groups.map(()=>freshName(env,'g'));
      const fNames=groups.map(()=>freshName(env,'f'));
      const defCase=defIdx>=0?s.cases[defIdx]:null;
      const defGroup=defCase?groups.findIndex(g=>g.includes(defCase)):-1;
      const defFallName=defCase?freshName(env,'df'):null;
      const caseCall=(cs,manual)=>{
        const savedBreak=env.breakMode;env.breakMode='flag';
        const call=subchunkCall(env,cs.consequent,ctx,manual?{manual:true}:{inSwitch:true});
        env.breakMode=savedBreak;return call;
      };
      // fall helpers: run item bodies from group start in original order, chain onward
      groups.forEach((g,gi)=>{
        const parts=[];
        for(const cs of g)if(cs.consequent.length)parts.push(caseCall(cs,true));
        let body=parts.join('');
        body+=gi+1<groups.length?('return '+aw+fNames[gi+1]+'('+env.Lname+');'):'return {__m:1};';
        env.fileHelpers.push((isAsync?'async ':'')+'function '+fNames[gi]+'('+env.Lname+'){'+body+'}');
      });
      // default fall helper: default body + following items in its group, then next fall
      if(defCase){
        const g=groups[defGroup];const di=g.indexOf(defCase);const parts=[];
        for(const cs of g.slice(di))if(cs.consequent.length)parts.push(caseCall(cs,true));
        let body=parts.join('');
        body+=defGroup+1<groups.length?('return '+aw+fNames[defGroup+1]+'('+env.Lname+');'):'return {__m:1};';
        env.fileHelpers.push((isAsync?'async ':'')+'function '+defFallName+'('+env.Lname+'){'+body+'}');
      }
      // match helpers
      groups.forEach((g,gi)=>{
        const mcases=g.filter(c=>c.test);
        if(!mcases.length){
          env.fileHelpers.push((isAsync?'async ':'')+'function '+gNames[gi]+'('+env.Lname+'){return '+
            (gi+1<gNames.length?aw+gNames[gi+1]+'('+env.Lname+')':'null')+';}');
          return;
        }
        let body='var __m=0;switch('+env.Lname+'.'+discName+'){';
        mcases.forEach((cs,ci)=>{
          body+='case '+rewriteText(env,cs.test,ctx)+':';
          const last=ci===mcases.length-1;
          const origIdx=s.cases.indexOf(cs);
          const beforeDef=defCase&&origIdx===defIdx-1;
          if(!cs.consequent.length){body+='{__m='+(beforeDef?'3':'2')+'}';return}
          if(beforeDef&&gi===defGroup){
            body+='{__m=1;'+caseCall(cs,true)+'return '+aw+defFallName+'('+env.Lname+')}';
          }else if(last&&gi+1<groups.length){
            body+='{__m=1;'+caseCall(cs,true)+'return '+aw+fNames[gi+1]+'('+env.Lname+')}';
          }else{
            body+='{__m=1;'+caseCall(cs,false)+'}';
          }
        });
        body+='}';
        if(defCase)body+='if(__m===3)return '+aw+defFallName+'('+env.Lname+');';
        body+='if(__m===2)return '+aw+(gi+1<groups.length?fNames[gi+1]+'('+env.Lname+')':'null')+';';
        body+='if(__m)return {__m:1};';
        body+=gi+1<gNames.length?('return '+aw+gNames[gi+1]+'('+env.Lname+');'):'return null;';
        env.fileHelpers.push((isAsync?'async ':'')+'function '+gNames[gi]+'('+env.Lname+'){'+body+'}');
      });
      let text=env.Lname+'.'+discName+'=('+rewriteText(env,s.discriminant,ctx)+');';
      const oName=freshName(env,'o');
      text+='var '+oName+'='+aw+gNames[0]+'('+env.Lname+');';
      text+='if('+oName+'&&('+oName+'.__r||'+oName+'.__c))return '+oName+';';
      if(defCase){
        text+='if(!'+oName+'){'+oName+'='+aw+defFallName+'('+env.Lname+');'+
          'if('+oName+'&&('+oName+'.__r||'+oName+'.__c))return '+oName+';}';
      }
      return[{text,lines:linesOf(text),cx:cxOf(text)}];
    }
    const dName=freshName(env,'s');
    let text='var '+dName+'=('+rewriteText(env,s.discriminant,ctx)+');switch('+dName+'){';
    for(const cs of s.cases){
      text+=cs.test?('case '+rewriteText(env,cs.test,ctx)+':'):'default:';
      if(cs.consequent.length){
        const savedBreak=env.breakMode;env.breakMode='flag';
        const call=subchunkCall(env,cs.consequent,ctx,{inSwitch:true});
        env.breakMode=savedBreak;
        text+='{'+call+'}';
      }
    }
    text+='}';
    return[{text,lines:linesOf(text),cx:cxOf(text)}];
  }
  if(s.type==='ReturnStatement'&&s.argument){
    const t='return {__r:1,v:('+splitExpr(env,s.argument,ctx)+')};';return[{text:t,lines:linesOf(t),cx:cxOf(t)}];
  }
  if(s.type==='ThrowStatement'){
    const t='throw ('+splitExpr(env,s.argument,ctx)+');';return[{text:t,lines:linesOf(t),cx:cxOf(t)}];
  }
  if(s.type==='ExpressionStatement'){
    const t='void('+splitExpr(env,s.expression,ctx)+');';return[{text:t,lines:linesOf(t),cx:cxOf(t)}];
  }
  if(s.type==='VariableDeclaration'){
    const parts=[];
    for(const d of s.declarations){
      const target=patternToAssign(env,d.id,ctx,[]);
      if(d.init)parts.push((d.id.type==='ObjectPattern'?'(':'')+target+'=('+splitExpr(env,d.init,ctx)+')'+(d.id.type==='ObjectPattern'?')':''));
    }
    const t=parts.join(';')+';';return[{text:t,lines:linesOf(t),cx:cxOf(t)}];
  }
  if(s.type==='LabeledStatement'){
    const inner=makeUnits(env,[s.body],ctx);
    warn('labeled big statement '+env.fileTag);
    return inner;
  }
  warn('cannot decompose '+s.type+' lines='+linesOf(env.src.slice(s.start,s.end))+' cx='+cxOf(env.src.slice(s.start,s.end))+' in '+env.fileTag);
  const text=rewriteText(env,s,cc);
  return[{text,lines:linesOf(text),cx:cxOf(text)}];
}
function splitPlus(env,expr,ctx){
  const operands=[];
  (function collect(n){if(n.type==='BinaryExpression'&&n.operator==='+'){collect(n.left);collect(n.right)}else operands.push(n)})(expr);
  if(operands.length<3)return null;
  const groups=[];let cur=[],curL=0,curCx=0;
  for(const op of operands){
    const t=env.src.slice(op.start,op.end);const l=linesOf(t),c=cxOf(t);
    if(cur.length&&(curL+l>MAXL||curCx+c>MAXCX)){groups.push(cur);cur=[];curL=0;curCx=0}
    cur.push(op);curL+=l;curCx+=c;
  }
  if(cur.length)groups.push(cur);
  if(groups.length<2)return null;
  const calls=groups.map(g=>{
    const name=freshName(env,'p');
    const isAsync=g.some(op=>hasTopAwait(op));
    if(isAsync)env.asyncTop=true;
    const body=g.map(op=>'('+rewriteText(env,op,ctx)+')').join('+');
    env.fileHelpers.push((isAsync?'async ':'')+'function '+name+'('+env.Lname+'){return ('+body+')}');
    return (isAsync?'await ':'')+name+'('+env.Lname+')';
  });
  return calls.join('+');
}

function exprFits(env,node){const t=env.src.slice(node.start,node.end);return linesOf(t)<=MAXL&&cxOf(t)<=MAXCX}
function hasTopAwait(node){
  let found=false;
  (function scan(n,inFn){if(!n||typeof n.type!=='string'||found)return;
    const nowFn=inFn||isFn(n);
    if(n.type==='AwaitExpression'&&!inFn)found=true;
    for(const k in n){const v=n[k];
      if(Array.isArray(v))v.forEach(c=>scan(c,nowFn));
      else if(v&&typeof v==='object')scan(v,nowFn)}
  })(node,false);
  return found;
}
function exprHelper(env,node,ctx){
  const name=freshName(env,'p');
  const isAsync=hasTopAwait(node);
  if(isAsync)env.asyncTop=true;
  const body=splitExpr(env,node,ctx);
  env.fileHelpers.push((isAsync?'async ':'')+'function '+name+'('+env.Lname+'){return ('+body+')}');
  return (isAsync?'await ':'')+name+'('+env.Lname+')';
}
function splitExpr(env,node,ctx){
  if(exprFits(env,node))return rewriteText(env,node,ctx);
  const T=node.type;
  const sub=n=>{const t=env.src.slice(n.start,n.end);
    return (linesOf(t)<=40&&cxOf(t)<=1)?'('+rewriteText(env,n,ctx)+')':exprHelper(env,n,ctx)};
  if(T==='BinaryExpression'||T==='LogicalExpression')
    return '('+sub(node.left)+' '+node.operator+' '+sub(node.right)+')';
  if(T==='ConditionalExpression')
    return '('+sub(node.test)+'?'+sub(node.consequent)+':'+sub(node.alternate)+')';
  if(T==='CallExpression'||T==='NewExpression'){
    let callee;
    if(node.callee.type==='MemberExpression'){
      callee=sub(node.callee.object)+(node.callee.computed?'['+sub(node.callee.property)+']':'.'+node.callee.property.name);
    }else callee=sub(node.callee);
    const args=node.arguments.map(a=>a.type==='SpreadElement'?'...'+sub(a.argument):sub(a)).join(',');
    return (T==='NewExpression'?'new ':'')+callee+'('+args+')';
  }
  if(T==='MemberExpression')
    return sub(node.object)+(node.computed?'['+sub(node.property)+']':'.'+node.property.name);
  if(T==='ObjectExpression'){
    const parts=node.properties.map(p=>{
      if(p.type==='SpreadElement')return '...'+sub(p.argument);
      const key=p.computed?'['+sub(p.key)+']':env.src.slice(p.key.start,p.key.end);
      if(p.kind==='get'||p.kind==='set')return p.kind+' '+key+rewriteText(env,p.value,ctx).replace(/^function/,'');
      if(p.method)return key+rewriteText(env,p.value,ctx).replace(/^function/,'');
      return key+':'+sub(p.value);
    });
    return '({'+parts.join(',')+'})';
  }
  if(T==='ArrayExpression')
    return '['+node.elements.map(e=>e?(e.type==='SpreadElement'?'...'+sub(e.argument):sub(e)):'').join(',')+']';
  if(T==='AssignmentExpression')
    return '('+rewriteText(env,node.left,ctx)+' '+node.operator+' '+sub(node.right)+')';
  if(T==='SequenceExpression')return '('+node.expressions.map(e=>sub(e)).join(',')+')';
  if(T==='UnaryExpression')return '('+node.operator+' '+sub(node.argument)+')';
  if(T==='AwaitExpression'){env.asyncTop=true;return '(await '+sub(node.argument)+')'}
  if(T==='TemplateLiteral'){
    let out='`';
    node.quasis.forEach((q,i)=>{out+=q.value.raw;if(i<node.expressions.length)out+='${'+sub(node.expressions[i])+'}'});
    return out+'`';
  }
  if(T==='TaggedTemplateExpression')return sub(node.tag)+splitExpr(env,node.quasi,ctx);
  if(isFn(node))return nestedFnText(env,node,ctx);
  warn('cannot split expr '+T+' in '+env.fileTag);
  return rewriteText(env,node,ctx);
}

/* Pack statements into helper functions; returns helper names. Helpers pushed to env.fileHelpers. */
function chunkHelpers(env,stmts,ctx,opts){
  for(const s of stmts){
    if(s.type==='VariableDeclaration')s.declarations.forEach(d=>boundNames(d.id,env.own));
    if(s.type==='FunctionDeclaration'&&s.id)env.own.add(s.id.name);
    if(s.type==='ClassDeclaration'&&s.id)env.own.add(s.id.name);
  }
  const units=makeUnits(env,stmts,ctx);
  const names=[];let cur=[],curL=0,curCx=1;
  function flush(){
    if(!cur.length)return;
    const name=freshName(env,'c');
    const asyncKw=env.asyncTop?'async ':'';
    env.fileHelpers.push(asyncKw+'function '+name+'('+env.Lname+'){\n'+cur.map(u=>u.text).join('\n')+'\n}');
    names.push(name);cur=[];curL=0;curCx=1;
  }
  for(const u of units){
    if(cur.length&&(curL+u.lines>MAXL||curCx+u.cx-1>MAXCX))flush();
    cur.push(u);curL+=u.lines;curCx+=u.cx-1;
  }
  flush();
  return names;
}
/* Transform a function into dispatcher + helpers.
   opts: {outer:Map, fileHelpers, fileTag, dispName (nested), nested:bool, extraLocals:Set, switchTable:bool}
   Returns dispatcher text (for nested: full dispatcher function text; for top: replacement function text). */
function transformFunction(src,fn,opts){
  const own=opts.ownOverride||collectLocals(fn);
  if(opts.extraLocals)opts.extraLocals.forEach(x=>own.add(x));
  const env={src,own,outer:opts.outer||new Map(),fileHelpers:opts.fileHelpers,fileTag:opts.fileTag,breakMode:opts.breakMode||null,asyncTop:!!fn.async,Lname:opts.Lname||freshName({src},'L')};
  const ctx=baseCtx();
  const stmts=fn.body&&fn.body.body?flattenStmts(fn.body.body):[];
  // hoist top-level function declarations into first chunk (assignment order)
  const fnDecls=stmts.filter(s=>s.type==='FunctionDeclaration');
  const rest=stmts.filter(s=>s.type!=='FunctionDeclaration');
  let helperNames=[];
  if(fnDecls.length)helperNames.push(...chunkHelpers(env,fnDecls,ctx));
  helperNames.push(...chunkHelpers(env,rest,ctx));
  const paramBound=[];fn.params.forEach(p=>boundNames(p).forEach(x=>paramBound.push(x)));
  const asyncKw=(fn.async||env.asyncTop)?'async ':'';
  let head,init;
  if(opts.nested){
    const paramsText=fn.params.map(p=>src.slice(p.start,p.end)).join(',');
    head=asyncKw+'function '+opts.dispName+'(Lup,__this,__args'+(paramsText?','+paramsText:'')+'){';
    init='var '+env.Lname+'={__up:Lup,__this:__this,__args:__args};';
  }else{
    const paramsText=fn.params.map(p=>src.slice(p.start,p.end)).join(',');
    if(fn.type==='ArrowFunctionExpression')head=asyncKw+'('+paramsText+')=>{';
    else head=asyncKw+'function '+(fn.id?fn.id.name:'')+'('+paramsText+'){';
    init='var '+env.Lname+'={__this:this,__args:arguments};';
  }
  init+=paramBound.map(x=>env.Lname+'.'+x+'='+x+';').join('');
  let body=init;
  body+='var __hs=['+helperNames.join(',')+'];for(var __i=0;__i<__hs.length;__i++){var __o='+(env.asyncTop?'await ':'')+'__hs[__i]('+env.Lname+');if(__o&&__o.__r)return __o'+(opts.returnObj?'':'.v')+'}';
  if(opts.endReturn)body+=opts.endReturn;
  body+='}';
  const text=head+body;
  if(opts.nested){env.fileHelpers.push(text);return text}
  return text;
}
module.exports={parse,collectLocals,flattenStmts,cxOf,linesOf,fnSize,transformFunction,makeUnits,chunkHelpers,rewriteText,baseCtx,cloneCtx,boundNames,warnings,freshName,walkAll,isFn,MAXL,MAXCX};
