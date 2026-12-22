import pathlib, shutil, hashlib, json
APP=pathlib.Path('/home/hatch/workspace/proactivity/gpt-fix-gate/app')
BK=pathlib.Path('/home/hatch/workspace/proactivity/ast3-clear/backup-pre')
BK.mkdir(parents=True,exist_ok=True)
pay=APP/'main/ipc/pay-tools.js'; qr=APP/'renderer/shared/00-qrcode.js'
exc=pathlib.Path('/home/hatch/workspace/proactivity/gpt-fix-gate/CODE_EXCEPTIONS.json')
for p,n in [(pay,'pay-tools.js'),(qr,'00-qrcode.js'),(exc,'CODE_EXCEPTIONS.json')]:
    shutil.copyfile(p,BK/n)
s=pay.read_text()
helpers='''function __paySignHandler(__fsL101589){return async (event, params) => {
  if (!__fsL101589.payParamsOk(params)) return { ok: false, error: 'bad_params' };
  if (__fsL101589.ctx.DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: __fsL101589.ctx.DSCJ_DB_BLOCKED };
  const cfg = __fsL101589.paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (cfg.signType !== 'md5') return { ok: false, error: 'sign_type_not_md5' };
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  return { ok: true, sign: __fsL101589.paySignMain(params, cfg.secret) };
}}
function __payVerifyHandler(__fsL101589){return async (event, params) => {
  if (!__fsL101589.payParamsOk(params)) return { ok: false, error: 'bad_params' };
  const cfg = __fsL101589.paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  if (cfg.signType !== 'md5' || !params.sign) return { ok: true, verified: false, reason: 'no_sign' };
  const expect = __fsL101589.paySignMain(params, cfg.secret);
  const got = String(params.sign).toUpperCase();
  const verified = got.length === expect.length &&
    require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(expect));
  return { ok: true, verified };
}}
function __payConfigStatusHandler(__fsL101589){return async () => {
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' }; // V06-491: 配置状态不向未验真会话披露
  const cfg = __fsL101589.paySecretFromDb();
  return { ok: true, configured: !!cfg, enabled: !!(cfg && cfg.enabled),
    signType: cfg ? cfg.signType : '', hasSecret: !!cfg };
}}
'''
old_sign="""__fsL101589.ipcMain.handle('dscj-pay-sign', async (event, params) => {
  if (!__fsL101589.payParamsOk(params)) return { ok: false, error: 'bad_params' };
  if (__fsL101589.ctx.DSCJ_DB_BLOCKED) return { ok: false, blocked: true, error: __fsL101589.ctx.DSCJ_DB_BLOCKED };
  const cfg = __fsL101589.paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (cfg.signType !== 'md5') return { ok: false, error: 'sign_type_not_md5' };
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  return { ok: true, sign: __fsL101589.paySignMain(params, cfg.secret) };
});"""
old_verify="""__fsL101589.ipcMain.handle('dscj-pay-verify', async (event, params) => {
  if (!__fsL101589.payParamsOk(params)) return { ok: false, error: 'bad_params' };
  const cfg = __fsL101589.paySecretFromDb();
  if (!cfg) return { ok: false, error: 'pay_not_configured' };
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' };
  if (cfg.signType !== 'md5' || !params.sign) return { ok: true, verified: false, reason: 'no_sign' };
  const expect = __fsL101589.paySignMain(params, cfg.secret);
  const got = String(params.sign).toUpperCase();
  const verified = got.length === expect.length &&
    require('crypto').timingSafeEqual(Buffer.from(got), Buffer.from(expect));
  return { ok: true, verified };
});"""
old_cfg="""__fsL101589.ipcMain.handle('dscj-pay-config-status', async () => {
  if (!(__fsL101589.ctx.ipcProofOk && __fsL101589.ctx.ipcProofOk())) return { ok: false, error: 'ipc_not_allowed' }; // V06-491: 配置状态不向未验真会话披露
  const cfg = __fsL101589.paySecretFromDb();
  return { ok: true, configured: !!cfg, enabled: !!(cfg && cfg.enabled),
    signType: cfg ? cfg.signType : '', hasSecret: !!cfg };
});"""
for old,new in [(old_sign,"__fsL101589.ipcMain.handle('dscj-pay-sign', __paySignHandler(__fsL101589));"),
                (old_verify,"__fsL101589.ipcMain.handle('dscj-pay-verify', __payVerifyHandler(__fsL101589));"),
                (old_cfg,"__fsL101589.ipcMain.handle('dscj-pay-config-status', __payConfigStatusHandler(__fsL101589));")]:
    assert s.count(old)==1, old[:60]
    s=s.replace(old,new)
