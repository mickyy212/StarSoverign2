"""Star Sovereign II — soundtrack variants, round 2 (research-driven).
Claude: Goofy, 2026-12-11. Experiment-only; nothing here is wired into the game.

Why these exist (research 12-11):
 * Round-1 loops were 21-32 s. Standard advice is minutes, not seconds, before a
   loop repeats; short loops fatigue because the ear learns them.
 * Fatigue is caused by spectral buildup, dynamic stasis and rhythmic predictability.
   Fixes used here: slow filter movement across the loop body, a reverb-send swell
   buried mid-loop, phrases of unequal length, and instrumentation that rotates pass
   to pass instead of the material changing.
 * Keep dynamics FLAT at the loop boundary and put the movement in the middle, so the
   seam has no landmark. All modulation is periodic over the loop length, and the
   reverb is applied as a CIRCULAR convolution so the tail wraps into the start.
 * Stellaris direction (Waldetoft): synths blended with orchestral and ethnic colour,
   melody and a beat that pushes forward, sometimes in odd metres. Not pure ambience.
 * Vangelis/CS-80 colour: two slightly detuned saws, a 12 dB low-pass moved per note,
   per-note brightness variation, long hall reverb.
 * Adaptive option: the STEMS set renders the same bed as separate layers that sum,
   for vertical layering (all layers run in sync; game state controls gains).
"""
import numpy as np, wave, json, os, sys
from scipy.signal import butter, lfilter

SR = 44100
ROOT_MIDI = 57  # A3

MODES = {
    'aeolian':    [0, 2, 3, 5, 7, 8, 10],
    'dorian':     [0, 2, 3, 5, 7, 9, 10],
    'phrygian':   [0, 1, 3, 5, 7, 8, 10],
    'lydian':     [0, 2, 4, 6, 7, 9, 11],
    'mixolydian': [0, 2, 4, 5, 7, 9, 10],
    'locrian':    [0, 1, 3, 5, 6, 8, 10],
}

# the same 32-beat melody as round 1, so every track is the same tune
MELODY = [
    (0.0, 5, 0, 1.5), (1.5, 1, 1, 2.5),
    (4.0, 7, 0, 1.0), (5.0, 5, 0, 1.0), (6.0, 4, 0, 2.0),
    (8.0, 3, 0, 1.5), (9.5, 5, 0, 2.5),
    (12.0, 4, 0, 1.0), (13.0, 3, 0, 1.0), (14.0, 2, 0, 2.0),
    (16.0, 1, 1, 2.0), (18.0, 3, 1, 2.0),
    (20.0, 2, 1, 1.0), (21.0, 7, 0, 1.0), (22.0, 5, 0, 2.0),
    (24.0, 6, 0, 1.5), (25.5, 5, 0, 1.5),
    (27.0, 4, 0, 1.0), (28.0, 3, 0, 1.0), (29.0, 1, 0, 3.0),
]
CHORD_DEGREES = [[1, 3, 5], [6, 1, 3, 5], [3, 5, 7], [5, 7, 2]]
ARP_DEGREES   = [[1, 3, 5, 3], [6, 1, 5, 1], [3, 5, 7, 5], [5, 2, 5, 2]]

def f_of(degree, octv, mode, shift=0):
    sc = MODES[mode]; d = (degree - 1) % 7; ex = (degree - 1) // 7
    return 440.0 * 2 ** ((ROOT_MIDI + sc[d] + 12 * (octv + ex) + shift - 69) / 12.0)

def adsr(n, a, d, r, sus=0.7):
    e = np.zeros(n)
    A = min(int(a*SR), n); D = min(int(d*SR), n-A); R = min(int(r*SR), n-A-D)
    S = max(n-A-D-R, 0); k = 0
    if A: e[k:k+A] = np.linspace(0, 1, A); k += A
    if D: e[k:k+D] = np.linspace(1, sus, D); k += D
    if S: e[k:k+S] = sus; k += S
    if R: e[k:k+R] = np.linspace(sus, 0, R)
    return e

def lp(x, fc, order=2):
    b, a = butter(order, min(fc/(SR/2), 0.99), 'low'); return lfilter(b, a, x)
def hp(x, fc, order=2):
    b, a = butter(order, min(fc/(SR/2), 0.99), 'high'); return lfilter(b, a, x)

def _resp(fc, order, n, kind='low'):
    from scipy.signal import freqz
    b, a = butter(order, min(fc/(SR/2), 0.99), kind)
    w = np.fft.rfftfreq(n, 1/SR)/(SR/2)*np.pi
    _, h = freqz(b, a, worN=w)
    return np.abs(h)

