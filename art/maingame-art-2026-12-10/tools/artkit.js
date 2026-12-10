// ---- MAIN-GAME ART KIT (alex-2026-12-10): approved previews #4 buildings, #5 resource icons, #6 tech icons, #7 explosions. Looks only, no balance changes.
const ARTK=(()=>{const K={},cache={};
 const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]};
 const P=(g,x,y,col,a)=>{if(a!=null)g.globalAlpha=a;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),1,1);g.globalAlpha=1};
 const R=(g,x,y,w,h,col,a)=>{if(a!=null)g.globalAlpha=a;g.fillStyle=col;g.fillRect(Math.round(x),Math.round(y),Math.round(w),Math.round(h));g.globalAlpha=1};
 const rows=(g,rs,pal,ox,oy)=>rs.forEach((r,y)=>[...r].forEach((ch,x)=>{if(pal[ch])P(g,ox+x,oy+y,pal[ch])}));
 const memo=(k,fn)=>cache[k]||(cache[k]=fn());
 const hash=(x,y,k)=>{let h=(x*374761393+y*668265263+(k||0)*982451653)|0;h=(h^(h>>>13))*1274126177|0;return ((h^(h>>>16))>>>0)/4294967295};
 const vn=(x,y,k)=>{const xi=Math.floor(x),yi=Math.floor(y),xf=x-xi,yf=y-yi,s=t=>t*t*(3-2*t);const a=hash(xi,yi,k),b=hash(xi+1,yi,k),c=hash(xi,yi+1,k),d=hash(xi+1,yi+1,k);return (a+(b-a)*s(xf))*(1-s(yf))+(c+(d-c)*s(xf))*s(yf)};
 const fbm=(x,y,k)=>vn(x,y,k)*.6+vn(x*2,y*2,k+7)*.3+vn(x*4,y*4,k+13)*.1;
 const BAY=[[0,2],[3,1]],dith=(x,y,v)=>v>(BAY[y&1][x&1]+.5)/4;
 // #5 resource icons, 7x7
 const RES={food:[{y:'#ffd166',g:'#7fe0a8'},["..y.y..",".yyyyy.","..yyy..","...g...","..ggg..",".g.g.g.","...g..."]],
  water:[{b:'#8fd3ff',w:'#ffffff',d:'#2f5a96'},["...b...","..bbb..",".bbbbb.",".wbbbb.",".wbbbd.","..ddd..","......."]],
  ore:[{o:'#8f98b8',d:'#2c355c',y:'#ffd166'},[".......","..ooo..",".oyood.","ooooyod","oyooood",".ddddd.","......."]],
  fuel:[{f:'#ff9a3c',c:'#ffd27a',r:'#c25a3c'},["...f...","..ff...","..fff..",".ffcff.",".fcccf.","..rrr..","......."]],
  crystal:[{c:'#c9b6ff',w:'#ffffff',d:'#2a2448'},["...c...","..wcc..",".wcccc.","ccccccc",".cccccd","..ccd..","...d..."]],
  plasma:[{p:'#c58bff',w:'#ffffff',d:'#3a1a52'},["..p.p..",".ppppp.","ppwwppp","pwwwppd","ppwppdd",".ppddd.","..d.d.."]],
  spice:[{s:'#ffb347',r:'#c25a3c',y:'#ffd27a'},[".......","...y...","..sys..",".sssss.","srssrss",".rsrsr.","......."]],
  alloy:[{a:'#9fd8ff',w:'#ffffff',d:'#2f5a96'},[".......","..wwww.",".aaaaa.","aaaaad.","adddd..",".......","......."]],
  relic:[{t:'#d9cfae',y:'#ffd166',d:'#6a3a2c'},[".ttttt.","tdtttdt","ttyytt.","tyttyt.","ttyytt.","tdtttdt",".ttttt."]]};
 K.res=r=>RES[r]?memo('r'+r,()=>{const[c,g]=C(7,7);rows(g,RES[r][1],RES[r][0],0,0);return c.toDataURL()}):null;
 // #6 tech icons for the general's upgrades (frame + glyph + level notches)
 const TECH={atk:['#ff9a3c','#3a0e10',[".........",".........","##.......","######...","######.**","######...","##.......",".........","........."]],
  siege:['#ffd166','#8a6a34',["#.#.#.#..","#######..",".#####...",".#.#.#...",".#####...",".#####.**",".#####*.*","#######..","........."]],
  guard:['#7fe0a8','#1e3330',["......#..",".....##..","....###..","#..####..",".######..","..###....",".##......","##.......","........."]]};
 K.tech=(k,lv)=>TECH[k]?memo('t'+k+lv,()=>{const[col,dark,gl]=TECH[k],[c,g]=C(15,17);
  R(g,1,0,13,1,col);R(g,1,14,13,1,dark);R(g,0,1,1,13,col);R(g,14,1,1,13,dark);R(g,1,1,13,13,'#0a1020');
  gl.forEach((r,y)=>[...r].forEach((ch,x)=>{if(ch==='#')P(g,3+x,2+y,col);if(ch==='*')P(g,3+x,2+y,'#ffffff')}));
  for(let t=0;t<3;t++)R(g,1+t*5,16,3,1,t<lv?col:'#2c355c');return c.toDataURL()}):null;
 // #4 building tiles, 16x16, 4-frame strip (64x16)
 const gr=g=>{R(g,0,14,16,2,'#2c355c');R(g,0,14,16,1,'#5b6380')};
 const B={farm:(g,f)=>{gr(g);for(let y=0;y<8;y++)for(let x=-7;x<=7;x++){if(x*x/49+y*y/64>1)continue;const e=x*x/49+y*y/64>.7;P(g,8+x,13-y,e?'#2f5a96':'#8fd3ff',e?1:.45)}for(let r=0;r<3;r++)for(let x=-5+r;x<=5-r;x+=2)P(g,8+x,13-r*2,(x+r+f)%4===0?'#ffd166':'#7fe0a8');P(g,5,8,'#ffffff')},
  pure:(g,f)=>{gr(g);R(g,2,5,7,9,'#2f5a96');R(g,3,6,5,7,'#8fd3ff');R(g,3,6,5,1,'#ffffff');R(g,2,4,7,1,'#8f98b8');R(g,9,9,5,2,'#8f98b8');R(g,12,11,2,3,'#8f98b8');P(g,13,12+(f%2),'#8fd3ff');const lv=8+(f>>1);R(g,3,lv,5,13-lv,'#2f5a96',.6)},
  mine:(g,f)=>{gr(g);R(g,3,3,1,11,'#8f98b8');R(g,9,3,1,11,'#8f98b8');R(g,3,3,7,1,'#c9a04a');for(let i=0;i<5;i++){P(g,4+i,4+i,'#5b6380');P(g,8-i,4+i,'#5b6380')}const sp=[[0,-1],[1,0],[0,1],[-1,0]][f%4];P(g,6,2,'#ffd166');P(g,6+sp[0],2+sp[1],'#ffffff');R(g,10,11,5,2,'#6a3a2c');P(g,11,10,'#ffd166');P(g,13,10,'#8f98b8');P(g,11,13,'#2c355c');P(g,13,13,'#2c355c')},
  ext:(g,f)=>{gr(g);R(g,1,8,10,6,'#6a3a2c');R(g,1,8,10,1,'#c25a3c');for(let i=0;i<3;i++){R(g,1+i*3,6,3,2,'#6a3a2c');P(g,3+i*3,6,'#c25a3c')}R(g,11,3,3,11,'#3a0e10');R(g,11,3,3,1,'#c25a3c');R(g,4,10,4,3,f%2?'#ffd166':'#ff9a3c');const sy=2-(f%4);P(g,12,sy+1,'#8f98b8',.8);P(g,13-(f%2),sy,'#5b6380',.6)},
  guns:(g,f)=>{for(let x=0;x<16;x++){const y=14-Math.round(Math.sqrt(Math.max(0,64-(x-8)*(x-8)))/4);R(g,x,y,1,16-y,'#1e5a3c');P(g,x,y,'#7fe0a8')}R(g,3,6,10,2,'#8f98b8');R(g,3,6,10,1,'#e8ecff');R(g,5,4,2,2,'#5b6380');R(g,10,4,2,2,'#5b6380');P(g,7,3,'#8f98b8');P(g,8,2,'#8f98b8');P(g,12,3,'#8f98b8');P(g,13,2,'#8f98b8');if(f%2){P(g,9,1,'#ffd27a');P(g,14,1,'#ffd27a')}P(g,2,7,f%2?'#ff4d4d':'#5b6380');P(g,13,7,f%2?'#5b6380':'#ff4d4d')},
  shield:(g,f)=>{gr(g);R(g,7,6,2,8,'#1e5a3c');R(g,6,5,4,1,'#7fe0a8');P(g,7,4,'#ffffff');P(g,8,4,'#8fe0c0');for(let a=0;a<36;a++){const t=Math.PI*(1+a/36);if(((a+f*3)%6)<3)P(g,8+Math.cos(t)*7.5,14+Math.sin(t)*11,'#8fe0c0',.85)}},
  moon:(g,f)=>{for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){if(x*x+y*y>36)continue;P(g,8+x,8+y,(x+y)<-3?'#c3c9de':(x+y)>4?'#2c355c':'#8f98b8')}R(g,2,7,12,2,'#5b6380');R(g,2,7,12,1,'#c3c9de');P(g,5,4,'#2c355c');P(g,11,11,'#2c355c');for(const[x,y] of [[4,8],[8,8],[12,8]])P(g,x,y,(x/4+f)%3===0?'#ff4d4d':'#3a0e10')},
  yard:(g,f)=>{gr(g);R(g,1,3,1,11,'#8f98b8');R(g,14,3,1,11,'#8f98b8');R(g,1,2,14,1,'#c9a04a');for(let i=0;i<4;i++)P(g,3+i*3,3,'#2c355c');R(g,3,8,9,3,'#4f8fbf');R(g,4,7,4,1,'#9fd8ff');R(g,12,9,2,1,'#ffffff');R(g,3,9,1,1,'#2c355c');const wx=4+(f%4)*2;P(g,wx,6,'#ffffff');P(g,wx,5,'#ffd166')},
  lab:(g,f)=>{gr(g);R(g,5,5,6,9,'#2a2448');R(g,5,5,6,1,'#c9b6ff');for(let r=0;r<3;r++)for(let c=0;c<2;c++)P(g,6+c*3,7+r*2,((r+c+f)%3)?'#c9b6ff':'#ffd166');R(g,7,3,2,2,'#8f98b8');P(g,6,2,'#c3c9de');P(g,9,1,'#c3c9de');P(g,10,0,'#c3c9de');P(g,8,0,f%2?'#ff4d4d':'#3a0e10')}};
 K.bstrip=k=>B[k]?memo('b'+k,()=>{const[c,g]=C(64,16);for(let f=0;f<4;f++){const[c2,g2]=C(16,16);B[k](g2,f);g.drawImage(c2,f*16,0)}return c.toDataURL()}):null;
 K.btile=(k,cls)=>{const u=K.bstrip(k);return u?`<i class="btile${cls?' '+cls:''}" style="background-image:url(${u})" aria-hidden="true"></i>`:''};
 // #7 explosion frames, 40x40 (shown at 80x80 in battle scenes)
 K.boomF=f=>memo('x'+f,()=>{const[c,g]=C(40,40),cx=20,cy=20,p=f/9,rad=f===0?3:Math.min(12,3+f*3),fire=['#fff0a0','#ffb347','#e0502a','#5a1410'];
  for(let y=-16;y<=16;y++)for(let x=-16;x<=16;x++){const d=Math.sqrt(x*x+y*y),n=fbm((x+40)/4,(y+40)/4,f>4?11:5)*5-2.5,rr=rad+n;
   if(f<=4){if(d>rr)continue;const k=d/Math.max(1,rr);let i=k<.3-f*.05?0:k<.55?1:k<.8?2:3;if(f>=3&&i===0)i=1;if(dith(x+40,y+40,(k*4)%1)&&i<3)i++;P(g,cx+x,cy+y,f===0&&k<.6?'#ffffff':fire[i])}
   else{const sm=rr+1-(f-5)*.5;if(d>sm||d<sm-5-(f-4))continue;const v=fbm((x+60)/3,(y+60)/3,f);if(v<.35+(f-5)*.07)continue;P(g,cx+x,cy+y-(f-4),v>.6?'#8f98b8':'#2c355c',Math.max(.2,1-(f-5)*.18))}}
  for(let i=0;i<8;i++){const a=i*.785+.3,d=4+f*2.6;if(f<1||f>8)continue;P(g,cx+Math.cos(a)*d,cy+Math.sin(a)*d,f<5?'#ffd166':'#ff9a3c',1-p*.8);if(f<4)P(g,cx+Math.cos(a)*(d-1),cy+Math.sin(a)*(d-1),'#fff0a0',.6)}
  return c.toDataURL()});
 // one shared set of frames in the page, so each explosion is 10 small <use> tags, not 10 copies of the pictures
 K.ensureDefs=()=>{if(document.getElementById('artkboom'))return;const s=document.createElementNS('http://www.w3.org/2000/svg','svg');s.setAttribute('id','artkboom');s.setAttribute('width','0');s.setAttribute('height','0');s.setAttribute('aria-hidden','true');s.style.position='absolute';
  let d='<defs>';for(let f=0;f<10;f++)d+=`<image id="artkb${f}" href="${K.boomF(f)}" width="80" height="80" style="image-rendering:pixelated" preserveAspectRatio="none"/>`;s.innerHTML=d+'</defs>';(document.body||document.documentElement).appendChild(s)};
 return K})();
// #7: same signature and timing as before (starts at 'at', 0.9 s, rep = loop); col is no longer used (fire ramp).
function boom(x,y,at,col,rep){ARTK.ensureDefs();let o='';const r=rep?'repeatCount="indefinite"':'fill="freeze"';
 for(let f=0;f<10;f++){const v=f===0?'values="1;0" keyTimes="0;0.1"':`values="0;1;0" keyTimes="0;${f/10};${(f+1)/10}"`;
  o+=`<use href="#artkb${f}" x="${x-38}" y="${y-38}" opacity="0"><animate attributeName="opacity" calcMode="discrete" ${v} dur=".9s" begin="${at}s" ${r}/></use>`}return o}
