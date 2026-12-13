"""Build the synth-lab audition page (REVIEW FORMAT) from synth-metrics.json.
Claude: synth-lab worker, 2026-12-13. Usage: python3 build_synth_page.py LABDIR OUTHTML
LABDIR holds synth-metrics.json and play/*.wav; the page expects mp3/<code>-<name>.mp3 beside it."""
import json, sys, wave, numpy as np, html

lab, out = sys.argv[1], sys.argv[2]
M = json.load(open(f'{lab}/synth-metrics.json'))

STYLE = {
 'R01': ('Ribbon brass + ring-mod bell', 'Vangelis', 'Big analog brass that swells and bends on each note inside a huge hall, with a metallic ring-mod bell at phrase starts.'),
 'R02': ('Tape oscillators', 'BBC Radiophonic Workshop', 'Pure sine tones that wobble like old tape, tape echo, a plucked short-short-long bass and a filtered-noise "wind". Mono.'),
 'R03': ('Evolving step sequence', 'Berlin School → Mass Effect', 'A 16-step synth loop whose filter slowly opens and closes by itself, joined by a faster cross-rhythm arpeggio and a pad.'),
 'R04': ('Phased string machine', 'Jarre (Oxygène era)', 'Swirling phased string-ensemble chords in two layers, over two quiet drum-machine patterns played at once, with an echoed noise sweep.'),
 'R05': ('5/4 pulse, fewer notes', 'Carpenter', 'A dry, sparse pulse in 5/4 over a low swelling drone and a rare brass stab. The menace comes from restraint. Accents grouped 2+3+3+2.'),
 'R06': ('Three-voice chip', 'Commodore 64 SID', 'Exactly three chip voices: a PWM lead through a gritty filter, 50 Hz arpeggio chords, and a triangle bass that turns into noise drums.'),
 'R07': ('Four-operator FM', 'Mega Drive YM2612', 'FM brass and slap bass through a 9-bit DAC with crunchy 13 kHz drums, each part hard left, centre or right.'),
 'R08': ('Pluck in the void ★', 'Outer Wilds (your favourite)', 'A fingerpicked banjo-like pluck kept dry and close inside a vast slow-blooming synth pad, with reversed swells and distant beeps.'),
 'R09': ('Lonely FM bells', 'FTL / Hyper Light Drifter', 'Sparse FM bells echoing left and right over a warbling pad of exactly three chords, with tiny chip blips.'),
 'R10': ('Industrial drone', 'Signalis / Homeworld', 'A dark drone, machine hum, drive-head clicks and a distant formant choir, with a 4.5-second stretch of bed only.'),
 'R11': ('Distorted throb', 'Cyberpunk 2077 / Deus Ex HR', 'A folded, distorted bass throbbing in 8ths, an amber pad and a hard clipped snare. Only three layers.'),
 'R12': ('Sidechain drive', 'Darksynth (Perturbator / Carpenter Brut)', 'Saw bass and pad pumping against a four-on-the-floor kick, gated-reverb snare, detuned saw lead turning into a 16th arpeggio.'),
 'R13': ('Material blips and clang', 'SOPHIE', 'Dry rubbery "material" blips, metallic clangs and sub drops, cut by true digital silences, with one big reverb gesture.'),
 'R14': ('Max-detune supersaw', 'PC Music / 100 gecs / digicore', 'Max-detuned supersaw chords, a pitched-up-sounding square lead, a clipped 808 and stutters. The master clips on purpose.'),
}
DEV = {
 'R02': 'Added: bass pluck excitation low-passed at 1.2 kHz, wind low-passed at 3 kHz, master glue 2.0.',
 'R03': 'Added: master glue 1.5.',
 'R04': 'Added: hi-hat low-passed at 10 kHz, noise sweep capped near 3 kHz, master glue 1.5.',
 'R05': 'Changed: accents 2+3+3+2, not the recipe\'s 3+3+2+2, which is the Halloween theme\'s grouping (copyright rule §6.7).',
 'R06': 'Added: master glue 2.2. The 50 Hz check reads the spectral-flux envelope; the plain amplitude envelope peaks at {h} Hz (beats between notes).',
 'R07': 'Added: each FM channel meets the DAC at full scale, master glue 1.5.',
 'R08': 'Added: pluck excitation also low-passed at 6 kHz (the raw burst was a harsh click).',
 'R09': 'Chose: bell 1 in the A3 octave (the recipe gives no octave).',
 'R10': 'Chose: drone in the A2 octave (A1 put nearly everything in the sub band) and on the locrian 5th, a tritone.',
 'R11': 'Added: distortion run at 4× sample rate (less aliasing), master glue 1.8.',
 'R12': 'Added: master glue 3.0.',
 'R13': 'Added: master glue 2.5 (silences stay digital zero). Its LUFS and crest targets cannot both pass: −12 LUFS with a 12 dB crest needs peaks above 0 dBFS.',
}
LABEL = {'centroid': 'Brightness (Hz)', 'lufs': 'Loudness (LUFS≈)', 'crest': 'Crest (dB)', 'width': 'Width',
         'loudness_swing': 'Loudness swing', 'high_pct': 'Energy 2–8 kHz (%)', 'notch_motion': 'Phaser motion',
         'acf_peak_eighths': 'Accent cycle (8ths)', 'v2_am_peak_hz': 'Arp frame rate (Hz)', 'hi8k_pct': 'Energy >8 kHz (%)',
         'distinct_chords': 'Distinct chords', 'sub_pct': 'Sub energy (%)', 'bass_odd_even': 'Bass odd/even',
         'pad_duck_db': 'Pad ducking (dB)', 'clip_pct': 'Clipped samples (%)', 'width_below_150': 'Width < 150 Hz'}

