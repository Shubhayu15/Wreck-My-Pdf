import {st,on,go,pick,at,sz} from '../state.js'
import {move} from '../ops/index.js'
import {draw,stop} from '../core/renderer.js'
import {el,lazy} from '../util.js'

const RH=140
const BW=100
const BH=108
const OV=3
const CAP=300

let rail

export const slot=y=>{
const b=rail.getBoundingClientRect()
return Math.max(0,Math.min(st.pages.length,Math.round((y-b.top-2+rail.scrollTop)/RH)))
}

export const mount=r=>{
r.innerHTML='<div class="rh"><img src="assets/logo.svg" alt="" width="16" height="16"><span>Pages</span></div><div class="rb"><p class="eh">Your pages will appear here.<br>Drag a PDF into the window to start.</p><div class="rs"></div></div>'
const sc=r.querySelector('.rb')
const sp=r.querySelector('.rs')
const eh=r.querySelector('.eh')
rail=sc
const cells=new Map()
const cache=new Map()
const pend=new Map()
let dr=null
let ln=null
let raf=0
let last=null

const dp=()=>Math.min(2,window.devicePixelRatio||1)

const put=(s,b)=>{
const o=cache.get(s)
if(o)o.close()
cache.set(s,b)
if(cache.size>CAP){
const k=cache.keys().next().value
cache.get(k).close()
cache.delete(k)
}
}

const get=s=>{
const b=cache.get(s)
if(b){cache.delete(s);cache.set(s,b)}
return b
}

const pk=p=>p.f+':'+p.src
const key=p=>`${pk(p)}:${p.rot}:${cache.has(pk(p))?1:0}:${dp()}`

const paint=c=>{
const p=c.p
const b=get(pk(p))
const d=dp()
const W=BW*d
const H=BH*d
const x=c.cv.getContext('2d')
if(c.cv.width!==W){c.cv.width=W;c.cv.height=H}
const[w,h]=sz(p)
const q=p.rot%180?[h,w]:[w,h]
const s=Math.min(W/q[0],H/q[1])
const fw=q[0]*s
const fh=q[1]*s
x.setTransform(1,0,0,1,0,0)
x.clearRect(0,0,W,H)
x.translate(W/2,H/2)
x.fillStyle='#fff'
x.fillRect(-fw/2,-fh/2,fw,fh)
if(b){
x.rotate(p.rot*Math.PI/180)
x.drawImage(b,-w*s/2,-h*s/2,w*s,h*s)
}
x.setTransform(1,0,0,1,0,0)
x.strokeStyle='#000'
x.lineWidth=1
x.strokeRect(Math.round(W/2-fw/2)+.5,Math.round(H/2-fh/2)+.5,Math.round(fw)-1,Math.round(fh)-1)
c.k=key(p)
}

const need=p=>{
const s=pk(p)
if(cache.has(s)||pend.has(s))return
const[w,h]=sz(p)
const j=draw({f:p.f,src:p.src,rot:0},BH*dp()/Math.max(w,h),false,{})
pend.set(s,j)
j.p.then(b=>{
if(pend.get(s)!==j){if(b)b.close();return}
pend.delete(s)
if(!b)return
put(s,b)
cells.forEach(c=>{if(pk(c.p)===s)paint(c)})
}).catch(()=>{if(pend.get(s)===j)pend.delete(s)})
}

const mkcell=id=>{
const c=el('div','th','<i class="gp" title="Drag to move this page"></i><div class="tf"><canvas></canvas></div><label class="tx"><input type="checkbox"><span></span></label>')
c.dataset.id=id
c.style.height=RH+'px'
c.title='Drag to move this page'
c.cv=c.querySelector('canvas')
c.cv.style.width=BW+'px'
c.cv.style.height=BH+'px'
c.cb=c.querySelector('input')
c.nm=c.querySelector('span')
return c
}

const sync=lazy(()=>{
const n=st.doc?st.pages.length:0
sp.style.height=n*RH+'px'
const t=sc.scrollTop
const h=sc.clientHeight
const a=Math.max(0,Math.floor(t/RH)-OV)
const z=Math.min(n,Math.ceil((t+h)/RH)+OV)
const keep=new Set()
for(let i=a;i<z;i++){
const p=st.pages[i]
keep.add(p.id)
let c=cells.get(p.id)
if(!c){c=mkcell(p.id);cells.set(p.id,c);sp.append(c)}
c.p=p
c.style.top=i*RH+'px'
const sl=st.sel.has(p.id)
c.classList.toggle('on',sl)
c.classList.toggle('cu',p.id===st.cur)
c.classList.toggle('dg',!!dr&&dr.on&&dr.ids.has(p.id))
c.cb.checked=sl
const nm='Page '+(i+1)
if(c.nm.textContent!==nm)c.nm.textContent=nm
if(c.k!==key(p))paint(c)
}
cells.forEach((c,id)=>{if(!keep.has(id)){c.remove();cells.delete(id)}})
const want=new Map()
cells.forEach(c=>want.set(pk(c.p),c.p))
want.forEach(need)
pend.forEach((j,s)=>{if(!want.has(s)){stop(j.id);pend.delete(s)}})
})

const vis=()=>{
const i=at()
if(i<0)return
sp.style.height=st.pages.length*RH+'px'
const t=i*RH
if(t<sc.scrollTop)sc.scrollTop=t
else if(t+RH>sc.scrollTop+sc.clientHeight)sc.scrollTop=t+RH-sc.clientHeight
}

const reset=()=>{
eh.hidden=!!st.doc
pend.forEach(j=>stop(j.id))
pend.clear()
cache.forEach(b=>b.close())
cache.clear()
cells.forEach(c=>c.remove())
cells.clear()
sc.scrollTop=0
last=null
sync()
}

const tick=()=>{
if(!dr||!dr.on)return
const b=sc.getBoundingClientRect()
const ed=28
const v=dr.cy<b.top+ed?-(b.top+ed-dr.cy)/2:dr.cy>b.bottom-ed?(dr.cy-(b.bottom-ed))/2:0
if(v)sc.scrollTop+=Math.max(-18,Math.min(18,v))
const y=dr.cy-b.top-2+sc.scrollTop
dr.at=Math.max(0,Math.min(st.pages.length,Math.round(y/RH)))
ln.style.top=dr.at*RH+'px'
raf=requestAnimationFrame(tick)
}

const start=()=>{
dr.on=true
dr.ids=st.sel.has(dr.id)?new Set(st.sel):new Set([dr.id])
ln=el('div','ln')
sp.append(ln)
sc.style.cursor='grabbing'
sync()
tick()
}

const fin=commit=>{
if(!dr)return
const d=dr
dr=null
cancelAnimationFrame(raf)
if(ln){ln.remove();ln=null}
sc.style.cursor=''
if(commit){
if(d.on)move([...d.ids],d.at)
else go(d.id)
}
sync()
}

sc.addEventListener('scroll',sync,{passive:true})
sc.addEventListener('pointerdown',e=>{
if(e.button||e.target.closest('label'))return
if(e.pointerType==='touch'&&!e.target.closest('.gp'))return
const c=e.target.closest('.th')
if(!c)return
dr={id:+c.dataset.id,x:e.clientX,y:e.clientY,cy:e.clientY,on:false,ids:null,at:0}
sc.setPointerCapture(e.pointerId)
})
sc.addEventListener('pointermove',e=>{
if(!dr)return
dr.cy=e.clientY
if(!dr.on&&Math.hypot(e.clientX-dr.x,e.clientY-dr.y)>4)start()
})
sc.addEventListener('pointerup',()=>fin(true))
sc.addEventListener('pointercancel',()=>fin(false))
sc.addEventListener('click',e=>{
const t=e.target.closest('.th')
if(t&&!e.target.closest('label')){go(+t.dataset.id);return}
const cb=e.target.closest('input')
if(!cb)return
const id=+cb.closest('.th').dataset.id
const i=st.pages.findIndex(p=>p.id===id)
const s=new Set(st.sel)
if(e.shiftKey&&last!=null){
const j=st.pages.findIndex(p=>p.id===last)
st.pages.slice(Math.min(i,j),Math.max(i,j)+1).forEach(p=>s.add(p.id))
}else if(cb.checked)s.add(id)
else s.delete(id)
last=id
pick(s)
})
new ResizeObserver(sync).observe(sc)
on('doc',reset)
on('pages',sync)
on('sel',sync)
on('cur',()=>{vis();sync()})
}
