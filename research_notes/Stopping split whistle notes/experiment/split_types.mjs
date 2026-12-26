// Which kind of extra notes the current engine (v3) makes on all usable real takes.
import * as L from './lib.mjs'; import * as E from './engine.mjs';
const K={}; let N=0,T=0,P=0,F=0; const R=L.real();
for(const t of R){const n=E.segmentNotes(t,{}).notes; T+=5; for(const [op,,b] of L.align(t.q,n)) if(op==='x'){N++; let g=9,d=0; for(const k of [b-1,b+1]) if(n[k]){const h=k<b?n[b].start-n[k].end:n[k].start-n[b].end; if(h<g){g=h;d=Math.abs(n[k].midi-n[b].midi);}}
 const kind=g>0.12?'on its own':(d===0?'same pitch':d<=2?'neighbouring pitch (1-2 semitones)':'larger step')+(g<0.015?', touching':', short gap'); K[kind]=(K[kind]??0)+1; P+=n[b].confidence<0.5?1:0; if(n[b].confidence<0.5)F++;}}
console.log(`${R.length} takes, ${new Set(R.map(t=>t.subj)).size} whistlers, ${T} notes, ${N} extra`); for(const [k,v] of Object.entries(K).sort((a,b)=>b[1]-a[1])) console.log(k.padEnd(48),v,(100*v/N).toFixed(0)+'%'); console.log('extras the engine itself already marks as unsure (confidence < 0.5):',(100*P/N).toFixed(0)+'%');
