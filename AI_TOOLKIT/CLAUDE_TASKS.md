# CLAUDE_TASKS: ready-to-run task cards

Build: `alex-2026-12-09-2135` · Worker: Claude:Alex

**How to use these cards:** take the first card whose status is ☐. Before starting, tell the user the time estimate and the Opus-need rating (1–5), and get approval if it will take more than about 4 minutes. Work only in `AI_TOOLKIT/` or `lab/`. Show before/after images (a GIF for animation). Ask with numbered options. Never push without the user's direct permission.


## USER DECISIONS: 12-09 22:43 (main-game previews, `previews/maingame-alex-2026-12-09-2145/`)

| # | Preview | Decision |
|---|---|---|
| 5 | Resource icons (`05_resources.png`) | **APPROVED** for the main game. Not built yet. |
| 6 | Tech / upgrade icons (`06_tech.png`) | **APPROVED** for the main game. Not built yet. |
| 8 | Sound preview (`08_sound_preview.html`) | **APPROVED** for the main game. Not built yet. |
| 1, 2, 3, 4, 7, 9, 10 | Ships, planets, emblems, buildings, explosions, UI buttons, background | **CRITICAL OPEN QUESTION.** Ask the user before any work (see below). |

**Build rule for 5, 6 and 8:** "approved" means approved to build. Before touching `index.html`: claim it in the handoff's FILE OWNERSHIP, check Goofy has released it after the empire bug fix, show before/after images, then push only on the user's say-so.

**Every card ends with the same checks:**
- ☐ The game files are byte-identical to the read-only clone (`git diff --stat` is empty for `*.html` and `netlify/`), unless the user approved a swap.
- ☐ No new network calls, API keys, `.env` files or paid tools.
- ☐ All colours come from `palette.json` (or new colours were approved).
- ☐ A changelog line is added: `[Alex] alex-YYYY-MM-DD-HHMM — <file> — <change>`.

---

## P0: Foundation (no risk to the game)

### T01 ☐ Palette files · Opus 1/5 · about 5 min
Turn the ASSET_ROADMAP §0 table into `AI_TOOLKIT/palette/palette.json` (ramps by name) and `palette.gpl` (GIMP/Aseprite format, which Pivxel, PixelRefiner and Myrling can load).
**Done when:** both files load (Python JSON parse and a `.gpl` header check), and the 3 new Void-rot shades are flagged for user approval.

### T02 ☐ Lab page `lab/index.html` · Opus 2/5 · about 15 min
A standalone page, not linked from the game. It copies (does not import) `sprite()`, `spriteFn()`, `icon()` and `portrait()` from `index.html` and shows a gallery of every existing sprite at 1× and 3×, with the palette swatches. This is the **"before" reference** for every later card.
**Done when:** it opens offline on a phone, has no console errors, and a screenshot is saved to `AI_TOOLKIT/backups/<build>/before-gallery.png`.

### T03 ☐ Sovereign checker + converter (`lab/tools.js`) · Opus 3/5 · about 20 min
1. **Checker** (rules taken from Pivxel lint and Myrling checks): off-palette colours, more than 16 colours, semi-transparent pixels, stray single pixels, doubled outline corners, near-duplicate colours (OkLab ΔE < 3).
2. **Converter:** PNG (for example from Pivxel or PixelRefiner) → `sprite()` rows + palette map, and back.
**Done when:** it round-trips the existing `ship` sprite exactly and flags a test sprite with deliberate errors.

---

## P1: Quick wins (Nightfall only)

### T04 ✅ APPROVED 12-09 (main game, preview #5) · Resource icons · Opus 2/5 · about 15 min
9 icons at 7×7 (Food, Water, Ore, Fuel, Crystal, Plasma, Spice, Alloy, Relics), in `ICONS`-style rows, plus 12×12 detail versions. Shown in the lab next to the text labels they would replace.
**Done when:** the checker passes and the user picks from numbered options. *Applying them to `nightfall.html` is a separate yes.*

### T05 ✅ APPROVED 12-09 (main game, preview #6) · Tech icons · Opus 2/5 · about 20 min
12×12 icons per branch with a tier-notch frame (ASSET_ROADMAP §6). First read Nightfall's actual tech list (`nightfall.html` + `_shared/nightfall-core.mjs`).
**Done when:** there's one icon per real tech and the checker passes.

### T06 ☐ Faction emblems · Opus 3/5 · about 15 min
Vorrani, Celest, Kethari, Thal and the Unmade, at 16×16, with 2–3 options each. They must look alien and not like a real-world symbol or brand.
**Done when:** the user picks one per faction.

---

## P2: Identity (DLC first)

### T07 ☐ Faction ship silhouettes · Opus 4/5 · about 30 min (ask first)
Corvette, frigate and capital for each faction (ASSET_ROADMAP §1), with a 2-frame engine flicker and a damaged state. **The GIF is required.** Show them side by side with today's 11×7 ship.
**Done when:** the user approves. The swap list names every screen and ending touched. The DLC final battle comes first; the main game only as a QoL proposal.

