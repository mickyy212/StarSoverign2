import re,sys
src='/home/claude/mickyy212/starsoverign2/index.html'
s=open(src,encoding='utf-8').read()
def rep(old,new,count=1):
    global s
    n=s.count(old)
    assert n==count,(n,old[:80])
    s=s.replace(old,new)
# JS: replace old boom with the art kit (which defines the new boom)
old_boom=s[s.index('function boom(x,y,at,col,rep){'):s.index('function lasers(')]
assert old_boom.count('\n')==2,old_boom.count('\n')
s=s.replace(old_boom,open('artkit.js',encoding='utf-8').read())
# #5 resource icons
rep('function dot(r,big){return `<span class="pdot${big?\' big\':\'\'}" style="background:${SRES_COL[r]}"></span>`}',
    'function dot(r,big){const u=ARTK.res(r);return u?`<span class="pdot rico${big?\' big\':\'\'}" style="background-image:url(${u})"></span>`:`<span class="pdot${big?\' big\':\'\'}" style="background:${SRES_COL[r]}"></span>`}')
# #6 tech icons on the general's upgrade cards
rep('return `<button class="gupcard${max?\' locked\':\'\'}" ${max?\'\':`onclick="buyGup(\'${k}\')"`}><b>${u.n}</b>',
    'return `<button class="gupcard${max?\' locked\':\'\'}" ${max?\'\':`onclick="buyGup(\'${k}\')"`}><img class="techico" src="${ARTK.tech(k,lv)}" alt=""><b>${u.n}</b>')
# #4 building tiles: works, defenses, colony roles
rep("""${SHOP.filter(it=>it.cat==='works').map(it=>`<button onclick="buy('${it.k}')">${it.l}<small>${typeof it.d==='function'?it.d():it.d} ${it.c} credits.</small></button>`).join('')}""",
    """${SHOP.filter(it=>it.cat==='works').map(it=>`<button class="hasbt" onclick="buy('${it.k}')">${ARTK.btile(it.k)}<span>${it.l}<small>${typeof it.d==='function'?it.d():it.d} ${it.c} credits.</small></span></button>`).join('')}""")
rep("""h+=lv<3?`<button onclick="fortify(${i})">Build planetary defenses: ${DEF_NAME[lv]} (${lv+1}/3)<small>""",
    """h+=lv<3?`<button class="hasbt" onclick="fortify(${i})">${ARTK.btile(['guns','shield','moon'][lv])}<span>Build planetary defenses: ${DEF_NAME[lv]} (${lv+1}/3)<small>""")
# close the span after the fortify small
i=s.index('<button class="hasbt" onclick="fortify(${i})">');j=s.index('</small></button>',i)
s=s[:j]+'</small></span></button>'+s[j+len('</small></button>'):]
rep("""onclick="setRole(${i},'${k}')">${r.n}<small>${r.d}${p.role&&p.role!==k?` ${ROLE_SWAP} credits.`:''}</small></button>`""",
    """onclick="setRole(${i},'${k}')">${ARTK.btile({mine:'mine',fort:'moon',yard:'yard',lab:'lab'}[k],'sm')}<span>${r.n}<small>${r.d}${p.role&&p.role!==k?` ${ROLE_SWAP} credits.`:''}</small></span></button>`""")
rep("""<div class="rolegrid colroles">${Object.entries(ROLES).map(([k,r])=>`<button class="${p.role===k?'on':''}" """,
    """<div class="rolegrid colroles">${Object.entries(ROLES).map(([k,r])=>`<button class="hasbt ${p.role===k?'on':''}" """)
# #9 pixel choice buttons, main game only (the DLC keeps its look)
rep("return ix.map(i=>choiceBtn(cs[i],i)).join('')}",
    "return ix.map(i=>{const b=choiceBtn(cs[i],i);return dlc?b:b.replace(/^<button class=\"/,'<button class=\"pxb ').replace(/^<button onclick/,'<button class=\"pxb\" onclick')}).join('')}")
css=open('/home/claude/work/artkit.css',encoding='utf-8').read()
k=s.index('</style>')
s=s[:k]+css+s[k:]
open('/home/claude/work/build/index.html','w',encoding='utf-8').write(s)
print('ok',len(s))
