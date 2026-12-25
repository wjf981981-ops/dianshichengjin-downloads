'use strict';
const fs=require('fs'),path=require('path'),crypto=require('crypto');
const root=process.argv[2]||__dirname;
const lines=fs.readFileSync(path.join(root,'HASHES.csv'),'utf8').trim().split(/\r?\n/).slice(1);
let bad=0;
for(const line of lines){const [p,sha,bytes]=line.split(',');
  const fp=path.join(root,p);
  if(!fs.existsSync(fp)){console.log('MISSING '+p);bad++;continue;}
  const buf=fs.readFileSync(fp);
  const h=crypto.createHash('sha256').update(buf).digest('hex');
  if(h!==sha||buf.length!==Number(bytes)){console.log('MISMATCH '+p);bad++;}
}
console.log('checked='+lines.length+' mismatch='+bad);
process.exit(bad?1:0);
