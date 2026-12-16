export const $=(s,r=document)=>r.querySelector(s)
export const $$=(s,r=document)=>[...r.querySelectorAll(s)]
export const el=(t,c,h)=>{const e=document.createElement(t);if(c)e.className=c;if(h!=null)e.innerHTML=h;return e}
export const lazy=f=>{let q=0;return()=>{q||(q=requestAnimationFrame(()=>{q=0;f()}))}}
export const kb=n=>n<1024?n+' B':n<1048576?(n/1024).toFixed(1)+' KB':(n/1048576).toFixed(1)+' MB'
export const base=n=>n.replace(/\.pdf$/i,'')
