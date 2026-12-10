(()=>{
const L=window.LAB={};
const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]};
const P=(g,x,y,col,a)=>{if(a!=null)g.globalAlpha=a;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),1,1);g.globalAlpha=1};
const R=(g,x,y,w,h,col,a)=>{if(a!=null)g.globalAlpha=a;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));g.globalAlpha=1};
const rows=(g,rs,pal,ox,oy)=>rs.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch])P(g,ox+x,oy+y,pal[ch])}));
const hash=(x,y,k)=>{let h=(x*374761393+y*668265263+(k||0)*982451653)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295};
const vnoise=(x,y,k)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,s=t=>t*t*(3-2*t);
 const a=hash(xi,yi,k),b=hash(xi+1,yi,k),c=hash(xi,yi+1,k),d=hash(xi+1,yi+1,k);return (a+(b-a)*s(xf))*(1-s(yf))+(c+(d-c)*s(xf))*s(yf)};
const fbm=(x,y,k)=>vnoise(x,y,k)*.6+vnoise(x*2,y*2,k+7)*.3+vnoise(x*4,y*4,k+13)*.1;
const BAYER=[[0,2],[3,1]];const dith=(x,y,v)=>v>(BAYER[y&1][x&1]+.5)/4;
const url=c=>c.toDataURL();

// ---------- 1 ships ----------
const OLD=["aa.........",".aab.......",".abbbb.....","aabbbbbbcc.",".abbbb.....",".aab.......","aa........."];
const SHIPS={
 vorrani:{rows:[".aa......aa..","..abb...abbcc","..abbbbbbba..","eabbddddbba..","..abbbbbbba..","..abb...abbcc",".aa......aa.."],pal:{a:'#3a0e10',b:'#c25a3c',d:'#ff9a3c',c:'#ffd27a'},eng:['#ffd27a','#ff9a3c']},
 celest:{rows:["...a.........","..abb........","aabbbbbbbbbcc","eabdddddbbbbc","aabbbbbbbbbcc","..abb........","...a........."],pal:{a:'#2a2448',b:'#c9b6ff',d:'#ffd166',c:'#f4ecd0'},eng:['#fff4d0','#c9b6ff']},
 kethari:{rows:["..a.a........","aaaaaaaaa....","abbbbbbbaaa..","eabbccbdddbac","abbbbbbbaaa..","aaaaaaaaa....","..a.a........"],pal:{a:'#2f5a96',b:'#8fd3ff',d:'#9fd8ff',c:'#ffffff'},eng:['#ffd166','#ff9a3c']},
 thal:{rows:["....aaaa.....","..aabbbbaa...",".abbbbbbbba..","eabbbdbbbbbc.",".abbbbbbbba..","..aabbbbaa...","....aaaa....."],pal:{a:'#1e3330',b:'#7fe0a8',d:'#ffd166',c:'#8fe0c0'},eng:['#8fe0c0','#7fe0a8']}
};
L.shipsBefore=()=>{const[c,g]=C(64,14);rows(g,OLD,{a:'#2f5a96',b:'#9fd8ff',c:'#ffffff'},6,4);rows(g,OLD,{a:'#1e5a3c',b:'#7fe0a8',c:'#ffffff'},38,4);return url(c)};
L.shipsAfter=f=>{const[c,g]=C(64,26);let i=0;for(const k of ['vorrani','celest','kethari','thal']){const s=SHIPS[k];const ox=(i%2)*32+8,oy=Math.floor(i/2)*13+3;
 rows(g,s.rows,Object.assign({},s.pal,{e:s.eng[(f+i)&1]}),ox,oy);i++}return url(c)};

