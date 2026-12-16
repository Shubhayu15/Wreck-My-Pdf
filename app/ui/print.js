import {st,on,commit,live,fx} from '../state.js'
import {FX,MODES,RECS,DPIS,setFx} from '../ops/colorize.js'
import {lazy} from '../util.js'

const opt=a=>a.map(([v,l])=>`<option value="${v}">${l}</option>`).join('')

export const mount=r=>{
r.innerHTML=`<form onsubmit="return false"><fieldset><section class="gb"><h3>Darken for Print</h3>
<p class="hint">Turns content into dark inks so it still prints when the black cartridge is empty or broken.</p>
<div class="fr"><span>Mode</span></div>
<span class="sx"><select name="m"><option value="off">Off</option>${opt(MODES)}</select></span>
<div class="fr"><span>Recipe</span></div>
<span class="sx"><select name="rc">${opt(RECS)}</select></span>
<div class="fr"><span>Darkness</span><input type="range" name="d" min="0" max="100" value="${FX.d}"></div>
<div class="fr"><span>Quality</span></div>
<span class="sx"><select name="dpi">${opt(DPIS)}</select></span></section>
<p class="hint">When saving, each page is rendered as an image so every color can be converted. Text stays sharp but is no longer selectable.</p></fieldset></form>`
const f=r.querySelector('form')
const g=k=>f.elements[k]
const cur=()=>({m:g('m').value,rc:g('rc').value,d:+g('d').value,dpi:+g('dpi').value})
const set=()=>commit(st.pages,setFx(st.ops,g('m').value==='off'?null:cur()))
g('d').addEventListener('input',()=>{if(g('m').value!=='off')live(cur())})
f.addEventListener('change',set)
const u=lazy(()=>{
const x=fx()||FX
f.firstChild.disabled=!st.doc
g('m').value=fx()?x.m:'off'
g('rc').value=x.rc
g('d').value=x.d
g('dpi').value=x.dpi
g('rc').disabled=g('m').value!=='cmy'
g('d').disabled=g('dpi').disabled=g('m').value==='off'
})
on('fx',u)
on('doc',u)
u()
}
