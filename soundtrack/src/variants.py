import numpy as np, wave, json, os
from scipy.signal import butter, lfilter

SR = 44100
ROOT_MIDI = 57  # A3 = degree 1

MODES = {
    'aeolian':  [0, 2, 3, 5, 7, 8, 10],
    'dorian':   [0, 2, 3, 5, 7, 9, 10],
    'phrygian': [0, 1, 3, 5, 7, 8, 10],
}

# melody as (beat, degree, octave_offset, length_in_beats) over 32 beats of 4/4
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

# chord roots as scale degrees -> i, VI, III, v
CHORD_DEGREES = [[1, 3, 5], [6, 1, 3, 5], [3, 5, 7], [5, 7, 2]]
ARP_DEGREES = [[1, 3, 5, 3], [6, 1, 5, 1], [3, 5, 7, 5], [5, 2, 5, 2]]


def f_of(degree, octv, mode, root_shift=0):
    sc = MODES[mode]
    d = (degree - 1) % 7
    extra = (degree - 1) // 7
    semi = sc[d] + 12 * (octv + extra) + root_shift
    return 440.0 * 2 ** ((ROOT_MIDI + semi - 69) / 12.0)


def env(n, a, d, r, sus=0.7):
    e = np.zeros(n)
    A = min(int(a * SR), n); D = min(int(d * SR), n - A)
    R = min(int(r * SR), n - A - D); S = max(n - A - D - R, 0)
    k = 0
    if A: e[k:k+A] = np.linspace(0, 1, A); k += A
    if D: e[k:k+D] = np.linspace(1, sus, D); k += D
    if S: e[k:k+S] = sus; k += S
    if R: e[k:k+R] = np.linspace(sus, 0, R)
    return e


def lp(x, fc, order=2):
    b, a = butter(order, min(fc / (SR / 2), 0.99), 'low')
    return lfilter(b, a, x)


def saw(f, n, ph=0.0):
    p = (np.arange(n) * f / SR + ph) % 1.0
    return 2 * p - 1


def tri(f, n, ph=0.0):
    p = (np.arange(n) * f / SR + ph) % 1.0
    return 4 * np.abs(p - 0.5) - 1


