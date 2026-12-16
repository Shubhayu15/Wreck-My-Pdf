export const del=(p,s)=>p.filter(x=>!s.has(x.id))
export const rot=(p,s,d)=>p.map(x=>s.has(x.id)?{...x,rot:(x.rot+d+360)%360}:x)
export const dup=(p,s,mk)=>p.flatMap(x=>s.has(x.id)?[x,{...x,id:mk()}]:[x])
export const ext=(p,s)=>p.filter(x=>s.has(x.id))
export const mov=(p,s,at)=>{
const m=p.filter(x=>s.has(x.id))
const r=p.filter(x=>!s.has(x.id))
const k=p.slice(0,at).filter(x=>s.has(x.id)).length
r.splice(at-k,0,...m)
return r
}
