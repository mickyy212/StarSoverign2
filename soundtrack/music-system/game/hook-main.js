/* Star Sovereign II: music placements for index.html (main game + The Thal Reckoning DLC). Claude: music-system worker, musicsys-2026-12-13-1320.
   Plan = the CQ-38/CQ-39 lab placements, user 12-13 13:15 "in recommended assignment order".
   Main: menu VOID (menu-void.js) · between runs / map R04 · turns R03 · tension R05 · endings R01.
   DLC:  calm R02 (quiet turns, the Summit talks) · arms race R11 (War Tension ≥ 40, Hawks, arms phases) · strikes / war R12 · final battle R14 · peace ending R01 reprise.
   Works by wrapping the game's screen functions (no game logic changed). */
(function () {
  if (!window.SSM) return;
  var T = {menu: [null], map: ['R04'], run: ['R03'], tension: ['R05'], ending: ['R01'],
    calm: ['R02'], arms: ['R11'], strikes: ['R12'], final: ['R14'], peace: ['R01', {reprise: 1, gain: 0.75}]};
  var FN = {
    showName: 'map', nameScreen: 'map', showEmpires: 'map', pickEmp: 'map', showShop: 'map', showAch: 'map', showCreator: 'map',
    showMyLeader: 'map', leaderScreen: 'map', genScreen: 'map', renderSystems: 'map', dlcGate: 'map', tutIntro: 'map',
    showTutorial: 'map', showArmsTutorial: 'map', showBoard: 'map', showAdmin: 'map', showAccounts: 'map', mpGate: 'map', serverScreen: 'map',
    showEvent: 'run', cqShow: 'run', showPromise: 'run', halIntro: 'run', showXenith: 'run', startDLC: 'calm',
    summitShow: 'calm', summitVael: 'calm', summitEnd: 'calm', showKeepers: 'run', galaCard: 'run', showTavBye: 'run',
    showDisaster: 'tension', showWar: 'tension', thalCall: 'tension', showFinal: 'tension', pickRoute: 'tension', finale: 'tension',
    showHawks: 'arms', yskInterlude: 'arms', arsShow: 'final',
    soShow: 'strikes', soWar: 'strikes', showMadness: 'strikes', showLastDays: 'strikes',
    showDLCFinal: 'final', showPeaceFail: 'final',
    showDetente: 'peace', oliveScene: 'peace',
    end: 'ending'
  };
  function g(name) { try { return (0, eval)(name); } catch (e) { return undefined; } }
  function inDlc() { return !!g('dlc'); }
  function runa() { return g('RUNA') || {}; }
  function resolve(k, args, name) {
    if (!inDlc()) return k;
    var R = runa();
    if (k === 'run') return R.war ? 'strikes' : (R.wt || 0) >= 40 ? 'arms' : 'calm';
    if (k === 'tension') return name === 'showFinal' || name === 'pickRoute' || name === 'finale' ? 'final' : 'strikes';
    if (k === 'ending') return args && args[0] ? 'peace' : 'ending';
    return k;
  }
  window.__ssmResolve = function (name, args) { return resolve(FN[name], args || [], name); }; // for tests
  var cur = null;
  function set(k) { if (k === cur) return; cur = k; var t = T[k] || [null]; SSM.set(t[0], t[1]); }
  Object.keys(FN).forEach(function (name) {
    var f = window[name]; if (typeof f !== 'function' || f.__ssm) return;
    var w = function () {
      if (name !== 'start') set(resolve(FN[name], arguments, name));
      return f.apply(this, arguments);
    };
    w.__ssm = 1;
    try { window[name] = w; } catch (e) {}
  });
  // home screen is handled by menu-void.js (SSM.set(null)); when leaving it without a wrapped call, fall back to the map music
  var app = document.getElementById('app');
  if (app) new MutationObserver(function () {
    var home = !!document.querySelector('#app .home');
    if (home) cur = 'menu';
    else if (cur === 'menu' || cur === null) set('map');
  }).observe(app, {childList: true});
  if (!document.querySelector('#app .home')) set('map');
})();
