import asyncio,base64
from playwright.async_api import async_playwright
G='file:///home/claude/work/site/index.html'
JS=r"""async()=>{const out=[];
const C=[['ok-alive',{ok:true,dead:false}],['ok-dead',{ok:true,dead:true}],['fail-alive',{ok:false,dead:false}],['fail-dead',{ok:false,dead:true}]];
for(const [k,c] of C){RUNA=Object.assign(RUNA||{},{sum:{ok:c.ok},olive:{dead:c.dead,crew:[]}});const base=oliveSceneObj();
const cv=document.createElement('canvas');const P=AN.player(cv,base,{emp:'Vorrani',ob:true,dead:c.dead,ok:c.ok,pl:'',title:'Sovereign',crew:[],shots:oliveShots(),tones:OLTONES,pts:[]},{alive:()=>true,rate:()=>1,onEnd:()=>{}});
for(let j=0;j<=20;j++){const f=0.72+0.28*j/20;P.seek(base.dur*f);await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));out.push([k,j,cv.toDataURL()])}}return out}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':800,'height':600})
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    await pg.goto(G);await pg.wait_for_timeout(1500)
    for k,f,d in await pg.evaluate(JS):
      open(f'/home/claude/work/olive4/{k}_{f:02d}.png','wb').write(base64.b64decode(d.split(',')[1]))
    await b.close()
asyncio.run(main())
