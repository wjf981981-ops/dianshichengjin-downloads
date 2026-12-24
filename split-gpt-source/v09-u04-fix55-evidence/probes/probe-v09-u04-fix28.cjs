'use strict';
/* U04 fix28 probe: GPT fix27 blocker - 36 shard URLs + fetcher
   allowlist used mutable main; pin to parent fix26 SHA.
   Local/headless only. */
const fs=require('fs'),path=require('path');
const HERE=__dirname;
const ROOT=fs.existsSync(path.join(HERE,'workflow-u04-fix55.yml'))?HERE:path.join(HERE,'..');
let pass=0,fail=0;
const t=(n,c)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n)};
const read=n=>fs.readFileSync(path.join(ROOT,n),'utf8');
const SHA='35ba365ef13eb22e2a52381ca17fbaaed7dfbcab';
const src=JSON.parse(read('setup-sources.json'));
const urls=src.setups.flatMap(x=>x.shards.map(y=>y.url));
t('D01 36 shard URLs all pinned to fix26 SHA, none main',urls.length===36&&urls.every(u=>u.startsWith('https://raw.githubusercontent.com/wjf981981-ops/dianshichengjin-downloads/'+SHA+'/pc/'))&&!urls.some(u=>u.includes('/main/')));
const fetch=read('fetch-recalc-setup-shards.py');
t('D02 fetcher allowlist pinned SHA, no main/pc',fetch.includes('dianshichengjin-downloads/'+SHA+'/pc/%s')&&!fetch.includes('dianshichengjin-downloads/main/pc'));
const wf=read('workflow-u04-fix55.yml'),inst=read('INSTALL-ACTIONS.md');
t('D03 workflow 36-shard wording, no stale 14',/36 个原始分片/.test(wf)&&!/14 个原始分片/.test(wf)&&!/14 片/.test(wf+inst));
t('D04 workflow+install pin fix29 audit branch',/audit\/v09-u04-fix55-rerun/.test(wf)&&/audit\/v09-u04-fix55-rerun/.test(inst));
const sd=fs.existsSync(path.join(ROOT,'logs/source-diff.txt'))?read('logs/source-diff.txt'):read('source-diff.txt');
t('D05 source-diff current fix55 vs fix54',/^fix55 vs fix54/.test(sd));
t('D06 manifest unchanged 18x8MB both versions',JSON.parse(read('setup-digest-manifest.json')).setups.every(x=>x.partSize===8388608&&x.parts.length===18));
console.log('SUMMARY pass='+pass+' fail='+fail);process.exit(fail?1:0);
