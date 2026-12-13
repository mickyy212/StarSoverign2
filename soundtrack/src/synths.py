"""Star Sovereign II — sci-fi synth sound lab (14 patch recipes).
Claude: synth-lab worker, 2026-12-13. Build `synthlab-2026-12-13-0030`.
Spec: soundtrack/RESEARCH-2026-12-13-synths.md §5 (recipes) and §6 (lab spec).

EXPERIMENT ONLY. ART RULE (audio clause, CQ-22): nothing here goes into the game.
No samples, no paid tools, no keys: numpy + scipy only, fixed seeds 101–114.

Copyright (§6.7): every melody, bassline and rhythm here is generated from mode degrees
with a seeded RNG. No reference melody, bassline or rhythm hook is transcribed. Where the
recipe itself named a reference rhythm (R05's 3+3+2+2 is the Halloween grouping), this
file uses a different grouping (2+3+3+2) and says so in the metrics.

Conventions
 * Every recipe returns (stereo (N, 2) float array, extras dict, info dict).
 * "Native" render = the recipe's own output, peak-normalised to 0.89 (-1 dBFS) like
   variants2, except R14 whose master stage (+6 dB, hard clip 0.9) sets its own level.
 * Mono metrics use variants2.measure() on M = (L+R)/2. Width = RMS(S)/RMS(M).
 * Time-varying filters are biquads whose coefficients update every `block` samples
   (state carried between blocks); ladder4() is two cascaded biquads (Q 0.54 + Q),
   a linear approximation of a 4-pole ladder, with optional tanh drive in front.
"""
import numpy as np, json, os, sys, wave
from scipy.signal import lfilter, butter, hilbert, lfilter_zi

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from variants2 import (SR, ROOT_MIDI, MODES, adsr, lpc, hpc, snap, circ_reverb,
                       place, measure, lp, hp)

MODES = dict(MODES); MODES['ionian'] = [0, 2, 4, 5, 7, 9, 11]
DUR = 20.0
N = int(SR*DUR)
BUILD = 'synthlab-2026-12-13-0030'

# =============================================================== basics
def mtof(m):                 return 440.0*2**((m-69)/12.0)
def deg_f(deg, octv, mode, cents=0.0):
    sc = MODES[mode]; d = (deg-1) % 7; ex = (deg-1)//7
    return mtof(ROOT_MIDI + sc[d] + 12*(octv+ex) + cents/100.0)
def ct(c):                   return 2**(c/1200.0)
def db(x):                   return 10**(x/20.0)
def rms(x):                  return float(np.sqrt(np.mean(np.square(x)))+1e-12)
def env_exp(n, tau):         return np.exp(-np.arange(n)/(tau*SR))
def secs(n):                 return np.arange(n)/SR
def stereo():                return np.zeros((N, 2))
def mono():                  return np.zeros(N)

def pan(x, p):
    """Equal-power pan, p in [-1, 1]."""
    a = (p+1)*np.pi/4
    return np.stack([x*np.cos(a), x*np.sin(a)], 1)

def place(buf, x, start):
    """variants2.place, but a negative start (humanised timing) trims the head."""
    i = int(round(start*SR))
    if i < 0: x = x[-i:]; i = 0
    if i >= len(buf): return
    j = min(i+len(x), len(buf)); buf[i:j] += x[:j-i]

def place2(buf, x, start, p=0.0):
    """Place a mono (pan p) or stereo signal into a stereo buffer at `start` seconds."""
    if x.ndim == 1: x = pan(x, p)
    i = int(round(start*SR))
    if i >= len(buf): return
    if i < 0: x = x[-i:]; i = 0
    j = min(i+len(x), len(buf)); buf[i:j] += x[:j-i]

def phase_of(freq):
    """Phase (cycles, 0..1) from a per-sample frequency array."""
    return np.cumsum(np.asarray(freq, float)/SR) % 1.0

def _blep(p, dt):
    y = np.zeros_like(p)
    m = p < dt;      t = p[m]/dt[m];          y[m] = t+t-t*t-1
    m = p > 1-dt;    t = (p[m]-1)/dt[m];      y[m] = t*t+t+t+1
    return y

def osc_saw(freq, n=None, ph0=0.0):
    """PolyBLEP saw; freq may be scalar or a per-sample array."""
    f = np.full(N if n is None else n, float(freq)) if np.isscalar(freq) else np.asarray(freq, float)
    p = (phase_of(f)+ph0) % 1.0; dt = np.clip(f/SR, 1e-6, 0.5)
    return 2*p-1-_blep(p, dt)

def osc_pulse(freq, width=0.5, n=None, ph0=0.0):
    f = np.full(N if n is None else n, float(freq)) if np.isscalar(freq) else np.asarray(freq, float)
    w = np.full(len(f), float(width)) if np.isscalar(width) else np.asarray(width, float)
    p = (phase_of(f)+ph0) % 1.0; dt = np.clip(f/SR, 1e-6, 0.5)
    q = (p-w) % 1.0
    return np.where(p < w, 1.0, -1.0)+_blep(p, dt)-_blep(q, dt)

def osc_tri(freq, n=None, ph0=0.0):
    f = np.full(N if n is None else n, float(freq)) if np.isscalar(freq) else np.asarray(freq, float)
    p = (phase_of(f)+ph0) % 1.0
    return 4*np.abs(p-0.5)-1

def osc_sin(freq, n=None, ph0=0.0):
    f = np.full(N if n is None else n, float(freq)) if np.isscalar(freq) else np.asarray(freq, float)
    return np.sin(2*np.pi*((phase_of(f)+ph0) % 1.0))

def noise(n, rng):           return rng.standard_normal(n)

# =============================================================== filters
def _biquad(kind, fc, Q, gain_db=0.0):
    fc = min(max(fc, 10.0), SR*0.45); w = 2*np.pi*fc/SR
    cw, sw = np.cos(w), np.sin(w); al = sw/(2*Q)
    if kind == 'lp':  b = [(1-cw)/2, 1-cw, (1-cw)/2]; a = [1+al, -2*cw, 1-al]
    elif kind == 'hp': b = [(1+cw)/2, -(1+cw), (1+cw)/2]; a = [1+al, -2*cw, 1-al]
    elif kind == 'bp': b = [al, 0, -al]; a = [1+al, -2*cw, 1-al]        # 0 dB peak
    elif kind == 'peak':
        A = 10**(gain_db/40); b = [1+al*A, -2*cw, 1-al*A]; a = [1+al/A, -2*cw, 1-al/A]
    b = np.array(b)/a[0]; a = np.array(a)/a[0]
    return b, a

def tvf(x, fc, Q=0.707, kind='lp', block=32, gain_db=0.0):
    """Time-varying biquad. fc: scalar or per-sample array."""
    x = np.asarray(x, float)
    if np.isscalar(fc):
        b, a = _biquad(kind, fc, Q, gain_db); return lfilter(b, a, x)
    fc = np.asarray(fc, float); y = np.empty_like(x); zi = np.zeros(2)
    for i in range(0, len(x), block):
        b, a = _biquad(kind, float(np.mean(fc[i:i+block])), Q, gain_db)
        y[i:i+block], zi = lfilter(b, a, x[i:i+block], zi=zi)
    return y

def ladder4(x, fc, Q=0.707, drive=0.0, block=32):
    """4-pole resonant low-pass (two cascaded biquads; see module notes)."""
    if drive: x = np.tanh(drive*x)/np.tanh(drive)
    return tvf(tvf(x, fc, 0.54, 'lp', block), fc, Q, 'lp', block)

def _onepole_coef(fc):        return np.exp(-2*np.pi*fc/SR)

def _loop(x, D, fb, lpf=None):
    """y[n] = x[n] + fb * LP(y)[n-D], computed D samples at a time (O(N); a high-order
    lfilter is far too slow). LP is an optional one-pole low-pass inside the loop."""
    x = np.asarray(x, float); y = x.copy(); n = len(x)
    c = _onepole_coef(lpf) if lpf else None; zi = np.zeros(1)
    for a in range(D, n, D):
        b = min(a+D, n); prev = y[a-D:b-D]
        if c is not None:
            prev, zi = lfilter([1-c], [1, -c], prev, zi=zi)
        y[a:b] += fb*prev
    return y

def comb(x, delay_s, fb):
    """Feedback comb: y[n] = x[n] + fb*y[n-D]."""
    return _loop(x, max(1, int(round(delay_s*SR))), fb)

def fb_delay(x, delay_s, fb, lpf=None):
    """Feedback delay, optional one-pole low-pass INSIDE the loop. Returns the echoes only."""
    return _loop(x, max(1, int(round(delay_s*SR))), fb, lpf)-np.asarray(x, float)

def pingpong(x, delay_s, fb, lpf=None):
    """Ping-pong echoes: odd repeats left, even repeats right (two combs at 2D)."""
    D = int(round(delay_s*SR))
    def train(sig):
        return fb_delay(sig, 2*delay_s, fb*fb, lpf)+sig
    l = np.zeros_like(x); l[D:] = x[:-D]
    r = np.zeros_like(x); r[2*D:] = x[:-2*D]*fb
    if lpf: l = lp(l, lpf, 1); r = lp(lp(r, lpf, 1), lpf, 1)
    return np.stack([train(l), train(r)], 1)

