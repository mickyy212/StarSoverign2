import json

shapes = json.load(open('shapes.json'))
mets = {m['name']: m for m in json.load(open('variant-metrics.json'))}

ORDER = ['1-current', '2-darker-ambient', '3-pulse-7-8', '4a-dorian',
         '4b-phrygian', '5a-map-calm', '5b-war-tense']

LABEL = {
    '1-current':        ('1', 'Current', 'Baseline — A aeolian, arpeggio and lead'),
    '2-darker-ambient': ('2', 'Darker ambient', 'No arpeggio, filter closed, drone forward'),
    '3-pulse-7-8':      ('3', 'Pulse in 7/8', 'Kick and offbeat ticks, odd meter push'),
    '4a-dorian':        ('4a', 'Dorian', 'Raised 6th — the least bleak mode'),
    '4b-phrygian':      ('4b', 'Phrygian', 'Flat 2nd — the alien one'),
    '5a-map-calm':      ('5a', 'Map / calm', 'Shares the melody with the war loop'),
    '5b-war-tense':     ('5b', 'War / tense', 'Phrygian, pulse, soft-saw lead'),
}
HUE = {'1-current': 190, '2-darker-ambient': 230, '3-pulse-7-8': 160,
       '4a-dorian': 95, '4b-phrygian': 285, '5a-map-calm': 205,
       '5b-war-tense': 20}

data = {}
for k in ORDER:
    m = mets[k]
    data[k] = {
        'id': k, 'num': LABEL[k][0], 'title': LABEL[k][1], 'blurb': LABEL[k][2],
        'hue': HUE[k], 'file': f'star-sovereign-{k}.mp3',
        'env': shapes[k]['env'], 'spec': shapes[k]['spec'],
        'bpm': m['bpm'], 'meter': m['meter'], 'mode': m['mode'],
        'dur': m['duration_s'], 'lufs': m['approx_lufs'], 'crest': m['crest_db'],
        'centroid': m['centroid_hz'], 'sub': m['sub_pct'], 'low': m['low_pct'],
        'mid': m['mid_pct'], 'high': m['high_pct'], 'swing': m['loudness_swing'],
        'rough': m['mean_chord_roughness'], 'join': m['loop_join_abs'],
    }


def spark(env, hue, w=108, h=34):
    """mini mirrored waveform as an inline svg — the 'image rep'"""
    n = len(env)
    step = w / (n - 1)
    top = ' '.join(f'{i*step:.2f},{h/2 - v*(h/2-1):.2f}' for i, v in enumerate(env))
    bot = ' '.join(f'{i*step:.2f},{h/2 + v*(h/2-1):.2f}'
                   for i, v in reversed(list(enumerate(env))))
    return (f'<svg class="spark" viewBox="0 0 {w} {h}" preserveAspectRatio="none" '
            f'aria-hidden="true"><polygon points="{top} {bot}" '
            f'fill="hsl({hue} 70% 58% / .55)"/>'
            f'<line x1="0" y1="{h/2}" x2="{w}" y2="{h/2}" '
            f'stroke="hsl({hue} 80% 70% / .5)" stroke-width=".5"/></svg>')


cards = []
for i, k in enumerate(ORDER):
    d = data[k]
    cards.append(f'''<button class="card" data-i="{i}" style="--h:{d['hue']}">
<span class="num">{d['num']}</span>
{spark(d['env'], d['hue'])}
<span class="ct">{d['title']}</span>
<span class="cm">{d['bpm']:g} BPM · {d['meter']}</span>
</button>''')

