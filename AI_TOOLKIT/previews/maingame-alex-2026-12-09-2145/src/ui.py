import asyncio
from playwright.async_api import async_playwright
HTML='''<div id="mock" style="width:370px;padding:6px 7px;background:#121a33;font-family:SovereignPixel,monospace">
<style>
#mock .pb{display:flex;gap:10px;align-items:flex-start;font-size:17px;line-height:26px;letter-spacing:1px;color:#e8ecff;background:#1b2547;padding:9px 12px 9px 10px;margin:0 0 10px;
clip-path:polygon(0 4px,4px 4px,4px 0,calc(100% - 4px) 0,calc(100% - 4px) 4px,100% 4px,100% calc(100% - 4px),calc(100% - 4px) calc(100% - 4px),calc(100% - 4px) 100%,4px 100%,4px calc(100% - 4px),0 calc(100% - 4px));
box-shadow:inset 0 3px 0 #3c4f86,inset 3px 0 0 #2c3a68,inset 0 -3px 0 #0a1020,inset -3px 0 0 #0d1428}
#mock .pb .ch{flex:0 0 10px;margin-top:7px;width:10px;height:12px;background:#ffd166;clip-path:polygon(0 0,4px 0,4px 2px,6px 2px,6px 4px,8px 4px,8px 8px,6px 8px,6px 10px,4px 10px,4px 12px,0 12px)}
#mock .pb.risk{background:#2e1216;box-shadow:inset 0 3px 0 #ff6a5a,inset 3px 0 0 #c25a3c,inset 0 -3px 0 #140608,inset -3px 0 0 #3a0e10}
#mock .pb.risk .ch{background:#ff6a5a}
#mock .warn{display:block;color:#ff9a6c;margin-top:4px}
#mock .stripe{height:4px;margin:-9px -12px 7px -10px;background:repeating-linear-gradient(90deg,#ff9a3c 0 8px,#3a0e10 8px 16px)}
</style>
<div class="pb"><i class="ch"></i><span>Buy the warship plans</span></div>
<div class="pb"><i class="ch"></i><span>Report the smuggler to the Thal as a sign of goodwill</span></div>
<div class="pb risk" style="display:block"><div class="stripe"></div><div style="display:flex;gap:10px"><i class="ch"></i><span>Meet the smuggler alone for the hull plans<span class="warn">Deadly. Intrigue risk: 15% injury, 12% death (your backup core brings you back)</span></span></div></div>
</div>'''
async def main():
  async with async_playwright() as p:
    b=await p.chromium.launch(executable_path='/usr/bin/google-chrome',args=['--no-sandbox'])
    pg=await b.new_page(viewport={'width':400,'height':860})
    await pg.route('**/*', lambda r: r.continue_() if r.request.url.startswith('file:') else r.abort())
    await pg.goto('file:///home/claude/readonly/StarSoverign2/index.html')
    await pg.wait_for_timeout(800)
    await pg.evaluate("h=>{document.body.innerHTML=h;document.body.style.background='#10162b'}",HTML)
    await pg.wait_for_timeout(400)
    await pg.locator('#mock').screenshot(path='/home/claude/raw/ui_a.png')
    await b.close()
asyncio.run(main())
