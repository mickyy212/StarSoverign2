/* Star Sovereign II: title menu "Edge of the Void" (CQ-40 = 4, CQ-41 Approve). Claude: music-system worker, musicsys-2026-12-13-1320.
   In the game since 12-13. Source of truth: synth-study soundtrack/music-system/game/menu-void.js.
   While the home screen shows: animated pixel void scene replaces the page background, intro box hidden, menu sound = void throb
   (follows the void). Audio, mute and volume come from ssm-ctl.js (SSM). */
(function () {
  var reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var OW = 160, OH = 90, PX = 6;
  var hash = function (x, y) { var h = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return h - Math.floor(h); };
  var noise = function (x, y) { var xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, sm = function (q) { return q * q * (3 - 2 * q); };
    var a = hash(xi, yi), b = hash(xi + 1, yi), c = hash(xi, yi + 1), d = hash(xi + 1, yi + 1);
    return a + (b - a) * sm(xf) + (c - a) * sm(yf) + (a - b - c + d) * sm(xf) * sm(yf); };
  var fbm = function (x, y) { return noise(x, y) * .6 + noise(x * 2.1, y * 2.1) * .3 + noise(x * 4.3, y * 4.3) * .1; };
  var hex = function (h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; };
  var OCEAN = ['#0b2a4a', '#11708a', '#7fd4e8'].map(hex), LAND = ['#1d4a2a', '#1d7a45', '#7fe0a0'].map(hex),
    ICE = ['#8d89a8', '#cfc8b4', '#fffdf6'].map(hex), ROT = ['#140a1e', '#3a1a52', '#7a3aa8', '#c58bff'].map(hex);
  var stars = []; for (var i = 0; i < 400; i++) stars.push({x: hash(i, 1), y: hash(i, 2), p: hash(i, 3) * 6.28, b: hash(i, 4)});
  var cv = null, cx = null, img = null, t0 = performance.now(), raf = 0, onHome = false;

  function px(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= OW || y >= OH) return; var k = (y * OW + x) * 4, d = img.data; d[k] = c[0]; d[k + 1] = c[1]; d[k + 2] = c[2]; d[k + 3] = 255; }
  function edge(t) { var k = (t % 40) / 40; return OW + 12 - (k < .7 ? k / .7 : 1 - (k - .7) / .3) * OW * .44; }
  function draw(t) {
    var e = edge(t), x, y;
    var vd = function (x, y) { return x - (e + (fbm(y * .1, t * .15) - .5) * 30); };
    for (y = 0; y < OH; y++) { var q = y / OH; for (x = 0; x < OW; x++) px(x, y, [5 + q * 4 | 0, 8 + q * 6 | 0, 22 + q * 14 | 0]); }
    var ns = Math.min(stars.length, OW * OH / 60 | 0);
    stars.slice(0, ns).forEach(function (s0) { var s = {x: s0.x * OW | 0, y: s0.y * OH | 0, p: s0.p, b: s0.b}; if (vd(s.x, s.y) > -2) return; var tw = .5 + .5 * Math.sin(t * 1.3 + s.p), v = s.b > .85 ? (tw > .5 ? 255 : 170) : (120 + tw * 90) | 0; px(s.x, s.y, [v, v, Math.min(255, v + 20)]); });
    var ck = (t % 17) / 17; if (ck < .35) { var u = ck / .35, mx = -10 + u * (OW + 30), my = 4 + u * OH * .3;
      for (i = 0; i < 12; i++) { var f = 1 - i / 12; px(mx - i, my - i * .4, [200 * f + 40 | 0, 220 * f + 30 | 0, 255 * f | 0]); } px(mx, my, [255, 253, 246]); }
    var land = OW > OH, r = Math.round(Math.min(OW, OH) * (land ? .2 : .2)), pcx = Math.round(OW * (land ? .17 : .2)), pcy = Math.round(OH * (land ? .4 : .1));
    for (y = -r; y <= r; y++) for (x = -r; x <= r; x++) { var d = x * x + y * y; if (d > r * r) continue;
      var nx = x / r, ny = y / r, nz = Math.sqrt(r * r - d) / r, lon = Math.atan2(nx, nz) + t * .1, lat = Math.asin(ny);
      var light = -.55 * nx - .45 * ny + .7 * nz, bay = ((x + y * 2) & 3) / 4 * .18, lvl = light + bay > .62 ? 2 : light + bay > .18 ? 1 : 0;
      var h = fbm(lon * 1.6 + 20, lat * 2.2 + 5), set = Math.abs(lat) > 1.15 ? ICE : h > .52 ? LAND : OCEAN;
      px(pcx + x, pcy + y, lvl === 0 && light < -.1 ? [5, 8, 22] : set[lvl]); }
    for (y = 0; y < OH; y++) for (x = 0; x < OW; x++) { var dd = vd(x, y); if (dd < -6) continue;
      var v2 = dd + fbm(x * .12 + t * .2, y * .12) * 8, bb = ((x ^ y) & 1) * 1.5;
      var c = v2 + bb < 0 ? null : v2 < 4 ? ROT[3] : v2 < 9 ? ROT[2] : v2 < 18 ? ROT[1] : ROT[0];
      if (c && !(v2 < 4 && ((x + y + (t * 6 | 0)) & 3))) px(x, y, c); }
    for (i = 0; i < 8; i++) px(e - 4 - ((t * 3 + i * 17) % 26), (hash(i, 7) * OH + Math.sin(t + i) * 3) % OH, ROT[3]);
    cx.putImageData(img, 0, 0);
    return Math.max(0, Math.min(1, (OW + 12 - e) / (OW * .44)));
  }
  function loop() {
    if (!onHome) { raf = 0; return; }
    var t = reduce ? 12 : (performance.now() - t0) / 1000, k = draw(t);
    var M = window.SSM ? SSM.M : {}; if (D && !M.muted && M.ctx) { var n = M.ctx.currentTime; D.out.gain.setTargetAtTime(.14 + k * .22, n, .3); D.lp.frequency.setTargetAtTime(120 + k * k * 1400, n, .3); D.lfo.frequency.setTargetAtTime(1 + k * 3, n, .5); }
    raf = reduce ? 0 : requestAnimationFrame(loop);
  }
  window.__ssMenuAt = function (s) { t0 = performance.now() - s * 1000; if (cv) draw(s); };


  // ---- void throb (menu sound), on SSM's audio graph
  var D = null;
  function makeDrone(ctx, dest) {
    var out = ctx.createGain(); out.gain.value = 0; var lp = ctx.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 200; lp.Q.value = 6;
    var sh = ctx.createWaveShaper(), cu = new Float32Array(256); for (var j = 0; j < 256; j++) cu[j] = Math.tanh((j / 128 - 1) * 3); sh.curve = cu;
    var am = ctx.createGain(); am.gain.value = .6; var lfo = ctx.createOscillator(); lfo.frequency.value = 1.6; var lg = ctx.createGain(); lg.gain.value = .4; lfo.connect(lg); lg.connect(am.gain); lfo.start();
    [55, 55.6, 82.4, 27.5].forEach(function (f, j) { var o = ctx.createOscillator(); o.type = j === 3 ? 'sine' : 'sawtooth'; o.frequency.value = f;
      var gg = ctx.createGain(); gg.gain.value = j === 3 ? .5 : .22; o.connect(gg); gg.connect(sh); o.start(); });
    sh.connect(lp); lp.connect(am); am.connect(out); out.connect(dest); return {out: out, lp: lp, lfo: lfo};
  }
  function droneUp() { var M = window.SSM && SSM.M; if (!M || !M.ctx) return; if (!D) D = makeDrone(M.ctx, M.eng.bus); D.out.gain.setTargetAtTime(.2, M.ctx.currentTime, .4); }
  function droneDown() { if (D) D.out.gain.setTargetAtTime(0, D.out.context.currentTime, .4); }
  if (window.SSM) SSM.onChange(function () { if (onHome) droneUp(); });

  var st = document.createElement('style');
  st.textContent = '#ssvoid{position:fixed;inset:0;width:100vw;height:100vh;z-index:-1;pointer-events:none;image-rendering:pixelated;display:none}' +
    '.home .introbox{display:none}body.ssvoidon #ssvoid{display:block}body.ssvoidon .sky{visibility:hidden}body.ssvoidon .home p,body.ssvoidon .home .logo{text-shadow:0 2px 0 #050816,0 0 6px #050816,0 0 2px #050816}';
  document.head.appendChild(st);

  // ---- watch the app for the home screen
  function scan() {
    var home = document.querySelector('#app .home');
    if (home) {
      if (!onHome) { onHome = true; document.body.classList.add('ssvoidon'); fit(); droneUp(); if (window.SSM) { SSM.set(null); SSM.home(true); } }
      if (!raf && cv) raf = requestAnimationFrame(loop);
    } else if (onHome) { onHome = false; document.body.classList.remove('ssvoidon'); droneDown(); if (window.SSM) SSM.home(false); }
  }
  function fit() {
    var w = Math.ceil(innerWidth / PX), h = Math.ceil(innerHeight / PX);
    if (w === OW && h === OH && img) return; OW = cv.width = w; OH = cv.height = h; img = cx.createImageData(OW, OH);
    if (onHome) draw(reduce ? 12 : (performance.now() - t0) / 1000);
  }
  function go() { var app = document.getElementById('app'); if (!app) return;
    cv = document.createElement('canvas'); cv.id = 'ssvoid'; cv.setAttribute('aria-hidden', 'true'); cx = cv.getContext('2d'); document.body.appendChild(cv);
    addEventListener('resize', fit); fit(); new MutationObserver(scan).observe(app, {childList: true, subtree: true}); scan(); }
  window.__ssMenuOn = function () { return onHome; };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', go); else go();
})();