def tape_echo(x, delay_s, fb, lpf=3000.0, mix=0.5):
    return x+mix*fb_delay(x, delay_s, fb, lpf)

def mod_delay(x, base_s, depth_s, rate, ph=0.0):
    """Modulated (chorus/ensemble) delay with linear interpolation."""
    n = len(x); t = secs(n)
    d = (base_s+depth_s*np.sin(2*np.pi*rate*t+ph))*SR
    idx = np.arange(n)-d
    return np.interp(idx, np.arange(n), x, left=0.0)

def chorus2(x, base=0.012, depth=0.003, rate=0.35, width=0.8):
    """Stereo chorus: L and R taps modulated in opposite phase."""
    l = mod_delay(x, base, depth, rate, 0.0); r = mod_delay(x, base, depth, rate, np.pi)
    m = 0.5*(l+r); s = 0.5*(l-r)*width*2
    return np.stack([0.6*x+m+s, 0.6*x+m-s], 1)*0.6

def allpass_phaser(x, fc, stages=4, fb=0.5, mix=0.5):
    """First-order allpass chain with global feedback; fc = per-sample notch-sweep
    frequency. Per-sample loop (feedback needs it)."""
    t = np.tan(np.pi*np.clip(np.asarray(fc, float), 20, SR*0.45)/SR)
    A = ((t-1)/(t+1)).tolist(); xs = np.asarray(x, float).tolist()
    s = [0.0]*stages; out = [0.0]*len(xs); last = 0.0
    for n in range(len(xs)):
        a = A[n]; v = xs[n]+fb*last
        for k in range(stages):
            y = a*v+s[k]; s[k] = v-a*y; v = y
        last = v; out[n] = v
    out = np.array(out)
    return (1-mix)*np.asarray(x)+mix*out

def ks_pluck(f, n, gain=0.996, excite=None, seed=0, exc_ms=4.0, exc_hp=None, exc_lp=None):
    """Karplus–Strong: delay line of SR/f samples with a 2-tap averaging loop filter.
    Half-sample loop-filter delay is compensated (D + 0.5 = SR/f)."""
    rng = np.random.default_rng(seed)
    D = max(2, int(round(SR/f-0.5)))
    if excite is None:
        L = max(int(exc_ms/1000*SR), D)
        e = rng.uniform(-1, 1, L)
        if exc_hp: e = hp(e, exc_hp)
        if exc_lp: e = lp(e, exc_lp)
    else:
        e = excite
    y = np.zeros(n); y[:min(len(e), n)] = e[:n]; h = 0.5*gain
    for a in range(D+1, n, D):
        b = min(a+D, n)
        y[a:b] += h*(y[a-D:b-D]+y[a-D-1:b-D-1])
    return y

def fm_op(f, n, index, ratio=1.0, fb=0.0, cents=0.0):
    """2-operator FM: modulator (ratio*f, optional self-feedback beta) -> sine carrier.
    `index` scalar or per-sample array. Self-feedback uses a per-sample loop."""
    t = secs(n); fc = f*ct(cents); fm = fc*ratio
    idx = np.full(n, float(index)) if np.isscalar(index) else np.asarray(index, float)
    if fb:
        w = 2*np.pi*fm/SR; m = np.empty(n); prev = prev2 = 0.0; ph = 0.0
        for i in range(n):
            y = np.sin(ph+fb*0.5*(prev+prev2)); m[i] = y; prev2 = prev; prev = y; ph += w
    else:
        m = np.sin(2*np.pi*fm*t)
    return np.sin(2*np.pi*fc*t+idx*m)

def bitcrush(x, bits, sr=None):
    """Sample-and-hold to `sr` (zero-order hold), then quantise to `bits`."""
    y = np.asarray(x, float)
    if sr:
        step = SR/sr; idx = (np.floor(np.arange(len(y))/step)*step).astype(int)
        y = y[np.clip(idx, 0, len(y)-1)]
    q = 2**(bits-1)
    return np.round(np.clip(y, -1, 1)*q)/q

def wavefold(x, th=0.6):
    """Triangle wavefolder: identity below |th|, reflects above."""
    return th-4*th*np.abs(((x/th+1)/4) % 1.0-0.5)

def sidechain(n, hits, depth_db=-8.0, release=0.12, attack=0.003):
    """Gain envelope that ducks by depth_db at each hit time (s) and recovers
    exponentially (time constant `release`)."""
    g = np.zeros(n); duck = 1-db(depth_db)
    shape_len = int(6*release*SR); k = np.arange(shape_len)/SR
    shp = np.minimum(k/attack, 1.0)*np.exp(-np.maximum(k-attack, 0)/release)
    for h in hits:
        i = int(h*SR)
        if i >= n: continue
        j = min(n, i+shape_len); g[i:j] = np.maximum(g[i:j], shp[:j-i])
    return 1-duck*g

def stereo_rev(x, decay, mix, pre=0.02, seeds=(5, 6), spread=1.0):
    """Mono or stereo in -> stereo out; L and R wet use different IR seeds.
    spread < 1 narrows the result (side signal scaled)."""
    if x.ndim == 1: x = np.stack([x, x], 1)
    y = np.stack([circ_reverb(x[:, 0], decay, mix, pre, seeds[0]),
                  circ_reverb(x[:, 1], decay, mix, pre, seeds[1])], 1)
    if spread != 1.0:
        m = 0.5*(y[:, 0]+y[:, 1]); sd = 0.5*(y[:, 0]-y[:, 1])*spread
        y = np.stack([m+sd, m-sd], 1)
    return y

DBG = {}
def _dbg(code, name, x):
    """Record a stem's centroid and RMS for tuning notes (not part of the output)."""
    m = x if x.ndim == 1 else 0.5*(x[:, 0]+x[:, 1])
    X = np.abs(np.fft.rfft(m)); fr = np.fft.rfftfreq(len(m), 1/SR)
    DBG.setdefault(code, {})[name] = (round(float((fr*X).sum()/(X.sum()+1e-18))), round(20*np.log10(rms(m)), 1))

def lin_rev(x, decay, mix, pre=0.02, seed=5):
    """Linear (non-wrapping) reverb, for gestures that must not wrap into silences."""
    rng = np.random.default_rng(seed); L = int(decay*SR)
    ir = rng.standard_normal(L)*np.exp(-np.arange(L)/(decay*0.33*SR)); ir[:int(pre*SR)] = 0
    ir = lp(ir, 5200); ir /= np.sqrt(np.sum(ir**2))
    from scipy.signal import fftconvolve
    wet = fftconvolve(x, ir)[:len(x)]
    wet *= (np.max(np.abs(x))+1e-12)/(np.max(np.abs(wet))+1e-12)
    return (1-mix)*x+mix*wet

def mono_below(st, fc=150.0):
    m = 0.5*(st[:, 0]+st[:, 1]); s = 0.5*(st[:, 0]-st[:, 1]); s = hpc(s, fc*1.5, 8)
    return np.stack([m+s, m-s], 1)

def formant_bank(x, freqs, qs, gains):
    return sum(g*tvf(x, f, q, 'bp') for f, q, g in zip(freqs, qs, gains))

# =============================================================== metrics
def ms(st):
    return 0.5*(st[:, 0]+st[:, 1]), 0.5*(st[:, 0]-st[:, 1])

def stereo_width(st, below=None):
    m, s = ms(st)
    if below: m, s = lpc(m, below, 4), lpc(s, below, 4)
    return rms(s)/rms(m)

def clip_fraction(st, thr=0.9):
    return float(np.mean(np.abs(st) >= thr-1e-6))

def am_peak(x, lo=20.0, hi=120.0, method='flux'):
    """Peak frequency of a modulation spectrum within [lo, hi] Hz.
    method='flux' (used for the R06 check): spectrum of the spectral-flux envelope
    (frame-to-frame spectral change, 512-pt frames every 2.5 ms). A pitch-switching
    arpeggio keeps a near-constant amplitude, so its Hilbert envelope peaks at beat
    frequencies instead (measured 103.8 Hz on R06 V2); flux shows the 50 Hz frame rate.
    method='hilbert': the literal amplitude-envelope spectrum, reported alongside."""
    if method == 'flux':
        h = int(0.0025*SR); w = np.hanning(512)
        fr = [np.abs(np.fft.rfft(x[i:i+512]*w)) for i in range(0, len(x)-512, h)]
        fl = np.array([np.sum(np.maximum(fr[i]-fr[i-1], 0)) for i in range(1, len(fr))])
        fl = fl-fl.mean(); F = np.abs(np.fft.rfft(fl*np.hanning(len(fl))))
        ff = np.fft.rfftfreq(len(fl), h/SR); m = (ff >= lo) & (ff <= hi)
        return float(ff[m][np.argmax(F[m])])
    e = np.abs(hilbert(x)); e = e-np.mean(e)
    E = np.abs(np.fft.rfft(e*np.hanning(len(e)))); fr = np.fft.rfftfreq(len(e), 1/SR)
    m = (fr >= lo) & (fr <= hi)
    return float(fr[m][np.argmax(E[m])])

def notch_motion(x, lo=200.0, hi=1600.0, win=0.5):
    """std/mean of band energy (lo..hi) across `win`-second windows."""
    b, a = butter(2, [lo/(SR/2), hi/(SR/2)], 'band'); y = lfilter(b, a, x)
    h = int(win*SR); e = np.array([np.mean(y[i:i+h]**2) for i in range(0, len(y)-h, h)])
    return float(np.std(e)/(np.mean(e)+1e-18))

