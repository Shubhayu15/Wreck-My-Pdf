import {open,reg} from './renderer.js'

let fid=0
let iid=0

export const read=async(f,reset)=>{
if(!f.size)throw Error('The file is empty.')
const id=++fid
const r=await open(f,id,reset)
return{fid:id,name:f.name,size:f.size,n:r.n,sizes:r.sizes}
}

export const png=async(src,max)=>{
const b=await createImageBitmap(src)
const s=Math.min(1,max/Math.max(b.width,b.height))
const c=document.createElement('canvas')
c.width=Math.max(1,Math.round(b.width*s))
c.height=Math.max(1,Math.round(b.height*s))
c.getContext('2d').drawImage(b,0,0,c.width,c.height)
b.close()
return c
}

export const img=async c=>{
const bl=await new Promise(ok=>c.toBlob(ok,'image/png'))
const id=++iid
reg(id,await bl.arrayBuffer())
return{iid:id,url:c.toDataURL('image/png'),ar:c.height/c.width}
}
