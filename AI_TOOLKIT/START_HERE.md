# AI_TOOLKIT — START HERE

Build: `alex-2026-12-13-1446` · Worker: **Claude:Alex** · Status (updated 12-13): **#5 resource icons and #6 tech icons are BUILT** (12-10, Systems screens in `nightfall.html`). **#8 sound effects are REJECTED** (12-10 00:32). Background music is separate and is in the game (CQ-39, 12-13). **For current status and open questions, always read `CRITICAL_QUESTIONS.md` on the `handoff` branch first. It is the only record, and this folder can be out of date.**

This folder is for any future Claude session that works on Star Sovereign II art, animation, sound or UI. Read the files in this order:

1. **START_HERE.md** (this file): how the game is built, the safety rules, and the art identity.
2. **REPOSITORIES.md**: the 10 researched tools, what each one does, its license and setup, and whether to use it.
3. **ASSET_ROADMAP.md**: the 10 asset areas, what exists today, and what to build next.
4. **CLAUDE_TASKS.md**: ready-to-run task cards in priority order, each with how to check it.

---

## 1. Safety rules (read before touching anything)

1. **Never push to GitHub without the user's direct permission in chat.** That covers every branch, including `handoff`. Make files locally and send them.
2. **Protect the original game.** All new work goes in `AI_TOOLKIT/` or in a separate `lab/` page. Never edit `index.html`, `nightfall.html`, `ambush.html`, `thelist.html` or `netlify/` until the user approves that exact change.
3. **Back up before replacing any art.** Before an approved swap, copy the old function or sprite rows into `AI_TOOLKIT/backups/<build-id>/`, then show a before/after PNG or GIF. Only swap after the user says yes.
4. **Never break gameplay.** Art changes must not touch stats, odds, timers or save keys (`localStorage`). Swap how something looks, never what it does.
5. **No paid services and no API keys.** Every tool used must run free and locally. Never write a key, token or `.env` into the repo or into a page.
6. **Don't install all the tools.** Only the tools marked **USE** in REPOSITORIES.md, and only when a task card asks for one.
7. **Follow the user's standing project rules** (they override this file):
   - The **main game stays exactly as it is.** Only quality-of-life ideas that don't affect balance, and only as proposals.
   - **No DLC feature may appear in the main game.** Minigames are admin-only.
   - **No new art goes in without before/after images first.** Show a GIF whenever an animation changes.
   - Don't change any banner, title card or visual beyond exactly what was asked. Say which endings a visual change touches.
   - Number every question or option so the user can answer by number.
   - Label handoffs and changelog entries with the worker and a build ID (`alex-YYYY-MM-DD-HHMM`). Add a dated changelog line for every file change.
   - Warn first before any job longer than about 4 minutes. Keep replies short (the user is often on their phone).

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
| Saves | `localStorage` (61 uses in `index.html`). Never rename these keys. |

### How art is made in the code (keep doing it this way)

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

These rules apply to every new asset:

1. **Grid:** 1 art pixel = 3 screen px in the main UI (this matches `pxPlanet` and `portrait`), or 2 px in the 360×200 ending scenes. No half pixels, no anti-aliasing, no smooth scaling.
2. **Palette:** use only the shared ramps in `ASSET_ROADMAP.md §0`. They come from the colours the game already uses most (`#ffd166` gold, `#e8c468`, `#ffb347`, `#ff4d4d`, `#c9b6ff` lavender, `#7fe0a8`, `#9fd8ff`, the deep navy `#05070f` / `#0a1020` / `#2c355c`). Use at most 4 shades per material and at most 16 colours per sprite.
3. **Light:** comes from the upper right (as in `portrait`). Shadows shift toward cool navy and highlights toward warm gold.
4. **Outlines:** a dark outline in a darker shade of the sprite's own colour, never pure black. No doubled corners.
5. **Faction colour code:** Vorrani = red/ember, Celest = lavender/gold, Kethari = teal/cyan, Thal = green/jade (as in `tship` and `mor`), the Unmade = a sickly violet void. Player court = the player empire's colour.
6. **Aliens stay alien:** Vorrani have chitin, plated heads, antennae, extra eyes and mandibles. Never draw humans (in this lore, humans are long extinct).
7. **Text:** the `SovereignPixel` font only.
8. **Sizes:** icons 7×7 (existing) or 12×12 (new detail set), portraits 24×24, small ships about 11×7, capital ships up to 48×24, planets as a radius in 3 px blocks, ending scenes 360×200.

---

## 4. How to start a session

1. Read this file and the user's latest handoff (`START-HERE.md` + `HISTORY.md` in their bundle, or the INBOX on the `handoff` branch).
2. Clone the repo **read-only** into a reference folder (`chmod -R a-w`). Do new work in a separate folder.
3. Pick the next unchecked card in `CLAUDE_TASKS.md` and get approval. **Coin mode** (`enable coin mode` / `disable coin mode`; **on by default** since user 12-12 23:15, no need to type it; replaces the Opus 1–5 rating, ETA mode and Opus-vs-Sonnet rules, user 12-12 16:35): say nothing about cost or time for normal work. Only when a task is expected to use 5%+ of the 5-hour limit (≈8.4 coins, 1 coin ≈ 0.59%) or take 5+ minutes, give `Estimate N coins (x% of 5-hour limit)` and/or `ETA ~N min (range a–b min)`, then `Continue? yes / no` as typed text and wait; range top over 10% of the 5-hour limit or 30+ min → add a plain warning. Rough sizes (Claude Logger data, 12-12): chat reply 0.5 coin · web search 1 · reading repo files 1.5 · page, doc or artifact 2 · 4+ tool steps 2.5 · 8+ tool steps 4 · animation or video 6; long chats +0.7 coin per 100k tokens of chat above 40k. Time: 8+ tool steps ~1.5 min (up to 4–5); builds, renders and pushes add more. Most error is the unknown step count, so give a range. No tool calls, no logging, no pushes for it (the Claude Logger browser add-on measures everything). Detail: `github.com/mickyy212/Claude-Logger` STAR-SOVEREIGN-REF.md, only if needed.
   **Lean mode** (`lean mode off` / `lean mode on`; **on by default**, user 12-13 14:28): tool steps drive cost (~0.17% of the 5-hour limit each; replies with 8+ steps were 23% of replies but 61% of usage, Claude Logger data 12-13). So: read the files the task needs by exact path, nothing speculative (no folder listings, git-log surveys or repo-wide searches unless the task needs them); batch edits to one file and run independent reads together; push once at the end, when the user says to push; no browser when a script can do it; short replies. **Lean mode never cuts needed context or a safety rule:** always read the code you are about to change and anything it calls or that calls it; the backups, before/after images, GIFs and gameplay checks in section 1 still happen; if unsure whether a file matters, read it. **Tell the user when lean mode should be off:** before starting a task that is a bug hunt across files, first work in a part of the game not yet read this chat, anything touching stats, odds, timers or save keys, or a big refactor, say in one line `Lean mode: suggest OFF for this (<reason>). Turn off? yes / no` as typed text and wait. On yes, work without lean limits until that task is done, then say `Lean mode back ON`. Also say it mid-task if lean limits turn out to be blocking needed context. Never stay silent and work around it.
4. Build in `lab/` or as a private preview artifact. Show before/after images. Ask with numbered options.
5. Only after a clear "yes": back up, apply, update the changelog and handoff, and send the files. **Push only when the user says to push.**