html = f'''<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>Star Sovereign — Synth Loop Auditions</title>
<meta name="claude:search" content="An audio audition page for seven looping synth background tracks written for a browser space-strategy game. Visitors pick a track from a strip of waveform thumbnails, play it on a loop, and read its measured numbers: tempo, mode, loudness, spectral centroid and frequency balance. Each track draws its own waveform envelope and spectrum curve. Also known as a music A/B comparison player, soundtrack picker, or loop audition board.">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
<link href="https://fonts.googleapis.com/css2?family=Space+Grotesk:wght@400;500;700&family=JetBrains+Mono:wght@400;600&display=swap" rel="stylesheet">
<style>
/* plan: deep space slate, one hue per track driving accents; mono for all numbers */
:root{{--bg:#07090f;--pan:#0e131d;--pan2:#141a27;--ln:#1f2838;--tx:#e8ecf4;--dim:#8b96ab;--h:190}}
*{{box-sizing:border-box}}
body{{margin:0;background:
  radial-gradient(1100px 620px at 78% -12%,hsl(var(--h) 60% 22% / .30),transparent 62%),
  radial-gradient(760px 520px at 8% 108%,hsl(var(--h) 70% 30% / .16),transparent 60%),var(--bg);
  color:var(--tx);font:400 15px/1.55 'Space Grotesk',system-ui,sans-serif;
  -webkit-font-smoothing:antialiased;transition:background .5s ease}}
.wrap{{max-width:860px;margin:0 auto;padding:22px 16px 64px}}
h1{{font:700 23px/1.2 'Space Grotesk',sans-serif;margin:0 0 4px;letter-spacing:-.4px}}
.sub{{color:var(--dim);font-size:13.5px;margin:0 0 20px}}
.mono{{font-family:'JetBrains Mono',ui-monospace,monospace}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style>
</head>
<body>
<div class="wrap">

<style>
.strip{{display:flex;gap:9px;overflow-x:auto;scroll-snap-type:x mandatory;
  padding:3px 0 13px;margin:0 -16px 18px;padding-left:16px;padding-right:16px;
  scrollbar-width:thin}}
.card{{flex:0 0 132px;min-width:0;scroll-snap-align:start;background:var(--pan);
  border:1px solid var(--ln);border-radius:13px;padding:10px 10px 9px;cursor:pointer;
  display:flex;flex-direction:column;gap:5px;text-align:left;color:var(--tx);
  font-family:inherit;transition:border-color .2s,background .2s,transform .2s;
  position:relative;overflow:hidden}}
.card:hover{{border-color:hsl(var(--h) 60% 45%);transform:translateY(-2px)}}
.card[aria-current=true]{{border-color:hsl(var(--h) 75% 58%);
  background:linear-gradient(hsl(var(--h) 60% 20% / .5),var(--pan));
  box-shadow:0 0 0 1px hsl(var(--h) 75% 58% / .4),0 6px 22px hsl(var(--h) 70% 10% / .6)}}
.num{{font:600 10.5px/1 'JetBrains Mono',monospace;color:hsl(var(--h) 70% 66%);
  letter-spacing:.08em}}
.spark{{width:100%;height:34px;display:block}}
.ct{{font-size:13px;font-weight:500;line-height:1.25}}
.cm{{font:400 10.5px/1 'JetBrains Mono',monospace;color:var(--dim)}}
</style>
<h1>Star Sovereign — synth loop auditions</h1>
<p class="sub">Seven treatments of the same melody, loudness-matched. Pick one; it loops until you stop it.</p>
<div class="strip" id="strip" role="tablist" aria-label="Tracks">
{''.join(cards)}
</div>

<style>
.stage{{background:var(--pan);border:1px solid var(--ln);border-radius:17px;
  padding:17px 17px 15px;margin-bottom:15px}}
.shead{{display:flex;align-items:flex-start;gap:12px;margin-bottom:13px}}
.shead h2{{font:700 19px/1.25 'Space Grotesk',sans-serif;margin:0 0 3px;letter-spacing:-.3px}}
.shead p{{margin:0;color:var(--dim);font-size:13px}}
.tag{{flex:0 0 auto;font:600 10.5px/1 'JetBrains Mono',monospace;
  background:hsl(var(--h) 65% 24%);color:hsl(var(--h) 80% 76%);
  border:1px solid hsl(var(--h) 60% 38%);border-radius:7px;padding:6px 8px;letter-spacing:.06em}}
.wave{{position:relative;width:100%;height:112px;border-radius:11px;overflow:hidden;
  background:hsl(var(--h) 45% 9%);border:1px solid hsl(var(--h) 40% 20%);cursor:pointer}}
.wave svg{{position:absolute;inset:0;width:100%;height:100%}}
#fillclip rect{{transition:none}}
.ph{{position:absolute;top:0;bottom:0;width:1.5px;background:hsl(var(--h) 90% 76%);
  box-shadow:0 0 9px 1px hsl(var(--h) 90% 66%);left:0;pointer-events:none}}
.bar{{display:flex;align-items:center;gap:12px;margin-top:12px;flex-wrap:wrap}}
.play{{width:50px;height:50px;flex:0 0 auto;border-radius:50%;border:none;cursor:pointer;
  background:hsl(var(--h) 72% 58%);color:#07090f;display:grid;place-items:center;
  transition:transform .15s,background .2s}}
.play:hover{{transform:scale(1.06)}}
.play svg{{width:19px;height:19px;fill:currentColor}}
.time{{font:600 13px/1 'JetBrains Mono',monospace;color:var(--dim);min-width:84px}}
.lp{{margin-left:auto;display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--dim)}}
.lp input{{accent-color:hsl(var(--h) 72% 58%);width:15px;height:15px}}
.vol{{display:flex;align-items:center;gap:7px;font-size:12.5px;color:var(--dim)}}
.vol input{{width:88px;accent-color:hsl(var(--h) 72% 58%)}}
</style>
<div class="stage">
  <div class="shead">
    <div style="min-width:0">
      <h2 id="ttl">—</h2>
      <p id="blb">—</p>
    </div>
    <span class="tag mono" id="tag">—</span>
  </div>
  <div class="wave" id="wave" title="Click to seek">
    <svg viewBox="0 0 1000 200" preserveAspectRatio="none">
      <defs><clipPath id="fillclip"><rect id="fr" x="0" y="0" width="0" height="200"/></clipPath></defs>
      <polygon id="wbase" points="" fill="hsl(var(--h) 45% 32%)"/>
      <polygon id="wfill" points="" fill="hsl(var(--h) 80% 62%)" clip-path="url(#fillclip)"/>
      <line x1="0" y1="100" x2="1000" y2="100" stroke="hsl(var(--h) 70% 55% / .35)" stroke-width="1"/>
    </svg>
    <div class="ph" id="ph"></div>
  </div>
  <div class="bar">
    <button class="play" id="play" aria-label="Play">
      <svg id="icon" viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg>
    </button>
    <span class="time mono" id="time">0:00 / 0:00</span>
    <span class="vol">Vol <input type="range" id="vol" min="0" max="1" step=".01" value=".8"></span>
    <label class="lp"><input type="checkbox" id="loop" checked> Loop</label>
  </div>
  <p id="err" style="margin:10px 0 0;font-size:12.5px;color:#ffb4a2;display:none"></p>
</div>

<style>
.grid{{display:grid;grid-template-columns:repeat(auto-fit,minmax(138px,1fr));gap:10px;margin-bottom:15px}}
.cell{{background:var(--pan2);border:1px solid var(--ln);border-radius:11px;padding:10px 11px}}
.cl{{font-size:10.5px;color:var(--dim);letter-spacing:.05em;text-transform:uppercase;margin-bottom:3px}}
.cv{{font:600 17px/1.15 'JetBrains Mono',monospace;color:hsl(var(--h) 72% 72%)}}
.cn{{font-size:11px;color:var(--dim);margin-top:2px;line-height:1.35}}
.panel{{background:var(--pan);border:1px solid var(--ln);border-radius:15px;padding:15px 16px;margin-bottom:15px}}
.panel h3{{font:700 13px/1 'Space Grotesk',sans-serif;margin:0 0 11px;letter-spacing:.03em;
  text-transform:uppercase;color:var(--dim)}}
.bands{{display:flex;height:26px;border-radius:7px;overflow:hidden;border:1px solid var(--ln)}}
.bands div{{display:grid;place-items:center;font:600 10px/1 'JetBrains Mono',monospace;color:#07090f}}
.blg{{display:flex;gap:13px;flex-wrap:wrap;margin-top:8px;font-size:11px;color:var(--dim)}}
.blg b{{color:var(--tx);font-weight:600}}
.spec{{width:100%;height:92px;display:block;margin-top:2px}}
.axl{{display:flex;justify-content:space-between;font:400 10px/1 'JetBrains Mono',monospace;
  color:var(--dim);margin-top:3px}}
.note{{font-size:12.5px;color:var(--dim);line-height:1.6;margin:0}}
</style>

<div class="grid" id="grid"></div>

<div class="panel">
  <h3>Frequency balance</h3>
  <div class="bands" id="bands"></div>
  <div class="blg" id="blg"></div>
</div>

<div class="panel">
  <h3>Spectrum</h3>
  <svg class="spec" id="specsvg" viewBox="0 0 1000 200" preserveAspectRatio="none"></svg>
  <div class="axl"><span>40 Hz</span><span>400</span><span>2k</span><span>14k</span></div>
</div>

<div class="panel">
  <h3>Reading the numbers</h3>
  <p class="note">
  <b>Centroid</b> is where the energy sits — higher means the melody is out front, lower means
  drone-dominated. <b>Crest</b> is peak over average: high breathes, low sits flat.
  <b>Swing</b> is how much the loudness moves across the loop; near 1.0 would fatigue on repeat.
  <b>Roughness</b> is Plomp–Levelt dissonance of the chord voicings — lower is more consonant.
  <b>Join</b> is the sample step at the loop point; 0.0 means no click on repeat.
  </p>
</div>

<script>
const D = {json.dumps(data, separators=(',', ':'))};
const KEYS = {json.dumps(ORDER)};
let cur = 0, dragging = false;

const au = new Audio();
au.preload = 'metadata';
au.loop = true;

const $ = id => document.getElementById(id);
const strip = $('strip'), wave = $('wave'), ph = $('ph');

function poly(env, w, h, mirror) {{
  const n = env.length, st = w / (n - 1);
  let top = [], bot = [];
  for (let i = 0; i < n; i++) {{
    const x = (i * st).toFixed(2);
    top.push(x + ',' + (h / 2 - env[i] * (h / 2 - 2)).toFixed(2));
    bot.unshift(x + ',' + (h / 2 + env[i] * (h / 2 - 2)).toFixed(2));
  }}
  return top.join(' ') + ' ' + bot.join(' ');
}}

function specPath(sp, w, h) {{
  const n = sp.length, st = w / (n - 1);
  let p = 'M0,' + h;
  for (let i = 0; i < n; i++) p += ' L' + (i * st).toFixed(1) + ',' + ((1 - sp[i]) * (h - 6) + 3).toFixed(1);
  return p + ' L' + w + ',' + h + ' Z';
}}

function fmt(s) {{
  if (!isFinite(s)) s = 0;
  const m = Math.floor(s / 60), r = Math.floor(s % 60);
  return m + ':' + String(r).padStart(2, '0');
}}

function cells(d) {{
  return [
    ['Tempo', d.bpm + ' BPM', d.meter + ' · ' + d.mode],
    ['Length', d.dur.toFixed(1) + 's', '8-bar loop'],
    ['Centroid', d.centroid + ' Hz', d.centroid > 2400 ? 'bright, melody forward' : d.centroid > 2000 ? 'balanced' : 'dark, drone forward'],
    ['Loudness', d.lufs + ' LUFS', 'sits under UI sound'],
    ['Crest', d.crest + ' dB', d.crest > 14 ? 'very dynamic' : 'breathing'],
    ['Swing', d.swing + '×', 'movement across loop'],
    ['Roughness', d.rough.toFixed(2), 'chord dissonance'],
    ['Join', d.join.toFixed(1), d.join === 0 ? 'seamless' : 'clicks'],
  ].map(([l, v, n]) => `<div class="cell"><div class="cl">${{l}}</div><div class="cv">${{v}}</div><div class="cn">${{n}}</div></div>`).join('');
}}

function bands(d) {{
  const B = [['Sub', d.sub, 58], ['Low', d.low, 50], ['Mid', d.mid, 64], ['High', d.high, 76]];
  $('bands').innerHTML = B.map(([n, v, l]) =>
    `<div style="width:${{Math.max(v, 0.6)}}%;background:hsl(var(--h) 70% ${{l}}%)">${{v >= 7 ? v.toFixed(0) + '%' : ''}}</div>`).join('');
  $('blg').innerHTML = B.map(([n, v]) => `<span>${{n}} <b>${{v.toFixed(1)}}%</b></span>`).join('');
}}

function load(i, autoplay) {{
  cur = i;
  const d = D[KEYS[i]];
  document.documentElement.style.setProperty('--h', d.hue);
  document.body.style.setProperty('--h', d.hue);
  $('ttl').textContent = d.num + ' · ' + d.title;
  $('blb').textContent = d.blurb;
  $('tag').textContent = d.mode + ' / ' + d.meter;
  $('wbase').setAttribute('points', poly(d.env, 1000, 200));
  $('wfill').setAttribute('points', poly(d.env, 1000, 200));
  $('fr').setAttribute('width', 0);
  ph.style.left = '0px';
  $('grid').innerHTML = cells(d);
  bands(d);
  $('specsvg').innerHTML =
    `<path d="${{specPath(d.spec, 1000, 200)}}" fill="hsl(var(--h) 70% 55% / .35)" stroke="hsl(var(--h) 80% 68%)" stroke-width="2.5" vector-effect="non-scaling-stroke"/>`;
  [...strip.children].forEach((c, j) => c.setAttribute('aria-current', j === i ? 'true' : 'false'));
  strip.children[i].scrollIntoView({{behavior: 'smooth', block: 'nearest', inline: 'nearest'}});
  $('time').textContent = '0:00 / ' + fmt(d.dur);
  au.src = d.file;
  if (autoplay) play();
}}

function icon(playing) {{
  $('icon').innerHTML = playing
    ? '<path d="M6 5h4v14H6zM14 5h4v14h-4z"/>'
    : '<path d="M8 5v14l11-7z"/>';
  $('play').setAttribute('aria-label', playing ? 'Pause' : 'Play');
}}

function play() {{
  const p = au.play();
  if (p && p.catch) p.catch(e => {{
    $('err').style.display = 'block';
    $('err').textContent = 'The browser blocked playback here. Tap the play button directly, or open the audio files from the chat.';
  }});
}}

$('play').addEventListener('click', () => {{
  $('err').style.display = 'none';
  au.paused ? play() : au.pause();
}});
au.addEventListener('play', () => icon(true));
au.addEventListener('pause', () => icon(false));
au.addEventListener('timeupdate', () => {{
  if (dragging) return;
  const d = au.duration || D[KEYS[cur]].dur;
  const f = Math.min(au.currentTime / d, 1);
  $('fr').setAttribute('width', (f * 1000).toFixed(1));
  ph.style.left = (f * 100).toFixed(2) + '%';
  $('time').textContent = fmt(au.currentTime) + ' / ' + fmt(d);
}});

strip.addEventListener('click', e => {{
  const b = e.target.closest('.card');
  if (!b) return;
  const i = +b.dataset.i;
  const wasPlaying = !au.paused;
  load(i, wasPlaying);
}});

function seek(e) {{
  const r = wave.getBoundingClientRect();
  const x = ((e.touches ? e.touches[0].clientX : e.clientX) - r.left) / r.width;
  const f = Math.max(0, Math.min(x, 1));
  const d = au.duration || D[KEYS[cur]].dur;
  au.currentTime = f * d;
  $('fr').setAttribute('width', (f * 1000).toFixed(1));
  ph.style.left = (f * 100).toFixed(2) + '%';
}}
wave.addEventListener('click', seek);
wave.addEventListener('touchstart', e => {{dragging = true; seek(e);}}, {{passive: true}});
wave.addEventListener('touchmove', e => {{if (dragging) seek(e);}}, {{passive: true}});
wave.addEventListener('touchend', () => {{dragging = false;}});

$('loop').addEventListener('change', e => {{au.loop = e.target.checked;}});
$('vol').addEventListener('input', e => {{au.volume = +e.target.value;}});
au.volume = .8;

addEventListener('keydown', e => {{
  if (e.target.tagName === 'INPUT') return;
  if (e.key === ' ') {{e.preventDefault(); au.paused ? play() : au.pause();}}
  if (e.key === 'ArrowRight') load((cur + 1) % KEYS.length, !au.paused);
  if (e.key === 'ArrowLeft') load((cur - 1 + KEYS.length) % KEYS.length, !au.paused);
}});

load(0, false);
</script>
</div>
</body>
</html>
'''

open('index.html', 'w').write(html)
print('wrote index.html', len(html), 'bytes')
