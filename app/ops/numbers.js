import {unrot} from './watermark.js'

export const FMT=[['n','1'],['pg','Page 1'],['nn','1 / 10'],['pn','Page 1 of 10'],['d','- 1 -']]
export const WHO=[['all','All pages'],['rest','All except the first'],['sel','Selected pages'],['cur','Current page'],['rng','Page range']]
export const POS=[[0,0],[.5,0],[1,0],[0,1],[.5,1],[1,1]]

const lab=(f,n,t)=>({n:String(n),pg:'Page '+n,nn:n+' / '+t,pn:'Page '+n+' of '+t,d:'- '+n+' -'})[f]

export const get=o=>o.find(x=>x.k==='pn')||null
export const set=(o,x)=>[...o.filter(y=>y.k!=='pn'),...(x?[x]:[])]

export const mk=(o,i,t,p)=>{
if(!o||!(o.all||o.ids.includes(p.id)))return null
const[ax,ay]=unrot(p.rot,o.ax,o.ay)
return{k:'s',t:'txt',tx:lab(o.fmt,o.st+i,t+o.st-1),fn:o.fn,b:false,sz:o.sz,col:o.col,op:1,ang:p.rot,tile:false,gap:0,ax,ay,pn:1}
}
