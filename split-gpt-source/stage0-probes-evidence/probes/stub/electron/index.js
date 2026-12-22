const exposed={};const calls=[];
module.exports={__exposed:exposed,__calls:calls,
 contextBridge:{exposeInMainWorld:(k,v)=>exposed[k]=v},
 ipcRenderer:{invoke:(c,...a)=>{calls.push([c,...a]);return Promise.resolve({ok:true})},
  send:()=>{},sendSync:(c,...a)=>{calls.push([c,...a]);return{ok:true}},on:()=>{}}};
