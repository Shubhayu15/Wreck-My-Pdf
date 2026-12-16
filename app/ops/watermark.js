export const cols=[['#808080','Gray'],['#000000','Black'],['#000080','Navy'],['#c00000','Red'],['#006000','Green'],['#ff8000','Orange']]
export const fonts=[['h','Helvetica'],['t','Times'],['c','Courier']]
export const grid=[[0,0],[.5,0],[1,0],[0,.5],[.5,.5],[1,.5],[0,1],[.5,1],[1,1]]
export const latin=s=>/^[\x20-\x7e\xa0-\xff]+$/.test(s)
export const add=(p,ids,s)=>p.map(x=>ids.has(x.id)?{...x,ops:[...x.ops,s]}:x)
export const clr=(p,ids)=>p.map(x=>ids.has(x.id)&&x.ops.length?{...x,ops:[]}:x)
export const unrot=(rot,fx,fy)=>[[fx,fy],[fy,1-fx],[1-fx,1-fy],[1-fy,fx]][rot/90]
