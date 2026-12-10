> **RECOVERY NOTE — added by Claude: Goofy, 2026-12-09 16:35.** This file was reconstructed verbatim from
> the chat "Redraw route option 3 lighting" (claude.ai/chat/9dfc296a-77f1-4ae9-8966-3f42cb8af044), turn 15,
> where it was written at ~15:00. The body below is the original text, unchanged.
> **Caveat:** at ~15:11 that chat patched this addendum to add a "RUN THIS FIRST" block at the top and a
> reference to `job-example.json` and `ysk-background.orig.js`. Those additions are NOT in this copy.
> The authoritative copy is inside `star-sovereign-handoff-FULL-2026-12-09-1511.zip` at
> `tools/endings-native/HANDOFF-ADDENDUM-2026-12-09-1500.md`. Use that one if you still have it.

# STAR SOVEREIGN II — HANDOFF ADDENDUM
### 2026-12-09 ~15:00 (chat "DLC WORK — native endings"). Append this to HANDOFF.md §3 and §8.
### Nothing in `site/` was changed this session. `site/index.html` is still the 12-08 17:05 build.

---

## URGENT QUESTIONS — ALWAYS SHOW BEFORE GITHUB

1. Is the 12-08 17:05 `site/index.html` (end-of-turn upkeep strip) uploaded to GitHub yet, or still pending?
2. Olive's portraits are hand-authored at fixed 32x32 / 64x64. Native olive needs them redrawn at 2x — that is
   reopening art approved on 12-07. Redraw them, or leave olive at 360 and do ysk + fleet only?
3. Confirm the hull-only option is NOT what you want — you chose the full native redraw twice. Re-confirm before
   the next chat spends an hour on it.

---

## STANDING RULES (unchanged, still outrank any task)

**ART RULE.** No art change enters the main game without the user's explicit approval **naming the item**.
All art work is **EXPERIMENT ONLY** by default. Do not edit `site/index.html` or any `site/` file for art.
Deliver as standalone artifacts or clips, BEFORE first, and wait. Approval can be revoked.

Short replies. Number every question and option. One question at a time. Rate Opus need (1-5) + ETA before any
build; ask before anything over ~4 min. Show a recording whenever an animation changes. BEFORE first in every
comparison. Review artifacts show only items still needing approval. Send the site zip + handoff bundle after each
change. Time-dated changelog with files touched. Say when a new chat would save usage.

---

## THE REQUEST AS IT NOW STANDS

**Chosen: Route A — native 720x400 redraw of `fleet`, `olive` and `ysk`, INCLUDING redrawing the two
background painters natively.** This was option 3 of 4, picked 12-09 03:48 and re-confirmed 14:58.

**Lighting is SHELVED** (user 14:58: "Shelf lighting for now"). The baked normal-map method doc
(`tools/art-relit/METHOD-baked-normal-map-lighting.pdf`) stays parked. Do not start it.

The user's framing, verbatim: *"can you fix the resolution or not? I thought you were redrawing?"*
The answer given, and it is the correct one: **yes for ysk and fleet** — every part of those two is procedural
code and genuinely redraws at 720x400. **Olive is the one real blocker**, and only because of its portraits.

---

## WHAT THIS SESSION ESTABLISHED (all measured, not guessed)

### Finding 1 — half of each ending is painted OUTSIDE the scene file
The DLC art override repaints a large share of each frame, and it is authored at 360x200:

| ending | share of frame painted by the 360 override |
|---|---|
| ysk | **57.6%** |
| fleet | **49.5%** |
| olive | 0.0% at the beat sampled (t=20; `R2.space` in `sky()` may show on other beats — NOT fully checked) |

Evidence images in this bundle: `ysk-locked-region.png`, `fleet-locked-region.png` (red = the overridden region).
Method: render each ending twice, once with `window.R2=undefined`, and diff. Reproducible with the rig below.

**Consequence:** doubling only `SCENES.*` leaves half the frame upscaled — the exact coarse-background complaint
that got Route B rejected. The backgrounds must be redrawn too. That is what option 3 means.

