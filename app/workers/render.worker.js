let pj,cur=null,hq=[],lq=[],run=false
const docs=new Map()
const imgs=new Map()

const out=(d,t)=>self.postMessage(d,t||[])
const vu=p=>new URL('../../vendor/'+p,self.location.href).href
const bin=async u=>new Uint8Array(await(await fetch(u)).arrayBuffer())

class CF{
create(w,h){const canvas=new OffscreenCanvas(w,h);return{canvas,context:canvas.getContext('2d')}}
reset(o,w,h){o.canvas.width=w;o.canvas.height=h}
destroy(o){o.canvas.width=0;o.canvas.height=0;o.canvas=null;o.context=null}
}

class FF{
constructor(o){this.b=o.baseUrl}
fetch(o){return bin(this.b+o.filename)}
}

class CM{
constructor(o){this.b=o.baseUrl;this.z=o.isCompressed}
async fetch(o){return{cMapData:await bin(this.b+o.name+(this.z?'.bcmap':'')),compressionType:this.z?1:0}}
}

const msg=x=>{
if(x&&x.name==='PasswordException')return'This PDF is password-protected. Encrypted files are not supported.'
if(x&&x.name==='InvalidPDFException')return'The file is not a valid PDF.'
return(x&&x.message)||'Unknown error'
}

const lib=()=>{
if(pj)return
importScripts(vu('pdf.min.js'),vu('pdf.worker.min.js'),vu('pdf-lib.min.js'))
pj=self.pdfjsLib
pj.GlobalWorkerOptions.workerSrc=vu('pdf.worker.min.js')
}

const drop=()=>{
hq.concat(lq).forEach(j=>out({id:j.id}))
hq=[]
lq=[]
if(cur){cur.x=true;if(cur.task)cur.task.cancel()}
docs.forEach(o=>o.doc.destroy())
docs.clear()
}

const open=async d=>{
lib()
const data=new Uint8Array(await d.f.arrayBuffer())
const nd=await pj.getDocument({data,canvasFactory:new CF(),StandardFontDataFactory:FF,CMapReaderFactory:CM,disableFontFace:true,useWorkerFetch:false,cMapUrl:vu('cmaps/'),cMapPacked:true,standardFontDataUrl:vu('standard_fonts/')}).promise
const sizes=[]
try{
for(let i=1;i<=nd.numPages;i++){
const p=await nd.getPage(i)
const v=p.getViewport({scale:1})
sizes.push([v.width,v.height])
p.cleanup()
}
}catch(e){
nd.destroy()
throw e
}
if(d.reset)drop()
docs.set(d.fid,{doc:nd,file:d.f})
out({id:d.id,n:nd.numPages,sizes})
}

const bmp=async id=>{
const o=imgs.get(id)
if(!o)return null
if(!o.b)o.b=await createImageBitmap(new Blob([o.buf],{type:'image/png'}))
return o.b
}

const FN={
h:'Helvetica,Arial,"Liberation Sans",sans-serif',
t:'"Times New Roman",Times,"Liberation Serif",serif',
c:'"Courier New",Courier,"Liberation Mono",monospace'
}

const spots=(s,w,h,tw,th)=>{
const a=s.ang*Math.PI/180
const ca=Math.abs(Math.cos(a))
const sa=Math.abs(Math.sin(a))
const bw=tw*ca+th*sa
const bh=tw*sa+th*ca
if(s.tile){
const gx=Math.max(bw+s.gap,w/30)
const gy=Math.max(bh+s.gap,h/30)
const nx=Math.ceil(w/gx)+1
const ny=Math.ceil(h/gy)+1
const ox=(w-(nx-1)*gx)/2
const oy=(h-(ny-1)*gy)/2
const r=[]
for(let j=0;j<ny;j++)for(let i=0;i<nx;i++)r.push([ox+i*gx,oy+j*gy])
return r
}
const m=.04*Math.min(w,h)
const x=s.ax==null?s.nx*w:s.ax===0?m+bw/2:s.ax===1?w-m-bw/2:w/2
const y=s.ay==null?s.ny*h:s.ay===0?m+bh/2:s.ay===1?h-m-bh/2:h/2
return[[x,y]]
}

