import {st} from '../state.js'
import {el} from '../util.js'

const has=e=>e.dataTransfer&&[...e.dataTransfer.types].includes('Files')

export const mount=fn=>{
const o=el('div','dz','<div class="dzb"><img src="assets/logo.svg" alt="" width="32" height="32"><span></span></div>')
const t=o.querySelector('span')
o.hidden=true
document.body.append(o)
let n=0
document.addEventListener('dragenter',e=>{
if(!has(e))return
e.preventDefault()
n++
t.textContent=st.doc?'Drop PDFs to add them to this document':'Drop a PDF to open it'
o.hidden=false
})
document.addEventListener('dragover',e=>{
if(!has(e))return
e.preventDefault()
e.dataTransfer.dropEffect='copy'
})
document.addEventListener('dragleave',e=>{
if(!has(e))return
n=Math.max(0,n-1)
if(!n)o.hidden=true
})
document.addEventListener('drop',e=>{
if(!has(e))return
e.preventDefault()
n=0
o.hidden=true
fn([...e.dataTransfer.files],e)
})
}
