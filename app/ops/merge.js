export const mkp=(e,mk)=>Array.from({length:e.n},(_,i)=>({id:mk(),f:e.fid,src:i,rot:0,ops:[]}))
export const ins=(p,at,np)=>[...p.slice(0,at),...np,...p.slice(at)]
