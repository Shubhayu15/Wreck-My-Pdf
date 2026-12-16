export const FX={m:'cmy',rc:'n',d:30,dpi:300}
export const MODES=[['cmy','CMY composite (no black ink)'],['dark','Very dark colors'],['red','Redscale'],['blue','Bluescale']]
export const RECS=[['n','Neutral'],['c','Cool'],['w','Warm'],['d','Deep']]
export const DPIS=[[300,'Fine (300 dpi)'],[200,'Normal (200 dpi)'],[150,'Draft (150 dpi)']]
export const getFx=o=>{const f=o.find(x=>x.k==='fx');return f?{m:f.m,rc:f.rc,d:f.d,dpi:f.dpi}:null}
export const setFx=(o,f)=>[...o.filter(x=>x.k!=='fx'),...(f?[{k:'fx',...f}]:[])]
