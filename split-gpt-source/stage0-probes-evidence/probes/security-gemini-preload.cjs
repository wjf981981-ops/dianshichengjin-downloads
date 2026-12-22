process.env.NODE_PATH=require('path').join(__dirname,'stub');
require('module').Module._initPaths();
const el=require('electron');
require(process.env.HOME+'/workspace/.dscj-build/app/preload.js');
const E=el.__exposed;let p=0,f=0;
const ok=(n,c)=>{c?p++:f++;console.log(c?'PASS':'FAIL',n)};
(async()=>{
 ok('driverRun bad rejected',(await E.dscjTools.driverRun('../../evil.exe')).ok===false);
 ok('driverRun good passes',(await E.dscjTools.driverRun('xprinter-80')).ok===true);
 ok('softInstall bad rejected',(await E.dscjTools.softInstall('calc')).ok===false);
 ok('softInstall good passes',(await E.dscjTools.softInstall('wechat')).ok===true);
 ok('restoreBackup traversal rejected',(await E.dscjDb.restoreBackup('../点石成金.db')).ok===false);
 ok('restoreBackup good passes',(await E.dscjDb.restoreBackup('点石成金备份-2026-12-21.db')).ok===true);
 ok('payRequest http rejected',(await E.dscjDevice.payRequest('http://x.com',{})).ok===false);
 ok('payRequest array body rejected',(await E.dscjDevice.payRequest('https://x.com',[])).ok===false);
 ok('payRequest good passes',(await E.dscjDevice.payRequest('https://x.com',{a:1})).ok===true);
 ok('shotDelete traversal rejected',(await E.dscjTools.shotDelete('../a.png')).ok===false);
 console.log(p+' pass / '+f+' fail');process.exit(f?1:0);
})();
