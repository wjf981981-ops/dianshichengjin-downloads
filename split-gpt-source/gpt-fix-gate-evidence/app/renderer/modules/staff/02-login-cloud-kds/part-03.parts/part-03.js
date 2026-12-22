
setInterval(function(){syncNow()},30000);
setTimeout(function(){relayPoll();syncNow()},4000);
function cloudLoginHtml(){
 var a=cloudAccount();
 if(a&&cloudToken()){
  return '<div class="card" style="max-width:640px"><h3>云端账号</h3>'
   +'<p class="muted"><b>'+esc(a.display_name||a.phone||"")+'</b> · '+esc(maskPhone(a.phone||""))
   +' · '+esc(cloudRoleName(a.role))
   +(a.store_id?' · 门店 '+esc(a.store_id):"")
   +(a.group_id?' · 集团 '+esc(a.group_id):"")+'</p>'
   +'<div class="row"><button class="btn danger" data-act="cloud-logout">退出云端账号</button></div></div>'}
 return '<div class="card" style="max-width:640px"><h3>云端账号登录</h3>'
  +'<div class="cols"><label class="f"><span>手机号</span>'
  +'<input id="cloud-login-phone" type="tel" placeholder="手机号" aria-label="云端账号手机号"></label>'
  +'<label class="f"><span>密码</span>'
  +'<input id="cloud-login-pass" type="password" placeholder="密码" aria-label="云端账号密码"></label></div>'
  +'<div class="row" style="align-items:center;gap:12px;flex-wrap:wrap"><button class="btn pri big" data-act="cloud-login">云端登录</button>'
  +'<span class="cloud-login-msg" role="status" style="font-weight:800;font-size:15px"></span></div></div>'}
var termF="all",termQ="",opPerson="全部",opType="全部";
var tqArea="全部",tqPicked=null,tqGenerated=false,tqPrintMode=false;
var mergeMode="",mergeSel=[],pendingLink=null,pickMode="",selTableId="",expandedTableId="",lastTableClick={id:"",at:0};
/* 桌台展开查看：鼠标拿走就恢复原样（选中保留，再点一次仍进入） */
document.addEventListener("mouseout",function(e){
 var card=e.target&&e.target.closest?e.target.closest('.table-card.expanded[data-act="table"]'):null;
 if(!card)return;
 if(e.relatedTarget&&card.contains(e.relatedTarget))return;
 card.classList.remove("expanded");card.classList.remove("expand-left");
 if(expandedTableId===card.getAttribute("data-id"))expandedTableId=""});
