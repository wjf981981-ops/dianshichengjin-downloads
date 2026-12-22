'use strict';
/* vpack18 gate: domain-manifest EXACT path set + 834 suite rerun registry.
   In repo: split-gpt-source/vpack18/gate-v18.cjs ; split root = pack/..
   Args: --domain-only [--domain-manifest P] | --834-only [--mapping P]
         [--split-root P] [--pack-root P] ; unknown arg exit 2. */
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const {execFileSync}=require('child_process');
let PACK=__dirname,SPLIT=null,DM=null,MAP=null,mode='full';
const a=process.argv.slice(2);
for(let i=0;i<a.length;i++){
  if(a[i]==='--domain-only')mode='domain';
  else if(a[i]==='--834-only')mode='834';
  else if(a[i]==='--domain-manifest')DM=a[++i];
  else if(a[i]==='--mapping')MAP=a[++i];
  else if(a[i]==='--split-root')SPLIT=a[++i];
  else if(a[i]==='--pack-root')PACK=a[++i];
  else{console.error('unknown arg '+a[i]);process.exit(2);}
  if((a[i]===undefined)){console.error('missing value');process.exit(2);}
}
PACK=path.resolve(PACK); SPLIT=SPLIT?path.resolve(SPLIT):path.join(PACK,'..');
DM=DM?path.resolve(DM):path.join(SPLIT,'domain-manifest.csv');
MAP=MAP?path.resolve(MAP):path.join(SPLIT,'vpack13','834-MAPPING.csv');
let pass=0,fail=0;const fails=[];
const ok=(n,c,x)=>{if(c){pass++;console.log('PASS',n);}else{fail++;fails.push(n);console.log('FAIL',n,x===undefined?'':JSON.stringify(x).slice(0,500));}};
function walk(d,o=[]){for(const n of fs.readdirSync(d).sort()){const p=path.join(d,n);fs.statSync(p).isDirectory()?walk(p,o):o.push(p);}return o;}
function parseCsv(text){ // minimal RFC4180
  const rows=[];let row=[],cur='',q=false;
  for(let i=0;i<text.length;i++){const c=text[i];
    if(q){if(c==='"'){if(text[i+1]==='"'){cur+='"';i++;}else q=false;}else cur+=c;}
    else if(c==='"')q=true;
    else if(c===','){row.push(cur);cur='';}
    else if(c==='\n'){row.push(cur);rows.push(row);row=[];cur='';}
    else if(c!=='\r')cur+=c;}
  if(cur!==''||row.length){row.push(cur);rows.push(row);}
  return rows.filter(r=>!(r.length===1&&r[0]===''));
}

/* ---- domain exact path set ---- */
function domainCheck(){
  const APP=path.join(SPLIT,'app');
  const actual=walk(APP).filter(f=>f.endsWith('.js')).map(f=>path.relative(APP,f).split(path.sep).join('/')).sort();
  if(!fs.existsSync(DM)){ok('domain manifest exists',false,'missing '+DM);return;}
  const raw=fs.readFileSync(DM,'utf8');
  if(!raw.trim()){ok('domain manifest nonempty',false,'empty');return;}
  const rows=parseCsv(raw);
  ok('domain header exact',JSON.stringify(rows[0])===JSON.stringify(['path','domain','lines']),rows[0]);
  const data=rows.slice(1);
  const paths=data.map(r=>r[0]);
  const seen=new Set(),dup=[];
  for(const p of paths){if(seen.has(p))dup.push(p);seen.add(p);}
  ok('domain rows='+data.length+' actual_js='+actual.length,data.length===actual.length);
  ok('domain no duplicate paths',dup.length===0,dup);
  const missing=actual.filter(p=>!seen.has(p)),extra=paths.filter(p=>!actual.includes(p));
  ok('domain exact path set missing='+missing.length+' extra='+extra.length,missing.length===0&&extra.length===0,{missing:missing.slice(0,10),extra:extra.slice(0,10)});
  const DOMAINS=new Set(['funds','fulfillment','security','shared']);
  const badDom=data.filter(r=>!DOMAINS.has(r[1])).map(r=>r[0]+':'+r[1]);
  ok('domain values in {funds,fulfillment,security,shared}',badDom.length===0,badDom.slice(0,10));
  const counts={};for(const r of data)counts[r[1]]=(counts[r[1]]||0)+1;
  console.log('DOMAIN_COUNTS '+JSON.stringify(counts));
  const badLines=[];
  for(const r of data){
    if(r.length!==3){badLines.push('malformed:'+r.join('|'));continue;}
    const f=path.join(APP,r[0]);
    if(!fs.existsSync(f)){badLines.push('missing-file:'+r[0]);continue;}
    const t=fs.readFileSync(f,'utf8');
    const lines=t.split('\n').length; // manifest口径: newline count + 1 (183/183 verified)
    if(!/^(0|[1-9][0-9]*)$/.test(r[2])||Number(r[2])!==lines)badLines.push(r[0]+' manifest='+r[2]+' actual='+lines);
  }
  ok('domain lines recount exact',badLines.length===0,badLines.slice(0,10));
  const sorted=[...paths].sort();
  ok('domain paths sorted',JSON.stringify(paths)===JSON.stringify(sorted));
}

