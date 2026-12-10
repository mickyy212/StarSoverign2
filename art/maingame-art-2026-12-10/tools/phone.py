import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    for dpr in (2.625,3):
      ctx=await b.new_context(viewport={'width':412,'height':915},device_scale_factor=dpr,is_mobile=True,has_touch=True)
      pg=await ctx.new_page();errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
      await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
      await pg.goto('file:///home/claude/work/site/index.html');await pg.wait_for_timeout(1000)
      await pg.evaluate("""()=>{const res=['food','water','ore','fuel','crystal','plasma','spice','alloy','relic'];
        app.innerHTML=`<div class="card" id="pb"><div class="resgrid">${res.map(r=>`<div>${dot(r)}<b>${SRES_NAME[r]}</b> 12</div>`).join('')}</div>
        <div class="gupgrid">${Object.entries(GUPS).map(([k,u],i)=>`<button class="gupcard"><img class="techico" src="${ARTK.tech(k,i+1)}" alt=""><b>${u.n}</b></button>`).join('')}</div>
        <button class="hasbt">${ARTK.btile('farm')}<span>Build hydroponic farms<small>+1 Food every hour. 75 credits.</small></span></button>
        <div class="rolegrid colroles"><button class="hasbt">${ARTK.btile('yard','sm')}<span>Shipyard<small>Warships cost less.</small></span></button><button class="hasbt">${ARTK.btile('lab','sm')}<span>Lab<small>Tech costs less.</small></span></button></div>
        <svg viewBox="0 0 360 200" style="width:100%;display:block;background:#0a1020">${lasers(40,100,240,100,4,'#9fe8ff')}${boom(240,100,0.3)}${boom(120,60,0.5,'#4f8fbf',true)}</svg></div>`;
        document.querySelector('#pb svg').pauseAnimations()}""")
      await pg.wait_for_timeout(500)
      for t in (0.45,0.75,1.0):
        await pg.evaluate(f"document.querySelector('#pb svg').setCurrentTime({t})")
        await pg.locator('#pb').screenshot(path=f'/home/claude/work/raw/phone_{dpr}_{t}.png')
      print(dpr,'errors',errs)
      await ctx.close()
    await b.close()
asyncio.run(main())
