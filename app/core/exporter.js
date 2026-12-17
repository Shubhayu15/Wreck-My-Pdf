import {exp} from './renderer.js'
import {st} from '../state.js'
import {get,mk} from '../ops/numbers.js'

export const build=async(pages,fx,cl,pr)=>{
const o=get(st.ops)
const l=pages.map((p,i)=>{
const q=mk(o,i,pages.length,p)
return{f:p.f,src:p.src,rot:p.rot,st:q?[...p.ops,q]:p.ops}
})
return new Blob([await exp(l,fx,cl,pr)],{type:'application/pdf'})
}

export const save=(b,n)=>{
const u=URL.createObjectURL(b)
const a=document.createElement('a')
a.href=u
a.download=n
document.body.append(a)
a.click()
a.remove()
setTimeout(()=>URL.revokeObjectURL(u),6e4)
}
