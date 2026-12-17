import {st,on,at,commit,draft} from '../state.js'
import {cols,fonts} from '../ops/watermark.js'
import {FMT,WHO,POS,get,set,mk} from '../ops/numbers.js'
import {msg} from './dialog.js'
import {toast} from './toast.js'
import {$$,lazy} from '../util.js'

const T='Wreck My PDF'
const opt=a=>a.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')
const num=(v,a,b,d)=>{const n=parseInt(v,10);return Number.isFinite(n)?Math.min(b,Math.max(a,n)):d}

let f
let on1=false
let pi=4

const op=all=>{
const g=k=>f.elements[k]
const ps=st.pages
const w=g('who').value
let ids=[]
if(w==='rest')ids=ps.slice(1).map(p=>p.id)
else if(w==='sel')ids=ps.filter(p=>st.sel.has(p.id)).map(p=>p.id)
else if(w==='cur')ids=[st.cur]
else if(w==='rng'){
const a=num(g('a').value,1,ps.length,1)
const b=num(g('b').value,1,ps.length,ps.length)
ids=ps.slice(Math.min(a,b)-1,Math.max(a,b)).map(p=>p.id)
}
return{k:'pn',all:all||w==='all',ids,fmt:g('fmt').value,ax:POS[pi][0],ay:POS[pi][1],fn:g('fn').value,sz:num(g('sz').value,6,72,11),col:g('col').value,st:num(g('st').value,0,9999,1)}
}

const sync=()=>{
const p=st.pages[at()]
draft(on1&&st.doc&&p?mk(op(true),at(),st.pages.length,p):null)
}

export const active=b=>{on1=b;sync()}

export const mount=r=>{
r.innerHTML=`<form onsubmit="return false"><fieldset><p class="hint">Number your pages. The preview shows the number on the page you are viewing.</p>
<section class="gb"><h3>Page numbers</h3>
<div class="fr"><span>Style</span></div>
<span class="sx"><select name="fmt">${opt(FMT)}</select></span>
<div class="fr"><span>Position</span><div class="g9">${POS.map((_,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===pi}"></button>`).join('')}</div></div>
<div class="fr"><span class="sx"><select name="fn">${opt(fonts)}</select></span><span>Size</span><input class="in n" type="number" name="sz" min="6" max="72" value="11"></div>
<div class="fr"><span>Color</span><span class="sx"><select name="col">${opt(cols)}</select></span></div>
<div class="fr"><span>Start at</span><input class="in n" type="number" name="st" min="0" max="9999" value="1"></div>
<div class="fr"><span>Apply to</span></div>
<span class="sx"><select name="who">${opt(WHO)}</select></span>
<div class="fr" data-r hidden><span>From</span><input class="in n" type="number" name="a" min="1" value="1"><span>to</span><input class="in n" type="number" name="b" min="1" value="1"></div>
<button class="b pri" type="button" name="go">Add Page Numbers</button>
<button class="b" type="button" name="rm">Remove Page Numbers</button></section></fieldset></form>`
f=r.querySelector('form')
const g=k=>f.elements[k]
const fs=r.querySelector('fieldset')
g('col').value='#000000'
const u=lazy(()=>{
fs.disabled=!st.doc
g('rm').disabled=!get(st.ops)
if(on1)sync()
})
f.addEventListener('input',()=>{r.querySelector('[data-r]').hidden=g('who').value!=='rng';sync()})
f.addEventListener('change',()=>{r.querySelector('[data-r]').hidden=g('who').value!=='rng';sync()})
$$('.g9 button',r).forEach(b=>b.addEventListener('click',()=>{
pi=+b.dataset.i
$$('.g9 button',r).forEach(x=>x.setAttribute('aria-pressed',x===b))
sync()
}))
g('go').addEventListener('click',async()=>{
const o=op(false)
if(!o.all&&!o.ids.length){
await msg(T,g('who').value==='sel'?'Tick some pages first, then press the button again.':'There are no pages to number.',['OK'],'w')
return
}
commit(st.pages,set(st.ops,o))
const n=o.all?st.pages.length:o.ids.length
toast(`Page numbers added to ${n} page${n===1?'':'s'}`)
})
g('rm').addEventListener('click',()=>{
commit(st.pages,set(st.ops,null))
toast('Page numbers removed')
})
;['doc','pages','cur','hist'].forEach(k=>on(k,u))
u()
}
