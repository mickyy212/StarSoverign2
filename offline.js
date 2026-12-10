/* Star Sovereign: static-host mode (GitHub Pages, itch.io). [Alex] alex-2026-12-10-1310
   On Netlify or localhost this file does nothing.
   Elsewhere there is no server, so online calls (/api/...) fail the same way they do
   when a player is offline, and a short "under construction" notice shows once per visit. */
(function () {
  var h = location.hostname;
  if (/netlify\.app$/.test(h) || /^(localhost|127\.)/.test(h)) return;
  window.SS_STATIC_HOST = true;

  var MSG = 'Online features (scoreboard, Systems, Nightfall) are under construction. Single-player works as normal.';
  function notice() {
    try { if (sessionStorage.getItem('ss_offline_note')) return; sessionStorage.setItem('ss_offline_note', '1'); } catch (e) {}
    function show() {
      var d = document.createElement('div');
      d.textContent = MSG;
      d.setAttribute('role', 'status');
      d.style.cssText = 'position:fixed;left:50%;bottom:16px;transform:translateX(-50%);z-index:2147483647;' +
        'max-width:min(92vw,520px);padding:10px 14px;background:#0b1024;color:#e8c468;border:2px solid #e8c468;' +
        'font:14px SovereignPixel,monospace;line-height:1.35;text-align:center;box-shadow:0 4px 0 #000;cursor:pointer';
      d.onclick = function () { d.remove(); };
      document.body.appendChild(d);
      setTimeout(function () { d.remove(); }, 7000);
    }
    if (document.body) show(); else document.addEventListener('DOMContentLoaded', show);
  }

  var realFetch = window.fetch.bind(window);
  window.fetch = function (input, init) {
    var url = typeof input === 'string' ? input : (input && input.url) || '';
    if (/^\/api\//.test(url) || url.indexOf(location.origin + '/api/') === 0) {
      notice();
      return Promise.reject(new TypeError('Online features are under construction'));
    }
    return realFetch(input, init);
  };

  // Links to "/" would leave the game's folder on GitHub Pages; point them at the game instead.
  document.addEventListener('DOMContentLoaded', function () {
    var a = document.querySelectorAll('a[href="/"]');
    for (var i = 0; i < a.length; i++) a[i].setAttribute('href', './');
  });
})();
