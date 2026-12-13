import asyncio,sys
from playwright.async_api import async_playwright
F=sys.argv[1];tag=sys.argv[2]
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch();pg=await b.new_page(viewport={'width':390,'height':844},device_scale_factor=2)
    errs=[];pg.on('pageerror',lambda e:errs.append(str(e)));pg.on('console',lambda m:m.type=='error' and errs.append(m.text))
    await pg.route('**/*',lambda r:r.abort() if not r.request.url.startswith('file:') else r.continue_())
    await pg.goto('file://'+F);await pg.wait_for_timeout(1500)
    await pg.evaluate("document.querySelectorAll('.qov').forEach(x=>x.remove())")
    tabs=await pg.evaluate("Object.keys(VIEWS)");print(tabs)
    if tag=='after':
      print(await pg.evaluate("[firstV('turn-01',['choices',0,'news','s']),firstV('turn-01',['x',0,'t']),firstV('turn-03',['choices',0,'l']),firstV('turn-01',['choices',0,'aftermath','s'])]"))
    await pg.evaluate("cur=1;go('choices')");await pg.wait_for_timeout(400)
    await pg.evaluate("document.querySelectorAll('.fld .fh .mini').forEach(b=>{if(/Round 3|Original/.test(b.textContent))b.click()})")
    await pg.screenshot(path=f'{tag}_choices.png')
    for k in ['news','events']:
      if k in tabs:
        await pg.evaluate(f"go('{k}')");await pg.wait_for_timeout(300)
        await pg.evaluate("document.querySelectorAll('.fld .fh .mini').forEach(b=>{if(/Round 3|Original/.test(b.textContent))b.click()});document.querySelectorAll('details.fvd').forEach(d=>d.open=true)")
        await pg.screenshot(path=f'{tag}_{k}.png')
    if tag=='after':
      await pg.evaluate("go('news')");await pg.wait_for_timeout(300)
      await pg.evaluate("document.querySelectorAll('.fld .fh .mini').forEach(b=>{if(/Round 3/.test(b.textContent))b.click()})")
      pg.on('dialog',lambda d:asyncio.ensure_future(d.accept()))
      await pg.click('.fv button >> nth=0');await pg.wait_for_timeout(300)
      await pg.screenshot(path='after_dialog.png');await pg.click('.dlg .dbox button >> text=OK');await pg.wait_for_timeout(300)
      print('after use:',await pg.evaluate("W.turns[0].choices[0].news.s"))
      await pg.screenshot(path='after_used.png')
      await pg.evaluate("go('quest')");await pg.wait_for_timeout(500);await pg.evaluate("document.querySelectorAll('.qov').forEach(x=>x.remove())");await pg.screenshot(path='after_quest.png')
    print('errors',errs);await b.close()
asyncio.run(main())