var memQ={open:"",table:"",waiter:"",co:""},pendingMemberId="",waiterMemberId="";
var ICONS={
 home:'<path d="M4 11.5 12 4l8 7.5"/><path d="M6.5 9.8V20h11V9.8"/><path d="M10 20v-5h4v5"/>',
 biz:'<path d="M4.5 17.5h15"/><path d="M5.5 17.5a6.5 6.5 0 0 1 13 0"/><path d="M12 11V9"/><circle cx="12" cy="7.2" r="1.3"/><path d="M3 20.5h18"/>',
 fast:'<path d="M13 3 5.2 13H10l-1 8 7.8-10H12l1-8z"/>',
 bills:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8.5h5M9.5 12.5h5"/>',
 holds:'<path d="M7 4h10v16l-5-3.6L7 20z"/>',
 call:'<path d="M4 10.2v3.6h2.8L14 19V5l-7.2 5.2H4z"/><path d="M17.2 9.2a4.2 4.2 0 0 1 0 5.6"/>',
 data:'<path d="M6 20v-6M12 20V5M18 20v-9"/><path d="M3.5 20.5h17"/>',
 finance:'<circle cx="12" cy="12" r="8.5"/><path d="M12 6.5v11M9 9.2c.6-1 1.7-1.5 3-1.5 1.7 0 3 .9 3 2.2 0 3-6 1.6-6 4.3 0 1.3 1.3 2.2 3 2.2 1.3 0 2.4-.5 3-1.5"/>',
 reports:'<path d="M5 3.5h11L19.5 7v13.5h-14.5z"/><path d="M15.5 3.5V7.5h4"/><path d="M8.5 17v-4M12 17V9.5M15.5 17v-6"/>',
 marketing:'<path d="M4 4.5h6.8L20 13.7a2 2 0 0 1 0 2.8l-3.5 3.5a2 2 0 0 1-2.8 0L4.5 11V4.5z"/><circle cx="8.3" cy="8.3" r="1.5"/>',
 members:'<circle cx="9.5" cy="8.2" r="3.4"/><path d="M4 20c.6-3.1 2.7-4.8 5.5-4.8s4.9 1.7 5.5 4.8"/><path d="M15.8 5.4a3.4 3.4 0 0 1 0 5.9M17.3 15.5c1.6.7 2.6 2.2 2.9 4.5"/>',
 stock:'<path d="M4 8.2 12 4l8 4.2v7.6L12 20l-8-4.2z"/><path d="M4 8.2 12 12.4l8-4.2M12 12.4V20"/>',
 printers:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/>',
 scale:'<rect x="4" y="5" width="16" height="14" rx="2.5"/><path d="M7.5 9h9"/><path d="M8 15.5h.01M12 15.5h.01M16 15.5h.01" stroke-width="2.6"/>',
 devices:'<path d="M9 3.5v5M15 3.5v5"/><path d="M6.5 8.5h11v3.5a5.5 5.5 0 0 1-11 0z"/><path d="M12 17.5v3"/>',
 drawer:'<rect x="3.5" y="6" width="17" height="12" rx="2"/><path d="M3.5 10h17"/><path d="M9.5 14h5"/>',
 display:'<rect x="3.5" y="5" width="17" height="11" rx="2"/><path d="M7 9h6M7 12.5h10"/><path d="M9 20h6M12 16v4"/>',
 bigscreen:'<rect x="2.5" y="4.5" width="19" height="12" rx="2"/><path d="M6 8.5h7M6 12h12"/><path d="M9 20.5h6M12 16.5v4"/>',
 caller:'<path d="M4 9.5v5h3.5L13 19V5L7.5 9.5H4z"/><path d="M16 9a4.5 4.5 0 0 1 0 6M18.5 6.5a8 8 0 0 1 0 11"/>',
 cardreader:'<rect x="3.5" y="6" width="17" height="12" rx="2.5"/><path d="M3.5 10h17"/><path d="M6.5 14.5h4"/>',
 facepay:'<path d="M4 8V5.5A1.5 1.5 0 0 1 5.5 4H8M16 4h2.5A1.5 1.5 0 0 1 20 5.5V8M20 16v2.5a1.5 1.5 0 0 1-1.5 1.5H16M8 20H5.5A1.5 1.5 0 0 1 4 18.5V16"/><circle cx="9.5" cy="10" r=".9" fill="currentColor" stroke="none"/><circle cx="14.5" cy="10" r=".9" fill="currentColor" stroke="none"/><path d="M9 14.5c.8.9 1.8 1.3 3 1.3s2.2-.4 3-1.3"/>',
 alitouch:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 17.8h3"/><path d="M9.8 10.2a3.2 3.2 0 0 1 4.4 0M8.2 7.8a5.6 5.6 0 0 1 7.6 0"/>',
 aiscale:'<rect x="4" y="6" width="16" height="13" rx="2.5"/><path d="M7.5 10h6"/><path d="M8 15.5h.01M12 15.5h.01" stroke-width="2.6"/><path d="M17.8 3.2l.7 1.8 1.8.7-1.8.7-.7 1.8-.7-1.8-1.8-.7 1.8-.7z"/>',
 kds:'<rect x="3" y="4.5" width="18" height="12.5" rx="2"/><path d="M6.5 8.5h7M6.5 12h4.5"/><path d="m15.5 12.8 1.8 1.8 3.2-3.6"/><path d="M9 20.5h6M12 17v3.5"/>',
 kiosk:'<rect x="6" y="3.5" width="12" height="13" rx="2"/><path d="M9 7.5h6M9 11h6"/><path d="M12 16.5V20M8.5 20.5h7"/>',
 queue:'<path d="M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z"/><path d="M13.5 6v2M13.5 11v2M13.5 16v2"/>',
 dianbao:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 6h3M9.8 11h4.4M9.8 14.5h4.4"/><path d="M3.5 8.5a6 6 0 0 1 2-3.2M20.5 8.5a6 6 0 0 0-2-3.2"/>',
 callerid:'<path d="M5.5 4h4l1.5 4.5L8.8 10a12 12 0 0 0 5.2 5.2l1.5-2.2L20 14.5v4a2 2 0 0 1-2.2 2A16.5 16.5 0 0 1 3.5 6.2 2 2 0 0 1 5.5 4z"/>',
 robot:'<rect x="5" y="8" width="14" height="10" rx="3"/><path d="M12 8V4.5"/><circle cx="12" cy="4" r="1.2"/><circle cx="9.3" cy="12.5" r="1" fill="currentColor" stroke="none"/><circle cx="14.7" cy="12.5" r="1" fill="currentColor" stroke="none"/><path d="M9.5 15.8h5M3.5 12.5v3M20.5 12.5v3"/>',
 lock:'<rect x="5.5" y="10.5" width="13" height="9.5" rx="2.5"/><path d="M8.5 10.5V8a3.5 3.5 0 0 1 7 0v2.5"/><circle cx="12" cy="15" r="1.4"/><path d="M12 16.4v1.6"/>',
 sensor:'<path d="M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z"/><circle cx="12" cy="17.5" r="1.6"/><path d="M12 15.9V8"/>',
 monitor:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 camera:'<rect x="3" y="7" width="13" height="10" rx="2.5"/><path d="m16 10.5 5-2.8v8.6l-5-2.8"/><circle cx="9.5" cy="12" r="2.4"/>',
 paybox:'<rect x="7" y="3.5" width="10" height="17" rx="2.5"/><path d="M10.5 7h3"/><circle cx="12" cy="12.5" r="2.6"/><path d="M10.8 17.5h2.4"/>',
 miniapp:'<rect x="7" y="2.5" width="10" height="19" rx="2.5"/><path d="M10.5 5.5h3M9.8 10h4.4M9.8 13.5h2.8"/><circle cx="12" cy="18.2" r=".9" fill="currentColor" stroke="none"/>',
 store:'<path d="M4.5 9.5 5.8 5h12.4l1.3 4.5"/><path d="M4.5 9.5a2.6 2.6 0 0 0 5.2 0 2.6 2.6 0 0 0 4.6 0 2.6 2.6 0 0 0 5.2 0"/><path d="M6.2 12.4V20h11.6v-7.6"/><path d="M10 20v-4.6h4V20"/>',
 system:'<path d="M4.5 7.5H14M18.5 7.5h1M4.5 12h3M11.5 12h8M4.5 16.5h10.5M19.5 16.5h0"/><circle cx="16.2" cy="7.5" r="2"/><circle cx="9.3" cy="12" r="2"/><circle cx="17.2" cy="16.5" r="2"/>',
 reserve:'<rect x="4" y="6" width="16" height="14" rx="2.5"/><path d="M4 10.5h16M8.2 4v4M15.8 4v4"/>',
 boss:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 smart:'<path d="M11.5 4.5 13.2 9.8 18.5 11.5 13.2 13.2 11.5 18.5 9.8 13.2 4.5 11.5 9.8 9.8z"/><path d="M18.8 16.2l.7 1.9 1.9.7-1.9.7-.7 1.9-.7-1.9-1.9-.7 1.9-.7z"/>',
 waiter:'<path d="M3.5 10.5a13 13 0 0 1 17 0M6.2 14a8.6 8.6 0 0 1 11.6 0M9 17.4a4.4 4.4 0 0 1 6 0"/><circle cx="12" cy="20" r="1.15" fill="currentColor" stroke="none"/>',
 group:'<path d="M4 21V8l5-3v16"/><path d="M9 21V11l6-3v13"/><path d="M15 21V13l5-2v10"/><path d="M2.5 21h19"/><path d="M6.5 9h.01M6.5 13h.01M12 12h.01M12 16h.01M17.5 15h.01" stroke-width="2.4"/>',
 apply:'<rect x="6" y="4" width="12" height="17" rx="2.5"/><path d="M9.5 4.5a2.5 2.5 0 0 1 5 0"/><path d="M9.5 10.5h5M9.5 14h3.2"/><path d="m14.6 17.6 1.6 1.6 2.8-3"/>',
 tools:'<path d="M14.7 6.3a4.2 4.2 0 0 0-5.6 5L4 16.4V20h3.6l5.1-5.1a4.2 4.2 0 0 0 5-5.6l-2.9 2.9-2.4-.7-.7-2.4 3-2.8z"/>',
 receipt:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5M9.5 15h3"/>',
 calc:'<rect x="6" y="3.5" width="12" height="17" rx="2.5"/><path d="M9 7.5h6"/><path d="M9 12h.01M12 12h.01M15 12h.01M9 15.5h.01M12 15.5h.01M15 15.5h.01" stroke-width="2.6"/>',
 shot:'<path d="M4 8h3l2-2.5h6L17 8h3v11H4z"/><circle cx="12" cy="13.5" r="3.6"/>',
 remote:'<rect x="3.5" y="5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 17v3.5"/><path d="M8.5 11.2a5 5 0 0 1 7 0M10.4 13.6a2.4 2.4 0 0 1 3.2 0"/><circle cx="12" cy="15.4" r=".9" fill="currentColor" stroke="none"/>',
 ime:'<rect x="3" y="6" width="18" height="12" rx="2.5"/><path d="M6.5 10h.01M10 10h.01M13.5 10h.01M17 10h.01M6.5 13.5h.01M17 13.5h.01" stroke-width="2.4"/><path d="M9.5 13.8h5"/>',
 zip:'<path d="M12 3.5v13M7.5 12 12 16.5 16.5 12"/><path d="M4.5 20.5h15"/>',
 ip:'<path d="M7 8V4h10v4"/><rect x="4" y="8" width="16" height="7.5" rx="2"/><path d="M7 13h10v7H7z"/><circle cx="17.2" cy="11.7" r=".9" fill="currentColor" stroke="none"/>',
 chrome:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="3.6"/><path d="M12 8.4h7.6M8.9 14.2 5.2 19M15.1 14.2 11.4 20.3"/>',
 music:'<path d="M9.5 18.5V6l10-2v12.5"/><circle cx="6.8" cy="18.5" r="2.7"/><circle cx="16.8" cy="16.5" r="2.7"/>',
 wechat:'<path d="M8.8 5.5C5.6 5.5 3 7.8 3 10.7c0 1.6.9 3.1 2.3 4L4.6 17l2.6-1.3c.5.2 1 .2 1.6.2"/><path d="M21 14.6c0-2.7-2.5-4.9-5.5-4.9S10 11.9 10 14.6s2.5 4.9 5.5 4.9c.5 0 1-.1 1.5-.2l2.4 1.2-.7-2.1c1.4-.8 2.3-2.2 2.3-3.8z"/><path d="M13.4 13.4h.01M17.6 13.4h.01" stroke-width="2.5"/>',
 driver:'<circle cx="12" cy="12" r="3.2"/><path d="M12 3.5v3M12 17.5v3M3.5 12h3M17.5 12h3M6 6l2.1 2.1M15.9 15.9 18 18M18 6l-2.1 2.1M8.1 15.9 6 18"/>',
 net:'<circle cx="12" cy="12" r="8.5"/><path d="M3.5 12h17M12 3.5c2.4 2.3 3.6 5.2 3.6 8.5s-1.2 6.2-3.6 8.5c-2.4-2.3-3.6-5.2-3.6-8.5S9.6 5.8 12 3.5z"/>',
 qrgen:'<rect x="4" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="13.5" y="4" width="6.5" height="6.5" rx="1.5"/><rect x="4" y="13.5" width="6.5" height="6.5" rx="1.5"/><path d="M13.5 13.5h3v3h-3zM20 16.5v3.5h-3.5M13.5 20h.01" stroke-width="2"/>',
 barcode:'<path d="M5 5v14M8.2 5v14M11 5v14M13 5v14M16.4 5v14M19 5v14" stroke-width="1.9"/>',
 note:'<path d="M6 3.5h9L19.5 8v12.5h-13.5z"/><path d="M14.5 3.5V8.5h5M9 12.5h6M9 16h4.5"/>',
 links:'<path d="M10.5 13.5a4.5 4.5 0 0 0 6.4 0l3-3a4.5 4.5 0 1 0-6.4-6.4l-1.5 1.5"/><path d="M13.5 10.5a4.5 4.5 0 0 0-6.4 0l-3 3a4.5 4.5 0 1 0 6.4 6.4l1.5-1.5"/>',
 sysinfo:'<rect x="3.5" y="4.5" width="17" height="12" rx="2"/><path d="M9 20.5h6M12 16.5v4"/><path d="M12 8v4.2M12 14.8h.01" stroke-width="2.2"/>',
 cache:'<path d="M4.5 6.5h15M9.5 6V4h5v2M6.5 6.5l1 13h9l1-13"/><path d="M10 10.5v5.5M14 10.5v5.5"/>',
 logexp:'<path d="M6.5 3.5h11V20l-1.8-1.4-1.9 1.4-1.8-1.4L10.2 20l-1.9-1.4L6.5 20z"/><path d="M9.5 8h5M9.5 11.5h5"/><path d="M12 17.5v-4M10.2 15.3 12 13.5l1.8 1.8"/>',
 weather:'<circle cx="8" cy="8" r="3.2"/><path d="M8 2.5v1.6M2.5 8h1.6M4.1 4.1l1.2 1.2M11.9 4.1l-1.2 1.2"/><path d="M10.5 20.5h7.2a3.6 3.6 0 0 0 .6-7.1 5 5 0 0 0-9.6 1.2 3.3 3.3 0 0 0 1.8 5.9z"/>',
 bakery:'<path d="M4 21h16M5 21v-6.5A2.5 2.5 0 0 1 7.5 12h9A2.5 2.5 0 0 1 19 14.5V21"/><path d="M5 16.5c1.8 1.6 3.4 1.6 5 0s3.2-1.6 5 0 2.6 1.4 4 .4"/><path d="M12 12V8.5"/><circle cx="12" cy="6" r="1.6"/>',
 security:'<path d="M12 3l7 3v5c0 4.6-3 8.4-7 10-4-1.6-7-5.4-7-10V6z"/><path d="M9 12l2 2 4-4.5"/>',
 chat:'<path d="M21 12a8 8 0 0 1-8 8H4l2.3-2.9A8 8 0 1 1 21 12z"/><path d="M8.5 11h.01M12 11h.01M15.5 11h.01" stroke-width="2.6"/>',
 supply:'<path d="M3 7h11v9H3z"/><path d="M14 10h4l3 3v3h-7z"/><circle cx="7" cy="18" r="1.8"/><circle cx="17" cy="18" r="1.8"/>',
 delivery:'<path d="M3 17h4l2-6h6l3 4h3"/><circle cx="6" cy="19" r="2"/><circle cx="18" cy="19" r="2"/><path d="M9 6h5l2 5"/>',
 service:'<path d="M4 13a8 8 0 0 1 16 0"/><rect x="3" y="13" width="4" height="6" rx="2"/><rect x="17" y="13" width="4" height="6" rx="2"/><path d="M19 19a3 3 0 0 1-3 3h-3"/>',
 people:'<circle cx="9" cy="8" r="3.2"/><path d="M3.5 19a5.5 5.5 0 0 1 11 0"/><circle cx="17" cy="9" r="2.6"/><path d="M15.5 14.2a5 5 0 0 1 5 4.8"/>'
};
function icon(k){return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+(ICONS[k]||ICONS.home)+'</svg>'}
var NAV=[["home","首页","🏠",""],["boss","老板AI管家","✨",""],["biz","营业","🍽️","F2"],["fast","快餐","🍔",""],["bills","账单查询","🧾",""],
 ["holds","挂单","📌",""],["call","等位","📣","F5"],["delivery","外卖","🛵",""],["reports","报表","📊",""],["finance","财务","💰",""],
 ["marketing","营销活动","🎁",""],["members","会员","👥","F7"],["stock","库存","📦",""],
 ["printers","打印","🖨️",""],["devices","设备","🔌",""],["monitor","网络监控","📹",""],["group","集团管理","🏢",""],["chat","通讯中心","💬",""],["security","安全防护","🛡️",""],["apply","申请开通","📝",""],["store","店面设置","🏪",""],["miniapp","小程序","📱",""],["system","系统设置","⚙️",""],["reserve","预订","📅","F6"],["bakery","烘焙","🎂",""],["smart","智能中心","🤖",""],["service","客服","🎧",""],["tools","工具","🧰","F9"]];
