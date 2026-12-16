import {ins,mkp} from './ops/merge.js'
import {getFx} from './ops/colorize.js'

export const st={doc:null,name:'untitled.pdf',pages:[],ops:[],sel:new Set(),cur:null,fit:'fp',zoom:1,eff:1,msg:'Ready',tip:'',undo:[],redo:[],draft:null,place:null,show:true,live:null,sig:null}
const L={}
export const on=(k,f)=>{(L[k]||(L[k]=[])).push(f)}
const emit=k=>{(L[k]||[]).forEach(f=>f())}
let uid=0
export const mk=()=>++uid
export const at=()=>st.pages.findIndex(p=>p.id===st.cur)
export const sz=p=>st.doc.files[p.f].sizes[p.src]
export const fx=()=>st.live||getFx(st.ops)

export const setDoc=d=>{
st.doc=d?{name:d.name,files:{[d.fid]:d}}:null
st.name=d?d.name:'untitled.pdf'
st.pages=d?mkp(d,mk):[]
st.sel=new Set()
st.cur=st.pages.length?st.pages[0].id:null
st.undo=[]
st.redo=[]
st.fit='fp'
st.draft=null
st.place=null
st.live=null
;['doc','pages','sel','cur','hist','view','fx','draft','place'].forEach(emit)
}

const put=(pages,ops)=>{
const i=Math.max(0,at())
st.pages=pages
st.ops=ops
const ids=new Set(pages.map(p=>p.id))
st.sel=new Set([...st.sel].filter(x=>ids.has(x)))
if(!ids.has(st.cur))st.cur=pages.length?pages[Math.min(i,pages.length-1)].id:null
;['pages','sel','cur','hist','fx'].forEach(emit)
}

export const commit=(pages,ops=st.ops)=>{
st.undo.push({pages:st.pages,ops:st.ops})
if(st.undo.length>100)st.undo.shift()
st.redo=[]
st.live=null
put(pages,ops)
}

export const undo=()=>{
const s=st.undo.pop()
if(!s)return
st.redo.push({pages:st.pages,ops:st.ops})
put(s.pages,s.ops)
}

export const redo=()=>{
const s=st.redo.pop()
if(!s)return
st.undo.push({pages:st.pages,ops:st.ops})
put(s.pages,s.ops)
}

export const addFiles=(es,pos)=>{
es.forEach(e=>{st.doc.files[e.fid]=e})
const np=es.flatMap(e=>mkp(e,mk))
commit(ins(st.pages,pos,np))
st.sel=new Set(np.map(p=>p.id))
st.cur=np[0].id
emit('sel')
emit('cur')
}

export const pick=ids=>{st.sel=new Set(ids);emit('sel')}
export const go=id=>{if(st.cur===id)return;st.cur=id;emit('cur')}
export const step=d=>{
const p=st.pages[Math.min(st.pages.length-1,Math.max(0,at()+d))]
if(p)go(p.id)
}
export const say=m=>{st.msg=m;emit('msg')}
export const tip=t=>{if(st.tip!==t){st.tip=t;emit('msg')}}
export const view=(fit,z)=>{st.fit=fit;if(z!=null)st.zoom=z;emit('view')}
export const zoom=z=>view(null,Math.min(4,Math.max(.1,z)))
export const setEff=z=>{if(Math.abs(z-st.eff)>1e-4){st.eff=z;emit('eff')}}
export const draft=s=>{st.draft=s;emit('draft')}
export const place=s=>{st.place=s;emit('place')}
export const live=f=>{st.live=f;emit('fx')}
export const show=v=>{st.show=v;emit('show')}
export const sig=s=>{st.sig=s;emit('sig')}
