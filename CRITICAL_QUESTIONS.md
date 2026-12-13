# STAR SOVEREIGN II — CRITICAL QUESTIONS (canonical, persistent)
### Lives on the `handoff` branch. Started 2026-12-10 12:20 by Claude:Alex at the user's request ("some critical questions were definitely lost").

### Last updated 2026-12-13 ~13:06 by **Claude: music-system worker (`musicsys-2026-12-13-1306`)** — CQ-40 answered (4 Edge of the Void), NEW CQ-41 (menu preview → Goofy?)

**This file is the only place open questions for the user are stored.** Chat, handoff zips and docs are copies, never the record.

## RULES (both workers, always)
1. **Never delete a question.** When it's answered, move it to ANSWERED with the date, the user's words (short) and what happened.
2. **File every new question here in the same turn you ask it in chat.** Give it the next free `CQ-` number. Numbers are never reused.
3. **Read this file during every SYNC CHECK** (handoff STANDING RULES). If a question touches your task, ask the user before you build.
4. Each question records: when it was asked, who asked, who it blocks, and any recommendation. Status is one of: **OPEN** (ask) ·
   **HOLD** (the user said don't ask yet) · **CONFIRM** (we think it's settled, but the user never said so).
5. When showing the user "current critical questions", show every OPEN and CONFIRM item, numbered by CQ id.
6. **Anything the user must SEE to decide goes through the REVIEW FORMAT** (handoff STANDING RULES): one artifact, Approve / Reject /
   Change per item, answers recorded here only after the whole review comes back.

---

## OPEN