/* ---------- 业态术语：按版本自动改叫法，切回餐饮版自动恢复 ----------
   零售=商品/临时商品/赠送/退货；奶茶=饮品；酒吧=酒水；烧烤做法=烤法；
   中餐/快餐/火锅/正餐+快餐用菜品原叫法。版本选择区 data-no-term 豁免，
   选项名（快餐等）保持原样才能切换。 */
function bizModeName(){try{return (S&&S.store&&S.store.mode)||""}catch(e){return ""}}
function isRetailMode(){return bizModeName()==="零售"}
function retailHide(){return isRetailMode()?' style="display:none"':""}
function fastLabel(){var m=bizModeName();
 return (m==="零售"||m==="奶茶"||m==="咖啡")?m:(m==="烘焙"?"烘焙收银":"快餐")}
var MODE_TERMS={
 "快餐":[["退菜","退单"],["上菜","出餐"]],
 "零售":[["临时菜","临时商品"],["预点菜","预订商品"],["菜品","商品"],["菜名","商品名"],
  ["特价菜","特价商品"],["点菜","选购"],["加菜","加购"],["赠菜","赠送"],["退菜","退货"],
  ["搜菜","搜商品"],["上菜","出货"],["道菜","件商品"],["里的菜就是","里的商品就是"],
  ["你的菜和","你的商品和"],["没有的菜","没有的商品"],["口味、做法、图片","口味、图片"],
  ["统一菜单","统一商品"],["演示菜单","演示商品目录"],["点餐","选购"],["用餐中","选购中"],
  ["快餐取餐","零售取货"],["取餐号","取货号"],["取餐","取货"],["快餐","零售"],
  ["堂食桌台","零售"],["堂食","零售"],["后厨","仓库"],["桌码","柜台码"],["桌台","柜台"],
  ["服务员","店员"],["沽清","售罄"],["做法","规格"]],
 "奶茶":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["里的菜就是","里的饮品就是"],
  ["你的菜和","你的饮品和"],["没有的菜","没有的饮品"],["口味、做法、图片","口味、图片"],
  ["点餐","点单"],["快餐取餐","奶茶取茶"],["取餐号","取茶号"],["取餐","取茶"],
  ["快餐","奶茶"],["后厨","吧台"],["沽清","售罄"],["口味","甜度冰量"],["做法","杯型"]],
 "咖啡":[["临时菜","临时饮品"],["预点菜","预订饮品"],["菜品","饮品"],["菜名","饮品名"],
  ["特价菜","特价饮品"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜饮品"],["上菜","出杯"],["道菜","杯饮品"],["点餐","点单"],
  ["快餐取餐","咖啡取咖"],["取餐号","取咖号"],["取餐","取咖"],
  ["快餐","咖啡"],["后厨","吧台"],["沽清","售罄"],["口味","糖度温度"],["做法","杯型做法"]],
 "酒吧":[["临时菜","临时酒水"],["预点菜","预订酒水"],["菜品","酒水"],["菜名","酒水名"],
  ["特价菜","特价酒水"],["点菜","点单"],["加菜","加单"],["赠菜","赠送"],["退菜","退单"],
  ["搜菜","搜酒水"],["上菜","上酒"],["道菜","瓶酒水"],["里的菜就是","里的酒水就是"],
  ["你的菜和","你的酒水和"],["没有的菜","没有的酒水"],["点餐","点单"],
  ["后厨","吧台"],["沽清","售罄"],["口味","喝法"],["做法","存酒"]],
 "烧烤":[["做法","烤法"]],
 "烘焙":[["临时菜","临时产品"],["菜品","产品"],["菜名","产品名"],["点菜","选购"],
  ["加菜","加购"],["赠菜","赠送"],["退菜","退货"],["搜菜","搜产品"],
  ["上菜","出炉"],["做法","规格"],["后厨","烘焙间"],["口味","甜度"],
  ["快餐","烘焙收银"],["取餐号","取货号"],["取餐","取货"]]};