const paint=async(x,list,w,h)=>{
for(const s of list){
if(s.k!=='s')continue
x.save()
x.globalAlpha=s.op
if(s.t==='txt'){
x.font=`${s.b?'bold ':''}${s.sz}px ${FN[s.fn]}`
x.fillStyle=s.col
const tw=x.measureText(s.tx).width
const th=s.sz*.7
for(const[cx,cy]of spots(s,w,h,tw,th)){
x.save()
x.translate(cx,cy)
x.rotate(-s.ang*Math.PI/180)
x.fillText(s.tx,-tw/2,th/2)
x.restore()
}
}else{
const b=await bmp(s.iid)
if(b){
const tw=s.w*w
const th=tw*b.height/b.width
for(const[cx,cy]of spots(s,w,h,tw,th)){
x.save()
x.translate(cx,cy)
x.rotate(-s.ang*Math.PI/180)
x.drawImage(b,-tw/2,-th/2,tw,th)
x.restore()
}
}
}
x.restore()
}
}

const REC={n:[1,.9,.9],c:[1,.85,.65],w:[.85,1,1],d:[1,1,1]}

const tone=(data,fx,exp)=>{
const n=data.length>>2
const dk=fx.m==='dark'
const g=1+2*fx.d/100+(fx.rc==='d'&&fx.m==='cmy'?.6:0)
const T=new Float32Array(256)
const Q=new Float32Array(256)
for(let i=0;i<256;i++){
T[i]=Math.pow(i/255,g)
Q[i]=Math.pow(i/255,1+3*fx.d/100)
}
const bp=REC[fx.rc]||REC.n
const o=exp?new Uint8Array(n*(dk?3:4)):null
for(let i=0,j=0,k=0;i<n;i++,k+=4){
if(dk){
const r=data[k]
const gr=data[k+1]
const b=data[k+2]
const f=Q[(.299*r+.587*gr+.114*b+.5)|0]
if(exp){o[j++]=r*f+.5;o[j++]=gr*f+.5;o[j++]=b*f+.5}
else{data[k]=r*f;data[k+1]=gr*f;data[k+2]=b*f}
continue
}
const r=T[data[k]]
const gr=T[data[k+1]]
const b=T[data[k+2]]
let c=0
let m=0
let y=0
if(fx.m==='cmy'){c=(1-r)*bp[0];m=(1-gr)*bp[1];y=(1-b)*bp[2]}
else{
const t=1-(.299*r+.587*gr+.114*b)
if(fx.m==='red'){m=t;y=t}else{c=t;m=t}
}
if(exp){o[j++]=c*255+.5;o[j++]=m*255+.5;o[j++]=y*255+.5;o[j++]=0}
else{
data[k]=(.08+.92*(1-c)*(1-.07*m))*255
data[k+1]=(.08+.92*(1-.32*c)*(1-m)*(1-.05*y))*255
data[k+2]=(.08+.92*(1-.06*c)*(1-.45*m)*(1-y))*255
}
}
return o
}

const mtx=(r,w,h,s)=>[[1,0,0,1,0,0],[0,1,-1,0,h,0],[-1,0,0,-1,w,h],[0,-1,1,0,0,w]][r/90].map(v=>v*s)

const rend=async(p,rot,sc,st,fxp,j)=>{
const v=p.getViewport({scale:sc,rotation:(p.rotate+rot)%360})
const w=Math.max(1,Math.round(v.width))
const h=Math.max(1,Math.round(v.height))
const c=new OffscreenCanvas(w,h)
const x=c.getContext('2d',fxp?{willReadFrequently:true}:undefined)
x.fillStyle='#fff'
x.fillRect(0,0,w,h)
const t=p.render({canvasContext:x,viewport:v})
if(j)j.task=t
await t.promise
if(st&&st.length){
const b=p.getViewport({scale:1})
x.save()
x.setTransform(...mtx(rot,b.width,b.height,sc))
await paint(x,st,b.width,b.height)
x.restore()
}
return{c,x,w,h}
}

