import {st,on,setDoc,say,view,zoom,step,go,at,addFiles,tip} from './state.js'
import {ops,sub} from './ops/index.js'
import {getFx} from './ops/colorize.js'
import {read} from './core/loader.js'
import {close} from './core/renderer.js'
import {build,save} from './core/exporter.js'
import {msg,ask,prog} from './ui/dialog.js'
import {toast} from './ui/toast.js'
import * as mb from './ui/menubar.js'
import * as tl from './ui/toolbar.js'
import * as th from './ui/thumbs.js'
import * as cv from './ui/canvas.js'
import * as pn from './ui/panel.js'
import * as sb from './ui/statusbar.js'
import * as sp from './ui/stamp.js'
import * as dp from './ui/drop.js'
import {HINTS,guide,welcome,want,about} from './ui/help.js'
import {$,$$,lazy,base,kb} from './util.js'

const T='Wreck My PDF'
const fi=$('#fi')
const fm=$('#fm')
const has=()=>!!st.doc
const last=()=>at()>=0&&at()<st.pages.length-1
const sure=async()=>!st.undo.length||(await msg(T,'Discard your unsaved changes to this document?',['Yes','No'],'w'))===0
const stage=(v,x)=>x?`Converting pages… ${Math.round(v*100)}%`:v<.2?'Reading source files…':v<.6?'Copying pages…':v<.9?'Adding stamps…':'Writing PDF…'
let tipped=false
const isPdf=f=>f.type==='application/pdf'||/\.pdf$/i.test(f.name)
const fail=(l,b)=>msg(T,`${l}\n${b.join('\n')}`,['OK'],'w')

const load=async f=>{
if(!await sure())return false
say('Loading '+f.name+'…')
try{
const d=await read(f,true)
setDoc(d)
say(`${d.name} — ${d.n} page${d.n===1?'':'s'}`)
if(!tipped){
tipped=true
toast('Tip: tick the box under a page to select it, and drag a page to move it.',8000)
}
return true
}catch(e){
say(st.doc?st.name:'Ready')
await fail('Could not open the file.',[`${f.name}: ${e.message}`])
return false
}
}

const adds=async(fs,pos)=>{
const es=[]
const bad=[]
for(const f of fs){
say('Loading '+f.name+'…')
try{es.push(await read(f,false))}
catch(e){bad.push(`${f.name}: ${e.message}`)}
}
if(es.length){
addFiles(es,pos())
const n=es.reduce((a,x)=>a+x.n,0)
say(`Added ${n} page${n===1?'':'s'} from ${es.length} file${es.length===1?'':'s'}`)
}else say(st.name)
if(bad.length)await fail('Some files could not be added.',bad)
}

const openAll=async fs=>{
if(!await load(fs[0]))return
if(fs.length>1)await adds(fs.slice(1),()=>st.pages.length)
}

const out=async(pages,suf)=>{
const n=await ask('Save As','File name:',base(st.name)+suf+'.pdf')
if(!n)return
const name=/\.pdf$/i.test(n)?n:n+'.pdf'
const fx=getFx(st.ops)
const p=prog(T,stage(0,fx))
try{
const b=await build(pages,fx,v=>p.set(v,stage(v,fx)))
p.end()
save(b,name)
toast(`Saved ${name} (${kb(b.size)})`)
}catch(e){
p.end()
await msg(T,'Could not create the PDF.\n'+e.message,['OK'],'w')
}
}

let ip=null
const install=async()=>{
if(ip){
const p=ip
ip=null
p.prompt()
return
}
const app=matchMedia('(display-mode:standalone)').matches||navigator.standalone
await msg(T,app?'Wreck My PDF is already installed on this device.':'To install this app:\n\nChrome, Edge or Android: open the browser menu and choose Install app, or Add to Home screen.\n\niPhone or iPad (Safari): tap the Share button, then Add to Home Screen.')
}

