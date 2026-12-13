"""Splices the in-game music into a checkout of main (user 12-13 13:15; CQ-39 plan). Claude: music-system worker.
   python3 build.py /path/to/main-checkout   -> edits index.html, nightfall.html, ambush.html, thelist.html in place.
   Idempotent: replaces any earlier <!--SS-MUSIC-BEGIN…END--> or <!--MENU-VOID-BEGIN…END--> block."""
import os, re, sys
here = os.path.dirname(os.path.abspath(__file__)); main = sys.argv[1]
rd = lambda p: open(os.path.join(here, p), encoding='utf-8').read()
eng = rd('../engine.js').replace("   ART RULE: experiment only; nothing here is in index.html. */",
      "   In the game since 12-13 (user 13:15, CQ-39 plan). Source of truth: synth-study soundtrack/music-system/engine.js. */", 1)
ctl = rd('ssm-ctl.js')
pages = {'index.html': [rd('menu-void.js'), rd('hook-main.js')],
         'nightfall.html': [rd('hook-nightfall.js')],
         'ambush.html': ['window.SSM_MINI = "ambush";', rd('hook-mini.js')],
         'thelist.html': ['window.SSM_MINI = "list";', rd('hook-mini.js')]}
for page, extra in pages.items():
    p = os.path.join(main, page); s = open(p, encoding='utf-8').read()
    s = re.sub(r'<!--(?:SS-MUSIC|MENU-VOID)-BEGIN.*?(?:SS-MUSIC|MENU-VOID)-END-->\n?', '', s, flags=re.S)
    parts = [eng, ctl] + extra
    for x in parts: assert '</script' not in x.lower()
    blk = '<!--SS-MUSIC-BEGIN (in-game music, synth-study soundtrack/music-system/game/build.py)-->\n' + \
          ''.join('<script>\n' + x + '\n</script>\n' for x in parts) + '<!--SS-MUSIC-END-->\n'
    i = s.lower().rfind('</body>'); assert i > 0, page
    s = s[:i] + blk + s[i:]
    open(p, 'w', encoding='utf-8').write(s); print(page, len(s.encode()))
