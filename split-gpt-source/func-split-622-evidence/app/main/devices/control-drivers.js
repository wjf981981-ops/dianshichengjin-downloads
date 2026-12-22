'use strict';
/* split-deep: 原 main.js 第2525-2716行逐字切分 (远程控制/驱动安装)
   跨模块函数经 ctx 转发, 共享变量在 ctx 上; 函数体未改写。 */
async function __fsc101450(__fsL101447){
if (!__fsL101447.__up.ctx._ctlProc || !__fsL101447.__up.ctx._ctlProc.stdin.writable) return {__r:1,v:({ ok: false, msg: 'control_not_started' })};
__fsL101447.cmd = __fsL101447.cmd || {};
__fsL101447.types=(['move', 'click', 'dblclick', 'rclick', 'mclick', 'wheel', 'key', 'text']);
if (!__fsL101447.types.includes(__fsL101447.cmd.type)) return {__r:1,v:({ ok: false, msg: 'bad_type' })};
__fsL101447.clean=({ type: __fsL101447.cmd.type,
    px: Math.max(-20000, Math.min(20000, Number(__fsL101447.cmd.px) || 0)),
    py: Math.max(-20000, Math.min(20000, Number(__fsL101447.cmd.py) || 0)),
    dy: Math.max(-10, Math.min(10, Number(__fsL101447.cmd.dy) || 0)) });
if (__fsL101447.cmd.type === 'key') {
    __fsL101447.clean.vk = Math.max(1, Math.min(255, parseInt(__fsL101447.cmd.vk, 10) || 0));
    __fsL101447.clean.mods = (Array.isArray(__fsL101447.cmd.mods) ? __fsL101447.cmd.mods : []).slice(0, 3)
      .map(m => Math.max(1, Math.min(255, parseInt(m, 10) || 0))).filter(Boolean);
    if (!__fsL101447.clean.vk) return {__r:1,v:({ ok: false, msg: 'bad_key' })};
  }
}
async function __fsc101451(__fsL101447){
if (__fsL101447.cmd.type === 'text') {
    __fsL101447.clean.text = String(__fsL101447.cmd.text || '').slice(0, 500);
    if (!__fsL101447.clean.text) return {__r:1,v:({ ok: false, msg: 'empty_text' })};
  }
try { __fsL101447.__up.ctx._ctlProc.stdin.write(JSON.stringify(__fsL101447.clean) + '\n'); } catch (err) {
    return {__r:1,v:({ ok: false, msg: String(err && err.message || err) })};
  }
return {__r:1,v:({ ok: true })};
}
async function __fsd101449(Lup,__this,__args,e,cmd){var __fsL101447={__up:Lup,__this:__this,__args:__args};__fsL101447.e=e;__fsL101447.cmd=cmd;var __hs=[__fsc101450,__fsc101451];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101447);if(__o&&__o.__r)return __o.v}}
function __fsp101448(__fsL101447){return (async (e,cmd)=>__fsd101449(__fsL101447,__fsL101447.__this,__fsL101447.__args,e,cmd))}
async function __fsc101454(__fsL101447){
__fsL101447.allow=({
    'xprinter-80': { name: '芯烨80系列驱动.exe',
      sha256: '14172a96c50f908bf337ad14d7a4f4b3c5b2760354b0dbcbbc8e77658d807c7d' },
    'xprinter-58': { name: '芯烨58系列驱动.exe',
      sha256: 'af61d597f1f5b52d8f2458246db5e72740f5ea94429c569690d95d4498dda444' }
  });
__fsL101447._fk=(String(__fsL101447.file || ''));
__fsL101447.spec=(Object.prototype.hasOwnProperty.call(__fsL101447.allow,__fsL101447._fk) ? __fsL101447.allow[__fsL101447._fk] : null);
if (!__fsL101447.spec) return {__r:1,v:({ ok: false, msg: '未知驱动' })};
__fsL101447.name=(__fsL101447.spec.name);
__fsL101447.fs2=(require('fs'));
__fsL101447.path2=(require('path'));
({spawn:__fsL101447.spawn}=(require('child_process')));
__fsL101447.runExe=((exe) => {
    // nosemgrep: javascript.lang.security.detect-child-process.detect-child-process -- exe为驱动白名单且已验SHA256,shell:false
    try { __fsL101447.spawn(exe, [], { detached: true, stdio: 'ignore' , shell: false}).unref(); return true; }
    catch (e) { return false; }
  });
__fsL101447.candidates=([__fsL101447.path2.join(__fsL101447.__up.ctx.appDir, 'drivers', __fsL101447.name),
    __fsL101447.path2.join(process.resourcesPath || '', 'app', 'drivers', __fsL101447.name),
    __fsL101447.path2.join(__fsL101447.__up.app.getPath('userData'), 'drivers', __fsL101447.name)]);
__fsL101447.local=(__fsL101447.candidates.find(c => { try { return __fsL101447.fs2.existsSync(c) && __fsL101447.fs2.statSync(c).size > 1024*1024; } catch (e) { return false; } }));
if (__fsL101447.local) {
    const v = await __fsL101447.__up.verifyInstaller(__fsL101447.local, { sha256: __fsL101447.spec.sha256 });
    if (v.ok) return {__r:1,v:(__fsL101447.runExe(__fsL101447.local)
      ? { ok: true, msg: '驱动包哈希校验通过，已打开安装包，按提示装完再插打印机' }
      : { ok: false, msg: '启动安装包失败' })};
    // 本地包哈希不对(损坏/被换): 不运行, 落到下面重新下载并再校验
  }
__fsL101447.destDir=(__fsL101447.path2.join(__fsL101447.__up.app.getPath('userData'), 'drivers'));
try { __fsL101447.fs2.mkdirSync(__fsL101447.destDir, { recursive: true }); } catch (e) {}
__fsL101447.dest=(__fsL101447.path2.join(__fsL101447.destDir, __fsL101447.name));
__fsL101447.lastErr=(null);
}
async function __fsc101455(__fsL101447){
for (__fsL101447.base of __fsL101447.__up.ctx.DRIVER_MIRRORS) {
    try {
      const res = await fetch(__fsL101447.base + encodeURIComponent(__fsL101447.name),
        { cache: 'no-store', signal: AbortSignal.timeout(120000) });
      if (!res.ok) throw new Error('HTTP ' + res.status);
      const buf = Buffer.from(await res.arrayBuffer());
      if (buf.length < 1024*1024) throw new Error('驱动包不完整');
      __fsL101447.fs2.writeFileSync(__fsL101447.dest, buf);
      const v = await __fsL101447.__up.verifyInstaller(__fsL101447.dest, { sha256: __fsL101447.spec.sha256 });
      if (!v.ok) { try { __fsL101447.fs2.unlinkSync(__fsL101447.dest); } catch (e) {} throw new Error(v.msg); }
      return {__r:1,v:(__fsL101447.runExe(__fsL101447.dest)
        ? { ok: true, msg: '驱动包下载完，哈希校验通过，已打开安装包，按提示装完再插打印机' }
        : { ok: false, msg: '驱动包已下载，启动安装包失败' })};
    } catch (e) { __fsL101447.lastErr = e; }
  }
return {__r:1,v:({ ok: false, msg: '驱动包下载失败：' + String(__fsL101447.lastErr && __fsL101447.lastErr.message || __fsL101447.lastErr) + '，检查网络再试，或用官网链接下载' })};
}
async function __fsd101453(Lup,__this,__args,event,file){var __fsL101447={__up:Lup,__this:__this,__args:__args};__fsL101447.event=event;__fsL101447.file=file;var __hs=[__fsc101454,__fsc101455];for(var __i=0;__i<__hs.length;__i++){var __o=await __hs[__i](__fsL101447);if(__o&&__o.__r)return __o.v}}
function __fsp101452(__fsL101447){return (async (event,file)=>__fsd101453(__fsL101447,__fsL101447.__this,__fsL101447.__args,event,file))}
function __fsc101456(__fsL101447){
({_os:__fsL101447._os,app:__fsL101447.app,execFile:__fsL101447.execFile,ipcMain:__fsL101447.ipcMain}=(__fsL101447.ctx));
__fsL101447.verifyInstaller=((...a) => __fsL101447.ctx.verifyInstaller(...a));
__fsL101447.ctx.CTL_PS = `
$off = if ([IntPtr]::Size -eq 8) { 8 } else { 4 }
$code = @"
using System;using System.Runtime.InteropServices;
public class DscjIn{
 [StructLayout(LayoutKind.Sequential)] public struct MOUSE{public int dx,dy;public uint data,flags,time;public IntPtr extra;}
 [StructLayout(LayoutKind.Sequential)] public struct KEY{public ushort vk,scan;public uint flags,time;public IntPtr extra;}
 [StructLayout(LayoutKind.Explicit)] public struct INPUT{[FieldOffset(0)]public uint type;[FieldOffset($off)]public MOUSE m;[FieldOffset($off)]public KEY k;}
 [DllImport("user32.dll")] public static extern uint SendInput(uint n,INPUT[] p,int size);
 [DllImport("user32.dll")] public static extern int GetSystemMetrics(int i);
 public static void Mouse(double x,double y,uint flags,int data){
  int vx=GetSystemMetrics(76),vy=GetSystemMetrics(77),vw=GetSystemMetrics(78),vh=GetSystemMetrics(79);
  var inp=new INPUT[1];inp[0].type=0;
  inp[0].m.dx=(int)((x-vx)*65535.0/Math.Max(1,vw-1));
  inp[0].m.dy=(int)((y-vy)*65535.0/Math.Max(1,vh-1));
  inp[0].m.data=(uint)data;inp[0].m.flags=flags|0x8000|0x4000;
  SendInput(1,inp,Marshal.SizeOf(typeof(INPUT)));}
 public static void Key(ushort vk,bool up){var inp=new INPUT[1];inp[0].type=1;inp[0].k.vk=vk;
  inp[0].k.flags=up?2u:0u;SendInput(1,inp,Marshal.SizeOf(typeof(INPUT)));}
 public static void Uni(char c,bool up){var inp=new INPUT[1];inp[0].type=1;inp[0].k.scan=(ushort)c;
  inp[0].k.flags=4u|(up?2u:0u);SendInput(1,inp,Marshal.SizeOf(typeof(INPUT)));}
}
"@
Add-Type -TypeDefinition $code
# 经典版真Win7只有PS2.0无ConvertFrom-Json(PS3+), 用.NET自带JavaScriptSerializer兜底
$jsonSer=$null
if(-not (Get-Command ConvertFrom-Json -ErrorAction SilentlyContinue)){
 Add-Type -AssemblyName System.Web.Extensions
 $jsonSer=New-Object System.Web.Script.Serialization.JavaScriptSerializer}
function ParseJson($line){if($jsonSer){return $jsonSer.DeserializeObject($line)};return $line|ConvertFrom-Json}
function ClickBtn($x,$y,$down,$up){[DscjIn]::Mouse($x,$y,0x0001,0);[DscjIn]::Mouse($x,$y,$down,0);[DscjIn]::Mouse($x,$y,$up,0)}
while($true){$line=[Console]::In.ReadLine();if($null -eq $line){break}
 try{$c=ParseJson $line}catch{continue}
 switch([string]$c.type){
  'move'{[DscjIn]::Mouse([double]$c.px,[double]$c.py,0x0001,0)}
  'click'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0002 0x0004}
  'dblclick'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0002 0x0004;Start-Sleep -Milliseconds 60;ClickBtn ([double]$c.px) ([double]$c.py) 0x0002 0x0004}
  'rclick'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0008 0x0010}
  'mclick'{ClickBtn ([double]$c.px) ([double]$c.py) 0x0020 0x0040}
  'wheel'{[DscjIn]::Mouse([double]$c.px,[double]$c.py,0x0001,0);[DscjIn]::Mouse([double]$c.px,[double]$c.py,0x0800,[int]([double]$c.dy*120))}
  'key'{foreach($m in @($c.mods)){if($m){[DscjIn]::Key([ushort]$m,$false)}}
        [DscjIn]::Key([ushort]$c.vk,$false);[DscjIn]::Key([ushort]$c.vk,$true)
        $rm=@($c.mods);[array]::Reverse($rm);foreach($m in $rm){if($m){[DscjIn]::Key([ushort]$m,$true)}}}
  'text'{foreach($ch in ([string]$c.text).ToCharArray()){[DscjIn]::Uni($ch,$false);[DscjIn]::Uni($ch,$true)}}
 }}`;
__fsL101447.ctx._ctlProc = null;
__fsL101447.ipcMain.handle('dscj-control-start', async () => {
  if (process.platform !== 'win32') return { ok: false, msg: '此设备不支持控制' };
  if (__fsL101447.ctx._ctlProc) return { ok: true };
  const { spawn } = require('child_process');
  __fsL101447.ctx._ctlProc = spawn('powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', __fsL101447.ctx.CTL_PS],
    { windowsHide: true, shell: false });
  __fsL101447.ctx._ctlProc.on('exit', () => { __fsL101447.ctx._ctlProc = null; });
  __fsL101447.ctx._ctlProc.on('error', () => { __fsL101447.ctx._ctlProc = null; });
  return { ok: true };
});
void((__fsL101447.ipcMain).handle(('dscj-control-send'),__fsp101448(__fsL101447)));
__fsL101447.ipcMain.handle('dscj-control-stop', async () => {
  try { if (__fsL101447.ctx._ctlProc) __fsL101447.ctx._ctlProc.kill(); } catch (e) {}
  __fsL101447.ctx._ctlProc = null;
  return { ok: true };
});
__fsL101447.ctx.DRIVER_MIRRORS = [
  'https://dianshichengjin-downloads.pages.dev/updates/drivers/',
  'https://gitee.com/wang-jianming981/diancan-updates/raw/master/updates/drivers/'
];
void((__fsL101447.ipcMain).handle(('dscj-driver-run'),__fsp101452(__fsL101447)));
}
function __fsc101457(__fsL101447){
__fsL101447.ipcMain.handle('dscj-drivers-install', async () => {
  /* W011/W017 Add-PrinterDriver/Get-PrinterDriver 是 Win8+/Server2012+
     PrintManagement 模块, Win7 没有, 旧代码在 Win7 上静默失败还报
     "以管理员运行再试"误导。Win7 改走 rundll32 printui.dll 经典入口
     预装 Generic / Text Only, 用注册表核实装没装上; 仍失败明确标注
     不支持自动预装并给手动步骤, 不假装成功。 */
  const isWin7 = process.platform === 'win32' && /^6\.1\./.test(__fsL101447._os.release() || '');
  const runPs = (script, timeout) => new Promise((res) => __fsL101447.execFile('powershell.exe',
    ['-NoProfile', '-ExecutionPolicy', 'Bypass', '-Command', script],
    { windowsHide: true, timeout: timeout || 120000 },
    (e, so, se) => res({ e, so: so || '', se: se || '' })));
  if (isWin7) {
    const listDrivers = async () => {
      const out = await runPs(
        "Get-ChildItem 'HKLM:\\SYSTEM\\CurrentControlSet\\Control\\Print\\Environments\\Windows x64\\Drivers\\Version-3' -ErrorAction SilentlyContinue | Select-Object -ExpandProperty PSChildName",
        30000);
      return out.so.split(/\r?\n/).map(x => x.trim()).filter(Boolean);
    };
    let names = await listDrivers();
    if (!names.includes('Generic / Text Only')) {
      await new Promise((res) => __fsL101447.execFile('rundll32.exe',
        ['printui.dll,PrintUIEntry', '/ia', '/m', 'Generic / Text Only',
         '/h', 'x64', '/v', 'Type 3 - User Mode',
         '/f', (process.env.SystemRoot || 'C:\\Windows') + '\\inf\\ntprint.inf'],
        { windowsHide: true, timeout: 120000 }, () => res()));
      names = await listDrivers();
    }
    const ok = names.includes('Generic / Text Only');
    return { ok, installed: ok ? ['Generic / Text Only'] : [], all: names,
      unsupported: !ok, win7: true,
      msg: ok ? '万能驱动已预装：Generic / Text Only。热敏小票选它即可打'
        : 'Win7 不支持自动预装驱动（系统没有 PrintManagement），刚才用经典方式也没装上。请手动：控制面板→设备和打印机→添加打印机→添加本地打印机→厂商选 Generic、型号选 Generic / Text Only，装完回来选它打印' };
  }
  const ps = [
    "$ErrorActionPreference='SilentlyContinue'",
    "if (Get-Command Add-PrinterDriver -ErrorAction SilentlyContinue) { @('Generic / Text Only','Microsoft IPP Class Driver','Microsoft XPS Document Writer','Microsoft Print To PDF') | ForEach-Object { Add-PrinterDriver -Name $_ } }",
    "if (Get-Command Get-PrinterDriver -ErrorAction SilentlyContinue) { Get-PrinterDriver | Select-Object -ExpandProperty Name }"
  ].join('; ');
  const out = await runPs(ps);
  const names = out.so.split(/\r?\n/).map(s => s.trim()).filter(Boolean);
  const want = ['Generic / Text Only', 'Microsoft IPP Class Driver'];
  const ok = want.filter(w => names.includes(w));
  return { ok: ok.length > 0, installed: ok, all: names,
    msg: ok.length ? ('万能驱动已预装：' + ok.join('、') + '。热敏小票选 Generic / Text Only 即可打') :
      '预装失败：这台电脑可能没有 PrintManagement 模块或权限不足。请右键以管理员身份运行点食成金再试，或手动添加打印机选 Generic / Text Only' };
});
}
module.exports = function register(ctx){var __fsL101447={__this:this,__args:arguments};__fsL101447.ctx=ctx;var __hs=[__fsc101456,__fsc101457];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL101447);if(__o&&__o.__r)return __o.v}};