def env(path, n=160):
    w = wave.open(path); x = np.frombuffer(w.readframes(w.getnframes()), '<i2').reshape(-1, 2).mean(1)/32768
    k = len(x)//n; e = np.array([np.sqrt(np.mean(x[i*k:(i+1)*k]**2)) for i in range(n)])
    return [round(float(v), 3) for v in e/(e.max() or 1)]

def fmt(v):
    if v is None: return '—'
    if isinstance(v, float):
        if v > 1000 and v > 1e5: return '∞ (silences)'
        return f'{v:.2f}' if abs(v) < 100 else f'{v:.0f}'
    return str(v)

def tgt(t):
    lo, hi = t
    if lo is not None and hi is not None:
        return f'{fmt(float(lo))}' if lo == hi else f'{fmt(float(lo))} – {fmt(float(hi))}'
    return f'≥ {fmt(float(lo))}' if lo is not None else f'< {fmt(float(hi))}'

recs = []
for r in M['recipes']:
    c = r['code']; title, ref, desc = STYLE[c]
    dev = DEV.get(c, '').replace('{h}', fmt(r['native'].get('v2_hilbert_am_peak_hz')))
    rows = [dict(k=LABEL.get(k, k), t=tgt(v['target']), m=fmt(v['measured']), ok=v['ok']) for k, v in r['checks'].items()]
    recs.append(dict(code=c, file=f"mp3/{c}-{r['name']}.mp3", title=title, ref=ref, desc=desc, dev=dev,
                     bpm=r['bpm'], mode=r['mode'], rows=rows, nflags=len(r['flags']),
                     cpow=r['native']['centroid_power'], play=r['playback_lufs'],
                     env=env(f"{lab}/play/{c}-{r['name']}.wav")))
total_flags = sum(x['nflags'] for x in recs)
clean = sum(1 for x in recs if x['nflags'] == 0)
data = json.dumps(recs, ensure_ascii=False).replace('</', '<\\/')

