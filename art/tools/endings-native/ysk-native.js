// ===== ysk NATIVE 720x400 — background, canopy, tree (EXPERIMENT ONLY, alex-2026-12-09) =====
// Scaling rules (addendum 15:00): coordinates and sizes x2; discrete items keep their count at 2x size;
// curves, discs, gradients, ridges and dither are recomputed at native resolution.
// Orig pixel p covers native [2p,2p+2); its centre is native 2p+1. Orig coordinate of native pixel q = (q+.5)/2-.5.
const YN=(()=>{
const W=720,H=400,HZ=264,S=2;
const F=(g,x,y,w,h,c)=>{g.fillStyle=c;g.fillRect(Math.round(x),Math.round(y),w,h)};
const F2=(g,x,y,w,h,c)=>F(g,x*S,y*S,w*S,h*S,c);                      // an orig-space rect, drawn natively
const P2=(g,x,y,c)=>F2(g,x,y,1,1,c);
const oc=q=>(q+.5)/2-.5;                                              // native pixel -> orig coordinate
const hx=c=>[parseInt(c.slice(1,3),16),parseInt(c.slice(3,5),16),parseInt(c.slice(5,7),16)];
// orig disc(cx,cy,r) spans 2r+1 px; native: centre 2c+1, radius 2r+1, rows tested at pixel centres
function ndisc(g,cx,cy,r,c,a,clipY){const X=2*cx+1,Y=2*cy+1,R=2*r+1;g.globalAlpha=a==null?1:a;g.fillStyle=c;
 for(let py=Math.floor(Y-R);py<=Math.ceil(Y+R);py++){const dy=py+.5-Y;if(Math.abs(dy)>R)continue;if(clipY!=null&&py>=clipY)continue;
  const w=Math.sqrt(R*R-dy*dy),x0=Math.round(X-w),x1=Math.round(X+w);if(x1>x0)g.fillRect(x0,py,x1-x0,1)}g.globalAlpha=1}

function env2(c){
 // sky: same 8 flat bands and seam rule, evaluated per native pixel (1-px checker = finer seams)
 const SKY=['#141030','#1d1438','#2a1a44','#3e204c','#5a2852','#823458','#b04a58','#e07e5c'].map(hx),im=c.createImageData(W,HZ),d=im.data;
 for(let y=0;y<HZ;y++)for(let x=0;x<W;x++){const xo=oc(x),warm=.16*Math.exp(-Math.pow((xo-44)/130,2));let u=oc(y)/132+warm;u=Math.max(0,Math.min(.999,u));
  const f=u*(SKY.length-1),i=Math.floor(f),fr=f-i;let k=i;if(fr>.82&&((x+y)&1))k=Math.min(SKY.length-1,i+1);const q=(y*W+x)*4,s=SKY[k];d[q]=s[0];d[q+1]=s[1];d[q+2]=s[2];d[q+3]=255}
 c.putImageData(im,0,0);
 for(let i=0;i<40;i++){const x=(i*89+13)%360,y=(i*37)%54;P2(c,x,y,i%6?'#6a5a8a':'#d8ccff')}            // 40 stars, 2x2
 // sun: flat rings as true native circles, clipped at the horizon
 for(const [r,col] of[[24,'#c86a58'],[17,'#f09a60'],[11,'#ffd08a'],[7,'#fff0c0']])ndisc(c,44,132-6,r,col,1,HZ);
 // cloud streaks: lens profile recomputed per native row
 for(const [x,y,w,h] of[[18,36,150,6],[150,26,120,5],[226,52,116,6],[84,74,150,5],[250,88,96,4],[4,100,96,4]]){
  for(let yy=0;yy<h*2;yy++){const yo=oc(yy),ww=Math.max(0,Math.round(2*w*(1-Math.abs(yo-(h-1)/2)/(h*.8)))),xx=2*x+Math.round((2*w-ww)/2);F(c,xx,2*y+yy,ww,1,yy<2?'#3a2048':'#5a2a52')}
  const lit=Math.max(0,1-Math.abs(x+w/2-44)/260);F2(c,x+Math.round(w*.12),y+h,Math.round(w*.76),1,lit>.5?'#ff9a6c':lit>.2?'#d0687a':'#8a3a64')}
 // hive city: domes and spires as native curves, finials and plinths x2
 const CITY='#4a2a52',BASE=132-10;
 for(const [x,r] of[[186,9],[204,12],[226,8],[246,14],[272,10],[292,13],[318,9],[338,12],[356,8]]){
  for(let py=2*(BASE-r);py<2*BASE+2;py++){const yo=Math.max(-r,Math.min(0,oc(py)-BASE)),w=Math.sqrt(Math.max(0,r*r-yo*yo))*.9,hw=2*w+1,X=2*x+1;F(c,Math.round(X-hw),py,Math.round(X+hw)-Math.round(X-hw),1,CITY)}
  F2(c,x,BASE-r-3,1,3,CITY);F2(c,x-r,BASE,r*2+1,10,CITY)}
 for(const [x,h] of[[214,46],[304,58]]){for(let n=0;n<2*h;n++){const yo=n/2,w=Math.max(1,4*(1-yo/h)+1),hw=2*w+1,X=2*x+1,py=2*BASE+1-n;F(c,Math.round(X-hw),py,Math.round(X+hw)-Math.round(X-hw),1,CITY)}P2(c,x,BASE-1-h,'#ff9a6c')}
 for(let i=0;i<34;i++){const x=182+((i*53)%172),y=132-12-((i*29)%20);const dd=c.getImageData(2*x,2*y,1,1).data;if(dd[0]===0x4a&&dd[1]===0x2a)P2(c,x,y,i%4?'#ffcf7a':'#ff9a6c')}
 // ridges: the same two sine curves, sampled per native column (smooth slopes instead of 2-px stairs)
 for(let x=0;x<W;x++){const xo=oc(x),h1=10+6*Math.sin(xo*.0225)+4*Math.sin(xo*.055),h2=6+4.4*Math.sin(xo*.035+2),t1=Math.round(2*(132-h1)),t2=Math.round(2*(132-h2));
  F(c,x,t1,1,HZ+4-t1,'#3a2440');if(xo<150)F(c,x,t1,1,2,xo<90?'#e07e5c':'#a05060');F(c,x,t2,1,HZ+4-t2,'#26192f')}
 // meadow (discrete tufted edges, tufts, flowers: same count, 2x size)
 const G=['#3e6430','#2e4e28','#223c20','#1a2e1c'],B=[132,148,170,192];
 for(let x=0;x<360;x++)for(let k=0;k<4;k++){const top=B[k]+(k?((x*7)%5<2?-1:0)+((x*13)%9===0?-2:0):0),bot=k<3?B[k+1]+(((x*7)%5<2)?-1:0)+((x*13)%9===0?-2:0):200;F2(c,x,top,1,bot-top,G[k])}
 for(let i=0;i<120;i++){const x=(i*97+11)%360,y=132+4+((i*41)%62);const k=y<B[1]?0:y<B[2]?1:y<B[3]?2:3,hi=['#5a8a3e','#4a7236','#3a5e2e','#2c4a26'][k];P2(c,x,y,hi);P2(c,x-1,y+1,hi);P2(c,x+1,y+1,hi)}
 for(let i=0;i<46;i++){const x=(i*71+5)%360,y=132+8+((i*53)%56);if(x>108&&x<210&&y>154)continue;P2(c,x,y,['#ffd27a','#c9b6ff','#ff9a8a','#f0f0e0'][i%4]);P2(c,x,y+1,'#223c20')}
 for(let x=0;x<360;x+=3){if(x>104&&x<210)continue;const h=2+((x*13)%5);for(let k=0;k<h;k++)P2(c,x+(k>2?1:0),199-k,k<2?'#121e12':'#223c20')}
 // blanket, basket, teapot (x2)
 F2(c,112,160,80,20,'#8e2f2c');for(let x=112;x<192;x+=8)for(let y=160;y<180;y+=8){F2(c,x,y,4,4,'#b48474');F2(c,x+4,y+4,4,4,'#6a2228')}
 F2(c,112,160,80,2,'#5c1c1c');F2(c,112,178,80,2,'#5c1c1c');for(let x=112;x<192;x+=3){P2(c,x,180,'#d9cfae');P2(c,x,181,'#8e2f2c')}
 F2(c,194,166,12,8,'#8a5a2c');F2(c,194,166,12,1,'#c48a4a');for(let x=195;x<206;x+=2)F2(c,x,168,1,6,'#6a4220');F2(c,196,161,8,1,'#6a4220');F2(c,195,162,1,4,'#6a4220');F2(c,204,162,1,4,'#6a4220');
 F2(c,100,170,7,6,'#d9cfae');F2(c,101,169,5,1,'#f0e8d0');F2(c,107,172,2,1,'#d9cfae');F2(c,103,167,1,2,'#d9cfae')}

// canopy at R=128: same 10 lobes and lighting model, evaluated per native pixel; 2-px seams and outline; 60 glints at 2x2
let CAN=null;
function canopy2(){const L=[[0,0,30],[-26,10,20],[26,10,22],[-14,-14,20],[14,-12,19],[0,-26,14],[-34,-4,13],[34,-4,13],[-10,16,16],[12,18,16]];
 const R=128,D=R*2,c=document.createElement('canvas');c.width=D;c.height=D;const g=c.getContext('2d'),T=['#1c3a1c','#2c5a2a','#3f7a36','#6aa148'];
 const own=new Int8Array(D*D).fill(-1);
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){const xo=oc(x)-64,yo=oc(y)-64;L.forEach(([ox,oy,r],i)=>{const dx=xo-ox,dy=yo-oy;if(dx*dx+dy*dy<=(r+.35)*(r+.35))own[y*D+x]=i})}
 const at=(x,y)=>x<0||y<0?-1:own[y*D+x];
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){const i=own[y*D+x];if(i<0)continue;const [ox,oy,r]=L[i],nx=(oc(x)-64-ox)/r,ny=(oc(y)-64-oy)/r,l=-nx*.62-ny*.55;
  const dd=Math.sqrt(nx*nx+ny*ny);let t=2;if(dd>.62&&l>.3)t=3;else if(dd>.55&&l<-.3)t=1;else if(dd>.85&&l<0)t=1;if(i<3&&l<-.55&&dd>.4)t=0;
  let seam=false;for(const k of[1,2]){const up=at(x,y-k),lf=at(x-k,y);if((up>=0&&up!==i&&L[up][2]>=r*.6)||(lf>=0&&lf!==i&&L[lf][2]>=r*.6))seam=true}
  if(seam)t=Math.max(0,t-1);g.fillStyle=T[t];g.fillRect(x,y,1,1)}
 for(let i=0;i<60;i++){const a=i*2.4,rr=8+(i*7%40),x=Math.round(64+Math.cos(a)*rr),y=Math.round(64+Math.sin(a)*rr*.8)-6;const X=2*x,Y=2*y;
  if(at(X,Y)>=0&&at(X-4,Y)>=0&&x<64+10){g.fillStyle=i%3?'#8fc45a':'#b8e07a';g.fillRect(X,Y,2,2)}}
 // 2-px dark outline
 const d=g.getImageData(0,0,D,D).data,o=g.createImageData(D,D),solid=(x,y)=>x>=0&&y>=0&&x<D&&y<D&&d[(y*D+x)*4+3]>0;
 for(let y=0;y<D;y++)for(let x=0;x<D;x++){if(solid(x,y))continue;let n=false;for(const k of[1,2])if(solid(x+k,y)||solid(x-k,y)||solid(x,y+k)||solid(x,y-k))n=true;
  if(n){const j=(y*D+x)*4;o.data[j]=12;o.data[j+1]=24;o.data[j+2]=14;o.data[j+3]=255}}
 const c2=document.createElement('canvas');c2.width=D;c2.height=D;const g2=c2.getContext('2d');g2.putImageData(o,0,0);g2.drawImage(c,0,0);c2.R=R;return c2}

