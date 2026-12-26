import {feats} from './post.mjs'; import * as E from './engine.mjs'; import {plateau} from './post.mjs';
const med=a=>{const b=[...a].sort((x,y)=>x-y);return b[b.length>>1];};
const rng=(t,a,b)=>{let mn=1e9,mx=-1e9;for(let i=a;i<b;i++){const p=t._p[i];if(!Number.isNaN(p)){mn=Math.min(mn,p);mx=Math.max(mx,p);}}return mx>mn?mx-mn:0;};
export function vec(t,x,y,c){const f=feats(t,x,y,c); const h=t._h,cl=v=>Number.isFinite(v)?v:0; const ad=Math.min(6,Math.abs(cl(f.d)));
 return [ad/2, Math.min(40,Math.max(0,cl(f.dip)))/10, Math.min(4,f.on)/2, Math.min(.5,f.pl.len)*4, Math.min(.5,f.pr.len)*4, Math.min(.5,f.tt)*4, Math.min(40,cl(f.v))/10, Math.min(1,(x.b-x.a)*h)*2, Math.min(1,(y.b-y.a)*h)*2, Math.max(0,(y.a-x.b)*h)*10, Math.min(3,rng(t,x.a,x.b)), Math.min(3,rng(t,y.a,y.b)), Math.min(3,rng(t,x.a,y.b)), ad<0.6?1:0];}
export function prob(M,v){let a=v.map((x,i)=>(x-M.mu[i])/M.sd[i]); M.W.forEach((W,l)=>{const o=M.b[l].map((b,j)=>b+a.reduce((s,x,i)=>s+x*W[i][j],0)); a=l<M.W.length-1?o.map(x=>Math.max(0,x)):o;}); return 1/(1+Math.exp(-a[0]));}
export function joinML(t,notes,M,th,c,S){const s=S(t,notes); for(;;){let k=-1,w=th; for(let i=1;i<s.length;i++){ if((s[i].a-s[i-1].b)*t._h>0.15) continue; const p=prob(M,vec(t,s[i-1],s[i],c)); if(p<w){w=p;k=i;} } if(k<0)break; s.splice(k-1,2,{a:s[k-1].a,b:s[k].b,parts:s[k-1].parts+s[k].parts});}
 const off=notes.length?med(notes.map(n=>n.pitch-n.midi-n.cents/100)):0; return s.map(x=>{const p=plateau(t,x.a,x.b,c.plRange);return {start:x.a*t._h+t._c-t._h/2,end:x.b*t._h+t._c-t._h/2,pitch:p.p,midi:x.parts===1?x.m:Math.round(p.p-off)};});}
