# STAR SOVEREIGN II — CRITICAL QUESTIONS (canonical, persistent)
### Lives on the `handoff` branch. Started 2026-12-10 12:20 by Claude:Alex at the user's request ("some critical questions were definitely lost").

### Last updated 2026-12-11 ~14:27 by **Claude: Goofy** at CHAT CLOSE — NEW CQ-32 (approve the music demo for the game?). Open story-writer items are still CQ-24 (deferred by the user 12-11) and CQ-25.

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
| CQ-06 | **Nightfall staged build owner: Goofy or Alex?** Decide once `index.html` is released. *(12-10 12:25: user "no idea"; 12:34 "recommended on all" = one owner only — workers propose who when `index.html` is released.)* | 12-10 12:00 | Phase 4.4 | One owner only |
| CQ-10 | **Review the current endings and confirm the ending-viewer bug list.** Only bug 1 is known (the old viewer ran `setup()` once and scrubbed by absolute time, so stateful scenes drifted on seek; fixed in the render rig, not in `ending-viewer.html`). `ending-viewer.html` itself is in no surviving bundle. *(12-10 12:25: "skip for now".)* | 12-10 12:06 | Goofy (viewer bugs) | — |
| CQ-13 | **Fleet DLC result banner "Fire Over the Hegemony"**: you left it open to tweak further (serious, pixelated, smoldering). Any change wanted? *(12-10 12:25: "skip for now".)* | 11-2x (memory) | DLC art | — |
| CQ-15 | **"Failed Mil-Dip: the collapse"**: only the title was filed. What did you mean by it? *(12-10 12:25: "skip for now".)* | 11-2x | DLC ending ideas | — |
| CQ-24 | **Story writer: the "Original" label shows ROUND 3 text, not your earlier DLC text** — which confused you (the T1 headline). (1) rename it to "Round 3" **and** add a "Your first version" box pulled from `DLC_EVENTS`/`DLC_NEWS`/`DLC_NEWS2` in the embedded game, with a **Use this** button (Opus 3/5, ~20 min); (2) rename the label only (Opus 1/5, ~2 min). *Asked 12-08, 12-09 15:04 and 12-11 13:52 (explained in plain words); user 12-11 13:52: "skip for now keep as critical question" — DO NOT ask again until the user raises it; it stays OPEN and keeps appearing in the numbered list.* | 12-08 | DOCKET 3.2 (Alex) | (1) — you were confused by the label twice, so showing both versions fixes the cause, not the symptom |
| CQ-29 | **Should the round-2 audio be committed to the repo?** The nine tracks plus six stem files are **40 MB of mp3**. `src/variants2.py` regenerates them bit-identically, so the repo can stay lean — but then only the artifact can play them, and GitHub Pages (the only live host) cannot. | 12-11 14:16 | whether `soundtrack/audition.html` on Pages can play round 2 | Commit the chosen track(s) only, once you pick — not all 15 files |
| CQ-30 | **Music default on or off, and does it follow the existing sound setting?** Browsers block autoplay, so music must start on a real click; the first menu click is the natural hook. Note preview #8 "sound effects" was rejected 12-10, and CQ-20 settled that music is a separate question. | 12-11 14:16 | any wiring of audio into the game | Default ON at low volume with a persistent mute, but give music its own control, separate from sound effects |
| CQ-31 | **Fix the three flagged measurements before you choose, or after?** #9 choir swings 9.96 (target 1.5–4) and drops near silence mid-loop; #11 march centroid 3206 Hz (target 1800–2600) is bright and thin; #13 unmade leans hard on the sub band. | 12-11 14:16 | round-2 polish | After — pick first, then I fix only what you keep |
| CQ-32 | **Approve the adaptive music demo for the actual game?** The main game plus the recommended mix is playable as an experiment: `https://claude.ai/artifact/PQoP5nPMEgTKTaUQJr3nmj`. Putting it in `index.html` needs your explicit approval naming it (ART/AUDIO RULE). Requires CQ-21 (which bed/track), CQ-29 (commit the audio) and CQ-30 (default on/off) first. Source and rebuild recipe: `soundtrack/demo/` on `main`. | 12-11 14:27 | any audio reaching the game | Decide CQ-21/29/30 first; this is the last gate, not the first |
| CQ-25 | **Do the Word Forge tools work on the published page?** Find a word / Suggest / Deep check are Claude-powered and have never been tried live. Needs you to open the writer and try each one. | 12-08 | DOCKET 3.2 (Alex) | You test; a worker cannot — the artifact is private to one account |

## HOLD (the user said don't ask yet)

| id | question | since |
|---|---|---|
| — | (none; CQ-16 was answered in the 12-10 review) | |

## CONFIRM (looks settled in a later chat, but the user never closed it) — skipped 12-10 12:25; no recommendation existed for these, so "recommended on all" (12:34) left them open

| id | question | why it might be settled |
|---|---|---|
| CQ-17 | **Text-heavy UI screens: one large illustration each?** Open at the end of the 12-07 "DLC work resume" chat. | DLC art rounds may have decided it. |
| CQ-18 | **Strike-first abuse protection + breaking the dominant "calm" play pattern**: which of the numbered options (bonus caps, a ~70% odds cap, Hawks pushback after 3 calm moves, mixing rewards, Mor adapting)? Asked 12-05. | Later Mil-Mil balance work may have picked some. |
| CQ-21 | **Which soundtrack track, if any — now 16 candidates, not 7.** Round 2 (12-11) added nine long-form tracks and an adaptive five-stem bed. Recommendation: the **adaptive bed**, with #6 long-form aeolian as the fallback if one fixed track is wanted; #7 endings, #14 war, #12 discovery. | Round-2 audition page (every track + the working bed + round 1): `https://claude.ai/artifact/TwqUyHvoWmKYQAEwqFNevt`. Round 1 page: `soundtrack/audition.html` on `main`. Claude cannot hear — measurements confirm structure only, a human ear has to pick. |

---

## ANSWERED (newest first; never delete)

| id | question | answered | answer → result |
|---|---|---|---|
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