/* ---- 834 registry + rerun csv integrity ---- */
function check834(){
  if(!fs.existsSync(MAP)){ok('834 mapping exists',false,'missing');return null;}
  const rows=parseCsv(fs.readFileSync(MAP,'utf8'));
  ok('834 header exact',JSON.stringify(rows[0])===JSON.stringify(['id','group','historical_status','mapped_to_base_sha','rerun_on_split_sha','evidence_ref','note']),rows[0]);
  const data=rows.slice(1);
  ok('834 rows='+data.length,data.length===834);
  const ids=data.map(r=>r[0]),seen=new Set(),dup=[];
  for(const id of ids){if(seen.has(id))dup.push(id);seen.add(id);}
  ok('834 ids unique',dup.length===0,dup);
  const counts={};for(const r of data)counts[r[2]]=(counts[r[2]]||0)+1;
  console.log('834_HISTORICAL '+JSON.stringify(counts));
  ok('834 historical pass=749 blocked=75 untested=5 fail=5',
    counts['通过']===749&&counts['阻塞']===75&&(counts['未测试']||0)===5&&
    Object.entries(counts).filter(([k])=>k.startsWith('失败')).reduce((s,[,v])=>s+v,0)===5,counts);
  return data;
}
function rerunCsvCheck(data){
  const f=path.join(PACK,'834-RERUN.csv');
  if(!fs.existsSync(f)){ok('834 rerun csv exists',false,'missing');return;}
  const rows=parseCsv(fs.readFileSync(f,'utf8'));
  ok('834 rerun header exact',JSON.stringify(rows[0])===JSON.stringify(['id','group','historical_status','rerun_scope','rerun_verdict','evidence']),rows[0]);
  const d=rows.slice(1);
  ok('834 rerun rows='+d.length,d.length===834);
  const byId=new Map(data.map(r=>[r[0],r]));
  const bad=[];
  for(const r of d){const h=byId.get(r[0]);if(!h||h[1]!==r[1]||h[2]!==r[2])bad.push(r[0]);}
  ok('834 rerun ids/groups/status match mapping',bad.length===0,bad.slice(0,10));
  const verdicts={};for(const r of d)verdicts[r[4]]=(verdicts[r[4]]||0)+1;
  console.log('834_RERUN_VERDICTS '+JSON.stringify(verdicts));
  ok('834 rerun no item-level pass claimed',
    !Object.keys(verdicts).some(v=>v==='item_rerun_pass'),verdicts);
}

/* ---- suites rerun on this split tree ---- */
function suites(){
  const list=[
    ['boundaries','tests/probe-boundaries.cjs'],
    ['vpack17-gate','vpack17/gate-v04.cjs'],
    ['vpack16-gate','vpack16/gate-v05.cjs'],
  ];
  for(const [name,rel] of list){
    const f=path.join(SPLIT,rel);
    if(!fs.existsSync(f)){ok('suite '+name+' exists',false,rel);continue;}
    try{
      const out=execFileSync(process.execPath,[f],{encoding:'utf8',timeout:180000,cwd:SPLIT});
      const tail=out.trim().split('\n').slice(-2).join(' | ');
      console.log('SUITE '+name+' exit=0 '+tail.slice(0,300));
      ok('suite rerun '+name+' exit0',true);
    }catch(e){
      const out=String(e.stdout||'')+String(e.stderr||'');
      console.log('SUITE '+name+' exit='+(e.status??'?')+' '+out.trim().split('\n').slice(-3).join(' | ').slice(0,400));
      ok('suite rerun '+name+' exit0',false,'exit '+(e.status??'?'));
    }
  }
}

/* ---- hash manifests fail-closed exact sets ---- */
function hashes(){
  const SPEC={
    'HASHES.csv':['README.md','REPORT.md','SUMMARY.json','gate-v18.cjs','neg-test.cjs','verify-hashes.py','834-RERUN.csv','domain-pathset.csv'],
    'LOG-SHA256.csv':['logs/cleanclone-raw.log','logs/gate.stderr.log','logs/gate.stdout.log','logs/neg.stderr.log','logs/neg.stdout.log','logs/verify-hashes.stderr.log','logs/verify-hashes.stdout.log'],
  };
  for(const [name,expected] of Object.entries(SPEC)){
    const fp=path.join(PACK,name),bad=[];
    if(!fs.existsSync(fp))bad.push('missing');
    else{
      const raw=fs.readFileSync(fp,'utf8');
      if(!raw.trim())bad.push('empty');
      const rows=parseCsv(raw);
      if(JSON.stringify(rows[0])!==JSON.stringify(['path','bytes','sha256']))bad.push('bad-header');
      const data=rows.slice(1),seen=new Set();
      if(data.length!==expected.length)bad.push('row-count='+data.length+' expected='+expected.length);
      for(const r of data){
        if(r.length!==3){bad.push('malformed:'+r.join('|'));continue;}
        const [rel,bytesS,sha]=r;
        if(seen.has(rel))bad.push('duplicate:'+rel);seen.add(rel);
        if(!expected.includes(rel))bad.push('unexpected-path:'+rel);
        if(!/^(0|[1-9][0-9]*)$/.test(bytesS)){bad.push('bad-bytes:'+rel);continue;}
        if(!/^[0-9a-f]{64}$/.test(sha)){bad.push('bad-sha256:'+rel);continue;}
        const f=path.join(PACK,rel);
        if(!fs.existsSync(f))bad.push('missing-file:'+rel);
        else if(fs.statSync(f).size!==Number(bytesS)||crypto.createHash('sha256').update(fs.readFileSync(f)).digest('hex')!==sha)bad.push('content-mismatch:'+rel);
      }
      for(const rel of expected)if(!seen.has(rel))bad.push('missing-record:'+rel);
    }
    ok('hash manifest '+name+' rows='+expected.length,bad.length===0,bad);
  }
}

if(mode==='domain')domainCheck();
else if(mode==='834'){const d=check834();}
else{domainCheck();const d=check834();if(d)rerunCsvCheck(d);suites();hashes();}
console.log('RESULT '+(fail?'FAIL':'PASS')+' pass='+pass+' fail='+fail+(fails.length?' fails='+fails.join(','):''));
process.exit(fail?1:0);
