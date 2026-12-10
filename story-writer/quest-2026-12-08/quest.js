
// ================= QUEST MODE (12-08) =================
// ADHD-friendly design: instant rewards (delay aversion), tiny steps, novelty (random card drops, bosses),
// visible progress, a companion pet, Pomodoro sessions with a visible timer, and NO streak that can break.
const QDAY=(t)=>{const d=t?new Date(t):new Date();return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
function Qd(){return {v:2,xp:0,mw:{},ok:{},days:{},cards:[],pet:null,run:null,claimed:{},sound:false,sessions:0,order:null,conf:{},later:[],sess:null,kills:0}}
function Q(){const n=W.notes||(W.notes={});if(!n.quest||typeof n.quest!=='object')n.quest=Qd();const q=n.quest,d=Qd();for(const k in d)if(q[k]===undefined)q[k]=d[k];return q}
function Qt(){const q=Q(),k=QDAY();const d=q.days[k]||(q.days[k]={});const z={w:0,f:0,j:0,s:0,tabs:[],hits:0,cut:0,dlg:0,short:0,kills:0,pomo:0};for(const x in z)if(d[x]===undefined)d[x]=z[x];return d}
let qSaveT=0;function qSave(now){clearTimeout(qSaveT);if(now)touch('notes');else qSaveT=setTimeout(()=>touch('notes'),2500)}
function lvlOf(xp){let l=1,need=100,acc=0;while(xp>=acc+need){acc+=need;l++;need+=50}return {l,into:xp-acc,need}}
const PET_STAGE=l=>l<2?0:l<5?1:l<10?2:3,STAGE_N=['Egg','Hatchling','Fledgling','Grown'];
// ---------- chapters and their lines ----------
const QSKIP=new Set(['who','k','id','side','tone','sc','name','emp','resc','need','kind','term','aliases','gone','fate','look','voice','role','notes','min','fall','ev']);
function qLeaves(o,p,out){if(typeof o==='string'){const k=p[p.length-1];if(!QSKIP.has(k)&&!p.includes('ev')&&!p.includes('need')&&o.trim().split(/\s+/).length>=2&&!/^\(fixed/.test(o))out.push(p.slice());return}
 if(Array.isArray(o))o.forEach((v,i)=>{p.push(i);qLeaves(v,p,out);p.pop()});else if(o&&typeof o==='object')for(const k in o){p.push(k);qLeaves(o[k],p,out);p.pop()}}
let QCH=null;
function qChapters(){if(QCH)return QCH;const L=[];
 W.turns.forEach((t,i)=>{const u='turn-'+pad(i+1),f=[];qLeaves(U(u,O),[],f);L.push({u,n:'T'+(i+1),t:t.t||('Turn '+(i+1)),f})});
 [['halvane','Halvane flashbacks','HAL'],['ysk','The Ysk interlude','YSK'],['special','Disaster & rescue','SP'],['endings','The endings','END']].forEach(([u,t,n])=>{const f=[];qLeaves(U(u,O),[],f);if(f.length)L.push({u,n,t,f})});
 L.forEach((c,i)=>{c.ix=i;c.boss=qBossFor(c,i,L.length);qGroupVariants(c)});return QCH=L}
// ---------- variants (12-08): near-identical lines in one chapter, e.g. the T1 opening's 3 main-game versions ----------
const qTok=t=>(t||'').toLowerCase().replace(/<[^>]+>/g,'').match(/[a-z']+/g)||[];
function qSim(a,b){const A=qTok(a),B=qTok(b);if(A.length<8||B.length<8)return 0;let i=0;while(i<A.length&&i<B.length&&A[i]===B[i])i++;let j=0;while(j<A.length-i&&j<B.length-i&&A[A.length-1-j]===B[B.length-1-j])j++;return (i+j)/Math.max(A.length,B.length)}
function qGroupVariants(c){const T=c.f.map(p=>getP(U(c.u,O),p)||''),used=new Set(),G=[];
 c.f.forEach((p,i)=>{if(used.has(i))return;const g=[i];c.f.forEach((pp,j)=>{if(j>i&&!used.has(j)&&qSim(T[i],T[j])>=.6)g.push(j)});if(g.length>1){g.forEach(x=>used.add(x));G.push(g)}});
 c.vg={};if(!G.length)return;const order=[];const inG=new Map();G.forEach(g=>g.forEach(x=>inG.set(x,g)));
 c.f.forEach((p,i)=>{const g=inG.get(i);if(g){if(g[0]===i)g.forEach(x=>order.push(x))}else order.push(i)});
 c.f=order.map(i=>c.f[i]);G.forEach(g=>{const head=qKey(c.u,c.f[order.indexOf(g[0])]);g.forEach(x=>{c.vg[qKey(c.u,c.f[order.indexOf(x)])]=head})})}
const QVARN={fleet:'main game: the Thal fleet came',few:'main game: only a few Thal ships came',mor:'main game: only Mor\'s command ship came'};
const QFIRST={'turn-01|["x",0,"t"]':'A week after the last rift closes, Ambassador Rell Tamar lays a four-thousand-line Thal invoice on your floor: emergency border protection, for the forty warships that held your border against the Unmade. Broodmother Ysk holds back a rising anger as she recalls the tens of thousands of Vorrani soldiers who died holding the Reach to protect the Thal homeworld during the Great Galactic War. Did we ask for compensation at Kessar? Ysk questions Tamar. Tamar meekly responds, "You did not," her eyes drifting towards the ground as the proceedings carry on.'};
function qMid(a,b){let i=0;while(i<a.length&&i<b.length&&a[i]===b[i])i++;while(i>0&&/\S/.test(a[i-1]))i--;let j=0;while(j<a.length-i&&j<b.length-i&&a[a.length-1-j]===b[b.length-1-j])j++;while(j>0&&/\S/.test(a[a.length-j]))j--;return [a.slice(i,a.length-j),b.slice(i,b.length-j)]}
function qVarNote(c,p,onUse){const k=qKey(c.u,p),hk=c.vg&&c.vg[k];if(!hk||hk===k)return null;const hp=JSON.parse(hk.split('|')[1]);
 const hO=getP(U(c.u,O),hp)||'',hW=getP(U(c.u),hp)||'',first=hW!==hO?hW:(QFIRST[hk]||'');const myO=getP(U(c.u,O),p)||'';
 const [ma,mb]=qMid(hO,myO);const box=h('div',{className:'qvar'},h('b',{},'Variant of '+qLabel(c.u,hp)),h('small',{},'Only this part differs: “'+mb.trim()+'” (instead of “'+ma.trim()+'”)'));
 if(!first){box.append(h('p',{className:'note'},'Write the first version (line '+(c.f.findIndex(x=>qKey(c.u,x)===hk)+1)+') and your answer will show here, ready to reuse.'));return box}
 const sw=ma&&first.includes(ma.trim())?first.replace(ma.trim(),mb.trim()):null;
 box.append(h('small',{},'Your first answer'+(sw?', with this version\'s detail swapped in:':' (its clause changed, so add this version\'s detail yourself):')),h('div',{className:'qorig'},sw||first));
 box.append(h('button',{className:'mini',on:{click:()=>{const cur=getP(U(c.u),p)||'';if(cur!==myO&&!confirm('This variant already has your own edits. Replace them with this?'))return;setP(U(c.u),p,sw||first);touch(c.u);onUse&&onUse()}}},'Use this'));return box}
const qKey=(u,p)=>u+'|'+JSON.stringify(p);
const qDone=(u,p)=>!!Q().ok[qKey(u,p)];
function chProg(c){const d=c.f.filter(p=>qDone(c.u,p)).length;return {d,n:c.f.length,pct:c.f.length?d/c.f.length:0,conf:!!Q().conf[c.u]}}
// queue: chapters in story order; "Rewrite later" moves one to the bottom. Single lines can be pushed to the end of their chapter.
function qOrder(){const q=Q(),C=qChapters(),us=C.map(c=>c.u);if(!Array.isArray(q.order)||q.order.length!==us.length||us.some(u=>!q.order.includes(u)))q.order=us.slice();return q.order}
const qCh=u=>qChapters().find(c=>c.u===u);
function qLineOrder(c){const q=Q(),lat=c.f.filter(p=>q.later.includes(qKey(c.u,p)));return [...c.f.filter(p=>!lat.includes(p)),...lat]}
function qNext(){for(const u of qOrder()){const c=qCh(u);if(Q().conf[u])continue;const p=qLineOrder(c).find(p=>!qDone(u,p));return p?{c,i:c.f.indexOf(p)}:{c,prev:true}}return null}
const QW={x:'Opening',choices:'Choice',l:'button',txt:'what happens',fail:'if it fails',aftermath:'aftermath',chronicle:'chronicle line',news:'headline',s:'',f:'(fail)',t:'line',text:'text',title:'title',lines:'',flash:'Scene',lead:'lead-in',gen:'generic line',chron:'chronicle',banner:'banner',win:'win',loss:'loss'};
function qLabel(u,p){if(p.length===1&&p[0]==='t')return 'Turn title';if(p[0]==='xBy')return 'Opening · '+(QVARN[p[1]]||p[1]);const parts=[];let o=U(u,O);for(let i=0;i<p.length;i++){const k=p[i];
  if(typeof k==='number'){const prev=p[i-1];if(prev==='choices'||prev==='flash'||prev==='x')parts[parts.length-1]=(parts[parts.length-1]||'')+' '+(k+1);else if(o&&o[k]&&o[k].who)parts.push(o[k].who+' says');else parts.push('#'+(k+1))}
  else{const w=QW[k];if(w===undefined)parts.push(k);else if(w)parts.push(w)}o=o==null?o:o[k]}
 return parts.filter(Boolean).join(' · ').replace(/^Opening \d+ · line$/,'Opening').replace(/ · line$/,'')}
function qWho(u,p){let o=U(u,O);for(let i=0;i<p.length-1;i++)o=o&&o[p[i]];return o&&o.who||''}
// ---------- writing notes (direct, short, live) ----------
const QWEAK=['very','really','just','suddenly','somehow','actually','basically','quite','rather','literally','began to','started to','seemed to','in order to','a bit','kind of','sort of'];
const QCLICHE=['heart pounding','blood ran cold','time stood still','deafening silence','in the nick of time','calm before the storm','at the end of the day','little did','all hell','sent shivers','piercing gaze','let out a breath'];
const QOKLY=new Set(['only','early','daily','family','holy','rely','ally','reply','supply','apply','fly','july','italy','belly','jelly','bully','silly','lonely','elderly','friendly','likely','unlikely','costly','deadly','ugly','lovely','lively','weekly','nightly','orderly','assembly','anomaly','monopoly','melancholy','folly','rally','tally','sally','jolly','fully','imply','comply','reply','multiply','firefly','butterfly','dragonfly','oily','hilly','chilly','burly','curly','surly','gnarly','wily','homily','lily','emily','kelly','kimberly','courtly','stately','cowardly','manly','womanly','godly','ghostly','beastly','worldly','unruly','holly','molly','dolly','golly','scaly','prickly','wrinkly','sickly','sly','ply','shy','rely']);
function qCastNames(){const s=new Set();people().forEach(p=>namesOf(p).forEach(n=>n.split(/\s+/).forEach(w=>s.add(w))));((W.cast&&W.cast.world)||[]).forEach(w=>(w.term||'').split(/\s+/).forEach(x=>s.add(x)));return s}
function qRole(p){const k=p[p.length-1],par=p[p.length-2];if(k==='l')return 'button';if(par==='news')return 'headline';if(par==='chronicle'||p.includes('chron'))return 'chronicle';if(k==='title'||(p.length===1&&k==='t'))return 'title';return 'prose'}
function qNotes(u,p,text,orig){const N=[],t=(text||'').trim(),role=qRole(p),w=wc(t),ow=wc(orig),who=qWho(u,p);
 const rule={button:'Button: verb first, 6 words max, no full stop.',headline:'Headline: present tense, 12 words max, no full stop.',chronicle:'Chronicle: one past-tense sentence, history-book voice.',title:'Title: short and concrete, 2 to 5 words.',prose:''}[role];
 if(!t){N.push(['bad','Empty. Write something, or tap Reset to bring the original back.']);return N}
 if(role==='button'){if(w>6)N.push(['bad',`Button is ${w} words. Cut to 6 or fewer.`]);if(/[.]$/.test(t))N.push(['fix','Drop the full stop on a button.'])}
 if(role==='headline'){if(w>12)N.push(['bad',`Headline is ${w} words. Aim for 12.`]);if(/[.]$/.test(t))N.push(['fix','Headlines don\'t end with a full stop.'])}
 if(role==='chronicle'){const sn=t.split(/[.!?]+\s/).length;if(sn>1)N.push(['fix',`${sn} sentences. The chronicle reads best as one.`])}
 const sents=t.replace(/<[^>]+>/g,'').split(/(?<=[.!?])\s+/);const long=sents.map(wc).reduce((a,b)=>Math.max(a,b),0);if(long>28)N.push(['fix',`One sentence is ${long} words. Split it.`]);
 if(role==='prose'&&w>70)N.push(['fix',`${w} words is a lot for a phone screen. Aim under 60.`]);
 if(ow&&w>ow*1.5&&w-ow>12)N.push(['info',`${w-ow} words longer than the original. Does every new word earn its place?`]);
 const low=' '+t.toLowerCase().replace(/[^a-z' ]/g,' ')+' ';
 const pas=t.match(/\b(was|were|been|being|is|are)\s+(\w+ed|\w+en)\b(?!\s+by\s+no)/i);if(pas&&!/^(born|open|golden|wooden|broken)$/i.test(pas[2]))N.push(['fix',`Passive: "${pas[0]}". Who did it? Name them and make it active.`]);
 const ly=[...t.matchAll(/\b([A-Za-z]{4,}ly)\b/g)].map(m=>m[1]).filter(x=>!QOKLY.has(x.toLowerCase()));if(ly.length)N.push(['fix',`Adverb${ly.length>1?'s':''}: ${ly.slice(0,3).map(x=>'"'+x+'"').join(', ')}. A stronger verb usually does the job.`]);
 const wk=QWEAK.filter(x=>low.includes(' '+x+' '));if(wk.length)N.push(['fix',`Filler: ${wk.slice(0,3).map(x=>'"'+x+'"').join(', ')}. Try cutting ${wk.length>1?'them':'it'}.`]);
 const cl=QCLICHE.find(x=>low.includes(x));if(cl)N.push(['fix',`Cliché: "${cl}". Swap in something only this story could say.`]);
 if(/^(there (is|are|was|were)|it (is|was))\b/i.test(t))N.push(['fix','Starts with "There is / It was". Lead with the thing that acts.']);
 const cnt={};low.split(/\s+/).filter(x=>x.length>4).forEach(x=>cnt[x]=(cnt[x]||0)+1);const rep=Object.keys(cnt).filter(x=>cnt[x]>=3);if(rep.length)N.push(['fix',`"${rep[0]}" appears ${cnt[rep[0]]} times. Vary or cut.`]);
 if((t.match(/!/g)||[]).length>1)N.push(['fix','More than one "!". Let the words carry the punch.']);
 const known=qCastNames(),caps=role==='title'?[]:[...t.matchAll(/(?<=[a-z,;] )([A-Z][a-z]{2,})\b/g)].map(m=>m[1]).filter(x=>!known.has(x)&&!['The','You','Your','Thal','Vorrani','Sovereign','Unmade','Reach','Fleet','Council','Admiralty','Hegemon','Broodmother','Grand','Admiral','Marshal','Ambassador','Spymaster','Speaker','Doctor','Captain','Commander'].includes(x));
 if(caps.length)N.push(['info',`New name? "${caps[0]}" isn't in Cast & world. Check the spelling.`]);
 if(who){const P=people().find(x=>namesOf(x).some(n=>n===who||n.split(' ').pop()===who));if(P&&(P.voice||P.notes))N.push(['voice',`${who}'s voice: ${(P.voice||P.notes).replace(/\s+/g,' ').slice(0,110)}${(P.voice||P.notes).length>110?'…':''}`]);else if(who)N.push(['voice',`Make it sound like ${who}, not the narrator.`])}
 const out=N.slice(0,3);if(!out.some(x=>x[0]==='bad'||x[0]==='fix'))out.unshift(['ok','Clean. Read it aloud once. If it sounds like the game, lock it in.']);if(rule)out.push(['rule',rule]);return out}
// ---------- bosses (procedural pixel monsters; mega bosses every 5th chapter; final boss on the endings) ----------
const QBOSS=['Blank Page Wraith','Adverb Swarm','Passive Golem','Cliché Hydra','Filler Slime','Info-Dump Leviathan','Purple Prose Peacock','Run-on Serpent','Typo Gremlin','Exposition Ogre','Echo Wisp','Tense Shifter','Said-Bookism Bat','Comma Splice Spider','Vague Fog','Overwriter Owl'];
const QMEGA=['Grand Admiral Mor (draft form)','The Unmade Maw','Hegemon Marrane','The Ledger of Names','The Reflection'];
function qBossFor(c,i,n){const fin=c.u==='endings',mega=!fin&&(i+1)%5===0;let s=0;for(const ch of c.u)s=(s*33+ch.charCodeAt(0))>>>0;
 return {nm:fin?'The Final Draft':mega?QMEGA[((i+1)/5-1)%QMEGA.length]:QBOSS[(i*7+3)%QBOSS.length],mega,fin,seed:s||7,hue:(s%360)}}
const QTAUNT={'Blank Page Wraith':'It feeds on empty boxes. Write anything.','Adverb Swarm':'Every -ly word heals it. Use strong verbs.','Passive Golem':'"Mistakes were made." Make someone do something.','Cliché Hydra':'Cut one stock phrase and two grow back. Be specific.','Filler Slime':'Just, really, very: it eats them all. Starve it.','Info-Dump Leviathan':'It hides in long paragraphs. Split and trim.','Purple Prose Peacock':'Fancy words make it stronger. Go plain.','Run-on Serpent':'It coils through 30-word sentences. Cut it in half.','Typo Gremlin':'Run Spelling before you lock in.','Exposition Ogre':'Show the bill on the floor, not the backstory.','Echo Wisp':'It repeats words. Vary them.','Tense Shifter':'Keep one tense per line.','Said-Bookism Bat':'"He exclaimed angrily." Let the line carry it.','Comma Splice Spider':'Two sentences, one comma? Use a full stop.','Vague Fog':'"Something" and "things" thicken it. Name them.','Overwriter Owl':'Say it once. Trust the reader.','Grand Admiral Mor (draft form)':'"You write like a Vorrani fights: loudly." Prove him wrong.','The Unmade Maw':'It devours unfinished lines. Finish them.','Hegemon Marrane':'The Hegemon only respects clean, cold prose.','The Ledger of Names':'Every name must be spelled right. Check them.','The Reflection':'It shows your own habits back at you.','The Final Draft':'Everything you learned. One last fight.'};
function qBossSprite(b){const N=b.fin?16:b.mega?14:11,half=Math.ceil(N/2);let s=b.seed;const r=()=>(s=(s*1103515245+12345)>>>0)/4294967296,g=[];
 for(let y=0;y<N;y++){g.push([]);for(let x=0;x<half;x++){const cy=Math.abs(y-N*.45)/(N*.5),cx=(half-x)/half;const p=.75-cy*.55-cx*.35+(y>N*.7?.15:0);g[y][x]=r()<p?(r()<.18?2:1):0}}
 const ey=Math.floor(N*.38),ex=Math.max(1,half-2-(b.mega?1:0));g[ey][ex]=3;g[ey][ex-1]=1;g[ey+1]&&(g[ey+1][ex]=1);
 for(let y=0;y<N;y++)for(let x=half;x<N;x++)g[y][x]=g[y][N-1-x];
 const O2=g.map(r=>r.slice());for(let y=0;y<N;y++)for(let x=0;x<N;x++)if(!g[y][x]&&[[1,0],[-1,0],[0,1],[0,-1]].some(([a,b2])=>g[y+b2]&&g[y+b2][x+a]>0))O2[y][x]=4;return O2}
// ---------- collectible cards ----------
function qPool(){const P=people().map(p=>({id:'p:'+p.name,nm:p.name,sub:p.role||'',side:p.side||'other',r:1}));
 const Wd=((W.cast&&W.cast.world)||[]).map(w=>({id:'w:'+w.term,nm:w.term,sub:w.kind||'',side:'neutral',r:0}));
 const B=qChapters().map(c=>({id:'m:'+c.u,nm:c.boss.nm,sub:'Boss trophy · '+c.n+' '+c.t,side:'gold',r:c.boss.fin?3:c.boss.mega?3:2,only:1,boss:c.boss}));
 const G=[5,10,15,20].map(l=>({id:'g:'+l,nm:['Bronze Quill','Silver Quill','Gold Quill','Starfire Quill'][l/5-1],sub:'Reach level '+l,side:'gold',r:3,only:1}));
 const S=[['s:1','First Pomodoro','Finish one 25-minute block'],['s:3h','Marathon Scribe','Finish a 3-hour session'],['s:6h','Ultramarathon','Finish a 6-hour session']].map(([id,nm,sub])=>({id,nm,sub,side:'gold',r:id==='s:6h'?3:2,only:1}));
 return [...P,...Wd,...B,...G,...S]}
const RAR=['Common','Rare','Epic','Legendary'],RARC=['#9aa6c8','#62b6ff','#c77dff','#ffd166'];
function qGive(id){const q=Q();if(q.cards.includes(id))return null;const c=qPool().find(x=>x.id===id);if(!c)return null;q.cards.push(id);qSave();return c}
function qDrop(){const q=Q(),left=qPool().filter(c=>!c.only&&!q.cards.includes(c.id));if(!left.length)return null;return qGive(left[Math.floor(Math.random()*left.length)].id)}
// ---------- feedback: XP pops, sound, level ups ----------
let qAC=null;function qBeep(f=660,d=.08,t='square'){if(!Q().sound)return;try{qAC=qAC||new (window.AudioContext||window.webkitAudioContext)();const o=qAC.createOscillator(),g=qAC.createGain();o.type=t;o.frequency.value=f;g.gain.value=.05;o.connect(g);g.connect(qAC.destination);o.start();g.gain.exponentialRampToValueAtTime(.0001,qAC.currentTime+d);o.stop(qAC.currentTime+d)}catch(e){}}
let qPopN=0,qPopT=0;
function qPop(n,why){let el=document.getElementById('qpop');if(!el){el=h('div',{id:'qpop'});document.body.append(el)}qPopN+=n;el.innerHTML='';el.append(h('b',{},qPopN?'+'+qPopN+' XP':'✓'));if(why)el.append(h('small',{},why));el.className='show';void el.offsetWidth;el.className='show bump';clearTimeout(qPopT);qPopT=setTimeout(()=>{el.className='';qPopN=0},1600);qPetHop()}
function qXP(n,why,quiet){if(n<=0)return;const q=Q(),before=lvlOf(q.xp).l;q.xp+=n;const after=lvlOf(q.xp).l;qSave();if(!quiet){qPop(n,why);qBeep(520+Math.min(n,40)*12,.06)}
 if(after>before){const extra=[];if(after%5===0){const g=qGive('g:'+after);if(g)extra.push(g)}const d=qDrop();if(d)extra.push(d);
  setTimeout(()=>qCelebrate('LEVEL '+after+'!',PET_STAGE(after)>PET_STAGE(before)?((Q().pet&&Q().pet.name)||'Your buddy')+' grew into a '+STAGE_N[PET_STAGE(after)]+'!':'Your buddy is proud of you.',extra),350)}
 qHud()}
document.addEventListener('focusin',e=>{const t=e.target;if(t&&t.tagName==='TEXTAREA'&&t.dataset.k){const q=Q();if(q.mw[t.dataset.k]==null)q.mw[t.dataset.k]=wc(t.value)}});
document.addEventListener('input',e=>{const t=e.target;if(!t||t.tagName!=='TEXTAREA'||!t.dataset.k)return;const q=Q(),k=t.dataset.k;if(q.mw[k]==null)q.mw[k]=Math.max(0,wc(t.value)-1);const n=wc(t.value);
 if(n>q.mw[k]){const g=Math.min(n-q.mw[k],40);q.mw[k]=n;const d=Qt();d.w+=g;qXP(g,d.w>=50&&d.w-g<50?'50 words today!':'');qDailyCheck()}});
// ---------- daily challenges (3 a day, seeded by date; claim them for XP; all 3 opens a chest) ----------
const DQ=[
 {id:'w50',t:'Warm-up: write 50 new words',g:d=>[d.w,50]},{id:'w200',t:'Word storm: write 200 new words',g:d=>[d.w,200]},
 {id:'f3',t:'Lock in 3 lines',g:d=>[d.f,3]},{id:'f10',t:'Line marathon: lock in 10 lines',g:d=>[d.f,10]},
 {id:'h5',t:'Boss hunter: land 5 hits on bosses',g:d=>[d.hits,5]},{id:'k1',t:'Slayer: defeat a boss',g:d=>[d.kills,1]},
 {id:'cut',t:'Sharp knife: cut 20 words from the originals',g:d=>[d.cut,20]},{id:'sh',t:'Haiku hour: make 2 lines shorter than before',g:d=>[d.short,2]},
 {id:'dl',t:'Voice day: rewrite 2 spoken lines',g:d=>[d.dlg,2]},{id:'po',t:'Finish one Pomodoro block',g:d=>[d.pomo,1]},
 {id:'j4',t:'Judge 4 lines: keep or rewrite',g:d=>[d.j,4]},{id:'rd',t:'Peek at the Read-through',g:d=>[d.tabs.includes('read')?1:0,1]}];
function qDaily(){const k=QDAY();let s=0;for(const c of k)s=(s*31+c.charCodeAt(0))>>>0;const r=()=>(s=(s*1103515245+12345)>>>0)/4294967296;
 const easy=['w50','f3','j4','rd'],pool=DQ.slice(),out=[];const e=easy[Math.floor(r()*easy.length)];out.push(DQ.find(x=>x.id===e));pool.splice(pool.findIndex(x=>x.id===e),1);
 while(out.length<3){const x=pool.splice(Math.floor(r()*pool.length),1)[0];if((x.id==='w200'&&out.some(o=>o.id==='w50'))||(x.id==='f10'&&out.some(o=>o.id==='f3')))continue;out.push(x)}return out}
const QEV=[
 {n:'Sunday: Read & Rest',d:'Keep gives +6 instead of +3. Re-read, judge, breathe.',keep:6},
 {n:'Monday: Headline Rush',d:'Headlines and buttons give double XP.',role:{headline:2,button:2}},
 {n:'Tuesday: Adverb Hunt',d:'Lock a line with zero -ly adverbs for +5 bonus.',noly:5},
 {n:'Wednesday: Voice Day',d:'Spoken lines give double XP.',dlg:2},
 {n:'Thursday: Short & Sharp',d:'Lines you make shorter than the original give double XP.',short:2},
 {n:'Friday: Lucky Loot',d:'Card drops are twice as likely.',luck:2},
 {n:'Saturday: Boss Rush',d:'Boss kills give double XP.',boss:2}];
const qEv=()=>QEV[new Date().getDay()];
const qOkD=(x,d)=>{const [a,b]=x.g(d);return a>=b};
function qDailyCheck(){const d=Qt(),cl=Q().claimed[QDAY()]||{};const ready=qDaily().filter(x=>qOkD(x,d)&&!cl[x.id]).length;const b=document.getElementById('qhudq');if(b)b.textContent=ready?'!':''}
function qClaim(x){const q=Q(),k=QDAY();q.claimed[k]=q.claimed[k]||{};if(q.claimed[k][x.id])return;q.claimed[k][x.id]=1;qXP(30,'Challenge done');qBeep(880,.12,'triangle');
 if(qDaily().every(y=>q.claimed[k][y.id])){const c=qDrop();qXP(50,'Daily chest',true);setTimeout(()=>qCelebrate('ALL 3 CHALLENGES!','The daily chest opens.',c?[c]:[]),300)}render()}
// ---------- the buddy (pixel pet) ----------
const SPR=[[
"................","......oooo......",".....obbbbo.....","....obblbbbo....","...obbbbbbabo...","...obabbbbbbo...","..obbbbbbaabbo..","..obbbbbbbbbbo..","..obbaabbbbbbo..","..obbbbbbbbabo..","..obbbbbbbbbbo..","...obbbbabbbo...","....obbbbbbo....",".....oooooo.....","................","................"],[
"................","................","................","......oooo......","....oobbbboo....","...obbbbbbbbo...","..obbebbbbebbo..","..obbebbbbebbo..","..obbbbllbbbbo..",".obbbbbbbbbbbbo.",".obbllbbbbllbbo.","..obbbbbbbbbbo..","...oobbbbbboo...","....oao..oao....","................","................"],[
"...a........a...","...oa......ao...","....oooooooo....","...obbbbbbbbo...","..obbbbbbbbbbo..","..obbebbbbebbo..","..obbebbbbebbo..","..obbbbllbbbbo..","..obbbbbbbbbbo..",".oobbllllllbboo.","oaobbllllllbboao",".o.obbbbbbbbo.o.","...obbbbbbbbo...","....oobbbboo..a.","....oao..oaoaao.","................"],[
"..a..........a..",".oa..........ao.",".oaooooooooooao.","..obbbbbbbbbbo..",".obbbbbbbbbbbbo.",".obbebbbbbbebbo.",".obbebbbbbbebbo.","aobbbbbllbbbbboa","aaobbbbbbbbbbbaa","aaobllllllllobaa",".aaobllllllbboa.",".a.obbbbbbbbo.a.","...obbbbbbbbo...","...oobbbbbboo.aa","...oao....oaoaao","................"]];
const PETK={drake:{n:'Vorrani drakeling',o:'#2a0a12',b:'#c8434b',l:'#ff8a7a',a:'#ffd166',e:'#fff3e0'},moth:{n:'Thal lumen-moth',o:'#0a1830',b:'#4f8fd6',l:'#9fd8ff',a:'#e8f4ff',e:'#fff'},kit:{n:'Void kit',o:'#1a0b2a',b:'#9a6ad8',l:'#d6b8ff',a:'#7df9ff',e:'#fff'}};
let qHopT=0;function qPetHop(){qHopT=performance.now()}
function qMood(){const d=Qt(),s=qSessNow();if(s&&s.ph[0]==='break')return ['break','Stretching with you. Breaks count too.'];if(s)return ['focused','Sitting with you while you write.'];if(d.w>=200||d.f>=10)return ['ecstatic','Doing a happy dance!'];if(d.w>=50||d.f>=3)return ['happy','Purring at your words.'];if(d.w>0||d.f>0||d.j>0)return ['content','Watching you write.'];return ['dozing','Dozing. One line wakes it up.']}
function qDrawSprite(c,S,pal,ox,oy,px,blink){for(let y=0;y<S.length;y++){const row=S[y];for(let x=0;x<row.length;x++){let ch=row[x];if(!ch||ch==='.')continue;if(ch==='e'&&blink)ch='b';c.fillStyle=pal[ch]||pal.b;c.fillRect(Math.round(ox+x*px),Math.round(oy+y*px),Math.ceil(px),Math.ceil(px))}}}
function qDrawPet(cv,size,kind){const c=cv.getContext('2d'),q=Q(),pal=PETK[kind||(q.pet&&q.pet.kind)||'drake'],st=kind?1:PET_STAGE(lvlOf(q.xp).l),px=size/16;
 const t=performance.now(),mood=kind?'content':qMood()[0],sleep=mood==='dozing',hop=Math.max(0,1-(t-qHopT)/500),blink=sleep||((t/1000)%3.4)<.13;
 const bob=sleep?Math.round(Math.sin(t/900)*.6):Math.round(Math.sin(t/(mood==='ecstatic'?160:420))*(mood==='ecstatic'?1.2:.7)),dy=bob-Math.sin(hop*Math.PI)*3;
 c.clearRect(0,0,cv.width,cv.height);c.imageSmoothingEnabled=false;const oy=Math.round(size*.12);c.fillStyle='rgba(0,0,0,.35)';c.fillRect(px*4,oy+px*15,px*8,px);
 qDrawSprite(c,SPR[st],pal,0,oy+Math.round(dy)*px,px,blink);
 if(sleep&&st>0){c.fillStyle='#9fd8ff';c.font=Math.round(px*4)+'px monospace';const z=(t/700)%3;c.globalAlpha=.4+.6*(z%1);c.fillText('z',px*12.5,oy+px*(4-z));c.globalAlpha=1}
 if(hop>0||mood==='ecstatic'){c.fillStyle='#ff7ad9';const hx=px*(12+Math.sin(t/200)),hy=oy+px*(3-(1-hop)*2);[[1,0],[3,0],[0,1],[1,1],[2,1],[3,1],[4,1],[1,2],[2,2],[3,2],[2,3]].forEach(([a,b])=>c.fillRect(hx+a*px*.5,hy+b*px*.5,Math.ceil(px*.5),Math.ceil(px*.5)))}}
const qAnim=new Set();function qLive(cv,fn){cv._draw=fn;qAnim.add(cv);fn(cv);return cv}
function qPetCanvas(size,kind){return qLive(h('canvas',{width:size,height:size+Math.round(size*.12),className:'qpet'}),cv=>qDrawPet(cv,size,kind||null))}
(function loop(){for(const cv of qAnim){if(!cv.isConnected){qAnim.delete(cv);continue}cv._draw(cv)}requestAnimationFrame(loop)})();
// ---------- boss arena ----------
let qHitT=0,qHitN=0;
function qArena(c,hpF,max){const W2=320,H2=120,S=Math.max(2,Math.min(5,Math.ceil((window.devicePixelRatio||1)*Math.min(innerWidth,860)/W2)));const cv=h('canvas',{width:W2*S,height:H2*S,className:'qarena'});const st=[...Array(70)].map((_,i)=>[(i*97)%W2,(i*53)%H2,(i%3)+1]);const spr=qBossSprite(c.boss);const th=(c.ix*47)%360,bg0=`hsl(${th},45%,5%)`,neb=`hsla(${(th+30)%360},60%,30%,.55)`,pl=`hsl(${(th+180)%360},40%,45%)`,plx=60+(c.ix*53)%200,pr=6+(c.ix*7)%14;
 const sky=c.u==='halvane'?(x=>{x.fillStyle='#1b2547';[[20,40,30],[56,28,22],[84,46,40],[130,34,26],[165,52,18]].forEach(([a,w,hh])=>{x.fillRect(a,H2-14-hh,w,hh)});x.fillStyle='#ffd166';for(let i=0;i<14;i++)x.fillRect(24+i*11,H2-30-(i%3)*6,2,2)}):c.u==='ysk'?(x=>{x.fillStyle='#3a1424';x.beginPath();x.moveTo(0,H2-14);for(let i=0;i<=8;i++)x.lineTo(i*40,H2-30-(i%2)*14);x.lineTo(W2,H2-14);x.fill()}):c.u==='endings'?(x=>{x.fillStyle='rgba(255,209,102,.12)';x.fillRect(0,0,W2,H2)}):null;
 const hue=c.boss.hue,pal={1:`hsl(${hue},55%,45%)`,2:`hsl(${(hue+40)%360},80%,65%)`,3:'#fff',4:`hsl(${hue},60%,12%)`};
 return qLive(cv,cv=>{const hp=typeof hpF==='function'?hpF():hpF;const x=cv.getContext('2d'),t=performance.now();x.setTransform(S,0,0,S,0,0);x.imageSmoothingEnabled=false;x.fillStyle=bg0;x.fillRect(0,0,W2,H2);const gr=x.createRadialGradient(W2*.35,H2*.3,5,W2*.35,H2*.3,170);gr.addColorStop(0,neb);gr.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=gr;x.fillRect(0,0,W2,H2);x.fillStyle=pl;x.beginPath();x.arc(plx,26,pr,0,6.29);x.fill();x.fillStyle='rgba(0,0,0,.35)';x.beginPath();x.arc(plx+pr*.35,22,pr,0,6.29);x.fill();if(sky)sky(x);
  st.forEach(([sx,sy,z])=>{x.fillStyle=z===3?'#cfd8f0':z===2?'#7d89ad':'#3a4466';x.fillRect((sx-t/(60/z))%W2<0?(sx-t/(60/z))%W2+W2:(sx-t/(60/z))%W2,sy,1,1)});
  x.fillStyle='#141c36';x.fillRect(0,H2-14,W2,14);x.fillStyle='#1f2a4a';for(let i=0;i<W2;i+=8)x.fillRect(i,H2-14,4,1);
  const ago=(t-qHitT)/1000,hit=ago<.45,N=spr.length,px=c.boss.fin?5:c.boss.mega?5:6,bx=W2-30-N*px+(hit?Math.round(Math.sin(t/20)*3):0),by=H2-16-N*px+Math.round(Math.sin(t/500)*3);
  if(hp>0){for(let y=0;y<N;y++)for(let xx=0;xx<N;xx++){const v=spr[y][xx];if(!v)continue;x.fillStyle=hit&&ago<.15?'#fff':(v===3&&((t/1000)%2.7)<.12?pal[1]:pal[v]);x.fillRect(bx+xx*px,by+y*px,px,px)}
   if(c.boss.mega||c.boss.fin){x.fillStyle='#ffd166';[[0,0],[2,-1],[4,0],[6,-1],[8,0]].forEach(([a,b])=>x.fillRect(bx+N*px/2-12+a*3,by-6+b*3,3,4))}}
  else{x.fillStyle='#ffd166';x.font='800 14px system-ui,sans-serif';x.fillText('DEFEATED',W2-110,H2/2)}
  if(Q().pet){const pal2=PETK[Q().pet.kind],ps=Math.max(1,PET_STAGE(lvlOf(Q().xp).l));const atk=hit?Math.sin(Math.min(ago/.45,1)*Math.PI)*24:0;qDrawSprite(x,SPR[ps],pal2,28+atk,H2-16-48+Math.round(Math.sin(t/420)),3,((t/1000)%3.4)<.13)}
  if(hit&&ago<.3){x.fillStyle='#ffd166';x.fillRect(80,H2-44,Math.max(0,(bx-80)*(ago/.3)),3);x.fillStyle='#fff';x.font='800 15px system-ui,sans-serif';x.fillText('-'+qHitN,bx+N*px/2-8,by-10-ago*30)}
  if(hit&&ago>.15){for(let i=0;i<14;i++){const a=i/14*6.28,r=ago*90;x.fillStyle=i%2?'#ffd166':'#ff6464';x.fillRect(bx+N*px/2+Math.cos(a)*r,by+N*px/2+Math.sin(a)*r,2,2)}}
  x.fillStyle='#000a';x.fillRect(8,6,W2-16,16);x.fillStyle='#3a0d14';x.fillRect(10,8,W2-20,12);x.fillStyle=c.boss.fin?'#ffd166':c.boss.mega?'#c77dff':'#ff6464';x.fillRect(10,8,(W2-20)*hp/max,12);
  x.fillStyle='#fff';x.font='600 9.5px system-ui,-apple-system,Segoe UI,sans-serif';x.textBaseline='middle';x.fillText((c.boss.fin?'FINAL BOSS · ':c.boss.mega?'MEGA BOSS · ':'')+c.boss.nm.toUpperCase()+'  '+hp+'/'+max,14,14.5);x.textBaseline='alphabetic'})}
function qHit(n){qHitT=performance.now();qHitN=n;Qt().hits+=n;qBeep(220,.1,'sawtooth')}
// ---------- celebration overlay ----------
function qCard(c,got){const col=c.side==='gold'?'#ffd166':(SIDE[c.side]||SIDE.other).c;let face;
 if(got&&c.boss){const cv=h('canvas',{width:64,height:64,className:'qcgc'});const g=cv.getContext('2d'),spr=qBossSprite(c.boss),N=spr.length,px=Math.floor(56/N),o=(64-N*px)/2,hue=c.boss.hue,pal={1:`hsl(${hue},55%,45%)`,2:`hsl(${(hue+40)%360},80%,65%)`,3:'#fff',4:`hsl(${hue},60%,12%)`};spr.forEach((r,y)=>r.forEach((v,x)=>{if(v){g.fillStyle=pal[v];g.fillRect(o+x*px,o+y*px,px,px)}}));face=cv}
 else face=h('div',{className:'qcg'},got?c.nm.replace(/^(Marshal|Broodmother|Spymaster|Grand Admiral|Ambassador|Dr\.|Admiral|Speaker|Hegemon|Captain|Commander)\s+/,'').slice(0,1):'?');
 return h('div',{className:'qcard'+(got?'':' lock'),style:{'--cc':col,'--rc':RARC[c.r]}},h('div',{className:'qcr'},got?RAR[c.r]:'???'),face,h('b',{},got?c.nm:'Locked'),h('small',{},got?c.sub:(c.only?c.sub:'Random drop')))}
const qOVQ=[];function qCelebrate(title,sub,cards){if(document.querySelector('.qov')){qOVQ.push([title,sub,cards]);return}const shut=()=>{ov.remove();const nx=qOVQ.shift();if(nx)setTimeout(()=>qCelebrate(...nx),150)};const ov=h('div',{className:'qov',on:{click:e=>{if(e.target===ov||e.target.dataset.close)shut()}}});const fx=h('canvas',{className:'qfx'});
 const box=h('div',{className:'qovb'},h('h2',{},title),h('p',{},sub),Q().pet?qPetCanvas(96):null,cards&&cards.length?h('div',{},h('div',{className:'qnew'},cards.length>1?'NEW CARDS':'NEW CARD'),h('div',{className:'qcards'},cards.map(c=>qCard(c,true)))):null,h('button',{className:'qbig','data-close':1},'Nice!'));
 ov.append(fx,box);document.body.append(ov);qBeep(660,.1,'triangle');setTimeout(()=>qBeep(990,.15,'triangle'),120);
 const W2=fx.width=innerWidth/3|0,H2=fx.height=innerHeight/3|0,ctx=fx.getContext('2d'),P=[...Array(90)].map(()=>({x:W2/2,y:H2/3,vx:(Math.random()-.5)*4,vy:-Math.random()*4-1,c:['#ffd166','#ff6464','#62b6ff','#c77dff','#86d38f'][Math.random()*5|0]}));let f=0;
 (function a(){if(!fx.isConnected||f++>160)return;ctx.clearRect(0,0,W2,H2);P.forEach(p=>{p.x+=p.vx;p.y+=p.vy;p.vy+=.08;ctx.fillStyle=p.c;ctx.fillRect(p.x|0,p.y|0,2,2)});requestAnimationFrame(a)})()}
// ---------- writing sessions (Pomodoro: 25 write / 5 break, a 15-min break after every 4th block) ----------
const QSESS=[[15,'15 min','Skirmish','one sprint · lock 3 lines',3],[30,'30 min','Patrol','1 block + break · lock 6 lines',6],[60,'1 hour','Raid','2 blocks · lock 12 lines',12],[180,'3 hours','March','6 blocks · lock 35 lines',35],[360,'6 hours','Siege','12 blocks · lock 70 lines',70]];
const QOBJ=[{t:'Lock 3 lines',k:'f',n:3},{t:'Lock 5 lines',k:'f',n:5},{t:'Write 60 new words',k:'w',n:60},{t:'Cut 15 words from originals',k:'cut',n:15},{t:'Rewrite 1 spoken line',k:'dlg',n:1},{t:'Make 2 lines shorter',k:'short',n:2},{t:'Land 6 boss hits',k:'hits',n:6},{t:'Judge 4 lines',k:'j',n:4}];
const qLocked=()=>Object.keys(Q().ok).length;
function qPlan(min){if(min<=15)return [['write',15]];const P=[];let left=min,n=0;while(left>0){const w=Math.min(25,left);P.push(['write',w]);left-=w;n++;if(left<=0)break;const b=n%4===0?15:5;P.push(['break',Math.min(b,left)]);left-=Math.min(b,left)}return P}
function qSnap(){const d=Qt();return {f:d.f,w:d.w,cut:d.cut,dlg:d.dlg,short:d.short,hits:d.hits,j:d.j}}
function qObj(){const o=QOBJ[Math.floor(Math.random()*QOBJ.length)];return {...o,snap:qSnap()}}
function qStartSess(min){const q=Q(),M=QSESS.find(x=>x[0]===min);q.sess={min,plan:qPlan(min),i:0,end:Date.now()+qPlan(min)[0][1]*60000,name:M[2],target:M[4],l0:qLocked(),obj:qObj(),bonus:0};qSave(true);qBeep(440,.1);render();qSessTick()}
function qSessNow(){const s=Q().sess;if(!s)return null;return {s,ph:s.plan[s.i]}}
function qSessAdvance(){const q=Q(),s=q.sess;const [type,m]=s.plan[s.i];
 if(type==='write'){const d=Qt();d.pomo++;if(s.obj){const sn=qSnap();if(sn[s.obj.k]-s.obj.snap[s.obj.k]>=s.obj.n){s.bonus++;setTimeout(()=>qXP(25,'Block goal met: '+s.obj.t),900)}}qXP(10+m,'Block '+(s.plan.slice(0,s.i+1).filter(x=>x[0]==='write').length)+' done');const c=qGive('s:1');if(c)setTimeout(()=>qCelebrate('FIRST POMODORO','You did a whole block.',[c]),200);qDailyCheck()}
 s.i++;if(s.i>=s.plan.length){q.sess=null;q.sessions++;const extra=[];const got=qLocked()-s.l0,won=got>=s.target;if(won){qXP(s.min,s.name+' won: '+got+'/'+s.target+' lines',true);const c2=qDrop();if(c2)extra.push(c2)}if(s.min>=180){const c=qGive('s:3h');if(c)extra.push(c)}if(s.min>=360){const c=qGive('s:6h');if(c)extra.push(c)}const d=qDrop();if(d)extra.push(d);qXP(Math.round(s.min/2),'Session complete!',true);qSave(true);qCelebrate(won?s.name.toUpperCase()+' WON':'SESSION COMPLETE',(won?'You locked '+got+' lines. ':'Locked '+got+'/'+s.target+' lines. Still counts! ')+(s.min>=60?(s.min/60)+' hour'+(s.min>60?'s':'')+' of writing. Legendary.':s.min+' minutes of writing.'),extra);render();return}
 const [nt,nm]=s.plan[s.i];s.end=Date.now()+nm*60000;if(nt==='write')s.obj=qObj();qSave(true);qBeep(nt==='break'?523:784,.25,'triangle');if(nt==='break')qBreakScreen(nm);else{const b=document.querySelector('.qov.brk');if(b)b.remove()}render()}
const QBRK=['Stand up and stretch your arms over your head.','Get a glass of water.','Look at something far away for 20 seconds.','Walk around the room once.','Roll your shoulders 5 times.','Step away from the screen. The story will wait.'];
function qQuiz(){const box=h('div',{className:'qquiz'});let n=0;const P=people().filter(p=>p.role);
 const next=()=>{box.innerHTML='';if(P.length<3)return;if(n>=5){box.append(h('p',{className:'note'},'Quiz done. Rest your eyes.'));return}const a=P[Math.floor(Math.random()*P.length)],opts=[a];while(opts.length<3){const b=P[Math.floor(Math.random()*P.length)];if(!opts.includes(b))opts.push(b)}opts.sort(()=>Math.random()-.5);
  box.append(h('small',{},'BREAK QUIZ '+(n+1)+'/5 · who is this?'),h('p',{},a.role),h('div',{className:'qmini'},opts.map(o=>h('button',{on:{click:e=>{n++;if(o===a){e.target.classList.add('qyes');qXP(5,'Quiz: right!')}else{e.target.classList.add('qno');qBeep(160,.15)}setTimeout(next,700)}}},o.name))))};next();return box}
function qBreakScreen(m){const old=document.querySelector('.qov.brk');if(old)old.remove();document.querySelectorAll('.qov').forEach(x=>x.remove());const ov=h('div',{className:'qov brk'});const box=h('div',{className:'qovb'},h('h2',{},m>=15?'LONG BREAK':'BREAK TIME'),h('p',{},m+' minutes. '+QBRK[Math.floor(Math.random()*QBRK.length)]),Q().pet?qPetCanvas(96):null,h('p',{className:'qbrkt',id:'qbrkt'},''),qQuiz(),h('div',{className:'qmini'},h('button',{on:{click:()=>{ov.remove();const nx=qOVQ.shift();if(nx)qCelebrate(...nx)}}},'Hide'),h('button',{on:{click:()=>{Q().sess.end=Date.now();qSessTick()}}},'Skip break')));ov.append(box);document.body.append(ov)}
function qSessTick(){let b=document.getElementById('qsprint');const S=qSessNow();if(!S){if(b)b.remove();return}const {s,ph}=S;
 if(!b){b=h('div',{id:'qsprint'});document.body.append(b)}const left=s.end-Date.now();if(left<=0){qSessAdvance();setTimeout(qSessTick,300);return}
 const sec=Math.ceil(left/1000),tm=(sec>=3600?Math.floor(sec/3600)+':':'')+pad(Math.floor(sec/60)%60)+':'+pad(sec%60),blocks=s.plan.filter(x=>x[0]==='write'),bi=s.plan.slice(0,s.i+1).filter(x=>x[0]==='write').length;
 b.className=ph[0];b.innerHTML='';const got=qLocked()-s.l0,ob=s.obj&&ph[0]==='write'?(qSnap()[s.obj.k]-s.obj.snap[s.obj.k]):0;b.append(h('div',{className:'qsx'},h('span',{},(s.name||'Session')+' · '+(ph[0]==='break'?'☕ Break':'✒ Block '+bi+'/'+blocks.length)),h('small',{},'Lines '+Math.min(got,s.target||0)+'/'+(s.target||0)+(s.obj&&ph[0]==='write'?' · Goal: '+s.obj.t+' ('+Math.min(ob,s.obj.n)+'/'+s.obj.n+')':''))),h('i',{},h('b',{style:{width:(100*left/(ph[1]*60000))+'%'}})),h('em',{},tm),h('button',{className:'mini',on:{click:()=>{if(confirm('End this session? Finished blocks keep their XP.')){Q().sess=null;qSave(true);qSessTick();render()}}}},'End'));
 const bt=document.getElementById('qbrkt');if(bt)bt.textContent=tm+' left';clearTimeout(qSessTick.t);qSessTick.t=setTimeout(qSessTick,1000)}
setTimeout(()=>{if(Q().sess)qSessTick()},1500);
// ---------- rewrite run ----------
const QTIPS=['Read the original out loud in the speaker\'s voice first.','Cut one word you don\'t need.','What should the player feel after this line?','Make one verb stronger.','Shorter is braver. Try half the length.','Add one concrete detail: a sound, a smell, an object.','If it\'s already good, Keep it. That counts too.','Say it the way this character would, not the narrator.'];
function qGoLine(c,i){Q().run={u:c.u,i,prev:false,step:'read'};qSave();go('quest')}
function qGoNext(){const n=qNext();if(!n){Q().run=null;render();return}Q().run={u:n.c.u,i:n.i||0,prev:!!n.prev,step:'read'};qSave();render()}
function qLock(kept){const q=Q(),r=q.run,c=qCh(r.u),p=c.f[r.i],k=qKey(c.u,p),orig=getP(U(c.u,O),p)||'',cur=getP(U(c.u),p)||'';
 if(!q.ok[k]){q.ok[k]=kept?'keep':'done';const d=Qt();d.f++;d.j++;const dw=wc(orig)-wc(cur);if(!kept&&dw>0){d.cut+=dw;d.short++}if(!kept&&qWho(c.u,p))d.dlg++;let xp=kept?(qEv().keep||3):10;const ev=qEv(),why=[];if(!kept){const rl=qRole(p);if(ev.role&&ev.role[rl]){xp*=ev.role[rl];why.push(ev.n.split(': ')[1])}if(ev.dlg&&qWho(c.u,p)){xp*=2;why.push('Voice Day')}if(ev.short&&dw>0){xp*=2;why.push('Short & Sharp')}if(ev.noly&&!/\b[A-Za-z]{4,}ly\b/.test(cur)){xp+=ev.noly;why.push('no adverbs')}}const dmg=kept?1:2;window.scrollTo({top:0,behavior:'smooth'});setTimeout(()=>qHit(dmg),300);qXP(xp,(kept?'Kept · hit -1':'Locked in · hit -2')+(why.length?' · '+why.join(', '):''));
  if(Math.random()<.15*(qEv().luck||1)){const cc=qDrop();if(cc)setTimeout(()=>qCelebrate('LUCKY DROP!','A card fell out of the story.',[cc]),500)}}
 q.later=q.later.filter(x=>x!==k);qDailyCheck();qSave();
 const nx=qLineOrder(c).find(pp=>!qDone(c.u,pp));r.step='read';if(nx)r.i=c.f.indexOf(nx);else r.prev=true;setTimeout(()=>{render();window.scrollTo(0,0)},1000)}
function qLater(){const q=Q(),r=q.run,c=qCh(r.u),k=qKey(c.u,c.f[r.i]);q.later=q.later.filter(x=>x!==k);q.later.push(k);const nx=qLineOrder(c).find(pp=>!qDone(c.u,pp)&&qKey(c.u,pp)!==k);if(nx)r.i=c.f.indexOf(nx);r.step='read';qSave();render()}
function qConfirm(){const q=Q(),c=qCh(q.run.u);q.conf[c.u]=1;Qt().kills++;q.kills++;qHit(5);const m=qGive('m:'+c.u),x=qDrop();qXP((c.boss.fin?300:c.boss.mega?200:100)*(qEv().boss||1),'Boss defeated!',true);qSave(true);
 setTimeout(()=>{qCelebrate(c.boss.fin?'THE FINAL DRAFT FALLS':'BOSS DEFEATED',c.boss.nm+' is down. “'+c.t+'” is rewritten.',[m,x].filter(Boolean));qGoNext()},700)}
function qRewriteLater(){const q=Q(),c=qCh(q.run.u);if(!confirm('Send “'+c.t+'” to the bottom of the queue? Your text stays, but you\'ll re-lock its lines when you come back.'))return;
 c.f.forEach(p=>delete q.ok[qKey(c.u,p)]);q.order=qOrder().filter(u=>u!==c.u).concat(c.u);qSave(true);qGoNext()}
function qPreview(c){const q=Q(),box=h('div',{className:'qrun'}),max=c.f.length+5,hp=5;
 box.append(h('div',{className:'qrunhd'},h('button',{className:'mini',on:{click:()=>{q.run=null;qSave();render()}}},'◀ Hub'),h('b',{},c.n+' · '+c.t),h('span',{},'final preview')),qArena(c,()=>Q().conf[c.u]?0:5,max));
 box.append(h('p',{className:'qtaunt'},c.boss.nm+' is on its last legs. Read your chapter the way a player will, then strike.'));
 const pv=h('div',{className:'qpv'});const V=p=>getP(U(c.u),p)||'',orig=p=>getP(U(c.u,O),p)||'',chg=p=>V(p)!==orig(p);
 const line=(p,cls)=>h('div',{className:'qpl '+(cls||'')+(chg(p)?' chg':''),title:'Tap to edit',on:{click:()=>{q.run={u:c.u,i:c.f.indexOf(p),prev:false};render()}}},qWho(c.u,p)?h('b',{},qWho(c.u,p)+': '):null,colorize(V(p)));
 if(c.u.startsWith('turn-')){const T=U(c.u);const opens=c.f.filter(p=>p[0]==='x');pv.append(h('div',{className:'qpvt'},'TURN '+c.u.slice(5)+' · '+(T.t||'')));opens.forEach(p=>pv.append(line(p,'op')));
  (T.choices||[]).forEach((ch,ci)=>{const F=c.f.filter(p=>p[0]==='choices'&&p[1]===ci);if(!F.length)return;const g=h('div',{className:'qpvc'});
   F.forEach(p=>{const tag={l:'',txt:'Result',fail:'If it fails',aftermath:'Aftermath',chronicle:'Chronicle',news:'Headline'}[p[2]];g.append(p[2]==='l'?h('div',{className:'qpvbtn'+(chg(p)?' chg':''),on:{click:()=>{q.run={u:c.u,i:c.f.indexOf(p),prev:false};render()}}},V(p)):h('div',{},tag?h('small',{},tag+(p[3]==='f'?' (fail)':'')):null,line(p,p[2]==='news'?'news':'')))});pv.append(g)})}
 else c.f.forEach(p=>pv.append(h('div',{},h('small',{},qLabel(c.u,p)),line(p))));
 box.append(h('p',{className:'note'},'Gold edge = changed. Tap any line to fix it.'),pv);const pb4=qPvBtn(c,null);if(pb4){pb4.textContent='👁 Play this turn in the game';box.append(pb4)}
 box.append(h('div',{className:'qbtns two'},h('button',{className:'qlat',on:{click:qRewriteLater}},'↻ Rewrite later',h('small',{},'to the bottom of the queue')),h('button',{className:'qgo',on:{click:qConfirm}},'⚔ Confirm',h('small',{},'final blow · +'+(c.boss.fin?300:c.boss.mega?200:100)+' XP'))));return box}
// ---------- in-game preview with click-through (reuses the writer's game preview) ----------
function qGamePreview(c,p){if(!c.u.startsWith('turn-'))return;const n=+c.u.slice(5);const was=PV.on;cur=n;PV.n=n;PV.on=true;
 PV.pick=p&&p[0]==='choices'&&typeof p[1]==='number'?p[1]:-1;PV.out=p&&(p[2]==='fail'||p[3]==='f')?'fail':'ok';if(p&&p[0]==='xBy')PV.aid=p[1];
 const panel=pvPanel();PV.on=was;if(!panel)return;
 const ov=h('div',{className:'qov qgp'});const close=()=>{ov.remove();PVF=null};
 ov.append(h('div',{className:'qgpb'},h('div',{className:'qfh'},h('b',{},'👁 In-game preview · '+c.n+' '+c.t),h('small',{},'tap the choices in the game to click through'),h('button',{className:'mini',on:{click:close}},'✕ Close')),panel));document.body.append(ov)}
function qPvBtn(c,p){return c.u.startsWith('turn-')?h('button',{className:'qpvb',on:{click:()=>qGamePreview(c,p)}},'👁 Preview in game'):null}
function qRunView(){const q=Q(),r=q.run,c=qCh(r.u);if(!c){q.run=null;return VIEWS.quest()}if(q.conf[c.u]){qGoNext();return h('div')}
 if(r.prev&&c.f.every(p=>qDone(c.u,p)))return qPreview(c);r.prev=false;r.i=Math.max(0,Math.min(r.i,c.f.length-1));const step=r.step||'read';
 const p=c.f[r.i],orig=getP(U(c.u,O),p)||'',cur0=getP(U(c.u),p),cur=cur0==null?'':cur0,pr=chProg(c),k=qKey(c.u,p),st=q.ok[k],max=c.f.length+5;
 const setStep=x=>{r.step=x;qSave();render();window.scrollTo(0,0)};
 const box=h('div',{className:'qrun qstep-'+step});
 const steps=h('div',{className:'qsteps'},[['read','1 Read'],['write','2 Write'],['check','3 Check']].map(([x,n])=>h('span',{className:x===step?'on':''},n)));
 box.append(h('div',{className:'qrunhd'},h('button',{className:'mini',on:{click:()=>{q.run=null;qSave();render()}}},'◀ Hub'),h('b',{},c.n+' · '+c.t),h('span',{},'line '+(c.f.indexOf(p)+1)+'/'+c.f.length)),steps);
 const hpF=()=>Q().conf[c.u]?0:Math.max(5,c.f.length+5-chProg(c).d);
 const head=h('div',{className:'qlab'},qLabel(c.u,p),st?h('span',{className:'qdone'},st==='keep'?'✓ kept':'✓ locked'):q.later.includes(k)?h('span',{className:'qlt'},'↓ later'):null);
 let ctx=null;if(p[0]==='choices'&&typeof p[1]==='number'&&p[2]!=='l'){const lb=getP(U(c.u),['choices',p[1],'l']);if(lb)ctx=h('div',{className:'ctx'},'Choice: “'+lb+'”')}
 if(step==='read'){
  box.append(qArena(c,hpF,max),h('p',{className:'qtaunt'},'“'+(QTAUNT[c.boss.nm]||'Lock lines to land hits.')+'”'));
  const vn=qVarNote(c,p,()=>setStep('write'));if(vn)box.append(vn);
  box.append(h('div',{className:'qline'},head,ctx,h('div',{className:'qorig big'},h('small',{},cur!==orig?'YOUR DRAFT':'ORIGINAL'),colorize(cur||orig)),
   cur!==orig?h('details',{className:'qwas'},h('summary',{},'Show the original'),h('div',{className:'qorig'},orig)):null));
  const pb=qPvBtn(c,p);if(pb)box.append(pb);
  box.append(h('p',{className:'note qq'},'Is it good as it is?'));
  box.append(h('div',{className:'qbtns three'},h('button',{className:'qlat',on:{click:qLater}},'Later ↓',h('small',{},'end of chapter')),h('button',{className:'qkeep',on:{click:()=>qLock(true)}},'Keep it',h('small',{},'+'+(qEv().keep||3)+' · hit -1')),h('button',{className:'qgo',on:{click:()=>setStep('write')}},'✎ Rewrite',h('small',{},'next: write'))));
  box.append(h('div',{className:'qnav'},h('button',{className:'mini',disabled:r.i===0,on:{click:()=>{r.i--;r.step='read';qSave();render()}}},'◀ Previous line'),h('button',{className:'mini',disabled:r.i>=c.f.length-1,on:{click:()=>{r.i++;r.step='read';qSave();render()}}},'Next line ▶')));
  return box}
 if(step==='write'){
  box.append(h('div',{className:'qmhp'},h('b',{},c.boss.nm),h('span',{className:'qbar sm red'},h('i',{style:{width:(100*hpF()/max)+'%'}}))));
  const ta=h('textarea',{rows:5,value:cur,spellcheck:true,placeholder:'Write your version here'});ta.dataset.k=k;const cnt=h('span',{className:'wc'});
  const upd=()=>{cnt.textContent=wc(ta.value)+' words · original '+wc(orig);autosz(ta)};
  ta.addEventListener('input',()=>{setP(U(c.u),p,ta.value);touch(c.u);upd()});
  box.append(h('div',{className:'qline'},head,ctx,h('details',{className:'qwas'},h('summary',{},'Original'),h('div',{className:'qorig'},orig)),ta,h('div',{className:'qrow'},cnt,h('button',{className:'mini',on:{click:()=>{ta.value=orig;setP(U(c.u),p,orig);touch(c.u);upd()}}},'Reset'))));
  const vn2=qVarNote(c,p,()=>render());if(vn2){vn2.classList.add('sm');box.append(vn2)}
  box.append(h('div',{className:'qforgerow'},h('button',{on:{mousedown:e=>e.preventDefault(),click:()=>{qLastTA=ta;qForge('find')}}},'🔎 Find a word'),h('button',{on:{mousedown:e=>e.preventDefault(),click:()=>{qLastTA=ta;qForge('sug')}}},'✨ Suggest'),h('button',{on:{mousedown:e=>e.preventDefault(),click:()=>{qLastTA=ta;qForge('chk')}}},'✓ Spelling')));
  box.append(h('div',{className:'qtip'},'💡 '+QTIPS[(r.i+c.ix*3)%QTIPS.length]));const pb2=qPvBtn(c,p);if(pb2)box.append(pb2);
  box.append(h('div',{className:'qbtns two'},h('button',{on:{click:()=>setStep('read')}},'◀ Back'),h('button',{className:'qgo',on:{click:()=>setStep('check')}},'Check it ▶',h('small',{},'next: notes'))));
  setTimeout(()=>{autosz(ta);upd();ta.focus()},0);return box}
 // check
 box.append(qArena(c,hpF,max));
 const nb=h('div',{className:'qnotes'});qNotes(c.u,p,cur,orig).forEach(([cls,t])=>nb.append(h('div',{className:'qn '+cls},({ok:'✓',bad:'✖',fix:'✎',info:'ℹ',voice:'🗣',rule:'📏'})[cls]+' '+t)));
 box.append(h('div',{className:'qline'},head,h('div',{className:'qorig big mine'},h('small',{},'YOUR LINE · '+wc(cur)+' words (was '+wc(orig)+')'),colorize(cur)),h('div',{className:'qnh'},'Notes'),nb));
 const pb3=qPvBtn(c,p);if(pb3)box.append(pb3);
 box.append(h('div',{className:'qbtns three'},h('button',{on:{click:()=>setStep('write')}},'✎ Edit more'),h('button',{className:'qlat',on:{click:qLater}},'Later ↓'),h('button',{className:'qgo',on:{click:()=>qLock(false)}},'Lock in ⚔',h('small',{},'+10 · hit -2'))));
 return box}
// ---------- hub ----------
function qPetSetup(){const box=h('div',{className:'qsec qsetup'},h('h2',{},'Pick your writing buddy'),h('p',{className:'note'},'It hatches at level 2 and grows as you write. It fights the chapter bosses with you. It never gets sad or hungry, it just dozes until you come back.'));
 let kind='drake';const name=h('input',{placeholder:'Name it (optional)',maxLength:16});const row=h('div',{className:'qkinds'});
 const draw=()=>{row.innerHTML='';Object.entries(PETK).forEach(([k,v])=>row.append(h('button',{className:'qkind'+(k===kind?' on':''),on:{click:()=>{kind=k;draw()}}},qPetCanvas(64,k),h('small',{},v.n))))};draw();
 box.append(row,name,h('button',{className:'qbig',on:{click:()=>{Q().pet={kind,name:name.value.trim()||({drake:'Ember',moth:'Lumen',kit:'Nyx'})[kind]};qXP(5,'Buddy chosen');qSave(true);render()}}},'Start the campaign'));return box}
let qPanel='play';
VIEWS.quest=()=>{const q=Q();if(q.run)return qRunView();if(!q.pet)return qPetSetup();
 const L=lvlOf(q.xp),d=Qt(),[,ml]=qMood(),C=qChapters(),box=h('div',{className:'qhub'});
 const cl=q.claimed[QDAY()]||{},ready=qDaily().filter(x=>qOkD(x,d)&&!cl[x.id]).length;
 const P=[['play','▶','Play'],['sess','⏱','Session'],['chal','★','Challenges'+(ready?' !':'')],['map','🗺','Map'],['cards','🃏','Cards'],['set','⚙','Settings']];
 box.append(h('div',{className:'qtabs'},P.map(([k,i,n])=>h('button',{className:(k===qPanel?'on':'')+(k==='chal'&&ready?' hot':''),on:{click:()=>{qPanel=k;render();window.scrollTo(0,0)}}},h('span',{},i),h('small',{},n)))));
 const pan=h('div',{className:'qpanel'});box.append(pan);
 if(qPanel==='play'){const days=Object.keys(q.days).filter(k=>q.days[k].w>0||q.days[k].f>0).length,bossDone=C.filter(c=>q.conf[c.u]).length,ev=qEv(),n=qNext();
  pan.append(h('div',{className:'qhero'},qPetCanvas(112),h('div',{className:'qhi'},h('h2',{},q.pet.name,h('small',{},' the '+STAGE_N[PET_STAGE(L.l)]+' '+PETK[q.pet.kind].n.split(' ').pop())),h('p',{className:'qmood'},ml),
   h('div',{className:'qlvrow'},h('b',{},'Level '+L.l),h('span',{className:'qbar'},h('i',{style:{width:Math.round(100*L.into/L.need)+'%'}})),h('small',{},L.into+'/'+L.need)),
   h('div',{className:'qstats'},h('span',{},'Today '+d.w+' words · '+d.f+' lines'),h('span',{},'Bosses '+bossDone+'/'+C.length),h('span',{},'Days '+days)))));
  pan.append(h('div',{className:'qevent'},h('b',{},'⚡ Today: '+ev.n.split(': ')[1]),h('small',{},ev.d)));
  pan.append(n?h('button',{className:'qbig',on:{click:qGoNext}},n.prev?'⚔ Finish the boss':'▶ Continue the campaign',h('small',{},n.c.n+' · '+n.c.t+' · vs '+n.c.boss.nm)):h('div',{className:'qbig'},'Campaign complete. Every boss is down.'));
  pan.append(h('div',{className:'qmini'},h('button',{on:{click:()=>{const all=[];C.forEach(c=>{if(!q.conf[c.u])c.f.forEach((p,i)=>{if(!qDone(c.u,p))all.push([c,i])})});if(all.length){const [c,i]=all[Math.floor(Math.random()*all.length)];qGoLine(c,i)}}}},'🎲 Surprise me',h('small',{},'a random open line')),
   h('button',{on:{click:()=>{if(!q.sess)qStartSess(15);qGoNext()}}},'⚡ Quick 15',h('small',{},'Skirmish, starts now'))))}
 if(qPanel==='sess'){const S=qSessNow();pan.append(h('h3',{},'Writing session'),h('p',{className:'note'},'Pomodoro: 25 min writing, 5 min break, 15 min after every 4th block. Each block gets its own goal. Breaks have a stretch tip and a Cast quiz.'),
  S?h('div',{},h('p',{},(S.s.name||'Session')+' running. '+(S.ph[0]==='break'?'You\'re on a break.':'The timer is at the bottom.')),h('button',{className:'qbig',on:{click:qGoNext}},'▶ Back to writing')):h('div',{className:'qsessl'},QSESS.map(([m,l,nm,sub])=>h('button',{className:'qsessb',on:{click:()=>{qStartSess(m);qGoNext()}}},h('b',{},nm),h('span',{},l),h('small',{},sub+(m>=180?' · rare card':''))))))}
 if(qPanel==='chal'){pan.append(h('h3',{},'Today\'s challenges ',h('small',{},'new ones tomorrow · all 3 opens a chest')));
  qDaily().forEach(x=>{const [a,b]=x.g(d),ok=a>=b,got=cl[x.id];pan.append(h('div',{className:'qdq'+(got?' got':ok?' ready':'')},h('span',{className:'qck'},got?'✓':ok?'!':''),h('div',{},h('b',{},x.t),h('span',{className:'qbar sm'},h('i',{style:{width:Math.min(100,100*a/b)+'%'}}))),got?h('small',{},'+30'):ok?h('button',{className:'qclaim',on:{click:()=>qClaim(x)}},'Claim +30'):h('small',{},Math.min(a,b)+'/'+b)))});
  const ev=qEv();pan.append(h('div',{className:'qevent'},h('b',{},'⚡ '+ev.n),h('small',{},ev.d)));
  const open=TODO.filter(x=>todoSt(x.id)!==2);pan.append(h('h3',{},'Side quests ',h('small',{},open.length+' open')),h('button',{on:{click:()=>go('todo')}},'Open the To write list ▶'))}
 if(qPanel==='map'){const tot=C.reduce((a,c)=>[a[0]+chProg(c).d,a[1]+c.f.length],[0,0]);pan.append(h('h3',{},'Campaign queue ',h('small',{},tot[0]+'/'+tot[1]+' lines · sent-back chapters sit at the bottom')),h('span',{className:'qbar'},h('i',{style:{width:(100*tot[0]/Math.max(1,tot[1]))+'%'}})));
  const map=h('div',{className:'qmap'});qOrder().forEach(u=>{const c=qCh(u),pr=chProg(c),cf=q.conf[u];map.append(h('button',{className:'qch'+(cf?' full':pr.d?' part':'')+(c.boss.mega?' mega':'')+(c.boss.fin?' fin':''),on:{click:()=>{if(cf&&!confirm('This boss is already down. Reopen the chapter?'))return;if(cf)delete q.conf[u];const nx=qLineOrder(c).find(p=>!qDone(u,p));q.run={u,i:nx?c.f.indexOf(nx):0,prev:!nx,step:'read'};qSave();render()}}},
   h('b',{},c.n),h('span',{},c.t),h('i',{},h('em',{style:{width:Math.round((cf?1:pr.pct)*100)+'%'}})),h('small',{},cf?'★ '+c.boss.nm+' defeated':(c.boss.mega?'MEGA · ':c.boss.fin?'FINAL · ':'')+c.boss.nm+' · '+pr.d+'/'+pr.n)))});pan.append(map)}
 if(qPanel==='cards'){const pool=qPool(),got=new Set(q.cards),col=h('div',{className:'qcards'});[...pool].sort((a,b)=>(got.has(b.id)-got.has(a.id))||(b.r-a.r)).forEach(c=>col.append(qCard(c,got.has(c.id))));pan.append(h('h3',{},'Collection ',h('small',{},q.cards.length+'/'+pool.length+' cards')),col)}
 if(qPanel==='set'){pan.append(h('h3',{},'Settings'),h('label',{className:'tg'},h('input',{type:'checkbox',checked:!!q.sound,on:{change:e=>{q.sound=e.target.checked;qSave();qBeep(660)}}}),' Sound effects'),
  h('div',{className:'qrow'},h('input',{value:q.pet.name,maxLength:16,on:{change:e=>{q.pet.name=e.target.value.trim()||q.pet.name;qSave();qHud()}}}),h('button',{className:'mini',on:{click:()=>{if(confirm('Pick a different buddy? Your level and cards stay.')){q.pet=null;render()}}}},'Change buddy')),
  h('p',{className:'note'},'Every new word you type anywhere in the writer earns 1 XP. There is no streak to break: missed days just mean your buddy naps.'))}
 return box};
// ---------- header HUD ----------
function qHud(){const top=document.querySelector('.top');if(!top)return;let el=document.getElementById('qhud');
 if(!el){el=h('button',{id:'qhud',title:'Quest mode',on:{click:()=>go('quest')}});top.insertBefore(el,document.getElementById('save'))}
 const fb=document.getElementById('qforgebtn');if(fb)fb.style.display=tab==='quest'?'none':'';const q=Q(),L=lvlOf(q.xp);el.innerHTML='';el.append(q.pet?qPetCanvas(26):h('span',{className:'qegg'},'◓'),h('span',{className:'qlv'},'Lv '+L.l),h('span',{className:'qxpb'},h('i',{style:{width:Math.round(100*L.into/L.need)+'%'}})),h('span',{id:'qhudq',className:'qbang'}));qDailyCheck()}
// ---------- Word Forge: find words, suggest a line, spelling & grammar (asks Claude through the page) ----------
let qSample;const qSampleP=(async()=>{try{for(let i=0;i<200&&!(window.claude&&window.claude.use);i++)await new Promise(r=>setTimeout(r,100));qSample=window.claude?await window.claude.use('sample'):null}catch(e){qSample=null}return qSample})();
let qLastTA=null;document.addEventListener('focusin',e=>{if(e.target&&e.target.tagName==='TEXTAREA'&&e.target.dataset.k)qLastTA=e.target});
const QCOST=10;
function qUses(){const d=Qt();d.ai=d.ai||{find:0,sug:0,chk:0};return d.ai}
function qCanPay(kind){const u=qUses()[kind];if(u<1)return {free:true};const q=Q(),L=lvlOf(q.xp);return {free:false,ok:L.into>=QCOST}}
function qPay(kind){const c=qCanPay(kind);if(c.free){qUses()[kind]++;return true}if(!c.ok){alert('Not enough XP this level ('+QCOST+' needed). Write a few words first, or use it free again tomorrow.');return false}Q().xp-=QCOST;qUses()[kind]++;qSave();qHud();return true}
const qCostTag=kind=>qCanPay(kind).free?'free today':'-'+QCOST+' XP';
function qCtx(ta){if(!ta)return null;const [u,pj]=ta.dataset.k.split('|');let p;try{p=JSON.parse(pj)}catch(e){return null}
 const c=qChapters().find(x=>x.u===u),who=qWho(u,p),P=who?people().find(x=>namesOf(x).some(n=>n===who||n.split(' ').pop()===who)):null;
 return {u,p,label:qLabel(u,p),chapter:c?c.n+' '+c.t:u,orig:getP(U(u,O),p)||'',cur:ta.value,role:qRole(p),who,voice:P?(P.voice||P.notes||P.role||''):'',ta}}
function qInsert(ta,word){if(!ta)return;const s=ta.selectionStart??ta.value.length,e=ta.selectionEnd??s;const before=ta.value.slice(0,s),after=ta.value.slice(e);const pre=before&&!/\s$/.test(before)?' ':'',post=after&&!/^[\s.,;:!?]/.test(after)?' ':'';
 ta.value=before+pre+word+post+after;ta.focus();const pos=(before+pre+word).length;ta.setSelectionRange(pos,pos);ta.dispatchEvent(new Event('input',{bubbles:true}))}
function qReplace(ta,txt){if(!ta)return;ta.value=txt;ta.dispatchEvent(new Event('input',{bubbles:true}));ta.focus()}
const QSTYLE='Star Sovereign is a sci-fi strategy game read on a phone. House style: plain, concrete, short sentences, no purple prose, no clichés. The Vorrani are your side; the Thal are the rival power.';
function qLocalCheck(t){const F=[];const M={teh:'the',recieve:'receive',seperate:'separate',definately:'definitely',occured:'occurred',untill:'until',wich:'which',alot:'a lot',thier:'their',goverment:'government',enviroment:'environment',sucess:'success',tommorow:'tomorrow',begining:'beginning',beleive:'believe',arguement:'argument',calender:'calendar',existance:'existence',independant:'independent',neccessary:'necessary',occassion:'occasion',publically:'publicly',refered:'referred',truely:'truly',wierd:'weird',accross:'across',adress:'address',agressive:'aggressive',embarass:'embarrass',harrass:'harass',millenium:'millennium',noticable:'noticeable',persistant:'persistent',possesion:'possession',rythm:'rhythm',supercede:'supersede',threshhold:'threshold',tounge:'tongue',vaccuum:'vacuum',wether:'whether'};
 let out=t;out=out.replace(/\b(\w+)\s+\1\b/gi,(m,a)=>{F.push(`Doubled word: "${a} ${a}"`);return a});
 out=out.replace(/\b[A-Za-z]+\b/g,w=>{const r=M[w.toLowerCase()];if(r){F.push(`Spelling: ${w} → ${r}`);return w[0]===w[0].toUpperCase()?r[0].toUpperCase()+r.slice(1):r}return w});
 out=out.replace(/\ba ([aeiouAEIOU]\w+)/g,(m,w)=>/^(one|uni|use|eu|u[^n])/i.test(w)?m:(F.push(`"a ${w}" → "an ${w}"`),'an '+w));
 out=out.replace(/ {2,}/g,()=>{F.push('Double space');return ' '});out=out.replace(/\bi\b/g,()=>{F.push('"i" → "I"');return 'I'});
 out=out.replace(/([.!?]\s+)([a-z])/g,(m,a,b)=>{F.push('Capital after full stop');return a+b.toUpperCase()});out=out.replace(/\s+([,.;:!?])/g,(m,a)=>{F.push('Space before punctuation');return a});
 return {text:out,fixes:[...new Set(F)]}}
function qForge(mode){const ta=qLastTA&&qLastTA.isConnected?qLastTA:document.querySelector('.qline textarea');const C=qCtx(ta);
 const old=document.getElementById('qforge');if(old)old.remove();
 const panel=h('div',{id:'qforge'}),body=h('div',{className:'qfb'}),close=h('button',{className:'mini',on:{click:()=>panel.remove()}},'✕');
 const tabs=h('div',{className:'qft'});const T=[['find','🔎 Find a word'],['sug','✨ Suggest line'],['chk','✓ Spelling & grammar']];
 const show=m=>{tabs.querySelectorAll('button').forEach(b=>b.classList.toggle('on',b.dataset.m===m));body.innerHTML='';body.append(({find:qFindUI,sug:qSugUI,chk:qChkUI})[m](C))};
 T.forEach(([m,n])=>{const b=h('button',{on:{click:()=>show(m)}},n);b.dataset.m=m;tabs.append(b)});
 panel.append(h('div',{className:'qfh'},h('b',{},'Word Forge'),C?h('small',{},C.label):h('small',{},'tap into a text box first'),close),tabs,body);document.body.append(panel);show(mode||'find')}
function qAIoff(){return h('p',{className:'note'},'Claude isn\'t available on this page right now (it only works in the published writer, once you allow it).')}
function qFindUI(C){const box=h('div');const inp=h('input',{placeholder:'Describe it: "angry but quiet", "a ship falling apart", "stronger than walked"'}),res=h('div',{className:'qfres'}),btn=h('button',{className:'qgo'},'Find words ('+qCostTag('find')+')');
 const sel=C&&C.ta?C.ta.value.slice(C.ta.selectionStart,C.ta.selectionEnd).trim():'';if(sel)inp.value='stronger word for "'+sel+'"';
 const run=async()=>{const q=inp.value.trim();if(!q)return;const S=await qSampleP;if(!S){res.innerHTML='';res.append(qAIoff());return}if(!qPay('find'))return;btn.textContent='Find words ('+qCostTag('find')+')';res.innerHTML='';res.append(h('p',{className:'note'},'Searching…'));
  try{const out=await S.json(`${QSTYLE}\nThe writer wants words or short phrases for: "${q}".${C?`\nThey are editing this ${C.role} (${C.label}${C.who?', spoken by '+C.who:''}): "${C.cur}"`:''}\nReturn JSON: {"words":[{"w":"word or phrase","why":"6 words max on its shade of meaning"}]} with 8 options, strongest and most concrete first, fitting the game's tone. No archaic or flowery words.`,{modelTier:'quick'});
   res.innerHTML='';((out&&out.words)||[]).forEach(x=>res.append(h('button',{className:'qfw',on:{click:()=>{if(C&&C.ta)qInsert(C.ta,x.w);else navigator.clipboard&&navigator.clipboard.writeText(x.w)}}},h('b',{},x.w),h('small',{},x.why||''))));res.append(h('p',{className:'note'},C?'Tap a word to put it where your cursor is (or over your selection).':'Tap to copy.'))}
  catch(e){res.innerHTML='';res.append(h('p',{className:'note'},e&&e.code==='rate_limited'?'Too many asks. Try again in a minute.':'Couldn\'t get words: '+((e&&e.message)||'error')))}};
 btn.addEventListener('click',run);inp.addEventListener('keydown',e=>{if(e.key==='Enter')run()});box.append(inp,btn,res);return box}
function qSugUI(C){const box=h('div');if(!C){box.append(h('p',{className:'note'},'Tap into a line first, then open Suggest.'));return box}
 const how=h('input',{placeholder:'Optional: what should it do? ("darker", "shorter", "more like Ysk")'}),res=h('div',{className:'qfres'}),btn=h('button',{className:'qgo'},'Suggest 3 versions ('+qCostTag('sug')+')');
 btn.addEventListener('click',async()=>{const S=await qSampleP;if(!S){res.innerHTML='';res.append(qAIoff());return}if(!qPay('sug'))return;btn.textContent='Suggest 3 versions ('+qCostTag('sug')+')';res.innerHTML='';res.append(h('p',{className:'note'},'Writing…'));
  const rule={button:'A choice button: verb first, 6 words max, no full stop.',headline:'A news headline: present tense, 12 words max, no full stop.',chronicle:'A chronicle line: one past-tense sentence, history-book voice.',title:'A title: 2 to 5 words.',prose:'Narration shown on a phone: aim under 60 words.'}[C.role];
  try{const out=await S.json(`${QSTYLE}\nRewrite one line of the game. Chapter: ${C.chapter}. Slot: ${C.label}. ${rule}${C.who?`\nSpoken by ${C.who}. Their voice: ${C.voice}`:''}\nOriginal: "${C.orig}"\nWriter's current draft: "${C.cur}"${how.value.trim()?`\nWriter's request: ${how.value.trim()}`:''}\nKeep every story fact, name and number. Return JSON {"options":[{"text":"...","note":"8 words max: what this version does"}]} with 3 clearly different options.`,{modelTier:'default'});
   res.innerHTML='';((out&&out.options)||[]).forEach(o=>res.append(h('div',{className:'qfsug'},h('p',{},o.text),h('small',{},o.note||''),h('button',{className:'mini',on:{click:()=>{qReplace(C.ta,o.text);qPop(0,'Suggestion used. Make it yours!')}}},'Use this'))));res.append(h('p',{className:'note'},'Use one as a starting point, then make it yours.'))}
  catch(e){res.innerHTML='';res.append(h('p',{className:'note'},e&&e.code==='rate_limited'?'Too many asks. Try again in a minute.':'Couldn\'t get suggestions: '+((e&&e.message)||'error')))}});
 box.append(h('p',{className:'note'},'Current: “'+(C.cur||C.orig).slice(0,160)+'”'),how,btn,res);return box}
function qChkUI(C){const box=h('div');if(!C){box.append(h('p',{className:'note'},'Tap into a line first.'));return box}
 const res=h('div',{className:'qfres'});const loc=qLocalCheck(C.ta.value);
 const showFix=(text,fixes,src)=>{res.innerHTML='';if(!fixes.length||text===C.ta.value){res.append(h('p',{className:'qn ok'},'✓ No problems found'+(src?' ('+src+')':'')+'.'));return}
  res.append(h('ul',{},fixes.map(f=>h('li',{},f))),h('div',{className:'qfsug'},h('p',{},text),h('button',{className:'mini',on:{click:()=>{qReplace(C.ta,text);res.innerHTML='';res.append(h('p',{className:'qn ok'},'✓ Fixed.'))}}},'Apply fixes')))};
 showFix(loc.text,loc.fixes,'quick check');
 const btn=h('button',{className:'qgo',on:{click:async()=>{const S=await qSampleP;if(!S){res.append(qAIoff());return}res.innerHTML='';res.append(h('p',{className:'note'},'Checking…'));
  try{const out=await S.json(`Check this line from a sci-fi game for spelling, grammar and punctuation ONLY. Do not change style, word choice, names (${[...qCastNames()].slice(0,60).join(', ')}) or meaning. Line: "${C.ta.value}"\nReturn JSON {"text":"corrected line (identical if nothing is wrong)","fixes":["short description of each fix"]}.`,{modelTier:'quick'});showFix(out.text||C.ta.value,out.fixes||[],'deep check')}
  catch(e){res.innerHTML='';res.append(h('p',{className:'note'},'Deep check failed: '+((e&&e.message)||'error')))}}}},'Deep check with Claude (free)');
 box.append(btn,res);return box}
(function(){const b=h('button',{id:'qforgebtn',title:'Word Forge: find words, suggest a line, spelling & grammar',on:{mousedown:e=>e.preventDefault(),click:()=>qForge()}},'🔎');document.body.append(b)})();