def render(cfg):
    rng = np.random.default_rng(cfg.get('seed', 7))
    bpm = cfg['bpm']; mode = cfg['mode']
    bpb = cfg.get('beats_per_bar', 4.0)
    bars = cfg.get('bars', 8)
    BEAT = 60.0 / bpm
    total_beats = bars * bpb
    DUR = total_beats * BEAT
    N = int(round(DUR * SR))
    t = np.arange(N) / SR
    tscale = total_beats / 32.0   # squeeze melody into odd meters
    buf = np.zeros(N)

    # --- sub drone ---
    f1 = f_of(1, -2, mode); f2 = f_of(1, -1, mode)
    breath = 0.75 + 0.25 * np.sin(2 * np.pi * t / (DUR / 2))
    drone = (np.sin(2*np.pi*f1*t)*0.55 + np.sin(2*np.pi*f2*t)*0.30
             + np.sin(2*np.pi*f2*1.003*t)*0.12) * breath
    buf += drone * cfg['drone']

    # --- pad ---
    seg = N // 4
    pad = np.zeros(N)
    for ci, degs in enumerate(CHORD_DEGREES):
        s0 = ci * seg; s1 = min(s0 + seg, N); n = s1 - s0
        e = env(n, 0.9 * (72/bpm), 0.5, 1.1, sus=0.8)
        v = np.zeros(n)
        for dg in degs:
            f = f_of(dg, 0, mode)
            for det in (-0.004, 0.0, 0.004):
                v += saw(f * (1 + det), n, ph=rng.random()) / 3.0
        pad[s0:s1] += v / len(degs) * e
    pad = lp(pad, cfg['pad_lp'], 2)
    buf += pad * cfg['pad']

    # --- arpeggio ---
    if cfg['arp'] > 0:
        eighth = int(round(BEAT / 2 * SR))
        arp = np.zeros(N + eighth * 6)
        steps = int(total_beats * 2)
        for i in range(steps):
            ci = int(i / (steps / 4)) % 4
            pat = ARP_DEGREES[ci]
            dg = pat[i % len(pat)]
            oc = 1 if (i % 4 == 2) else 0
            f = f_of(dg, oc, mode)
            s0 = i * eighth; n = int(eighth * 1.6)
            e = env(n, 0.004, 0.10, 0.30, sus=0.25)
            v = (tri(f, n)*0.55 + saw(f, n)*0.20
                 + np.sin(2*np.pi*2*f*np.arange(n)/SR)*0.18
                 + np.sin(2*np.pi*3*f*np.arange(n)/SR)*0.07) * e
            arp[s0:s0+n] += v
        ov = arp[N:].copy(); arp = arp[:N].copy(); arp[:len(ov)] += ov
        dly = int(round(BEAT * 0.75 * SR))
        wet = np.zeros(N)
        for k in range(1, 7):
            wet += np.roll(arp, (dly * k) % N) * (0.45 ** k)
        buf += lp(arp + wet * 0.55, cfg['arp_lp'], 2) * cfg['arp']

    # --- rhythmic pulse ---
    if cfg.get('pulse', 0) > 0:
        pul = np.zeros(N)
        step = int(round(BEAT / 2 * SR))
        nsteps = int(total_beats * 2)
        for i in range(nsteps):
            s0 = i * step
            if s0 >= N: break
            beat_in_bar = (i / 2.0) % bpb
            # low pulse on bar starts and mid
            if abs(beat_in_bar) < 0.01 or abs(beat_in_bar - 2.0) < 0.01:
                n = min(int(0.20 * SR), N - s0)
                fr = np.linspace(85, 42, n)
                ph = np.cumsum(fr / SR)
                pul[s0:s0+n] += np.sin(2*np.pi*ph) * np.exp(-np.linspace(0, 10, n)) * 0.55
            # tick on offbeats
            if i % 2 == 1:
                n = min(int(0.05 * SR), N - s0)
                nz = rng.normal(0, 1, n) * np.exp(-np.linspace(0, 14, n))
                pul[s0:s0+n] += lp(nz, 5200, 2) * 0.13
        buf += pul * cfg['pulse']

    # --- lead ---
    lead = np.zeros(N + SR)
    for (bt, dg, oc, ln) in MELODY:
        f = f_of(dg, oc, mode)
        s0 = int(round(bt * tscale * BEAT * SR))
        n = int(round(ln * tscale * BEAT * SR * 1.25))
        if s0 >= N: continue
        e = env(n, 0.06, 0.25, ln * BEAT * 0.55, sus=0.65)
        vib = 1 + 0.004 * np.sin(2*np.pi*4.5*np.arange(n)/SR)
        ph = np.cumsum(f * vib / SR)
        if cfg.get('lead_saw', False):
            v = (saw(1, n) * 0)  # placeholder
            p = (ph % 1.0)
            sawv = 2*p - 1
            sawv = lp(sawv, 2400, 2)            # soften the buzz
            v = (sawv * 0.38 + np.sin(2*np.pi*ph) * 0.50
                 + np.sin(2*np.pi*2*ph) * 0.12) * e
        else:
            v = (np.sin(2*np.pi*ph)*0.58 + np.sin(2*np.pi*2*ph)*0.24
                 + np.sin(2*np.pi*3*ph)*0.12 + np.sin(2*np.pi*5*ph)*0.06) * e
        lead[s0:s0+n] += v
    ov = lead[N:].copy(); lead = lead[:N].copy(); lead[:len(ov)] += ov
    rev = np.zeros(N)
    for (ms, g) in [(97,.5),(173,.38),(251,.30),(347,.22),(463,.16),(691,.10),(929,.07)]:
        rev += np.roll(lead, int(ms/1000*SR) % N) * g
    rev = lp(rev, cfg['rev_lp'], 2)
    buf += (lead * 0.60 + rev * 0.40) * cfg['lead']

    # --- air bed ---
    nz = lp(rng.normal(0, 1, N), cfg.get('air_lp', 5000), 2)
    nz *= (0.5 + 0.5 * np.sin(2*np.pi*t/DUR - np.pi/2))
    buf += nz * cfg.get('air', 0.028)

    # --- loop join ---
    xf = int(0.030 * SR); w = np.linspace(0, 1, xf)
    tail = buf[-xf:].copy()
    buf[:xf] = buf[:xf]*w + tail*(1-w)
    buf[-xf:] = tail*(1-w) + buf[:xf]*w
    mf = 64
    buf[:mf] *= np.linspace(0, 1, mf)
    buf[-mf:] *= np.linspace(1, 0, mf)
    buf = buf / np.max(np.abs(buf)) * 0.89
    return buf, DUR, bpm, mode, bpb