// ---------- 2 planet (+station) ----------
const shadeHex=(h,k)=>{const n=parseInt(h.slice(1),16);const r=Math.min(255,Math.round((n>>16)*k)),gg=Math.min(255,Math.round(((n>>8)&255)*k)),b=Math.min(255,Math.round((n&255)*k));return '#'+((1<<24)|(r<<16)|(gg<<8)|b).toString(16).slice(1)};
L.planetBefore=()=>{const Rr=10,[c,g]=C(28,28),base='#c97a4a';for(let y=-Rr;y<=Rr;y++)for(let x=-Rr;x<=Rr;x++){if(x*x+y*y>Rr*Rr)continue;
 const lit=(x+y)<-Rr*0.4?1.25:(x+y)>Rr*0.6?0.65:1;const band=Math.abs(y-Math.round(Rr/3))<1?0.88:1;P(g,14+x,14+y,shadeHex(base,lit*band))}return url(c)};
L.planetAfter=f=>{const Rr=10,[c,g]=C(28,28);const OC=['#0a1020','#1b2547','#2f5a96','#8fd3ff'],LA=['#1e3330','#1e5a3c','#7fe0a8','#e8f4c8'];
 for(let y=-Rr;y<=Rr;y++)for(let x=-Rr;x<=Rr;x++){const d2=x*x+y*y;if(d2>Rr*Rr)continue;const z=Math.sqrt(Rr*Rr-d2)/Rr;
  const l=(-x*0.6-y*0.6)/Rr*0.8+z*0.55;const land=fbm((x+20)/5,(y+20)/5,3)>.52;const ramp=land?LA:OC;
  let idx=l>0.75?3:l>0.38?2:l>0.05?1:0;if(idx<3&&dith(x+40,y+40,(l-[0.05,0.38,0.75][idx])*6+.5)&&l>-.1)idx=Math.min(3,idx+(hash(x,y,9)>.5?1:0));
  let col=ramp[Math.max(0,idx)];
  if(l<0.05&&land&&hash(x,y,4)>0.7)col=(hash(x,y,5+f)>.35)?'#ffd166':'#c9a04a';
  if(d2>(Rr-1)*(Rr-1)&&l>0.5)col=land?'#e8f4c8':'#9fd8ff';
  P(g,14+x,14+y,col)}
 const N=8,a=(f/N)*Math.PI*2,sx=14+Math.cos(a)*13,sy=14+Math.sin(a)*4;const behind=Math.sin(a)<0&&Math.abs(Math.cos(a)*13)<Rr;
 if(!behind){R(g,sx-1,sy,3,1,'#8f98b8');P(g,sx,sy-1,'#ffffff');P(g,sx+(f%2?1:-1),sy+1,f%2?'#ffd166':'#ff4d4d')}
 return url(c)};

// ---------- 3 emblems ----------
const EMB={
 vorrani:{col:'#ff9a3c',sh:'#3a0e10',g:["................","..#..........#..",".##..........##.",".#....####....#.","##...######...##","#...########...#","#..####..####..#","#..###.##.###..#","##.###.##.###.##",".#.####..####.#.",".##.########.##.","..#..######..#..","......####......",".....#....#.....","....##....##....","................"]},
 celest:{col:'#c9b6ff',sh:'#2a2448',hi:'#ffd166',g:["................","..#....##....#..","..##..####..##..","..############..","...##########...","................",".......##.......","......####......","..############..","....########....",".....######.....","....###..###....","...##......##...","..#..........#..","................","................"]},
 kethari:{col:'#8fd3ff',sh:'#2f5a96',g:["................",".....######.....","...##......##...","..#..######..#..",".#..##....##..#.",".#.##..##..##.#.","#..#..####..#..#","#..#..####..#..#",".#.##..##..##.#.",".#..##....##..#.","..#..######..#..","...##......##...",".....######.....","................","................","................"]},
 thal:{col:'#7fe0a8',sh:'#1e3330',g:["................",".......##.......","......#..#......",".....######.....","....##....##....","...##.####.##...","...#.######.#...","...#.##..##.#...","...#.######.#...","...##.####.##...","....##....##....",".....######.....","......#..#......",".......##.......","................","................"]}
};
L.emblem=k=>{const[c,g]=C(17,17);if(k==='unmade'){const pts=[];for(let i=0;i<64;i++){const a=i/64*Math.PI*2;if((a>0.5&&a<1.1)||(a>3.3&&a<3.7))continue;const r=6.3+((hash(i,1,7)>.8)?1:0);pts.push([Math.round(8+Math.cos(a)*r),Math.round(8+Math.sin(a)*r)])}
  [[10,3],[12,4],[3,11],[2,13],[8,8],[7,8],[8,7]].forEach(p=>pts.push(p));pts.forEach(([x,y])=>P(g,x+1,y+1,'#3a1a52'));pts.forEach(([x,y])=>P(g,x,y,'#c58bff'));return url(c)}
 const e=EMB[k];e.g.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='#')P(g,x+1,y+1,e.sh)}));e.g.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='#')P(g,x,y,(e.hi&&y<5)?e.hi:e.col)}));return url(c)};