page = f'''<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Synth lab audition</title>
<meta name="claude:search" content="An audition page for 14 short synthesizer demos, each imitating a sci-fi sound style from film, games or hyperpop. Each demo has a player, a one-line description of the style, a table of target versus measured sound metrics, and Pick, No or Maybe buttons with a notes box. A Copy my answers button gathers the choices as text. Dark navy page with gold pixel-font headings and waveform strips.">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Chakra+Petch:wght@400;600&display=swap" rel="stylesheet">
<style>
@font-face{{font-family:SovPix;src:url(SovereignPixel.ttf)}}
:root{{color-scheme:light dark;--bg:light-dark(#f4f1e8,#05070f);--card:light-dark(#fffdf6,#0a1020);--ink:light-dark(#141824,#e9e6dc);--dim:light-dark(#5a5f70,#9aa3c2);--gold:light-dark(#9a6a00,#ffd166);--line:light-dark(#d8d2c0,#2c355c);--ok:light-dark(#1d7a4a,#7fe0a8);--bad:light-dark(#b3261e,#ff7b6b);--lav:light-dark(#5b47b0,#c9b6ff)}}
:root[data-theme=light]{{color-scheme:light}}:root[data-theme=dark]{{color-scheme:dark}}
*{{box-sizing:border-box;min-width:0}}
body{{margin:0;background:var(--bg);color:var(--ink);font:16px/1.55 "Chakra Petch",system-ui,sans-serif;overflow-x:clip}}
h1,h2{{font-family:SovPix,"Chakra Petch",monospace;font-weight:400;line-height:1.05;color:var(--gold);margin:0}}
@media (prefers-reduced-motion:reduce){{*,*::before,*::after{{animation:none!important;transition:none!important}}}}
</style></head><body>
<style>
header{{padding:28px 16px 18px;max-width:1240px;margin:auto}}
h1{{font-size:clamp(32px,6vw,52px)}}
header p{{max-width:70ch;color:var(--dim);margin:.6em 0 0}}
#wall{{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));gap:6px;margin-top:18px}}
#wall button{{background:var(--card);border:1px solid var(--line);border-radius:6px;padding:6px 4px 4px;color:var(--ink);font:13px "Chakra Petch";cursor:pointer;min-height:44px}}
#wall button svg{{width:100%;height:38px;display:block}}
#wall button.p{{border-color:var(--ok)}}#wall button.n{{border-color:var(--bad)}}#wall button.m{{border-color:var(--gold)}}
@media(max-width:600px){{#wall{{grid-template-columns:repeat(4,minmax(0,1fr))}}}}
.sum{{display:flex;flex-wrap:wrap;gap:8px 22px;margin-top:14px;font-size:15px}}.sum b{{color:var(--gold);font-size:22px}}
</style>
<header>
<h1>Synth lab: 14 sci-fi patches</h1>
<p>Each demo is 20 s, rendered with numpy and scipy from the recipes in <code>RESEARCH-2026-12-13-synths.md</code>. The players use copies normalised to about −16 LUFS, so you compare the sound, not the loudness. Experiment only: nothing here goes into the game.</p>
<div id="wall"></div>
<div class="sum"><span><b>{clean}</b> of 14 pass every check</span><span><b>{total_flags}</b> flags in total, all shown</span><span><b id="done">0</b> / 14 answered</span></div>
</header>
<style>
main{{max-width:1240px;margin:auto;padding:0 16px 40px;display:grid;grid-template-columns:repeat(auto-fill,minmax(min(100%,380px),1fr));gap:14px}}
article{{background:var(--card);border:1px solid var(--line);border-radius:10px;padding:16px;display:flex;flex-direction:column;gap:10px;scroll-margin-top:12px}}
article h2{{font-size:24px}}.ref{{color:var(--lav);font-weight:600;font-size:15px}}.meta{{color:var(--dim);font-size:13px}}
article .wave svg{{width:100%;height:48px;display:block}}audio{{width:100%}}
table{{width:100%;border-collapse:collapse;font-size:14px}}td,th{{padding:4px 6px;border-bottom:1px solid var(--line);text-align:left}}th{{color:var(--dim);font-weight:400}}
td.ok{{color:var(--ok)}}td.bad{{color:var(--bad);font-weight:600}}
.dev{{font-size:13px;color:var(--dim);border-left:2px solid var(--gold);padding-left:8px}}
.ch{{display:flex;gap:8px}}.ch button{{flex:1;min-height:44px;border-radius:8px;border:1px solid var(--line);background:transparent;color:var(--ink);font:600 15px "Chakra Petch";cursor:pointer}}
.ch button[aria-pressed=true][data-v=Pick]{{background:var(--ok);color:var(--bg);border-color:var(--ok)}}
.ch button[aria-pressed=true][data-v=No]{{background:var(--bad);color:var(--bg);border-color:var(--bad)}}
.ch button[aria-pressed=true][data-v=Maybe]{{background:var(--gold);color:var(--bg);border-color:var(--gold)}}
textarea{{width:100%;min-height:52px;font:16px "Chakra Petch";background:var(--bg);color:var(--ink);border:1px solid var(--line);border-radius:8px;padding:8px}}
button:focus-visible,textarea:focus-visible{{outline:2px solid var(--gold);outline-offset:2px}}
</style>
<main id="list"></main>
<style>
footer{{max-width:1240px;margin:auto;padding:0 16px 48px}}
.notes{{font-size:14px;color:var(--dim);max-width:80ch}}
#copy{{min-height:48px;padding:0 22px;border-radius:8px;border:0;background:var(--gold);color:var(--bg);font:600 17px "Chakra Petch";cursor:pointer}}
#out{{width:100%;min-height:120px;margin-top:10px}}
</style>
<footer>
<h2 style="font-size:28px;margin-bottom:10px">Your answers</h2>
<p class="notes">Pick = keep exploring this sound. No = drop it. Maybe = unsure. Add a note on any card, then copy and paste the text into chat.</p>
<button id="copy">Copy my answers</button> <span id="cmsg" class="meta"></span>
<textarea id="out" readonly aria-label="Answers as text"></textarea>
<p class="notes"><b>How to read the checks.</b> Targets are the research file's estimates of each style, not measurements of the real recordings, so a red value is a prompt to listen, not proof the patch is wrong. Brightness is the magnitude-weighted spectral centroid from <code>variants2.measure()</code>. Any broadband noise (hats, snare noise, hiss, chip quantisation) pulls it up hard, which explains most of the red brightness values. The power-weighted centroid under each table shows the tonal body. Loudness and crest are measured on the native render, peak-normalised to −1 dBFS (R14 keeps its own clipped master). "Master glue" is a tanh soft-saturation stage that is not in the recipes. It is used on some patches to reach the style's loudness and is listed on those cards. Melodies, basslines and rhythms are generated from mode degrees with fixed seeds; nothing is transcribed from a reference.</p>
<p class="meta">Build synthlab-2026-12-13-0030 · Claude: synth-lab worker · source soundtrack/src/synths.py on branch synth-study</p>
</footer>
<script>
{{
const R={data};
const KEY='synthlab-1213';
let S={{}};try{{S=JSON.parse(localStorage.getItem(KEY)||'{{}}')}}catch(e){{}}
const esc=s=>String(s).replace(/[&<>"']/g,c=>({{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}}[c]));
const wave=(e,h)=>{{const n=e.length,w=n-1;const t=e.map((v,i)=>`${{i}},${{(h/2-v*(h/2-1)).toFixed(1)}}`).join(' ');const b=e.map((v,i)=>`${{i}},${{(h/2+v*(h/2-1)).toFixed(1)}}`).reverse().join(' ');return `<svg viewBox="0 0 ${{w}} ${{h}}" preserveAspectRatio="none" aria-hidden="true"><polygon points="${{t}} ${{b}}" fill="currentColor" opacity=".75"/></svg>`}};
document.getElementById('wall').innerHTML=R.map(r=>`<button data-c="${{r.code}}" style="color:var(--gold)">${{wave(r.env,38)}}<span style="color:var(--ink)">${{r.code.slice(1)}}</span></button>`).join('');
document.getElementById('list').innerHTML=R.map(r=>`<article id="${{r.code}}">
<div><h2>${{r.code}} · ${{esc(r.title)}}</h2><div class="ref">${{esc(r.ref)}}</div></div>
<div style="color:var(--gold)" class="wave">${{wave(r.env,48)}}</div>
<audio controls preload="none" src="${{r.file}}"></audio>
<div>${{esc(r.desc)}}</div>
<div class="meta">${{r.bpm}} BPM · ${{r.mode}} · player at ${{r.play}} LUFS≈ · ${{r.nflags?r.nflags+' flag'+(r.nflags>1?'s':''):'all checks pass'}}</div>
<table><thead><tr><th>Check</th><th>Target</th><th>Measured</th></tr></thead><tbody>${{r.rows.map(x=>`<tr><td>${{esc(x.k)}}</td><td>${{esc(x.t)}}</td><td class="${{x.ok?'ok':'bad'}}">${{esc(x.m)}} ${{x.ok?'✓':'✗'}}</td></tr>`).join('')}}</tbody></table>
<div class="meta">Power-weighted brightness: ${{Math.round(r.cpow)}} Hz</div>
${{r.dev?`<div class="dev">${{esc(r.dev)}}</div>`:''}}
<div class="ch" role="group" aria-label="Verdict for ${{r.code}}">${{['Pick','No','Maybe'].map(v=>`<button data-c="${{r.code}}" data-v="${{v}}" aria-pressed="false">${{v}}</button>`).join('')}}</div>
<textarea data-c="${{r.code}}" placeholder="Note (optional)" aria-label="Note for ${{r.code}}"></textarea>
</article>`).join('');
function save(){{try{{localStorage.setItem(KEY,JSON.stringify(S))}}catch(e){{}}}}
function paint(){{let d=0;for(const r of R){{const s=S[r.code]||{{}};if(s.v)d++;
document.querySelectorAll(`.ch button[data-c="${{r.code}}"]`).forEach(b=>b.setAttribute('aria-pressed',b.dataset.v===s.v));
const w=document.querySelector(`#wall button[data-c="${{r.code}}"]`);w.className=s.v==='Pick'?'p':s.v==='No'?'n':s.v==='Maybe'?'m':'';}}
document.getElementById('done').textContent=d;build();}}
function build(){{const L=['SYNTH LAB review 12-13 (synthlab-2026-12-13-0030):'];for(const r of R){{const s=S[r.code]||{{}};L.push(`${{r.code}} ${{r.title}}: ${{s.v||'(no answer)'}}${{s.n?' — '+s.n:''}}`)}}document.getElementById('out').value=L.join('\\n')}}
document.querySelectorAll('textarea[data-c]').forEach(t=>{{t.value=(S[t.dataset.c]||{{}}).n||'';t.addEventListener('input',()=>{{(S[t.dataset.c]=S[t.dataset.c]||{{}}).n=t.value;save();build()}})}});
document.addEventListener('click',e=>{{const b=e.target.closest('button');if(!b)return;
if(b.dataset.v){{const s=S[b.dataset.c]=S[b.dataset.c]||{{}};s.v=s.v===b.dataset.v?'':b.dataset.v;save();paint()}}
else if(b.closest('#wall')){{document.getElementById(b.dataset.c).scrollIntoView({{behavior:'smooth'}})}}
else if(b.id==='copy'){{build();const t=document.getElementById('out').value;navigator.clipboard.writeText(t).then(()=>document.getElementById('cmsg').textContent='Copied.',()=>{{const o=document.getElementById('out');o.select();document.getElementById('cmsg').textContent='Copy blocked: the text is selected below.'}})}}}});
document.addEventListener('play',e=>{{document.querySelectorAll('audio').forEach(a=>{{if(a!==e.target)a.pause()}})}},true);
paint();
}}
</script>
</body></html>'''
open(out, 'w').write(page)
print('wrote', out, len(page), 'bytes; flags', total_flags, 'clean', clean)
