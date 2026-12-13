/* Star Sovereign II — live WebAudio music engine (EXPERIMENT, CQ-38 option 1).
   Claude: music-system worker, build musicsys-2026-12-13-0110.
   Ports the 10 CQ-37 picks from soundtrack/src/synths.py (synth-study) to live synthesis.
   Generative: every track is played note by note from a seeded RNG, so there is no loop seam.
   ART RULE: experiment only; nothing here is in index.html. */
(function (G) {
  'use strict';
  var MODES = {
    aeolian: [0, 2, 3, 5, 7, 8, 10], dorian: [0, 2, 3, 5, 7, 9, 10], phrygian: [0, 1, 3, 5, 7, 8, 10],
    lydian: [0, 2, 4, 6, 7, 9, 11], mixolydian: [0, 2, 4, 5, 7, 9, 10], ionian: [0, 2, 4, 5, 7, 9, 11]
  };
  var ROOT = 57; // A3, as synths.py
  function mtof(m) { return 440 * Math.pow(2, (m - 69) / 12); }
  function db(x) { return Math.pow(10, x / 20); }
  function qdb(q) { return 20 * Math.log10(q); }          // lowpass/highpass Q is in dB in WebAudio
  function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
  function clamp(v, a, b) { return Math.max(a, Math.min(b, v)); }

  // ------------------------------------------------------------------ shared resources per context
  function Res(ctx) {
    this.ctx = ctx; this.sr = ctx.sampleRate; this.pw = {}; this.ks = {}; this.curves = {};
    var n = this.sr * 2, b = ctx.createBuffer(1, n, this.sr), d = b.getChannelData(0), r = mulberry(7);
    for (var i = 0; i < n; i++) d[i] = r() * 2 - 1;
    this.noise = b;
    var sh = ctx.createBuffer(1, n, this.sr), e = sh.getChannelData(0), v = 0;
    for (i = 0; i < n; i++) { if (i % 20 === 0) v = r() * 2 - 1; e[i] = v; }   // SID-style sample-and-hold noise
    this.shnoise = sh;
  }
  Res.prototype.pulse = function (w) {
    w = Math.round(clamp(w, 0.05, 0.95) * 20) / 20;
    if (this.pw[w]) return this.pw[w];
    var H = 64, re = new Float32Array(H), im = new Float32Array(H);
    for (var n = 1; n < H; n++) {
      re[n] = 2 / (n * Math.PI) * Math.sin(2 * Math.PI * n * w);
      im[n] = 2 / (n * Math.PI) * (1 - Math.cos(2 * Math.PI * n * w));
    }
    return (this.pw[w] = this.ctx.createPeriodicWave(re, im));
  };
  Res.prototype.additive = function (amps) {
    var k = amps.join(','); if (this.pw[k]) return this.pw[k];
    var re = new Float32Array(amps.length + 1), im = new Float32Array(amps.length + 1);
    amps.forEach(function (a, i) { im[i + 1] = a; });
    return (this.pw[k] = this.ctx.createPeriodicWave(re, im));
  };
  Res.prototype.cosWave = function () {
    if (this.pw.cos) return this.pw.cos;
    return (this.pw.cos = this.ctx.createPeriodicWave(new Float32Array([0, 1]), new Float32Array([0, 0]), {disableNormalization: true}));
  };
  // Karplus-Strong pluck, rendered once per pitch/variant (same loop as ks_pluck in synths.py)
  Res.prototype.pluck = function (f, gain, dur, variant, hpF, lpF) {
    var key = f.toFixed(2) + '|' + gain + '|' + variant + '|' + hpF + '|' + lpF;
    if (this.ks[key]) return this.ks[key];
    var sr = this.sr, n = Math.floor(dur * sr), D = Math.max(2, Math.round(sr / f - 0.5));
    var L = Math.max(Math.floor(0.004 * sr), D), r = mulberry(1000 + variant * 77 + Math.round(f));
    var b = this.ctx.createBuffer(1, n, sr), y = b.getChannelData(0), i;
    var lpc = lpF ? Math.exp(-2 * Math.PI * lpF / sr) : 0, hpc = hpF ? Math.exp(-2 * Math.PI * hpF / sr) : 0;
    var lz = 0, hz = 0;
    for (i = 0; i < L && i < n; i++) {
      var x = r() * 2 - 1;
      if (hpF) { hz = hpc * hz + (1 - hpc) * x; x = x - hz; }
      if (lpF) { lz = (1 - lpc) * x + lpc * lz; x = lz; }
      y[i] = x;
    }
    var h = 0.5 * gain;
    for (i = D + 1; i < n; i++) y[i] += h * (y[i - D] + y[i - D - 1]);
    var pk = 0; for (i = 0; i < n; i++) pk = Math.max(pk, Math.abs(y[i]));
    if (pk > 0) for (i = 0; i < n; i++) y[i] /= pk;
    return (this.ks[key] = b);
  };
  Res.prototype.curve = function (name, fn) {
    if (this.curves[name]) return this.curves[name];
    var n = 2048, c = new Float32Array(n);
    for (var i = 0; i < n; i++) c[i] = fn(i / (n - 1) * 2 - 1);
    return (this.curves[name] = c);
  };
  Res.prototype.ir = function (decay, seed) {
    var key = 'ir' + decay + '|' + seed; if (this.ks[key]) return this.ks[key];
    var sr = this.sr, n = Math.floor(decay * sr), b = this.ctx.createBuffer(2, n, sr);
    for (var c = 0; c < 2; c++) {
      var d = b.getChannelData(c), r = mulberry(seed + c), z = 0, k = Math.exp(-2 * Math.PI * 5200 / sr), e = 0;
      for (var i = 0; i < n; i++) {
        z = (1 - k) * (r() * 2 - 1) + k * z;
        d[i] = (i < 0.02 * sr ? 0 : z) * Math.exp(-i / (decay * 0.33 * sr)); e += d[i] * d[i];
      }
      e = Math.sqrt(e) || 1; for (i = 0; i < n; i++) d[i] /= e * 0.35;
    }
    return (this.ks[key] = b);
  };
  function tanhCurve(k, off) { off = off || 0; var t0 = Math.tanh(off); return function (x) { return Math.tanh(k * x + off) - t0; }; }
  function fold(th) { return function (x) { var v = Math.tanh(4 * x), u = ((v / th + 1) / 4) % 1; if (u < 0) u += 1; return th - 4 * th * Math.abs(u - 0.5); }; }

  // ------------------------------------------------------------------ Track: one playing piece
  function Track(engine, def, opts) {
    var ctx = engine.ctx; this.e = engine; this.ctx = ctx; this.R = engine.res; this.def = def;
    this.opts = opts || {};
    this.bpm = this.opts.bpm || def.bpm; this.mode = this.opts.mode || def.mode;
    this.root = ROOT + (this.opts.transpose || 0);
    this.B = 60 / this.bpm; this.S = this.B / 4;
    this.rng = mulberry(this.opts.seed || def.seed);
    this.out = ctx.createGain(); this.out.gain.value = 0;
    this.trim = ctx.createGain(); this.trim.gain.value = (def.trim || 1) * (this.opts.gain || 1);
    this.trim.connect(this.out); this.out.connect(engine.bus);
    this.bus = ctx.createGain(); this.bus.connect(this.trim);
    this.nodes = []; this.s = {}; this.k = 0; this.alive = true;
  }
  Track.prototype.pick = function (a) { return a[Math.floor(this.rng() * a.length)]; };
  Track.prototype.uni = function (a, b) { return a + (b - a) * this.rng(); };
  Track.prototype.deg = function (d, o) {
    var sc = MODES[this.mode], i = ((d - 1) % 7 + 7) % 7, ex = Math.floor((d - 1) / 7);
    return mtof(this.root + sc[i] + 12 * (o + ex));
  };
  Track.prototype.walk = function (n, lo, hi, start) {
    var d = start, out = [], st = [-2, -1, -1, 1, 1, 2, 0, 3, -3];
    for (var i = 0; i < n; i++) { out.push(d); d = clamp(d + this.pick(st), lo, hi); }
    return out;
  };
  Track.prototype.keep = function (n) { this.nodes.push(n); return n; };
  Track.prototype.gain = function (v, dest) { var g = this.ctx.createGain(); g.gain.value = v; if (dest) g.connect(dest); return g; };
  Track.prototype.filt = function (type, f, q, dest, gainDb) {
    var b = this.ctx.createBiquadFilter(); b.type = type; b.frequency.value = f;
    if (q !== undefined) b.Q.value = (type === 'lowpass' || type === 'highpass') ? qdb(q) : q;
    if (gainDb) b.gain.value = gainDb;
    if (dest) b.connect(dest); return b;
  };
  Track.prototype.pan = function (p, dest) { var s = this.ctx.createStereoPanner(); s.pan.value = p; s.connect(dest || this.bus); return s; };
  Track.prototype.shaper = function (name, fn, dest, os) {
    var w = this.ctx.createWaveShaper(); w.curve = this.R.curve(name, fn); w.oversample = os || '2x'; if (dest) w.connect(dest); return w;
  };
  Track.prototype.reverb = function (decay, mix, seed, dest) {          // returns a send input
    var c = this.ctx.createConvolver(); c.normalize = false; c.buffer = this.R.ir(decay, seed || 5);
    var w = this.gain(mix, dest || this.bus); c.connect(w); return c;
  };
  Track.prototype.fbDelay = function (time, fb, lpF, dest) {             // echoes only
    var ctx = this.ctx, inp = this.gain(1), d = ctx.createDelay(4); d.delayTime.value = time;
    var g = this.gain(fb); inp.connect(d);
    if (lpF) { var f = this.filt('lowpass', lpF, 0.707); d.connect(f); f.connect(g); f.connect(dest); }
    else { d.connect(g); d.connect(dest); }
    g.connect(d); return inp;
  };
  Track.prototype.pingpong = function (time, fb, lpF, dest) {
    var ctx = this.ctx, inp = this.gain(1), dl = ctx.createDelay(4), dr = ctx.createDelay(4);
    dl.delayTime.value = time; dr.delayTime.value = time;
    var pl = this.pan(-0.9, dest), pr = this.pan(0.9, dest), g1 = this.gain(fb), g2 = this.gain(fb);
    var lp1 = lpF ? this.filt('lowpass', lpF, 0.707) : this.gain(1);
    inp.connect(dl); dl.connect(lp1); lp1.connect(pl); lp1.connect(g1); g1.connect(dr); dr.connect(pr); dr.connect(g2); g2.connect(dl);
    return inp;
  };
  Track.prototype.chorus = function (base, depth, rate, dest) {
    var ctx = this.ctx, inp = this.gain(1), t0 = ctx.currentTime;
    var dry = this.gain(0.6, dest); inp.connect(dry);
    [-0.8, 0.8].forEach(function (p, i) {
      var d = ctx.createDelay(0.1); d.delayTime.value = base;
      var l = this.keep(ctx.createOscillator()); l.frequency.value = rate; var lg = this.gain(depth); l.connect(lg); lg.connect(d.delayTime);
      l.start(t0 + i / (2 * rate)); inp.connect(d); d.connect(this.pan(p, dest));
    }, this);
    return inp;
  };
  // envelope on an AudioParam: attack, decay (to sus), gate length, release
  Track.prototype.env = function (p, t, a, d, s, gate, r, peak) {
    peak = peak === undefined ? 1 : peak; a = Math.min(a, gate * 0.9);
    p.setValueAtTime(0, t); p.linearRampToValueAtTime(peak, t + a);
    p.setTargetAtTime(peak * s, t + a, Math.max(d, 0.001) / 3);
    p.setTargetAtTime(0, t + gate, Math.max(r, 0.002) / 4);
    return t + gate + r * 1.5 + 0.05;
  };
  Track.prototype.osc = function (type, f, t, end, dest, detune) {
    var o = this.ctx.createOscillator();
    if (typeof type === 'string') o.type = type; else o.setPeriodicWave(type);
    o.frequency.setValueAtTime(f, t); if (detune) o.detune.value = detune;
    o.connect(dest); o.start(t); o.stop(end); return o;
  };
  Track.prototype.noise = function (t, end, dest, sh) {
    var s = this.ctx.createBufferSource(); s.buffer = sh ? this.R.shnoise : this.R.noise; s.loop = true;
    s.connect(dest); s.start(t, this.rng() * 1.5); s.stop(end); return s;
  };
  Track.prototype.buf = function (b, t, dest, rate) {
    var s = this.ctx.createBufferSource(); s.buffer = b; if (rate) s.playbackRate.value = rate; s.connect(dest); s.start(t); return s;
  };
  // drums (tiny_drums in synths.py)
  Track.prototype.drum = function (kind, t, amp, dest) {
    var g = this.gain(0, dest), e;
    if (kind === 'kick' || kind === 'k808') {
      var base = kind === 'kick' ? 55 : 50, mul = kind === 'kick' ? 3 : 2.5, tau = kind === 'kick' ? 0.02 : 0.03, dec = kind === 'kick' ? 0.12 : 0.35;
      var o = this.osc('sine', base * mul, t, t + dec * 5, g); o.frequency.setTargetAtTime(base, t, tau);
      g.gain.setValueAtTime(amp, t); g.gain.setTargetAtTime(0, t, dec);
    } else if (kind === 'hat') {
      var h = this.filt('highpass', 6000, 0.707), l = this.filt('lowpass', 10000, 0.707, g); h.connect(l);
      this.noise(t, t + 0.15, h); g.gain.setValueAtTime(amp * 0.4, t); g.gain.setTargetAtTime(0, t, 0.02);
    } else if (kind === 'rim') {
      var bp = this.filt('bandpass', 1800, 6, g), ng = this.gain(3, bp); this.noise(t, t + 0.1, ng);
      this.osc('sine', 900, t, t + 0.1, g); g.gain.setValueAtTime(amp * 0.5, t); g.gain.setTargetAtTime(0, t, 0.012);
    } else if (kind === 'snare') {
      var hs = this.filt('highpass', 1500, 0.707, this.gain(0.7, g)); this.noise(t, t + 0.5, hs);
      this.osc('sine', 190, t, t + 0.5, this.gain(0.6, g)); g.gain.setValueAtTime(amp, t); g.gain.setTargetAtTime(0, t, 0.07);
    }
    return g;
  };
  Track.prototype.start = function (t0, fade) {
    this.t0 = t0; this.next = t0;
    if (this.def.setup) this.def.setup.call(this, t0);
    this.out.gain.setValueAtTime(0, t0); this.out.gain.linearRampToValueAtTime(1, t0 + (fade || 1.5));
  };
  Track.prototype.pump = function (until) {
    while (this.alive && this.next < until) { this.def.step.call(this, this.k, this.next); this.k++; this.next = this.t0 + this.k * this.S; }
  };
  Track.prototype.fadeOut = function (t, fade) {
    var self = this, g = this.out.gain;
    g.cancelScheduledValues(t); g.setValueAtTime(g.value, t); g.linearRampToValueAtTime(0, t + (fade || 1.5));
    this.stopAt = t + (fade || 1.5);
    setTimeout(function () { self.kill(); }, ((fade || 1.5) + 4) * 1000);
  };
  Track.prototype.kill = function () {
    this.alive = false;
    this.nodes.forEach(function (n) { try { n.stop(); } catch (e) {} });
    try { this.out.disconnect(); } catch (e) {}
  };

  // ================================================================== the 10 picks
  var T = {};

  // R01 Vangelis brass — aeolian 60 bpm (endings; peace-ending reprise uses opts.reprise)
  function brass(tr, t, f, gate, vel, glide, p, amp) {
    var ctx = tr.ctx, rel = 1.8, end = t + gate + rel * 1.6;
    var vca = tr.gain(0, tr.s.dest); var pn = tr.pan(p, tr.s.dry); vca.disconnect(); vca.connect(pn); vca.connect(tr.s.send);
    tr.env(vca.gain, t, 0.12, 0.6, 0.8, gate, rel, vel * amp);
    var lp = tr.filt('lowpass', 400, 0.9, vca), F = lp.frequency, top = 400 + 2400 * vel;
    F.setValueAtTime(400, t); F.linearRampToValueAtTime(top, t + 0.35);
    F.linearRampToValueAtTime(400 + 840 * vel, t + Math.max(0.36, 0.4 * gate));
    F.linearRampToValueAtTime(400 + 840 * vel + 600, t + 0.8 * gate);
    F.linearRampToValueAtTime(400 + 840 * vel, t + gate + 0.6);
    var vib = tr.osc('sine', 5.2, t, end, tr.gain(0)), vg = vib.context.createGain();
    vib.disconnect(); vib.connect(vg); vg.gain.setValueAtTime(0, t); vg.gain.setValueAtTime(0, t + 0.6); vg.gain.linearRampToValueAtTime(12, t + 1.6);
    [7, -7].forEach(function (c) {
      var o = tr.osc('sawtooth', f, t, end, tr.gain(0.5, lp), c); vg.connect(o.detune);
      if (glide) { o.frequency.setValueAtTime(f, t + gate - 0.25); o.frequency.exponentialRampToValueAtTime(f * Math.pow(2, -100 / 1200), t + gate); }
    });
    tr.osc('sine', f / 2, t, end, tr.gain(db(-12), lp));
  }
  T.R01 = {
    id: 'R01', name: 'Vangelis brass', bpm: 60, mode: 'aeolian', seed: 101, trim: 0.94,
    setup: function () {
      this.s.dry = this.gain(0.6, this.bus); this.s.send = this.reverb(4.5, 0.55, 11);
      this.s.dest = this.s.dry; this.s.next = 1; this.s.deg = 5; this.s.n = 0;
      if (this.opts.reprise) { this.mode = 'ionian'; }
    },
    step: function (k, t) {
      var s = this.s;
      if (k % (this.opts.reprise ? 32 : 48) === 4) {                     // bell at phrase starts
        var f = this.deg(1, 1), g = this.gain(0, this.pan(0.35, s.dry)); g.connect(s.send);
        var rm = this.gain(0, g), c = this.osc('sine', 2.76 * f, t, t + 3, this.gain(1)); c.disconnect(); c.connect(rm.gain);
        this.osc('sine', f, t, t + 3, rm); g.gain.setValueAtTime(db(-10) * 0.5, t); g.gain.setTargetAtTime(0, t, 0.6);
      }
      if (k < s.next) return;
      var beats = this.pick([2, 3, 4]) * (this.opts.reprise ? 1.5 : 1), dur = beats * this.B;
      var vel = this.uni(0.6, 1.0), glide = (s.n % 3 === 2), st = t + this.uni(0, 0.04);
      brass(this, st, this.deg(s.deg, 0), dur * 0.95, vel, glide, 0.15, 0.5);
      brass(this, st + 0.03, this.deg(Math.max(s.deg - 2, 1), -1), dur * 0.95, vel * 0.85, false, -0.2, 0.3);
      s.n++; s.deg = clamp(s.deg + this.pick([-3, -2, -1, 1, 2, 3]), 1, 8);
      s.next = k + Math.round(beats * 4) + (s.n % 6 === 0 ? 8 : 0);      // breathe every 6 notes
    }
  };

  // R02 tape oscillators (Radiophonic) — aeolian 132 (Mil-Mil calm)
  T.R02 = {
    id: 'R02', name: 'Tape oscillators', bpm: 132, mode: 'aeolian', seed: 102, trim: 0.57,
    setup: function (t0) {
      var s = this.s, ctx = this.ctx;
      var post = this.filt('lowpass', 9000, 0.707, this.bus), hp = this.filt('highpass', 60, 0.707, post);
      s.mix = hp; s.lead = this.gain(0.5, hp); s.echo = this.fbDelay(0.75 * this.B, 0.55, 3000, this.gain(0.5, hp)); s.lead.connect(s.echo);
      s.wow = this.gain(1);
      var w1 = this.keep(ctx.createOscillator()); w1.frequency.value = 6; w1.connect(this.gain(3, s.wow)); w1.start(t0);
      var w2 = this.keep(ctx.createOscillator()); w2.frequency.value = 0.09; w2.connect(this.gain(15, s.wow)); w2.start(t0);
      // wind: noise through a slowly swept band-pass
      var src = this.keep(ctx.createBufferSource()); src.buffer = this.R.noise; src.loop = true;
      var bp = this.filt('bandpass', 1400, 8), lp = this.filt('lowpass', 3000, 0.707, this.gain(0.05, hp)); src.connect(bp); bp.connect(lp);
      var lf = this.keep(ctx.createOscillator()); lf.frequency.value = 0.15; lf.connect(this.gain(1100, bp.frequency)); lf.start(t0); src.start(t0);
      s.degs = this.walk(4000, 1, 10, 5); s.i = 0; s.next = 0; s.bass = this.gain(0.55, hp);
      s.wave = this.R.additive([1, 0.35, 0.2, 0.1, 0.06, 0.03]);
    },
    step: function (k, t) {
      var s = this.s;
      if (k % 8 === 0 || k % 8 === 2 || k % 8 === 4) {                    // bass: 0.5,0.5,1 beat pattern
        var cyc = Math.floor(k / 8), r = [1, 1, 6, 7][Math.floor(cyc / 4) % 4], j = (k % 8) / 2;
        this.buf(this.R.pluck(this.deg(j < 2 ? r : r + 4, -2), 0.996, 1.2, cyc % 3, 0, 1200), t, s.bass);
      }
      if (k < s.next) return;
      var steps = this.pick([2, 2, 4, 4, 6, 8]); s.next = k + steps;
      if (this.rng() < 0.12) return;
      var d = steps * this.S, f = this.deg(s.degs[s.i++ % s.degs.length], 0);
      var g = this.gain(0, s.lead); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(1, t + 0.01);
      g.gain.setValueAtTime(1, t + Math.max(0.011, d - 0.06)); g.gain.linearRampToValueAtTime(0, t + d);
      var o = this.osc(s.wave, f, t, t + d + 0.02, g); s.wow.connect(o.detune);
    }
  };

  // R03 Berlin step sequence — aeolian 116 (main-game run; Nightfall night)
  T.R03 = {
    id: 'R03', name: 'Step sequence', bpm: 116, mode: 'aeolian', seed: 103, trim: 1.48,
    setup: function () {
      var s = this.s, pool = [[1, 0], [5, 0], [1, 1], [7, 0], [5, 1], [7, 1], [1, 2], [5, -1]];
      s.seq = []; for (var i = 0; i < 16; i++) s.seq.push(pool[Math.floor(this.rng() * 8)]); s.seq[0] = [1, 0];
      s.dry = this.gain(0.8, this.bus); s.send = this.reverb(2.2, 0.3, 31);
      s.arp = this.gain(0.35); s.arp.connect(s.dry); s.arp.connect(s.send);
      s.arpD = this.pingpong(3 * this.S, 0.4, 0, this.gain(0.6, s.dry)); s.arp.connect(s.arpD);
      s.pad = this.gain(1); s.pad.connect(s.dry); s.pad.connect(s.send);
      s.wsaw = 'sawtooth'; s.w25 = this.R.pulse(0.25); s.w50 = this.R.pulse(0.5);
    },
    step: function (k, t) {
      var s = this.s, B = this.B, S = this.S, E = B / 2, bar = Math.floor(k / 16);
      if (k % 2 === 0) {
        var e = k / 2, n = s.seq[e % 16], acc = [0, 6, 10].indexOf(e % 16) >= 0, f = this.deg(n[0], n[1] - 1);
        var sweep = 1 + 0.4 * Math.sin(2 * Math.PI * 0.05 * (t - this.t0) - Math.PI / 2);
        var vca = this.gain(0, this.pan(0, s.dry)), lp2 = this.filt('lowpass', 1000, 2.5, vca), lp1 = this.filt('lowpass', 1000, 0.54, lp2);
        [lp1.frequency, lp2.frequency].forEach(function (F) {
          F.setValueAtTime((2150 + (acc ? 600 : 0)) * sweep, t); F.setTargetAtTime((350 + (acc ? 600 : 0)) * sweep, t, 0.09);
        });
        var a = acc ? db(4) : 1, end = t + 0.7 * E + 0.06;
        vca.gain.setValueAtTime(0, t); vca.gain.linearRampToValueAtTime(a * 0.5, t + 0.003);
        vca.gain.setValueAtTime(a * 0.5, t + 0.7 * E); vca.gain.setTargetAtTime(0, t + 0.7 * E, 0.01);
        this.osc('sawtooth', f, t, end, this.gain(0.6, lp1)); this.osc(s.w25, f, t, end, this.gain(0.4, lp1));
      }
      if (bar % 16 >= 4) {                                                  // arp enters after 4 bars, rests 4 bars in 16
        var cyc = [[1, 1], [3, 1], [5, 1]][k % 3], ag = this.gain(0, this.filt('lowpass', 3500, 0.707, this.pan(k % 2 ? 0.6 : -0.6, s.arp)));
        var aend = this.env(ag.gain, t, 0.002, 0.05, 0.4, 0.8 * S, 0.03, k % 4 === 0 ? 1.25 : 0.8);
        this.osc(s.w50, this.deg(cyc[0], cyc[1]), t, aend, ag);
      }
      if (k % 32 === 0) {
        var ch = [[1, 3, 5], [6, 1, 3], [7, 2, 4], [1, 3, 5]][(k / 32) % 4], self = this;
        ch.forEach(function (dg, j) {
          var f = self.deg(dg, 0), g = self.gain(0, self.filt('lowpass', 1200, 0.707, self.pan((j - 1) * 0.5, s.pad)));
          var end = self.env(g.gain, t, 1.5, 1.0, 0.8, 8 * B, 1.5, 0.18 * 0.5);
          self.osc('sawtooth', f, t, end, g, 10); self.osc('sawtooth', f, t, end, g, -10);
        });
      }
    }
  };

  // R04 Jarre phased strings — dorian 98 (main-game map; Nightfall day)
  T.R04 = {
    id: 'R04', name: 'Phased strings', bpm: 98, mode: 'dorian', seed: 104, trim: 2.6,
    setup: function (t0) {
      var s = this.s, ctx = this.ctx, self = this;
      s.dry = this.gain(0.75, this.bus); s.send = this.reverb(2.6, 0.35, 41);
      s.str = this.gain(1);
      var ens = this.gain(1 / 3), lp = this.filt('lowpass', 3500, 0.707); ens.connect(lp);
      [[0.0015, 0.6], [0.002, 0.9], [0.0025, 6.0]].forEach(function (p) {
        var d = ctx.createDelay(0.05); d.delayTime.value = 0.007;
        var l = self.keep(ctx.createOscillator()); l.frequency.value = p[1]; l.connect(self.gain(p[0], d.delayTime)); l.start(t0 + self.rng());
        s.str.connect(d); d.connect(ens);
      });
      [[-0.7, 0], [0.7, 1 / 3]].forEach(function (pp) {             // two phaser layers, sweeps 120 deg apart
        var out = self.pan(pp[0], s.dry); out.connect(s.send);
        var dryG = self.gain(0.5, out), chainIn = self.gain(1), node = chainIn;
        lp.connect(dryG); lp.connect(chainIn);
        var lfo = self.keep(ctx.createOscillator()); lfo.frequency.value = 0.25; var lg = self.gain(700);
        lfo.connect(lg); lfo.start(t0 + pp[1] * 4);
        for (var i = 0; i < 4; i++) { var ap = self.filt('allpass', 900, 0.7); ap.frequency.value = 900; lg.connect(ap.frequency); node.connect(ap); node = ap; }
        node.connect(self.gain(0.5, out));
      });
      s.drums = this.gain(0.25, this.pan(0.1, s.dry));
      s.fx = this.gain(0.25); s.fx.connect(this.gain(0.4, s.dry)); s.fx.connect(this.pingpong(0.375, 0.3, 0, this.gain(0.5, s.dry)));
      s.fx.connect(this.fbDelay(0.375, 0.45, 0, this.gain(0.4, s.dry)));
    },
    step: function (k, t) {
      var s = this.s, B = this.B, self = this;
      if (k % 32 === 0) {
        [[1, 3, 5, 8], [4, 6, 8, 10], [7, 9, 11, 14], [1, 3, 5, 7]][(k / 32) % 4].forEach(function (dg) {
          var f = self.deg(dg, -1), g = self.gain(0, s.str), end = self.env(g.gain, t, 0.6, 0.3, 0.9, 8 * B, 1.5, 0.15);
          self.osc('sawtooth', f, t, end, g); self.osc('sawtooth', 2 * f, t, end, self.gain(0.7, g));
        });
      }
      if (k % 2 === 0) {
        var e = k / 2; if (e % 4 === 0) this.drum('kick', t, 1, s.drums);
        this.drum('hat', t, e % 2 ? 0.6 : 1, s.drums);
      }
      if (k % 4 === 0) {                                                  // triplet layer on top
        var b = k / 4;
        for (var j = 0; j < 3; j++) {
          var tk = b * 3 + j, tt = t + j * B / 3;
          if (tk % 6 === 4) this.drum('rim', tt, 1, s.drums);
          if (tk % 6 === 5) this.drum('kick', tt, 0.5, s.drums);
        }
      }
      if (k % 64 === 8) {                                                 // rising noise sweep
        var g = this.gain(0, this.filt('lowpass', 4000, 0.707, s.fx)), bp = this.filt('bandpass', 300, 12, g);
        bp.frequency.setValueAtTime(300, t); bp.frequency.exponentialRampToValueAtTime(300 * Math.exp(1.4 * 1.6), t + 1.6);
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(3, t + 0.8); g.gain.linearRampToValueAtTime(0, t + 1.6);
        this.noise(t, t + 1.7, bp);
      }
    }
  };

  // R05 Carpenter 5/4 pulse — phrygian 140, accents 2+3+3+2 (main-game tension)
  T.R05 = {
    id: 'R05', name: '5/4 pulse', bpm: 140, mode: 'phrygian', seed: 105, trim: 1.27,
    setup: function (t0) {
      var s = this.s, ctx = this.ctx, bar = 10 * this.B / 2;
      s.dry = this.gain(0.8, this.bus); s.send = this.reverb(1.6, 0.25, 51);
      s.ost = this.gain(1); s.ost.connect(s.dry); s.ost.connect(s.send);
      var f0 = this.deg(1, -2), dg = this.gain(0.35 * 0.6 * 0.625), lp = this.filt('lowpass', 650, 1.2, dg); dg.connect(s.dry); dg.connect(s.send);
      var o1 = this.keep(ctx.createOscillator()), o2 = this.keep(ctx.createOscillator());
      o1.type = o2.type = 'sawtooth'; o1.frequency.value = o2.frequency.value = f0; o1.detune.value = 5; o2.detune.value = -5;
      o1.connect(this.gain(0.5, lp)); o2.connect(this.gain(0.5, lp)); o1.start(t0); o2.start(t0 + 0.003);
      var lfo = this.keep(ctx.createOscillator()); lfo.setPeriodicWave(this.R.cosWave()); lfo.frequency.value = 1 / (2 * bar);
      lfo.connect(this.gain(-300, lp.frequency)); lfo.connect(this.gain(-0.35 * 0.6 * 0.375, dg.gain)); lfo.start(t0);
      s.w = this.R.pulse(0.5);
    },
    step: function (k, t) {
      var s = this.s, E = this.B / 2;
      if (k % 2 === 0) {
        var e = k / 2, b = Math.floor(e / 10), pos = e % 10, accs = [0, 2, 5, 8], acc = accs.indexOf(pos) >= 0;
        var pitches = Math.floor(b / 4) % 2 === 0 ? [[1, 0], [2, 0], [1, 1]] : [[1, 0], [5, -1], [2, 0]];
        var p = acc ? pitches[1 + (pos === 5 ? 1 : 0)] : pitches[0];
        var g = this.gain(0, this.filt('lowpass', 2500, 0.707, s.ost));
        g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime((acc ? db(6) : 1) * 0.3, t + 0.002); g.gain.setTargetAtTime(0, t + 0.002, 0.06);
        this.osc(s.w, this.deg(p[0], p[1]), t, t + 0.3, g);
        if (b % 4 === 0 && pos === 5) {                                   // stab every 4 bars
          var f = this.deg(1, 0), sg = this.gain(0, s.ost), lp = this.filt('lowpass', 3300, 1, sg);
          lp.frequency.setValueAtTime(3300, t); lp.frequency.setTargetAtTime(300, t, 0.12);
          var end = this.env(sg.gain, t, 0.005, 0.3, 0.3, 0.6, 0.3, 0.25);
          this.osc('sawtooth', f, t, end, lp, 6); this.osc('sawtooth', f * 1.5, t, end, lp, -6);
        }
      }
    }
  };

  // R06 SID chip, 3 voices — dorian 125 (minigames: Ambush, The List)
  T.R06 = {
    id: 'R06', name: 'SID chip', bpm: 125, mode: 'dorian', seed: 106, trim: 0.71,
    setup: function (t0) {
      var s = this.s, ctx = this.ctx;
      s.v1f = this.filt('lowpass', 300, 3, this.gain(0.45, this.bus)); s.v1 = this.shaper('tanh15', tanhCurve(1.5), s.v1f);
      var v2 = this.keep(ctx.createOscillator()); v2.setPeriodicWave(this.R.pulse(0.25)); v2.connect(this.gain(0.35 * 0.5, this.bus));
      v2.frequency.setValueAtTime(this.deg(1, 0), t0); v2.start(t0); s.v2 = v2;
      s.v3 = this.gain(0.45, this.bus); s.degs = this.walk(4000, 1, 9, 5); s.i = 0; s.next = 0;
    },
    step: function (k, t) {
      var s = this.s, S = this.S, ch = [1, 4, 7, 5], r = ch[Math.floor(k / 16) % 4];
      if (k % 32 === 0) { var F = s.v1f.frequency; F.setValueAtTime(300, t); F.exponentialRampToValueAtTime(3000, t + 32 * S - 0.001); }
      for (var ft = Math.ceil((t - this.t0) / 0.02) * 0.02 + this.t0; ft < t + S - 1e-6; ft += 0.02) {   // 50 Hz arpeggio frames
        var fi = Math.round((ft - this.t0) / 0.02); s.v2.frequency.setValueAtTime(this.deg(r, 0) * Math.pow(2, [0, 3, 7][fi % 3] / 12), ft);
      }
      if (k % 2 === 0) {
        var e = k / 2, g = this.gain(0, s.v3);
        if (e % 4 === 2 || e % 8 === 0) {
          var len = e % 4 === 2 ? 0.04 : 0.02; g.gain.setValueAtTime(0.6, t); g.gain.setValueAtTime(0, t + len); this.noise(t, t + len + 0.01, g, true);
        } else {
          var end = this.env(g.gain, t, 0.002, 0.12, 0.6, 2 * S - 0.08, 0.08, 1);
          this.osc('triangle', this.deg(e % 2 === 0 ? r : r + 4, -1), t, end, g);
        }
      }
      if (k >= s.next) {
        var steps = this.pick([2, 2, 4, 6]); s.next = k + steps;
        var d = steps * S, w = 0.5 + 0.4 * (4 * Math.abs(((t - this.t0) * 0.7) % 1 - 0.5) - 1) * 0.999;
        var vg = this.gain(0, s.v1), vend = this.env(vg.gain, t, 0.002, 0.12, 0.6, d - 0.08, 0.08, 1);
        this.osc(this.R.pulse(w), this.deg(s.degs[s.i++ % s.degs.length], 1), t, vend, vg);
      }
    }
  };

  // R08 Outer Wilds pluck — mixolydian 84 (main-game menu)
  T.R08 = {
    id: 'R08', name: 'Outer Wilds pluck', bpm: 84, mode: 'mixolydian', seed: 108, trim: 0.86,
    setup: function () {
      var s = this.s;
      s.pl = this.gain(0.9, this.pan(0.05)); var plRev = this.reverb(1.2, 0.25, 83); s.pl.connect(plRev);
      s.plIn = this.gain(1); s.plIn.connect(s.pl);
      s.plIn.connect(this.filt('bandpass', 600, 4, this.gain(0.8, s.pl))); s.plIn.connect(this.filt('bandpass', 2500, 3, this.gain(0.6, s.pl)));
      s.pad = this.gain(1.15 * 0.45, this.bus); var padRev = this.reverb(5.0, 0.75, 81); s.padIn = this.gain(1); s.padIn.connect(s.pad); s.padIn.connect(padRev);
      s.beeps = this.gain(0.06); s.beeps.connect(this.bus); s.beeps.connect(this.pingpong(0.75 * this.B, 0.5, 0, this.bus));
      s.ch = [[1, 3, 5], [7, 2, 4], [4, 6, 8]];
    },
    step: function (k, t) {
      var s = this.s, B = this.B, self = this;
      if (k % 2 === 0) {
        var e = k / 2, c = s.ch[Math.floor(e / 16) % 3], roll = [0, 1, 2, 0, 1, 2, 0, 2], j = roll[e % 8], oc = j ? 0 : -1;
        if (e % 8 === 3 || e % 8 === 6) { oc = 0; j = j === 0 ? 2 : j; }
        var st = Math.max(t + this.uni(-0.012, 0.012), this.ctx.currentTime);
        this.buf(this.R.pluck(this.deg(c[j], oc), 0.993, 1.6, e % 3, 800, 6000), st, this.gain(this.uni(0.7, 1.0) * 0.5, s.plIn));
      }
      if (k % 32 === 0) {
        var ci = k / 32;
        s.ch[ci % 3].forEach(function (dg) {
          var f = self.deg(dg, -1), g = self.gain(0, self.filt('lowpass', 900, 0.707, s.padIn));
          var end = self.env(g.gain, t, 4.0, 0.5, 0.9, 8 * B, 3.0, 0.12);
          self.osc('triangle', f, t, end, g, 4); self.osc('triangle', f, t, end, g, -4); self.osc('sawtooth', f, t, end, self.gain(db(-12), g));
        });
      }
      if (k % 32 === 28) {                                                // reverse swell into the next chord
        var nf = this.deg(s.ch[(Math.floor(k / 32) + 1) % 3][0], 0), sg = this.gain(0, s.padIn);
        sg.gain.setValueAtTime(0.0005, t); sg.gain.exponentialRampToValueAtTime(0.25, t + B); sg.gain.linearRampToValueAtTime(0, t + B + 0.01);
        this.osc('triangle', nf, t, t + B + 0.02, sg); this.osc('sine', 2 * nf, t, t + B + 0.02, this.gain(0.5, sg));
      }
      if (k % 128 === 48) {                                               // beep motif every 8 bars
        var m = [5, 8, 6, 9], bar = 4 * B;
        for (var q = 0; q < 8; q++) {
          var bt = t + (q < 4 ? q * B * 0.75 : bar + q * B * 0.5), bg = this.gain(0, s.beeps);
          bg.gain.setValueAtTime(0, bt); bg.gain.linearRampToValueAtTime(1, bt + 0.02); bg.gain.linearRampToValueAtTime(0, bt + 0.04);
          this.osc('sine', this.deg(m[q % 4], 2), bt, bt + 0.05, bg);
        }
      }
    }
  };

  // R11 distorted throb (CP2077/DXHR) — phrygian 95 (Mil-Mil arms race)
  T.R11 = {
    id: 'R11', name: 'Distorted throb', bpm: 95, mode: 'phrygian', seed: 111, trim: 0.73,
    setup: function (t0) {
      var s = this.s, ctx = this.ctx, E = this.B / 2;
      s.throb = this.gain(0.65, this.gain(0.8, this.bus));
      var lfo = this.keep(ctx.createOscillator()); lfo.setPeriodicWave(this.R.cosWave()); lfo.frequency.value = 1 / E;
      lfo.connect(this.gain(-0.35, s.throb.gain)); lfo.start(t0);
      var lp6 = this.filt('lowpass', 6000, 0.707, s.throb);
      s.bass = this.shaper('fold', fold(0.6), lp6, '4x');
      s.pad = this.gain(1); var lp = this.filt('lowpass', 1800, 0.707), pk = this.filt('peaking', 2000, 0.8, null, 4);
      s.pad.connect(lp); lp.connect(pk);
      var padOut = this.gain(1); pk.connect(padOut);
      var fb = this.gain(db(-10) * 2, padOut), self = this;
      [[730, 6, 1], [1090, 7, 0.5], [2440, 9, 0.25]].forEach(function (p) { pk.connect(self.filt('bandpass', p[0], p[1], self.gain(p[2], fb))); });
      var ch = this.chorus(0.01, 0.002, 0.3, this.bus); padOut.connect(ch); padOut.connect(this.reverb(3.5, 0.45, 111));
      s.drums = this.gain(0.7, this.bus);
      s.clip = this.shaper('clip05', function (x) { return clamp(x, -0.5, 0.5) * 1.2; }, s.drums);
    },
    step: function (k, t) {
      var s = this.s, B = this.B, E = B / 2, self = this;
      if (k % 8 === 0) {
        var f = this.deg([1, 1, 2, 1, 6, 6, 7, 2][(k / 8) % 8], -2), d = 2 * B;
        var lp2 = this.filt('lowpass', 2100, 1.2, s.bass), lp1 = this.filt('lowpass', 2100, 0.54, lp2);
        [lp1.frequency, lp2.frequency].forEach(function (F) { F.setValueAtTime(2100, t); F.setTargetAtTime(600, t, 0.2); });
        var g = this.gain(0, lp1); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.5, t + 0.004);
        g.gain.setValueAtTime(0.5, t + d - 0.01); g.gain.linearRampToValueAtTime(0, t + d);
        this.osc('sawtooth', f, t, t + d + 0.01, g); this.osc(this.R.pulse(0.5), f, t, t + d + 0.01, g, -5);
      }
      if (k % 32 === 0) {
        [[1, 3, 5], [2, 4, 6], [6, 1, 3], [7, 2, 4]][(k / 32) % 4].forEach(function (dg) {
          var f = self.deg(dg, 0), w = self.uni(0.2, 0.8), g = self.gain(0, s.pad), end = self.env(g.gain, t, 1.0, 0.5, 0.85, 8 * B, 2.0, 0.12);
          self.osc(self.R.pulse(w), f, t, end, g, 6); self.osc(self.R.pulse(1 - w), f, t, end, g, -6);
        });
      }
      if (k % 4 === 0) {
        var b = k / 4;
        if (b % 2 === 0) this.drum('kick', t, 0.9, s.drums);
        else {
          var sg = this.gain(0, s.clip), lp = this.filt('lowpass', 8000, 0.707, this.gain(0.8, sg)); this.noise(t, t + 0.3, lp);
          this.osc('sine', 180, t, t + 0.3, sg); sg.gain.setValueAtTime(1, t); sg.gain.setTargetAtTime(0, t, 0.08);
        }
        if (b % 4 === 3) this.drum('kick', t + E, 0.6, s.drums);
      }
    }
  };

  // R12 sidechain drive (darksynth) — aeolian 118 (Mil-Mil strikes / war)
  T.R12 = {
    id: 'R12', name: 'Sidechain drive', bpm: 118, mode: 'aeolian', seed: 112, trim: 0.72,
    setup: function () {
      var s = this.s;
      s.duck = this.gain(1, this.bus);
      s.bass = this.shaper('tanh15', tanhCurve(1.5), s.duck);
      s.pad = this.gain(1); s.pad.connect(this.chorus(0.012, 0.003, 0.4, s.duck));
      s.drums = this.gain(0.8, this.bus);
      s.snare = this.gain(0.6, this.bus); s.gate = this.gain(0, this.gain(0.8, s.snare)); s.snRev = this.reverb(2.0, 1.0, 7, s.gate);
      s.lead = this.gain(0.2); s.leadSh = this.shaper('tanh3', tanhCurve(3), this.filt('lowpass', 5000, 0.707, s.lead)); s.lead.connect(this.bus);
      s.arp = this.gain(0.15); s.arpSh = this.shaper('tanh3', tanhCurve(3), this.filt('lowpass', 5000, 0.707, s.arp)); s.arp.connect(this.bus);
      s.arp.connect(this.pingpong(3 * this.S, 0.35, 0, this.gain(0.5, this.bus)));
      s.degs = this.walk(4000, 3, 10, 5); s.i = 0; s.next = 32;
    },
    step: function (k, t) {
      var s = this.s, B = this.B, S = this.S, roots = [1, 6, 3, 7], r = roots[Math.floor(k / 32) % 4], self = this;
      if (k % 4 === 0) {                                                  // kick + sidechain duck -8 dB, 120 ms release
        var b = k / 4; this.drum('kick', t, 1, s.drums);
        var D = s.duck.gain; D.setValueAtTime(1, t); D.linearRampToValueAtTime(db(-8), t + 0.003); D.setTargetAtTime(1, t + 0.003, 0.12);
        if (b % 2 === 1) {
          var sn = this.drum('snare', t, 1, s.snare); sn.connect(s.snRev);
          s.gate.gain.setTargetAtTime(1, t, 0.003); s.gate.gain.setTargetAtTime(0, t + 0.25, 0.01);
        }
      }
      var f = this.deg(r, -2), g = this.gain(0, s.bass), lp = this.filt('lowpass', 2300, 1, g);
      lp.frequency.setValueAtTime(2300, t); lp.frequency.setTargetAtTime(800, t, 0.04);
      var end = this.env(g.gain, t, 0.002, 0.05, 0.7, 0.9 * S, 0.02, 0.5); this.osc('sawtooth', f, t, end, lp);
      if (k % 32 === 0) {
        [r, r + 2, r + 4].forEach(function (dg) {
          var pf = self.deg(dg, 0), pg = self.gain(0, self.filt('lowpass', 2500, 0.707, s.pad)), pend = self.env(pg.gain, t, 0.3, 0.5, 0.8, 8 * B, 1.0, 0.25 * 0.5);
          self.osc('sawtooth', pf, t, pend, pg, 8); self.osc('sawtooth', pf, t, pend, pg, -8);
        });
      }
      var block = Math.floor(k / 128);                                    // 8-bar blocks: lead melody, then arpeggio
      if (block % 2 === 0) {
        if (k >= s.next && k % 128 >= 32) {
          var beats = this.pick([1, 1.5, 2, 3]), d = beats * B; s.next = k + beats * 4;
          var lf = this.deg(s.degs[s.i++ % s.degs.length], 1), lg = this.gain(0, s.leadSh), lend = this.env(lg.gain, t, 0.01, 0.2, 0.8, d, 0.1, 0.5);
          this.osc('sawtooth', lf, t, lend, lg, 15); this.osc('sawtooth', lf, t, lend, lg, -15);
        }
      } else {
        var dg = [r, r + 2, r + 4, r + 7][k % 4], af = this.deg(dg, 1), ag = this.gain(0, s.arpSh), aend = this.env(ag.gain, t, 0.002, 0.06, 0.5, 0.8 * S, 0.02, 0.5);
        this.osc('sawtooth', af, t, aend, ag, 15); this.osc('sawtooth', af, t, aend, ag, -15);
        s.next = k + 1;
      }
    }
  };

  // R14 supersaw (hyperpop) — lydian 160 (Mil-Mil final battle roll)
  T.R14 = {
    id: 'R14', name: 'Supersaw', bpm: 160, mode: 'lydian', seed: 114, trim: 0.5,
    setup: function () {
      var s = this.s, self = this;
      s.master = this.shaper('clip09', function (x) { return clamp(Math.tanh(x * db(6) * 1.1) * 0.95, -0.9, 0.9); }, this.bus);
      s.ss = this.filt('highpass', 150, 0.707, s.master);
      s.lead = this.gain(1); var lo = this.gain(0.6 * 0.35, s.master);
      [[1095, 5, 1], [1635, 6, 0.6], [3660, 8, 0.3]].forEach(function (p) { s.lead.connect(self.filt('bandpass', p[0], p[1], self.gain(p[2] * 3, lo))); });
      s.b808 = this.shaper('t808', tanhCurve(6, 0.2), this.filt('highpass', 25, 0.707, this.gain(0.35, s.master)));
      s.perc = this.gain(0.5, this.pan(0.2, s.master));
      s.degs = this.walk(4000, 5, 14, 8); s.i = 0; s.next = 0;
    },
    step: function (k, t) {
      var s = this.s, B = this.B, S = this.S, self = this;
      if (k % 16 === 0) {
        [[1, 3, 5, 7], [2, 4, 6, 8], [6, 8, 10, 12], [5, 7, 9, 11]][(k / 16) % 4].forEach(function (dg) {
          var f = self.deg(dg, 0), pans = [-1, 1, -0.6, 0.6, -0.25, 0.25, 0];
          for (var v = 0; v < 7; v++) {
            var g = self.gain(0, self.pan(pans[v], s.ss)), end = self.env(g.gain, t, 0.005, 0.2, 0.85, 16 * S, 0.05, 0.08);
            var o = self.osc('sawtooth', f, t, end, g, -50 + v * 100 / 6);
          }
        });
      }
      if (k >= s.next) {
        var steps = this.pick([1, 2, 2, 3, 4]); s.next = k + steps;
        var lg = this.gain(0, s.lead), lend = this.env(lg.gain, t, 0.003, 0.05, 0.8, steps * S, 0.02, 1);
        this.osc(this.R.pulse(0.5), this.deg(s.degs[s.i++ % s.degs.length], 2), t, lend, lg);
      }
      if (k % 2 === 0) {
        var e = k / 2;
        if ([0, 3, 6].indexOf(e % 8) >= 0 || e % 16 === 11) this.drum('k808', t, 1, s.b808);
      }
      var pg = this.gain(0, s.perc), car = this.osc('sine', 3100, t, t + 0.08, pg), mod = this.osc('sine', 4370, t, t + 0.08, this.gain(4 * 4370, car.frequency));
      pg.gain.setValueAtTime(k % 2 ? 0.25 : 0.12, t); pg.gain.setTargetAtTime(0, t, 0.015);
      if (k % 8 === 4) { var ng = this.gain(0, s.perc); this.noise(t, t + 0.15, this.filt('bandpass', 900, 3, ng)); ng.gain.setValueAtTime(0.4, t); ng.gain.setTargetAtTime(0, t, 0.03); }
    }
  };

  // ------------------------------------------------------------------ Engine
  function Engine(ctx, opts) {
    opts = opts || {};
    this.ctx = ctx; this.res = new Res(ctx);
    this.master = ctx.createGain(); this.master.gain.value = opts.volume === undefined ? 0.3 : opts.volume;
    this.mute = ctx.createGain(); this.mute.gain.value = 1;
    this.comp = ctx.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 3; this.comp.attack.value = 0.01; this.comp.release.value = 0.25;
    this.bus = ctx.createGain(); this.bus.gain.value = 0.5;
    this.bus.connect(this.comp); this.comp.connect(this.master); this.master.connect(this.mute);
    this.analyser = ctx.createAnalyser(); this.analyser.fftSize = 1024;
    this.mute.connect(this.analyser); this.mute.connect(opts.dest || ctx.destination);
    this.cur = null; this.key = null;
  }
  Engine.prototype.play = function (id, opts, fade) {
    opts = opts || {};
    var key = id + JSON.stringify(opts); if (key === this.key) return;
    this.key = key; var t = this.ctx.currentTime + 0.06;
    if (this.cur) this.cur.fadeOut(t, fade);
    if (!id) { this.cur = null; return; }
    this.cur = new Track(this, T[id], opts); this.cur.start(t, fade);
  };
  Engine.prototype.pump = function (ahead) {
    if (this.cur) this.cur.pump(this.ctx.currentTime + (ahead || 0.25));
  };
  Engine.prototype.setVolume = function (v) { this.master.gain.setTargetAtTime(v, this.ctx.currentTime, 0.05); };
  Engine.prototype.setMuted = function (m) { this.mute.gain.setTargetAtTime(m ? 0 : 1, this.ctx.currentTime, 0.05); };

  // offline render of one track (testing / level matching)
  function renderOffline(id, secs, opts) {
    var sr = 44100, ctx = new OfflineAudioContext(2, Math.floor(sr * secs), sr);
    var e = new Engine(ctx, {volume: 1}); e.cur = new Track(e, T[id], opts || {}); e.cur.start(0, 0.01); e.cur.pump(secs);
    return ctx.startRendering();
  }

  G.SSMusic = {Engine: Engine, TRACKS: T, renderOffline: renderOffline};
})(typeof window !== 'undefined' ? window : this);
