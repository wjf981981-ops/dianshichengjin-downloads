'use strict';
/* U04 fix28 probe: GPT fix26 blockers - manifest generatedBy
   generator/verifier mismatch (+2-impl Windows rule), workflow
   tee log dir race, stale source-diff. Local/headless only. */
const fs=require('fs'),path=require('path');
const HERE=__dirname;
const ROOT=fs.existsSync(path.join(HERE,'workflow-u04-fix55.yml'))?HERE:path.join(HERE,'..');
let pass=0,fail=0;
const t=(n,c)=>{c?pass++:fail++;console.log((c?'PASS ':'FAIL ')+n)};
const read=n=>fs.readFileSync(path.join(ROOT,n),'utf8');
const gen=read('gen-digest-manifest.py'),fetch=read('fetch-recalc-setup-shards.py'),wf=read('workflow-u04-fix55.yml'),inst=read('INSTALL-ACTIONS.md');
const man=JSON.parse(read('setup-digest-manifest.json'));
const PIN='recalc-setup-digests.py + recalc-setup-digests.cjs + sha256sum (three implementations agree)';
t('C01 generatedBy generator==verifier==manifest pinned',gen.includes("'generatedBy': '"+PIN+"'")&&fetch.includes("sha256sum (three implementations agree)")&&man.generatedBy===PIN);
t('C02 sha256sum required, no 2-impl manifest',/assert sha256sum, 'sha256sum required/.test(gen)&&!/when available/.test(gen)&&man.setups.every(s=>JSON.stringify(s.implementations)===JSON.stringify(['python-hashlib','node-crypto','coreutils-sha256sum'])));
t('C03 workflow mkdir before tee, no wrapper.log at root',/mkdir -p u04-runner-out && \"\$U04_NODE\" .*tee u04-runner-out\/wrapper\.log/ /* fix41 absolute node */.test(wf)&&!/u04-runner-out-wrapper\.log/.test(wf));
const sd=fs.existsSync(path.join(ROOT,'logs/source-diff.txt'))?read('logs/source-diff.txt'):read('source-diff.txt');
t('C04 source-diff current fix55 vs fix54',/^fix55 vs fix54/.test(sd));
t('C05 workflow+install pin fix29 audit branch',/audit\/v09-u04-fix55-rerun/.test(wf)&&/audit\/v09-u04-fix55-rerun/.test(inst));
t('C06 36 shards restored via downloads pc/ raw, manifest 18x8MB',/setup-shards|downloads\/35ba365ef13eb22e2a52381ca17fbaaed7dfbcab\/pc/.test(fetch)&&JSON.parse(read('setup-sources.json')).setups.every(x=>x.shards.length===18&&x.shards.every(y=>y.url.startsWith('https://raw.githubusercontent.com/wjf981981-ops/dianshichengjin-downloads/35ba365ef13eb22e2a52381ca17fbaaed7dfbcab/pc/')))&&JSON.parse(read('setup-digest-manifest.json')).setups.every(x=>x.partSize===8388608&&x.parts.length===18));
console.log('SUMMARY pass='+pass+' fail='+fail);process.exit(fail?1:0);