// ---------- 4 buildings ----------
L.buildAfter=f=>{const W=110,H=40,[c,g]=C(W,H);
 for(let x=0;x<W;x++){const top=30+Math.round(Math.pow((x-W/2)/(W/2),2)*4);for(let y=top;y<H;y++)P(g,x,y,y===top?'#7fe0a8':(y-top<3?'#1e5a3c':'#1e3330'))}
 const gy=x=>30+Math.round(Math.pow((x-W/2)/(W/2),2)*4);
 // dome
 let bx=8,by=gy(bx+6);R(g,bx,by-2,13,2,'#8a6a34');R(g,bx,by-2,13,1,'#e8c468');for(let y=-6;y<=0;y++)for(let x=-6;x<=6;x++)if(x*x+y*y<=36){P(g,bx+6+x,by-3+y,(x*x+y*y>25)?'#2f5a96':(x<-1&&y<-2?'#ffffff':'#8fd3ff'),(x*x+y*y>25)?1:.85)}
 P(g,bx+3,by-6,'#ffd166');P(g,bx+8,by-5,'#ffd166');
 // spire
 bx=28;by=gy(bx+3);R(g,bx,by-2,7,2,'#8a6a34');R(g,bx+1,by-14,5,12,'#2c355c');R(g,bx+2,by-20,3,6,'#8f98b8');P(g,bx+3,by-22,'#8f98b8');R(g,bx+2,by-14,1,12,'#8f98b8');
 for(let i=0;i<3;i++)P(g,bx+4,by-12+i*4,'#ffd166');P(g,bx+3,by-23,f%2?'#ff4d4d':'#ffd27a');
 // shipyard gantry with ship
 bx=42;by=gy(bx+9);R(g,bx,by-2,19,2,'#8a6a34');R(g,bx+1,by-14,2,12,'#8f98b8');R(g,bx+16,by-14,2,12,'#8f98b8');R(g,bx+1,by-15,17,2,'#c9a04a');
 for(let i=0;i<4;i++)P(g,bx+4+i*4,by-13,'#2c355c');rows(g,SHIPS.kethari.rows,Object.assign({},SHIPS.kethari.pal,{e:'#2c355c'}),bx+3,by-10);if(f%2)P(g,bx+9,by-12,'#ffffff');
 // shield pylon with hex shimmer
 bx=68;by=gy(bx+4);R(g,bx,by-2,9,2,'#8a6a34');R(g,bx+3,by-12,3,10,'#1e5a3c');R(g,bx+2,by-13,5,2,'#7fe0a8');P(g,bx+4,by-14,'#ffffff');
 for(let a=0;a<28;a++){const t=Math.PI*(0.9+a/28*1.2),r=12;const x=bx+4+Math.cos(t)*r,y=by-6+Math.sin(t)*r;if(((a+f*2)%5)<3)P(g,x,y,'#8fe0c0',.75)}
 // lance battery
 bx=88;by=gy(bx+6);R(g,bx,by-2,13,2,'#8a6a34');R(g,bx+2,by-7,9,5,'#6a3a2c');R(g,bx+2,by-7,9,1,'#c25a3c');
 for(let i=0;i<9;i++)R(g,bx+6+i,by-8-i,2,2,i<2?'#c25a3c':'#8f98b8');P(g,bx+15,by-17,f%2?'#ffd27a':'#ff9a3c');
 return url(c)};

