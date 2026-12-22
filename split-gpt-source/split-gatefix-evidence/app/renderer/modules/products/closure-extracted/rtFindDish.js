function rtFindDish(q){
 q=String(q||"").trim();if(!q)return null;
 return S.dishes.filter(function(x){
   return x.barcode&&String(x.barcode)===q})[0]
  ||S.dishes.filter(function(x){return x.name===q})[0]||null}
