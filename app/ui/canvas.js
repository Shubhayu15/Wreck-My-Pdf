import {st,on,go,at,setEff,zoom,sz,fx,show,place} from '../state.js'
import {draw,stop} from '../core/renderer.js'
import {unrot} from '../ops/watermark.js'
import {stamp} from '../ops/index.js'
import {get,mk} from '../ops/numbers.js'

const K=96/72
const MAXPX=16e6
const PAD=24

export const mount=r=>{
r.innerHTML='<div class="nv"><button class="b" data-c="first" title="First page">|&lt;</button><button class="b" data-c="prev" title="Previous page">&lt;</button><span>Page</span><input class="in" type="number" min="1" value="1"><span class="np">of 0</span><button class="b" data-c="next" title="Next page">&gt;</button><button class="b" data-c="last" title="Last page">&gt;|</button><label class="ck"><input type="checkbox" checked>Preview effects</label></div><div class="vw"><div class="vp"><div class="pg"><canvas></canvas></div><div class="em"><div class="cd"><img src="assets/logo.svg" alt=""><h3><span class="m-d">Drag a PDF here to begin</span><span class="m-t">Open a PDF to begin</span></h3><p>Drag one into the window, or press the button below to choose one from your device.</p><button class="b pri" data-c="open">Open PDF…</button><ol><li>Open one or more PDFs. Several files are joined into one.</li><li>Tick pages and use the buttons to rotate, delete or copy them. Drag pages to reorder.</li><li>Add a watermark or signature, or make colors dark for printing.</li><li>Press Save to get your new PDF.</li></ol><button class="b" data-c="guide">How does this work?</button></div></div></div></div>'
const vp=r.querySelector('.vp')
const pg=r.querySelector('.pg')
const cv=pg.firstChild
const em=r.querySelector('.em')
const inp=r.querySelector('.nv .in')
const np=r.querySelector('.np')
const sh=r.querySelector('.ck input')
const cx=cv.getContext('bitmaprenderer')
let shown=null
let job=null
let tm=0

const cur=()=>st.pages[at()]

const dims=(p,z)=>{
const[w,h]=sz(p)
const q=p.rot%180?[h,w]:[w,h]
return[q[0]*K*z,q[1]*K*z]
}

const eff=p=>{
if(!st.fit)return st.zoom
const[w,h]=dims(p,1)
const cw=vp.clientWidth-PAD
const ch=vp.clientHeight-PAD
const z=st.fit==='fw'?cw/w:Math.min(cw/w,ch/h)
return Math.min(4,Math.max(.1,z))
}

const css=p=>{
const[w,h]=dims(p,eff(p))
cv.style.width=w+'px'
cv.style.height=h+'px'
}

const extra=p=>{
const l=st.show?[...p.ops]:[]
const q=st.show&&!(st.draft&&st.draft.pn)?mk(get(st.ops),st.pages.indexOf(p),st.pages.length,p):null
if(q)l.push(q)
if(st.draft)l.push(st.draft)
const o={st:l}
const f=st.show?fx():null
if(f)o.fx=f
return o
}

const render=()=>{
const p=cur()
if(!p)return
const d=window.devicePixelRatio||1
const z=eff(p)
const[w,h]=dims(p,z)
const area=w*d*h*d
let s=z*K*d
if(area>MAXPX)s*=Math.sqrt(MAXPX/area)
if(job)stop(job.id)
const j=draw(p,s,true,extra(p))
job=j
j.p.then(b=>{
if(job!==j){if(b)b.close();return}
job=null
if(!b)return
cv.width=b.width
cv.height=b.height
cx.transferFromImageBitmap(b)
shown={f:p.f,src:p.src,rot:p.rot}
css(p)
}).catch(()=>{if(job===j)job=null})
}

const upd=ms=>{
const p=cur()
em.hidden=!!st.doc
pg.hidden=!p
inp.disabled=!p
inp.value=p?at()+1:''
np.textContent='of '+st.pages.length
if(!p||!vp.clientWidth)return
setEff(eff(p))
if(!shown||(shown.f===p.f&&shown.src===p.src&&shown.rot===p.rot))css(p)
clearTimeout(tm)
tm=setTimeout(render,ms)
}

on('doc',()=>{
if(job){stop(job.id);job=null}
shown=null
upd(0)
})
;['cur','pages'].forEach(k=>on(k,()=>upd(0)))
;['view','fx','draft'].forEach(k=>on(k,()=>upd(k==='view'?120:60)))
on('show',()=>{sh.checked=st.show;upd(0)})
on('place',()=>{vp.style.cursor=st.place?'crosshair':''})
new ResizeObserver(()=>{if(st.doc)upd(120)}).observe(vp)
vp.addEventListener('wheel',e=>{
if(!e.ctrlKey||!st.doc)return
e.preventDefault()
zoom(st.eff*(e.deltaY<0?1.1:1/1.1))
},{passive:false})
inp.addEventListener('change',()=>{
const p=st.pages[Math.min(st.pages.length,Math.max(1,Math.round(+inp.value||1)))-1]
if(p)go(p.id)
inp.value=at()+1
})
sh.addEventListener('change',()=>show(sh.checked))
cv.addEventListener('click',e=>{
const p=cur()
if(!st.place||!p)return
const b=cv.getBoundingClientRect()
const[nx,ny]=unrot(p.rot,(e.clientX-b.left)/b.width,(e.clientY-b.top)/b.height)
stamp({...st.place,nx,ny},'cur')
})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&st.place)place(null)})
const tp=new Map()
let d0=0
let z0=1
const dist=()=>{const[a,b]=[...tp.values()];return Math.hypot(a[0]-b[0],a[1]-b[1])||1}
vp.addEventListener('pointerdown',e=>{
if(e.pointerType!=='touch')return
tp.set(e.pointerId,[e.clientX,e.clientY])
if(tp.size===2){d0=dist();z0=st.eff}
})
vp.addEventListener('pointermove',e=>{
if(!tp.has(e.pointerId))return
tp.set(e.pointerId,[e.clientX,e.clientY])
if(tp.size===2&&d0)zoom(z0*dist()/d0)
})
const up=e=>{
tp.delete(e.pointerId)
if(tp.size<2)d0=0
}
vp.addEventListener('pointerup',up)
vp.addEventListener('pointercancel',up)
upd(0)
}
