const fs=require('fs'),path=require('path'),crypto=require('crypto');
const ROOT=process.argv[2]?path.resolve(process.argv[2]):__dirname;
let pass=0,fail=0;
function chk(name,ok,extra=''){ if(ok){pass++;console.log('PASS '+name+' '+extra);}else{fail++;console.log('FAIL '+name+' '+extra);} }
function csv(p){const t=fs.readFileSync(path.join(ROOT,p),'utf8').trim().split('\n');const h=t[0].split(',');
  return t.slice(1).map(l=>{const c=[];let cur='',q=false;for(const ch of l){if(ch==='"')q=!q;else if(ch===','&&!q){c.push(cur);cur='';}else cur+=ch;}c.push(cur);
  const o={};h.forEach((k,i)=>o[k]=c[i]);return o;});}
function sha(p){return crypto.createHash('sha256').update(fs.readFileSync(p)).digest('hex');}
const items=csv('834-ITEM-RERUN.csv'),probes=csv('probe-runs.csv'),sum=JSON.parse(fs.readFileSync(path.join(ROOT,'SUMMARY.json'),'utf8'));
chk('items834',items.length===834,'rows='+items.length);
chk('ids_unique',new Set(items.map(r=>r.id)).size===834);
const vc={};items.forEach(r=>vc[r.rerun_verdict]=(vc[r.rerun_verdict]||0)+1);
chk('verdict_counts_match_summary',JSON.stringify(vc)===JSON.stringify(sum.item_verdicts),JSON.stringify(vc));
const hc={};items.forEach(r=>hc[r.historical_status]=(hc[r.historical_status]||0)+1);
chk('historical_749_75_5_5',hc['通过']===749&&hc['阻塞']===75&&hc['未测试']===5&&(hc['失败（局域网明文，商家已接受风险）']+hc['失败（性能P95未达标，FG部分通过）'])===5,JSON.stringify(hc));
chk('probes38',probes.length===38,'rows='+probes.length);
let logOk=0;for(const r of probes){const p=path.join(ROOT,'logs/probes',r.probe+'.stdout.log');
  if(fs.existsSync(p)&&sha(p)===r.stdout_sha256&&fs.statSync(p).size===+r.stdout_bytes)logOk++;}
chk('probe_logs_sha38',logOk===38,'ok='+logOk);
let passItems=items.filter(r=>r.rerun_verdict==='PASS_item');
chk('pass_items_have_evidence',passItems.every(r=>r.probe&&r.command&&r.evidence_sha256),'n='+passItems.length);
chk('blocked_not_counted_pass',items.filter(r=>r.rerun_verdict.startsWith('BLOCKED')).every(r=>!/PASS_item/.test(r.note)));
function walk(dir,base=''){let out=[];for(const e of fs.readdirSync(dir,{withFileTypes:true})){
  const rel=base?base+'/'+e.name:e.name;
  if(e.isDirectory())out=out.concat(walk(path.join(dir,e.name),rel));else out.push(rel);}return out;}
const allFiles=walk(ROOT).filter(f=>f!=='HASHES.csv'&&f!=='LOG-SHA256.csv').sort();
for(const [mf,prefix] of [['HASHES.csv',''],['LOG-SHA256.csv','logs/']]){
  const rows=csv(mf);let ok=0;
  const expect=allFiles.filter(f=>prefix?f.startsWith('logs/'):!f.startsWith('logs/'));
  chk('manifest_exact_set_'+mf,JSON.stringify(rows.map(r=>r.path).sort())===JSON.stringify(expect),'rows='+rows.length+' expect='+expect.length);
  for(const r of rows){const p=path.join(ROOT,r.path);
    if(fs.existsSync(p)&&sha(p)===r.sha256&&fs.statSync(p).size===+r.bytes)ok++;}
  chk('manifest_'+mf,rows.length>0&&ok===rows.length,'ok='+ok+'/'+rows.length);
}
chk('baseline_sha',sum.baseline_sha==='ab90c313ecec21326f624339605fb098163f876a'&&items.every(r=>r.baseline_sha===sum.baseline_sha));
console.log(`RESULT ${fail===0?'PASS':'FAIL'} pass=${pass} fail=${fail}`);
process.exit(fail===0?0:1);
