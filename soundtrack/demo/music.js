/* Star Sovereign II — adaptive music demo. [EXPERIMENT 12-11, Claude: Goofy]
   Experiment only: this file is NOT in the game on main. It reads state through
   window.SSMUSIC() and never writes to it.

   Vertical layering: five stems of ONE bed run in sync, always playing, and the
   game state only moves their gains. No track switch is ever heard. */
(function () {
  var STEMS = ['drone', 'pad', 'arp', 'pulse', 'lead'];
  var STATES = {
    menu:     {label: 'Menu / map',  g: {drone: .95, pad: .65, arp: 0,   pulse: 0,  lead: 0}},
    run:      {label: 'In a run',    g: {drone: .80, pad: .80, arp: .55, pulse: 0,  lead: .35}},
    tension:  {label: 'Tension',     g: {drone: .70, pad: .80, arp: .70, pulse: .35,lead: .55}},
    war:      {label: 'War',         g: {drone: .55, pad: .70, arp: .65, pulse: .95,lead: .85}},
    ending:   {label: 'Ending',      g: {drone: .70, pad: .90, arp: .20, pulse: 0,  lead: .95}},
    off:      {label: 'Off',         g: {drone: 0,   pad: 0,   arp: 0,   pulse: 0,  lead: 0}}
  };
  var ENDINGS = /final|lastdays|dlcfinal|ending|epilog/i;
  var TENSE   = /hawks|keepers|kessar|strike|arms|disaster|detente|summit|amb/i;

  var el = {}, started = false, master = 0.55, muted = false;
  var cur = 'menu', manual = null, now = {};

  function build() {
    STEMS.forEach(function (s) {
      var a = new Audio('audio/star-sovereign-stem-' + s + '.mp3');
      a.loop = true; a.preload = 'auto'; a.volume = 0; el[s] = a; now[s] = 0;
    });
  }

  function start() {
    if (started) return;
    started = true;
    STEMS.forEach(function (s) { el[s].currentTime = 0; });
    Promise.all(STEMS.map(function (s) {
      return el[s].play().catch(function () { return null; });
    })).then(function () { paint(); });
  }

  function detect() {
    if (manual) return manual;
    var st = null;
    try { st = window.SSMUSIC && window.SSMUSIC(); } catch (e) {}
    if (!st) return 'menu';
    if (st.screen && ENDINGS.test(st.screen)) return 'ending';
    if (st.war) return 'war';
    if (st.screen && TENSE.test(st.screen)) return 'tension';
    if (st.wt && st.wt > 0) return 'tension';
    if (st.screen) return 'run';
    return 'menu';
  }

  /* gains move over ~1.5 s, so a state change is a swell and not a cut */
  function tick() {
    var want = detect();
    if (want !== cur) { cur = want; paint(); }
    var target = STATES[cur].g, step = 0.045;
    STEMS.forEach(function (s) {
      var t = (muted ? 0 : target[s] * master);
      if (Math.abs(now[s] - t) > 0.004) {
        now[s] += Math.sign(t - now[s]) * Math.min(step, Math.abs(t - now[s]));
        if (el[s]) el[s].volume = Math.max(0, Math.min(1, now[s]));
      }
    });
  }

  // ---------------------------------------------------------------- panel
  var panel, badge;
  function ui() {
    var css = document.createElement('style');
    css.textContent = [
      '#ssm{position:fixed;right:10px;bottom:10px;z-index:2147483647;font:12px SovereignPixel,monospace;color:#e8c468}',
      '#ssm .tab{background:#0b1024;border:2px solid #e8c468;padding:6px 10px;cursor:pointer;display:flex;gap:8px;align-items:center}',
      '#ssm .bx{display:none;background:#0b1024;border:2px solid #e8c468;border-top:0;padding:10px;width:208px}',
      '#ssm.open .bx{display:block}',
      '#ssm .row{display:flex;gap:6px;align-items:center;margin-bottom:8px}',
      '#ssm button{font:inherit;color:#e9e6f2;background:none;border:1px solid #2a3157;padding:3px 6px;cursor:pointer}',
      '#ssm button.on{border-color:#7fd4e8;color:#7fd4e8}',
      '#ssm input[type=range]{width:100%;accent-color:#e8c468}',
      '#ssm .lbl{color:#8d89a8}',
      '#ssm .bars{display:flex;gap:3px;align-items:flex-end;height:22px;margin-bottom:6px}',
      '#ssm .bar{width:100%;background:#2a3157;position:relative}',
      '#ssm .bar i{position:absolute;bottom:0;left:0;right:0;background:#e8c468;display:block}',
      '#ssm .exp{color:#d9544f;font-size:10px;margin-top:6px;line-height:1.3}'
    ].join('\n');
    document.head.appendChild(css);
    panel = document.createElement('div'); panel.id = 'ssm';
    panel.innerHTML =
      '<div class="tab"><span>♪ MUSIC</span><span class="st">off</span></div>' +
      '<div class="bx">' +
      '<div class="bars">' + STEMS.map(function (s) {
        return '<div class="bar" title="' + s + '"><i data-b="' + s + '" style="height:0"></i></div>';
      }).join('') + '</div>' +
      '<div class="lbl" style="margin-bottom:8px">drone · pad · arp · pulse · lead</div>' +
      '<div class="row"><button class="go">Start</button><button class="mute">Mute</button></div>' +
      '<div class="lbl">Volume</div><input type="range" class="vol" min="0" max="100" value="55">' +
      '<div class="lbl" style="margin:8px 0 4px">Force a state (demo)</div>' +
      '<div class="row" style="flex-wrap:wrap">' +
      ['menu', 'run', 'tension', 'war', 'ending'].map(function (k) {
        return '<button class="fs" data-s="' + k + '">' + STATES[k].label + '</button>';
      }).join('') + '<button class="fs" data-s="">Auto</button></div>' +
      '<div class="exp">EXPERIMENT ONLY — not in the game on main.</div>' +
      '</div>';
    document.body.appendChild(panel);
    badge = panel.querySelector('.st');
    panel.querySelector('.tab').addEventListener('click', function () { panel.classList.toggle('open'); });
    panel.querySelector('.go').addEventListener('click', function () { start(); });
    panel.querySelector('.mute').addEventListener('click', function (e) {
      muted = !muted; e.target.classList.toggle('on', muted); e.target.textContent = muted ? 'Unmute' : 'Mute';
    });
    panel.querySelector('.vol').addEventListener('input', function (e) { master = e.target.value / 100; });
    panel.querySelectorAll('.fs').forEach(function (b) {
      b.addEventListener('click', function () {
        manual = b.dataset.s || null;
        panel.querySelectorAll('.fs').forEach(function (x) { x.classList.remove('on'); });
        b.classList.add('on'); start();
      });
    });
  }

  function paint() {
    if (badge) badge.textContent = started ? STATES[cur].label : 'click to start';
  }

  function meters() {
    if (!panel) return;
    panel.querySelectorAll('.bar i').forEach(function (i) {
      i.style.height = Math.round(Math.min(1, now[i.dataset.b] / 0.6) * 100) + '%';
    });
  }

  function boot() {
    build(); ui(); paint();
    ['pointerdown', 'keydown'].forEach(function (ev) {
      document.addEventListener(ev, function once() {
        start();
        document.removeEventListener(ev, once);
      }, {once: true});
    });
    setInterval(tick, 90);
    setInterval(function () { paint(); meters(); }, 220);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', boot);
  else boot();
})();
