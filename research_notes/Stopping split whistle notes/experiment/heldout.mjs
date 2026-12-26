import fs from 'node:fs'; import * as L from './lib.mjs'; import * as E from './engine.mjs'; import {join,DEF,spans} from './post.mjs'; import {joinML} from './ml.mjs';
const R=L.real().filter(t=>t.set==='test'),Y=L.synth(),S=Y.filter(t=>t.g==='hf'),C=Y.filter(t=>t.g==='cl'); for(const t of [...R,...S,...C]) t.n=E.segmentNotes(t,{}).notes;
const lr=JSON.parse(fs.readFileSync('lr.json')),mlp=JSON.parse(fs.readFileSync('mlp.json'));
const med=a=>{a=[...a].sort((x,y)=>x-y);return a[a.length>>1]};
const V={'v3 (today)':t=>t.n,'knobs only':t=>t.k??=E.segmentNotes(t,{params:{transitionMs:150,noteCost:20,pitchToleranceCents:40}}).notes,'rule':t=>join(t,t.n,{...DEF,vMin:12,dMin:.9}),'lr .3':t=>joinML(t,t.n,lr,.3,DEF,spans),'mlp .4':t=>joinML(t,t.n,mlp,.4,DEF,spans)};
const subs=[...new Set(R.map(t=>t.subj))]; console.log('held-out whistlers',subs.length,'takes',R.length);
for(const [k,run] of Object.entries(V)){const r=L.scoreReal(R,run); const ed=subs.map(s=>{const q=L.scoreReal(R.filter(t=>t.subj===s),run);return 100*(q.extra+q.miss+q.bad)/q.truth;});
 console.log(k.padEnd(12),L.fr(r),'| edits/100 notes',(100*(r.extra+r.miss+r.bad)/r.truth).toFixed(1),'median whistler',med(ed).toFixed(1),'range',Math.min(...ed).toFixed(0)+'-'+Math.max(...ed).toFixed(0),'| synth fresh',L.fs_(L.scoreSyn(S,run)),'| clean',L.fs_(L.scoreSyn(C,run)));}
