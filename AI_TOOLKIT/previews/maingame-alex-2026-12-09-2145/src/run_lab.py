import asyncio,base64,json
from playwright.async_api import async_playwright
def save(d,path): open(path,'wb').write(base64.b64decode(d.split(',')[1]))
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':400,'height':860})
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    await pg.goto('file:///home/claude/readonly/StarSoverign2/index.html')
    await pg.wait_for_timeout(800)
    await pg.add_script_tag(path='/home/claude/scripts/lab_after.js')
    J=lambda s: pg.evaluate(s)
    save(await J("LAB.shipsBefore()"),'raw/ships_b.png')
    for f in (0,1): save(await J(f"LAB.shipsAfter({f})"),f'raw/ships_a{f}.png')
    save(await J("LAB.planetBefore()"),'raw/planet_b.png')
    for f in range(8): save(await J(f"LAB.planetAfter({f})"),f'raw/planet_a{f}.png')
    for k in ['vorrani','celest','kethari','thal','unmade']: save(await J(f"LAB.emblem('{k}')"),f'raw/emb_{k}.png')
    for f in range(4): save(await J(f"LAB.buildAfter({f})"),f'raw/build_a{f}.png')
    save(await J("LAB.resAfter()"),'raw/res_a.png'); save(await J("LAB.techAfter()"),'raw/tech_a.png')
    json.dump({'res':await J("LAB.resNames()"),'tech':await J("LAB.techNames()")},open('raw/names.json','w'))
    for i in range(10): save(await J(f"LAB.boomBefore({i*0.1})"),f'raw/boom_b{i}.png'); save(await J(f"LAB.boomAfter({i})"),f'raw/boom_a{i}.png')
    for f in range(16): save(await J(f"LAB.bgAfter({f},'#121a33')"),f'raw/bg_a{f}.png')
    await b.close()
asyncio.run(main())