const draw=async j=>{
const o=docs.get(j.f)
if(!o)return out({id:j.id})
const p=await o.doc.getPage(j.src+1)
if(j.x){p.cleanup();return out({id:j.id})}
const r=await rend(p,j.rot,j.scale,j.st,j.fx,j)
p.cleanup()
if(j.fx){
const im=r.x.getImageData(0,0,r.w,r.h)
tone(im.data,j.fx,false)
r.x.putImageData(im,0,0)
}
const b=r.c.transferToImageBitmap()
out({id:j.id,bmp:b},[b])
}

const pump=async()=>{
if(run)return
run=true
for(let j;(j=hq.shift()||lq.shift());){
cur=j
try{await draw(j)}catch(e){out({id:j.id})}
cur=null
}
run=false
}

const stop=id=>{
const q=hq.find(x=>x.id===id)||lq.find(x=>x.id===id)
if(q){
hq=hq.filter(x=>x.id!==id)
lq=lq.filter(x=>x.id!==id)
out({id})
return
}
if(cur&&cur.id===id){cur.x=true;if(cur.task)cur.task.cancel()}
}

const zip=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new CompressionStream('deflate'))).arrayBuffer())

const hex=(L,s)=>L.rgb(parseInt(s.slice(1,3),16)/255,parseInt(s.slice(3,5),16)/255,parseInt(s.slice(5,7),16)/255)

const FS={h:['Helvetica','HelveticaBold'],t:['TimesRoman','TimesRomanBold'],c:['Courier','CourierBold']}

const vstamp=async(L,n,pg,r0,st,C)=>{
const list=st.filter(s=>s.k==='s')
if(!list.length)return
const cb=pg.getCropBox()
const W=cb.width
const H=cb.height
const sw=r0%180
const w=sw?H:W
const h=sw?W:H
const m={0:[1,0,0,1,cb.x,cb.y],90:[0,1,-1,0,cb.x+W,cb.y],180:[-1,0,0,-1,cb.x+W,cb.y+H],270:[0,-1,1,0,cb.x,cb.y+H]}[r0]
pg.pushOperators(L.pushGraphicsState(),L.concatTransformationMatrix(m[0],m[1],m[2],m[3],m[4],m[5]))
for(const s of list){
const a=s.ang*Math.PI/180
const ca=Math.cos(a)
const sa=Math.sin(a)
if(s.t==='txt'){
const key=s.fn+(s.b?1:0)
if(!C.f.has(key))C.f.set(key,await n.embedFont(L.StandardFonts[FS[s.fn][s.b?1:0]]))
const f=C.f.get(key)
const tw=f.widthOfTextAtSize(s.tx,s.sz)
const th=s.sz*.7
for(const[cx,cy]of spots(s,w,h,tw,th)){
const yy=h-cy
pg.drawText(s.tx,{x:cx-tw/2*ca+th/2*sa,y:yy-tw/2*sa-th/2*ca,size:s.sz,font:f,color:hex(L,s.col),opacity:s.op,rotate:L.degrees(s.ang)})
}
}else{
const o=imgs.get(s.iid)
if(!o)continue
if(!C.i.has(s.iid))C.i.set(s.iid,await n.embedPng(o.buf))
const im=C.i.get(s.iid)
const tw=s.w*w
const th=tw*im.height/im.width
for(const[cx,cy]of spots(s,w,h,tw,th)){
const yy=h-cy
pg.drawImage(im,{x:cx-tw/2*ca+th/2*sa,y:yy-tw/2*sa-th/2*ca,width:tw,height:th,opacity:s.op,rotate:L.degrees(s.ang)})
}
}
}
pg.pushOperators(L.popGraphicsState())
}

const bal=(L,pg)=>{
pg.node.normalize()
const c=pg.doc.context
pg.node.wrapContentStreams(c.register(pg.createContentStream(L.pushGraphicsState())),c.register(pg.createContentStream(L.popGraphicsState())))
}

const SQ=[null,{px:2000,q:.75},{px:1200,q:.5}]

const inf=async u=>new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('deflate'))).arrayBuffer())

