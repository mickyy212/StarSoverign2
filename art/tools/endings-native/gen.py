import sys,re
src=open(sys.argv[1]).read()
a=src.index('/*YSK-BEGIN*/');b=src.index('/*YSK-END*/')
blk=src[a:b]
s=blk[blk.index('SCENES.ysk={'):blk.rindex('}})();')+len('}}}')] if False else None
i0=blk.index('SCENES.ysk={');i1=blk.rindex('})();')
scene=blk[i0:i1].rstrip()
assert scene.endswith('}}}};'),scene[-20:]
R=[
 ("SCENES.ysk={W:360,H:200,","SCENES.ysk={W:720,H:400,native:'alex-2026-12-09',"),
 ("const SA=STY.Vorrani,K={flag:[84,26],cap:[48,15],esc:[34,11]},SP={};for(const k in K)SP[k]=ship(SA.style,K[k][0],K[k][1],k.length*7+1,SA.P);",
  "const SA=STY.Vorrani,K={flag:[168,52],cap:[96,30],esc:[68,22]},SP={};for(const k in K){const n=ship(SA.style,K[k][0],K[k][1],k.length*7+1,SA.P);SP[k]={n,w:n.w/2,h:n.h/2}}"),
 ("const bg=mk(W,H),b2=bg.getContext('2d');","const bg=mk(720,400),b2=bg.getContext('2d');YN.env2(b2);if(0)"),
 ("if(window.R2&&R2.bg)R2.bg('ysk',b2);",""),
 ("if(window.R3&&R3.yskTree)R3.yskTree(g,TX,TY,TB,sway,t);else{","if(1)YN.yskTree2(g,TX,TY,TB,sway,t);else{"),
 ("if(window.R3&&R3.yskTree){rect(g,TX-14","if(1){rect(g,TX-14"),
 ("for(let i=0;i<6;i++){g.globalAlpha=.1;g.fillStyle='#000';g.fillRect(0,i*2,W,2);g.fillRect(0,H-2-i*2,W,2);g.fillRect(i*2,0,2,H);g.fillRect(W-2-i*2,0,2,H)}",
  "for(let i=0;i<6;i++){g.globalAlpha=.1;g.fillStyle='#000';g.fillRect(0,i*4,720,4);g.fillRect(0,400-4-i*4,720,4);g.fillRect(i*4,0,4,400);g.fillRect(720-4-i*4,0,4,400)}"),
 ("if(flip){g.translate(x,0);","if(flip){g.translate(x*2,0);"),
]
for o,n in R:
    assert scene.count(o)==1,o[:60];scene=scene.replace(o,n)
consts=blk[blk.index("const ROBE"):blk.index("\n",blk.index("const ROBE"))]
out=open(sys.argv[2]).read()+"""
// ===== SCENES.ysk at native 720x400. The scene code is the live 12-08 scene, unchanged except: canvas 720x400,
// ship table doubled, native background/tree, and these primitive wrappers that take ORIG (360) coordinates
// and draw them natively (rects x2; lines and discs re-rasterised at 720; ships built at 2x).
(()=>{const {clamp,seg,ease,lerp,rng,mk,hx,bay,STY,SCENES,ship}=AN;
"""+consts+"""
const rect=(g,x,y,w,h,c,a)=>AN.rect(g,Math.round(x*2),Math.round(y*2),w*2,h*2,c,a);
const px=(g,x,y,c,a)=>rect(g,x,y,1,1,c,a);
const disc=(g,cx,cy,r,c,a)=>YN.ndisc(g,cx,cy,Math.max(0,r),c,a);
function line(g,x0,y0,x1,y1,c,a,th){th=th||1;x0=Math.round(x0*2);y0=Math.round(y0*2);x1=Math.round(x1*2);y1=Math.round(y1*2);
 const dx=Math.abs(x1-x0),dy=-Math.abs(y1-y0),sx=x0<x1?1:-1,sy=y0<y1?1:-1;let e=dx+dy,n=0;g.globalAlpha=a==null?1:a;g.fillStyle=c;
 for(;n++<4000;){g.fillRect(x0,y0-2*(th>>1),2,2*th);if(x0===x1&&y0===y1)break;const e2=2*e;if(e2>=dy){e+=dy;x0+=sx}if(e2<=dx){e+=dx;y0+=sy}}g.globalAlpha=1}   // no 400-step cap
const put=(g,sp,x,y,o)=>{o=o||{};g.globalAlpha=o.a==null?1:o.a;const s=sp.n;g.drawImage(o.flip?s.f:s.c,Math.round(2*x-s.w/2),Math.round(2*y-s.h/2));g.globalAlpha=1};
"""+scene+"""
})();
"""
open(sys.argv[3],'w').write(out)
print(len(out))
