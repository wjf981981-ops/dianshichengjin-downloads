 case "po-refund-settle":{var prs=poById(id);if(!prs)break;
   var prsDue=poReceivedAmount(prs);
   var prsPaid=prs.payAmt!=null?prs.payAmt
    :(prs.payStatus==="已付"?prsDue:0);
   var prsOver=r2(Math.max(0,prsPaid-prsDue));
   if(prsOver<=0){toast("没有待供应商退款");break}
   prs.payAmt=r2(prsPaid-prsOver);prs.refundDue=0;
   prs.payStatus=prsDue>0&&prs.payAmt>=prsDue?"已付":prs.payAmt>0&&prsDue>0?"部分已付":"未付";
   (prs.supplierRefunds||[]).forEach(function(x){
    if(x.status==="待供应商退款/抵扣")x.status="已退款/已抵扣"});
   if(!Array.isArray(prs.payments))prs.payments=[];
   prs.payments.unshift({at:localToday()+" "+nowT(),amt:-prsOver,
    by:loginPersonName()||"",note:"供应商退款/抵扣"});
   log("供应商退款",prs.no+" 退回/抵扣 "+money(prsOver));
   save();closeModal();stockTab="buy";render();
   toast(prs.no+" 供应商已退款/抵扣 "+money(prsOver)
    +"，已付 "+money(prs.payAmt)+" / 应付 "+money(prsDue));break}
 case "po-approve":{var poa=poById(id);
   if(poa&&poa.status==="申请待审批"){poa.status="待到货";
    log("采购审批",poa.no+" 已批准");save();render();
    toast(poa.no+" 已批准，可以到货入库")}break}
 case "po-reject":{var porj=poById(id);
   if(porj&&porj.status==="申请待审批"){porj.status="已驳回";
    var _rrq=poRestoreReq(porj);
    log("采购审批",porj.no+" 已驳回"
     +(_rrq?"，申购单 "+_rrq.no+" 恢复待采购":""));save();render();
    toast(porj.no+" 已驳回"
     +(_rrq?"，申购单已恢复待采购，可重新转采购":""))}break}
 }
}
