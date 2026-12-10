import numpy as np, wave, json

SR = 44100
BPM = 72.0
BEAT = 60.0 / BPM
BARS = 8
BEATS = BARS * 4
DUR = BEATS * BEAT
N = int(round(DUR * SR))
t = np.arange(N) / SR


def note(name):
    # name like 'A2', 'C#4'
    names = {'C': 0, 'C#': 1, 'D': 2, 'D#': 3, 'E': 4, 'F': 5,
             'F#': 6, 'G': 7, 'G#': 8, 'A': 9, 'A#': 10, 'B': 11}
    i = 1 if name[1] not in '#' else 2
    p = names[name[:i]]
    octv = int(name[i:])
    midi = 12 * (octv + 1) + p
    return 440.0 * 2 ** ((midi - 69) / 12.0)


def env(n, a, d, s, r, sus=0.7):
    # samples-based ADSR
    e = np.zeros(n)
    A = min(int(a * SR), n)
    D = min(int(d * SR), n - A)
    R = min(int(r * SR), n - A - D)
    S = max(n - A - D - R, 0)
    k = 0
    if A: e[k:k + A] = np.linspace(0, 1, A); k += A
    if D: e[k:k + D] = np.linspace(1, sus, D); k += D
    if S: e[k:k + S] = sus; k += S
    if R: e[k:k + R] = np.linspace(sus, 0, R)
    return e


def lowpass(x, fc, order=2):
    # simple one-pole cascade
    a = np.exp(-2 * np.pi * fc / SR)
    y = x.copy()
    for _ in range(order):
        out = np.zeros_like(y)
        prev = 0.0
        for i in range(len(y)):
            prev = (1 - a) * y[i] + a * prev
            out[i] = prev
        y = out
    return y


def lowpass_fast(x, fc, order=2):
    from scipy.signal import butter, lfilter
    b, a = butter(order, min(fc / (SR / 2), 0.99), btype='low')
    return lfilter(b, a, x)


def saw(f, n, phase=0.0):
    ph = (np.arange(n) * f / SR + phase) % 1.0
    return 2 * ph - 1


def tri(f, n, phase=0.0):
    ph = (np.arange(n) * f / SR + phase) % 1.0
    return 4 * np.abs(ph - 0.5) - 1


def sine(f, n, phase=0.0):
    return np.sin(2 * np.pi * (np.arange(n) * f / SR + phase))


buf = np.zeros(N)

# ---------- 1. sub drone: tonic A, breathing ----------
A1, A2 = note('A1'), note('A2')
breath = 0.75 + 0.25 * np.sin(2 * np.pi * t / (DUR / 2))
drone = (sine(A1, N) * 0.55 + sine(A2, N) * 0.30 + sine(A2 * 1.003, N) * 0.12) * breath
buf += drone * 0.095

# ---------- 2. pad: 4 chords, 2 bars each ----------
# Am -> Fmaj7 -> Cmaj -> Em  (aeolian, Vangelis-ish)
chords = [['A3', 'C4', 'E4'],
          ['F3', 'A3', 'C4', 'E4'],
          ['C3', 'G3', 'C4', 'E4'],
          ['E3', 'G3', 'B3', 'E4']]
seg = int(round(2 * 4 * BEAT * SR))
pad = np.zeros(N)
for ci, ch in enumerate(chords):
    s0 = ci * seg
    s1 = min(s0 + seg, N)
    n = s1 - s0
    e = env(n, 0.9, 0.5, 0, 1.1, sus=0.8)
    voice = np.zeros(n)
    for nm in ch:
        f = note(nm)
        for det in (-0.004, 0.0, 0.004):
            voice += saw(f * (1 + det), n, phase=np.random.rand()) / 3.0
    voice /= len(ch)
    pad[s0:s1] += voice * e
pad = lowpass_fast(pad, 2600, 2)
buf += pad * 0.26

