const fs=require('fs'),path=require('path'),crypto=require('crypto');
const dir=__dirname;const parts=fs.readdirSync(dir).filter(f=>/^index\.html\.b64\.\d+\.txt$/.test(f)).sort();
const buf=Buffer.from(parts.map(f=>fs.readFileSync(path.join(dir,f),'utf8')).join(''),'base64');
const h=crypto.createHash('sha256').update(buf).digest('hex');
console.log('parts',parts.length,'bytes',buf.length,'sha256',h);
console.log(h==='c29354804afd6b48982a96a3a73f713903c6c1edcd50b80fefbc1baabb6b93fd'?'INDEX RECONSTRUCT PASS':'INDEX RECONSTRUCT FAIL');
if(process.argv[2])fs.writeFileSync(process.argv[2],buf);
