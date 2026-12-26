import * as E from './engine.mjs';
const med=a=>{if(!a.length)return NaN;const b=[...a].sort((x,y)=>x-y);return b[b.length>>1];};
export const DEF={dipDb:10,onset:2,plRange:0.4,plMin:0.08,dMin:0.7,vMin:8,repDip:6,repOn:2};
export function prep(t){ if(t._p) return t; const n=t.length; t._h=t.hop/t.sampleRate; t._c=t.window/2/t.sampleRate; const p=new Float64Array(n); for(let i=0;i<n;i++)p[i]=t.f0[i]>0&&t.clarity[i]>0.6?69+12*Math.log2(t.f0[i]/440):NaN; const q=new Float64Array(n); for(let i=0;i<n;i++){const w=[];for(let k=Math.max(0,i-2);k<=Math.min(n-1,i+2);k++)if(!Number.isNaN(p[k]))w.push(p[k]);q[i]=w.length>=2?med(w):NaN;} t._p=q; return t;}
// longest run whose pitch range stays within plRange
export function plateau(t,a,b,range){let best=[a,a],lo=a; const p=t._p; for(let i=a;i<b;i++){ if(Number.isNaN(p[i])){lo=i+1;continue;} for(;;){let mn=1e9,mx=-1e9; for(let k=lo;k<=i;k++){if(p[k]<mn)mn=p[k];if(p[k]>mx)mx=p[k];} if(mx-mn<=range)break; lo++;} if(i+1-lo>best[1]-best[0])best=[lo,i+1];} return {a:best[0],b:best[1],len:(best[1]-best[0])*t._h,p:med(Array.from(p.slice(best[0],best[1])))};}
const fr=(t,s)=>Math.round((s-t._c+t._h/2)/t._h);
export function feats(t,x,y,c){ // boundary between touching spans x,y ({a,b} frames)
  const b=y.a; const w=Math.round(0.06/t._h),lw=Math.round(0.2/t._h); let mn=1e9,on=0; for(let i=Math.max(x.a,b-w);i<Math.min(y.b,b+w);i++)mn=Math.min(mn,t.db[i]); for(let i=Math.max(0,b-3);i<=Math.min(t.length-1,b+3);i++)on=Math.max(on,t.onset[i]);
  const L=med(Array.from(t.db.slice(Math.max(x.a,b-lw),b))),R=med(Array.from(t.db.slice(b,Math.min(y.b,b+lw))));
  const pl=plateau(t,x.a,x.b,c.plRange),pr=plateau(t,y.a,y.b,c.plRange); const d=pr.p-pl.p,tt=Math.max(1,pr.a-pl.b)*t._h;
  return {dip:Math.min(L,R)-mn,on,pl,pr,d,tt,v:Math.abs(d)/tt};}
export function spans(t,notes){prep(t);return notes.map(n=>({a:Math.max(0,fr(t,n.start)),b:Math.min(t.length,fr(t,n.end)),m:n.midi,parts:1}));}
export function support(t,x,y,c){ const f=feats(t,x,y,c);
  const art=f.dip>=c.dipDb||(f.on>=c.onset&&f.dip>=c.dipDb/2);
  if(art) return 10+f.dip/10;
  if(Math.abs(f.d)<c.dMin) return (f.dip>=c.repDip&&f.on>=c.repOn)?2:-1;
  const s=Math.min(f.pl.len/c.plMin,f.pr.len/c.plMin,f.v/c.vMin); return s-1; }
export function join(t,notes,c=DEF){ const s=spans(t,notes); for(;;){ let k=-1,w=0; for(let i=1;i<s.length;i++){ if(s[i].a-s[i-1].b>2) continue; const v=support(t,s[i-1],s[i],c); if(v<w){w=v;k=i;} } if(k<0)break; s.splice(k-1,2,{a:s[k-1].a,b:s[k].b,parts:s[k-1].parts+s[k].parts}); }
  return s.map(x=>{const p=plateau(t,x.a,x.b,c.plRange); const off=notes.length?med(notes.map(n=>n.pitch-n.midi-n.cents/100)):0; return {start:x.a*t._h+t._c-t._h/2,end:x.b*t._h+t._c-t._h/2,pitch:p.p,midi:x.parts===1?x.m:Math.round(p.p-off)};}); }