def lpc(x, fc, order=2):
    """Circular low-pass (magnitude only, FFT domain) — no startup transient and no
    discontinuity at the loop boundary, unlike a causal IIR pass."""
    return np.real(np.fft.irfft(np.fft.rfft(x)*_resp(fc, order, len(x), 'low'), len(x)))

def hpc(x, fc, order=2):
    return np.real(np.fft.irfft(np.fft.rfft(x)*_resp(fc, order, len(x), 'high'), len(x)))

def snap(f, DUR):
    """Round a continuous tone to a whole number of cycles over the loop, so the
    waveform itself joins exactly."""
    return max(1.0, round(f*DUR))/DUR

def saw(f, n, ph=0.0):  p = (np.arange(n)*f/SR + ph) % 1.0; return 2*p - 1
def tri(f, n, ph=0.0):  p = (np.arange(n)*f/SR + ph) % 1.0; return 4*np.abs(p-0.5) - 1
def sine(f, n, ph=0.0):           return np.sin(2*np.pi*(np.arange(n)*f/SR + ph))
def sine_t(f, t, ph=0.0):         return np.sin(2*np.pi*(f*t + ph))

def circ_reverb(x, decay=2.0, mix=0.35, pre=0.02, seed=5):
    """Circular convolution reverb: the tail wraps to the start, so the loop join
    stays seamless and the start already carries the room (research: match the
    ambience at the boundary)."""
    rng = np.random.default_rng(seed)
    L = int(decay*SR); ir = rng.standard_normal(L) * np.exp(-np.arange(L)/(decay*0.33*SR))
    ir[:int(pre*SR)] = 0.0
    ir = lp(ir, 5200); ir /= np.sqrt(np.sum(ir**2))
    n = len(x); pad = np.zeros(n); pad[:min(L, n)] = ir[:min(L, n)]
    wet = np.real(np.fft.irfft(np.fft.rfft(x)*np.fft.rfft(pad), n))
    wet /= (np.max(np.abs(wet)) + 1e-12); wet *= np.max(np.abs(x)) + 1e-12
    return (1-mix)*x + mix*wet

def sweep(x, t, DUR, lo=700, hi=4200, cycles=1, depth=1.0):
    """Spectral movement without a per-sample filter: crossfade a dark and a bright
    copy with a curve that is periodic over the loop (so the seam is flat)."""
    a = lpc(x, lo); b = lpc(x, hi)
    g = 0.5 - 0.5*np.cos(2*np.pi*cycles*t/DUR)       # 0 at both ends -> flat boundary
    g = 0.5 + depth*(g - 0.5)
    return a*(1-g) + b*g

def pluck(f, n, bright=1.0):
    """FM-ish bell/tubular pluck (Oldfield colour)."""
    t = np.arange(n)/SR
    idx = 2.4*bright*np.exp(-t*5.5)
    y = np.sin(2*np.pi*f*t + idx*np.sin(2*np.pi*f*3.01*t))
    return y * np.exp(-t*2.6)

def choir(f, n, det=0.004, breath=0.05, seed=1):
    """Vowel-ish formant stack + breath (Stellaris used voice as an instrument)."""
    rng = np.random.default_rng(seed); t = np.arange(n)/SR
    vib = 1 + 0.004*np.sin(2*np.pi*4.6*t + rng.random()*6)
    y = np.zeros(n)
    for h, amp in ((1, 1.0), (2, .32), (3, .18), (4, .10), (5, .06)):
        y += amp*np.sin(2*np.pi*f*h*vib*t + rng.random()*6)
    for fc, q, g in ((730, 70, .9), (1090, 90, .5), (2440, 160, .25)):   # formants
        b, a = butter(2, [max(fc-q, 40)/(SR/2), min(fc+q, 12000)/(SR/2)], 'band')
        y += g*lfilter(b, a, y)
    y += breath*lp(rng.standard_normal(n), 3000)*0.2
    y *= (1 + 0.03*np.sin(2*np.pi*0.7*t))
    return y/(np.max(np.abs(y))+1e-9)

