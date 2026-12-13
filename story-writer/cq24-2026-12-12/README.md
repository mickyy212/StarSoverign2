# CQ-24 — "Original" → "Round 3" + "Your first version" box (2026-12-12 23:40, build `claude-2026-12-12-2340`)

User answer (review 12-12 23:24): option 1. Applied to `../live/index.html`.

| live/index.html | bytes | sha256-12 |
|---|---|---|
| before (artifact `1796768413-8663`) | 3241347 | `1293ab817d78` |
| after | 3268884 | `25622d5b575c` |

**NOT PUBLISHED.** The writer artifact (`6fc9996b-…`, https://claude.ai/artifact/EodeQqiDu6iRuPHkYVZkgB) is owned by
Goofy's account; the 12-12 chat could not see it. Goofy (or the user on that account) publishes `live/index.html`, keeping
capabilities db, downloads, user, sample. Saved writing (db `mm25`, `W.notes.quest`) is untouched by this change.

What changed (visual/UI only):
- Every "Original" label → "Round 3" (field button, turn status chip — status stays stored as a number, Quest read/write/raid views, Replace-all hint).
- `FIRSTV` = the user's first DLC text, extracted at build time by `extract.js` from `DLC_EVENTS` + `DLC_EXTRA` + `DLC_NEWS` (+ its
  `Object.assign` extras) + `DLC_NEWS2` + `RESCUE_NEWS` in the embedded game. 25 events; matches 14 of the 25 writer turns by title.
- `firstV(u,path)` maps: event text line 1, choice label, result, fail result, headline (s/f). Aftermath/chronicle had no first version.
- `fvBox()` = green "Your first version" box + **Use this** (asks first) in the field editor, under event-text line 1, and in Quest read/write/raid.
- Choices are matched by index; 3 turns have a 4th choice with no first version (no box shown).

Tests (Playwright, 390×844, network blocked): `t.py` (classic editor, Use this), `tq.py` (Quest read + write). 0 page errors.
`cq24-before-after.png`: T1 The Bill, News tab.
Rebuild: `node extract.js` (needs the game JSON at /tmp/game.html, see the script) then `python3 patch.py` on the 8663 file.
