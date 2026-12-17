import {box} from './dialog.js'
import {el} from '../util.js'

const VER='1.12.55'
const K='wmp.welcome'
const GH='https://github.com/Shubhayu15'

export const want=()=>{
try{return localStorage.getItem(K)!=='0'}catch(e){return true}
}

const keep=v=>{
try{localStorage.setItem(K,v?'1':'0')}catch(e){}
}

export const HINTS={
open:'Open a PDF from your computer. Pick several files to join them into one.',
addm:'Add more PDFs to the end of this document.',
insm:'Add PDFs right after the page you are viewing.',
save:'Save everything as a new PDF. Your original file is never changed.',
ext:'Save only the ticked pages as a new PDF.',
close:'Close this document.',
undo:'Take back your last change.',
revert:'Undo every change and go back to the document as you first opened it.',
inst:'Install this program on your device so it also works offline.',
redo:'Bring back the change you just took back.',
all:'Tick every page.',
none:'Un-tick every page.',
inv:'Tick the pages that are not ticked, and the other way around.',
rotl:'Turn the ticked pages a quarter turn to the left.',
rotr:'Turn the ticked pages a quarter turn to the right.',
rot2:'Turn the ticked pages upside down.',
dup:'Make a copy of each ticked page, right after it.',
del:'Remove the ticked pages (or the page you are viewing if none are ticked).',
clrs:'Remove watermarks and signatures from the ticked pages.',
wm:'Put text or a picture across your pages, like CONFIDENTIAL or a logo.',
sign:'Draw your signature, then click on the page where it should go.',
nums:'Number your pages at the top or bottom, in the color you like.',
dk:'Make colors dark so the page prints even without black ink.',
zin:'Make the page bigger.',
zout:'Make the page smaller.',
z100:'Show the page at its real size.',
fw:'Fit the page to the width of the window.',
fp:'Fit the whole page in the window.',
first:'Go to the first page.',
prev:'Go to the previous page.',
next:'Go to the next page.',
last:'Go to the last page.',
full:'Switch full screen on or off.',
guide:'Read a short, plain-language guide.',
welcome:'Show the welcome window.',
about:'About this program.'
}

const G=`<h4>Getting started</h4>
<ol><li><b>Open</b> a PDF with the Open button, or simply drag it into this window. Pick several files at once to join them into one document.</li>
<li>The <b>thumbnails</b> on the left are your pages. Click one to look at it bigger.</li>
<li>Tick the <b>box</b> under a page to select it. Hold Shift while ticking to select a whole range.</li>
<li>Use the toolbar or the panel on the right. The buttons work on the ticked pages, or on the page you are viewing if nothing is ticked.</li>
<li>Click <b>Save</b> to get your new PDF. Your original file is never changed.</li></ol>
<h4>Moving pages around</h4>
<p>Drag a thumbnail up or down to move it. If several pages are ticked they all move together. Made a mistake? Choose Edit, then Undo.</p>
<h4>Joining PDFs</h4>
<p>Drop more PDFs onto the window to add them. Drop them onto the page list to put them exactly where you let go. You can also use Add, or File, then Insert PDFs After Page.</p>
<h4>Watermark and signature</h4>
<p>Open the <b>Stamp</b> tab. Type your text or choose a picture, check the preview, then press the Add button. For a signature press Draw, sign with the mouse, then click on the page where it should go. Press Esc when you are done.</p>
<h4>Page numbers</h4>
<p>Open the <b>Numbers</b> tab. Choose a style, click one of the six squares for top or bottom and left, center or right, pick a color, and choose which pages get a number. The preview shows it right away. Numbers follow the page order, so moving pages renumbers them.</p>
<h4>Printing without black ink</h4>
<p>Open the <b>Print</b> tab and choose CMY composite. Black text and colors are rebuilt from cyan, magenta and yellow only, so the page still prints when the black cartridge is empty or broken. Try the recipes (Neutral, Cool, Warm, Deep) on a test page and keep the one you like. Darkness makes thin text bolder.</p>
<h4>Making the file smaller</h4>
<p>When you press Save, the window shows the original size and what each setting would give you: None, Balanced or Smallest. Pick one, then press Save. Files with big photos shrink the most.</p>
<h4>Using it like an app</h4>
<p>Choose Help, then Install App to add Wreck My PDF to your device. After that it opens like any other app and keeps working without an internet connection.</p>
<h4>Starting over</h4>
<p>Re-upload (top right) lets you choose a different PDF. Rework throws away all your changes and takes you back to the original, and you can still press Undo to get them back.</p>
<h4>Privacy</h4>
<p>Everything happens inside your browser. Your files are never uploaded anywhere.</p>`

export const guide=()=>{
const d=el('div','gd',G)
return box('Quick Start Guide',[d],['Close'],'wide')
}

export const welcome=async()=>{
const ic=el('div','ic','<img src="assets/logo.svg" alt="">')
const cb=el('input')
cb.type='checkbox'
cb.checked=want()
const lb=el('label','wk')
lb.append(cb,'Show this window at startup')
const col=el('div','col',`<p><b>Welcome to Wreck My PDF</b></p><p>Rearrange, rotate, delete, join and sign PDF pages, and make them print even without black ink.</p><p>To begin, drag a PDF into this window or press Open.</p>`)
col.append(lb,el('p','by',`Made by <a href="${GH}" target="_blank" rel="noopener">Shubhayu15</a> with Claude`))
const r=await box('Welcome',[ic,col],['Open a PDF…','Quick Start Guide','Close'])
keep(cb.checked)
return r
}

export const about=()=>{
const ic=el('div','ic','<img src="assets/logo.svg" alt="">')
const col=el('div','col',`<p><b>Wreck My PDF</b> version ${VER}</p><p>A 100% client-side PDF toolkit. Your files never leave this device.</p><p>Created by <a href="${GH}" target="_blank" rel="noopener">Shubhayu15</a><br>${GH.slice(8)}</p><p>Built together with Claude, an AI assistant made by Anthropic.</p><p>MIT License</p>`)
return box('About Wreck My PDF',[ic,col],['OK'])
}
