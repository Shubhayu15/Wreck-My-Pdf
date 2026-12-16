import {exp} from './renderer.js'

export const build=async(pages,fx,pr)=>new Blob([await exp(pages.map(p=>({f:p.f,src:p.src,rot:p.rot,st:p.ops})),fx,pr)],{type:'application/pdf'})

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