// ---------- 5 resource icons ----------
const RES=[
 ['Food',{y:'#ffd166',g:'#7fe0a8'},["..y.y..",".yyyyy.","..yyy..","...g...","..ggg..",".g.g.g.","...g..."]],
 ['Water',{b:'#8fd3ff',w:'#ffffff',d:'#2f5a96'},["...b...","..bbb..",".bbbbb.",".wbbbb.",".wbbbd.","..ddd..","......."]],
 ['Ore',{o:'#8f98b8',d:'#2c355c',y:'#ffd166'},[".......","..ooo..",".oyood.","ooooyod","oyooood",".ddddd.","......."]],
 ['Fuel',{f:'#ff9a3c',c:'#ffd27a',r:'#c25a3c'},["...f...","..ff...","..fff..",".ffcff.",".fcccf.","..rrr..","......."]],
 ['Crystal',{c:'#c9b6ff',w:'#ffffff',d:'#2a2448'},["...c...","..wcc..",".wcccc.","ccccccc",".cccccd","..ccd..","...d..."]],
 ['Plasma',{p:'#c58bff',w:'#ffffff',d:'#3a1a52'},["..p.p..",".ppppp.","ppwwppp","pwwwppd","ppwppdd",".ppddd.","..d.d.."]],
 ['Spice',{s:'#ffb347',r:'#c25a3c',y:'#ffd27a'},[".......","...y...","..sys..",".sssss.","srssrss",".rsrsr.","......."]],
 ['Alloy',{a:'#9fd8ff',w:'#ffffff',d:'#2f5a96'},[".......","..wwww.",".aaaaa.","aaaaad.","adddd..","......."," ......"]],
 ['Relics',{t:'#d9cfae',y:'#ffd166',d:'#6a3a2c'},[".ttttt.","tdtttdt","ttyytt.","tyttyt.","ttyytt.","tdtttdt",".ttttt."]]
];
L.resAfter=()=>{const[c,g]=C(9*10,9);RES.forEach(([n,pal,rs],i)=>rows(g,rs,pal,i*10+1,1));return url(c)};
L.resNames=()=>RES.map(r=>r[0]);

// ---------- 6 tech icons ----------
const TECH=[
 ['Gunnery','#ff9a3c','#3a0e10',[".........",".........","##.......","######...","######.**","######...","##.......",".........","........."],3],
 ['Hull','#8fd3ff','#2f5a96',["..#####..",".#######.","##.###.##","#########","##.###.##",".#######.","..#####..","...###...","....#...."],2],
 ['Siege','#ffd166','#8a6a34',["#.#.#.#..","#######..",".#####...",".#.#.#...",".#####...",".#####.**",".#####*.*","#######..","........."],1],
 ['Evasion','#7fe0a8','#1e3330',["......#..",".....##..","....###..","#..####..",".######..","..###....",".##......","##.......","........."],2]
];
L.techAfter=()=>{const[c,g]=C(4*16,17);TECH.forEach(([n,col,dark,gl,tier],i)=>{const ox=i*16;
 R(g,ox+1,0,13,1,col);R(g,ox+1,14,13,1,dark);R(g,ox,1,1,13,col);R(g,ox+14,1,1,13,dark);R(g,ox+1,1,13,13,'#0a1020');
 gl.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='#')P(g,ox+3+x,2+y,col);if(ch==='*')P(g,ox+3+x,2+y,'#ffffff')}));
 for(let t=0;t<3;t++)R(g,ox+3+t*4,16,3,1,t<tier?col:'#2c355c')});return url(c)};
