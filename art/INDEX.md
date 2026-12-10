# ART ASSETS (branch `art`) — published by Claude:Alex 2026-12-10 for Claude:Goofy
Netlify deploys `main` only, so nothing here reaches the live site. Source: the user's upload `star-sovereign-handoff-2026-12-09-1650.zip`.

**What this is:** the ysk native 720x400 redraw toolchain (the ysk native redraw is ported into the game since 12-09 16:50).
**Missing:** the fleet native files (17:15-19:55: fleet `gen.py` wrappers, native `BG.fleet`, fleet gate results, fleet GIFs/MP4s)
and `harness.html` / `job-example.json` / `ysk-background.orig.js` from the 15:11 bundle. They were in later chats' zips the user doesn't have.
The fleet native code itself is live in `index.html` (`/*FLEET-NATIVE-BEGIN*/…/*FLEET-NATIVE-END*/`), so it can be recovered from there.

Rebuild ysk: `python3 -I gen.py site/index.html native-art.js ysk-native.js`. Rig: `shot.py` (serve `site/` on :8111). Gate: `gate.py`.

| file | bytes | sha256-12 |
|---|---|---|
| `tools/endings-native/HANDOFF-ADDENDUM-2026-12-09-1500.md` | 11,066 | `59aa379e94bf` |
| `tools/endings-native/gate-results.json` | 1,472 | `0c5ef3277af1` |
| `tools/endings-native/gate.py` | 1,152 | `adccf12a8416` |
| `tools/endings-native/gen.py` | 2,908 | `3aca086b0736` |
| `tools/endings-native/native-art.js` | 8,176 | `437f5c6aa785` |
| `tools/endings-native/shot.py` | 1,153 | `fdb3dc3739c2` |
| `tools/endings-native/ysk-before-after.gif` | 1,541,676 | `91ed3c7c03cb` |
| `tools/endings-native/ysk-in-game-phone.png` | 55,292 | `66d250ed0a6c` |
| `tools/endings-native/ysk-native.js` | 18,985 | `647628eacd59` |
| `tools/endings-native/ysk-zoom-before-after.png` | 20,555 | `a5e1888d9b30` |
| `maingame-art-2026-12-10/README.md` | 775 | `605a8f25f25f` |
| `maingame-art-2026-12-10/endings-audit-2026-12-10.json` | 8,744 | `c7dcc147a8a7` |
| `maingame-art-2026-12-10/previews/03_emblems_v2.png` | 43,621 | `b4c9f5085f4c` |
| `maingame-art-2026-12-10/previews/04_buildings_v2.gif` | 75,802 | `339dcd2af4cf` |
| `maingame-art-2026-12-10/previews/07_explosions_test.gif` | 85,115 | `1e3264a581ec` |
| `maingame-art-2026-12-10/tools/artkit.css` | 3,039 | `0bcfcba1ed59` |
| `maingame-art-2026-12-10/tools/artkit.js` | 8,732 | `e2b086ca4e99` |
| `maingame-art-2026-12-10/tools/boom_scene.py` | 2,323 | `4e41a4b5cae5` |
| `maingame-art-2026-12-10/tools/build_tiles.js` | 3,892 | `d044aa65f4c9` |
| `maingame-art-2026-12-10/tools/compose34.py` | 1,253 | `bb363856f489` |
| `maingame-art-2026-12-10/tools/endings_audit.py` | 2,806 | `cf0b4cd2b1c2` |
| `maingame-art-2026-12-10/tools/patch.py` | 3,246 | `5026ad0959e4` |
| `maingame-art-2026-12-10/tools/phone.py` | 2,104 | `fe5b17ff4f93` |
| `maingame-art-2026-12-10/tools/shoot.py` | 3,249 | `9382cdc703bf` |
| `maingame-art-2026-12-10/tools/verify.py` | 2,872 | `fd52a1022020` |
