import asyncio
from playwright.async_api import async_playwright
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)))
    await pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file:///home/claude/sw/story-writer/live/index.html');await pg.wait_for_timeout(1500)
    rm="document.querySelectorAll('.qov').forEach(x=>x.remove())"
    await pg.evaluate(rm)
    if await pg.locator('text=Start the campaign').count(): await pg.click('text=Start the campaign');await pg.wait_for_timeout(800)
    await pg.evaluate(rm)
    await pg.click('text=Continue the campaign');await pg.wait_for_timeout(500);await pg.click('text=Lines in story order.');await pg.wait_for_timeout(800);await pg.evaluate(rm);await pg.wait_for_timeout(800);print(await pg.evaluate("[...document.querySelectorAll('#main button')].slice(0,14).map(b=>b.textContent.trim().slice(0,30))"))
    await pg.evaluate(rm)
    print(await pg.evaluate("(()=>{const q=Q(),r=q.run,c=qCh(r.u);const i=c.f.findIndex(p=>p[0]==='choices'&&p[2]==='txt');r.i=i;r.step='read';qSave();render();return [i,JSON.stringify(c.f[i])]})()"));await pg.wait_for_timeout(500);await pg.evaluate(rm)
    print('fvd on read:',await pg.locator('details.fvd').count())
    await pg.evaluate("document.querySelectorAll('details.qwas').forEach(d=>d.open=true)")
    await pg.locator('.qline').first.scroll_into_view_if_needed();await pg.screenshot(path='after_qread.png')
    await pg.evaluate("(()=>{Q().run.step='write';qSave();render()})()");await pg.wait_for_timeout(500);await pg.evaluate(rm)
    print('fvd on write:',await pg.locator('details.fvd').count())
    await pg.evaluate("document.querySelectorAll('details.qwas').forEach(d=>d.open=true)")
    await pg.locator('.qline').first.scroll_into_view_if_needed();await pg.screenshot(path='after_qwrite.png')
    print(errs);await b.close()
asyncio.run(main())
