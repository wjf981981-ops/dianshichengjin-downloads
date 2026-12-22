 case "res-deposit-refund-do":{ensureReserveCfg();
   var rdr2=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rdr2||!rdr2.deposit)break;
   if(rdr2.depositStatus!=="已收"){toast("定金状态已变，不能重复退");break}
   var rdrMethod=($("#rdr-method")||{}).value||"现金";
   var rdrTrade=(($("#rdr-trade")||{}).value||"").trim();
   var rdrOrig=rdrMethod===(rdr2.depositMethod||"")
    &&rdrTrade&&rdr2.depositTradeNo&&rdrTrade===rdr2.depositTradeNo;
   log("退定金",rdr2.name+" "+money(rdr2.deposit)+" "+rdrMethod);
   rdr2.depositStatus="已退";rdr2.depositRefundMethod=rdrMethod;
   rdr2.depositRefundTradeNo=rdrTrade;
   depositLedgerAdd("退押金",rdr2.deposit,rdrMethod,rdrTrade,"已退",
    {resId:rdr2.id,name:rdr2.name,table:rdr2.table},"预订押金退款");
   smsEnqueue({time:today()+" "+nowT(),phone:rdr2.phone,name:rdr2.name,
    text:rdr2.name+"您好，您的预订定金 "+money(rdr2.deposit)
     +(rdrOrig?" 已原路退回。":rdrMethod==="现金"
       ?" 已现金退还。":" 已通过"+rdrMethod+"退回。"),
    kind:"定金退款"});
   save();closeModal();render();
   toast(rdr2.name+" 定金 "+money(rdr2.deposit)+" 已退（"
    +rdrMethod+"）");break}
 case "res-contract":{ensureReserveCfg();
   var rct=S.reservations.filter(function(x){return x.id===id})[0];
   if(!rct)break;
   showModal("<h2>宴会合同 · "+esc(rct.name)+"</h2>"
    +'<pre style="white-space:pre-wrap;line-height:1.8;font-size:15px">'
    +esc(resContractText(rct))+"</pre>"
    +'<div class="foot"><button class="btn" data-act="close">关闭</button>'
    +'<button class="btn pri big" data-act="res-contract-dl" data-id="'+id+'">下载合同</button></div>',true);break}
 case "res-contract-dl":{ensureReserveCfg();
   var rcd=S.reservations.filter(function(x){return x.id===id})[0];
   if(rcd)download(rcd.name+"-宴会合同.txt",resContractText(rcd),"text/plain");
   toast("宴会合同已下载");break}
 }
}
