import fs from 'node:fs'; import * as L from './lib.mjs'; import * as E from './engine.mjs'; import {DEF,spans} from './post.mjs'; import {joinML} from './ml.mjs';
const PC={C:0,D:2,E:4,F:5,G:7,A:9,B:11}; const tgt=k=>k.split('_').slice(2).map(x=>{const m=x.match(/^([A-G])(\d)(sharp)?$/);return m?12*(+m[2]+1)+PC[m[1]]+(m[3]?1:0):NaN;});
const R=L.real().filter(t=>t.set==='test'); const lr=JSON.parse(fs.readFileSync('lr.json')); for(const t of R){t.n=E.segmentNotes(t,{}).notes;t.tg=tgt(t.key);}
const bad=R.filter(t=>t.tg.length!==5||t.tg.some(Number.isNaN)).length; const Q=R.filter(t=>t.tg.length===5&&!t.tg.some(Number.isNaN)); console.log('usable',Q.length,'skipped',bad);
const bestRound=q=>{let b=null;for(let o=-.5;o<.5;o+=.05){const r=q.map(x=>Math.round(x-o));const c=q.reduce((s,x,i)=>s+(x-o-r[i])**2,0);if(!b||c<b.c)b={c,r};}return b.r;};
const sc=(nm,f)=>{let e=0,n=0,wp=0;for(const t of Q){const m=E.noteMetrics(t.tg,f(t));e+=m.distance;wp+=m.wrongPitch;n+=5;}console.log(nm.padEnd(44),'errors vs intended tune /100 notes',(100*e/n).toFixed(1),' of which wrong pitch',(100*wp/n).toFixed(1));};
sc('v3 today',t=>t.n.map(x=>x.midi)); sc('v3 + trained join',t=>joinML(t,t.n,lr,.3,DEF,spans).map(x=>x.midi)); sc('perfect detector (human-measured, rounded)',t=>bestRound(t.q));
const iv=[];for(const t of Q)for(let i=1;i<5;i++)iv.push(Math.abs((t.q[i]-t.q[i-1])-(t.tg[i]-t.tg[i-1])));iv.sort((a,b)=>a-b);console.log('whistled interval error: median',(100*iv[iv.length>>1]).toFixed(0),'cents; share >50 cents',(100*iv.filter(x=>x>.5).length/iv.length).toFixed(0)+'%');
