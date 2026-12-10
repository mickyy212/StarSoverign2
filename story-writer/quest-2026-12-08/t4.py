import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file:///home/claude/w/index.html');await pg.wait_for_timeout(1500)
    await pg.click('.qkind >> nth=0');await pg.click('.qsetup .qbig');await pg.wait_for_timeout(500)
    r=await pg.evaluate("const c=qChapters()[0];c.f.slice(0,7).map(p=>qLabel(c.u,p))");print(r)
    await pg.evaluate("document.querySelectorAll('.qov').forEach(x=>x.remove());const c=qChapters()[0];qGoLine(c,3)");await pg.wait_for_timeout(500)
    await pg.screenshot(path='v1.png',full_page=True)
    await pg.click('.qvar button');await pg.wait_for_timeout(500);await pg.screenshot(path='v2.png')
    t=await pg.evaluate("U('turn-01').xBy.few[0].t");print(t)
    print(errs);await b.close()
asyncio.run(main())
