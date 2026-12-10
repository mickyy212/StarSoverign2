s=open('orig.html',encoding='utf-8').read()
a=open('app.js').read()
def rep(x,old,new):
    assert x.count(old)==1,(old[:60],x.count(old)); return x.replace(old,new)
a2=a
a2=rep(a2,"if(!localStorage.getItem('mmtodo1')){tab='todo';localStorage.setItem('mmtodo1','1')}","if(!localStorage.getItem('mmtodo1')){tab='todo';localStorage.setItem('mmtodo1','1')}if(!localStorage.getItem('mmquest1')){tab='quest';localStorage.setItem('mmquest1','1')}")
a2=rep(a2,"const TABS=[['todo','✦ To write']","const TABS=[['quest','⚔ Quest'],['todo','✦ To write']")
a2=rep(a2,"function render(){cur=Math.max(1,Math.min(cur|0||1,W.turns.length));const tb=$('#tabs');tb.innerHTML='';TABS.forEach(([k,n])=>tb.append(h('button',{className:k===tab?'on':'',on:{click:()=>go(k)}},n)));",
"""const TGROUPS=[['quest','⚔ Quest',['quest']],['write','✒ Write',['todo','map','events','choices','aftermath','endings','charq']],['scenes','🎬 Scenes',['halvane','ysk','special','chronicle','news','more']],['read','▶ Read',['story','read','cont']],['world','⚙ World',['cast','notes','search','export']]];
const TLAST={};function render(){cur=Math.max(1,Math.min(cur|0||1,W.turns.length));if(!VIEWS[tab])tab='quest';const tb=$('#tabs');tb.innerHTML='';const TN=Object.fromEntries(TABS);const g=TGROUPS.find(x=>x[2].includes(tab))||TGROUPS[0];TLAST[g[0]]=tab;
 const r1=h('div',{className:'tg1'}),r2=h('div',{className:'tg2'});TGROUPS.forEach(([gk,gn,list])=>r1.append(h('button',{className:(gk===g[0]?'on':'')+(gk==='quest'?' qt':''),on:{click:()=>go(TLAST[gk]||list[0])}},gn)));tb.append(r1);
 if(g[2].length>1){g[2].forEach(k=>r2.append(h('button',{className:k===tab?'on':'',on:{click:()=>go(k)}},TN[k].replace(/^[✦▶]\\s*/,''))));tb.append(r2)}""")
a2=rep(a2,"status(state);const on=tb.querySelector('.on');if(on)on.scrollIntoView({inline:'center',block:'nearest'})}","status(state);qHud();tb.querySelectorAll('.on').forEach(on=>on.scrollIntoView({inline:'center',block:'nearest'}))}")
a2=rep(a2,"function go(t,turn,key){tab=t;","function go(t,turn,key){tab=t;try{const d=Qt();if(!d.tabs.includes(t))d.tabs.push(t)}catch(e){}")
q=open('quest.js').read()
i=a2.find('// boot\nloadLocal();')
a2=a2[:i]+q+'\n'+a2[i:]
s2=s.replace(a,a2,1); assert s2!=s
s2=s2.replace('</style>',open('quest.css').read()+'</style>',1)
s2=s2.replace('<title>MIL-MIL story writer (12-08)</title>','<title>MIL-MIL story writer: Quest</title>',1)
open('index.html','w',encoding='utf-8').write(s2); print(len(s2))
