function bfAddDish(t,dishId,half){
 var d=dishById(dishId);if(!d||!t)return;
 if(d.soldout){toast(d.name+" 已沽清");return}
 var price=half?bfR2(d.price/2):d.price;
 var name=d.name+(half?"（半份）":"");
 var ex=t.order.filter(function(i){
  return i.dishId===d.id&&i.name===name&&i.status==="new"&&i.price===price})[0];
 if(ex)ex.qty++;
 else t.order.push({key:uid("i"),dishId:d.id,name:name,price:price,
  basePrice:d.price,qty:1,note:"加菜"+(half?" · 半份":""),status:"new",
  weight:0,bfAdd:true,bfHalf:!!half});
 save();render();toast(name+" "+money(price)+" 已加入，点送单下厨")}
