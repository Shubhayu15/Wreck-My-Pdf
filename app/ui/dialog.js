import {el} from '../util.js'

const X='<svg viewBox="0 0 8 8" width="8" height="8" shape-rendering="crispEdges"><path d="M0 0h2v1h1v1h2V1h1V0h2v1H7v1H6v1H5v2h1v1h1v1h1v1H6V7H5V6H3v1H2v1H0V7h1V6h1V5h1V3H2V2H1V1H0z"/></svg>'

const shell=(t,body,btns,c)=>{
const o=el('div','ov')
const d=el('div','dlg'+(c?' '+c:''),`<div class="tt"><span class="tn"></span><div class="wc"><button class="wb" data-i="-1" title="Close">${X}</button></div></div>`)
const b=el('div','db')
const f=el('div','df')
d.querySelector('.tn').textContent=t
b.append(...body)
btns.forEach((x,i)=>{
const e=el('button','b'+(i?'':' pri'))
e.textContent=x
e.dataset.i=i
f.append(e)
})
d.append(b)
if(btns.length)d.append(f)
o.append(d)
document.body.append(o)
return{o,d}
}

const icon=k=>{
const e=el('div','ic '+k)
if(k==='l')e.innerHTML='<img src="assets/logo.svg" alt="">'
else e.textContent=k==='w'?'!':'i'
return e
}

const modal=(o,d,fin)=>{
const end=v=>{o.remove();document.removeEventListener('keydown',kd,true);fin(v)}
const kd=e=>{if(e.key==='Escape'){e.stopPropagation();end(-1)}}
document.addEventListener('keydown',kd,true)
d.addEventListener('click',e=>{const b=e.target.closest('[data-i]');if(b)end(+b.dataset.i)})
return end
}

export const msg=(t,s,btns=['OK'],k='i')=>new Promise(ok=>{
const p=el('p')
p.textContent=s
const{o,d}=shell(t,[icon(k),p],btns)
modal(o,d,ok)
d.querySelector('.df .b').focus()
})

export const box=(t,nodes,btns,c,fn)=>new Promise(ok=>{
const{o,d}=shell(t,nodes,btns,c)
modal(o,d,ok)
if(fn)fn(d)
})
