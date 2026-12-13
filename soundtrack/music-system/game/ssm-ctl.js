/* Star Sovereign II: in-game music controller. Claude: music-system worker, musicsys-2026-12-13-1320.
   In the game since 12-13 (user 13:15 "incorporate the soundtrack into main game and DLC in recommended assignment order"; CQ-39 plan).
   Source of truth: synth-study soundtrack/music-system/game/ (build.py splices it into main's pages).
   - Needs SSMusic (engine.js) loaded first. Each page's hook calls SSM.set(trackId|null, opts).
   - Starts by itself: tries at load (browsers that allow autoplay play at once), otherwise on the first tap, click or key anywhere.
   - Music chip (user 13:17 "keep the music menu"): mute + volume, open on the title menu, a small ♪ button elsewhere that opens it.
   - Volume 30% default, on (CQ-30). Settings shared by all pages (localStorage ss-music). */
(function () {
  if (!window.SSMusic) return;
  var M = {ctx: null, eng: null, muted: false, vol: 30, id: null, opts: {}, wide: false, pump: 0, listeners: []};
  try { var sv = JSON.parse(localStorage.getItem('ss-music') || localStorage.getItem('ss-menu-music') || '{}');
    if (sv.vol !== undefined) M.vol = sv.vol; if (sv.muted) M.muted = true; } catch (e) {}
  function save() { try { localStorage.setItem('ss-music', JSON.stringify({vol: M.vol, muted: M.muted})); } catch (e) {} }
  function volOf() { return Math.pow(M.vol / 100, 1.5) * 1.2; }
  function running() { return M.ctx && M.ctx.state === 'running'; }

  function make() {
    if (M.ctx) return true;
    try { M.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return false; }
    M.eng = new SSMusic.Engine(M.ctx, {volume: volOf()}); M.eng.setMuted(M.muted);
    M.pump = setInterval(function () { if (running()) M.eng.pump(document.hidden ? 1.5 : 0.3); }, 25);
    M.ctx.onstatechange = function () { if (running()) { M.eng.key = null; M.eng.play(M.id, M.opts); fire(); } paint(); };
    return true;
  }
  function kick() {
    if (!make()) return;
    if (M.ctx.state !== 'running') M.ctx.resume().then(function () { paint(); }).catch(function () {});
    else { M.eng.play(M.id, M.opts); paint(); }
  }
  ['pointerdown', 'pointerup', 'touchend', 'click', 'keydown'].forEach(function (ev) {
    addEventListener(ev, function () { if (!running()) kick(); }, true);
  });
  function fire() { M.listeners.forEach(function (f) { try { f(M); } catch (e) {} }); }

  // ---- chip
  var chip = document.createElement('div'); chip.id = 'ssmm';
  chip.innerHTML = '<button id="ssmmT" type="button" aria-label="Music settings" aria-expanded="false">♪</button>' +
    '<span id="ssmmP"><button id="ssmmB" type="button"></button><input id="ssmmV" type="range" min="0" max="100" aria-label="Music volume"></span>';
  var st = document.createElement('style');
  st.textContent = '#ssmm{position:fixed;left:10px;bottom:10px;z-index:9000;display:flex;gap:8px;align-items:center;background:#0b1024ee;border:2px solid #2a3157;border-radius:6px;padding:4px;font:14px SovereignPixel,SP,monospace;color:#e6eaf5}' +
    '#ssmm button{font:inherit;color:inherit;background:#121a38;border:2px solid #2a3157;border-radius:4px;min-height:40px;min-width:40px;padding:4px 10px;cursor:pointer}' +
    '#ssmmP{display:none;gap:8px;align-items:center;padding-right:6px}#ssmm.wide #ssmmP{display:flex}#ssmm.wide #ssmmT{display:none}' +
    '#ssmm input{width:110px;accent-color:#e8c468}#ssmm.off #ssmmT{color:#6d7090;text-decoration:line-through}';
  function paint() {
    var b = document.getElementById('ssmmB'); if (!b) return;
    b.textContent = M.muted ? '♪ Music off' : running() ? '♪ Music on' : '♪ Music on (starts on tap)';
    document.getElementById('ssmmV').value = M.vol;
    chip.classList.toggle('off', M.muted);
  }
  function wire() {
    document.head.appendChild(st); document.body.appendChild(chip);
    document.getElementById('ssmmT').addEventListener('click', function (ev) { ev.stopPropagation(); kick(); SSM.wide(true, true); });
    document.getElementById('ssmmB').addEventListener('click', function (ev) {
      ev.stopPropagation(); if (!running() && !M.muted) { kick(); return; }
      M.muted = !M.muted; if (M.eng) M.eng.setMuted(M.muted); save(); paint(); fire(); });
    document.getElementById('ssmmV').addEventListener('input', function (ev) { M.vol = +ev.target.value; if (M.eng) M.eng.setVolume(volOf()); save(); paint(); });
    paint();
  }
  var closeT = 0;
  window.SSM = {
    M: M,
    set: function (id, opts) { M.id = id || null; M.opts = opts || {}; if (running()) M.eng.play(M.id, M.opts); },
    wide: function (on, temp) { M.wide = on; chip.classList.toggle('wide', on); var t = document.getElementById('ssmmT'); if (t) t.setAttribute('aria-expanded', on);
      clearTimeout(closeT); if (temp) closeT = setTimeout(function () { if (!M.home) SSM.wide(false); }, 6000); },
    home: function (on) { M.home = on; SSM.wide(on); },
    onChange: function (f) { M.listeners.push(f); },
    running: running
  };
  if (document.readyState === 'loading') addEventListener('DOMContentLoaded', wire); else wire();
  kick(); // autoplay where the browser allows it
})();
