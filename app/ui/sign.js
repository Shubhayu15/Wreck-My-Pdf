import {box} from './dialog.js'
import {img} from '../core/loader.js'
import {el} from '../util.js'

const W=300
const H=110

export const pad=async()=>{
const c=el('canvas','pd')
c.width=W*2
c.height=H*2
c.style.width=W+'px'
c.style.height=H+'px'
const x=c.getContext('2d')
x.lineWidth=4
x.lineCap='round'
x.lineJoin='round'
const ink=el('select',null,'<option value="#000000">Black ink</option><option value="#000080">Navy ink</option>')
const sx=el('span','sx')
sx.append(ink)
const clr=el('button','b','Clear')
clr.type='button'
const row=el('div','fr')
row.append(sx,clr)
const hint=el('p',null,'Draw your signature below.')
const col=el('div','col')
col.append(hint,c,row)
let d=null
let n=0
const pt=e=>{const b=c.getBoundingClientRect();return[(e.clientX-b.left)*2,(e.clientY-b.top)*2]}
c.addEventListener('pointerdown',e=>{
c.setPointerCapture(e.pointerId)
d=pt(e)
x.strokeStyle=ink.value
x.beginPath()
x.moveTo(d[0],d[1])
x.lineTo(d[0]+.1,d[1])
x.stroke()
n++
})
c.addEventListener('pointermove',e=>{
if(!d)return
const p=pt(e)
x.beginPath()
x.moveTo(d[0],d[1])
x.lineTo(p[0],p[1])
x.stroke()
d=p
})
const end=()=>{d=null}
c.addEventListener('pointerup',end)
c.addEventListener('pointercancel',end)
clr.addEventListener('click',()=>{x.clearRect(0,0,c.width,c.height);n=0})
const r=await box('Draw Signature',[col],['Use','Cancel'])
if(r!==0||!n)return null
const a=x.getImageData(0,0,c.width,c.height).data
let x0=c.width
let y0=c.height
let x1=0
let y1=0
for(let y=0;y<c.height;y++)for(let i=0;i<c.width;i++){
if(a[(y*c.width+i)*4+3]>8){
if(i<x0)x0=i
if(i>x1)x1=i
if(y<y0)y0=y
if(y>y1)y1=y
}
}
const m=8
x0=Math.max(0,x0-m)
y0=Math.max(0,y0-m)
x1=Math.min(c.width-1,x1+m)
y1=Math.min(c.height-1,y1+m)
const o=el('canvas')
o.width=x1-x0+1
o.height=y1-y0+1
o.getContext('2d').drawImage(c,x0,y0,o.width,o.height,0,0,o.width,o.height)
return img(o)
}