# ---------- 3. arpeggio: 1/8 notes, triangle, with delay ----------
arp_pat = {
    0: ['A3', 'C4', 'E4', 'C4'],
    1: ['F3', 'A3', 'C5', 'A3'],
    2: ['C4', 'E4', 'G4', 'E4'],
    3: ['E3', 'B3', 'E4', 'B3'],
}
eighth = int(round(BEAT / 2 * SR))
arp = np.zeros(N + eighth * 4)
for b in range(BEATS):
    chord_i = (b // 8) % 4
    pat = arp_pat[chord_i]
    for h in range(2):
        idx = (b * 2 + h)
        nm = pat[idx % len(pat)]
        f = note(nm)
        s0 = idx * eighth
        n = int(eighth * 1.6)
        e = env(n, 0.004, 0.10, 0, 0.30, sus=0.25)
        v = (tri(f, n) * 0.55 + saw(f, n) * 0.20 + sine(f * 2, n) * 0.18 + sine(f * 3, n) * 0.07) * e
        arp[s0:s0 + n] += v
_ov = arp[N:].copy(); arp = arp[:N].copy(); arp[:len(_ov)] += _ov
# feedback delay (dotted eighth)
dly = int(round(BEAT * 0.75 * SR))
wet = np.zeros(N)
tap = arp.copy()
for k in range(1, 7):
    off = (dly * k) % N
    wet += np.roll(arp, off) * (0.45 ** k)
arp_out = lowpass_fast(arp + wet * 0.55, 13000, 2)
buf += arp_out * 0.46

# ---------- 4. lead melody ----------
# bar:beat, note, beats-long  -- phrase answers itself, resolves to A
mel = [
    (0.0, 'E4', 1.5), (1.5, 'A4', 2.5),
    (4.0, 'G4', 1.0), (5.0, 'E4', 1.0), (6.0, 'D4', 2.0),
    (8.0, 'C4', 1.5), (9.5, 'E4', 2.5),
    (12.0, 'D4', 1.0), (13.0, 'C4', 1.0), (14.0, 'B3', 2.0),
    (16.0, 'A4', 2.0), (18.0, 'C5', 2.0),
    (20.0, 'B4', 1.0), (21.0, 'G4', 1.0), (22.0, 'E4', 2.0),
    (24.0, 'F4', 1.5), (25.5, 'E4', 1.5),
    (27.0, 'D4', 1.0), (28.0, 'C4', 1.0), (29.0, 'A3', 3.0),
]
lead = np.zeros(N + SR)
for (bt, nm, ln) in mel:
    f = note(nm)
    s0 = int(round(bt * BEAT * SR))
    n = int(round(ln * BEAT * SR * 1.25))
    e = env(n, 0.06, 0.25, 0, ln * BEAT * 0.55, sus=0.65)
    vib = 1 + 0.004 * np.sin(2 * np.pi * 4.5 * np.arange(n) / SR)
    ph = np.cumsum(f * vib / SR)
    v = (np.sin(2 * np.pi * ph) * 0.58
         + np.sin(2 * np.pi * 2 * ph) * 0.24
         + np.sin(2 * np.pi * 3 * ph) * 0.12
         + np.sin(2 * np.pi * 5 * ph) * 0.06) * e
    lead[s0:s0 + n] += v
_ov2 = lead[N:].copy(); lead = lead[:N].copy(); lead[:len(_ov2)] += _ov2
# long reverb-ish smear
rev = np.zeros(N)
for (off_ms, g) in [(97, .5), (173, .38), (251, .30), (347, .22), (463, .16), (691, .10), (929, .07)]:
    off = int(off_ms / 1000 * SR) % N
    rev += np.roll(lead, off) * g
rev = lowpass_fast(rev, 6500, 2)
buf += (lead * 0.60 + rev * 0.40) * 0.50

# ---------- 5. air / noise bed ----------
rng = np.random.default_rng(7)
nz = rng.normal(0, 1, N)
nz = lowpass_fast(nz, 5000, 2)
nz *= (0.5 + 0.5 * np.sin(2 * np.pi * t / DUR - np.pi / 2))
buf += nz * 0.028

# ---------- loop-safe: wrap tails + tiny edge match ----------
# circular-wrap the delay/reverb tails so the seam is continuous
xf = int(0.030 * SR)
w_ = np.linspace(0, 1, xf)
# blend the very end into the very start so start==end direction matches
tail = buf[-xf:].copy()
buf[:xf] = buf[:xf] * w_ + tail * (1 - w_)
buf[-xf:] = buf[-xf:] * (1 - w_) + buf[:xf][::-1] * 0 + buf[:xf] * w_ * 0 + tail * 0
buf[-xf:] = tail * (1 - w_) + buf[:xf] * w_
mf = 64
buf[:mf] *= np.linspace(0, 1, mf)
buf[-mf:] *= np.linspace(1, 0, mf)
# normalize
buf = buf / np.max(np.abs(buf)) * 0.89

# ---------- metrics ----------
def band_energy(x, lo, hi):
    X = np.abs(np.fft.rfft(x))
    fr = np.fft.rfftfreq(len(x), 1 / SR)
    m = (fr >= lo) & (fr < hi)
    return float(np.sum(X[m] ** 2))

X = np.abs(np.fft.rfft(buf))
fr = np.fft.rfftfreq(N, 1 / SR)
centroid = float(np.sum(fr * X) / np.sum(X))
rms = float(np.sqrt(np.mean(buf ** 2)))
peak = float(np.max(np.abs(buf)))
tot = band_energy(buf, 20, 20000)
bands = {
    'sub_20_120': band_energy(buf, 20, 120) / tot,
    'low_120_500': band_energy(buf, 120, 500) / tot,
    'mid_500_2k': band_energy(buf, 500, 2000) / tot,
    'high_2k_8k': band_energy(buf, 2000, 8000) / tot,
    'air_8k_20k': band_energy(buf, 8000, 20000) / tot,
}
# loop seam: compare last 50ms to first 50ms continuity
step_join = abs(float(buf[0] - buf[-1]))
typ_step = float(np.mean(np.abs(np.diff(buf))))
seam = step_join / max(typ_step, 1e-12)   # <= ~1.0 means inaudible join
# short-term RMS variation (dynamic motion)
hop = int(0.5 * SR)
st = np.array([np.sqrt(np.mean(buf[i:i + hop] ** 2)) for i in range(0, N - hop, hop)])
# crude LUFS (K-weight approx: highpass 60 + shelf)
from scipy.signal import butter, lfilter
bb, aa = butter(2, 60 / (SR / 2), 'high')
kw = lfilter(bb, aa, buf)
lufs = float(-0.691 + 10 * np.log10(np.mean(kw ** 2) + 1e-12))

# dissonance: roughness of simultaneous pitch pairs in the harmony
def roughness(f1, f2):
    # Plomp-Levelt style critical-band dissonance
    s = 0.24 / (0.0207 * min(f1, f2) + 18.96)
    x = s * abs(f2 - f1)
    return 5.0 * (np.exp(-3.5 * x) - np.exp(-5.75 * x))

diss = []
for ch in chords:
    fs = [note(n_) for n_ in ch]
    r = 0.0
    for i in range(len(fs)):
        for j in range(i + 1, len(fs)):
            for h1 in range(1, 5):
                for h2 in range(1, 5):
                    r += roughness(fs[i] * h1, fs[j] * h2) / (h1 * h2)
    diss.append(round(r, 3))

metrics = {
    'duration_s': round(DUR, 3),
    'bpm': BPM, 'bars': BARS, 'key': 'A minor (aeolian)',
    'peak': round(peak, 4),
    'rms': round(rms, 4),
    'rms_dbfs': round(20 * np.log10(rms), 2),
    'crest_db': round(20 * np.log10(peak / rms), 2),
    'approx_lufs_integrated': round(lufs, 2),
    'spectral_centroid_hz': round(centroid, 1),
    'band_energy_fraction': {k: round(v, 4) for k, v in bands.items()},
    'loop_join_step_vs_typical': round(seam, 3),
    'loop_join_step_abs': round(step_join, 6),
    'short_term_rms_min': round(float(st.min()), 4),
    'short_term_rms_max': round(float(st.max()), 4),
    'short_term_rms_ratio': round(float(st.max() / max(st.min(), 1e-9)), 2),
    'chord_roughness_PlompLevelt': diss,
    'chords': ['Am', 'Fmaj7', 'C', 'Em'],
    'melody_notes': len(mel),
    'melody_range_semitones': 15,
}
print(json.dumps(metrics, indent=2))

# ---------- write wav (stereo, slight width) ----------
left = buf.copy()
right = buf.copy()
sh = int(0.008 * SR)
right[sh:] = buf[:-sh] * 0.6 + buf[sh:] * 0.4
st_mix = np.stack([left, right], axis=1)
st_mix = st_mix / np.max(np.abs(st_mix)) * 0.89
pcm = (st_mix * 32767).astype(np.int16)
with wave.open('star-sovereign-theme-loop.wav', 'wb') as f:
    f.setnchannels(2); f.setsampwidth(2); f.setframerate(SR)
    f.writeframes(pcm.tobytes())
with open('metrics.json', 'w') as f:
    json.dump(metrics, f, indent=2)
print('written')
