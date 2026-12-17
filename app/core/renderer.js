let w,k=0
const m=new Map()

const spawn=()=>{
w=new Worker(new URL('../workers/render.worker.js',import.meta.url))
w.onmessage=e=>{
const d=e.data
const r=m.get(d.id)
if(!r)return
if(d.pr!=null){if(r.pr)r.pr(d.pr);return}
m.delete(d.id)
if(d.er)r.no(Error(d.er))
else r.ok(d)
}
w.onerror=()=>{
m.forEach(r=>r.no(Error('The renderer stopped unexpectedly.')))
m.clear()
w=null
}
}

const req=(t,d,tr,pr)=>{
if(!w)spawn()
const id=++k
const p=new Promise((ok,no)=>m.set(id,{ok,no,pr}))
w.postMessage({...d,t,id},tr||[])
return{id,p}
}

export const open=(f,fid,reset)=>req('open',{f,fid,reset}).p
export const close=()=>w?req('close',{}).p:Promise.resolve()
export const reg=(iid,buf)=>{
if(!w)spawn()
w.postMessage({t:'img',iid,buf},[buf])
}
export const draw=(p,scale,hi,ex)=>{
const r=req('draw',{f:p.f,src:p.src,rot:p.rot,scale,hi,...ex})
return{id:r.id,p:r.p.then(d=>d.bmp||null)}
}
export const stop=id=>{if(w)w.postMessage({t:'stop',id})}
export const exp=(list,fx,cl,pr)=>req('exp',{list,fx,cl},null,pr).p.then(d=>d.buf)
