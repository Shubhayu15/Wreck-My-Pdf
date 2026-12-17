import {$$} from '../util.js'

const M=[
['File',[['Open…','open'],['Add PDFs…','addm'],['Insert PDFs After Page…','insm'],0,['Save As…','save'],['Extract Selected Pages…','ext'],0,['Close','close']]],
['Edit',[['Undo','undo'],['Redo','redo'],['Revert to Original','revert'],0,['Select All','all'],['Select None','none'],['Invert Selection','inv']]],
['View',[['Zoom In','zin'],['Zoom Out','zout'],['Actual Size','z100'],['Fit Width','fw'],['Fit Page','fp'],0,['Previous Page','prev'],['Next Page','next'],0,['Full Screen','full']]],
['Tools',[['Rotate Left','rotl'],['Rotate Right','rotr'],['Rotate 180°','rot2'],0,['Duplicate Pages','dup'],['Delete Pages','del'],0,['Add Watermark…','wm'],['Sign…','sign'],['Page Numbers…','nums'],['Clear Stamps','clrs'],0,['Darken for Print…','dk']]],
['Help',[['Quick Start Guide','guide'],['Install App…','inst'],['Welcome Window…','welcome'],0,['About Wreck My PDF','about']]]
]

export const mount=r=>{
r.innerHTML=M.map(([t,it])=>`<div class="mi"><button class="mt">${t}</button><div class="dd" hidden>${it.map(x=>x?`<button class="it" data-c="${x[1]}">${x[0]}</button>`:'<hr>').join('')}</div></div>`).join('')
const mi=$$('.mi',r)
let o=-1
const set=i=>{
o=i
mi.forEach((m,j)=>{
m.children[0].classList.toggle('on',j===i)
m.children[1].hidden=j!==i
})
}
mi.forEach((m,i)=>{
m.children[0].addEventListener('click',()=>set(o===i?-1:i))
m.children[0].addEventListener('pointerenter',()=>{if(o>=0)set(i)})
})
r.addEventListener('click',e=>{if(e.target.closest('.it'))set(-1)})
document.addEventListener('pointerdown',e=>{if(o>=0&&!e.target.closest('.mi'))set(-1)})
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&o>=0)set(-1)})
}
