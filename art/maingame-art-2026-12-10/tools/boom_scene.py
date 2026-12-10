import asyncio
from playwright.async_api import async_playwright
GAME='file:///home/claude/mickyy212/starsoverign2/index.html'
LAB='/home/claude/mickyy212/starsoverign2/AI_TOOLKIT/previews/maingame-alex-2026-12-09-2145/src/lab_after.js'
JS=r"""(mode)=>{
 const W=360,H=170,hit=1.3,tx=262,ty=88;
 let o=`<rect width="${W}" height="${H}" fill="#0a1020"/>`+bgStars(W,H,'boomtest');
 // the game's own ships: our fleet left (Kethari blue), enemy right
 o+=`<g transform="translate(40,60) scale(2)">${fleetIcon({ships:{c:2,f:2,d:1}},0,0,'#4f8fbf',false)}</g>`;
 o+=`<g transform="translate(330,52) scale(2)">${fleetIcon({ships:{c:2,f:1,d:1}},0,0,'#ff5a5a',true)}</g>`;
 // the target frigate, which dies at 'hit'
 o+=`<g transform="translate(${tx-8},${ty-3}) scale(2)"><g>${shipPx('f',0,0,'#ff5a5a',true)}<set attributeName="opacity" to="0" begin="${hit}s" fill="freeze"/></g></g>`;
 // guns: the game's own lasers, ship vs ship
 o+=lasers(92,74,tx-6,ty,5,'#9fe8ff');
 if(mode==='before')o+=boom(tx,ty,hit,'#ff6b4a',false);
 else for(let f=0;f<10;f++){const im=LAB.boomAfter(f),b=hit+f*0.09;
   o+=`<image href="${im}" x="${tx-40}" y="${ty-40}" width="80" height="80" style="image-rendering:pixelated" opacity="0"><set attributeName="opacity" to="1" begin="${b}s"/><set attributeName="opacity" to="0" begin="${b+0.09}s"/></image>`}
 document.body.innerHTML=`<svg id="sc" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" xmlns="http://www.w3.org/2000/svg">${o}</svg>`;
 document.body.style.cssText='margin:0;background:#10162b';
 const s=document.getElementById('sc');s.pauseAnimations();return true}"""
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':360,'height':170})
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    await pg.goto(GAME); await pg.wait_for_timeout(900); await pg.add_script_tag(path=LAB)
    for mode in ('before','after'):
      await pg.evaluate(JS,mode)
      for i in range(30):
        t=0.6+i*(1/12)
        await pg.evaluate(f"document.getElementById('sc').setCurrentTime({t})")
        await pg.screenshot(path=f'/home/claude/work/raw/b_{mode}{i:02d}.png')
    await b.close()
asyncio.run(main())