def reed(f, n, seed=2):
    """Duduk-ish double reed: odd harmonics, breath, slow swell."""
    rng = np.random.default_rng(seed); t = np.arange(n)/SR
    vib = 1 + 0.006*np.sin(2*np.pi*5.2*t)
    y = (np.sin(2*np.pi*f*vib*t) + .45*np.sin(2*np.pi*3*f*vib*t)
         + .2*np.sin(2*np.pi*5*f*vib*t) + .08*np.sin(2*np.pi*7*f*vib*t))
    y += 0.06*lp(rng.standard_normal(n), 2200)
    return lp(y, 3400)/2.0

def frame_drum(n, seed=3):
    rng = np.random.default_rng(seed); t = np.arange(n)/SR
    body = np.sin(2*np.pi*98*t*(1-0.35*np.exp(-t*30)))*np.exp(-t*11)
    skin = lp(rng.standard_normal(n), 2400)*np.exp(-t*34)*0.5
    return body + skin

def kick(n):
    t = np.arange(n)/SR
    return np.sin(2*np.pi*58*t*(1-0.5*np.exp(-t*26)))*np.exp(-t*12)

def tick(n, seed=4):
    rng = np.random.default_rng(seed); t = np.arange(n)/SR
    return hp(rng.standard_normal(n), 4200)*np.exp(-t*90)*0.45

def place(buf, x, start):
    i = int(start*SR); j = min(i+len(x), len(buf))
    if i >= len(buf): return
    buf[i:j] += x[:j-i]

def place_wrap(buf, x, start):
    """Place with wrap-around, so a note crossing the loop end continues at the start."""
    N = len(buf); i = int(start*SR) % N; L = len(x)
    if i+L <= N: buf[i:i+L] += x
    else:
        k = N-i; buf[i:] += x[:k]; buf[:L-k] += x[k:]

