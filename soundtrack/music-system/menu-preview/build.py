"""Builds the menu preview: a copy of main's index.html + the music engine + menu-mod.js. Preview only (CQ-40)."""
import os, shutil, re
here=os.path.dirname(os.path.abspath(__file__)); import sys
main=sys.argv[1] if len(sys.argv)>1 else '/home/claude/starsoverign2'  # a checkout of main (game files)
eng=os.path.join(here,'..','engine.js')
out=os.path.join(here,'site'); os.makedirs(out,exist_ok=True)
for f in ['ambush.html','thelist.html','nightfall.html','offline.js','manifest.json','icon-192.png','icon-512.png','SovereignPixel.ttf']:
    shutil.copy(os.path.join(main,f),out)
s=open(os.path.join(main,'index.html'),encoding='utf-8').read()
e=open(eng).read(); m=open(os.path.join(here,'menu-mod.js')).read()
assert '</script' not in e.lower() and '</script' not in m.lower()
meta='<meta name="claude:search" content="Preview of a pixel-art space strategy game with an animated title menu: a small world turns while purple void creeps in from the edge, with soft synth menu music and a mute button. The full single-player game is playable from the menu.">'
s=re.sub(r'(</title>)', r'\1'+meta, s, count=1)
i=s.lower().rfind('</body>'); assert i>0
s=s[:i]+'<script>\n'+e+'\n</script>\n<script>\n'+m+'\n</script>\n'+s[i:]
open(os.path.join(out,'index.html'),'w',encoding='utf-8').write(s)
print('index.html',len(s.encode()))
