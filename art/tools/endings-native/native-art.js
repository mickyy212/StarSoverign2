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
