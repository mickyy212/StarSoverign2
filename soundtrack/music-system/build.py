"""Builds index.html (one self-contained page) from page.src.html + engine.js + the Sovereign Pixel font."""
import base64, os
here = os.path.dirname(os.path.abspath(__file__))
src = open(os.path.join(here, 'page.src.html')).read()
font = base64.b64encode(open(os.path.join(here, '..', '..', 'SovereignPixel.ttf'), 'rb').read()).decode()
eng = open(os.path.join(here, 'engine.js')).read()
out = src.replace('@@FONT@@', font).replace('@@ENGINE@@', eng)
open(os.path.join(here, 'index.html'), 'w').write(out)
print('index.html', len(out), 'bytes')
