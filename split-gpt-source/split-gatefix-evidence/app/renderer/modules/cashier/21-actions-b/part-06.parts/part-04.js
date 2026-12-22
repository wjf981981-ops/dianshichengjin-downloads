function handlePayAct(act,el,id){
 switch(act){
 case "pay-method":co.method=el.getAttribute("data-p");
   $$("#co-pays .btn").forEach(function(b){b.classList.toggle("pri",b===el)});
    coPayNoteUpdate();coRecalc();break;
 case "pay-add":{var pn=el.getAttribute("data-name");
   if(payListEnsure().some(function(x){return x.name===pn})){toast("已有「"+pn+"」，在上面启用就行");break}
   S.settings.payList.push({name:pn,on:true});payListSyncFlags();save();render();
   toast("已新增支付方式："+pn+"，结账页能选了");break}
 case "pay-add-custom":{var cn=(($("#pay-custom-name")||{}).value||"").trim();
   if(!cn){toast("先填支付方式名称");break}
   if(payListEnsure().some(function(x){return x.name===cn})){toast("已有「"+cn+"」");break}
   S.settings.payList.push({name:cn,on:true});payListSyncFlags();save();render();
   toast("已新增支付方式："+cn+"，结账页能选了");break}
 case "pay-up":case "pay-down":{var pi=parseInt(el.getAttribute("data-i"),10),
   pj=act==="pay-up"?pi-1:pi+1,L9=payListEnsure();
   if(pj<0||pj>=L9.length)break;
   var tmp9=L9[pi];L9[pi]=L9[pj];L9[pj]=tmp9;save();render();break}
 case "pay-edit":{var ei=parseInt(el.getAttribute("data-i"),10),ex=payListEnsure()[ei];
   if(!ex)break;
   showModal('<h2>编辑支付方式</h2><label class="f"><span>名称</span>'
    +'<input id="pay-edit-name" value="'+esc(ex.name)+'"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn red" data-act="pay-del" data-i="'+ei+'">删除</button>'
    +'<button class="btn pri big" data-act="pay-edit-save" data-i="'+ei+'">保存</button></div>');
   break}
 case "pay-edit-save":{var si=parseInt(el.getAttribute("data-i"),10),
   sn=(($("#pay-edit-name")||{}).value||"").trim(),sx=payListEnsure()[si];
   if(!sx||!sn){toast("名称不能为空");break}
   if(payListEnsure().some(function(x,j){return j!==si&&x.name===sn})){toast("已有「"+sn+"」");break}
   sx.name=sn;payListSyncFlags();save();closeModal();render();
   toast("支付方式已改名为："+sn);break}
 case "pay-del":{var di=parseInt(el.getAttribute("data-i"),10),dx=payListEnsure()[di];
   if(!dx)break;S.settings.payList.splice(di,1);payListSyncFlags();save();closeModal();render();
   toast("已删除支付方式："+dx.name);break}
 case "pay-save":payListSyncFlags();
   S.settings.tableware=$("#sys-tableware").checked;
    S.settings.tablewarePrice=parseFloat($("#sys-tableware-price").value)||0;
    render();toast("支付设置已保存"+(S.settings.tableware?"，餐具 "+money(S.settings.tablewarePrice)+"/人":""));break;
 case "pay-gateway-save":{if(!payAdminOk()){toast("支付设置仅老板/店长可改");break}var pg=ensurePayCfg();
   var _pgCand=payCfgCandidate({enabled:$("#pg-enabled").checked,
    mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value,
    rate:$("#pg-rate").value.trim()||"3.8"});
   var _pgVal=payCfgValidate(_pgCand);
   if(!_pgVal.ok){toast(_pgVal.msg+"，正式配置没改");break}
   var _pgOld=(pg.enabled?"开通":"关闭")+" "+pg.mode+" 商户号 "
    +(pg.mchId||"未填")+" 接口 "+(pg.apiUrl||"未填")+" 签名 "+pg.signType;
   pg.enabled=_pgCand.enabled;pg.mode=_pgCand.mode;pg.apiUrl=_pgCand.apiUrl;
   pg.mchId=_pgCand.mchId;pg.secret=_pgCand.secret;
   pg.signType=_pgCand.signType;pg.rate=_pgCand.rate;
   log("真支付设置",_pgOld+" → "+(pg.enabled?"开通":"关闭")+" "+pg.mode
    +" 商户号 "+(pg.mchId||"未填")+" 接口 "+(pg.apiUrl||"未填")
    +" 签名 "+pg.signType+($("#pg-secret").value.trim()?" 密钥已更新":"")
    +(_pgVal.warn?"（"+_pgVal.warn+"）":""));
   save();render();
   toast(pg.enabled?(payReady()?"真支付已开通，结账扫付款码到账才结账"
     :"真支付还没配全："+(pg.mode==="cloud"?"云端模式要先云端登录":"填接口地址和商户号"))
    :"真支付已关闭，微信/支付宝按线下已收款记账");break}
 case "pay-recon-run":{var _prt=(($("#pay-recon-text")||{}).value||"").trim();
   if(!_prt){toast("先导入平台账单 CSV，或把账单内容粘贴到框里再对账");break}
   var _prr=payReconcileCsv(_prt);
   if(!_prr.ok){toast("对账没跑成："+_prr.error);break}
   render();toast("平台对账完成：账单 "+_prr.total+" 笔，对上 "+_prr.matched
    +" 笔，差异 "+_prr.diffCount+" 笔"+(_prr.diffCount?"，看下方差异清单":""));break}
 case "pay-gateway-test":{if(!payAdminOk()){toast("支付设置仅老板/店长可改");break}var pgm=$("#pg-msg");
   /* 测试只用候选配置, 不改正式收款主体(旧逻辑直接改 pg2,
      没保存也换了商户号/密钥且无审计日志) */
   var pg2=payCfgCandidate({enabled:true,mode:$("#pg-mode").value,
    apiUrl:$("#pg-url").value.trim().replace(/\/+$/,""),
    mchId:$("#pg-mch").value.trim(),
    secret:$("#pg-secret").value.trim(),
    signType:$("#pg-sign").value});
   var _pgVal2=payCfgValidate(pg2);
   if(!_pgVal2.ok){if(pgm)pgm.textContent=_pgVal2.msg;toast(_pgVal2.msg);break}
   if(pgm)pgm.textContent="正在测试接口…";
   payReq("/query",{mchId:pg2.mchId,outTradeNo:"TEST"+Date.now(),tradeNo:""},pg2)
   .then(function(d){var msg="接口能连通，返回 status="+(d.status||d.tradeStatus||"（无）")
      +"。保存设置并打开开通后即可真收款。";
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)})
   .catch(function(e){var msg="接口测试没通："+(e.message||e);
     var el2=$("#pg-msg");if(el2)el2.textContent=msg;toast(msg)});
   break}
 case "pay-auth-submit":{var ac=$("#co-auth-code");
   payCreate(ac?ac.value.trim():"");break}
 case "pay-qr-create":payCreate("");break;
 case "pay-query-now":
   if(co&&co._payOrder){co._payOrder.deadline=Date.now()+60000;
    payPanelStatus("正在查询付款状态…");payPoll(true)}
   else payPanelStatus("还没下单，先扫客人付款码或生成收款码",true);
   break;
 case "prepaid-acct-add":{
   var ppName=(($("#pp-name")||{}).value||"").trim();
   var ppPhone=(($("#pp-phone")||{}).value||"").trim();
   var ppAmt=Math.round((parseFloat(($("#pp-amount")||{}).value)||0)*100)/100;
   var ppMethod=($("#pp-method")||{}).value||"现金";
   var ppTrade=(($("#pp-trade")||{}).value||"").trim();
   if(!ppName){toast("填客户姓名");break}
   if(!(ppAmt>0)){toast("填预付金额");break}
   var ppAcct=prepaidAccounts().filter(function(a){
    return ppPhone&&a.phone===ppPhone&&(!a.status||a.status==="正常")})[0];
   if(!ppAcct){ppAcct={id:uid("ppa"),name:ppName,phone:ppPhone,
     balance:0,status:"正常",memberId:"",createdAt:today()+" "+nowT()};
    prepaidAccounts().unshift(ppAcct)}
   ppAcct.name=ppName;ppAcct.method=ppMethod;ppAcct.tradeNo=ppTrade;
   ppAcct.balance=Math.round(((+ppAcct.balance||0)+ppAmt)*100)/100;
   prepaidLedgerAdd("收预付",ppAcct,ppAmt,ppMethod,ppTrade,"已收","",
    "预付款收款");
   log("收预付款",ppName+" "+money(ppAmt)+" "+ppMethod);
   save();render();
   toast(ppName+" 预付款已收 "+money(ppAmt)+"，余额 "+money(ppAcct.balance));
   break}
 case "prepaid-acct-refund":{
   var prAcct=prepaidAcctById(id);if(!prAcct)break;
   showModal("<h2>退预付 · "+esc(prAcct.name)+"</h2>"
    +'<p class="muted">余额 '+money(prAcct.balance||0)
    +(prAcct.method?" · 原收款 "+esc(prAcct.method):"")
    +(prAcct.tradeNo?" · 交易号 "+esc(prAcct.tradeNo):"")+"</p>"
    +'<label class="f"><span>退款金额（元）</span>'
    +'<input id="pp-refund-amt" type="number" min="0" step="0.01" value="'
    +(prAcct.balance||0)+'"></label>'
    +'<label class="f"><span>退款方式</span><select id="pp-refund-method">'
    +["现金","微信","支付宝","刷卡"].map(function(m){
      return "<option"+(m===(prAcct.method||"现金")?" selected":"")
       +">"+m+"</option>"}).join("")+"</select></label>"
    +'<label class="f"><span>退款交易号</span>'
    +'<input id="pp-refund-trade" placeholder="交易号"></label>'
    +'<div class="foot"><button class="btn" data-act="close">取消</button>'
    +'<button class="btn pri big" data-act="prepaid-acct-refund-do" data-id="'
    +esc(prAcct.id)+'">确认退预付</button></div>');
   break}
 case "prepaid-acct-refund-do":{
   var prA=prepaidAcctById(id);if(!prA)break;
   var prAmt=Math.round((parseFloat(($("#pp-refund-amt")||{}).value)||0)*100)/100;
   var prMethod=($("#pp-refund-method")||{}).value||"现金";
   var prTrade=(($("#pp-refund-trade")||{}).value||"").trim();
   if(!(prAmt>0)){toast("填退款金额");break}
   if(prAmt>(+prA.balance||0)+0.005){
    toast("退款超过预付余额 "+money(prA.balance||0));break}
   prA.balance=Math.round(((+prA.balance||0)-prAmt)*100)/100;
   prepaidLedgerAdd("退预付",prA,prAmt,prMethod,prTrade,"已退","",
    "预付款退款");
   log("退预付款",prA.name+" "+money(prAmt)+" "+prMethod);
   save();closeModal();render();
   toast(prA.name+" 已退预付 "+money(prAmt)
    +"（"+prMethod+"），余额 "+money(prA.balance));
   break}
 case "pay-panel-cancel":payPanelCancel();break;
 }
}
