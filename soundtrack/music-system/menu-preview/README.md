# Menu preview (CQ-40 concept 4 "Edge of the Void") — PREVIEW ONLY, not in the game

Built 2026-12-13 by Claude: music-system worker (`musicsys-2026-12-13-1253` … `-1300`).

- **Artifact:** https://claude.ai/artifact/4akZHZTW5YeawwgnSxQYwz (slug 1d01cd99-bf57-47b6-ba68-2aff48d68939, version 1797184819-8405).
  A copy of the full game from `main` e08e4fa (index.html 7ed39fb5c538) + `../engine.js` + `menu-mod.js`.
- **What menu-mod.js does (home screen only):** animated pixel void scene replaces the page background (`.sky` hidden while on home;
  planet top-left on tall screens, left of the menu on wide ones; Void-rot CQ-07 ramp creeps in from the right on a 40 s cycle);
  hides the intro text box (`.home .introbox`, user 12-13 12:59: rules popup covers it); menu sound = void throb only (no R08,
  user 12-13 12:54), louder/harsher as the void spreads; mute + volume chip (30% default, localStorage `ss-menu-music`).
- **Rebuild:** `python3 build.py /path/to/main-checkout` → `site/` (index.html + ambush/thelist/nightfall/offline.js/manifest/icons/font copied from main).
  Publish all of `site/` with publish_files to the slug above.
- **To reach the game:** `index.html` is Goofy's. If the user approves (CQ-41), propose it to Goofy in the INBOX as a ~100-line
  splice of menu-mod.js (+ engine.js or just the drone part, which needs no engine).
- Images: `menu-background-before-after.png`, `menu-background.gif` (current), `game-menu-before-after.png`, `menu-banner.gif` (earlier banner version).
- Concept page (2 vs 4): https://claude.ai/artifact/GPw4cYbT4xYMMBw2Mc9eWJ , source `../review-menu/concepts.src.html` (font placeholder `@@FONT@@`).
