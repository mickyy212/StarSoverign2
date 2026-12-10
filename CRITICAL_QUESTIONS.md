# STAR SOVEREIGN II — CRITICAL QUESTIONS (canonical, persistent)
### Lives on the `handoff` branch. Started 2026-12-10 12:20 by Claude:Alex at the user's request ("some critical questions were definitely lost").

### Last updated 2026-12-10 ~12:15 by **Claude: Goofy** — added CQ-20, CQ-21, CQ-22 (soundtrack).

**This file is the only place open questions for the user are stored.** Chat, handoff zips and docs are copies, never the record.

## RULES (both workers, always)
1. **Never delete a question.** When it's answered, move it to ANSWERED with the date, the user's words (short) and what happened.
2. **File every new question here in the same turn you ask it in chat.** Give it the next free `CQ-` number. Numbers are never reused.
3. **Read this file during every SYNC CHECK** (handoff STANDING RULES). If a question touches your task, ask the user before you build.
4. Each question records: when it was asked, who asked, who it blocks, and any recommendation. Status is one of: **OPEN** (ask) ·
   **HOLD** (the user said don't ask yet) · **CONFIRM** (we think it's settled, but the user never said so).
5. When showing the user "current critical questions", show every OPEN and CONFIRM item, numbered by CQ id.

---

## OPEN

| id | question | asked | blocks | recommendation |
|---|---|---|---|---|
| CQ-01 | **Lift the push hold on the empire-bug fix?** Goofy is re-applying it on top of `main` 5d88e0f. Push it once its gate passes? *(README part RESOLVED 12-10: `main` already has the 15,915 B README, byte-identical. The user's 12-10 uploads do NOT contain the `116ca983c927` build, so the re-apply path is the only one.)* Then you live-check a Kethari/Celest peace ending and "The Fleet Rides Out". | 12-09 22:20 (hold) | Goofy (1.1) | Yes, after the gate passes |
| CQ-02 | **Olive Branch native 720x400: option 1** (same as fleet, ~60-75 min) **or option 2** (+ portraits/crowd/broadcast redrawn, ~2 h, mockups first)? Opus 5/5 either way. | 12-09 20:17 | Alex | Option 1 |
| CQ-03 | **Art preview #1 Ships (one per empire):** approve, change or drop? | 12-09 22:43 | Alex | — |
| CQ-04 | **Art preview #2 Planets (colony worlds):** approve, change or drop? | 12-09 22:43 | Alex | — |
| CQ-06 | **Nightfall staged build owner: Goofy or Alex?** Decide once `index.html` is released. | 12-10 12:00 | Phase 4.4 | One owner only |
| CQ-07 | **Approve the 3 new Void-rot colours for the Unmade?** *(LOST: never copied into the handoff; recovered from AI_TOOLKIT/CLAUDE_TASKS.md)* | 12-09 22:43 | art palette | — |
| CQ-08 | **Do you have a desktop with Claude Code (needed for the Pivxel tool), or are sessions phone/cloud only?** *(LOST: recovered)* | 12-09 22:43 | AI_TOOLKIT T-cards | — |
| CQ-09 | **Can you open `github.com/oms1005/pixelaid`?** It wasn't reachable on 12-09. *(LOST: recovered)* | 12-09 22:43 | AI_TOOLKIT research | — |
| CQ-10 | **Review the current endings and confirm the ending-viewer bug list.** Only bug 1 is known (the old viewer ran `setup()` once and scrubbed by absolute time, so stateful scenes drifted on seek; fixed in the render rig, not in `ending-viewer.html`). `ending-viewer.html` itself is in no surviving bundle. Alex's 12-10 audit of the live endings is in the handoff CHANGELOG (12:35). Please say which other viewer bugs you remember, or let them drop. | 12-10 12:06 | Goofy (viewer bugs) | — |
| CQ-19 | **Olive Branch: do the 4 outcomes (ok/fail × alive/dead) look different on screen?** The 12-10 audit rendered them pixel-identical across all 25 sampled frames (only the no-Olive fleet variants differ). The 12-04 work gave them distinct grades. Is that a lost change, or do they differ only in dialogue? | 12-10 12:35 | Goofy / Alex | Alex checks the 12-04 grade code |
| CQ-11 | **`AI_TOOLKIT/` previews are served on the live site** (Netlify publishes `main`). Keep them, or move them off `main`? | 12-10 11:55 | — | Keep (repo is public anyway) |
| CQ-12 | **After Phase 1: Phase 2 art first, or Story Writer Quest fixes first** (these help your rewrite)? | 12-10 11:55 | Alex | Story Writer first |
| CQ-13 | **Fleet DLC result banner "Fire Over the Hegemony"**: you left it open to tweak further (serious, pixelated, smoldering). Any change wanted? | 11-2x (memory) | DLC art | — |
| CQ-14 | **Character-question answer choices: vary by class or by backstory?** Still being decided as of 11-28. | 11-28 | Mil-Mil player-story | — |
| CQ-15 | **"Failed Mil-Dip: the collapse"**: only the title was filed. What did you mean by it? | 11-2x | DLC ending ideas | — |

## HOLD (the user said don't ask yet)

| id | question | since |
|---|---|---|
| CQ-16 | **Art preview #10 Space background:** approve, change or drop? | 12-10 00:32 "hold off" |

## CONFIRM (looks settled in a later chat, but the user never closed it)

| id | question | why it might be settled |
|---|---|---|
| CQ-17 | **Text-heavy UI screens: one large illustration each?** Open at the end of the 12-07 "DLC work resume" chat. | DLC art rounds may have decided it. |
| CQ-18 | **Strike-first abuse protection + breaking the dominant "calm" play pattern**: which of the numbered options (bonus caps, a ~70% odds cap, Hawks pushback after 3 calm moves, mixing rewards, Mor adapting)? Asked 12-05. | Later Mil-Mil balance work may have picked some. |
| CQ-20 | **Does the 12-10 soundtrack work reverse the #8 "sound" rejection (A-12-10-a, 12-10 00:32)?** The user asked Goofy for background-music research and a synth melody at 11:25 on 12-10, then asked for it saved to the repo at 12:10 — after that rejection. Best reading: #8 was **sound effects**, this is **background music**, so they are separate questions. **Unconfirmed — ask before any audio touches the game.** | Goofy recommends treating them as separate. Work is parked unused in `soundtrack/` on `main`; no game file references it. |
| CQ-21 | **Which of the seven soundtrack candidates, if any?** 1 Current · 2 Darker ambient · 3 Pulse in 7/8 · 4a Dorian · 4b Phrygian · 5a Map-calm + 5b War-tense (a pair). Asked by Goofy 12-10 11:33; the user asked for all seven as samples and had not chosen when the work was saved. | Audition page: `soundtrack/audition.html` on `main`. Claude cannot hear — the measurements confirm structure only, a human ear has to pick. |
| CQ-22 | **Should audio be added to the art experiment-only approval rule?** Goofy offered this twice on 12-10 (11:33, 12:00); unanswered both times. Goofy has applied it to `soundtrack/` anyway as the safe default. | Recommend yes, so it is explicit rather than assumed. |

---

## ANSWERED (newest first; never delete)

| id | question | answered | answer → result |
|---|---|---|---|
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