// tree: args in ORIG (360) units, drawn natively
function yskTree2(g,TX,TY,TB,sway,t){if(!CAN)CAN=canopy2();
 F2(g,TX-5,TY+24,13,TB-TY-24,'#4a2f22');F2(g,TX-5,TY+24,3,TB-TY-24,'#7a5038');F2(g,TX+5,TY+24,3,TB-TY-24,'#2e1c14');
 for(let y=TY+32;y<TB-6;y+=6)F2(g,TX-1+((y>>1)%3),y,3,1,'#2e1c14');
 for(let i=0;i<7;i++){const f=Math.floor(i/2);F2(g,TX-5-f,TB-7+i,13+f*2,1,i<3?'#4a2f22':'#3a2418');P2(g,TX-5-f,TB-7+i,'#7a5038')}
 F2(g,TX+6,TY+30,14,3,'#4a2f22');F2(g,TX+6,TY+30,14,1,'#6a4430');
 F2(g,TX+16,TY+33,1,TB-TY-24,'#c9b48a');F2(g,TX+23,TY+33,1,TB-TY-24,'#c9b48a');F2(g,TX+14,TB+8,12,2,'#7a5038');F2(g,TX+14,TB+9,12,1,'#3a2418');
 g.drawImage(CAN,Math.round(2*TX-CAN.R+2*sway),2*TY-CAN.R+4)}
