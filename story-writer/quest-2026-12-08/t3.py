import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file:///home/claude/w/index.html');await pg.wait_for_timeout(1500)
    await pg.click('.qkind >> nth=0');await pg.click('.qsetup .qbig');await pg.wait_for_timeout(800)
    await pg.evaluate("document.querySelectorAll('.qov').forEach(x=>x.remove())")
    await pg.screenshot(path='p_hub.png')
    for i,k in enumerate(['sess','chal','map','cards']):
      await pg.click(f'.qtabs button >> nth={i+1}');await pg.wait_for_timeout(300);await pg.screenshot(path=f'p_{k}.png')
    await pg.click('.qtabs button >> nth=0');await pg.click('.qpanel .qbig');await pg.wait_for_timeout(400);await pg.screenshot(path='p_read.png')
    await pg.click('.qbtns .qgo');await pg.wait_for_timeout(400);await pg.fill('.qline textarea','The Thal Bill');await pg.screenshot(path='p_write.png')
    await pg.click('.qbtns .qgo');await pg.wait_for_timeout(400);await pg.screenshot(path='p_check.png')
    await pg.click('.qbtns .qgo');await pg.wait_for_timeout(1300);await pg.evaluate("document.querySelectorAll('.qov').forEach(x=>x.remove())");await pg.screenshot(path='p_next.png')
    print(errs);await b.close()
asyncio.run(main())