| id | question | asked | blocks | recommendation |
|---|---|---|---|---|
| CQ-06 | **Nightfall staged build owner: Goofy, Alex, or drop it?** *12-13 13:08: owner part moot (CQ-42, no ownership) → now 1 build it (Claude) · 2 drop 4.4.* DOCKET 4.4 = Nightfall multiplayer games moving through stages ("eras") up to Types 4/5. *12-12: user "I don't remember even requesting this" — explained (it came from the 12-10 docket split, not from a user ask); options 1 Goofy · 2 Alex · 3 drop 4.4; no answer yet.* | 12-10 12:00 | Phase 4.4 | One owner only, or drop |
| CQ-10 | **Ending viewer: rebuild with the bug-1 fix and show the endings.** *12-12 user: "Fix with recommended, show me new."* `ending-viewer.html` is in no surviving bundle, so this is a rebuild (fix = re-run setup() and replay to the seek time instead of scrubbing absolute time). Estimate given 12-12: 15 coins, ~25 min (15–40). Also unresolved: halvaneB fully black frame at t=3.6 s — intended? | 12-10 12:06 | build #4 (CQ-33) | Rebuild as a private artifact, show, then ask |
| CQ-13 | **Fleet DLC result banner "Fire Over the Hegemony" looks AI-made.** *12-12 user: "It looks AI. Recall AI agent test to remove AI look."* Needs: (a) confirm "AI agent test" = the 3-blind-judge 8+ art bar (DOCKET 4.3 / CDICB) — asked 12-12, not answered; (b) redraw + before/after. Banner text lives in index.html ~line 4187 (Goofy holds the claim → preview only). Estimate: 18 coins, ~30 min (20–45). | 11-2x (memory) | build #3 (CQ-33), DLC art | Run the 3-judge test on today's banner first, then redraw |
| CQ-29 | *12-13 13:25: probably superseded — the CQ-37 picks are now in the game via CQ-39; confirm and close.* **Commit the round-2 audio?** *12-12 user: "Commit only the track(s) I pick" — answered in principle; "show me the soundtrack again" → links re-sent (audition https://claude.ai/artifact/TwqUyHvoWmKYQAEwqFNevt, demo https://claude.ai/artifact/PQoP5nPMEgTKTaUQJr3nmj).* Still open until the pick (CQ-21). | 12-11 14:16 | Pages playback of round 2 | Commit only the picked track(s) |
| CQ-35 | **Turn events: how many pictures?** CQ-17 approved one large illustration for the turn-event screen, but ~60 events share that layout. 1 one picture per event (~60, most work) · 2 one per event group/theme (~8–12) · 3 one shared picture for all events. Also: who draws (Alex owns art per DOCKET 2.x; `index.html` stays Goofy's). | 12-13 00:05 | DOCKET 2.6 | 2: one per group, with event-specific pictures later for rare events |
| CQ-33 | **Which build next, in what order?** Offered 12-12 (user did #1 = CQ-24): **#2** CQ-17 text-heavy screens review page (8 coins, ~12 min) · **#3** CQ-13 banner AI-look test + redraw (18 coins, ~30 min, >10% warning) · **#4** CQ-10 ending-viewer rebuild (15 coins, ~25 min). User planned to start #2 in a new chat. | 12-12 23:25 | next chat | #2 first (cheapest, unblocks CQ-17) |
| CQ-34 | **Publish the CQ-24 writer to the live artifact.** `story-writer/live/index.html` (`25622d5b575c`) is pushed but the artifact `EodeQqiDu6iRuPHkYVZkgB` is owned by Goofy's account. Goofy (or the user on that account) publishes it, keeping db/downloads/user/sample. | 12-12 23:40 | user seeing the fix live | Goofy publishes next chat on that account |
| CQ-32 | *12-13 13:25: probably superseded — the CQ-37 picks are now in the game via CQ-39; confirm and close.* **Approve the adaptive music demo for the actual game?** *12-12 user: "Show me music first" — links re-sent; waiting for the user to listen.* Demo: `https://claude.ai/artifact/PQoP5nPMEgTKTaUQJr3nmj`. Needs CQ-21 pick first (CQ-29 and CQ-30 are settled in principle). Source: `soundtrack/demo/` on `main`. | 12-11 14:27 | any audio reaching the game | Pick (CQ-21), then decide |

## HOLD (the user said don't ask yet)

| id | question | since |
|---|---|---|
| — | (none; CQ-16 was answered in the 12-10 review) | |

## CONFIRM (looks settled in a later chat, but the user never closed it) — skipped 12-10 12:25; no recommendation existed for these, so "recommended on all" (12:34) left them open

| id | question | why it might be settled |
|---|---|---|
| CQ-18 | **Mil-Mil strike-first abuse + dominant "calm" pattern.** *12-12 user: "No idea what this means, explain."* Explained: striking early earned a big bonus (gameable) and "calm" was almost always the best move. Pick any: 1 bonus caps · 2 ~70% odds cap · 3 Hawks push back after 3 calm moves · 4 mix up rewards · 5 Mor adapts · 6 leave as is. No answer yet. | Later Mil-Mil balance work may have picked some. |
| CQ-21 | *12-13 13:25: probably superseded — the CQ-37 picks are now in the game via CQ-39; confirm and close.* **Which soundtrack track, if any (16 candidates).** *12-12 user: "Refer to previous answer" = listen first via the re-sent links, then pick.* Recommendation: the adaptive bed; #6 long-form aeolian as fallback. | Audition: `https://claude.ai/artifact/TwqUyHvoWmKYQAEwqFNevt`. Claude cannot hear; a human ear picks. |

---

## ANSWERED (newest first; never delete)

| id | question | answered | answer → result |
|---|---|---|---|
| CQ-39 | Music system lab review (placements) | 12-13 13:15 | **"Incorporate the soundtrack into main game and DLC in recommended assignment order"** = approve all lab placements; 13:16 + 13:17: music starts by itself (first tap/key anywhere; at load where the browser allows) and keep the music chip. **BUILT** `musicsys-2026-12-13-1320`: main menu VOID · map R04 · turns R03 · tension R05 · endings R01; DLC calm R02 (incl. Summit) · arms R11 (War Tension ≥40, Hawks, Fleet Rides Out) · strikes/standoff/war R12 · final battle incl. phases R14 · peace ending (Olive Branch/Détente, DLC win) R01 reprise; Nightfall day R04 / night (Reflection, Dawn) R03, key steps by week (no eras in code); Ambush R06, The List R06 slower/lower. Lab cheats NOT in the game. Source `synth-study` `soundtrack/music-system/game/` (build.py) |
| CQ-41 | Menu: wire Edge of the Void into `index.html` on `main`? (reframed after CQ-42) | 12-13 13:10 | **1 Approve** → Claude wires the full-game preview (`synth-study` `soundtrack/music-system/menu-preview/`) into `index.html`, tests, pushes `main` only on the user's OK |
| CQ-42 | (user instruction, given as the CQ-41 answer) Agent file ownership | 12-13 13:08 | **"Remove all ownership. All dev is currently running on you — remove ownership as a concept for agents."** → FILE OWNERSHIP section removed (history kept), SYNC CHECK step 4 dropped, RESUME/DOCKET updated; any Claude worker edits any file incl. `index.html`. ART RULE, push-on-OK, CHANGELOG, never-force-push unchanged. CQ-41 reframed, CQ-06 narrowed (`musicsys-2026-12-13-1308`) |
| CQ-40 | Menu scene concept: which one? | 12-13 12:46 | **4: Edge of the Void** ("edge of the void make it"); user also asked for a sound on it (12-13 12:44) → void throb (R11-style stand-in, layered under R08, follows the void). Built into lab artifact BKtMR4t8PbDJx35DD3FNmk version 1797184082-1b2c (`musicsys-2026-12-13-1248`); concepts page https://claude.ai/artifact/GPw4cYbT4xYMMBw2Mc9eWJ ; before/after + GIF in `soundtrack/music-system/review-menu/` (`synth-study`). Review folds into CQ-39 |
| CQ-38 | Music system build approach | 12-13 01:05 | **1: live WebAudio** ("try this first, I'll see if it sounds right"). Built 12-13 01:17 (`musicsys-2026-12-13-0110`): all 10 picks ported to live synthesis, placements per plan, controls (mute, volume 30% default, Mood auto/manual), cheats (skip turn, pause turns, force mode/state, Nightfall era). Artifact https://claude.ai/artifact/BKtMR4t8PbDJx35DD3FNmk . Review → CQ-39 |
| CQ-37 | Synth lab audition: Pick / No / Maybe on 14 patches | 12-13 00:56 | **Pick (10):** R01 Vangelis brass, R02 tape oscillators, R03 step sequence, R04 phased strings, R05 5/4 pulse, R06 SID chip, R08 Outer Wilds pluck, R11 distorted throb, R12 sidechain drive, R14 supersaw. **No (4):** R07 YM2612 FM, R09 FM bells, R10 industrial drone, R13 SOPHIE. No notes. User: picks are "potential assets to add to game" → CQ-38. Page https://claude.ai/artifact/QixJ9AiMAiT2UXjCQdrkUN, source `soundtrack/synth-lab-audition.html` (`synth-study`) |
| CQ-36 | Synth sound lab: scope for the next chat | 12-13 00:25 | "Ok push all you recommend" → read as option **1: all 14 recipes**. Lab runs in a new chat per RESEARCH-2026-12-13-synths.md §6. If the user meant only the push, the lab chat re-asks. |
| CQ-17 | Text-heavy UI screens: one large illustration each? | 12-13 00:01 | **Approve on all 14** (Rules popup, Choose empire, Leader type, Turn event layout, Before the battle, Final battle where/enemy, Ending, Xenith Glass story scene, Tutorial intro, Arms Race tutorial intro, Achievements, Shop, Scoreboard) → DOCKET 2.6 (plan only; each picture still needs its own BEFORE/after approval per ART RULE). Scope question filed as CQ-35. Review 12-13 00:01 (artifact https://claude.ai/artifact/3SDM8Wvq1wogqhUwSvsW8c, source `review-2026-12-13/cq17-review.html`) |
| CQ-24 | Story writer "Original" label shows Round 3 text | 12-12 23:24 | option 1 ("Rename it AND add a Your first version box") → **BUILT** on `story-writer` `b275fb4`/`a8896c3`, live/index.html `25622d5b575c`; not yet published (CQ-34). Review 12-12 23:24 (artifact https://claude.ai/artifact/JS2aUZaimpiEB9SnYXRozT, source `review-2026-12-12/cq-review.html`) |
| CQ-25 | Do the Word Forge tools work on the published page? | 12-12 23:24 | "All three work" → closed. Review 12-12 23:24 (artifact https://claude.ai/artifact/JS2aUZaimpiEB9SnYXRozT, source `review-2026-12-12/cq-review.html`) |
| CQ-15 | "Failed Mil-Dip: the collapse": what did you mean? | 12-12 23:24 | "Drop it" → dropped. Review 12-12 23:24 (artifact https://claude.ai/artifact/JS2aUZaimpiEB9SnYXRozT, source `review-2026-12-12/cq-review.html`) |
| CQ-30 | Music default on or off? | 12-12 23:24 | "On at low volume, with its own mute" (the recommendation) → applies whenever music is wired in. Review 12-12 23:24 (artifact https://claude.ai/artifact/JS2aUZaimpiEB9SnYXRozT, source `review-2026-12-12/cq-review.html`) |
| CQ-31 | Fix the three flagged tracks before or after picking? | 12-12 23:24 | "After: I pick, then you fix only what I keep". Review 12-12 23:24 (artifact https://claude.ai/artifact/JS2aUZaimpiEB9SnYXRozT, source `review-2026-12-12/cq-review.html`) |
| CQ-27 | Which host is canonical now, and is an itch.io build wanted? GitHub Pages went live 12-10 beside Netlify. | 12-11 13:49 | **Netlify keeps running but its BUILDS ARE PAUSED** — deliberately, to save Netlify credits while the game is under construction. So Netlify serves a FROZEN last deploy and **GitHub Pages is the only host that updates with `main`.** itch.io not asked for; leave it |
| CQ-28 | Did the user stop the Netlify builds? | 12-11 13:49 | **Yes, paused on purpose** (same answer as CQ-27). Not a bug, do not "fix" it, and never re-enable builds without asking |
| CQ-26 | **How should Alex get the live writer?** 3.2 MB, inside an artifact private to one account. | 12-10 12:44 | "Alex needs to be able to access it directly from repo" → **Done, no user step.** `story-writer/live/index.html` is artifact version `1796768413-8663`, byte-verified (sha256 `1293ab817d78`). My earlier claim that a rule blocked this was wrong: artifact `read_file` with `paths` **plural** saves the file to disk rather than printing it, which is how a file this size reaches the repo. Publishing back to the artifact still needs the owning account |
| (pre-CQ) | **Story writer: line order in Quest.** Each choice-then-outcome inline with the extras at the chapter end, or the current order with clearer labels? | 12-09 15:04 (Goofy chat); recorded 12-10 12:42 | **Option 1**: each choice, then its outcome, inline; all extras (aftermath, chronicle, headlines) grouped at the END of the chapter. (Rejected: clearer labels only; both; leave it.) **NOT BUILT** — Alex, DOCKET 3.2. Asked before this file existed, so it has no CQ id |
| CQ-23 | Olive Branch outdated ships: redraw in the Olive native pass, modelled on the approved per-empire ships? | 12-10 12:34 | "Go with recommended on all" → **Yes**: one pass with Olive native option 1 (DOCKET 2.4), before/after first |
| CQ-22 | Add audio to the experiment-only approval rule? | 12-10 12:34 | "Go with recommended on all" → **Yes**: audio follows the ART RULE (nothing enters the game without approval naming the item) |
| CQ-20 | Does the soundtrack work reverse the #8 "sound" rejection? | 12-10 12:34 | "Go with recommended on all" → **Treated as separate**: #8 = sound effects (stays rejected); background music is a separate, still-experimental question (CQ-21 pick pending) |
| CQ-19 | Olive Branch: do the 4 outcomes look different? | 12-10 12:31 (review) | **They DO differ** (shared until the last ~28%: lit Hall of Songs / dimmer hall / red-tinted dark hall / dark hall with "Kessar Summit" banner + ENLIST). The 12-10 12:35 audit was WRONG: it called `AN.player` without `shots:oliveShots()` / `tones` / `pts`, so every frame was the static base. User: **"Change — outdated ships, otherwise looks fine"** → CQ-23. Corrected render script: `art/review-2026-12-10/olive_render.py` |
| CQ-16 | Art preview #10 space background | 12-10 12:31 (review) | **Approve** (lifts the 12-10 00:32 hold). Build queued for Alex; `index.html` is Goofy's until released |
| CQ-07 | 3 new Void-rot colours for the Unmade (`#140a1e` `#3a1a52` `#7a3aa8`, with existing `#c58bff`) | 12-10 12:31 (review) | **Approve** → palette ramp is final (ASSET_ROADMAP §0, T01) |
| CQ-04 | Art preview #2 planets (colony worlds) | 12-10 12:31 (review) | **Approve** → build queued for Alex (needs `index.html`) |
| CQ-03 | Art preview #1 ships (one per empire) | 12-10 12:31 (review) | **Approve** → build queued for Alex (needs `index.html`) |
| CQ-14 | Character-question answers: by class or by backstory? | 12-10 12:25 | User: "I think it's alternating now, isn't it?" Alex checked live `main`: yes. Of 10 questions, 5 swap answer sets by **religion** (`q.ar`) and 5 by **backstory** (`q.ab`); none by class. Lead lines vary by backstory, class or religion (`cqLead`). Settled as built |
| CQ-12 | After Phase 1: art or Story Writer first? | 12-10 12:25 | **Story Writer first** ("I'm working on it") |
| CQ-11 | AI_TOOLKIT previews on the live site | 12-10 12:25 | **Keep** |
| CQ-09 | Can you open `github.com/oms1005/pixelaid`? | 12-10 12:25 | **No — "must have been deleted."** Drop it from AI_TOOLKIT research |
| CQ-08 | Desktop with Claude Code, or phone/cloud only? | 12-10 12:25 | **Has both.** "Feel free to ask for desktop access / Chrome access when you think it beneficial" → standing permission to *ask* |
| CQ-02 | Olive Branch native 720x400: option 1 or 2? | 12-10 12:25 | **Option 1** (same as fleet). Alex builds; experiment only, before/after first. Fold in CQ-23 |
| CQ-01 | Lift the push hold on the empire-bug fix? | 12-10 12:25 | **Yes.** Goofy may push the re-applied fix to `main` once its gate passes; then the user live-checks a Kethari/Celest peace ending + "The Fleet Rides Out" |
| CQ-05 | Upload the earlier Alex chat's zip for the `art` branch | 12-10 12:09 | User uploaded the 12-09 1650 bundle → **`art` branch published** (ysk toolchain + `art/INDEX.md`). The fleet native tool files are not in any surviving zip; the fleet code is live in `index.html` |
| A-12-10-f | README.md upload | 12-10 12:30 (found) | Already done: `main` README == the user's 15,915 B copy |
| A-12-09-c | Addendum 12-09 15:00 Q1-Q3 (12-08 build uploaded? olive portraits? hull-only?) | by 12-09 evening | Q1 superseded (gated builds on `main`); Q2 → CQ-02; Q3 settled (native ysk + fleet done) |
| A-12-10-e | Split of the docket between workers | 12-10 ~12:00 | "I like ur idea" → Goofy holds `index.html` (empire fix, `header()` emp, dead code, viewer bugs); Alex does the Story Writer fixes + DLC pictures (before/afters until release) |
| A-12-10-d | Push the art to `main`? | 12-10 11:27 / 11:50 | Yes after checks → `4512095`, `5d88e0f` |
| A-12-10-c | Art #3 emblems: implement the fixed version? | 12-10 11:50 | "go with what you recommend" → built, `5d88e0f` |
| A-12-10-b | Art #4 buildings, #7 explosions | 12-10 11:21 | "good" → built, `4512095` |
| A-12-10-a | Art #5, #6, #9 build · #8 sound | 12-10 00:32 | #5, #6, #9 implement → built. **#8 REJECTED** (reverses the 12-09 approval) |
| A-12-10-x | Sound default / which sounds / mute button; where the #5/#6 icons go | 12-10 | Sound questions moot (#8 rejected). Icons went on the Systems screens (resources, planet panel, general's upgrades) |
| A-12-09-a | Admin password changed from `1234`? | 12-09 16:26 | Yes |
| A-12-09-b | ysk native redraw; fleet native option 2 | 12-09 16:43 / 19:50 | Approved, ported |
