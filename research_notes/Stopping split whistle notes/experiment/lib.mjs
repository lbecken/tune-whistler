import fs from 'node:fs'; import path from 'node:path'; import * as E from './engine.mjs';
const Z=process.env.WHISTLE_DATA;
const load=f=>{const t=JSON.parse(fs.readFileSync(f)); for(const k of ['f0','clarity','db','onset']) t[k]=Float32Array.from(t[k]); return t;};
const truth={}; for(const f of fs.readdirSync(Z+'/w').filter(f=>/whistle_recordings__praat_output\.csv$/.test(f))) for(const l of fs.readFileSync(path.join(Z,'w',f),'latin1').split(/[\r\n]+/)){const c=l.trim().split(','); if(c.length>=6) truth[c[0].replace('.wav','')]=c.slice(1,6).map(x=>/^[\d.]+$/.test(x)?+x:NaN);}
const EX=new Set(['s02','s24','s36','s27','s20']);
export function real(){const o=[]; for(const f of fs.readdirSync(Z+'/fr').sort()){const k=f.replace('.json',''); const q=truth[k]; const t=load(path.join(Z,'fr',f)); const s=t.f.split('__')[1].slice(-3); if(EX.has(s)||!q||q.some(x=>!(x>300))) continue; t.subj=s; t.key=k; t.q=q.map(x=>69+12*Math.log2(x/440)); t.set=(+s.slice(1))%2?'dev':'test';
  // whistling already under way at the cut: not a complete response
  let loud=-200; for(let i=0;i<8;i++) loud=Math.max(loud,t.db[i]); if(loud>-45) {t.set='cut';continue;} o.push(t);} return o;}
export const synth=(dir='/sy')=>fs.readdirSync(Z+dir).map(f=>load(path.join(Z+dir,f)));
export function align(q,n){const T=q.length,D=n.length,gap=1.5; const dp=[...Array(T+1)].map(()=>Array(D+1).fill(1e9)),bt=[...Array(T+1)].map(()=>Array(D+1)); dp[0][0]=0;
 for(let i=0;i<=T;i++)for(let j=0;j<=D;j++){const d=dp[i][j]; if(i<T&&j<D){const v=d+Math.min(3,Math.abs(q[i]-n[j].pitch))-0.3*Math.min(1,(n[j].end-n[j].start)/0.4); if(v<dp[i+1][j+1]){dp[i+1][j+1]=v;bt[i+1][j+1]=[i,j,'m'];}} if(j<D&&d+gap<dp[i][j+1]){dp[i][j+1]=d+gap;bt[i][j+1]=[i,j,'x'];} if(i<T&&d+gap<dp[i+1][j]){dp[i+1][j]=d+gap;bt[i+1][j]=[i,j,'d'];}}
 let i=T,j=D;const ops=[];while(i||j){const [a,b,o]=bt[i][j];ops.push([o,a,b]);i=a;j=b;}return ops.reverse();}
export function scoreReal(takes,run){const r={takes:0,truth:0,extra:0,miss:0,bad:0,exact:0,semi:0}; for(const t of takes){const n=run(t); const o=align(t.q,n); const x=o.filter(e=>e[0]==='x').length,d=o.filter(e=>e[0]==='d').length; const m=o.filter(e=>e[0]==='m'); const bad=m.filter(e=>Math.abs(t.q[e[1]]-n[e[2]].pitch)>0.6).length; r.takes++;r.truth+=t.q.length;r.extra+=x;r.miss+=d;r.bad+=bad;if(!x&&!d)r.exact++;} return r;}
export function scoreSyn(takes,run){const r={truth:0,over:0,under:0,pitch:0}; for(const t of takes){const m=E.noteMetrics(t.truth,run(t).map(n=>n.midi)); r.truth+=t.truth.length;r.over+=m.split+m.extra;r.under+=m.merged+m.missed;r.pitch+=m.wrongPitch??m.wrong??0;} return r;}
const pc=(a,b)=>(100*a/b).toFixed(1).padStart(5);
export const fr=r=>`extra ${pc(r.extra,r.truth)} miss ${pc(r.miss,r.truth)} pitch ${pc(r.bad,r.truth)} | takes right count ${pc(r.exact,r.takes)}% (n=${r.takes})`;
export const fs_=r=>`over ${pc(r.over,r.truth)} under ${pc(r.under,r.truth)} pitch ${pc(r.pitch,r.truth)}`;
