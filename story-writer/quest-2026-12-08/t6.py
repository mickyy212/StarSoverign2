import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file:///home/claude/w/index.html');await pg.wait_for_timeout(1500)
    await pg.click('.qkind >> nth=0');await pg.click('.qsetup .qbig');await pg.wait_for_timeout(500)
    await pg.evaluate("document.querySelectorAll('.qov').forEach(x=>x.remove());const c=qChapters()[0];qGoLine(c,6)");await pg.wait_for_timeout(400)
    await pg.click('.qpvb');await pg.wait_for_timeout(4000);await pg.screenshot(path='gp1.png')
    f=pg.frame_locator('.qgp iframe')
    await pg.select_option('.qgp .pvctl select >> nth=1','-1');await pg.wait_for_timeout(2500)
    btns=await f.locator('button').all_inner_texts();print([b[:30] for b in btns[:8]])
    await f.locator('button',has_text='Audit').first.click();await pg.wait_for_timeout(2500)
    btns=await f.locator('button').all_inner_texts();print('after:',[b[:30] for b in btns[:8]])
    await pg.screenshot(path='gp2.png')
    print(errs);await b.close()
asyncio.run(main())