var MODE_UNIT={"零售":"件","奶茶":"杯","咖啡":"杯","酒吧":"瓶"};
function modeTerms(){return MODE_TERMS[bizModeName()]||null}
function retailText(t){var terms=modeTerms();
 if(!terms||typeof t!=="string")return t;
 terms.forEach(function(x){if(t.indexOf(x[0])>=0)t=t.split(x[0]).join(x[1])});
 var unit=MODE_UNIT[bizModeName()];
 if(unit)t=t.replace(/(\d)\s*道(?=$|[：:，,、）)\s])/g,"$1 "+unit);
 return t}
function retailQueryAlt(q){var terms=modeTerms();if(!terms)return q;
 var rev=terms.slice().sort(function(a,b){return b[1].length-a[1].length});
 rev.forEach(function(x){if(q.indexOf(x[1])>=0)q=q.split(x[1]).join(x[0])});
 return q}
var TERM_RE=/菜|道|快餐|做法|口味|取餐|点餐|堂食|后厨|桌台|桌码|服务员|沽清|用餐|菜单/;
function __fsc106316(__fsL106315){
__fsL106315.root=__fsL106315.root||document.body;
if(!__fsL106315.root||!__fsL106315.root.querySelectorAll)return {__r:1,v:undefined};
__fsL106315.terms=(modeTerms());
}
function __fsc106317(__fsL106315){
if(__fsL106315.terms){
  __fsL106315.walker=(document.createTreeWalker(__fsL106315.root,NodeFilter.SHOW_TEXT,{acceptNode:function(n){
   var par=n.parentNode;if(!par)return NodeFilter.FILTER_REJECT;
   var tag=par.nodeName;
   if(tag==="SCRIPT"||tag==="STYLE"||tag==="TEXTAREA")return NodeFilter.FILTER_REJECT;
   if(tag==="OPTION"&&!par.hasAttribute("value"))return NodeFilter.FILTER_REJECT;
   if(par.closest&&par.closest("[data-no-term]"))return NodeFilter.FILTER_REJECT;
   return TERM_RE.test(n.nodeValue)?NodeFilter.FILTER_ACCEPT:NodeFilter.FILTER_REJECT}}));
  __fsL106315.nodes=([]);while(__fsL106315.walker.nextNode())__fsL106315.nodes.push(__fsL106315.walker.currentNode);
  __fsL106315.nodes.forEach(function(n){var v=retailText(n.nodeValue);
   if(v!==n.nodeValue)n.nodeValue=v})}
}
function __fsc106318(__fsL106315){
Array.prototype.forEach.call(
  __fsL106315.root.querySelectorAll("[placeholder],[title],[aria-label],[alt]"),function(el){
   if(el.closest&&el.closest("[data-no-term]"))return;
   ["placeholder","title","aria-label","alt"].forEach(function(attr){
    var cur=el.getAttribute(attr);if(cur==null)return;
    var key="termOrig"+attr.replace(/-([a-z])/g,function(m,c){return c.toUpperCase()});
    if(el.dataset[key]==null){if(!TERM_RE.test(cur))return;el.dataset[key]=cur}
    var want=__fsL106315.terms?retailText(el.dataset[key]):el.dataset[key];
    if(cur!==want)el.setAttribute(attr,want)})})
}
function applyRetailTerms(root){var __fsL106315={__this:this,__args:arguments};__fsL106315.root=root;var __hs=[__fsc106316,__fsc106317,__fsc106318];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106315);if(__o&&__o.__r)return __o.v}}
var _termQueued=false;
function queueRetailTerms(){if(_termQueued||!modeTerms())return;_termQueued=true;
 setTimeout(function(){_termQueued=false;applyRetailTerms(document.body)},0)}