def measure(buf, DUR, bpm, mode, bpb, name):
    N = len(buf)
    X = np.abs(np.fft.rfft(buf)); fr = np.fft.rfftfreq(N, 1/SR)
    def be(lo, hi):
        m = (fr >= lo) & (fr < hi); return float(np.sum(X[m]**2))
    tot = be(20, 20000)
    rms = float(np.sqrt(np.mean(buf**2))); peak = float(np.max(np.abs(buf)))
    b, a = butter(2, 60/(SR/2), 'high')
    lufs = float(-0.691 + 10*np.log10(np.mean(lfilter(b, a, buf)**2) + 1e-12))
    hop = int(0.5*SR)
    st = np.array([np.sqrt(np.mean(buf[i:i+hop]**2)) for i in range(0, N-hop, hop)])
    step_join = abs(float(buf[0] - buf[-1]))
    typ = float(np.mean(np.abs(np.diff(buf))))
    def rough(f1, f2):
        s = 0.24/(0.0207*min(f1, f2)+18.96); x = s*abs(f2-f1)
        return 5.0*(np.exp(-3.5*x)-np.exp(-5.75*x))
    diss = []
    for degs in CHORD_DEGREES:
        fs = [f_of(d, 0, mode) for d in degs]; r = 0.0
        for i in range(len(fs)):
            for j in range(i+1, len(fs)):
                for h1 in range(1, 5):
                    for h2 in range(1, 5):
                        r += rough(fs[i]*h1, fs[j]*h2)/(h1*h2)
        diss.append(round(r, 2))
    return {
        'name': name, 'duration_s': round(DUR, 2), 'bpm': bpm,
        'meter': f"{int(bpb*2)}/8" if bpb % 1 else f"{int(bpb)}/4",
        'mode': mode,
        'rms_dbfs': round(20*np.log10(rms), 2),
        'approx_lufs': round(lufs, 2),
        'crest_db': round(20*np.log10(peak/rms), 2),
        'centroid_hz': round(float(np.sum(fr*X)/np.sum(X)), 1),
        'sub_pct': round(be(20,120)/tot*100, 1),
        'low_pct': round(be(120,500)/tot*100, 1),
        'mid_pct': round(be(500,2000)/tot*100, 1),
        'high_pct': round(be(2000,8000)/tot*100, 2),
        'loop_join_abs': round(step_join, 7),
        'loudness_swing': round(float(st.max()/max(st.min(),1e-9)), 2),
        'mean_chord_roughness': round(float(np.mean(diss)), 2),
        'chord_roughness': diss,
    }


def write_wav(buf, path):
    sh = int(0.008*SR)
    L = buf.copy()
    R = np.roll(buf, sh)*0.6 + buf*0.4          # circular -> join preserved
    m = np.stack([L, R], 1); m = m/np.max(np.abs(m))*0.89
    # verify both channels join cleanly
    for ci, ch in enumerate((m[:,0], m[:,1])):
        j = abs(float(ch[0]-ch[-1]))
        typ = float(np.mean(np.abs(np.diff(ch))))
        if j > 3*typ:
            print(f'  WARN {path} ch{ci} join {j:.5f} vs typ {typ:.5f}')
    with wave.open(path, 'wb') as f:
        f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
        f.writeframes((m*32767).astype(np.int16).tobytes())


BASE = dict(drone=0.095, pad=0.26, pad_lp=2600, arp=0.46, arp_lp=13000,
            lead=0.50, rev_lp=6500, air=0.028, air_lp=5000)

VARIANTS = [
    ('2-darker-ambient', dict(BASE, bpm=60, mode='aeolian', arp=0.0,
                              drone=0.16, pad=0.34, pad_lp=1500, lead=0.40,
                              rev_lp=4000, air=0.045, air_lp=2800)),
    ('3-pulse-7-8', dict(BASE, bpm=96, mode='aeolian', beats_per_bar=3.5,
                         bars=12, pulse=0.40, arp=0.40, drone=0.085, lead=0.46)),
    ('4a-dorian', dict(BASE, bpm=72, mode='dorian')),
    ('4b-phrygian', dict(BASE, bpm=72, mode='phrygian')),
    ('5a-map-calm', dict(BASE, bpm=66, mode='aeolian', arp=0.30,
                         drone=0.13, pad=0.30, pad_lp=2000, lead=0.46,
                         rev_lp=5200, air=0.038)),
    ('5b-war-tense', dict(BASE, bpm=88, mode='phrygian', pulse=0.40,
                          arp=0.30, drone=0.12, pad=0.34, pad_lp=2800,
                          lead=0.50, lead_saw=True, rev_lp=6000, air=0.020)),
]

out = []
for name, cfg in VARIANTS:
    buf, DUR, bpm, mode, bpb = render(cfg)
    write_wav(buf, f'star-sovereign-{name}.wav')
    out.append(measure(buf, DUR, bpm, mode, bpb, name))
    print('rendered', name)

# variant 1 = the current loop, re-rendered with the fixed stereo stage
b1, d1, bp1, mo1, bb1 = render(dict(BASE, bpm=72, mode='aeolian'))
write_wav(b1, 'star-sovereign-1-current.wav')
out.insert(0, measure(b1, d1, bp1, mo1, bb1, '1-current'))

json.dump(out, open('variant-metrics.json', 'w'), indent=2)
hdr = ['name','bpm','meter','mode','duration_s','approx_lufs','crest_db',
       'centroid_hz','sub_pct','low_pct','mid_pct','high_pct',
       'loudness_swing','mean_chord_roughness','loop_join_abs']
print('\t'.join(hdr))
for r in out:
    print('\t'.join(str(r[h]) for h in hdr))
