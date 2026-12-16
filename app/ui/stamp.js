import {st,on,draft,place,sig,say} from '../state.js'
import {stamp} from '../ops/index.js'
import {cols,fonts,grid,latin} from '../ops/watermark.js'
import {png,img} from '../core/loader.js'
import {msg} from './dialog.js'
import {toast} from './toast.js'
import {pad} from './sign.js'
import {$$,lazy} from '../util.js'

const T='Wreck My PDF'
const opt=a=>a.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')
const num=(v,a,b,d)=>{const n=parseFloat(v);return Number.isFinite(n)?Math.min(b,Math.max(a,n)):d}

let f
let on1=false
let im=null
let gi=4

const build=()=>{
const g=k=>f.elements[k]
const s={k:'s',op:num(g('op').value,5,100,25)/100,ang:num(g('ang').value,-360,360,0),tile:g('tile').checked,gap:num(g('gap').value,0,500,40),ax:grid[gi][0],ay:grid[gi][1]}
if(g('wt').value==='txt'){
const tx=g('tx').value
if(!tx.trim())return null
return{...s,t:'txt',tx,fn:g('fn').value,b:g('b').checked,sz:num(g('sz').value,6,400,72),col:g('col').value}
}
if(!im)return null
return{...s,t:'img',iid:im.iid,w:num(g('w').value,5,100,40)/100}
}

const sync=()=>draft(on1&&st.doc?build():null)

export const active=b=>{on1=b;sync()}

export const sign=async()=>{
const s=await pad()
if(!s)return
sig(s)
go()
}

const go=()=>{
if(!st.sig)return
place({k:'s',t:'img',iid:st.sig.iid,w:num(f.elements.ss.value,5,60,25)/100,op:1,ang:0,tile:false,gap:0})
say('Click on the page to place the signature. Press Esc to stop.')
}

export const mount=r=>{
r.innerHTML=`<form class="sf" onsubmit="return false"><fieldset><p class="hint">Watermarks are text or a picture over the page. The preview shows how it will look. Press the blue button to apply it.</p>
<section class="gb"><h3>Watermark</h3>
<div class="fr"><label><input type="radio" name="wt" value="txt" checked>Text</label><label><input type="radio" name="wt" value="img">Image</label></div>
<div data-w="txt"><input class="in" name="tx" value="CONFIDENTIAL" maxlength="80">
<div class="fr"><span class="sx"><select name="fn">${opt(fonts)}</select></span><label><input type="checkbox" name="b" checked>Bold</label></div>
<div class="fr"><span>Size</span><input class="in n" type="number" name="sz" min="6" max="400" value="72"><span class="sx"><select name="col">${opt(cols)}</select></span></div></div>
<div data-w="img" hidden><button class="b" type="button" name="pk">Choose Image…</button><div class="nm">No image chosen</div>
<div class="fr"><span>Scale</span><input type="range" name="w" min="5" max="100" value="40"></div></div>
<div class="fr"><span>Opacity</span><input type="range" name="op" min="5" max="100" value="25"></div>
<div class="fr"><span>Angle</span><input class="in n" type="number" name="ang" min="-360" max="360" value="45"></div>
<div class="fr"><span>Position</span><div class="g9">${grid.map((_,i)=>`<button type="button" data-i="${i}" aria-pressed="${i===4}"></button>`).join('')}</div></div>
<div class="fr"><label><input type="checkbox" name="tile">Tile</label><span>Gap</span><input class="in n" type="number" name="gap" min="0" max="500" value="40"></div>
<div class="fr"><span>Apply to</span><span class="sx"><select name="who"><option value="cur">Current page</option><option value="sel">Selected pages</option><option value="all">All pages</option></select></span></div>
<button class="b pri" type="button" name="go">Add Watermark</button></section>
<section class="gb"><h3>Signature</h3>
<p class="hint">Draw or load your signature, then click on the page where it should go.</p>
<div class="r2"><button class="b" type="button" name="dr">Draw…</button><button class="b" type="button" name="si">From Image…</button></div>
<div class="sw"><img alt="" hidden><span>No signature yet</span></div>
<div class="fr"><span>Size</span><input type="range" name="ss" min="5" max="60" value="25"></div>
<button class="b" type="button" name="pl">Place on Page</button></section>
<section class="gb"><h3>Remove</h3><button class="b" data-c="clrs">Clear Stamps</button></section>
</fieldset></form>
<input type="file" accept="image/*" hidden name="fw"><input type="file" accept="image/*" hidden name="fs">`
f=r.querySelector('form')
const fs=r.querySelector('fieldset')
const fw=r.querySelector('[name=fw]')
const fg=r.querySelector('[name=fs]')
const g=k=>f.elements[k]
const tg=()=>{
const t=g('wt').value
$$('[data-w]',r).forEach(e=>{e.hidden=e.dataset.w!==t})
g('go').textContent=t==='txt'?'Add Text Watermark':'Add Image Watermark'
}
f.addEventListener('input',()=>{tg();sync()})
f.addEventListener('change',()=>{tg();sync()})
$$('.g9 button',r).forEach(b=>b.addEventListener('click',()=>{
gi=+b.dataset.i
$$('.g9 button',r).forEach(x=>x.setAttribute('aria-pressed',x===b))
sync()
}))
g('pk').addEventListener('click',()=>fw.click())
fw.addEventListener('change',async()=>{
const file=fw.files[0]
fw.value=''
if(!file)return
try{
im=await img(await png(file,1600))
r.querySelector('.nm').textContent=file.name
sync()
}catch(e){
await msg(T,'Could not read that image.\n'+e.message,['OK'],'w')
}
})
g('go').addEventListener('click',async()=>{
const s=build()
if(!s){
await msg(T,g('wt').value==='txt'?'Type the watermark text first.':'Choose an image first.',['OK'],'w')
return
}
if(s.t==='txt'&&!latin(s.tx)){
await msg(T,'Watermark text can only use Latin letters, digits and common symbols.',['OK'],'w')
return
}
const n=stamp(s,g('who').value)
draft(null)
toast(`Watermark added to ${n} page${n===1?'':'s'}`)
})
g('dr').addEventListener('click',sign)
g('si').addEventListener('click',()=>fg.click())
fg.addEventListener('change',async()=>{
const file=fg.files[0]
fg.value=''
if(!file)return
try{
sig(await img(await png(file,900)))
go()
}catch(e){
await msg(T,'Could not read that image.\n'+e.message,['OK'],'w')
}
})
g('ss').addEventListener('input',()=>{if(st.place)go()})
g('pl').addEventListener('click',()=>{
if(st.place)place(null)
else go()
})
const u=lazy(()=>{
fs.disabled=!st.doc
const s=r.querySelector('.sw')
s.firstChild.hidden=!st.sig
if(st.sig)s.firstChild.src=st.sig.url
s.lastChild.textContent=st.sig?'Current signature':'No signature yet'
g('pl').disabled=!st.sig||!st.doc
g('pl').textContent=st.place?'Stop Placing':'Place on Page'
})
;['doc','sig','place'].forEach(k=>on(k,u))
on('doc',sync)
u()
tg()
}
