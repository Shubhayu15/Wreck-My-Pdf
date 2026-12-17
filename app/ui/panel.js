import {st,on,at} from '../state.js'
import {$$,lazy,kb} from '../util.js'
import * as sp from './stamp.js'
import * as pp from './print.js'
import * as np from './numbers.js'

const R=['File','Size','Source files','Pages now','Selected','Edits']
const TB=['Pages','Stamp','Numbers','Print','Info']
let sw

export const show=i=>sw(i)

export const mount=r=>{
r.innerHTML=`<div class="tbs" role="tablist">${TB.map((t,i)=>`<button class="tab" role="tab" aria-selected="${i===0}">${t}</button>`).join('')}</div>
<div class="tp"><p class="hint"></p>
<section class="gb"><h3>Selection</h3><div class="r3"><button class="b" data-c="all">All</button><button class="b" data-c="none">None</button><button class="b" data-c="inv">Invert</button></div></section>
<section class="gb"><h3>Rotate</h3><div class="r3"><button class="b" data-c="rotl">Left</button><button class="b" data-c="rotr">Right</button><button class="b" data-c="rot2">180°</button></div></section>
<section class="gb"><h3>Pages</h3><button class="b" data-c="dup">Duplicate</button><button class="b" data-c="del">Delete</button></section>
<section class="gb"><h3>Merge</h3><button class="b" data-c="addm">Add PDFs…</button><button class="b" data-c="insm">Insert After This Page…</button></section>
<section class="gb"><h3>Export</h3><button class="b pri" data-c="save">Save PDF…</button><button class="b" data-c="ext">Extract Selected…</button></section></div>
<div class="tp" hidden></div>
<div class="tp" hidden></div>
<div class="tp" hidden></div>
<div class="tp" hidden><dl class="dl">${R.map(x=>`<dt>${x}</dt><dd></dd>`).join('')}</dl></div>`
const tabs=$$('.tab',r)
const tp=$$('.tp',r)
const hint=r.querySelector('.hint')
const dd=$$('dd',r)
sp.mount(tp[1])
np.mount(tp[2])
pp.mount(tp[3])
sw=i=>{
tabs.forEach((x,j)=>x.setAttribute('aria-selected',j===i))
tp.forEach((x,j)=>{x.hidden=j!==i})
sp.active(false)
np.active(false)
if(i===1)sp.active(true)
if(i===2)np.active(true)
}
tabs.forEach((t,i)=>t.addEventListener('click',()=>sw(i)))
const f=lazy(()=>{
hint.textContent=!st.doc?'Open a PDF to begin. You can also drag one into the window.':st.sel.size?`The buttons below work on the ${st.sel.size} ticked page${st.sel.size===1?'':'s'}.`:`No pages are ticked, so the buttons work on page ${at()+1}. Tick the boxes under the thumbnails to choose more.`
const fs=st.doc?[...new Set(st.pages.map(p=>p.f))].map(k=>st.doc.files[k]):[]
const v=st.doc?[fs.length>1?`${st.name} +${fs.length-1} more`:st.name,kb(fs.reduce((a,x)=>a+x.size,0)),fs.length,st.pages.length,st.sel.size,st.undo.length]:['—','—','—','—','—','—']
dd.forEach((e,i)=>{e.textContent=v[i]})
})
;['doc','pages','cur','sel','hist'].forEach(k=>on(k,f))
f()
}
