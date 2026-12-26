import fs from 'node:fs'; import * as E from './engine.mjs';
const [out,sh]=process.argv.slice(2); const J=[];
for(let i=0;i<24;i++){J.push(['hd',1+i],['hf',5001+i],['cl',1+i])}
for(const [g,seed] of J.filter((_,i)=>i%4===+sh)){
  const it=g==='cl'?E.syntheticItem(seed):E.hardItem('whistle',seed);
  const r=E.analyzeWithEngine('v3',it.input.samples,it.input.sampleRate); const t=r.frames; const A=a=>Array.from(a,v=>+v.toPrecision(6));
  fs.writeFileSync(`${out}/${g}_${seed}.json`,JSON.stringify({g,seed,truth:it.truth.notes.map(n=>n.midi),perf:it.input.oracleNotes.map(n=>[n.start,n.end,n.midi]),sampleRate:t.sampleRate,hop:t.hop,window:t.window,length:t.length,f0:A(t.f0),clarity:A(t.clarity),db:A(t.db),onset:A(t.onset)}));
}
