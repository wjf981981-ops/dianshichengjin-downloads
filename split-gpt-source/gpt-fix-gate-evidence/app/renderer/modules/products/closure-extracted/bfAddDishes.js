function bfAddDishes(){
 var q=_bfAddQ.trim();
 return (S.dishes||[]).filter(function(d){
  if(bfCatHidden(d.cat))return false;
  if(q&&d.name.indexOf(q)<0)return false;
  return true}).slice(0,24)}