def onset_acf_peak(x, unit_s, lags=range(3, 17)):
    """Onset strength sampled on the `unit_s` grid (max rectified RMS rise within
    +-10 ms of each grid point), mean-removed, then autocorrelated. Returns the lag
    (in grid units) with the highest normalised correlation among `lags`."""
    hop = int(0.0025*SR); fr = np.array([rms(x[i:i+hop]) for i in range(0, len(x)-hop, hop)])
    on = np.maximum(np.diff(fr), 0); fps = SR/hop
    g = np.array([on[max(int(k*unit_s*fps)-4, 0):int(k*unit_s*fps)+5].max()
                  for k in range(int(len(on)/fps/unit_s)-1)])
    g = g-g.mean(); best, bv = None, -1e18
    for L in lags:
        v = float(np.mean(g[:-L]*g[L:]))
        if v > bv: bv, best = v, L
    return best

def odd_even_ratio(x, f0):
    X = np.abs(np.fft.rfft(x*np.hanning(len(x))))**2; fr = np.fft.rfftfreq(len(x), 1/SR)
    def e(h):
        m = np.abs(fr-h*f0) < f0*0.25; return X[m].sum()
    odd = sum(e(h) for h in range(1, 40, 2) if h*f0 < 16000)
    even = sum(e(h) for h in range(2, 40, 2) if h*f0 < 16000)
    return float(odd/(even+1e-18))

def band_pct(x, lo, hi):
    X = np.abs(np.fft.rfft(x))**2; fr = np.fft.rfftfreq(len(x), 1/SR)
    tot = X[(fr >= 20) & (fr < 20000)].sum()+1e-18
    return float(X[(fr >= lo) & (fr < hi)].sum()/tot*100)

def approx_lufs(x):
    b, a = butter(2, 60/(SR/2), 'high')
    return float(-0.691+10*np.log10(np.mean(lfilter(b, a, x)**2)+1e-12))

# =============================================================== music helpers
def walk(rng, n, lo=1, hi=8, start=1, steps=(-2, -1, -1, 1, 1, 2, 0, 3, -3)):
    d = start; out = []
    for _ in range(n):
        out.append(d); d = int(np.clip(d+rng.choice(steps), lo, hi))
    return out

def beat_s(bpm):             return 60.0/bpm

# =============================================================== R01 Vangelis
def brass_voice(f, gate, vel, glide, rng, rel=1.8):
    n = int((gate+rel)*SR); t = secs(n); g = int(gate*SR)
    vib_depth = np.clip((t-0.6)/1.0, 0, 1)*12.0
    cents = vib_depth*np.sin(2*np.pi*5.2*t+rng.random()*6)
    if glide:
        gl = np.clip((t-(gate-0.25))/0.25, 0, 1)*-100.0; gl[g:] = -100.0; cents = cents+gl
    fr = f*2**(cents/1200)
    o = 0.5*(osc_saw(fr*ct(7), ph0=rng.random())+osc_saw(fr*ct(-7), ph0=rng.random()))
    o = o+db(-12)*osc_sin(fr/2)
    fenv = adsr(n, 0.35, 1.2, rel, 0.35)
    swell = np.clip((t/gate-0.4)/0.4, 0, 1)*600.0
    swell[g:] = 600.0*np.exp(-(t[g:]-gate)/0.6)
    fc = 400+2400*vel*fenv+swell
    y = tvf(o, fc, 0.9, 'lp')
    return y*adsr(n, 0.12, 0.6, rel, 0.8)*vel

def r01_vangelis(seed=101):
    rng = np.random.default_rng(seed); mode, bpm = 'aeolian', 60; B = beat_s(bpm)
    out = stereo(); t = 0.4; k = 0; deg = 5; phrase_starts = [0.4]
    while t < DUR-2.5:
        dur = rng.choice([2, 3, 4])*B
        vel = rng.uniform(0.6, 1.0); glide = (k % 3 == 2)
        st = t+rng.uniform(-0.04, 0.04)
        top = deg_f(deg, 0, mode); low = deg_f(max(deg-2, 1), -1, mode)
        place2(out, brass_voice(top, dur*0.95, vel, glide, rng), st, 0.15)
        place2(out, 0.6*brass_voice(low, dur*0.95, vel*0.85, False, rng), st+0.03, -0.2)
        t += dur; k += 1
        deg = int(np.clip(deg+rng.choice([-3, -2, -1, 1, 2, 3]), 1, 8))
        if t > 9.5 and len(phrase_starts) == 1: phrase_starts.append(t)
    for ps in phrase_starts:
        f = deg_f(1, 1, mode); n = int(3*SR); tt = secs(n)
        bell = np.sin(2*np.pi*f*tt)*np.sin(2*np.pi*2.76*f*tt)
        bell *= np.minimum(tt/0.002, 1)*np.exp(-tt/0.6)*db(-10)*np.max(np.abs(out))
        place2(out, bell, ps, 0.35)
    out = stereo_rev(out, 4.5, 0.45, 0.04, (11, 12))
    return out, {}, dict(bpm=bpm, mode=mode, bpb=4)

