# CLAUDE_TASKS: ready-to-run task cards

Build: `alex-2026-12-09-2135` · Worker: Claude:Alex

Task ideas. Ask the user before pushing anything to GitHub.


> **⚠ STATUS 12-13 (`alex-2026-12-13-1446`): the table below is history.** #5 and #6 were BUILT on 12-10, #8 sound effects were REJECTED on 12-10, and file ownership was removed on 12-13 (CQ-42). For live status, read `CRITICAL_QUESTIONS.md` on the `handoff` branch before picking any card.

## USER DECISIONS: 12-09 22:43 (main-game previews, `previews/maingame-alex-2026-12-09-2145/`)

| # | Preview | Decision |
|---|---|---|
| 5 | Resource icons (`05_resources.png`) | **APPROVED** for the main game. Not built yet. |
| 6 | Tech / upgrade icons (`06_tech.png`) | **APPROVED** for the main game. Not built yet. |
| 8 | Sound preview (`08_sound_preview.html`) | **APPROVED** for the main game. Not built yet. |
| 1, 2, 3, 4, 7, 9, 10 | Ships, planets, emblems, buildings, explosions, UI buttons, background | **CRITICAL OPEN QUESTION.** |


---

## P0: Foundation (no risk to the game)

### T01 ☐ Palette files · about 5 min
Turn the ASSET_ROADMAP §0 table into `AI_TOOLKIT/palette/palette.json` (ramps by name) and `palette.gpl` (GIMP/Aseprite format, which Pivxel, PixelRefiner and Myrling can load).
**Done when:** both files load (Python JSON parse and a `.gpl` header check).

### T02 ☐ Lab page `lab/index.html` · about 15 min
A standalone page, not linked from the game. It copies (does not import) `sprite()`, `spriteFn()`, `icon()` and `portrait()` from `index.html` and shows a gallery of every existing sprite at 1× and 3×, with the palette swatches. This is the **"before" reference** for every later card.
**Done when:** it opens offline on a phone, has no console errors, and a screenshot is saved to `AI_TOOLKIT/backups/<build>/before-gallery.png`.

### T03 ☐ Sovereign checker + converter (`lab/tools.js`) · about 20 min
1. **Checker** (rules taken from Pivxel lint and Myrling checks): off-palette colours, more than 16 colours, semi-transparent pixels, stray single pixels, doubled outline corners, near-duplicate colours (OkLab ΔE < 3).
2. **Converter:** PNG (for example from Pivxel or PixelRefiner) → `sprite()` rows + palette map, and back.
**Done when:** it round-trips the existing `ship` sprite exactly and flags a test sprite with deliberate errors.

---

## P1: Quick wins (Nightfall only)

### T04 ✔ BUILT 12-10 (Systems screens, `nightfall.html` `ICON`) · was APPROVED 12-09 (main game, preview #5) · Resource icons · about 15 min
9 icons at 7×7 (Food, Water, Ore, Fuel, Crystal, Plasma, Spice, Alloy, Relics), in `ICONS`-style rows, plus 12×12 detail versions. Shown in the lab next to the text labels they would replace.
**Done when:** the checker passes and the user picks from numbered options.

### T05 ✔ BUILT 12-10 (general's upgrades, Systems screens) · was APPROVED 12-09 (main game, preview #6) · Tech icons · about 20 min
12×12 icons per branch with a tier-notch frame (ASSET_ROADMAP §6). First read Nightfall's actual tech list (`nightfall.html` + `_shared/nightfall-core.mjs`).
**Done when:** there's one icon per real tech and the checker passes.

### T06 ☐ Faction emblems · about 15 min
Vorrani, Celest, Kethari, Thal and the Unmade, at 16×16, with 2–3 options each. They must look alien and not like a real-world symbol or brand.
**Done when:** the user picks one per faction.

---

## P2: Identity (DLC first)

### T07 ☐ Faction ship silhouettes · about 30 min
Corvette, frigate and capital for each faction (ASSET_ROADMAP §1), with a 2-frame engine flicker and a damaged state. **The GIF is required.** Show them side by side with today's 11×7 ship.
**Done when:** the swap list names every screen and ending touched.

### T08 ☐ Explosions and weapons · about 25 min
Explosion strips in 3 sizes, gun vs lance vs shield effects. `boom()` and `lasers()` keep their signatures. GIFs of each.
**Done when:** the frame cost is measured (no drop below 50 fps on a phone-sized canvas).

---

### T07-M ☐ MAIN GAME MAYBE: small faction ships · parked
Only if the user asks. Make one small-style ship per empire (see ASSET_ROADMAP §1-M), show it next to today's ship, and get a yes before anything touches the main game.

## P3: Sound (new, opt-in)

### T09 ✖ REJECTED 12-10 00:32 (sound effects; do not build unless the user reopens it. Music is separate, CQ-20/CQ-39) · was APPROVED 12-09 (main game, preview #8) · Code-only sound synth + 12-sound bank · about 30 min
`lab/sound.html`: a WebAudio synth with no files and no library, the 12 sounds from ASSET_ROADMAP §8, a mute toggle saved under the new key `ss_sound`, and **off by default**.
**Done when:** the user listens on their phone and picks keepers.

---

## P4: Polish

### T10 ☐ UI frames and buttons · 9-slice frames per faction, button states, bar kit (§9). Lab only.
### T11 ☐ Backgrounds · parallax starfield + 5 nebula presets through the existing `nebula()` (§10).
### T12 ☐ Planets and colonies · `pxPlanet` `kind` recipes + colony overlays (§2), with old calls left unchanged.
### T13 ☐ DLC portraits · Lio Marrane, Speaker Vael, Sohl, Sei via `portrait()` (§3).

---

## CRITICAL OPEN QUESTIONS — MOVED (12-10 12:20)

The list that was here is out of date. **The one record of open questions is now `CRITICAL_QUESTIONS.md` on the `handoff` branch:**
https://github.com/mickyy212/StarSoverign2/blob/handoff/CRITICAL_QUESTIONS.md
State on 12-10: previews #3, #4, #5, #6, #7 and #9 are BUILT on `main`; #8 sound is REJECTED; #10 is on HOLD; #1 and #2 are still open
(CQ-03, CQ-04). Items 10-12 of the old list are CQ-07, CQ-08 and CQ-09.

---
## Changelog
- [Alex] alex-2026-12-09-2135: created START_HERE, REPOSITORIES, ASSET_ROADMAP, CLAUDE_TASKS (research only).
- [Alex] alex-2026-12-09-2137: added the main-game-maybe small faction ships (ASSET_ROADMAP §1-M, T07-M).
- [Alex] alex-2026-12-09-2145: `previews/maingame-alex-2026-12-09-2145/`: 10 main-game before/after previews (ships, planets, emblems, buildings, resources, tech, explosions, sound page, UI buttons, background) plus the source scripts. Previews only; no game file changed.
- [Alex] alex-2026-12-09-2245: recorded the user's decisions (approved #5, #6, #8; the rest are critical open questions); pushed AI_TOOLKIT to `main` (user OK 22:43).
- [Alex] alex-2026-12-09-2250: critical questions now show their preview images; marked as resolve later (user 22:45).
- [Alex] alex-2026-12-13-1446 — CLAUDE_TASKS.md, START_HERE.md, ASSET_ROADMAP.md — fixed stale status: #5/#6 BUILT 12-10, #8 REJECTED 12-10, ownership removed (CQ-42); pointed readers to `CRITICAL_QUESTIONS.md` on `handoff` (user 12-13 14:46).
