// Building tiles for preview #4 (16x16 pixel art, 4 animation frames). Same palette as the game.
(()=>{
const L=window.LAB2={};
const C=(w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;const g=c.getContext('2d');g.imageSmoothingEnabled=false;return [c,g]};
const P=(g,x,y,col,a)=>{if(a!=null)g.globalAlpha=a;g.fillStyle=col;g.fillRect(x|0,y|0,1,1);g.globalAlpha=1};
const R=(g,x,y,w,h,col,a)=>{if(a!=null)g.globalAlpha=a;g.fillStyle=col;g.fillRect(x|0,y|0,w|0,h|0);g.globalAlpha=1};
const ground=g=>{R(g,0,14,16,2,'#2c355c');R(g,0,14,16,1,'#5b6380')};
const T={
 farm:(g,f)=>{ground(g);// greenhouse dome with crop rows
  for(let y=0;y<8;y++)for(let x=-7;x<=7;x++){if(x*x/49+y*y/64>1)continue;const yy=13-y;const edge=x*x/49+y*y/64>.7;P(g,8+x,yy,edge?'#2f5a96':'#8fd3ff',edge?1:.45)}
  for(let r=0;r<3;r++)for(let x=-5+r;x<=5-r;x+=2)P(g,8+x,13-r*2,(x+r+f)%4===0?'#ffd166':'#7fe0a8');P(g,5,8,'#ffffff')},
 pure:(g,f)=>{ground(g);// water tank + pipe + drip
  R(g,2,5,7,9,'#2f5a96');R(g,3,6,5,7,'#8fd3ff');R(g,3,6,5,1,'#ffffff');R(g,2,4,7,1,'#8f98b8');
  R(g,9,9,5,2,'#8f98b8');R(g,12,11,2,3,'#8f98b8');P(g,13,12+(f%2),'#8fd3ff');const lv=8+(f>>1);R(g,3,lv,5,13-lv,'#2f5a96',.6)},
 mine:(g,f)=>{ground(g);// headframe tower with turning wheel and ore cart
  R(g,3,3,1,11,'#8f98b8');R(g,9,3,1,11,'#8f98b8');R(g,3,3,7,1,'#c9a04a');for(let i=0;i<5;i++){P(g,4+i,4+i,'#5b6380');P(g,8-i,4+i,'#5b6380')}
  const sp=[[0,-1],[1,0],[0,1],[-1,0]][f%4];P(g,6,2,'#ffd166');P(g,6+sp[0],2+sp[1],'#ffffff');
  R(g,10,11,5,2,'#6a3a2c');P(g,11,10,'#ffd166');P(g,13,10,'#8f98b8');P(g,11,13,'#2c355c');P(g,13,13,'#2c355c')},
 works:(g,f)=>{ground(g);// factory with chimney, glowing furnace, smoke
  R(g,1,8,10,6,'#6a3a2c');R(g,1,8,10,1,'#c25a3c');for(let i=0;i<3;i++){R(g,1+i*3,6,3,2,'#6a3a2c');P(g,3+i*3,6,'#c25a3c')}
  R(g,11,3,3,11,'#3a0e10');R(g,11,3,3,1,'#c25a3c');R(g,4,10,4,3,f%2?'#ffd166':'#ff9a3c');
  const sy=2-(f%4)*1;P(g,12,sy+1,'#8f98b8',.8);P(g,13-(f%2),sy-1+1,'#5b6380',.6)},
 guns:(g,f)=>{// orbital gun platform above the planet edge
  for(let x=0;x<16;x++){const y=14-Math.round(Math.sqrt(Math.max(0,64-(x-8)*(x-8)))/4);R(g,x,y,1,16-y,'#1e5a3c');P(g,x,y,'#7fe0a8')}
  R(g,3,6,10,2,'#8f98b8');R(g,3,6,10,1,'#e8ecff');R(g,5,4,2,2,'#5b6380');R(g,10,4,2,2,'#5b6380');
  P(g,7,3,'#8f98b8');P(g,8,2,'#8f98b8');P(g,12,3,'#8f98b8');P(g,13,2,'#8f98b8');if(f%2){P(g,9,1,'#ffd27a');P(g,14,1,'#ffd27a')}
  P(g,2,7,f%2?'#ff4d4d':'#5b6380');P(g,13,7,f%2?'#5b6380':'#ff4d4d')},
 shield:(g,f)=>{ground(g);// pylon with hex shimmer dome
  R(g,7,6,2,8,'#1e5a3c');R(g,6,5,4,1,'#7fe0a8');P(g,7,4,'#ffffff');P(g,8,4,'#8fe0c0');
  for(let a=0;a<36;a++){const t=Math.PI*(1+a/36),x=8+Math.cos(t)*7.5,y=14+Math.sin(t)*11;if(((a+f*3)%6)<3)P(g,x,y,'#8fe0c0',.85)}},
 moon:(g,f)=>{// armored fortress moon with gun ports
  for(let y=-6;y<=6;y++)for(let x=-6;x<=6;x++){const d=x*x+y*y;if(d>36)continue;P(g,8+x,8+y,(x+y)<-3?'#c3c9de':(x+y)>4?'#2c355c':'#8f98b8')}
  R(g,2,7,12,2,'#5b6380');R(g,2,7,12,1,'#c3c9de');P(g,5,4,'#2c355c');P(g,11,11,'#2c355c');
  for(const[x,y] of [[4,8],[8,8],[12,8]])P(g,x,y,(x/4+f)%3===0?'#ff4d4d':'#3a0e10')},
 yard:(g,f)=>{ground(g);// gantry with a ship being built
  R(g,1,3,1,11,'#8f98b8');R(g,14,3,1,11,'#8f98b8');R(g,1,2,14,1,'#c9a04a');for(let i=0;i<4;i++)P(g,3+i*3,3,'#2c355c');
  R(g,3,8,9,3,'#4f8fbf');R(g,4,7,4,1,'#9fd8ff');R(g,12,9,2,1,'#ffffff');R(g,3,9,1,1,'#2c355c');
  const wx=4+(f%4)*2;P(g,wx,6,'#ffffff');P(g,wx,5,'#ffd166')},
 lab:(g,f)=>{ground(g);// research tower with dish and blinking light
  R(g,5,5,6,9,'#2a2448');R(g,5,5,6,1,'#c9b6ff');for(let r=0;r<3;r++)for(let c=0;c<2;c++)P(g,6+c*3,7+r*2,((r+c+f)%3)?'#c9b6ff':'#ffd166');
  R(g,7,3,2,2,'#8f98b8');P(g,6,2,'#c3c9de');P(g,9,1,'#c3c9de');P(g,10,0,'#c3c9de');P(g,8,0,f%2?'#ff4d4d':'#3a0e10')}
};
L.tile=(k,f)=>{const[c,g]=C(16,16);T[k](g,f);return c.toDataURL()};
L.keys=Object.keys(T);
})();