# =============================================================== R02 Radiophonic
def r02_radiophonic(seed=102):
    rng = np.random.default_rng(seed); mode, bpm = 'aeolian', 132; B = beat_s(bpm)
    t = secs(N)
    walkc = np.cumsum(rng.standard_normal(N)); walkc = lp(walkc-np.mean(walkc), 0.3, 1)
    walkc = walkc/(np.max(np.abs(walkc))+1e-9)*15.0
    wow = 2**((walkc+3.0*np.sin(2*np.pi*6*t))/1200)
    lead = mono(); s = 0.0; degs = walk(rng, 200, 1, 10, 5)
    i = 0
    while s < DUR:
        d = rng.choice([0.5, 0.5, 1, 1, 1.5, 2])*B
        if rng.random() < 0.12: s += d; continue
        f = deg_f(degs[i], 0, mode); i += 1
        n = int(d*SR); a = int(s*SR)
        if a+n > N: n = N-a
        tt = secs(n); fr = f*wow[a:a+n]; ph = np.cumsum(fr/SR)
        y = sum(amp*np.sin(2*np.pi*h*ph) for h, amp in
                zip(range(1, 7), (1, .35, .2, .1, .06, .03)))
        e = np.minimum(tt/0.01, 1)*np.minimum((n-np.arange(n))/(0.06*SR), 1)
        lead[a:a+n] += y*e*0.5; s += d
    bass = mono(); s = 0.0; pat = [0.5, 0.5, 1.0]; roots = [1, 1, 6, 7]
    cnt = 0
    while s < DUR:
        r = roots[(cnt//4) % 4]
        for j, d in enumerate(pat):
            f = deg_f(r if j < 2 else r+4, -2, mode)
            place(bass, ks_pluck(f, int(1.2*SR), 0.996, seed=int(rng.integers(1e6)), exc_lp=1200), s)
            s += d*B
        cnt += 1
    echo = tape_echo(lead, 0.75*B, 0.55, 3000, 0.5)
    wind = tvf(noise(N, rng), 300+2200*(0.5+0.5*np.sin(2*np.pi*0.15*t)), 8, 'bp')
    wind = lp(wind, 3000, 2); wind *= db(-18)/rms(wind)*rms(echo)
    _dbg('R02', 'lead+echo', echo); _dbg('R02', 'bass', bass); _dbg('R02', 'wind', wind)
    y = echo+0.55*bass+wind
    bar_s = 4*B
    for k in range(4, int(DUR/bar_s)+1, 4):
        db_t = k*bar_s; a = int((db_t-bar_s/2)*SR); seg = y[max(a, 0):int(db_t*SR)]
        if len(seg) < 100: continue
        tail = lin_rev(np.concatenate([seg, np.zeros(int(1.5*SR))]), 2.0, 1.0, seed=k)
        tail = tail[len(seg):][::-1]*np.linspace(0, 1, len(tail[len(seg):]))**2
        place(y, 0.7*tail*rms(seg)/rms(tail), db_t-len(tail)/SR)
    y = lp(hp(y, 60, 2), 9000, 4)
    return np.stack([y, y], 1), {}, dict(bpm=bpm, mode=mode, bpb=4, glue=2.0)

# =============================================================== R03 Berlin / Mass Effect
def r03_berlin(seed=103):
    rng = np.random.default_rng(seed); mode, bpm = 'aeolian', 116; B = beat_s(bpm); E = B/2
    pool = [(1, 0), (5, 0), (1, 1), (7, 0), (5, 1), (7, 1), (1, 2), (5, -1)]
    seq = [pool[i] for i in rng.integers(0, len(pool), 16)]; seq[0] = (1, 0)
    freq = np.zeros(N); cut = np.zeros(N); amp = np.zeros(N); t = secs(N)
    for k in range(int(DUR/E)+1):
        a = int(k*E*SR); b = min(int((k+1)*E*SR), N)
        if a >= N: break
        dg, oc = seq[k % 16]; acc = (k % 16) in (0, 6, 10)
        n = b-a; tt = secs(n)
        freq[a:b] = deg_f(dg, oc-1, mode)
        cut[a:b] = 350+1800*np.exp(-tt/0.09)+(600 if acc else 0)
        g = np.minimum(tt/0.003, 1)*np.where(tt < 0.7*E, 1.0, np.exp(-(tt-0.7*E)/0.01))
        amp[a:b] = g*(db(4) if acc else 1.0)
    cut *= 1+0.4*np.sin(2*np.pi*0.05*t-np.pi/2)
    o = 0.6*osc_saw(freq)+0.4*osc_pulse(freq, 0.25)
    sq = ladder4(o, cut, 2.5)*amp
    out = pan(sq, 0.0)
    arp = mono(); S = B/4; cyc = [(1, 1), (3, 1), (5, 1)]; arp_st = stereo()
    start16 = int(4*4*B/S)
    for k in range(start16, int(DUR/S)):
        dg, oc = cyc[k % 3]; f = deg_f(dg, oc, mode); n = int(S*0.8*SR)
        y = osc_pulse(f, 0.5, n)*adsr(n, 0.002, 0.05, 0.03, 0.4)*(1.25 if k % 4 == 0 else 0.8)
        place2(arp_st, lp(y, 3500), k*S, 0.6 if k % 2 else -0.6)
    dl = np.stack([fb_delay(arp_st[:, 0], 3*S, 0.4), fb_delay(arp_st[:, 1], 3*S, 0.4)], 1)
    arp_st = (arp_st+0.6*dl[:, ::-1])*0.35
    pad = stereo(); chords = [[1, 3, 5], [6, 1, 3], [7, 2, 4], [1, 3, 5]]
    for c in range(int(DUR/(8*B))+1):
        for j, dg in enumerate(chords[c % 4]):
            f = deg_f(dg, 0 if dg > 1 or j else 0, mode)
            n = int(8*B*SR+1.5*SR)
            y = 0.5*(osc_saw(f*ct(10), n, rng.random())+osc_saw(f*ct(-10), n, rng.random()))
            y = lp(y, 1200)*adsr(n, 1.5, 1.0, 1.5, 0.8)*0.18
            place2(pad, y, c*8*B, (j-1)*0.5)
    mix = out+arp_st+pad
    mix = stereo_rev(mix, 2.2, 0.25, 0.02, (31, 32))
    return mix, {}, dict(bpm=bpm, mode=mode, bpb=4, glue=1.5)

# =============================================================== R04 Jarre
def tiny_drums(rng, n, kind):
    t = secs(n)
    if kind == 'kick':  return np.sin(2*np.pi*55*t*(1+2*np.exp(-t/0.02)))*np.exp(-t/0.12)
    if kind == 'hat':   return lp(hp(noise(n, rng), 6000), 10000)*np.exp(-t/0.02)*0.4
    if kind == 'rim':   return (tvf(noise(n, rng), 1800, 6, 'bp')*3+np.sin(2*np.pi*900*t))*np.exp(-t/0.012)*0.5
    if kind == 'snare': return (hp(noise(n, rng), 1500)*0.7+np.sin(2*np.pi*190*t)*0.6)*np.exp(-t/0.07)

def r04_jarre(seed=104):
    rng = np.random.default_rng(seed); mode, bpm = 'dorian', 98; B = beat_s(bpm); t = secs(N)
    strings = mono(); chords = [[1, 3, 5, 8], [4, 6, 8, 10], [7, 9, 11, 14], [1, 3, 5, 7]]
    seg = 8*B
    for c in range(int(DUR/seg)+1):
        for dg in chords[c % 4]:
            f = deg_f(dg, -1, mode); n = int((seg+1.5)*SR)
            y = osc_saw(f, n, rng.random())+0.7*osc_saw(2*f, n, rng.random())
            place(strings, y*adsr(n, 0.6, 0.3, 1.5, 0.9)*0.15, c*seg)
    ens = sum(mod_delay(strings, 0.007, dd, rr, rng.random()*6)
              for dd, rr in ((0.0015, 0.6), (0.002, 0.9), (0.0025, 6.0)))/3
    ens = lp(ens, 3500, 2)
    sweep = lambda ph: 200*8**(0.5-0.5*np.cos(2*np.pi*0.25*t+ph))   # 200..1600 Hz
    lay1 = allpass_phaser(ens, sweep(0.0), 4, 0.5, 0.5)
    lay2 = allpass_phaser(ens, sweep(2*np.pi/3), 4, 0.5, 0.5)
    out = pan(lay1, -0.7)+pan(lay2, 0.7)
    drums = mono(); E = B/2
    for k in range(int(DUR/E)):                 # pattern A: straight
        s = k*E
        if k % 4 == 0: place(drums, tiny_drums(rng, int(0.4*SR), 'kick'), s)
        place(drums, tiny_drums(rng, int(0.1*SR), 'hat')*(0.6 if k % 2 else 1), s)
    T = B/3
    for k in range(int(DUR/T)):                 # pattern B: triplet feel on top
        s = k*T
        if k % 6 == 4: place(drums, tiny_drums(rng, int(0.1*SR), 'rim'), s)
        if k % 6 == 5: place(drums, 0.5*tiny_drums(rng, int(0.3*SR), 'kick'), s)
    _dbg('R04', 'strings', out); _dbg('R04', 'drums', drums); out += pan(drums*0.25, 0.1)
    fx = mono()
    for k in range(int(DUR/(4*4*B))+1):
        n = int(1.6*SR); tt = secs(n)
        y = lp(tvf(noise(n, rng), 300*np.exp(tt*1.4), 12, 'bp'), 4000)*np.sin(np.pi*tt/tt[-1])
        place(fx, y*0.25, k*16*B+2*B)
    fx = fx+fb_delay(fx, 0.375, 0.45)
    out += pingpong(fx, 0.375, 0.3)*0.5+pan(fx, 0)*0.4
    _dbg('R04', 'fx', fx)
    out = stereo_rev(out, 2.6, 0.3, 0.02, (41, 42))
    return out, dict(notch_motion=notch_motion(0.5*(out[:, 0]+out[:, 1]))), dict(bpm=bpm, mode=mode, bpb=4, glue=1.5)

# =============================================================== R05 Carpenter
def r05_carpenter(seed=105):
    rng = np.random.default_rng(seed); mode, bpm = 'phrygian', 140; B = beat_s(bpm); E = B/2
    bar = 10*E; groups = [2, 3, 3, 2]          # deliberately NOT 3+3+2+2 (§6.7)
    acc_pos = np.cumsum([0]+groups[:-1])
    ost = mono(); nb = int(DUR/bar)+1
    for ph in range(0, nb, 4):
        pitches = [(1, 0), (2, 0), (1, 1)] if (ph//4) % 2 == 0 else [(1, 0), (5, -1), (2, 0)]
        for b in range(ph, min(ph+4, nb)):
            for k in range(10):
                s = (b*10+k)*E
                if s >= DUR: break
                acc = k in acc_pos
                dg, oc = pitches[0] if not acc else pitches[1+(k == acc_pos[2])]
                f = deg_f(dg, oc, mode); n = int(0.25*SR)
                y = lp(osc_pulse(f, 0.5, n), 2500)*adsr(n, 0.002, 0.18, 0.02, 0.0)
                place(ost, y*(db(6) if acc else 1.0)*0.3, s)
    t = secs(N); f0 = deg_f(1, -2, mode)
    a = osc_saw(f0*ct(5)); bb = osc_saw(f0*ct(-5), ph0=0.3)
    sw = 0.5-0.5*np.cos(2*np.pi*t/(2*bar))
    drone = tvf(0.5*(a+bb), 350+300*bb+600*sw, 1.2, 'lp', block=8)*(0.25+0.75*sw)*0.35
    stab = mono()
    for b in range(0, nb, 4):
        n = int(0.9*SR); tt = secs(n); f = deg_f(1, 0, mode)
        y = osc_saw(f*ct(6), n)+osc_saw(f*1.5*ct(-6), n)
        y = tvf(y, 300+3000*np.exp(-tt/0.12), 1.0, 'lp')*adsr(n, 0.005, 0.3, 0.3, 0.3)
        place(stab, y*0.25, b*bar+5*E)
    y = ost+drone+stab
    out = pan(y, 0.0)
    out = stereo_rev(out, 1.6, 0.2, 0.01, (51, 52))
    return out, dict(acf_peak_eighths=onset_acf_peak(ost, E), accent_groups='2+3+3+2'), \
        dict(bpm=bpm, mode=mode, bpb=5)

# =============================================================== R06 SID
def r06_sid(seed=106):
    rng = np.random.default_rng(seed); mode, bpm = 'dorian', 125; B = beat_s(bpm); t = secs(N)
    bar = 4*B; frame = 0.02
    v1f = np.zeros(N); v1a = np.zeros(N); s = 0.0; degs = walk(rng, 200, 1, 9, 5); i = 0
    while s < DUR:
        d = rng.choice([0.5, 0.5, 1, 1.5])*B; a = int(s*SR); n = min(int(d*SR), N-a)
        if n <= 0: break
        v1f[a:a+n] = deg_f(degs[i], 1, mode); i += 1
        v1a[a:a+n] = adsr(n, 0.002, 0.12, 0.08, 0.6); s += d
    v1 = osc_pulse(v1f, 0.5+0.4*osc_tri(0.7, N)*0.999)*v1a
    cut = 300*10**((t % (2*bar))/(2*bar))
    v1 = tvf(np.tanh(1.5*v1), cut, 3.0, 'lp', 32)
    chords = [1, 4, 7, 5]
    v2f = np.zeros(N); fl = int(frame*SR)
    for k in range(N//fl+1):
        a = k*fl; r = chords[int(a/SR/bar) % 4]
        iv = [0, 3, 7][k % 3]
        v2f[a:a+fl] = deg_f(r, 0, mode)*2**(iv/12)
    v2 = osc_pulse(v2f, 0.25)*0.5
    v3f = np.zeros(N); v3 = mono(); E = B/2; v3a = np.zeros(N); drum_mask = np.zeros(N, bool)
    for k in range(int(DUR/E)):
        a = int(k*E*SR); n = min(int(E*SR), N-a); r = chords[int(k*E/bar) % 4]
        v3f[a:a+n] = deg_f(r if k % 2 == 0 else r+4, -1, mode)
        v3a[a:a+n] = adsr(n, 0.002, 0.12, 0.08, 0.6)
        if k % 4 == 2: drum_mask[a:a+2*fl] = True
        elif k % 8 == 0: drum_mask[a:a+fl] = True
    v3 = osc_tri(v3f)*v3a
    nz = np.repeat(rng.uniform(-1, 1, N//20+1), 20)[:N]       # SID noise is S&H-like
    v3 = np.where(drum_mask, 0.6*nz, v3)
    rm_bar = 7; a = int(rm_bar*bar*SR); b = int((rm_bar+1)*bar*SR)
    v1[a:b] = v1[a:b]*(0.4+0.6*np.sign(v3[a:b]+1e-9)*np.abs(v3[a:b]))*1.4
    y = 0.45*v1+0.35*v2+0.45*v3
    return np.stack([y, y], 1), dict(v2_am_peak_hz=am_peak(v2), v2_hilbert_am_peak_hz=am_peak(v2, method='hilbert'), voices=3), dict(bpm=bpm, mode=mode, bpb=4, glue=2.2)

# =============================================================== R07 YM2612
def dac9(x):
    q = np.round(np.clip(x, -1, 1)*255)/255
    return q+np.sign(q)*(1/255)            # ladder gap: nothing sits within 1 LSB of zero

def r07_ym2612(seed=107):
    rng = np.random.default_rng(seed); mode, bpm = 'dorian', 150; B = beat_s(bpm)
    brassL = mono(); brassR = mono(); s = 2*B; degs = walk(rng, 200, 3, 10, 5); i = 0
    while s < DUR:
        d = rng.choice([0.5, 1, 1, 1.5, 2])*B
        if rng.random() < 0.15: s += d; continue
        f = deg_f(degs[i], 0, mode); i += 1; n = int(min(d, DUR-s)*SR)
        if n < 100: break
        tt = secs(n)
        idxA = 1.0+1.2*np.exp(-tt/0.1)
        A = fm_op(f, n, idxA, 1.0, fb=0.6)
        Bs = fm_op(f, n, 1.0, 2.0, cents=3)
        e = adsr(n, 0.01, 0.15, 0.04, 0.75)
        place(brassL, (0.6*A+0.4*Bs)*e*0.45, s)
        f2 = deg_f(max(degs[i-1]-2, 1), 0, mode)
        place(brassR, fm_op(f2, n, idxA*0.8, 1.0)*e*0.25, s+0.75*B if rng.random() < 0.5 else s)
        s += d
    bass = mono(); E = B/2; roots = [1, 1, 4, 5]
    for k in range(int(DUR/E)):
        if k % 8 in (3, 7) and rng.random() < 0.5: continue
        r = roots[int(k/8) % 4]; f = deg_f(r if k % 3 else r+7, -2, mode); n = int(E*0.9*SR)
        tt = secs(n)
        place(bass, fm_op(f, n, 0.5+4.5*np.exp(-tt/0.08), 1.0)*adsr(n, 0.002, 0.1, 0.03, 0.6)*0.5, k*E)
    drums = mono(); sr13 = 13000
    def pcm(kind, n):
        n13 = int(n*sr13/SR); tt = np.arange(n13)/sr13
        if kind == 'k': y = np.sin(2*np.pi*60*tt*(1+3*np.exp(-tt/0.015)))*np.exp(-tt/0.1)
        else:           y = (rng.uniform(-1, 1, n13)*0.8+np.sin(2*np.pi*200*tt)*0.5)*np.exp(-tt/0.08)
        y = np.round(y*127)/127
        return y[np.minimum((np.arange(n)*sr13/SR).astype(int), n13-1)]
    for k in range(int(DUR/B)):
        place(drums, pcm('k' if k % 2 == 0 else 's', int(0.3*SR))*0.6, k*B)
        if k % 4 == 3: place(drums, pcm('k', int(0.2*SR))*0.4, k*B+B/2)
    def chan(x):                       # each FM channel hits the DAC at full channel scale
        pk = np.max(np.abs(x))+1e-12; return dac9(x/pk*0.95)*pk
    _dbg('R07', 'brassL', brassL); _dbg('R07', 'bass', bass); _dbg('R07', 'drums', drums)
    L = chan(brassL); R = chan(brassR); C = chan(bass)+chan(drums)
    out = np.stack([L+C, R+C], 1)
    return out, dict(hi8k_pct=band_pct(0.5*(out[:, 0]+out[:, 1]), 8000, 20000)), dict(bpm=bpm, mode=mode, bpb=4, glue=1.5)

# =============================================================== R08 Outer Wilds
def r08_outer(seed=108):
    rng = np.random.default_rng(seed); mode, bpm = 'mixolydian', 84; B = beat_s(bpm); E = B/2
    bar = 4*B; chords = [[1, 3, 5], [7, 2, 4], [4, 6, 8]]
    pluck = mono(); roll = [0, 1, 2, 0, 1, 2, 0, 2]          # thumb on index 0 = root
    for k in range(int(DUR/E)):
        c = chords[int(k*E/(2*bar)) % 3]
        j = roll[k % 8]; oc = 0 if j else -1
        if k % 8 in (3, 6): oc = 0; j = 2 if j == 0 else j
        f = deg_f(c[j], oc, mode); vel = rng.uniform(0.7, 1.0)
        y = ks_pluck(f, int(1.6*SR), 0.993, seed=int(rng.integers(1e6)), exc_hp=800, exc_lp=6000)
        y = y+0.8*tvf(y, 600, 4, 'bp')+0.6*tvf(y, 2500, 3, 'bp')
        place(pluck, y*vel*0.9, k*E+rng.uniform(-0.012, 0.012))
    pad = mono(); swells = mono(); seg = 2*bar
    for c in range(int(DUR/seg)+1):
        for dg in chords[c % 3]:
            f = deg_f(dg, -1, mode); n = int((seg+3)*SR)
            y = osc_tri(f*ct(4), n)+osc_tri(f*ct(-4), n)+db(-12)*osc_saw(f, n)
            place(pad, lp(y, 900)*adsr(n, 4.0, 0.5, 3.0, 0.9)*0.12, c*seg)
        if c > 0:
            n = int(B*SR); tt = secs(n); f = deg_f(chords[c % 3][0], 0, mode)
            y = (osc_tri(f, n)+0.5*osc_sin(2*f, n))*np.exp(-tt/0.3)
            y = y[::-1]*0.25
            place(swells, y, c*seg-B)
    beeps = mono(); motif = [5, 8, 6, 9]; s = 3*bar
    for k, dg in enumerate(motif*2):
        n = int(0.04*SR); y = osc_sin(deg_f(dg, 2, mode), n)*np.hanning(n)
        place(beeps, y, s+k*B*0.75 if k < 4 else s+bar+k*B*0.5)
    beeps *= db(-20)/max(np.max(np.abs(beeps)), 1e-9)*0.6
    b_st = pingpong(beeps, 0.375*B*2, 0.5)+pan(beeps, 0)
    pad_st = stereo_rev(pad+swells, 5.0, 0.55, 0.03, (81, 82), spread=0.6)
    pl_st = stereo_rev(pan(pluck, 0.05), 1.2, 0.2, 0.01, (83, 84))
    _dbg('R08', 'pluck', pl_st); _dbg('R08', 'pad', pad_st); _dbg('R08', 'beeps', b_st)
    out = pl_st+pad_st*1.15+b_st
    return out, {}, dict(bpm=bpm, mode=mode, bpb=4)

# =============================================================== R09 FTL / HLD
def r09_ftl(seed=109):
    rng = np.random.default_rng(seed); mode, bpm = 'lydian', 92; B = beat_s(bpm); bar = 4*B
    bells = mono(); s = 0.5*B; degs = walk(rng, 100, 3, 12, 8); i = 0
    while s < DUR-1:
        n = int(3.5*SR); tt = secs(n); f = deg_f(degs[i], 0, mode); i += 1
        y = fm_op(f, n, 0.2+2.8*np.exp(-tt/1.5), 3.5)*np.exp(-tt/1.1)*np.minimum(tt/0.002, 1)
        y2 = fm_op(2*f, n, 0.2+1.5*np.exp(-tt/0.8), 1.4, cents=7)*np.exp(-tt/0.6)*0.35
        place(bells, (y+y2)*rng.uniform(0.6, 1.0)*0.3, s)
        s += rng.choice([1, 1.5, 2, 2, 3])*B
    b_st = pingpong(bells, 0.375*B*2, 0.5, 4000)*0.55+pan(bells, 0.1)
    chords = [[1, 3, 5], [2, 4, 6], [5, 7, 9]]                 # exactly 3 chords
    pad = mono(); seg = 2*bar; t = secs(N)
    wow = 2**(8*np.sin(2*np.pi*0.4*t)/1200)
    for c in range(int(DUR/seg)+1):
        for dg in chords[c % 3]:
            f = deg_f(dg, -1, mode); a = int(c*seg*SR); n = min(int((seg+2)*SR), N-a)
            if n <= 0: continue
            fr = f*wow[a:a+n]
            y = sum(osc_saw(fr*ct(cc), ph0=rng.random()) for cc in (-12, 0, 12))/3
            place(pad, lp(y, 700)*adsr(n, 1.2, 0.5, 2.0, 0.85)*0.2, c*seg)
    blips = mono()
    for k in range(int(DUR/bar)):
        n = int(0.03*SR); f = deg_f(int(rng.integers(5, 12)), 2, mode)
        place(blips, osc_pulse(f, 0.125, n)*np.hanning(n), k*bar+rng.choice([1.5, 2.5, 3.25])*B)
    blips *= db(-16)
    _dbg('R09', 'bells', b_st); _dbg('R09', 'pad', pad); _dbg('R09', 'blips', blips)
    out = stereo_rev(b_st+pan(pad, 0)+pan(blips, 0.4), 4.0, 0.4, 0.03, (91, 92))
    return out, dict(distinct_chords=len(chords)), dict(bpm=bpm, mode=mode, bpb=4)

# =============================================================== R10 Signalis / Homeworld
def r10_signalis(seed=110):
    rng = np.random.default_rng(seed); mode, bpm = 'locrian', 60; t = secs(N)
    r = snap(deg_f(1, -1, mode), DUR); fifth = snap(deg_f(5, -1, mode), DUR)
    dr = sum(osc_saw(snap(f*ct(c), DUR), N, rng.random())
             for f in (r, fifth) for c in (-9, -3, 3, 9))/8
    drone = lpc(dr, 300, 4)+0.15*osc_sin(snap(55.0, DUR), N)
    mach = comb(noise(N, rng)*0.05, 0.0137, 0.85)
    mach = lpc(mach, 1200, 4)*(0.6+0.4*np.sin(2*np.pi*1.7*t))
    mach *= 0.25/rms(mach)*rms(drone)
    quiet = (t >= 7.5) & (t < 12.0)                           # bed-only window: 22.5 %
    clicks = stereo(); s = 0.0
    while True:
        s += rng.exponential(1/3.0)
        if s >= DUR: break
        if quiet[min(int(s*SR), N-1)]: continue
        n = int(0.002*SR); y = rng.uniform(-1, 1, n)*np.hanning(n)
        place2(clicks, y, s, rng.uniform(-0.9, 0.9))
    clicks = np.stack([bitcrush(hp(clicks[:, c], 3000)*3, 10, 16000) for c in (0, 1)], 1)
    clicks *= 0.9*np.max(np.abs(drone))/max(np.max(np.abs(clicks)), 1e-9)
    choir = mono()
    for k, dg in enumerate([1, 3, 6, 4]):
        n = int(6*SR); f = deg_f(dg, 0, mode)
        y = osc_saw(f*ct(5), n)+osc_saw(f*ct(-5), n)
        y = formant_bank(y, (700, 1200, 2600), (5, 6, 8), (1, .5, .25))*adsr(n, 2.0, 1.0, 2.0, 0.8)
        place(choir, y, k*5.0)
    choir[quiet] = 0
    choir = stereo_rev(choir, 4.0, 0.7, 0.04, (101, 102), spread=0.6)
    choir *= db(-14)*rms(drone)/max(rms(choir), 1e-9)*3
    bell = mono()
    for s in (1.0, 6.5, 13.0, 18.5):
        n = int(4*SR); tt = secs(n); f = deg_f(5, 1, mode)
        y = (np.sin(2*np.pi*f*tt)+np.sin(2*np.pi*f*1.02*tt))*np.exp(-tt/1.2)
        place(bell, y*0.3*np.max(np.abs(drone)), s)
    bell[quiet] = 0
    bed = stereo_rev(drone+mach, 3.0, 0.4, 0.03, (103, 104))
    for nm, x in (('bed', bed), ('clicks', clicks), ('choir', choir), ('bell', bell)): _dbg('R10', nm, x)
    out = bed+clicks+choir+stereo_rev(bell, 3, 0.5, 0.02, (105, 106))
    return out, dict(bed_only_pct=float(np.mean(quiet)*100)), dict(bpm=bpm, mode=mode, bpb=4, hiss=-42)

# =============================================================== R11 CP2077 / DXHR
def os4(fn, x):
    """Run a nonlinearity at 4x sample rate (polyphase), to keep aliasing down."""
    from scipy.signal import resample_poly
    return resample_poly(fn(resample_poly(x, 4, 1)), 1, 4)

def bass_chain(o, cut):
    y = ladder4(o, cut, 1.2)
    y = os4(lambda v: wavefold(np.tanh(4*v), 0.6), y)
    y = bitcrush(y, 12); return lp(y, 6000, 2)

def r11_cyber(seed=111):
    rng = np.random.default_rng(seed); mode, bpm = 'phrygian', 95; B = beat_s(bpm); E = B/2; t = secs(N)
    bf = np.zeros(N); cut = np.zeros(N); roots = [1, 1, 2, 1, 6, 6, 7, 2]
    for k in range(int(DUR/(2*B))+1):
        a = int(k*2*B*SR); n = min(int(2*B*SR), N-a)
        if n <= 0: break
        bf[a:a+n] = deg_f(roots[k % 8], -2, mode); cut[a:a+n] = 600+1500*np.exp(-secs(n)/0.2)
    o = osc_saw(bf)+osc_pulse(bf*ct(-5), 0.5)
    throb = 1-0.7*(0.5+0.5*np.cos(2*np.pi*t/E))
    bass = bass_chain(o*0.5, cut)*throb
    pad = mono(); chords = [[1, 3, 5], [2, 4, 6], [6, 1, 3], [7, 2, 4]]; seg = 8*B
    for c in range(int(DUR/seg)+1):
        for dg in chords[c % 4]:
            f = deg_f(dg, 0, mode); n = int((seg+2)*SR); tt = secs(n)
            w = 0.5+0.35*np.sin(2*np.pi*0.3*tt+rng.random()*6)
            y = osc_pulse(f*ct(6), w, n)+osc_pulse(f*ct(-6), 1-w, n)
            place(pad, y*adsr(n, 1.0, 0.5, 2.0, 0.85)*0.12, c*seg)
    pad = lp(pad, 1800); pad = tvf(pad, 2000, 0.8, 'peak', gain_db=4)
    pad = pad+db(-10)*formant_bank(pad, (730, 1090, 2440), (6, 7, 9), (1, .5, .25))*2
    pad_st = stereo_rev(chorus2(pad, 0.01, 0.002, 0.3, 0.5), 3.5, 0.45, 0.03, (111, 112), spread=0.8)
    drums = mono()
    for k in range(int(DUR/B)):
        if k % 2 == 0: place(drums, tiny_drums(rng, int(0.4*SR), 'kick')*0.9, k*B)
        else:
            n = int(0.25*SR); tt = secs(n)
            y = (lp(noise(n, rng), 8000)*0.8+np.sin(2*np.pi*180*tt))*np.exp(-tt/0.08)
            place(drums, np.clip(y, -0.5, 0.5)*1.2, k*B)
        if k % 4 == 3: place(drums, tiny_drums(rng, int(0.4*SR), 'kick')*0.6, k*B+E)
    _dbg('R11', 'bass', bass); _dbg('R11', 'pad', pad_st); _dbg('R11', 'drums', drums)
    out = pan(bass, 0)*0.8+pad_st+pan(drums, 0)*0.7
    n = SR; tf = 55.0
    test = bass_chain((osc_saw(tf, n)+osc_pulse(tf*ct(-5), 0.5, n))*0.5, np.full(n, 1200.0))
    return out, dict(bass_odd_even=odd_even_ratio(test[n//4:], tf)), dict(bpm=bpm, mode=mode, bpb=4, glue=1.8)

# =============================================================== R12 darksynth
def r12_darksynth(seed=112):
    rng = np.random.default_rng(seed); mode, bpm = 'aeolian', 118; B = beat_s(bpm); S = B/4
    kicks = [k*B for k in range(int(DUR/B)+1)]
    duck = sidechain(N, kicks, -8.0, 0.12)
    roots = [1, 6, 3, 7]; bar = 4*B
    bass = mono()
    for k in range(int(DUR/S)):
        r = roots[int(k*S/(2*bar)) % 4]; f = deg_f(r, -2, mode); n = int(S*0.9*SR); tt = secs(n)
        y = tvf(osc_saw(f, n), 800+1500*np.exp(-tt/0.04), 1.0, 'lp')*adsr(n, 0.002, 0.05, 0.02, 0.7)
        place(bass, y*0.5, k*S)
    bass = np.tanh(1.5*bass)*duck
    pad = mono()
    for c in range(int(DUR/(2*bar))+1):
        r = roots[c % 4]
        for dg in (r, r+2, r+4):
            f = deg_f(dg, 0, mode); n = int((2*bar+1)*SR)
            y = 0.5*(osc_saw(f*ct(8), n, rng.random())+osc_saw(f*ct(-8), n, rng.random()))
            place(pad, lp(y, 2500)*adsr(n, 0.3, 0.5, 1.0, 0.8)*0.25, c*2*bar)
    pad_raw = pad.copy()
    pad_st = chorus2(pad, 0.012, 0.003, 0.4, 1.0)*duck[:, None]
    drums = mono(); snare_bus = mono()
    for k in range(int(DUR/B)):
        place(drums, tiny_drums(rng, int(0.4*SR), 'kick'), k*B)
        if k % 2 == 1: place(snare_bus, tiny_drums(rng, int(0.3*SR), 'snare'), k*B)
    wet = lin_rev(snare_bus, 2.0, 1.0, 0.01, seed=7)
    gate = np.zeros(N)
    for k in range(1, int(DUR/B), 2):
        a = int(k*B*SR); b = min(a+int(0.25*SR), N); gate[a:b] = 1
    gate = lp(gate, 200, 1)
    snare_st = pan(snare_bus, 0)+stereo_rev(wet*gate, 0.6, 0.6, 0.0, (121, 122))*0.8
    lead = mono(); half = DUR/2; s = 2*bar; degs = walk(rng, 100, 3, 10, 5); i = 0
    while s < half:
        d = rng.choice([1, 1.5, 2, 3])*B; f = deg_f(degs[i], 1, mode); i += 1; n = int(d*SR)
        y = np.tanh(3*0.5*(osc_saw(f*ct(15), n)+osc_saw(f*ct(-15), n)))
        place(lead, lp(y, 5000)*adsr(n, 0.01, 0.2, 0.1, 0.8)*0.2, s); s += d
    arp = mono()
    for k in range(int(half/S), int(DUR/S)):
        r = roots[int(k*S/(2*bar)) % 4]; dg = [r, r+2, r+4, r+7][k % 4]; f = deg_f(dg, 1, mode)
        n = int(S*0.8*SR); y = np.tanh(3*0.5*(osc_saw(f*ct(15), n)+osc_saw(f*ct(-15), n)))
        place(arp, lp(y, 5000)*adsr(n, 0.002, 0.06, 0.02, 0.5)*0.15, k*S)
    lead_st = pan(lead, 0)+pan(arp, 0)+pingpong(arp, 3*S, 0.35)*0.5
    out = pan(bass, 0)+pad_st+pan(drums*0.8, 0)+snare_st*0.6+lead_st
    for nm, x in (('bass', bass), ('pad', pad_st), ('drums', drums), ('snare', snare_st), ('lead', lead_st)): _dbg('R12', nm, x)
    out = mono_below(out, 150)
    hop = int(0.03*SR); pre, post = [], []
    padd = pad_st[:, 0]+pad_st[:, 1]; ref = pad_raw*2
    for k in kicks[4:-2]:
        a = int(k*SR)
        post.append(rms(padd[a+int(0.004*SR):a+hop])/rms(ref[a+int(0.004*SR):a+hop]))
        pre.append(rms(padd[a+int(0.47*SR):a+int(0.47*SR)+hop])/rms(ref[a+int(0.47*SR):a+int(0.47*SR)+hop]))
    duck_db = float(20*np.log10(np.mean(pre)/np.mean(post)))
    return out, dict(pad_duck_db=duck_db), dict(bpm=bpm, mode=mode, bpb=4, glue=3.0)

# =============================================================== R13 SOPHIE
def r13_sophie(seed=113):
    rng = np.random.default_rng(seed); mode, bpm = 'ionian', 130; B = beat_s(bpm); S = B/4
    def grid(k):                                 # swung 16ths (58 %)
        pair, off = divmod(k, 2); return pair*2*S+(0.58*2*S if off else 0.0)
    def latex(f):
        n = int(0.05*SR); tt = secs(n); fr = f*(1+3*np.exp(-tt/0.012))
        ph = np.cumsum(fr/SR)
        return np.sin(2*np.pi*ph+1.5*(1-tt/tt[-1])*np.sin(2*np.pi*ph))*np.hanning(n*2)[n:]
    def clang():
        n = int(0.25*SR); tt = secs(n); f = 330.0
        y = np.sin(2*np.pi*f*tt+8*np.clip(1-tt/0.06, 0, 1)*np.sin(2*np.pi*1.41*f*tt))*np.exp(-tt/0.08)
        nz = noise(n, rng)*np.where(tt < 0.02, 1, 0)*0.6
        return comb(y+nz, 0.0013, 0.7)*0.4
    def combpluck(f):
        n = int(0.6*SR); e = np.zeros(n); e[:int(0.003*SR)] = rng.uniform(-1, 1, int(0.003*SR))
        return comb(e, 1/f, 0.9)*np.exp(-secs(n)/0.25)*0.3
    def sub(f):
        n = int(0.4*SR); tt = secs(n); fr = f*2**(-2*np.minimum(tt/0.3, 1)/12)
        return np.sin(2*np.pi*np.cumsum(fr/SR))*np.exp(-tt/0.25)
    out = stereo(); silences = []; k16 = 0; bar16 = 16
    phrase_bars = [2, 3, 1, 2, 3]; s_off = 0.0; pi = 0; degs = walk(rng, 400, 1, 12, 5); di = 0
    gesture_at = None
    while s_off < DUR:
        nb = phrase_bars[pi % len(phrase_bars)]; pi += 1
        for k in range(nb*bar16):
            st = s_off+grid(k)
            if st >= DUR: break
            if k % 16 in (4, 12): place2(out, clang(), st, 0.0)
            if k % 8 == 0 or rng.random() < 0.12: place2(out, sub(deg_f(1, -2, mode)), st, 0.0)
            if rng.random() < 0.45:
                place2(out, latex(deg_f(degs[di], 1, mode))*0.5, st, rng.uniform(-0.2, 0.2)); di += 1
            if k % 6 == 3: place2(out, combpluck(deg_f(degs[di], 0, mode)), st, rng.uniform(-0.4, 0.4)); di += 1
        end = s_off+nb*4*B
        if gesture_at is None and end > 8: gesture_at = end-B
        sil = rng.choice([0.5, 1, 2, 4])*S*2
        silences.append((end, end+sil)); s_off = end+sil
    n = int(6*SR); g = mono(); gs = gesture_at
    burst = latex(deg_f(5, 2, mode)); place(g, burst, gs); place(g, clang()*0.8, gs)
    gw = np.stack([lin_rev(g, 6.0, 0.8, 0.02, 131), lin_rev(g, 6.0, 0.8, 0.02, 132)], 1)
    out = out+gw*1.0
    for a, b in silences:
        out[int(a*SR):int(b*SR)] = 0.0
    zero_pct = float(np.mean(np.all(out == 0, axis=1))*100)
    return out, dict(silence_pct=zero_pct, gesture_s=round(gs, 2)), dict(bpm=bpm, mode='ionian', bpb=4, glue=2.5)

# =============================================================== R14 hyperpop
def r14_hyperpop(seed=114):
    rng = np.random.default_rng(seed); mode, bpm = 'lydian', 160; B = beat_s(bpm); bar = 4*B
    chords = [[1, 3, 5, 7], [2, 4, 6, 8], [6, 8, 10, 12], [5, 7, 9, 11]]
    ss = stereo()
    for c in range(int(DUR/bar)+1):
        for dg in chords[c % 4]:
            f = deg_f(dg, 0, mode); n = int(bar*SR)
            for v, cc in enumerate(np.linspace(-50, 50, 7)):
                y = osc_saw(f*ct(cc), n, rng.random())*adsr(n, 0.005, 0.2, 0.05, 0.85)
                place2(ss, y*0.08, c*bar, [-1, 1, -0.6, 0.6, -0.25, 0.25, 0][v])
    ss = np.stack([hpc(ss[:, 0], 150), hpc(ss[:, 1], 150)], 1)
    lead = mono(); s = 0.0; degs = walk(rng, 200, 5, 14, 8); i = 0
    while s < DUR:
        d = rng.choice([0.25, 0.5, 0.5, 0.75, 1])*B; n = int(d*SR); f = deg_f(degs[i], 2, mode); i += 1
        y = osc_pulse(f, 0.5, n)*adsr(n, 0.003, 0.05, 0.02, 0.8)
        place(lead, y, s); s += d
    lead = formant_bank(lead, (730*1.5, 1090*1.5, 2440*1.5), (5, 6, 8), (1, .6, .3))*0.6
    b808 = mono()
    for k in range(int(DUR/(B/2))):
        if k % 8 in (0, 3, 6) or (k % 16 == 11):
            n = int(0.45*SR); tt = secs(n); fr = 50*(1+1.5*np.exp(-tt/0.03))
            y = np.sin(2*np.pi*np.cumsum(fr/SR))*np.exp(-tt/0.35)
            place(b808, y, k*B/2)
    b808 = np.tanh(6*b808+0.2)-np.tanh(0.2); b808 = hp(b808, 25)
    perc = mono()
    for k in range(int(DUR/(B/4))):
        n = int(0.06*SR); tt = secs(n)
        y = np.sin(2*np.pi*3100*tt+4*np.sin(2*np.pi*4370*tt))*np.exp(-tt/0.015)
        place(perc, y*(0.25 if k % 2 else 0.12), k*B/4)
        if k % 8 == 4:
            place(perc, comb(noise(int(0.15*SR), rng)*np.exp(-secs(int(0.15*SR))/0.03), 0.0011, 0.6)*0.4, k*B/4)
    mix = ss+pan(lead, 0.0)*0.35+pan(b808, 0)*0.35+pan(perc, 0.2)*0.5
    nbars = int(DUR/bar)
    for b in range(1, nbars, 2):
        a = int((b*bar+3*B)*SR); L = int(B*SR); sl = int(B/8*SR)
        if a+L > N: break
        piece = mix[a:a+sl].copy(); reps = np.concatenate([piece]*(L//sl+1))[:L]
        reps = np.stack([bitcrush(reps[:, c], 8, 11025) for c in (0, 1)], 1)
        mix[a:a+L] = reps
    mix = mix/np.max(np.abs(mix))*0.89
    mix = np.clip(mix*db(6), -0.9, 0.9)
    return mix, dict(clip_pct=clip_fraction(mix)*100), dict(bpm=bpm, mode=mode, bpb=4, own_master=True)

# =============================================================== registry
RECIPES = [
    ('R01', 'vangelis',    r01_vangelis,    101),
    ('R02', 'radiophonic', r02_radiophonic, 102),
    ('R03', 'berlin',      r03_berlin,      103),
    ('R04', 'jarre',       r04_jarre,       104),
    ('R05', 'carpenter',   r05_carpenter,   105),
    ('R06', 'sid',         r06_sid,         106),
    ('R07', 'ym2612',      r07_ym2612,      107),
    ('R08', 'outer-wilds', r08_outer,       108),
    ('R09', 'ftl',         r09_ftl,         109),
    ('R10', 'signalis',    r10_signalis,    110),
    ('R11', 'cyber',       r11_cyber,       111),
    ('R12', 'darksynth',   r12_darksynth,   112),
    ('R13', 'sophie',      r13_sophie,      113),
    ('R14', 'hyperpop',    r14_hyperpop,    114),
]

# targets from RESEARCH §5 (author's estimates, not measurements of the references)
TARGETS = {
    'R01': dict(centroid=(1100, 1700), lufs=(-18, -15), crest=(13, 17), width=(.35, .60), extra=('loudness_swing', 2.5, None)),
    'R02': dict(centroid=(900, 1500),  lufs=(-17, -14), crest=(12, 16), width=(0, .15),   extra=('high_pct', None, 4.0)),
    'R03': dict(centroid=(1400, 2200), lufs=(-16, -13), crest=(11, 14), width=(.30, .55), extra=('loudness_swing', 1.3, 2.0)),
    'R04': dict(centroid=(1500, 2400), lufs=(-17, -14), crest=(12, 15), width=(.45, .75), extra=('notch_motion', 0.15, None)),
    'R05': dict(centroid=(1200, 1900), lufs=(-16, -13), crest=(12, 15), width=(.10, .30), extra=('acf_peak_eighths', 10, 10)),
    'R06': dict(centroid=(1800, 3000), lufs=(-15, -12), crest=(9, 13),  width=(0, .05),   extra=('v2_am_peak_hz', 48, 52)),
    'R07': dict(centroid=(2000, 3200), lufs=(-14, -11), crest=(9, 12),  width=(.20, .50), extra=('hi8k_pct', 1.0, None)),
    'R08': dict(centroid=(1600, 2600), lufs=(-19, -16), crest=(15, 19), width=(.40, .70), extra=('loudness_swing', 2.0, None)),
    'R09': dict(centroid=(1700, 2700), lufs=(-18, -15), crest=(14, 18), width=(.50, .80), extra=('distinct_chords', 3, 3)),
    'R10': dict(centroid=(600, 1200),  lufs=(-22, -18), crest=(15, 20), width=(.30, .60), extra=('sub_pct', 20, 40)),
    'R11': dict(centroid=(1300, 2200), lufs=(-13, -10), crest=(8, 11),  width=(.25, .50), extra=('bass_odd_even', 2.0, None)),
    'R12': dict(centroid=(1600, 2600), lufs=(-12, -9),  crest=(8, 11),  width=(.40, .70), extra=('pad_duck_db', 6, 10)),
    'R13': dict(centroid=(1800, 3500), lufs=(-12, -9),  crest=(12, 16), width=(.10, .35), extra=('loudness_swing', 4.0, None)),
    'R14': dict(centroid=(2500, 4000), lufs=(-9, -6),   crest=(5, 8),   width=(.40, .80), extra=('clip_pct', 0.5, 3.0)),
}

def _chk(v, lo, hi):
    return (lo is None or v >= lo-1e-9) and (hi is None or v <= hi+1e-9)

def render(code, fn, seed):
    st, extras, info = fn(seed=seed)
    st = np.nan_to_num(st)
    if not info.get('own_master'):       # DC blocker (pulse waves); R14's clip stage stays last
        zero = np.all(st == 0, axis=1)   # keep R13's true digital silences exact
        st = np.stack([hp(st[:, c], 12, 2) for c in (0, 1)], 1); st[zero] = 0.0
    if info.get('glue'):                 # master 'glue' soft-saturation (not in §5; reported)
        g = info['glue']; st = st/np.max(np.abs(st)); st = np.tanh(g*st)/np.tanh(g)
    if not info.get('own_master'):
        st = st/np.max(np.abs(st))*0.89
    if info.get('hiss'):
        rng = np.random.default_rng(seed+1000)
        st = st+db(info['hiss'])*rng.standard_normal(st.shape)
    return st, extras, info

def evaluate(code, name, st, extras, info):
    M, S = ms(st)
    from variants2 import MODES as V2M
    m = measure(M, DUR, info['bpm'], info['mode'] if info['mode'] in V2M else 'aeolian', info['bpb'], f'{code}-{name}')
    X2 = np.abs(np.fft.rfft(M))**2; fr = np.fft.rfftfreq(len(M), 1/SR)
    meas = dict(centroid=m['centroid_hz'], lufs=m['approx_lufs'], crest=m['crest_db'],
                width=round(stereo_width(st), 3), loudness_swing=m['loudness_swing'],
                high_pct=m['high_pct'], sub_pct=m['sub_pct'],
                peak_dbfs=round(20*np.log10(np.max(np.abs(st))), 2),
                width_below_150=round(stereo_width(st, 150), 3),
                centroid_power=round(float((fr*X2).sum()/X2.sum()), 1), glue=info.get('glue', 0))
    for k, v in extras.items():
        meas[k] = round(v, 3) if isinstance(v, float) else v
    tg = TARGETS[code]; res = {}
    for k in ('centroid', 'lufs', 'crest', 'width'):
        lo, hi = tg[k]; res[k] = dict(target=[lo, hi], measured=meas[k], ok=bool(_chk(meas[k], lo, hi)))
    ek, lo, hi = tg['extra']
    res[ek] = dict(target=[lo, hi], measured=meas.get(ek), ok=bool(_chk(meas.get(ek), lo, hi)))
    if code == 'R12':
        res['width_below_150'] = dict(target=[None, 0.05], measured=meas['width_below_150'],
                                      ok=bool(meas['width_below_150'] < 0.05))
    return meas, res

def write_wav(st, path):
    w = wave.open(path, 'w'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR)
    w.writeframes((np.clip(st, -1, 1)*32767).astype('<i2').tobytes()); w.close()

def playback_copy(st):
    """Copy at approx -16 LUFS (on M), unless that would push peaks over 0.97; then
    peak-limited to 0.97 and the achieved LUFS is reported."""
    M, _ = ms(st); g = db(-16-approx_lufs(M))
    g = min(g, 0.97/np.max(np.abs(st)))
    out = st*g; return out, round(approx_lufs(ms(out)[0]), 2)

if __name__ == '__main__':
    outdir = sys.argv[1] if len(sys.argv) > 1 else '/home/claude/synthlab'
    only = sys.argv[2].split(',') if len(sys.argv) > 2 else None
    os.makedirs(outdir+'/native', exist_ok=True); os.makedirs(outdir+'/play', exist_ok=True)
    import time
    report = []
    for code, name, fn, seed in RECIPES:
        if only and code not in only: continue
        t0 = time.time()
        st, extras, info = render(code, fn, seed)
        meas, res = evaluate(code, name, st, extras, info)
        write_wav(st, f'{outdir}/native/{code}-{name}.wav')
        pb, pl = playback_copy(st)
        write_wav(pb, f'{outdir}/play/{code}-{name}.wav')
        flags = [k for k, v in res.items() if not v['ok']]
        report.append(dict(code=code, name=name, seed=seed, bpm=info['bpm'], mode=info['mode'],
                           duration_s=DUR, native=meas, checks=res, playback_lufs=pl, flags=flags))
        if code in DBG: print('   stems', DBG[code])
        print(f"{code} {name:12s} {time.time()-t0:5.1f}s  " +
              "  ".join(f"{k}={v['measured']}{'' if v['ok'] else '!'}" for k, v in res.items()) +
              f"  play={pl}", flush=True)
    json.dump(dict(build=BUILD, sr=SR, duration_s=DUR, recipes=report),
              open(f'{outdir}/synth-metrics.json', 'w'), indent=1)
