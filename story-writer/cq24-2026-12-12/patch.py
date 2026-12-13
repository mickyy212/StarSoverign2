import json,sys
p='/home/claude/sw/story-writer/live/index.html'
s=open(p,encoding='utf8').read()
F=json.load(open('/home/claude/cq24/firstv.json'))
def rep(old,new,count=1):
    global s
    n=s.count(old)
    if n!=count: sys.exit(f'expected {count} got {n}: {old[:80]}')
    s=s.replace(old,new)
# CSS (first </style>)
css=".fv{margin-top:6px;padding:6px 8px;background:#0b1a14;border-left:3px solid #7fe0a8;border-radius:6px;color:#bfe9d0;font-size:13px;white-space:pre-wrap}.fv b{display:block;color:#7fe0a8;font-size:12px;margin-bottom:2px}.fv button{margin-top:6px}.qwas.fvd summary{color:#7fe0a8}\n"
i=s.index('</style>'); s=s[:i]+css+s[i:]
# data + helpers after setP
anchor="function setP(o,p,v){for(let i=0;i<p.length-1;i++){if(o[p[i]]==null)o[p[i]]=typeof p[i+1]==='number'?[]:{};o=o[p[i]]}o[p[p.length-1]]=v}\n"
helper=("// CQ-24 (12-12): the user's FIRST version of each old DLC event, pulled from DLC_EVENTS/DLC_EXTRA + DLC_NEWS/DLC_NEWS2 in the embedded game.\n"
"const FIRSTV="+json.dumps(F,ensure_ascii=False).replace('</','<\\/')+";\n"
"function firstV(u,p){if(!u||!u.startsWith('turn-'))return null;const o=U(u,O);const f=o&&FIRSTV[o.t];if(!f)return null;let v=null;\n"
" if((p[0]==='x'&&p[1]===0&&p[2]==='t')||(p[0]==='xBy'&&p[2]===0&&p[3]==='t'))v=f.x;\n"
" else if(p[0]==='choices'&&typeof p[1]==='number'){const c=f.c[p[1]];if(!c)return null;if(p[2]==='l')v=c.l;else if(p[2]==='txt')v=c.txt;else if(p[2]==='fail')v=c.fail;else if(p[2]==='news'){const n=c.news[0];if(n)v=p[3]==='s'?n[0]:p[3]==='f'?n[1]:null}}\n"
" return v&&String(v).trim()?String(v):null}\n"
"function fvBox(u,p,use){const v=firstV(u,p);if(v==null)return null;return h('div',{className:'fv'},h('b',{},'Your first version'),v,h('div',{},h('button',{className:'mini',on:{click:async()=>{if(!await ask('Replace the text with your first version?'))return;use(v)}}},'Use this')))}\n")
rep(anchor,anchor+helper)
# field(): rename label + first version inside the toggle box
rep("const og=h('div',{className:'orig hide'},'Round 3: ',h('span',{},orig==null||orig===''?'(empty)':String(orig)));",
    "const og=h('div',{className:'hide'},h('div',{className:'orig'},'Round 3: ',h('span',{},orig==null||orig===''?'(empty)':String(orig))));")
rep("h('button',{className:'mini',on:{click:()=>og.classList.toggle('hide')}},'Original')",
    "h('button',{className:'mini',on:{click:()=>og.classList.toggle('hide')}},firstV(u,path)!=null?'Round 3 / first':'Round 3')")
rep(" box.append(head,ta,og);upd();requestAnimationFrame(()=>autosz(ta));return box}",
    " {const fb=fvBox(u,path,v=>{ta.value=v;setP(U(u),path,v);touch(u);upd();autosz(ta)});if(fb)og.append(fb)}\n box.append(head,ta,og);upd();requestAnimationFrame(()=>autosz(ta));return box}")
rep("(You can revert each field from its Original button.)","(You can revert each field from its Revert button.)")
# beats: first version under line 1 of event text
rep("wrap.append(row);requestAnimationFrame(()=>autosz(ta))});",
    "wrap.append(row);if(i===0){const fb=fvBox(u,[...path,0,'t'],v=>{A[0].t=v;ta.value=v;touch(u);autosz(ta);cnt.textContent=wc(v)+' w'});if(fb){const fd=h('details',{className:'qwas fvd'},h('summary',{},'Your first version'),fb);row.append(fd)}}requestAnimationFrame(()=>autosz(ta))});")
# quest read step
rep("h('small',{},cur!==orig?'YOUR DRAFT':'ORIGINAL')","h('small',{},cur!==orig?'YOUR DRAFT':'ROUND 3')")
rep("h('summary',{},'Show the original')","h('summary',{},'Show round 3')")
rep("cur!==orig?h('details',{className:'qwas'},h('summary',{},'Show round 3'),h('div',{className:'qorig'},orig)):null));",
    "cur!==orig?h('details',{className:'qwas'},h('summary',{},'Show round 3'),h('div',{className:'qorig'},orig)):null,\n   (()=>{const fb=fvBox(c.u,p,v=>{setP(U(c.u),p,v);touch(c.u);setStep('write')});return fb?h('details',{className:'qwas fvd'},h('summary',{},'Your first version'),fb):null})()));")
# quest write step
rep("h('details',{className:'qwas'},h('summary',{},'Original'),h('div',{className:'qorig'},orig)),ta,h('div',{className:'qrow'},cnt,",
    "h('details',{className:'qwas'},h('summary',{},'Round 3'),h('div',{className:'qorig'},orig)),(()=>{const fb=fvBox(c.u,p,v=>{ta.value=v;setP(U(c.u),p,v);touch(c.u);upd()});return fb?h('details',{className:'qwas fvd'},h('summary',{},'Your first version'),fb):null})(),ta,h('div',{className:'qrow'},cnt,")
# round-3 raid view
rep("h('summary',{},'Original ('+o.w+' words)'),h('div',{className:'qorig'},orig)),ta,ear,",
    "h('summary',{},'Round 3 ('+o.w+' words)'),h('div',{className:'qorig'},orig)),(()=>{const fb=fvBox(c.u,p,v=>{ta.value=v;setP(U(c.u),p,v);touch(c.u);upd()});return fb?h('details',{className:'qwas fvd'},h('summary',{},'Your first version'),fb):null})(),ta,ear,")
open(p,'w',encoding='utf8').write(s)
print('ok',len(s.encode()))