return{env2,canopy2,yskTree2,ndisc}})();

// ===== SCENES.ysk at native 720x400. The scene code is the live 12-08 scene, unchanged except: canvas 720x400,
// ship table doubled, native background/tree, and these primitive wrappers that take ORIG (360) coordinates
// and draw them natively (rects x2; lines and discs re-rasterised at 720; ships built at 2x).
(()=>{const {clamp,seg,ease,lerp,rng,mk,hx,bay,STY,SCENES,ship}=AN;
const ROBE='#7a1f2a',SHAWL='#a8323a',TRIM='#d9cfae',DK='#2a0f14',EY='#ffd36b';
const rect=(g,x,y,w,h,c,a)=>AN.rect(g,Math.round(x*2),Math.round(y*2),w*2,h*2,c,a);
const px=(g,x,y,c,a)=>rect(g,x,y,1,1,c,a);
const disc=(g,cx,cy,r,c,a)=>YN.ndisc(g,cx,cy,Math.max(0,r),c,a);
function line(g,x0,y0,x1,y1,c,a,th){th=th||1;x0=Math.round(x0*2);y0=Math.round(y0*2);x1=Math.round(x1*2);y1=Math.round(y1*2);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;g.globalAlpha=a==null?1:a;g.fillStyle=c;
 for(;n++<4000;){g.fillRect(x0,y0-2*(th>>1),2,2*th);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}g.globalAlpha=1}   // no 400-step cap
const put=(g,sp,x,y,o)=>{o=o||{};g.globalAlpha=o.a==null?1:o.a;const s=sp.n;g.drawImage(o.flip?s.f:s.c,Math.round(2*x-s.w/2),Math.round(2*y-s.h/2));g.globalAlpha=1};
SCENES.ysk={W:720,H:400,native:'alex-2026-12-09',dur:13,voices:[],
setup(p){
 const W=360,H=200,r=rng(p.seed||611),HZ=132;
 const SA=STY.Vorrani,K={flag:[168,52],cap:[96,30],esc:[68,22]},SP={};for(const k in K){const n=ship(SA.style,K[k][0],K[k][1],k.length*7+1,SA.P);SP[k]={n,w:n.w/2,h:n.h/2}}
 const FM=[['flag',0,0],['cap',-76,-30],['cap',-76,30],['esc',-140,-52],['esc',-146,-18],['esc',-146,18],['esc',-140,52]];
 const bg=mk(720,400),b2=bg.getContext('2d');YN.env2(b2);if(0)
 {const top=hx('#16122e'),mid=hx('#5a2a52'),low=hx('#e58a5c'),im=b2.createImageData(W,H),d=im.data,g0=hx('#2f4a2c'),g1=hx('#1b2f1f');
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){let c;
   if(y<HZ){let u=Math.min(1,y/HZ+((bay(x,y)-.5)*.14));const a=u<.62?top:mid,b=u<.62?mid:low,k=u<.62?u/.62:(u-.62)/.38,s=Math.round(k*6)/6;c=[0,1,2].map(i=>a[i]+(b[i]-a[i])*s)}
   else{const k=(y-HZ)/(H-HZ);c=bay(x*2,y*3)<k*.9+.1?g1:g0}
   const i=(y*W+x)*4;d[i]=c[0];d[i+1]=c[1];d[i+2]=c[2];d[i+3]=255}
  b2.putImageData(im,0,0);
  b2.save();b2.beginPath();b2.rect(0,0,W,HZ);b2.clip();
  disc(b2,44,HZ-4,26,'#ffb15c',.22);disc(b2,44,HZ-4,18,'#ffc878',.5);disc(b2,44,HZ-4,11,'#ffe9a8',1);b2.restore();
  for(let x=0;x<W;x++){const h1=Math.round(10+6*Math.sin(x*.0225)+4*Math.sin(x*.055)),h2=Math.round(6+4.4*Math.sin(x*.035+2));
   rect(b2,x,HZ-h1,1,h1+2,'#3a2440');rect(b2,x,HZ-h2,1,h2+2,'#26192f')}
  for(let i=0;i<190;i++){const x=Math.floor(r()*W),y=HZ+6+Math.floor(r()*(H-HZ-8));px(b2,x,y,'#3f6a3a');px(b2,x,y-1,'#4f8044');if(i%3==0)px(b2,x+1,y-2,'#5c9650')}
  // blanket, checkered with a fringe
  rect(b2,112,160,80,20,'#8e2f2c');for(let x=112;x<192;x+=8)for(let y=160;y<180;y+=8){rect(b2,x,y,4,4,'#d9cfae',.5);rect(b2,x+4,y+4,4,4,'#4d1a1f',.5)}
  rect(b2,112,160,80,2,'#5c1c1c');rect(b2,112,178,80,2,'#5c1c1c');for(let x=112;x<192;x+=3){px(b2,x,180,'#d9cfae');px(b2,x,181,'#8e2f2c')}}

 /* DLC ART v4 */ const TX=106,TY=68;
 const stars=Array.from({length:44},()=>({x:r()*W,y:r()*70,b:r(),big:r()<.2}));
 const leaves=Array.from({length:14},()=>({x:TX-44+r()*88,y:TY-12+r()*30,t0:5+r()*5,v:.5+r()*.8,c:r()<.5?'#4f8a3c':'#79b04f'}));
 const birds=Array.from({length:4},(_,i)=>({x:TX+18+i*10,y:TY+12+(i%2)*8,vx:70+i*12,vy:-80-i*10,t0:5.0+i*.14}));
 const canopy=[[0,0,34,'#2c5a2a'],[-24,12,22,'#2c5a2a'],[24,12,24,'#2c5a2a'],[-6,-16,22,'#3f7a36'],[18,-8,18,'#3f7a36'],[-20,0,16,'#3f7a36'],[4,-24,12,'#6aa148'],[-16,-10,10,'#6aa148'],[20,-16,8,'#6aa148']];
 const spk=Array.from({length:110},(_,i)=>{const a=i*2.4,rr=6+(i*7%32);return{x:Math.round(Math.cos(a)*rr*1.15),y:Math.round(Math.sin(a)*rr*.85)-4,hi:i%3!==0}});
 // alien Vorrani child, facing right (flip=true: faces left). Chitin head, plates, bent antennae with amber tips, two bright eyes, mandible nubs.
 const kid=(g,x,y,sh,sk,dk,f,up,arm,flip)=>{g.save();if(flip){g.translate(x*2,0);g.scale(-1,1);x=0}
  rect(g,x-5,y-8,4,6,dk);rect(g,x+1,y-8,4,6,dk);rect(g,x-6+(f?0:1),y-2,5,2,'#2a1a1a');rect(g,x+1+(f?1:0),y-2,5,2,'#2a1a1a');
  rect(g,x-5,y-16,11,8,sh);rect(g,x-5,y-10,11,2,'#3a2418');rect(g,x-5,y-16,11,2,'#ffffff',.12);
  rect(g,x-7,y-15+(f?1:0),2,6,sk);
  if(arm==='up'){line(g,x+4,y-15,x+16,y-32,sk,1,3);rect(g,x+15,y-35,4,4,sk)}else if(arm==='wave')rect(g,x+5,y-14+f*2,4,3,sk);else rect(g,x+5,y-14,2,6,sk);
  rect(g,x-4,y-26,10,10,sk);rect(g,x-4,y-26,10,2,'#ffffff',.18);rect(g,x-4,y-21,10,1,dk);rect(g,x-4,y-18,10,1,dk);
  const ey=y-24-(up?2:0);rect(g,x,ey,3,3,'#fff0b0');rect(g,x+4,ey,3,3,'#fff0b0');px(g,x+1,ey+1+(up?-1:0),'#2a1a1a');px(g,x+5,ey+1+(up?-1:0),'#2a1a1a');
  rect(g,x+6,y-19,2,2,dk);rect(g,x+6,y-17,2,1,dk);
  rect(g,x-3,y-30,1,4,dk);rect(g,x-4,y-32,1,2,dk);rect(g,x-6,y-34,2,2,'#f2b134');rect(g,x+3,y-30,1,4,dk);rect(g,x+4,y-32,1,2,dk);rect(g,x+4,y-34,2,2,'#f2b134');
  g.restore()};
 return{draw(g,t){
  g.drawImage(bg,0,0);
  g.save();const rum=seg(t,4.4,5.4)*(1-seg(t,9,10.6));
  stars.forEach(s=>{const a=.2+.45*Math.abs(Math.sin(t*.8+s.b*9));rect(g,s.x,s.y,s.big?2:1,s.big?2:1,'#ffffff',a)});
  // fleet, drawn before the tree so the canopy hides it as it passes behind
  const sp=ease(seg(t,4.4,10.8)),lx=lerp(-60,560,sp),ly=lerp(58,42,sp);
  if(t>4.2&&t<11.4)FM.forEach(([k,ox,oy],i)=>{const x=lx+ox,y=ly+oy*.8+Math.sin(t*1.3+i)*1.4,s=SP[k];
   const tf=1-seg(x-s.w/2,W-70,W);if(tf>0){for(let j=0;j<60;j++)rect(g,x-s.w/2-2-j,Math.round(y),1,3,SA.trail,.75*(1-j/60)*tf);rect(g,x-s.w/2-4,Math.round(y)-1,5,5,'#ffe9a8',.9*tf)}put(g,s,x,y);if(k!=='esc'){rect(g,x+6,Math.round(y)-2,3,2,'#fff2b8');rect(g,x-6,Math.round(y)-2,3,2,'#fff2b8')}});
  // tree: trunk with bark and roots, layered canopy with leaf speckle
  const sway=Math.sin(t*1.1)*1.4+Math.sin(t*2.3)*.8*(1+rum*1.5);
  const TB=HZ+8;if(1)YN.yskTree2(g,TX,TY,TB,sway,t);else{rect(g,TX-4,TY+28,12,TB-TY-28,'#4a2f22');rect(g,TX-4,TY+28,4,TB-TY-28,'#6a4430');for(let y=TY+34;y<TB-8;y+=7)rect(g,TX-1+(y%3),y,3,1,'#2c1a12');
  for(let i=0;i<8;i++){const f=Math.floor(i/2);rect(g,TX-4-f,TB-8+i,12+f*2,1,i<4?'#4a2f22':'#3a2418')}
  rect(g,TX-9,TB,22,2,'#0c1a10',.35);
  canopy.forEach(([ox,oy,R,c],i)=>disc(g,TX+ox+Math.round(sway*(1+i*.08)),TY+oy,R,c,1));
  spk.forEach((s,i)=>{const x=TX+s.x+Math.round(sway),y=TY+s.y;if(bay(s.x+200,s.y+200)>.45)rect(g,x,y,2,2,s.hi?'#8fc45a':'#1f4220',s.hi?.75:.6)});}
  if(1){rect(g,TX-14,HZ+6,44,3,'#0c1a10',.35)}else{rect(g,TX+2,HZ+4,110,7,'#0c1a10',.4);rect(g,TX+2,HZ+6,150,3,'#0c1a10',.3);}
  const glow=Math.sin(Math.PI*seg(t,4.6,10.4));if(glow>0)rect(g,0,HZ+2,W,H-HZ-2,'#ff9a3c',.07*glow);
  // grandchildren play, then stop and look up
  const pt=Math.min(t,4.0),ax=236+14*Math.sin(pt*1.1),bx=300-14*Math.sin(pt*1.1),bf=Math.floor(pt*7)%2,stop=t>4.1,gy=176,rise=seg(t,4.6,5.2),end=seg(t,10.3,11.6);
  let ax2=ax;if(end>0)ax2=lerp(ax,186,ease(end));
  const ballAt=p=>{const A=236+14*Math.sin(p*1.1),B=300-14*Math.sin(p*1.1),Hx=178,Hy=134,c=gy-11,arc=(fx,fy,tx,ty,u,h)=>[lerp(fx,tx,u),lerp(fy,ty,u)-4*u*(1-u)*h];
   if(p<1.3)return arc(B,c,A,c,p/1.3,40);if(p<1.45)return[A,c];if(p<2.5)return arc(A,c,Hx,Hy,(p-1.45)/1.05,30);if(p<2.95)return[Hx,Hy];if(p<3.9)return arc(Hx,Hy,A,c,(p-2.95)/.95,14);return[A,c]};
  let bx2,by2;
  if(t<4.1){[bx2,by2]=ballAt(pt)}
  else{const a=t-4.1,[x0,y0]=ballAt(4.0);bx2=x0+10*(1-Math.exp(-a*.9));by2=Math.min(gy-5,y0+a*a*60)-(a>.6?Math.abs(Math.sin((a-.6)*5))*5*Math.exp(-(a-.6)):0)}
  rect(g,Math.round(bx2)-4,gy,10,2,'#0c1a10',.42);
  rect(g,Math.round(bx)-6,gy,30,4,'#0c1a10',.42);rect(g,Math.round(ax2)-6,gy,30,4,'#0c1a10',.42);rect(g,134,169,70,4,'#0c1a10',.42);
  kid(g,Math.round(bx),gy,'#4fa0c9','#8a9a4c','#5a6630',bf,stop&&rise>0,(stop&&rise>.4&&t<9.6)?'up':(!stop?'wave':null),true);
  kid(g,Math.round(ax2),gy,'#e0b24a','#c9923f','#8c5e22',(end>0&&end<1)?Math.floor(t*8)%2:bf,stop&&end<.3&&rise>.2,(stop&&rise>.7&&t<9.6)?'up':null,end<=0&&stop);
  {const bx3=Math.round(bx2),by3=Math.round(by2);disc(g,bx3,by3,5,'#f4f0e6',1);rect(g,bx3-5,by3-1,11,3,'#e65a3c');rect(g,bx3-2,by3-4,3,2,'#ffffff')}
  // Ysk: old, faded chitin, long grey antennae, three eyes, mandibles; a cane against the trunk
  const X=152,Y=168,up=seg(t,4.2,4.9)*(1-seg(t,8.6,9.2)),laugh=t<4.1?Math.round(Math.abs(Math.sin(t*3.2))):0;
  const CH='#a07468',CS='#6f4a42',CHI='#c49a8c',AG='#b9b4a8',SK='#a07468';
  line(g,X+22,Y+8,X+20,Y-30,'#6a4430',1,2);rect(g,X+18,Y-34,8,3,'#6a4430');rect(g,X+24,Y-32,3,5,'#6a4430');
  rect(g,X-18,Y-12,36,12,ROBE);rect(g,X-18,Y-12,36,2,'#9a2f3a');rect(g,X-6,Y-8,1,8,'#5c1c1c');rect(g,X+6,Y-8,1,8,'#5c1c1c');
  rect(g,X-12,Y-30,22,20,SHAWL);rect(g,X-12,Y-30,22,3,TRIM);rect(g,X-12,Y-28,4,16,'#7f2330');rect(g,X-2,Y-26,4,4,'#f2b134');px(g,X-1,Y-25,'#fff2b8');
  const hy=Y-44-Math.round(up*2),h0=X-5;
  rect(g,h0,hy+10,8,5,CS);rect(g,h0-2,hy,14,11,CH);rect(g,h0-2,hy+3,14,1,CS);rect(g,h0-2,hy+7,14,1,CS);rect(g,h0,hy,6,2,CHI);rect(g,h0+6,hy+1,3,1,CHI);
  px(g,h0+7,hy+4,CS);px(g,h0+8,hy+5,CS);px(g,h0+2,hy+9,CS);
  rect(g,h0-4,hy+2,3,2,CS);rect(g,h0-5,hy+6,3,2,CS);rect(g,h0-4,hy+9,2,2,CS);
  const A1=[[h0+1,hy-1],[h0,hy-4],[h0-2,hy-7],[h0-5,hy-8],[h0-8,hy-7]],A2=[[h0+6,hy-1],[h0+6,hy-5],[h0+8,hy-8],[h0+11,hy-9],[h0+14,hy-7]];
  [A1,A2].forEach(A=>{for(let i=0;i<A.length-1;i++)line(g,A[i][0],A[i][1],A[i+1][0],A[i+1][1],AG,1,1);rect(g,A[A.length-1][0]-1,A[A.length-1][1]-1,3,3,'#c9923f')});
  const ey=hy+(up>.5?2:3);rect(g,h0+7,ey,3,3,EY);px(g,h0+8,ey+1,DK);rect(g,h0+3,hy+1,2,2,EY);
  rect(g,h0+11,hy+6,3,2,CS);rect(g,h0+11,hy+8+(laugh?2:0),3,2,CS);
  birds.forEach(b=>{const a=t-b.t0;if(a<0)return;const x=b.x+b.vx*a,y=b.y+b.vy*a;if(y<-8||x>W+6||a>2.5)return;const up=Math.floor(a*10)%2===0,d=up?-3:2;line(g,x-4,y+d,x,y,'#1a1020',1,1);line(g,x,y,x+4,y+d,'#1a1020',1,1);rect(g,x,y,2,2,'#1a1020')});
  // arm: waves at the kids, lowers; at the end rests on the grandchild's head
  rect(g,X+8,Y-28,6,6,SHAWL);
  let hx2,hy2;if(t<4.1){if(t>2.2&&t<3.1){hx2=X+26;hy2=Y-36}else{hx2=X+22;hy2=Y-18-laugh*3}}else if(end>.7){hx2=X+30;hy2=Y-20}else if(up>.5){hx2=h0+15;hy2=hy-3}else if(t>=8.9&&t<10.5){hx2=X+21+Math.round(Math.sin(t*38));hy2=Y-34}else{hx2=X+18;hy2=Y-16}
  const elx=Math.round((X+12+hx2)/2),ely=Math.round((Y-24+hy2)/2)+4;line(g,X+12,Y-24,elx,ely,SHAWL,1,4);line(g,elx,ely,hx2,hy2,SK,1,3);rect(g,hx2-1,hy2-2,4,4,SK);if(t>=4.1&&up>.5)rect(g,h0+5,hy-4,11,3,SK);
  g.restore();
  for(let i=0;i<6;i++){g.globalAlpha=.1;g.fillStyle='#000';g.fillRect(0,i*4,720,4);g.fillRect(0,400-4-i*4,720,4);g.fillRect(i*4,0,4,400);g.fillRect(720-4-i*4,0,4,400)}g.globalAlpha=1;
  const dim=seg(t,5,10)*.12+seg(t,11.5,13)*.18;if(dim>0)rect(g,0,0,W,H,'#14081a',dim);
  const fade=1-seg(t,0,.9);if(fade>0)rect(g,0,0,W,H,'#000',Math.min(1,fade));
 }}}};
})();
