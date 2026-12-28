# AI_TOOLKIT — START HERE

Build: `alex-2026-12-13-1446` · Worker: **Claude:Alex** · Status (updated 12-13): **#5 resource icons and #6 tech icons are BUILT** (12-10, Systems screens in `nightfall.html`). **#8 sound effects are REJECTED** (12-10 00:32). Background music is separate and is in the game (CQ-39, 12-13). **For current status and open questions, always read `CRITICAL_QUESTIONS.md` on the `handoff` branch first. It is the only record, and this folder can be out of date.**

This folder is for any future Claude session that works on Star Sovereign II art, animation, sound or UI. The files:

1. **START_HERE.md** (this file): how the game is built and the art identity.
2. **REPOSITORIES.md**: the 10 researched tools, what each one does, its license and setup, and whether to use it.
3. **ASSET_ROADMAP.md**: the 10 asset areas, what exists today, and what to build next.
4. **CLAUDE_TASKS.md**: ready-to-run task cards in priority order, each with how to check it.

---

## 1. Rule

- Ask the user before pushing anything to GitHub.

**User note, 2026-12-27: Opus 5.6 is far superior for animation. Use it for animation work.** This is the user's verdict after seeing the Détente ending redone (old and new side by side: https://claude.ai/artifact/7Q64htjMLNgVnqiwDXmjUA). That scene is the reference for quality: the `DETENTE-V4` block in `index.html`. Redoing the other animations is the urgent open question CQ-43 in `CRITICAL_QUESTIONS.md` on the `handoff` branch.

---

## 2. How the game is built (checked 2026-12-09 at commit `38a5564`)

| Part | What it is |
|---|---|
| Hosting | Static site on Netlify, with no build step (`netlify.toml`: `publish = "."`). |
| Pages | `index.html` (about 1.44 MB, 7,372 lines, the main game + DLC), `nightfall.html` (Systems/Nightfall multiplayer), `ambush.html` and `thelist.html` (Mil-Mil minigames). |
| Server | Netlify Functions in `netlify/functions/` (`scores`, `systems`, `tick`, `nightfall` + `_shared/`), storing data in Netlify Blobs. The only dependency is `@netlify/blobs`. |
| Image files | **None**, apart from `icon-192.png` and `icon-512.png`. All game art is drawn by code. |
| Font | `SovereignPixel.ttf` (a custom pixel font). There is also one `Chakra Petch` fallback. |
| Audio | Background music only, generated live with WebAudio (`SS-MUSIC` block in `index.html`, in since 12-13). Sound effects were rejected. |
| Saves | `localStorage` (61 uses in `index.html`). |

### How art is made in the code 

- **`sprite(name, rows, pal)`** (index.html around line 4105) turns ASCII rows such as `"aab...."` plus a palette map into a canvas, then a cached `dataURL` that CSS uses as a `background-image`. Ships, allies, Thal ships and bugs are made this way.
- **`spriteFn(name, w, h, fn)`** draws per pixel from a function (cached the same way).
- **`PAL`** (around line 6660) holds named colour ramps (`ship`, `lantern`, `book`, `flame`, …), used by the ending animations.
- **`icon(k)`** (around line 2821) draws 7×7 pixel SVG icons from the `ICONS` map. Stat icons use it.
- **`portrait(cv, who, o)`** (around line 5942) draws 24×24 character portraits (Dreth, Mor, Tamar, Ysk) at ×3, with a dithered 3-tone background and a rim light.
- **`pxPlanet` / `pxStar`** (around line 1938) draw pixel planets and stars as 3 px blocks.
- **`nebula()`** (around line 6177) makes procedural fbm-noise nebulae.
- **`boom()` / `lasers()`** (around line 1971) make SVG-animated explosion squares and laser lines.
- Pixel crispness comes from `imageSmoothingEnabled = false` (33 uses) and `image-rendering: pixelated` (37 uses).

**What this means:** the game is already a *procedural pixel-art engine*. Bitmap AI images would clash with it and bloat the single HTML file. The best way to get one consistent look is to **keep everything as code-drawn sprites from one shared palette**. External tools are useful mainly for drafting, cleaning up and previewing, not as the source of final art.

---

## 3. The art identity: "Sovereign Pixel"

Reference only: how the existing art looks. Nothing here is required.

1. **Grid:** 1 art pixel = 3 screen px in the main UI (this matches `pxPlanet` and `portrait`), or 2 px in the 360×200 ending scenes. No half pixels, no anti-aliasing, no smooth scaling.
2. **Palette:** use only the shared ramps in `ASSET_ROADMAP.md §0`. They come from the colours the game already uses most (`#ffd166` gold, `#e8c468`, `#ffb347`, `#ff4d4d`, `#c9b6ff` lavender, `#7fe0a8`, `#9fd8ff`, the deep navy `#05070f` / `#0a1020` / `#2c355c`). Use at most 4 shades per material and at most 16 colours per sprite.
3. **Light:** comes from the upper right (as in `portrait`). Shadows shift toward cool navy and highlights toward warm gold.
4. **Outlines:** a dark outline in a darker shade of the sprite's own colour.
5. **Faction colour code:** Vorrani = red/ember, Celest = lavender/gold, Kethari = teal/cyan, Thal = green/jade (as in `tship` and `mor`), the Unmade = a sickly violet void. Player court = the player empire's colour.
6. **Aliens stay alien:** Vorrani have chitin, plated heads, antennae, extra eyes and mandibles. In this lore, humans are long extinct.
7. **Text:** the `SovereignPixel` font only.
8. **Sizes:** icons 7×7 (existing) or 12×12 (new detail set), portraits 24×24, small ships about 11×7, capital ships up to 48×24, planets as a radius in 3 px blocks, ending scenes 360×200.

