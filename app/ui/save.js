import {st} from '../state.js'
import {build} from '../core/exporter.js'
import {box} from './dialog.js'
import {el,kb} from '../util.js'

const LV=[['None','Keeps everything exactly as it is.'],['Balanced','Shrinks large pictures. Looks the same on screen and in print.'],['Smallest','Shrinks pictures the most. Good for email.']]

export const askSave=async(pages,fx,name)=>{
const fs=[...new Set(pages.map(p=>p.f))].map(k=>st.doc.files[k])
const orig=fs.reduce((a,x)=>a+x.size,0)
const res=[null,null,null]
const err=[null,null,null]
const pr=[0,0,0]
const job=[null,null,null]
let sel=0
let dead=false
let q=Promise.resolve()
const nm=el('input','in')
nm.type='text'
nm.value=name
const top=el('div','col')
const lb=el('p')
lb.textContent='File name:'
top.append(lb,nm)
const info=el('div','rw','<span>Original size</span><b>'+kb(orig)+'</b>')
const rows=LV.map(([t,h],i)=>{
const r=el('label','rw rd',`<input type="radio" name="cl"><span class="rn"><b>${t}</b><small>${h}</small></span><span class="sv"></span>`)
r.querySelector('input').checked=i===0
r.querySelector('input').addEventListener('change',()=>{sel=i;run(i);paint()})
return r
})
const bar=el('div','pb','<i></i>')
const note=el('p','nt')
const col=el('div','col')
col.append(top,info,...rows,bar,note)
let btn
const paint=()=>{
rows.forEach((r,i)=>{
const s=r.querySelector('.sv')
if(res[i]){
const b=res[i].size
const d=Math.round((1-b/orig)*100)
s.textContent=kb(b)+(i&&d>0?'  ·  '+d+'% smaller':'')
}else if(err[i])s.textContent='Failed'
else if(job[i])s.textContent=pr[i]?'Working… '+Math.round(pr[i]*100)+'%':'Working…'
else s.textContent=fx?'Click to calculate':'Waiting…'
})
const w=!res[sel]&&job[sel]
bar.hidden=!w
if(w)bar.firstChild.style.width=pr[sel]*100+'%'
let n=''
if(err[sel])n='Could not create the PDF. '+err[sel]
else if(fx)n='Print mode saves each page as a picture, so each size takes a moment to calculate.'
else if(res[0]&&res[1]&&res[2]&&res[1].size>res[0].size*.97&&res[2].size>res[0].size*.9)n='This file has no large pictures to shrink, so compression changes little.'
else if(res[sel])n='Final size: '+kb(res[sel].size)
note.textContent=n
if(btn)btn.disabled=!res[sel]
}
const run=i=>{
if(job[i]||res[i]||dead)return
err[i]=null
job[i]=q=q.then(async()=>{
if(dead)return
try{res[i]=await build(pages,fx,i,v=>{pr[i]=v;paint()})}
catch(e){err[i]=e.message||'Unknown error'}
job[i]=null
paint()
})
paint()
}
const r=await box('Save As',[col],['Save','Cancel'],'mid',d=>{
btn=d.querySelector('.df .b')
nm.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();e.stopPropagation();if(!btn.disabled)btn.click()}})
nm.focus()
nm.setSelectionRange(0,Math.max(0,name.length-4))
if(fx)run(0)
else[0,1,2].forEach(run)
paint()
})
dead=true
const n=nm.value.trim()
if(r!==0||!n||!res[sel])return null
return{blob:res[sel],name:/\.pdf$/i.test(n)?n:n+'.pdf'}
}
