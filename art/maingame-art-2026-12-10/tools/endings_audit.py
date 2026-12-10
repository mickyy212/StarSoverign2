import asyncio, json
from playwright.async_api import async_playwright
G='file:///home/claude/starsoverign2/index.html'
JS=r"""async()=>{
 const out=[];const EMP=['Vorrani','Celest','Kethari'];
 const combos={fleet:[{win:true},{win:false},{win:true,few:true},{win:false,few:true}],
  olive:[{ok:true},{ok:false},{ok:true,dead:true},{ok:false,dead:true},{ob:false,ok:true},{ob:false,ok:false}],
  detente:[{}],ysk:[{}],halvane1:[{}],halvane2:[{}],halvaneB:[{}],tavbye:[{}]};
 for(const name of Object.keys(AN.SCENES)){
  for(const c of (combos[name]||[{}])){
   let base=AN.SCENES[name];
   if(name==='olive'){try{RUNA=Object.assign(RUNA||{},{sum:{ok:!!c.ok},olive:c.ob===false?null:{dead:!!c.dead,crew:[]}});base=oliveSceneObj()}catch(e){out.push({scene:name,params:JSON.stringify(c),emp:'-',errors:['oliveSceneObj: '+e.message],blank:[],W:0,H:0,dur:0,hash:''});continue}}
   const sig={};
   for(const emp of EMP){
    const rec={scene:name,params:JSON.stringify(c),emp,W:base.W,H:base.H,dur:base.dur,errors:[],blank:[],hash:''};
    const cv=document.createElement('canvas');let P=null;
    try{P=AN.player(cv,base,Object.assign({emp},c),{})}catch(e){rec.errors.push('setup: '+e.message);out.push(rec);continue}
    let h=0;const N=24;
    for(let i=0;i<=N;i++){const t=base.dur*i/N;
     try{P.seek(t)}catch(e){rec.errors.push('t='+t.toFixed(1)+': '+e.message);continue}
     const g=cv.getContext('2d');const d=g.getImageData(0,0,cv.width,cv.height).data;
     let mn=255,mx=0;for(let k=0;k<d.length;k+=4*97){const v=d[k]+d[k+1]+d[k+2];if(v<mn)mn=v;if(v>mx)mx=v;h=(h*31+v)>>>0}
     if(mx-mn<6)rec.blank.push(t.toFixed(1));
     if(i===Math.round(N*0.6)&&emp==='Vorrani')rec.still=cv.toDataURL()}
    rec.hash=h.toString(16);sig[emp]=rec.hash;out.push(rec)}
  }}
 return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':800,'height':600});errs=[]
    pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    await pg.goto(G);await pg.wait_for_timeout(1500)
    res=await pg.evaluate(JS)
    import base64,os
    os.makedirs('/home/claude/work/raw/end',exist_ok=True)
    for i,r in enumerate(res):
      s=r.pop('still',None)
      if s:open(f"/home/claude/work/raw/end/{r['scene']}_{i}.png",'wb').write(base64.b64decode(s.split(',')[1]))
    json.dump(res,open('/home/claude/work/raw/end/audit.json','w'),indent=1)
    print('page errors',errs[:5])
    for r in res: print(r['scene'],r['params'],r['emp'],r['W'],'x',r['H'],r['dur'],'err',len(r['errors']),r['errors'][:1],'blank',r['blank'][:4],r['hash'])
    await b.close()
asyncio.run(main())