if(window.MutationObserver&&document.body){
 new MutationObserver(function(muts){
  for(var i=0;i<muts.length;i++){
   var t=muts[i].target;
   if(t&&t.id!=="clock"&&!(t.closest&&t.closest("#clock"))){
    queueRetailTerms();return}}}).observe(document.body,{childList:true,subtree:true})}
function toast(msg){var t=$("#toast");
 /* 写失败时界面不报成功: 保存没落盘, 成功类提示改成未保存警告 */
 if(window._saveFailed&&/成功|已保存|保存完成|备份完成|恢复完成|导入成功/.test(String(msg||""))
  &&!/未保存|没保存|失败/.test(String(msg||"")))
  msg="⚠数据未保存成功："+msg+"（先按顶部横幅处理保存）";
 t.textContent=(typeof translateText==="function"&&typeof S!=="undefined"&&S&&S.uiLang&&S.uiLang!=="zh")
  ?translateText(retailText(msg),S.uiLang):retailText(msg);t.style.display="block";
 clearTimeout(t._h);t._h=setTimeout(function(){t.style.display="none"},2600);
 try{var m=String(msg||"");
  if(/失败|错误|不够|不见了|没找到|不能|没开|未开|填客人|先填|请填|要填/.test(m))
   window._catSurpriseUntil=Date.now()+2600;
  else if(/成功|完成|到账|已保存|已切换|已打扮|已去掉|已选|已开|已关|好了/.test(m))
   window._catHappyUntil=Date.now()+2600;
  if(typeof applyCat==="function")applyCat()}catch(e){}}