### Finding 2 — olive contains hand-authored fixed-resolution art
`SCENES.olive` builds portraits on `mk(32,32)` and `mk(64,64)` canvases (`thalP()` generator for Mor, Marrane,
Vael, Hesse, Tamar; `s2x()` Scale2x of the player portrait) and draws text at fixed 16px / 8px SovereignPixel.
Doubling layout coordinates renders those **2x blocky**. Native olive = redrawing portraits, crowd figures and the
broadcast-screen UI at 2x. fleet and ysk have **no** fixed-size canvases (verified) — they are clean.

### Finding 3 — `line()` truncates at 720 width
`line(g,x0,y0,x1,y1,c,a,th)` (game.html ~4169) is a Bresenham capped at `n++<400`. At 360 wide nothing hits it; at
720 a long diagonal silently stops partway. **fleet's lance lines will truncate.** Raise the cap or draw in
segments in any 720 version. Not yet fixed.

### Conclusion the next chat should carry
"Raise the endings to 720x400" is **re-authoring the art of ten endings**, not a layout fix. Détente looks right
because it was authored native, not converted. This is why three diagnoses in a row each found a true but
incomplete root cause — they were layers of the same thing. Scope it as an art project, one ending per session,
approval per item.

---

## THE RENDER RIG (new, works, 0 page errors)

`harness.html` + `shot.py` in this bundle. Playwright + Chromium are available in the sandbox.

- `harness.html` loads `game.html` in a hidden iframe, sets `dlc=true` and `RUNA.mm=1`, waits 1800 ms, exposes
  `RIG.shot(name, t, params)` and `RIG.sizes(name)`.
- **`RIG.shot` re-runs `setup()` for every frame.** That is ending-viewer bug 1 (Q6) fixed — the old viewer ran
  setup once and scrubbed by absolute t, so stateful scenes drifted on seek.
- `shot.py` takes a JSON job file `{outdir, jobs:[[scene,t,params,label]...], extra_js?}`, writes PNGs, and
  returns scene sizes plus a page-error list.
- Serve from the bundle dir: `python3 -m http.server 8111`, then `python3 -I shot.py job.json`.
- `extra_js` runs in the harness before shots, e.g. `RIG.W.eval('window.R2=undefined')` to disable the override.

Confirmed scene sizes through the rig: `detente` 720x400, `fleet` / `olive` / `ysk` 360x200, 0 page errors.
Working params: fleet `{seed:4242, win:true, neutrals:2, dark:0}`, olive `{seed:7}`, ysk `{seed:611}`.

---

## WHERE THE CODE IS (line numbers in `tools/ship-compare/game.html` = site/index.html at 12-08 17:05)

| what | where |
|---|---|
| `SCENES.fleet` | ~4254 — 214 lines, 31 sprite-dim uses, 4 acts |
| `SCENES.detente` | ~4478 — replaced at DLC boot by `A4.detenteScene()` (~5858), native 720x400 |
| `SCENES.olive` | ~4529 — 408 lines, 9 endings, the portrait blocker |
| `SCENES.ysk` | ~4977 — 91 lines, smallest, **start here** |
| helpers `rect/px/line/disc/put/mk/bay/rng/ship` | 4161-4207 |
| `R2` module | 6169 — `window.R2={bg(n,c){...},wrapCam,SHOTS}` |
| **ysk background `env(c)`** | **6804** — sky, stars, sun, clouds, hive city, ridges, meadow, flowers, blanket, basket, teapot. All procedural. |
| `F` / `P` draw helpers + `const W=360,H=200,HZ=132` | ~6802-6803, the R3 block scope |
| `canopy()` tree sprite | ~6838 — builds a 128x128 canvas, `R=64`. Procedural, scales cleanly to `R=128`. |
| `R3.yskTree` | ~6848 — trunk, bark, roots, swing branch, rope swing, canopy blit |
| `R3.boot` ysk patch | ~6858 — intercepts `R2.bg('ysk')` and calls `env(c)` instead of the original `BG.ysk` |

