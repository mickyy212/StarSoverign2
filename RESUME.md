# RESUME.md — fast start (index only). If this file and `handoff.md` disagree, **handoff.md wins.**
Refreshed 2026-12-13 13:43 · `musicsys-2026-12-13-1343` (Claude: music-system worker) · refresh at every CHAT CLOSE (protocol step 2). Read this, not the whole repo.

**Heads:** `main` `697f124` (soundtrack in game) · `handoff` (this push) · `synth-study` `91d1818` · `art` `6349414` · `story-writer` `a8896c3`. If `git ls-remote` shows other heads,
read the newest CHANGELOG entry in handoff.md before anything else.
**Game state:** `index.html` on `main` = `ad83c916b897` (1,511,282 B, incl. music block). Empire-bug fix (DOCKET 1.1) has NOT landed. Live host = GitHub Pages.

## Next action
0. Soundtrack + Edge of the Void menu are LIVE on Pages (`main` 697f124). User listens and reports any track that sounds wrong (Claude cannot hear).
1. Ask in this order: CQ-35 (turn-event pictures, recommend 2) · confirm CQ-21/29/32 closed (superseded by CQ-39) · then big tasks per BIG-TASK LIST:
   1. CQ-10 ending viewer — 15 coins (~9%), ~25 min (15–40) · 2. CQ-13 banner — 18 coins (~11%, warn), ~30 min (20–45). Also open: CQ-06 (build it / drop), CQ-18, CQ-34.
2. Rules were trimmed 12-13 13:42 (old text in handoff.md HISTORY). New chat at ~60 messages or a short reply ≥1%.

## Open / confirm questions (full text: `CRITICAL_QUESTIONS.md`)
- CQ-06 Nightfall staged build (DOCKET 4.4): owner question moot (CQ-42) → now 1 build it · 2 drop. Waiting on user.
- CQ-10 Ending viewer: rebuild with bug-1 fix + show; halvaneB black frame at 3.6 s intended? Build #4.
- CQ-13 "Fire Over the Hegemony" banner looks AI-made: 3-judge test, then redraw. Build #3.
- CQ-36 DONE 12-13 00:50: synth lab built (`synth-study` `4a40399`). CQ-37 ANSWERED 00:56: 10 Pick (R01-06, R08, R11, R12, R14), 4 No.
- CQ-38 ANSWERED 01:05: 1 live WebAudio → built 01:17 (`musicsys-2026-12-13-0110`).
- CQ-39 ANSWERED 13:15: all placements → soundtrack BUILT into index/nightfall/ambush/thelist (`musicsys-2026-12-13-1320`), autostart on first tap, music chip.
- CQ-40 ANSWERED 12-13 12:46: 4 Edge of the Void → built (lab + preview).
- CQ-41 ANSWERED 13:10: 1 Approve → wire Edge of the Void menu into `index.html` on `main` (built + tested, `index.html` b0b485b5ddc6; pushed only on the user's OK).
- CQ-35 Turn events: 1 picture per event (~60) · 2 per group (~8–12, recommended) · 3 one shared. Blocks DOCKET 2.6.
- CQ-18 (CONFIRM) Mil-Mil strike-first / "calm" fixes 1–6 (explained 12-12). Waiting on user.
- CQ-21 (CONFIRM) Soundtrack pick; user listens first (audition TwqUyHvoWmKYQAEwqFNevt). Blocks CQ-29, CQ-32.
- CQ-29 Commit only the picked track(s) — waits on CQ-21.
- CQ-32 Adaptive music demo into the game? (demo PQoP5nPMEgTKTaUQJr3nmj) — waits on CQ-21.
- CQ-33 Build order: #2 done 12-13 → #3 → #4 (this file's Next action).
- CQ-34 Goofy's account publishes the CQ-24 writer (`story-writer/live/index.html` `25622d5b575c`) to artifact EodeQqiDu6iRuPHkYVZkgB.

## Hard rules (one line each; detail in handoff.md STANDING RULES)
- SYNC CHECK: `git ls-remote` at chat start and before any push; a moved head → pull it, read newest CHANGELOG + CQ file.
- Push only on the user's OK (CHAT CLOSE counts as OK for docs on `handoff`). Never force-push; merge a divergent remote.
- ONE AGENT AT A TIME (user 12-13 13:41); the user will say ahead of time before running several again → then agree a split.
- NO OWNERSHIP (CQ-42, 12-13 13:08): all dev runs on Claude; any worker edits any file, `index.html` included. Main game stays as is; no DLC feature in the main game.
- ART RULE (covers audio): nothing enters the game without approval naming the item; experiment only; BEFORE first; GIF if it moves.
- REVIEW FORMAT: anything the user must see = one artifact, Approve/Reject/Change + notes + Copy my answers; record answers in one update.
- CRITICAL_QUESTIONS.md is the only question store: file every new question the same turn; never delete; next free CQ id (next = CQ-43).
- CHAT CLOSE PROTOCOL when the user ends a chat: push all, update handoff + RESUME.md, file CQs, resume audit, new-chat prompt.
- No routine file delivery: push, then give branch + commit. Zip only on ask or if the repo is unreachable (SITE ZIP FORMAT).
- Netlify builds paused on purpose: never re-enable; verify on Pages. Online features can't be live-tested now.
- Site files on `handoff` are a frozen snapshot: never build, diff or deploy from them.
- Coin mode on: silent unless ≥5% of 5-hour limit (≈8.4 coins) or ≥5 min → estimate/ETA + typed `Continue? yes / no`.
- BIG-TASK LIST (12-13): several tasks each ≥5% → number them 1. cheapest → last most expensive, each with coins, % of limit, ETA range.
- Short replies; number every question and option; one question at a time.
- Every change: CHANGELOG entry (worker, build id, FILES TOUCHED). No paid tools, keys or `.env`.

## Before doing X, read handoff.md section Y
- Art or UI visuals → STANDING RULES: REVIEW FORMAT + ART RULE; `AI_TOOLKIT/START_HERE.md` §3 (Sovereign Pixel identity).
- Any push → HOW TO SYNC (3 lines).
- Audio / soundtrack → ART RULE (audio clause, CQ-22) + `soundtrack/README.md` on `main`; CQ-21/29/30/32.
- Empire-bug fix → URGENT QUESTIONS item 1 + HISTORY (old INBOX "→Alex, from Goofy, 12-09 22:20").
- Story writer → `story-writer/INDEX.md` (never rebuild from `build.py`); DOCKET 3.2.
- Moving an artifact file into the repo → MOVING AN ARTIFACT FILE (use `read_file` with `paths` plural).
- Ending a chat → CHAT CLOSE PROTOCOL (includes the new-chat prompt template).
