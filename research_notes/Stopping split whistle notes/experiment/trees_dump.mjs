// node trees_dump.mjs : one row per boundary the note search made, with its 14 inputs (ml.mjs) and whether
// it is a real new note. Real takes of the tuning whistlers only; synthetic takes from trees_synth.mjs.
import fs from 'node:fs'; import * as L from './lib.mjs'; import * as E from './engine.mjs'; import {DEF,spans} from './post.mjs'; import {vec} from './ml.mjs';
const rows=[]; const add=(t,s,lab,set)=>{for(let i=1;i<s.length;i++) if((s[i].a-s[i-1].b)*t._h<=0.15) rows.push({set,y:lab[i],x:vec(t,s[i-1],s[i],DEF)});};
for(const t of L.real().filter(t=>t.set==='dev')){ const n=E.segmentNotes(t,{}).notes; const D=n.length; if(D<5||D>16) continue; const s=spans(t,n);
  // contiguous grouping of the detected notes into the 5 measured pitches
  const w=n.map(x=>x.end-x.start),cost=(g,j)=>w[j]*4*Math.min(2,Math.abs(n[j].pitch-t.q[g])); const br=j=>{const g=n[j].start-n[j-1].end; const v=vec(t,s[j-1],s[j],DEF); return -0.5*Math.min(1,Math.max(g/0.05,v[1]));};
  const dp=[...Array(5)].map(()=>Array(D).fill(1e9)),bt=[...Array(5)].map(()=>Array(D).fill(0)); dp[0][0]=cost(0,0); for(let j=1;j<D;j++)for(let g=0;g<5;g++){const a=dp[g][j-1],b=g?dp[g-1][j-1]+br(j):1e9; dp[g][j]=Math.min(a,b)+cost(g,j); bt[g][j]=b<a?1:0;}
  const lab=Array(D).fill(0); let g=4; for(let j=D-1;j>0;j--){lab[j]=bt[g][j]; if(lab[j]) g--;} add(t,s,lab,'dev');}
for(const t of L.synth('/sy2')){ const n=E.segmentNotes(t,{}).notes; add(t,spans(t,n),n.map((x,j)=>j===0?0:t.perf.some(p=>Math.abs(p[0]-x.start)<0.08)?1:0),t.g);}
fs.writeFileSync('rows2.json',JSON.stringify(rows)); const k={}; for(const r of rows){const q=r.set+' y'+r.y;k[q]=(k[q]??0)+1;} console.log(k);
