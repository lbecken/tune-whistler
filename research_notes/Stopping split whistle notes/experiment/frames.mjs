// node frames.mjs <dir> <outdir> <shard> <n> : cache frames as JSON per take
import fs from 'node:fs'; import path from 'node:path'; import * as E from './engine.mjs';
const [dir,out,sh,shs]=process.argv.slice(2);
for(const f of fs.readdirSync(dir).filter(f=>f.endsWith('.wav')).sort().filter((_,i)=>i%+shs===+sh)){
  const o=path.join(out,f.split('__').pop().replace('.wav','.json')); if(fs.existsSync(o)) continue;
  try{ const b=fs.readFileSync(path.join(dir,f)); const W=E.decodeWav(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength)); const x=W.samples.slice(Math.round(4.5*W.sampleRate));
  const r=E.analyzeWithEngine('v3',x,W.sampleRate); const t=r.frames; const A=a=>a?Array.from(a,v=>+v.toPrecision(6)):undefined;
  fs.writeFileSync(o,JSON.stringify({f,src:r.source,sampleRate:t.sampleRate,hop:t.hop,window:t.window,length:t.length,f0:A(t.f0),clarity:A(t.clarity),db:A(t.db),onset:A(t.onset)})); }catch(e){console.error(f,String(e))}
}
