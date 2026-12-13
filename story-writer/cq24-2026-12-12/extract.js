const fs=require('fs');const g=fs.readFileSync('/tmp/game.html','utf8');
function lit(name,from=0){const i=g.indexOf(name,from);if(i<0)throw name;let j=g.indexOf('=',i)+1;while(g[j]===' ')j++;const open=g[j],close=open==='['?']':'}';let d=0,q=null,k=j;for(;k<g.length;k++){const c=g[k];if(q){if(c==='\\'){k++;continue}if(c===q)q=null;continue}if(c==='"'||c==="'"||c==='`'){q=c;continue}if(c===open)d++;else if(c===close){d--;if(!d)break}}return {v:eval('('+g.slice(j,k+1)+')'),end:k}}
const ev=lit('const DLC_EVENTS=').v, ex=lit('DLC_EXTRA=').v;
const n1=lit('const DLC_NEWS=').v, n2=lit('const DLC_NEWS2=').v;
// extra news merged via Object.assign(DLC_NEWS,{...})
const ai=g.indexOf('Object.assign(DLC_NEWS,');let n3={};if(ai>=0){const sub=g.slice(ai+'Object.assign(DLC_NEWS,'.length);let d=0,q=null,k=0;for(;k<sub.length;k++){const c=sub[k];if(q){if(c==='\\'){k++;continue}if(c===q)q=null;continue}if(c==='"'||c==="'"){q=c;continue}if(c==='{')d++;else if(c==='}'){d--;if(!d)break}}n3=eval('('+sub.slice(0,k+1)+')')}
let rn={};try{rn=lit('RESCUE_NEWS=').v}catch(e){}
const out={};
for(const e of [...ev,...ex]){if(out[e.t])continue;out[e.t]={x:e.x,c:(e.c||[]).map((c,i)=>{const news=[];for(const src of [n1,n3,n2,rn]){const n=(src[e.t]||[])[i];if(n)news.push(n)}return {l:c.l,txt:c.txt||'',fail:(typeof c.f==="string"?c.f:"")||c.fail||"",news}})}}
fs.writeFileSync('/home/claude/cq24/firstv.json',JSON.stringify(out));
console.log(Object.keys(out).length, 'events; extra-news', Object.keys(n3).length,'rescue',Object.keys(rn).length);
console.log(JSON.stringify(out['The Bill'],null,1).slice(0,1500));
console.log(Object.keys(ev[0].c[2]));