const cmds={
...ops,
open:{run:()=>fi.click(),ok:()=>true},
addm:{run:()=>{fm.dataset.m='end';fm.click()},ok:()=>true},
insm:{run:()=>{fm.dataset.m='cur';fm.click()},ok:has},
save:{run:()=>out(st.pages,'-wrecked'),ok:has},
ext:{run:()=>out(sub(),'-extract'),ok:()=>st.sel.size>0},
close:{run:async()=>{
if(!await sure())return
await close()
setDoc(null)
say('Ready')
},ok:has},
wm:{run:()=>{vv('pn');pn.show(1)},ok:has},
sign:{run:()=>{vv('pn');pn.show(1);sp.sign().then(()=>{if(st.place)vv('pv')})},ok:has},
dk:{run:()=>{vv('pn');pn.show(2)},ok:has},
zin:{run:()=>zoom(st.eff*1.25),ok:has},
zout:{run:()=>zoom(st.eff/1.25),ok:has},
z100:{run:()=>zoom(1),ok:has},
fw:{run:()=>view('fw'),ok:has},
fp:{run:()=>view('fp'),ok:has},
first:{run:()=>go(st.pages[0].id),ok:()=>at()>0},
prev:{run:()=>step(-1),ok:()=>at()>0},
next:{run:()=>step(1),ok:last},
last:{run:()=>go(st.pages[st.pages.length-1].id),ok:last},
full:{run:()=>document.fullscreenElement?document.exitFullscreen():document.documentElement.requestFullscreen(),ok:()=>true},
guide:{run:guide,ok:()=>true},
welcome:{run:()=>intro(),ok:()=>true},
revert:{run:()=>{ops.revert.run();toast('Back to the original. Use Undo to bring your changes back.')},ok:ops.revert.ok},
inst:{run:install,ok:()=>true},
about:{run:about,ok:()=>true}
}

const vv=v=>{
$('#mn').dataset.v=v
$$('#vs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===v))
}
const narrow=()=>matchMedia('(max-width:820px)').matches

const intro=async()=>{
const r=await welcome()
if(r===0)fi.click()
else if(r===1)guide()
}

const drop=async(fs,e)=>{
const ok=fs.filter(isPdf)
const bad=fs.filter(f=>!isPdf(f))
if(bad.length)await fail('Only PDF files can be opened. These were skipped:',bad.map(f=>f.name))
if(!ok.length)return
if(!st.doc)return openAll(ok)
const r=e.target.closest&&e.target.closest('.rb')
const pos=r?th.slot(e.clientY):st.pages.length
return adds(ok,()=>pos)
}

mb.mount($('#mb'))
tl.mount($('#tl'))
th.mount($('#rl'))
cv.mount($('#pv'))
pn.mount($('#pn'))
sb.mount($('#sb'))

const sync=lazy(()=>$$('[data-c]').forEach(b=>{b.disabled=!cmds[b.dataset.c].ok()}))
;['doc','pages','sel','cur','hist'].forEach(k=>on(k,sync))
sync()

on('doc',()=>{
const t=`${T} — ${st.name}`
$('#tn').textContent=t
document.title=t
})

dp.mount(drop)

addEventListener('beforeinstallprompt',e=>{e.preventDefault();ip=e})
addEventListener('appinstalled',()=>{ip=null;toast('Installed. Look for Wreck My PDF in your app list or on your home screen.',6000)})
if('serviceWorker'in navigator&&location.protocol.startsWith('http'))navigator.serviceWorker.register('sw.js').catch(()=>{})

$('#vs').addEventListener('click',e=>{
const b=e.target.closest('[data-v]')
if(b)vv(b.dataset.v)
})

$('#rl').addEventListener('click',e=>{
if(narrow()&&e.target.closest('.th')&&!e.target.closest('label'))vv('pv')
})

on('doc',()=>{if(st.doc)vv('pv')})

document.addEventListener('mouseover',e=>{
const b=e.target.closest('[data-c]')
tip(b&&HINTS[b.dataset.c]||'')
})

document.addEventListener('click',e=>{
const b=e.target.closest('[data-c]')
if(b&&!b.disabled)cmds[b.dataset.c].run()
})

fi.addEventListener('change',()=>{
const fs=[...fi.files]
fi.value=''
if(fs.length)openAll(fs)
})

fm.addEventListener('change',()=>{
const fs=[...fm.files]
const m=fm.dataset.m
fm.value=''
if(!fs.length)return
if(!st.doc)openAll(fs)
else adds(fs,()=>m==='cur'?at()+1:st.pages.length)
})

if(!window.OffscreenCanvas||!window.CompressionStream||!window.Worker)msg(T,'This browser is too old to run Wreck My PDF.\nPlease update it, or use a recent version of Chrome, Edge, Firefox or Safari.',['OK'],'w')
else if(want())intro()
