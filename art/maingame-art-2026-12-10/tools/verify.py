import asyncio, random, json
from playwright.async_api import async_playwright
G='file:///home/claude/starsoverign2/index.html'
O='/home/claude/work/raw/v_'
MENU=r'restart|openHelp|showAdmin|^start[(]|arcade|share|copy|timed|Toggle|reset|showEmpires|home|creatorBack|cycleLook|randLook|Back|rematch|setName'
async def run(b,emp,seed,dpr=1):
  ctx=await b.new_context(viewport={'width':390,'height':844},device_scale_factor=dpr)
  pg=await ctx.new_page();errs=[]
  pg.on('pageerror',lambda e:errs.append(str(e)[:200]))
  pg.on('console',lambda m:errs.append('console:'+m.text[:200]) if m.type=='error' else None)
  await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
  await pg.goto(G);await pg.wait_for_timeout(1000)
  await pg.evaluate('showEmpires()');await pg.wait_for_timeout(200)
  if emp==0: await pg.locator('#app .card').first.screenshot(path=O+'emp.png')
  await pg.evaluate(f"pickEmp({emp});pickTrait({seed%3})");await pg.wait_for_timeout(200)
  await pg.evaluate("saveLook();beginReign()");await pg.wait_for_timeout(300)
  rnd=random.Random(seed);svgseen=0;texts=[]
  for step in range(220):
    st=await pg.evaluate(f"""()=>{{const bs=[...app.querySelectorAll('button')].filter(x=>!x.disabled&&!/{MENU}/i.test(x.getAttribute('onclick')||'')&&x.offsetParent);
      const ch=bs.filter(x=>/^choose\\(/.test(x.getAttribute('onclick')||''));
      const svg=app.querySelectorAll('svg use[href^="#artkb"]').length;
      return {{n:bs.length,ch:ch.length,svg,h:(app.querySelector('h2,h1')||{{}}).textContent||'',t:app.textContent.slice(0,80)}}}}""")
    if st['svg'] and svgseen<1:
      svgseen+=1;await pg.wait_for_timeout(1500)
      await pg.screenshot(path=O+f'battle_e{emp}_d{dpr}.png')
    if st['n']==0:
      await pg.wait_for_timeout(1500);st2=await pg.evaluate("[...app.querySelectorAll('button')].filter(x=>x.offsetParent).length")
      break
    texts.append(st['h'])
    await pg.evaluate(f"""()=>{{const bs=[...app.querySelectorAll('button')].filter(x=>!x.disabled&&!/{MENU}/i.test(x.getAttribute('onclick')||'')&&x.offsetParent);
      const ch=bs.filter(x=>/^choose\\(/.test(x.getAttribute('onclick')||''));const pool=ch.length?ch:bs;
      pool[Math.floor({rnd.random()}*pool.length)].click()}}""")
    if await pg.evaluate("!!window.__done"): break
    await pg.wait_for_timeout(120)
  end=await pg.evaluate("app.textContent.slice(0,160)")
  await ctx.close()
  return errs,step,svgseen,end
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    res=[]
    for emp in range(3):
      for seed in (1,):
        e,st,sv,end=await run(b,emp,seed,dpr=2.625 if seed==2 else 1)
        res.append((emp,seed,st,sv,len(e),e[:3],end[:90]))
    for r in res: print(r)
    await b.close()
asyncio.run(main())
