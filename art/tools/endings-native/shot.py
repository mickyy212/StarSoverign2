import json,sys,base64,os
from playwright.sync_api import sync_playwright
job=json.load(open(sys.argv[1]))
out=job['outdir'];os.makedirs(out,exist_ok=True)
errs=[]
with sync_playwright() as p:
    b=p.chromium.launch();pg=b.new_page()
    pg.on('pageerror',lambda e:errs.append(str(e)))
    pg.goto('http://localhost:8111/index.html');pg.wait_for_timeout(1800)
    pg.evaluate("()=>{try{dlc=true}catch(e){} try{RUNA.mm=1}catch(e){}}")
    for f in job.get('inject',[]): pg.add_script_tag(content=open(f).read())
    pg.evaluate("""()=>{window.RIG={shot(n,t,p){const sc=AN.SCENES[n],c=document.createElement('canvas');c.width=sc.W;c.height=sc.H;const S=sc.setup(JSON.parse(JSON.stringify(p||{})));S.draw(c.getContext('2d'),t);return c.toDataURL()},sizes(n){const s=AN.SCENES[n];return [s.W,s.H,s.dur]}}}""")
    sizes={}
    for sc,t,prm,label in job['jobs']:
        sizes[sc]=pg.evaluate(f"()=>RIG.sizes({json.dumps(sc)})")
        d=pg.evaluate(f"()=>RIG.shot({json.dumps(sc)},{t},{json.dumps(prm)})")
        open(f"{out}/{label}.png",'wb').write(base64.b64decode(d.split(',')[1]))
    b.close()
print(json.dumps({'sizes':sizes,'errors':errs[:10]}))
