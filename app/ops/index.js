import {st,commit,mk,undo,redo,pick} from '../state.js'
import * as o from './organize.js'
import * as w from './watermark.js'

const tg=()=>st.sel.size?st.sel:st.cur==null?new Set():new Set([st.cur])
const has=()=>st.pages.length>0
const rt=d=>({run:()=>commit(o.rot(st.pages,tg(),d)),ok:has})

export const ops={
rotl:rt(-90),
rotr:rt(90),
rot2:rt(180),
dup:{run:()=>commit(o.dup(st.pages,tg(),mk)),ok:has},
del:{run:()=>commit(o.del(st.pages,tg())),ok:()=>has()&&tg().size<st.pages.length},
all:{run:()=>pick(st.pages.map(p=>p.id)),ok:has},
none:{run:()=>pick([]),ok:()=>st.sel.size>0},
inv:{run:()=>pick(st.pages.filter(p=>!st.sel.has(p.id)).map(p=>p.id)),ok:has},
undo:{run:undo,ok:()=>st.undo.length>0},
redo:{run:redo,ok:()=>st.redo.length>0},
revert:{run:()=>{const f=st.undo[0];commit(f.pages,f.ops)},ok:()=>st.undo.length>0},
clrs:{run:()=>commit(w.clr(st.pages,tg())),ok:()=>st.pages.some(p=>tg().has(p.id)&&p.ops.length)}
}

export const move=(ids,at)=>{
const r=o.mov(st.pages,new Set(ids),at)
if(r.some((x,i)=>x!==st.pages[i]))commit(r)
}

export const sub=()=>o.ext(st.pages,st.sel)

export const stamp=(s,who)=>{
const ids=who==='all'?new Set(st.pages.map(p=>p.id)):who==='sel'&&st.sel.size?st.sel:new Set([st.cur])
commit(w.add(st.pages,ids,s))
return ids.size
}
