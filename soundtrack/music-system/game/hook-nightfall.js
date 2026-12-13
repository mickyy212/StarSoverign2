/* Star Sovereign II: music placements for nightfall.html. Claude: music-system worker, musicsys-2026-12-13-1320 (CQ-39 plan).
   Day (planning, lobby, orders) R04 · Night (the Reflection, Dawn report of what happened at Nightfall) R03.
   "Each era changes the key": Nightfall has no eras in its code yet (DOCKET 4.4), so the key steps with the week number instead. */
(function () {
  if (!window.SSM) return;
  var KEYS = [0, 3, 5, -2];
  function V() { try { return (0, eval)('V'); } catch (e) { return null; } }
  function tick() {
    var v = V(), night = !!(v && v.phase === 'reflect') || !!document.getElementById('dawnc');
    var wk = v && (v.week || (v.last && v.last.result && v.last.result.week)) || 1;
    SSM.set(night ? 'R03' : 'R04', {transpose: KEYS[(wk - 1) % 4]});
  }
  setInterval(tick, 1000); tick();
})();