**Note the indirection at 6858:** the ysk background does NOT come from `BG.ysk` in r2.js. `R3.boot` replaces
`R2.bg` so that `'ysk'` routes to `env()` in the R3 block. Patch `env()`, not `BG.ysk`.

---

## NEXT STEPS, IN ORDER

1. **ysk, end to end** (the proof of method, ~20 min): native `env2()` at 720x400, `canopy2()` at `R=128`,
   `yskTree2`, and `SCENES.ysk` at `W:720,H:400` with the ship table doubled to 168x52 / 96x30 / 68x22.
   Deliver as an override block, experiment only, with a BEFORE | AFTER recording.
2. **Scaling rules for a faithful native redraw** (decided, use these):
   - all coordinates and sizes x2;
   - **keep counts the same** for scattered discrete items (stars, flowers, grass tufts) and double their size,
     so apparent density is unchanged;
   - recompute curves, discs, gradients, ridges and dither at native resolution — that is where the win is;
   - halve the frequency of any `Math.sin(x*k)` driven by a coordinate;
   - `bay(x,y)` at native coords gives a finer dither, which is wanted.
3. **The numeric gate, before showing anything.** Whole-frame composition compared BEFORE vs AFTER in 360-space,
   across every beat. Per-frame eyeballing and per-sprite geometry both passed while composition was broken on
   12-09 02:19. Détente is the control — it must measure 0.0 px drift.
4. **fleet** (after ysk is approved): same treatment, plus the `line()` 400-step fix, plus a native `BG.fleet`.
5. **olive** last, and only after question 2 above is answered.

---

## STILL OPEN FROM BEFORE (unchanged)

- **Empire bug.** `SCENES.detente` / `olive` / `ysk` hardcode `STY.Vorrani` + `STY.Thal` and never read `p.emp`;
  `SCENES.fleet` does. All nine peace endings show Vorrani ships on a non-Vorrani run. Small correctness fix.
- **Dead code.** A second 720x400 `detenteScene()` in `R3.detente` (~6413) is never read; the A4 one (~5858) wins.
- **Ending-viewer bugs**, 5 remaining of 6 (bug 1 is fixed in the new rig, not in `ending-viewer.html` itself).
- **Story Writer Quest** — line order, "Original" label rename, Word Forge on the published page, Rewrite Raid feel.
- **DLC pictures** — all approved 12-08 00:19, still NOT ported into `site/`. The Racer follow-up still wants a
  before/after.

---

## CHANGELOG

## 2026-12-09 ~15:00 — MEASURED: what "native 720x400" actually costs (chat "DLC WORK — native endings")
FILES TOUCHED: **none in site/**. site/index.html remains the 12-08 17:05 build, untouched and unverified-against
  this session because `site/` was not in the bundle that was uploaded.
NEW (this bundle, suggested home `tools/endings-native/`):
  harness.html, shot.py (the render rig), ysk-locked-region.png, fleet-locked-region.png,
  ysk.orig.js, fleet.orig.js, olive.orig.js (the three scenes extracted verbatim for reference),
  HANDOFF-ADDENDUM-2026-12-09-1500.md (this file).
USER DECISIONS: 03:48 chose option 3 = Route A native redraw of all three scenes INCLUDING native backgrounds.
  14:58 "Shelf lighting for now" — the baked-lighting stage is dropped from the plan.
MEASURED: override coverage ysk 57.6%, fleet 49.5%, olive 0.0% at t=20. olive carries hand-authored 32x32/64x64
  portraits and fixed 16px/8px text. `line()` is capped at 400 Bresenham steps and truncates at 720 width.
NOT DONE: no scene was rewritten. The native ysk build had been started and was not finished.
PROCESS NOTE: an initial ETA of 35-45 min, then 60-75 min, was given and then withdrawn once the portrait and
  background findings landed. The estimate was wrong because the art layer was not inspected before quoting.
  Inspect what paints the frame BEFORE estimating a resolution change.
STATUS: EXPERIMENT ONLY. Standing art rule applies. Nothing in site/ uses any of it.
