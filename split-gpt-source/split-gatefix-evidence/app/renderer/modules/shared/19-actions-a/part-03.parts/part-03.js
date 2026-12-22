function cleanCommRefs(removedIds){
 if(!S.comm||!removedIds.length)return;
 var c=S.comm;
 function keep(id){return removedIds.indexOf(id)<0}
 c.groups=(c.groups||[]).filter(function(g){
  g.members=(g.members||[]).filter(keep);
  g.admins=(g.admins||[]).filter(keep);
  if(!keep(g.owner))g.owner="me";
  return g.members.length>0||g.id==="gall"});
 Object.keys(c.msgs||{}).forEach(function(k){
  if(k.indexOf("p:")===0&&!keep(k.slice(2))){delete c.msgs[k];return}
  c.msgs[k]=(c.msgs[k]||[]).filter(function(m){return keep(m.from)});
  c.msgs[k].forEach(function(m){
   m.readBy=(m.readBy||[]).filter(keep);
   m.at=(m.at||[]).filter(keep)})});
 c.contactGroups=(c.contactGroups||[]).map(function(g){
  g.members=(g.members||[]).filter(keep);return g})
  .filter(function(g){return g.members.length>0});
 c.tasks=(c.tasks||[]).filter(function(t){
  return keep(t.from)||(t.to||[]).some(keep)}).map(function(t){
  t.to=(t.to||[]).filter(keep);
  t.doneBy=(t.doneBy||[]).filter(keep);return t});
 c.attend=(c.attend||[]).filter(function(a){return keep(a.personId)});
 c.approvals=(c.approvals||[]).filter(function(a){return keep(a.personId)});
 c.shifts=(c.shifts||[]).filter(function(a){return keep(a.personId)})}