L.techNames=()=>TECH.map(t=>t[0]+' '+['I','II','III'][t[4]-1]);

// ---------- 7 explosions ----------
L.boomBefore=t=>{const[c,g]=C(80,80);const x=38,y=38;const p=Math.min(1,t/0.9);const op=p<.5?p*2:(1-p)*2;
 for(let i=0;i<10;i++){const a=i*36*Math.PI/180,d=14+(i%3)*6;g.globalAlpha=Math.max(0,op);g.fillStyle=i%2?'#ffd166':'#ff6b4a';g.fillRect(Math.round(x+Math.cos(a)*d*p),Math.round(y+Math.sin(a)*d*p),4,4)}g.globalAlpha=1;return url(c)};
L.boomAfter=f=>{const[c,g]=C(40,40),cx=20,cy=20;const N=10,p=f/(N-1);
 const rad=f===0?3:Math.min(12,3+f*3);const fire=['#fff0a0','#ffb347','#e0502a','#5a1410'];
 for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){const d=Math.sqrt(x*x+y*y);const n=fbm((x+40)/4,(y+40)/4,f>4?11:5)*5-2.5;const rr=rad+n;
  if(f<=4){if(d>rr)continue;const k=d/Math.max(1,rr);let i=k<.3-f*.05?0:k<.55?1:k<.8?2:3;if(f>=3&&i===0)i=1;if(dith(x+40,y+40,(k*4)%1)&&i<3)i++;
   P(g,cx+x,cy+y,f===0&&k<.6?'#ffffff':fire[i])}
  else{const sm=rr+1-(f-5)*0.5;if(d>sm||d<sm-5-(f-4))continue;const v=fbm((x+60)/3,(y+60)/3,f);if(v<.35+(f-5)*.07)continue;P(g,cx+x,cy+y-(f-4),v>.6?'#8f98b8':'#2c355c',Math.max(.2,1-(f-5)*.18))}}
 for(let i=0;i<8;i++){const a=i*0.785+0.3,d=4+f*2.6;if(f<1||f>8)continue;P(g,cx+Math.cos(a)*d,cy+Math.sin(a)*d,f<5?'#ffd166':'#ff9a3c',1-p*.8);if(f<4)P(g,cx+Math.cos(a)*(d-1),cy+Math.sin(a)*(d-1),'#fff0a0',.6)}
 return url(c)};

// ---------- 10 background ----------
L.bgAfter=(f,bg)=>{const W=200,H=140,[c,g]=C(W,H);R(g,0,0,W,H,bg);
 for(let y=0;y<H;y++)for(let x=0;x<W;x++){const xx=x+f*0.25;const v=fbm(xx/28,y/22,21);const w=fbm(xx/16+5,y/16,33);
  if(v>.58&&dith(x,y,(v-.58)*5))P(g,x,y,'#1b2547');if(v>.66&&dith(x,y,(v-.66)*6))P(g,x,y,'#2c355c');
  if(w>.68&&v>.5&&dith(x+1,y,(w-.68)*6))P(g,x,y,'#3a1a52',.8)}
 for(let i=0;i<120;i++){const L1=i%3;const sp=[0.5,1,2][L1];let x=(hash(i,1,1)*W-f*sp)%W;if(x<0)x+=W;const y=Math.floor(hash(i,2,1)*H);
  if(L1===0)P(g,x,y,'#2c355c');else if(L1===1){const tw=hash(i,f>>1,3)>.85;P(g,x,y,tw?'#ffffff':'#9aa6d6');if(tw){P(g,x-1,y,'#9aa6d6',.6);P(g,x+1,y,'#9aa6d6',.6);P(g,x,y-1,'#9aa6d6',.6);P(g,x,y+1,'#9aa6d6',.6)}}
  else if(i%9===2){R(g,x,y,2,1,'#ffe9a8');P(g,x+2,y,'#ffe9a8',.4)}}
 return url(c)};
})();