# ------------------------------------------------------------------ track builders
def long_form(mode='aeolian', bpm=68, passes=(8, 8, 10, 6), seed=11, lead_from=2,
              arp_from=1, bell_from=2, pulse=False, bpb=4.0):
    """Four passes of the same melody with UNEQUAL phrase lengths and instrumentation
    that rotates pass to pass. ~2.5-3 min."""
    spb = 60.0/bpm
    total_beats = sum(p*bpb for p in passes)
    DUR = total_beats*spb
    N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR

    # drone, always: root + fifth, slow beating
    for f, g in ((f_of(1, -1, mode), .5), (f_of(5, -1, mode), .3), (f_of(1, 0, mode), .2)):
        f = snap(f, DUR)
        buf += g*0.22*(saw(f, N) + saw(snap(f*1.004, DUR), N, .3))*0.5
    buf = lpc(buf, 420)

    beat = 0.0
    for pi, bars in enumerate(passes):
        shift = (0, 0, 5, -3)[pi % 4]          # pass 3 lifts a fourth: variation, not a landmark
        pass_beats = bars*bpb
        # pad: chords, one per two bars
        for ci in range(int(bars/2) or 1):
            degs = CHORD_DEGREES[(pi+ci) % 4]
            d = 2*bpb*spb
            n = int(d*SR)
            e = adsr(n, d*.35, d*.2, d*.4, .75)
            for dg in degs:
                f = f_of(dg, 0, mode, shift)
                v = (saw(f, n) + saw(f*1.006, n, .25) + tri(f*0.5, n))/3
                place_wrap(buf, lp(v, 1500)*e*0.1, (beat + ci*2*bpb)*spb)
        # arpeggio from pass `arp_from`
        if pi >= arp_from:
            step = 0.5
            k = 0
            while k < pass_beats:
                degs = ARP_DEGREES[(pi + int(k//bpb)) % 4]
                f = f_of(degs[int(k/step) % 4], 1, mode, shift)
                n = int(step*spb*SR)
                place_wrap(buf, tri(f, n)*adsr(n, .005, .06, step*spb*.7, .25)*0.07,
                           (beat+k)*spb)
                k += step
        # bells from pass `bell_from`, on irregular beats (research: irregular fills)
        if pi >= bell_from:
            for off in (1.5, 6.0, 11.5, 19.0, 26.5):
                if off < pass_beats:
                    f = f_of((1, 5, 3, 7, 5)[int(off) % 5], 1, mode, shift)
                    n = int(1.6*SR); place_wrap(buf, pluck(f, n)*0.09, (beat+off)*spb)
        # lead from pass `lead_from`
        if pi >= lead_from:
            for (mb, dg, oc, ln) in MELODY:
                if mb >= pass_beats: continue
                f = f_of(dg, oc, mode, shift)
                n = int(ln*spb*SR)
                v = (saw(f, n) + saw(f*1.003, n, .4))*0.5
                br = 1700 + 900*np.sin(mb)        # per-note brightness
                place_wrap(buf, lp(v, br)*adsr(n, .06, .12, ln*spb*.5, .6)*0.085,
                           (beat+mb)*spb)
        if pulse:
            k = 0
            while k < pass_beats:
                n = int(.5*spb*SR)
                place_wrap(buf, kick(n)*0.17, (beat+k)*spb)
                if (k % bpb) not in (0,):
                    place_wrap(buf, tick(int(.1*SR))*0.5, (beat+k+0.5)*spb)
                k += 1
        beat += pass_beats

    buf = sweep(buf, t, DUR, 650, 4300, cycles=2, depth=.55)      # anti spectral-buildup
    swell = 0.22 + 0.2*(0.5-0.5*np.cos(2*np.pi*t/DUR))            # reverb swell mid-loop
    dry = buf.copy(); wet = circ_reverb(buf, 2.4, 1.0, seed=seed)
    buf = dry*(1-swell) + wet*swell
    return buf, DUR, bpm, mode, bpb

def vangelis(mode='aeolian', bpm=58, bars=44, bpb=4.0, seed=21):
    """CS-80 colour: two slightly detuned saws, a low-pass moved per note, long hall."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    for f, g in ((f_of(1, -1, mode), .55), (f_of(5, -1, mode), .25)):
        f = snap(f, DUR)
        buf += g*0.2*lpc(saw(f, N) + saw(snap(f*1.0035, DUR), N, .2), 300)*0.5
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = 2*bpb*spb; n = int(d*SR)
        e = adsr(n, d*.45, d*.15, d*.4, .8)
        for dg in degs:
            f = f_of(dg, 0, mode)
            v = (saw(f, n) + saw(f*1.007, n, .33))*0.5
            place_wrap(buf, lp(v, 1250)*e*0.1, ci*2*bpb*spb)
    # brass swells: each note gets its own filter envelope, bright on attack
    reps = max(2, int(bars*bpb/32))
    for rep in range(reps):
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode); n = int(ln*spb*1.15*SR)
            v = (saw(f, n) + saw(f*1.004, n, .5))*0.5
            env_f = adsr(n, ln*spb*.25, ln*spb*.2, ln*spb*.55, .62)
            br_hi = lp(v, 3100); br_lo = lp(v, 900)
            g = np.linspace(0, 1, n)**0.6 * np.exp(-np.linspace(0, 2.2, n))   # opens, then closes
            shift = (0, 0, 5, -3, 0, 2, 5, -3)[rep % 8]
            f = f_of(dg, oc, mode, shift)
            place_wrap(buf, (br_lo*(1-g) + br_hi*g)*env_f*0.105, (rep*34 + mb)*spb)
    buf = sweep(buf, t, DUR, 600, 3600, cycles=1, depth=.4)
    return circ_reverb(buf, 3.4, 0.42, seed=seed), DUR, bpm, mode, bpb

def ostinato(mode='dorian', bpm=92, bars=56, bpb=4.0, seed=31):
    """Oldfield colour: tubular-bell ostinato, 5-against-4 secondary pattern, late counter-melody."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    _d = snap(f_of(1, -1, mode), DUR)
    buf += 0.2*lpc(saw(_d, N) + saw(snap(_d*1.004, DUR), N, .3), 320)*0.5
    k = 0.0
    seq = [1, 5, 3, 5, 7, 5, 3, 2]
    i = 0
    while k < bars*bpb:
        f = f_of(seq[i % len(seq)], 1, mode)
        place_wrap(buf, pluck(f, int(1.1*SR), 1.1)*0.085, k*spb); k += 0.5; i += 1
    k = 0.0; j = 0                                  # 5-against-4: a second pulse in fives
    while k < bars*bpb:
        f = f_of([1, 3, 5][j % 3], 2, mode)
        place_wrap(buf, pluck(f, int(.7*SR), .7)*0.045, k*spb); k += 1.25; j += 1
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = 2*bpb*spb; n = int(d*SR)
        e = adsr(n, d*.4, d*.2, d*.4, .7)
        for dg in degs:
            f = f_of(dg, 0, mode)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.006, n, .2))*0.5, 1400)*e*0.085, ci*2*bpb*spb)
    for rep in range(max(1, bars//16)):             # counter-melody, entering late then recurring
        shift = (0, 5, -3, 2)[rep % 4]
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode, shift); n = int(ln*spb*SR)
            place_wrap(buf, lp(reed(f, n), 2600)*adsr(n, .08, .1, ln*spb*.5, .6)*0.075,
                       (bars*bpb/2 + rep*32 + mb)*spb)
    buf = sweep(buf, t, DUR, 800, 4600, cycles=2, depth=.5)
    return circ_reverb(buf, 2.0, 0.3, seed=seed), DUR, bpm, mode, bpb

def choral(mode='aeolian', bpm=54, bars=40, bpb=4.0, seed=41):
    """Choir + low strings: the orchestral half of the Stellaris blend."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = 2*bpb*spb; n = int(d*SR)
        e = adsr(n, d*.4, d*.2, d*.4, .8)
        for si, dg in enumerate(degs):
            place_wrap(buf, choir(f_of(dg, 0, mode), n, seed=seed+si+ci)*e*0.085, ci*2*bpb*spb)
        for dg in degs[:2]:                     # low strings-ish bed
            f = f_of(dg, -1, mode)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.005, n, .2))*0.5, 700)*e*0.075, ci*2*bpb*spb)
    for rep in range(max(1, bars//16)):
        shift = (0, 5, -3, 2)[rep % 4]
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode, shift); n = int(ln*spb*SR)
            place_wrap(buf, choir(f, n, seed=seed+int(mb)+rep)*adsr(n, .25, .2, ln*spb*.5, .7)*0.06,
                       (rep*32 + mb)*spb)
    buf = sweep(buf, t, DUR, 550, 3200, cycles=1, depth=.35)
    return circ_reverb(buf, 3.8, 0.45, seed=seed), DUR, bpm, mode, bpb

def ethnic_98(mode='phrygian', bpm=104, bars=48, bpb=4.5, seed=51):
    """Frame drum + double reed in 9/8 — the 'ethnic instruments' and odd-metre notes."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    _d = snap(f_of(1, -1, mode), DUR)
    buf += 0.2*lpc(saw(_d, N)+saw(snap(_d*1.003, DUR), N, .4), 300)*0.5
    pat = [1, 0, .5, 1, 0, .5, 1, 0, 0]          # 9 eighths, accents 1 4 7
    k = 0.0; i = 0
    while k < bars*bpb:
        g = pat[i % 9]
        if g: place_wrap(buf, frame_drum(int(.5*SR), seed=seed+i)*0.15*g, k*spb)
        k += 0.5; i += 1
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = 2*bpb*spb; n = int(d*SR)
        e = adsr(n, d*.3, d*.2, d*.45, .7)
        for dg in degs:
            f = f_of(dg, 0, mode)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.006, n, .2))*0.5, 1300)*e*0.08, ci*2*bpb*spb)
    for rep in range(max(1, bars//16)):
        shift = (0, 5, -3, 2)[rep % 4]
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode, shift); n = int(ln*spb*1.1*SR)
            place_wrap(buf, reed(f, n, seed=seed+int(mb)+rep)*adsr(n, .1, .12, ln*spb*.5, .62)*0.1,
                       (rep*36 + mb*1.125)*spb)
    buf = sweep(buf, t, DUR, 700, 4000, cycles=2, depth=.45)
    return circ_reverb(buf, 2.2, 0.32, seed=seed), DUR, bpm, mode, bpb

def march_54(mode='mixolydian', bpm=100, bars=52, bpb=2.5, seed=61):
    """A beat that pushes, in 5/4 — 'melody and a beat', another odd metre."""
    spb = 60.0/bpm; DUR = bars*bpb*2*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    buf += 0.18*lpc(saw(snap(f_of(1, -1, mode), DUR), N)+saw(snap(f_of(5, -1, mode), DUR), N, .2), 330)*0.5
    k = 0.0; i = 0
    while k < bars*bpb*2:
        if i % 5 in (0, 3): place_wrap(buf, kick(int(.45*SR))*0.18, k*spb)
        if i % 5 in (1, 2, 4): place_wrap(buf, tick(int(.09*SR), seed=seed+i)*0.5, k*spb)
        k += 1.0; i += 1
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = bpb*2*spb; n = int(d*SR)
        e = adsr(n, d*.2, d*.2, d*.5, .72)
        for dg in degs:
            f = f_of(dg, 0, mode)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.007, n, .3))*0.5, 1600)*e*0.08, ci*bpb*2*spb)
    for rep in range(max(1, bars//13)):
        shift = (0, 5, -3, 2)[rep % 4]
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode, shift); n = int(ln*spb*SR)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.004, n, .5))*0.5, 2300)
                       *adsr(n, .04, .1, ln*spb*.5, .6)*0.085, (rep*30 + mb)*spb)
    buf = sweep(buf, t, DUR, 900, 4800, cycles=2, depth=.5)
    return circ_reverb(buf, 1.8, 0.28, seed=seed), DUR, bpm, mode, bpb

