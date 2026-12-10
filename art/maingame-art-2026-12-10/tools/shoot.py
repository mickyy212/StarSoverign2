import asyncio, sys
from playwright.async_api import async_playwright
GAME='file:///home/claude/mickyy212/starsoverign2/index.html'
LAB='/home/claude/mickyy212/starsoverign2/AI_TOOLKIT/previews/maingame-alex-2026-12-09-2145/src/lab_after.js'
OUT='/home/claude/work/raw/'
ITEMS=[('farm','Build hydroponic farms','+1 Food every hour. 75 credits.'),
 ('pure','Build a water purifier','+1 Water every hour. 75 credits.'),
 ('mine','Sink a deep mine','+1 Ore every hour. 75 credits.'),
 ('works','Upgrade your rare-goods works','+2 of your rare good every hour. 125 credits.'),
 ('guns','Build planetary defenses: Orbital guns (1/3)','Adds fort and guns to sieges here.'),
 ('shield','Build planetary defenses: Shield grid (2/3)','Adds fort and guns to sieges here.'),
 ('moon','Build planetary defenses: Fortress moon (3/3)','Adds fort and guns to sieges here.'),
 ('yard','Shipyard','Warships cost 15% fewer credits.'),
 ('lab','Lab','Technologies cost 15% fewer credits.')]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':400,'height':900})
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    await pg.goto(GAME); await pg.wait_for_timeout(900)
    await pg.add_script_tag(path=LAB); await pg.add_script_tag(path='/home/claude/work/build_tiles.js')
    # ---- 3: empire cards, before and after
    await pg.evaluate("showEmpires()"); await pg.wait_for_timeout(300)
    card=pg.locator('#app .card').first
    await card.screenshot(path=OUT+'emp_before.png')
    await pg.evaluate("""()=>{const ks=['vorrani','celest','kethari'];
      document.querySelectorAll('#app .card > button').forEach((b,i)=>{if(i>2)return;const im=new Image();im.src=LAB.emblem(ks[i]);
        im.style.cssText='float:right;width:34px;height:34px;image-rendering:pixelated;margin:4px 0 2px 8px';b.insertBefore(im,b.querySelector('small'))})}""")
    await pg.wait_for_timeout(300)
    await card.screenshot(path=OUT+'emp_after.png')
    # ---- 4: the game's real buildings, as today's buttons vs the same buttons with tiles
    html=''.join(f'<button data-k="{k}">{l}<small>{d}</small></button>' for k,l,d in ITEMS)
    await pg.evaluate("h=>{app.innerHTML='<div class=\"card\" id=\"bk\">'+h+'</div>';window.scrollTo(0,0)}",html)
    await pg.wait_for_timeout(300)
    await pg.locator('#bk').screenshot(path=OUT+'bld_before.png')
    await pg.evaluate("""()=>document.querySelectorAll('#bk button').forEach(b=>{const im=new Image();im.className='bt';
      im.style.cssText='flex:0 0 48px;width:48px;height:48px;image-rendering:pixelated;background:#0a1020;border:2px solid #2c355c';const sp=document.createElement('span');while(b.firstChild)sp.appendChild(b.firstChild);b.append(im,sp);b.style.display='flex';b.style.alignItems='center';b.style.gap='10px'})""")
    for f in range(4):
      await pg.evaluate("f=>document.querySelectorAll('#bk button').forEach(b=>{b.querySelector('img.bt').src=LAB2.tile(b.dataset.k,f)})",f)
      await pg.wait_for_timeout(150)
      await pg.locator('#bk').screenshot(path=OUT+f'bld_after{f}.png')
    await b.close()
asyncio.run(main())
