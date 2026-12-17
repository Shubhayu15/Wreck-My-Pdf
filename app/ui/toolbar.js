import {st,on,view,zoom} from '../state.js'
import {el,lazy} from '../util.js'

const U='<path d="M1 7l4-4v8z"/><path d="M5 7h5a3 3 0 0 1 0 6H6" fill="none" stroke="#000" stroke-width="2"/>'
const R='<path d="M8 3A5 5 0 1 0 13 8" fill="none" stroke="#000" stroke-width="2"/><path d="M10 8h6l-3-4z"/>'
const G='<circle cx="6.5" cy="6.5" r="4.5" fill="#fff" stroke="#000"/><path d="M10 10l5 5" stroke="#000" stroke-width="2"/>'
const I={
add:'<path d="M1.5 3.5h4l1 2h8v8h-13z" fill="#c0c0c0" stroke="#000"/><path d="M8 7v5M5.5 9.5h5" stroke="#000080" stroke-width="2"/>',
wm:'<rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#000"/><path d="M4 11l8-6" stroke="#000080" stroke-width="2"/>',
sign:'<path d="M1 11c2-7 3-8 4-6s0 5 2 3 2-3 3-1 2 2 4-1" fill="none" stroke="#000080" stroke-width="1.5"/><path d="M1 14.5h14" stroke="#000"/>',
nums:'<rect x="2.5" y="1.5" width="11" height="13" fill="#fff" stroke="#000"/><rect x="6" y="10" width="4" height="3" fill="#000080"/>',
dk:'<rect x="1.5" y="1.5" width="13" height="13" fill="#fff" stroke="#000"/><path d="M2 2h12L2 14z" fill="#000080"/>',
open:'<path d="M1.5 3.5h4l1 2h8v8h-13z" fill="#c0c0c0" stroke="#000"/>',
save:'<path d="M1.5 1.5h11l2 2v11h-13z" fill="#000080" stroke="#000"/><path d="M4 2h7v4H4z" fill="#c0c0c0"/><path d="M4 9h8v5H4z" fill="#fff"/>',
undo:U,
redo:`<g transform="matrix(-1 0 0 1 16 0)">${U}</g>`,
rotl:R,
rotr:`<g transform="matrix(-1 0 0 1 16 0)">${R}</g>`,
dup:'<rect x="1.5" y="1.5" width="8" height="10" fill="#fff" stroke="#000"/><rect x="6.5" y="4.5" width="8" height="10" fill="#c0c0c0" stroke="#000"/>',
del:'<path d="M3 3l10 10M13 3L3 13" stroke="#000" stroke-width="2"/>',
zin:`${G}<path d="M4 6.5h5M6.5 4v5" stroke="#000080"/>`,
zout:`${G}<path d="M4 6.5h5" stroke="#000080"/>`
}

const IK={addm:'add'}
const ic=k=>`<svg viewBox="0 0 16 16" width="16" height="16" shape-rendering="crispEdges">${I[IK[k]||k]}</svg>`
const B=(c,l,t)=>`<button class="tb" data-c="${c}" title="${t}">${ic(c)}<span>${l}</span></button>`
const Z=(c,t)=>`<button class="tb ic1" data-c="${c}" title="${t}">${ic(c)}</button>`
const P=[25,50,75,100,125,150,200,300,400]

export const mount=r=>{
r.innerHTML=`${B('open','Open','Open PDF')}${B('addm','Add','Add PDFs to this document')}${B('save','Save','Save As')}<i></i>${B('undo','Undo','Undo')}${B('redo','Redo','Redo')}<i></i>${B('rotl','Left','Rotate left')}${B('rotr','Right','Rotate right')}${B('dup','Duplicate','Duplicate pages')}${B('del','Delete','Delete pages')}<i></i>${B('wm','Watermark','Add a watermark')}${B('sign','Sign','Add your signature')}${B('nums','Numbers','Add page numbers')}${B('dk','Darken','Make colors dark so it prints without black ink')}<div class="zc">${Z('zout','Zoom out')}<input type="range" min="10" max="400" step="1" value="100">${Z('zin','Zoom in')}<span class="sx"><select><option value="fp">Fit Page</option><option value="fw">Fit Width</option>${P.map(x=>`<option value="${x}">${x}%</option>`).join('')}</select></span></div>`
const sl=r.querySelector('input')
const se=r.querySelector('select')
const oc=el('option')
sl.addEventListener('input',()=>zoom(sl.value/100))
se.addEventListener('change',()=>{
if(se.value==='fp'||se.value==='fw')view(se.value)
else zoom(se.value/100)
})
const f=lazy(()=>{
const p=Math.round(st.eff*100)
sl.value=p
sl.disabled=se.disabled=!st.doc
if(st.fit){oc.remove();se.value=st.fit;return}
if(P.includes(p)){oc.remove();se.value=p;return}
oc.value=p
oc.textContent=p+'%'
se.insertBefore(oc,se.options[2])
se.value=p
})
;['doc','view','eff'].forEach(k=>on(k,f))
f()
}