anchor='function __fsc101607(__fsL101589){'
assert s.count(anchor)==1 and '__paySignHandler' not in s.split(anchor)[0]
s=s.replace(anchor,helpers+anchor)
pay.write_text(s)

q=qr.read_text()
old1="setupPositionProbePattern:function(a,b){for(var c=-1;7>=c;c++)if(!(-1>=a+c||this.moduleCount<=a+c))for(var d=-1;7>=d;d++)-1>=b+d||this.moduleCount<=b+d||(this.modules[a+c][b+d]=c>=0&&6>=c&&(0==d||6==d)||d>=0&&6>=d&&(0==c||6==c)||c>=2&&4>=c&&d>=2&&4>=d?!0:!1)}"
new1="setupPositionProbePattern:function(a,b){function cell(c,d){return c>=0&&6>=c&&(0==d||6==d)||d>=0&&6>=d&&(0==c||6==c)||c>=2&&4>=c&&d>=2&&4>=d?!0:!1}for(var c=-1;7>=c;c++)if(!(-1>=a+c||this.moduleCount<=a+c))for(var d=-1;7>=d;d++)-1>=b+d||this.moduleCount<=b+d||(this.modules[a+c][b+d]=cell(c,d))}"
old2='getLengthInBits:function(a,b){if(b>=1&&10>b)switch(a){case c.MODE_NUMBER:return 10;case c.MODE_ALPHA_NUM:return 9;case c.MODE_8BIT_BYTE:return 8;case c.MODE_KANJI:return 8;default:throw new Error("mode:"+a)}else if(27>b)switch(a){case c.MODE_NUMBER:return 12;case c.MODE_ALPHA_NUM:return 11;case c.MODE_8BIT_BYTE:return 16;case c.MODE_KANJI:return 10;default:throw new Error("mode:"+a)}else{if(!(41>b))throw new Error("type:"+b);switch(a){case c.MODE_NUMBER:return 14;case c.MODE_ALPHA_NUM:return 13;case c.MODE_8BIT_BYTE:return 16;case c.MODE_KANJI:return 12;default:throw new Error("mode:"+a)}}}'
new2='getLengthInBits:function(a,b){var t=b>=1&&10>b?[10,9,8,8]:27>b?[12,11,16,10]:41>b?[14,13,16,12]:null;if(!t)throw new Error("type:"+b);var i=a==c.MODE_NUMBER?0:a==c.MODE_ALPHA_NUM?1:a==c.MODE_8BIT_BYTE?2:a==c.MODE_KANJI?3:-1;if(0>i)throw new Error("mode:"+a);return t[i]}'
old3="getLostPoint:function(a){for(var b=a.getModuleCount(),c=0,d=0;b>d;d++)for(var e=0;b>e;e++){for(var f=0,g=a.isDark(d,e),h=-1;1>=h;h++)if(!(0>d+h||d+h>=b))for(var i=-1;1>=i;i++)0>e+i||e+i>=b||(0!=h||0!=i)&&g==a.isDark(d+h,e+i)&&f++;f>5&&(c+=3+f-5)}for(var d=0;b-1>d;d++)for(var e=0;b-1>e;e++){var j=0;a.isDark(d,e)&&j++,a.isDark(d+1,e)&&j++,a.isDark(d,e+1)&&j++,a.isDark(d+1,e+1)&&j++,(0==j||4==j)&&(c+=3)}for(var d=0;b>d;d++)for(var e=0;b-6>e;e++)a.isDark(d,e)&&!a.isDark(d,e+1)&&a.isDark(d,e+2)&&a.isDark(d,e+3)&&a.isDark(d,e+4)&&!a.isDark(d,e+5)&&a.isDark(d,e+6)&&(c+=40);for(var e=0;b>e;e++)for(var d=0;b-6>d;d++)a.isDark(d,e)&&!a.isDark(d+1,e)&&a.isDark(d+2,e)&&a.isDark(d+3,e)&&a.isDark(d+4,e)&&!a.isDark(d+5,e)&&a.isDark(d+6,e)&&(c+=40);for(var k=0,e=0;b>e;e++)for(var d=0;b>d;d++)a.isDark(d,e)&&k++;var l=Math.abs(100*k/b/b-50)/5;return c+=10*l}"
new3=("getLostPoint:function(a){var b=a.getModuleCount();"
"function p1(){for(var c=0,d=0;b>d;d++)for(var e=0;b>e;e++){for(var f=0,g=a.isDark(d,e),h=-1;1>=h;h++)if(!(0>d+h||d+h>=b))for(var i=-1;1>=i;i++)0>e+i||e+i>=b||(0!=h||0!=i)&&g==a.isDark(d+h,e+i)&&f++;f>5&&(c+=3+f-5)}return c}"
"function p2(){for(var c=0,d=0;b-1>d;d++)for(var e=0;b-1>e;e++){var j=0;a.isDark(d,e)&&j++,a.isDark(d+1,e)&&j++,a.isDark(d,e+1)&&j++,a.isDark(d+1,e+1)&&j++,(0==j||4==j)&&(c+=3)}return c}"
"function p3(){for(var c=0,d=0;b>d;d++)for(var e=0;b-6>e;e++)a.isDark(d,e)&&!a.isDark(d,e+1)&&a.isDark(d,e+2)&&a.isDark(d,e+3)&&a.isDark(d,e+4)&&!a.isDark(d,e+5)&&a.isDark(d,e+6)&&(c+=40);return c}"
"function p4(){for(var c=0,e=0;b>e;e++)for(var d=0;b-6>d;d++)a.isDark(d,e)&&!a.isDark(d+1,e)&&a.isDark(d+2,e)&&a.isDark(d+3,e)&&a.isDark(d+4,e)&&!a.isDark(d+5,e)&&a.isDark(d+6,e)&&(c+=40);return c}"
"function p5(){for(var k=0,e=0;b>e;e++)for(var d=0;b>d;d++)a.isDark(d,e)&&k++;return 10*(Math.abs(100*k/b/b-50)/5)}"
"return p1()+p2()+p3()+p4()+p5()}")
for old,new in [(old1,new1),(old2,new2),(old3,new3)]:
    assert q.count(old)==1, old[:60]
    q=q.replace(old,new)
qr.write_text(q)
data=qr.read_bytes()
lst=json.loads(exc.read_text())
lst[0]['sha256']=hashlib.sha256(data).hexdigest(); lst[0]['bytes']=len(data)
lst[0]['reason']='third-party qrcodejs 1.0.0 MIT minified; 3 over-limit functions decomposed 2026-12-22 (setupPositionProbePattern/getLengthInBits/getLostPoint), matrix equivalence tested'
lst[0]['review']='pending GPT re-approve (hash changed)'
exc.write_text(json.dumps(lst,ensure_ascii=False,indent=1)+'\n')
print('patched pay-tools bytes',pay.stat().st_size,'qrcode bytes',len(data),'sha',lst[0]['sha256'])
