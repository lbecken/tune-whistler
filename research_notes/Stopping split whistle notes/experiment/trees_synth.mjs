// node trees_synth.mjs <outdir> <shard of 4> : synthetic training takes (hard whistles 1-24 and 101-172, hard hums 1-24 and 101-124, clean 201-248)
import fs from 'node:fs'; import * as E from './engine.mjs'; const [out,sh]=process.argv.slice(2); const J=[]; const add=(g,a,b)=>{for(let i=a;i<=b;i++) J.push([g,i]);};
add('whistle',1,24); add('whistle',101,172); add('hum',1,24); add('hum',101,124); add('clean',201,248);
for(const [g,seed] of J.filter((_,i)=>i%4===+sh)){ const it=g==='clean'?E.syntheticItem(seed):E.hardItem(g,seed); const t=E.analyzeWithEngine('v3',it.input.samples,it.input.sampleRate).frames; const A=a=>Array.from(a,v=>+v.toPrecision(6));
 fs.writeFileSync(`${out}/${g}_${seed}.json`,JSON.stringify({g,seed,truth:it.truth.notes.map(n=>n.midi),perf:it.input.oracleNotes.map(n=>[n.start,n.end,n.midi]),sampleRate:t.sampleRate,hop:t.hop,window:t.window,length:t.length,f0:A(t.f0),clarity:A(t.clarity),db:A(t.db),onset:A(t.onset)}));}