/* 钱类硬伤: 负数/零/极大值输入全拦截。合法负数字段(增减调整/盘点差异/min<0)
   放行; 零只拦 min>0 与储值额等必须>0的字段(赠送额/库存等0是合法值)。
   失焦(change)拦截并清空+提示, 保存类按钮点击再扫一遍同容器可见数字框,
   防绕过失焦直接保存落账。极大值上限: 一般1千万/积分1亿/套餐额10万。 */
function numGuardAllowNeg(el){
 var id=el.id||"";
 if(el.min!==""&&el.min!=null&&parseFloat(el.min)<0)return true;
 return id==="ba-amt"||id==="pa-pts"||/(^|[-_])(diff|delta)([-_]|$)/.test(id)}
function numGuardCap(el){
 var id=el.id||"";
 if(/^pk-(amt|gift)-/.test(id))return 100000;
 if(/^pk-points-/.test(id))return 1000000;
 if(/points|pts|积分/.test(id))return 100000000;
 return 10000000}
function numGuardZeroBad(el){
 if(/^pk-amt-/.test(el.id||""))return true;
 return el.min!==""&&el.min!=null&&parseFloat(el.min)>0}
function __fsc106320(__fsL106319){
if(!__fsL106319.el||__fsL106319.el.type!=="number"||__fsL106319.el.disabled||__fsL106319.el.readOnly)return {__r:1,v:("")};
if(__fsL106319.el.dataset&&__fsL106319.el.dataset.numInvalid)return {__r:1,v:("刚才填的数字不对，先改对再保存")};
if(__fsL106319.el.value===""||__fsL106319.el.value==null)
  return {__r:1,v:(numGuardZeroBad(__fsL106319.el)?"这一项要填大于0的数字":"")};
__fsL106319.v=(parseFloat(__fsL106319.el.value));
if(!isFinite(__fsL106319.v))return {__r:1,v:("数字填得不对")};
__fsL106319.cap=(numGuardCap(__fsL106319.el));
if(__fsL106319.el.max!==""&&__fsL106319.el.max!=null&&isFinite(parseFloat(__fsL106319.el.max)))
  __fsL106319.cap=Math.min(__fsL106319.cap,parseFloat(__fsL106319.el.max));
}
function __fsc106321(__fsL106319){
if(__fsL106319.v>__fsL106319.cap)return {__r:1,v:("数字太大了（最多 "+__fsL106319.cap+"），检查是不是多填了0")};
if(__fsL106319.v<0&&!numGuardAllowNeg(__fsL106319.el))return {__r:1,v:("不能填负数")};
if(__fsL106319.v<0&&__fsL106319.v<-__fsL106319.cap)return {__r:1,v:("数字太大了，检查是不是多填了0")};
if(__fsL106319.v===0&&numGuardZeroBad(__fsL106319.el))return {__r:1,v:("这一项要大于0，不能填0")};
if(__fsL106319.el.min!==""&&__fsL106319.el.min!=null&&__fsL106319.v<parseFloat(__fsL106319.el.min))
  return {__r:1,v:("不能小于 "+__fsL106319.el.min)};
return {__r:1,v:("")};
}
function numGuardBad(el){var __fsL106319={__this:this,__args:arguments};__fsL106319.el=el;var __hs=[__fsc106320,__fsc106321];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106319);if(__o&&__o.__r)return __o.v}}
document.addEventListener("input",function(e){
 var el=e.target;
 if(el&&el.type==="number"&&el.dataset)delete el.dataset.numInvalid},true);