const unp=(u,w,h,c)=>{
const rb=w*c
if(u.length<(rb+1)*h)return null
const o=new Uint8Array(rb*h)
for(let y=0;y<h;y++){
const s=y*(rb+1)
const t=u[s]
const d=y*rb
for(let x=0;x<rb;x++){
const v=u[s+1+x]
const a=x>=c?o[d+x-c]:0
const b=y?o[d-rb+x]:0
const e=x>=c&&y?o[d-rb+x-c]:0
let r
if(t===0)r=v
else if(t===1)r=v+a
else if(t===2)r=v+b
else if(t===3)r=v+((a+b)>>1)
else if(t===4){
const p=a+b-e
const pa=Math.abs(p-a)
const pb=Math.abs(p-b)
const pc=Math.abs(p-e)
r=v+(pa<=pb&&pa<=pc?a:pb<=pc?b:e)
}else return null
o[d+x]=r&255
}
}
return o
}

const comps=(L,ctx,cs)=>{
if(cs===L.PDFName.of('DeviceRGB'))return 3
if(cs===L.PDFName.of('DeviceGray'))return 1
if(cs instanceof L.PDFArray&&cs.size()===2&&cs.get(0)===L.PDFName.of('ICCBased')){
const s=ctx.lookup(cs.get(1))
const n=s&&s.dict&&s.dict.get(L.PDFName.of('N'))
const v=n&&n.asNumber?n.asNumber():0
return v===1||v===3?v:0
}
return 0
}

const dec=async(L,o,w,h,c)=>{
const N=k=>L.PDFName.of(k)
const f=o.dict.get(N('Filter'))
const raw=o.getContents()
if(f===N('DCTDecode'))return createImageBitmap(new Blob([raw],{type:'image/jpeg'}),{imageOrientation:'none'})
if(f!==N('FlateDecode'))return null
let u=await inf(raw)
const dp=o.dict.get(N('DecodeParms'))
if(dp instanceof L.PDFDict){
const g=k=>{const v=dp.get(N(k));return v&&v.asNumber?v.asNumber():null}
const pr=g('Predictor')||1
const bp=g('BitsPerComponent')||8
if(bp!==8)return null
if(pr>=10){
if((g('Columns')||1)!==w||(g('Colors')||1)!==c)return null
u=unp(u,w,h,c)
if(!u)return null
}else if(pr!==1)return null
}else if(dp)return null
if(u.length<w*h*c)return null
const id=new ImageData(w,h)
const d=id.data
for(let i=0,n=w*h;i<n;i++){
if(c===3){d[i*4]=u[i*3];d[i*4+1]=u[i*3+1];d[i*4+2]=u[i*3+2]}
else{d[i*4]=d[i*4+1]=d[i*4+2]=u[i]}
d[i*4+3]=255
}
return createImageBitmap(id)
}

const squeeze=async(L,n,cl,id)=>{
const s=SQ[cl]
const ctx=n.context
const N=k=>L.PDFName.of(k)
const all=ctx.enumerateIndirectObjects()
const used=new Set()
for(const[,o]of all){
if(!(o instanceof L.PDFRawStream))continue
for(const k of['SMask','Mask']){
const m=o.dict.get(N(k))
if(m instanceof L.PDFRef)used.add(m.toString())
}
}
let i=0
for(const[ref,o]of all){
out({id,pr:.6+.3*++i/all.length})
if(!(o instanceof L.PDFRawStream)||used.has(ref.toString()))continue
const d=o.dict
if(d.get(N('Subtype'))!==N('Image'))continue
if(d.has(N('Decode'))||d.has(N('Mask'))||d.has(N('ImageMask')))continue
const bp=d.get(N('BitsPerComponent'))
if(!bp||bp.asNumber()!==8)continue
const wn=d.get(N('Width'))
const hn=d.get(N('Height'))
if(!wn||!hn)continue
const w=wn.asNumber()
const h=hn.asNumber()
if(w*h>4e7||o.getContents().length<2e4)continue
const c=comps(L,ctx,d.get(N('ColorSpace')))
if(!c)continue
let b=null
try{b=await dec(L,o,w,h,c)}catch{b=null}
if(!b)continue
const k=Math.min(1,s.px/Math.max(w,h))
const tw=Math.max(1,Math.round(w*k))
const th=Math.max(1,Math.round(h*k))
const cv=new OffscreenCanvas(tw,th)
const g=cv.getContext('2d')
g.fillStyle='#fff'
g.fillRect(0,0,tw,th)
g.drawImage(b,0,0,tw,th)
b.close()
const by=new Uint8Array(await(await cv.convertToBlob({type:'image/jpeg',quality:s.q})).arrayBuffer())
if(by.length>=o.getContents().length*.9)continue
const nd=ctx.obj({Type:'XObject',Subtype:'Image',Width:tw,Height:th,ColorSpace:'DeviceRGB',BitsPerComponent:8,Filter:'DCTDecode'})
const sm=d.get(N('SMask'))
if(sm)nd.set(N('SMask'),sm)
ctx.assign(ref,L.PDFRawStream.of(nd,by))
}
}

