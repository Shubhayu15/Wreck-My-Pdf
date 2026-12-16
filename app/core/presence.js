const ch=typeof BroadcastChannel==='function'?new BroadcastChannel('wmp-presence'):null

export const watch=cb=>{
const id=Math.random().toString(36).slice(2)
const peers=new Map()
const emit=()=>cb(1+peers.size)
if(!ch){
emit()
return
}
const send=t=>ch.postMessage({t,id})
ch.onmessage=e=>{
const d=e.data
if(!d||d.id===id)return
if(d.t==='bye')peers.delete(d.id)
else{
if(d.t==='hi')send('beat')
peers.set(d.id,Date.now())
}
emit()
}
setInterval(()=>{
const n=Date.now()
peers.forEach((v,k)=>{if(n-v>75e3)peers.delete(k)})
send('beat')
emit()
},1e4)
addEventListener('pagehide',()=>send('bye'))
addEventListener('pageshow',e=>{if(e.persisted)send('hi')})
send('hi')
emit()
}
