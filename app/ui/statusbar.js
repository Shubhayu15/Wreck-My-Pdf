import {st,on,at} from '../state.js'
import {lazy} from '../util.js'
import {watch} from '../core/presence.js'

const NET='<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges"><path fill="#000" d="M1 1h7v5H1z"/><path fill="#008080" d="M2 2h5v3H2z"/><path fill="#808080" d="M3 6h3v1H3z"/><path fill="#000" d="M2 7h5v1H2z"/><path fill="#000" d="M8 8h7v5H8z"/><path fill="#008080" d="M9 9h5v3H9z"/><path fill="#808080" d="M10 13h3v1h-3z"/><path fill="#000" d="M9 14h5v1H9z"/><path fill="#000080" d="M5 8h1v2h2v1H5z"/></svg>'

export const mount=r=>{
r.innerHTML=`<div class="sg"></div><div class="sg"></div><div class="sg"></div><div class="sg"></div><div class="sg pc" title="Wreck My PDF windows open in this browser"><span>1</span>${NET}</div>`
const s=[...r.children]
const f=lazy(()=>{
s[0].textContent=st.tip||st.msg
s[1].textContent=st.pages.length?`Page ${at()+1} of ${st.pages.length}`:'No pages'
s[2].textContent=`Selected: ${st.sel.size}`
s[3].textContent=Math.round(st.eff*100)+'%'
})
;['msg','doc','pages','cur','sel','eff'].forEach(k=>on(k,f))
watch(n=>{r.querySelector('.pc span').textContent=n})
f()
}