### T08 ☐ Explosions and weapons · Opus 3/5 · about 25 min (ask first)
Explosion strips in 3 sizes, gun vs lance vs shield effects. `boom()` and `lasers()` keep their signatures. GIFs of each.
**Done when:** the GIFs are approved and the frame cost is measured (no drop below 50 fps on a phone-sized canvas).

---

### T07-M ☐ MAIN GAME MAYBE: small faction ships · Opus 2/5 · parked
Only if the user asks. Make one small-style ship per empire (see ASSET_ROADMAP §1-M), show it next to today's ship, and get a yes before anything touches the main game.

## P3: Sound (new, opt-in)

### T09 ✅ APPROVED 12-09 (main game, preview #8) · Code-only sound synth + 12-sound bank · Opus 3/5 · about 30 min (ask first)
`lab/sound.html`: a WebAudio synth with no files and no library, the 12 sounds from ASSET_ROADMAP §8, a mute toggle saved under the new key `ss_sound`, and **off by default**.
**Done when:** the user listens on their phone and picks keepers. Going into the game is a separate yes, per page.

---

## P4: Polish

### T10 ☐ UI frames and buttons · Opus 2/5 · 9-slice frames per faction, button states, bar kit (§9). Lab only.
### T11 ☐ Backgrounds · Opus 3/5 · parallax starfield + 5 nebula presets through the existing `nebula()` (§10).
### T12 ☐ Planets and colonies · Opus 3/5 · `pxPlanet` `kind` recipes + colony overlays (§2), with old calls left unchanged.
### T13 ☐ DLC portraits · Opus 4/5 · Lio Marrane, Speaker Vael, Sohl, Sei via `portrait()` (§3). Must meet the 8+ CDICB art bar before the user sees them.

---

## Applying an approved swap (any card)

1. Copy the original code block into `AI_TOOLKIT/backups/<build>/<name>.before.js`.
2. Apply the smallest possible edit. Visuals only.
3. Re-run the lab gallery and save `after` images. Make a GIF if anything moves.
4. Play-test the affected screen, plus one full turn, on a phone-sized viewport.
5. Update the changelog and handoff, then send the files to the user. **Push only on an explicit "push it".**

## CRITICAL OPEN QUESTIONS (to be resolved LATER; don't ask now; added 12-09 22:43, previews added 22:45)

Each preview: approve, change or drop?

1. **Preview #1 Ships: one per empire**

   ![#1 Ships: one per empire](previews/maingame-alex-2026-12-09-2145/01_ships.gif)

2. **Preview #2 Planets: colony worlds**

   ![#2 Planets: colony worlds](previews/maingame-alex-2026-12-09-2145/02_planets.gif)

3. **Preview #3 Faction emblems**

   ![#3 Faction emblems](previews/maingame-alex-2026-12-09-2145/03_emblems.png)

4. **Preview #4 Buildings: colony tile kit**

   ![#4 Buildings: colony tile kit](previews/maingame-alex-2026-12-09-2145/04_buildings.gif)

5. **Preview #7 Explosions**

   ![#7 Explosions](previews/maingame-alex-2026-12-09-2145/07_explosions.gif)

6. **Preview #9 UI choice buttons**

   ![#9 UI choice buttons](previews/maingame-alex-2026-12-09-2145/09_ui.png)

7. **Preview #10 Space background**

   ![#10 Space background](previews/maingame-alex-2026-12-09-2145/10_background.gif)

8. **Sound (#8):** on or off by default? Which of the 12 sounds go in? Is there a mute button on the main screen?
9. **Icons (#5, #6):** where in the main game? (Systems screen resources and upgrades, stat bar, or both?)
10. Approve the 3 new Void-rot colours for the Unmade?
11. Does the user have a desktop with Claude Code (for Pivxel), or are sessions phone/cloud only?
12. Can the user see `oms1005/pixelaid`? It wasn't reachable on 2026-12-09.

---
## Changelog
- [Alex] alex-2026-12-09-2135: created START_HERE, REPOSITORIES, ASSET_ROADMAP, CLAUDE_TASKS (research only).
- [Alex] alex-2026-12-09-2137: added the main-game-maybe small faction ships (ASSET_ROADMAP §1-M, T07-M).
- [Alex] alex-2026-12-09-2145: `previews/maingame-alex-2026-12-09-2145/`: 10 main-game before/after previews (ships, planets, emblems, buildings, resources, tech, explosions, sound page, UI buttons, background) plus the source scripts. Previews only; no game file changed.
- [Alex] alex-2026-12-09-2245: recorded the user's decisions (approved #5, #6, #8; the rest are critical open questions); pushed AI_TOOLKIT to `main` (user OK 22:43).
- [Alex] alex-2026-12-09-2250: critical questions now show their preview images; marked as resolve later (user 22:45).
