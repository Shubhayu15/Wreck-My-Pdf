import {el} from '../util.js'

let t=0,e=null

export const toast=(s,ms=3500)=>{
if(e)e.remove()
clearTimeout(t)
e=el('div','ts')
e.textContent=s
document.body.append(e)
t=setTimeout(()=>{e.remove();e=null},ms)
}