const vexp=async(L,d)=>{
const n=await L.PDFDocument.create()
const by=new Map()
d.list.forEach((p,i)=>{
if(!by.has(p.f))by.set(p.f,[])
by.get(p.f).push(i)
})
const pages=new Array(d.list.length)
let k=0
for(const[f,ix]of by){
const o=docs.get(f)
const s=await L.PDFDocument.load(await o.file.arrayBuffer(),{ignoreEncryption:true,updateMetadata:false})
const cp=await n.copyPages(s,ix.map(i=>d.list[i].src))
ix.forEach((i,j)=>{pages[i]=cp[j]})
out({id:d.id,pr:.1+.5*++k/by.size})
}
const C={f:new Map(),i:new Map()}
for(let i=0;i<pages.length;i++){
const p=d.list[i]
const pg=pages[i]
const r0=pg.getRotation().angle
pg.setRotation(L.degrees(((r0+p.rot)%360+360)%360))
n.addPage(pg)
if(p.st.length){
bal(L,pg)
await vstamp(L,n,pg,r0,p.st,C)
}
if(i%10===9)out({id:d.id,pr:.5+.1*i/pages.length})
}
if(d.cl)await squeeze(L,n,d.cl,d.id)
return n
}

const rexp=async(L,d)=>{
const n=await L.PDFDocument.create()
const ctx=n.context
const fx=d.fx
for(let i=0;i<d.list.length;i++){
const q=d.list[i]
const o=docs.get(q.f)
const p=await o.doc.getPage(q.src+1)
const vf=p.getViewport({scale:1,rotation:(p.rotate+q.rot)%360})
let sc=(d.cl?Math.min(fx.dpi,[0,200,150][d.cl]):fx.dpi)/72
const px=vf.width*vf.height*sc*sc
if(px>6e7)sc*=Math.sqrt(6e7/px)
const r=await rend(p,q.rot,sc,q.st,true,null)
p.cleanup()
const im=r.x.getImageData(0,0,r.w,r.h)
const raw=tone(im.data,fx,true)
r.c.width=0
r.c.height=0
const z=await zip(raw)
const ref=ctx.register(L.PDFRawStream.of(ctx.obj({Type:'XObject',Subtype:'Image',Width:r.w,Height:r.h,ColorSpace:fx.m==='dark'?'DeviceRGB':'DeviceCMYK',BitsPerComponent:8,Filter:'FlateDecode'}),z))
const pg=n.addPage([vf.width,vf.height])
const nm=pg.node.newXObject('Im',ref)
pg.pushOperators(L.pushGraphicsState(),L.concatTransformationMatrix(vf.width,0,0,vf.height,0,0),L.drawObject(nm),L.popGraphicsState())
out({id:d.id,pr:(i+1)/d.list.length*.9})
}
return n
}

const exp=async d=>{
const L=self.PDFLib
const n=await(d.fx?rexp(L,d):vexp(L,d))
n.setProducer('Wreck My PDF')
n.setCreator('Wreck My PDF')
out({id:d.id,pr:.95})
const u=await n.save()
out({id:d.id,buf:u},[u.buffer])
}

self.onmessage=async e=>{
const d=e.data
try{
if(d.t==='open')await open(d)
else if(d.t==='draw'){(d.hi?hq:lq).push({...d,x:false,task:null});pump()}
else if(d.t==='stop')stop(d.id)
else if(d.t==='img')imgs.set(d.iid,{buf:d.buf,b:null})
else if(d.t==='exp')await exp(d)
else if(d.t==='close'){drop();out({id:d.id})}
}catch(x){out({id:d.id,er:msg(x)})}
}
