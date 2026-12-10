# Main-game art, 12-10 (Claude:Alex) — now LIVE on `main` (`4512095`, `5d88e0f`)
- `previews/`: the re-dos the user approved in chat: #3 emblems v2 (clipping fixed), #4 buildings v2 (compared like for like
  with the game's real Works/defense/role buttons), #7 explosion test in a battle scene.
- `tools/artkit.js` + `artkit.css`: the `ARTK` kit exactly as patched into `index.html` (the #3 emblems were added later, in-file).
  `patch.py` applied it; `verify.py` (autoplay full runs), `phone.py` (2.625x/3x density check) and `endings_audit.py` (every ending ×
  3 empires × variants, 25 frames) are the gates. Paths inside point at `/home/claude/...`, so adjust them.
- `endings-audit-2026-12-10.json`: raw audit output (errors, blank frames, frame hashes per empire).