document.addEventListener("change",function(e){
 var el=e.target;
 if(!el||el.type!=="number")return;
 var bad=numGuardBad(el);
 if(bad){el.value="";if(el.dataset)el.dataset.numInvalid="1";
  e.stopPropagation();
  try{toast(bad+"，已清空没保存")}catch(_e){}}},true);
function __fsc106323(__fsL106322){
__fsL106322.btn=(__fsL106322.e.target&&__fsL106322.e.target.closest?__fsL106322.e.target.closest("button"):null);
if(!__fsL106322.btn)return {__r:1,v:undefined};
__fsL106322.act=(__fsL106322.btn.getAttribute("data-act")||"");
if(!/(save|confirm|submit|-do$|add|create)/.test(__fsL106322.act)
  &&!/保存|确认|提交/.test(__fsL106322.btn.textContent||""))return {__r:1,v:undefined};
if(/(close|cancel|go|back|del|toggle)/.test(__fsL106322.act))return {__r:1,v:undefined};
__fsL106322.scope=(__fsL106322.btn.closest("#modalBox")||document.querySelector("#view")||document);
__fsL106322.inps=(__fsL106322.scope.querySelectorAll('input[type="number"]'));
}
function __fsc106324(__fsL106322){
for(__fsL106322.i=(0);__fsL106322.i<__fsL106322.inps.length;__fsL106322.i++){__fsL106322.el=(__fsL106322.inps[__fsL106322.i]);
  if(!__fsL106322.el.getClientRects||!__fsL106322.el.getClientRects().length)continue;
  __fsL106322.bad=(numGuardBad(__fsL106322.el));
  if(__fsL106322.bad){__fsL106322.e.preventDefault();__fsL106322.e.stopPropagation();
   try{toast(__fsL106322.bad+"，先改对再保存")}catch(_e){}
   try{__fsL106322.el.focus();__fsL106322.el.select()}catch(_e){}
   return {__r:1,v:undefined};}}
}
document.addEventListener("click",function (e){var __fsL106322={__this:this,__args:arguments};__fsL106322.e=e;var __hs=[__fsc106323,__fsc106324];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106322);if(__o&&__o.__r)return __o.v}},true);
/* safeQr 已前移至 01-core-state.js(拆分提升) */
function safeLink(v){return /^https?:\/\//i.test(v||"")?v:""}
function logScrub(v){return String(v==null?"":v)
 .replace(/1[3-9]\d{9}/g,function(m){return m.slice(0,3)+"****"+m.slice(7)})
 .replace(/(secret|token|password|passwd|api[_-]?key|密钥|密码|令牌)\s*[:=]?\s*[^\s,;，；]+/gi,"$1***")
 .replace(/\bsecret[-_\w]*/gi,"***").replace(/\b[0-9a-f]{40,}\b/gi,"***")}
function log(act,detail){if(!Array.isArray(S.logs))S.logs=[];
 S.logs.unshift({id:uid("log"),t:new Date().toLocaleString("zh-CN",{hour12:false}),act:logScrub(act),detail:logScrub(detail||"")});
 /* 主表留最新500(与清理上限一致), 更旧归档不删, 追查可查全量(审计53) */
 if(typeof archiveOverflow==="function")archiveOverflow("logs","logsArchive",500)}
function tableById(id){return S.tables.filter(function(t){return t.id===id})[0]}
/* split-gpt: dishById 已抽到 modules/products/ (loader 中本文件之前加载, 函数体逐字) */
function isGiftItem(i){return !!i&&(i.gift===true||i.status==="gift")}
function orderTotal(order){return order.filter(function(i){return i.status!=="returned"&&!isGiftItem(i)})
 .reduce(function(s,i){return s+i.price*i.qty},0)}
function showModal(html,wide,cls){/* 圆X与自带返回/关闭重复,全系统去掉;没自带出口的弹窗补←返回,不用圆X */if(!window._mustChangePass&&html.indexOf('data-act="close"')<0&&html.indexOf("← 返回")<0&&html.indexOf(">返回<")<0&&html.indexOf(">关闭<")<0)html='<div class="row" style="margin-bottom:12px"><button class="btn" data-act="go-back" style="font-weight:800">← 返回</button></div>'+html;var b=$("#modalBox");b.className="modal"+(wide?" wide":"")+(cls?" "+cls:"");b.innerHTML=html;b.scrollTop=0;applyRetailTerms(b);try{applyUiLang()}catch(e){}$("#mask").classList.add("show");try{renderQrs()}catch(e){}try{requestAnimationFrame(fitTableCards)}catch(e){}}
function __fsc106326(__fsL106325){
if(window._mustChangePass){toast("先改默认密码，改完才能关");return {__r:1,v:undefined};}
if(typeof coJoinReturn!=="undefined"&&coJoinReturn
  &&document.getElementById("mb-name")
  &&typeof coJoinRestore==="function"){coJoinRestore("");return {__r:1,v:undefined};}
}
function __fsc106327(__fsL106325){
if(typeof co!=="undefined"&&co&&!co._done&&document.getElementById("co-pay-panel")
  &&(co._payBusy||co._payOrder||co._payVerified)){
  try{toast("真支付处理中，先查付款状态或取消支付，不能直接关窗，避免已付未记账")}catch(e){}
  return {__r:1,v:undefined};}
try{if(typeof payStopPoll==="function")payStopPoll()}catch(e){}
}
function __fsc106328(__fsL106325){
try{if(typeof cxEndCall==="function"&&window._cxInCall)cxEndCall()}catch(e){}
try{voiceStop()}catch(e){}
try{callScanStop()}catch(e){}
try{couponScanStop()}catch(e){}
try{cardScanStop()}catch(e){}
$("#mask").classList.remove("show");
$("#modalBox").innerHTML=""
}
function closeModal(){var __fsL106325={__this:this,__args:arguments};var __hs=[__fsc106326,__fsc106327,__fsc106328];for(var __i=0;__i<__hs.length;__i++){var __o=__hs[__i](__fsL106325);if(__o&&__o.__r)return __o.v}}
$("#mask").addEventListener("click",function(e){if(e.target===this)closeModal()});
var _chipAt=0;