def discovery(mode='lydian', bpm=74, bars=44, bpb=4.0, seed=71):
    """Brightest mode in the set — first contact, exploration, a good ending."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    _d = snap(f_of(1, -1, mode), DUR)
    buf += 0.18*lpc(saw(_d, N)+saw(snap(_d*1.004, DUR), N, .3), 380)*0.5
    k = 0.0; i = 0
    while k < bars*bpb:                       # shimmering 16th arpeggio, high and quiet
        degs = ARP_DEGREES[int(k//bpb) % 4]
        f = f_of(degs[i % 4], 2, mode)
        place_wrap(buf, tri(f, int(.3*SR))*adsr(int(.3*SR), .004, .04, .2, .2)*0.035, k*spb)
        k += 0.25; i += 1
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = 2*bpb*spb; n = int(d*SR)
        e = adsr(n, d*.35, d*.2, d*.45, .78)
        for dg in degs:
            f = f_of(dg, 0, mode)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.005, n, .25))*0.5, 1700)*e*0.09, ci*2*bpb*spb)
        place_wrap(buf, choir(f_of(degs[0], 1, mode), n, seed=seed+ci)*e*0.05, ci*2*bpb*spb)
    for rep in range(max(1, bars//16)):
        shift = (0, 5, -3, 2)[rep % 4]
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode, shift); n = int(ln*spb*SR)
            place_wrap(buf, pluck(f, min(n, int(1.8*SR)), 1.3)*0.08, (rep*34 + mb)*spb)
    buf = sweep(buf, t, DUR, 1000, 5200, cycles=1, depth=.4)
    return circ_reverb(buf, 2.6, 0.36, seed=seed), DUR, bpm, mode, bpb

def unmade(mode='locrian', bpm=52, bars=36, bpb=4.0, seed=81):
    """The Unmade / Void-rot: flat fifth, inharmonic bells, sub weight. Dread, not horror —
    the melody is still there, per the Into the Breach warning about going too quiet."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); buf = np.zeros(N); t = np.arange(N)/SR
    for f, g in ((f_of(1, -2, mode), .6), (f_of(1, -1, mode), .3), (f_of(1, -1, mode)*1.49, .18)):
        f = snap(f, DUR)
        buf += g*0.22*lpc(saw(f, N)+saw(snap(f*1.002, DUR), N, .3), 240)*0.5
    rng = np.random.default_rng(seed)
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; d = 2*bpb*spb; n = int(d*SR)
        e = adsr(n, d*.4, d*.2, d*.4, .7)
        for dg in degs:
            f = f_of(dg, 0, mode)
            place_wrap(buf, lp((saw(f, n)+saw(f*1.009, n, .4))*0.5, 1100)*e*0.085, ci*2*bpb*spb)
    for off in (2.3, 7.1, 13.7, 21.3, 30.9, 38.5):     # inharmonic bells, irregular
        if off < bars*bpb:
            f = f_of(int(off) % 7 + 1, 1, mode)*1.021
            place_wrap(buf, pluck(f, int(2.2*SR), 1.6)*0.07, off*spb)
    for rep in range(max(1, bars//14)):
        shift = (0, 5, -3, 2)[rep % 4]
        for (mb, dg, oc, ln) in MELODY:
            f = f_of(dg, oc, mode, shift); n = int(ln*spb*SR)
            place_wrap(buf, lp(reed(f, n, seed=seed+int(mb)+rep), 1800)
                       *adsr(n, .2, .15, ln*spb*.5, .6)*0.075, (rep*33 + mb)*spb)
    buf = sweep(buf, t, DUR, 420, 2600, cycles=2, depth=.45)
    return circ_reverb(buf, 4.2, 0.46, seed=seed), DUR, bpm, mode, bpb

# ----------------------------------------------------------------------- stems
def stems(mode='aeolian', bpm=68, bars=40, bpb=4.0, seed=91):
    """Five layers of ONE bed, same length and tempo, built to sum. For vertical
    layering: run them all in sync and let game state control the gains."""
    spb = 60.0/bpm; DUR = bars*bpb*spb; N = int(DUR*SR); t = np.arange(N)/SR
    out = {}
    d = np.zeros(N)
    for f, g in ((f_of(1, -1, mode), .55), (f_of(5, -1, mode), .3)):
        f = snap(f, DUR)
        d += g*0.22*lpc(saw(f, N)+saw(snap(f*1.004, DUR), N, .3), 400)*0.5
    out['drone'] = d
    p = np.zeros(N)
    for ci in range(bars//2):
        degs = CHORD_DEGREES[ci % 4]; dd = 2*bpb*spb; n = int(dd*SR)
        e = adsr(n, dd*.35, dd*.2, dd*.45, .75)
        for dg in degs:
            f = f_of(dg, 0, mode)
            place_wrap(p, lp((saw(f, n)+saw(f*1.006, n, .25))*0.5, 1500)*e*0.1, ci*2*bpb*spb)
    out['pad'] = p
    a = np.zeros(N); k = 0.0; i = 0
    while k < bars*bpb:
        degs = ARP_DEGREES[int(k//bpb) % 4]; f = f_of(degs[i % 4], 1, mode)
        n = int(.5*spb*SR)
        place_wrap(a, tri(f, n)*adsr(n, .005, .06, .3, .25)*0.08, k*spb); k += .5; i += 1
    out['arp'] = a
    u = np.zeros(N); k = 0.0; i = 0
    while k < bars*bpb:
        if i % 2 == 0: place_wrap(u, kick(int(.45*SR))*0.18, k*spb)
        else: place_wrap(u, tick(int(.09*SR), seed=seed+i)*0.5, k*spb)
        k += 1.0; i += 1
    out['pulse'] = u
    l = np.zeros(N)
    for rep in range(max(1, bars//16)):
      shift = (0, 5, -3, 2)[rep % 4]
      for (mb, dg, oc, ln) in MELODY:
        f = f_of(dg, oc, mode, shift); n = int(ln*spb*SR)
        place_wrap(l, lp((saw(f, n)+saw(f*1.003, n, .4))*0.5, 1900+700*np.sin(mb))
                   *adsr(n, .06, .12, ln*spb*.5, .6)*0.09, (rep*34 + mb)*spb)
    out['lead'] = l
    targets = {'drone': .055, 'pad': .075, 'arp': .05, 'pulse': .07, 'lead': .08}
    for k2 in out:
        v = circ_reverb(out[k2], 2.4, 0.3, seed=seed)
        r = float(np.sqrt(np.mean(v**2))) + 1e-12
        out[k2] = v*(targets[k2]/r)
    return out, DUR, bpm, mode, bpb

# ------------------------------------------------------------------- measure / write
def measure(buf, DUR, bpm, mode, bpb, name):
    N = len(buf)
    X = np.abs(np.fft.rfft(buf)); fr = np.fft.rfftfreq(N, 1/SR)
    def be(lo, hi):
        m = (fr >= lo) & (fr < hi); return float(np.sum(X[m]**2))
    tot = be(20, 20000) + 1e-18
    rms = float(np.sqrt(np.mean(buf**2))); peak = float(np.max(np.abs(buf)))
    b, a = butter(2, 60/(SR/2), 'high')
    lufs = float(-0.691 + 10*np.log10(np.mean(lfilter(b, a, buf)**2) + 1e-12))
    hop = int(0.5*SR)
    st = np.array([np.sqrt(np.mean(buf[i:i+hop]**2)) for i in range(0, N-hop, hop)])
    def rough(f1, f2):
        s = 0.24/(0.0207*min(f1, f2)+18.96); x = s*abs(f2-f1)
        return 5.0*(np.exp(-3.5*x)-np.exp(-5.75*x))
    diss = []
    for degs in CHORD_DEGREES:
        fs = [f_of(dg, 0, mode) for dg in degs]; r = 0.0
        for i in range(len(fs)):
            for j in range(i+1, len(fs)):
                for h1 in range(1, 5):
                    for h2 in range(1, 5):
                        r += rough(fs[i]*h1, fs[j]*h2)/(h1*h2)
        diss.append(round(r, 2))
    meter = f"{int(bpb*2)}/8" if bpb % 1 else f"{int(bpb)}/4"
    return {
        'name': name, 'duration_s': round(DUR, 2), 'bpm': bpm, 'meter': meter, 'mode': mode,
        'rms_dbfs': round(20*np.log10(rms+1e-12), 2), 'approx_lufs': round(lufs, 2),
        'crest_db': round(20*np.log10(peak/(rms+1e-12)), 2),
        'centroid_hz': round(float(np.sum(fr*X)/np.sum(X)), 1),
        'sub_pct': round(be(20,120)/tot*100, 1), 'low_pct': round(be(120,500)/tot*100, 1),
        'mid_pct': round(be(500,2000)/tot*100, 1), 'high_pct': round(be(2000,8000)/tot*100, 2),
        'loop_join_abs': round(abs(float(buf[0]-buf[-1])), 7),
        'loudness_swing': round(float(st.max()/max(st.min(), 1e-9)), 2),
        'mean_chord_roughness': round(float(np.mean(diss)), 2), 'chord_roughness': diss,
    }

def shape(buf, nenv=220, nspec=96):
    e = np.abs(buf); k = len(e)//nenv
    env = [float(np.sqrt(np.mean(e[i*k:(i+1)*k]**2))) for i in range(nenv)]
    m = max(env) or 1; env = [round(v/m, 4) for v in env]
    X = np.abs(np.fft.rfft(buf[:1 << 18])); fr = np.fft.rfftfreq(1 << 18, 1/SR)
    edges = np.geomspace(40, 12000, nspec+1); sp = []
    for i in range(nspec):
        msk = (fr >= edges[i]) & (fr < edges[i+1])
        sp.append(float(np.sqrt(np.mean(X[msk]**2))) if msk.any() else 0.0)
    m = max(sp) or 1
    return {'env': env, 'spec': [round(v/m, 4) for v in sp]}

def write_wav(buf, path):
    sh = int(0.008*SR)
    L = buf.copy(); R = np.roll(buf, sh)*0.6 + buf*0.4
    m = np.stack([L, R], 1); m = m/np.max(np.abs(m))*0.89
    for ci in (0, 1):
        ch = m[:, ci]; j = abs(float(ch[0]-ch[-1])); typ = float(np.mean(np.abs(np.diff(ch))))
        if j > 3*typ: print(f'  WARN {os.path.basename(path)} ch{ci} join {j:.5f} vs typ {typ:.5f}')
    w = wave.open(path, 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((m*32767).astype('<i2').tobytes()); w.close()

TRACKS = [
    ('6-long-aeolian',   lambda: long_form('aeolian', 64, (8, 10, 8, 12, 10, 6, 8, 14))),
    ('7-vangelis-brass', lambda: vangelis()),
    ('8-oldfield-ostinato', lambda: ostinato()),
    ('9-choir-orchestral', lambda: choral()),
    ('10-ethnic-9-8',    lambda: ethnic_98()),
    ('11-march-5-4',     lambda: march_54()),
    ('12-discovery-lydian', lambda: discovery()),
    ('13-unmade-locrian', lambda: unmade()),
    ('14-long-war',      lambda: long_form('phrygian', 84, (8, 6, 10, 8, 12, 8, 10, 6), seed=15,
                                           lead_from=1, arp_from=0, bell_from=3, pulse=True)),
]

if __name__ == '__main__':
    out = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/snd2'
    os.makedirs(out + '/audio', exist_ok=True)
    mets, shapes = [], {}
    for name, fn in TRACKS:
        buf, DUR, bpm, mode, bpb = fn()
        buf = buf/np.max(np.abs(buf))*0.89
        m = measure(buf, DUR, bpm, mode, bpb, name); mets.append(m); shapes[name] = shape(buf)
        write_wav(buf, f'{out}/audio/star-sovereign-{name}.wav')
        print(f"{name:22s} {DUR:6.1f}s  centroid {m['centroid_hz']:7.1f}  lufs {m['approx_lufs']:6.2f}  "
              f"crest {m['crest_db']:5.2f}  swing {m['loudness_swing']:5.2f}  join {m['loop_join_abs']}")
    st, DUR, bpm, mode, bpb = stems()
    mix = sum(st.values())
    for k, v in list(st.items()) + [('mix', mix)]:
        v = v/np.max(np.abs(mix))*0.89
        nm = f'stem-{k}'
        m = measure(v, DUR, bpm, mode, bpb, nm); mets.append(m); shapes[nm] = shape(v)
        write_wav(v, f'{out}/audio/star-sovereign-{nm}.wav')
        print(f"{nm:22s} {DUR:6.1f}s  lufs {m['approx_lufs']:6.2f}  join {m['loop_join_abs']}")
    json.dump(mets, open(f'{out}/variant2-metrics.json', 'w'), indent=1)
    json.dump(shapes, open(f'{out}/shapes2.json', 'w'), indent=1)
    print('tracks:', len(mets))
