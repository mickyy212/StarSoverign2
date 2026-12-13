# STAR SOVEREIGN II — DOCKET WORKFLOW (canonical copy; mirrors the user's private doc "Star Sovereign — Docket Workflow")
### 2026-12-10 12:46 (updated) · Claude:Goofy (3.2 annotated) · prior Claude:Alex · excludes the Mil-Mil rewrite (the user is still writing it)

Order: Phase 1 → 2 → 3 (alongside 2) → 4 (one at a time). Owners: **REMOVED 12-13 13:08 (CQ-42)** — all dev runs on Claude; worker names below are history only. **You** = the user still marks user tasks.
Every step: SYNC CHECK · REVIEW FORMAT for anything the user must see · Opus 1–5 + a heads-up if it takes over 4 min · before/afters before art · a GIF if an animation changes · no push without the
user's OK · CHANGELOG + handoff after each step · SYNC CHECK first · new questions go in `CRITICAL_QUESTIONS.md`.

## Phase 1 — Fix the live game
- [ ] 1.1 Re-apply the empire-bug fix on top of `main` (22:20 recipe). **Goofy** (`index.html` claimed 12-10 12:02).
- [x] 1.2 User OK to push (CQ-01): **YES 12-10 12:25.** Goofy pushes after the gate.
- [ ] 1.3 Live-check a Kethari/Celest peace ending + "The Fleet Rides Out". **You.**
- [ ] 1.4 Pass `emp` into `header()`. **Goofy**, same pass.
- [x] 1.5 README.md upload: already on `main` (found 12-10).

## Phase 2 — Art: decide, then port
- [x] 2.1 Answered 12-10 12:31: #1 ships, #2 planets, #10 background, Void-rot colours all **APPROVED**.
- [ ] 2.2 Build #1 ships, #2 planets, #10 background (+ Void-rot palette). **Alex**, once `index.html` is released.
- [ ] 2.3 Port the DLC pictures (approved 12-08) + a racer before/after. **Alex**: before/afters only until release.
- [ ] 2.4 Olive native 720x400, **option 1** (CQ-02, picked 12-10) + redraw its outdated ships (CQ-23). **Alex**, before/after first.
- [ ] 2.6 One large illustration for each of the 14 text-heavy screens (CQ-17 approved 12-13 00:01; list in CQ-17). Turn-event count waits on CQ-35. **Alex** (art), BEFORE/after per screen first; nothing enters `index.html` (Goofy's) without per-item approval.
- [x] 2.5 `art` branch for Goofy: published 12-10 (ysk toolchain + 12-10 main-game art).

## Phase 3 — Fixes
- [ ] 3.1 Ending-viewer bugs: only bug 1 is known (CQ-10). **Goofy** fixes what's in `index.html`.
- [ ] 3.2 Story Writer Quest: line order, "Original" label rename, Word Forge on the published page, Rewrite Raid feel. **Alex, NEXT.**
  - **12-12 23:40:** "Original" → "Round 3" + "Your first version" box **DONE** (CQ-24, `story-writer` `a8896c3`), awaiting publish (CQ-34). Word Forge works live (CQ-25 closed). Left: line order option 1, Rewrite Raid feel (never specified).
  - Bundle is on the new **`story-writer`** branch (Goofy 12-10 12:42); read `story-writer/INDEX.md` first. Line order is **ANSWERED: option 1** (12-09).
  - **`story-writer/live/index.html` is the live writer** (byte-verified; CQ-26 closed 12-10 12:46). Alex is not blocked on access.
  - Still blocked on **CQ-24** ("Original" label) and **CQ-25** (Word Forge live test). "Rewrite Raid feel" was never specified by the user.
  - **Do not rebuild from `build.py`**: it produces `793d`, the live writer is `8663`.
- [ ] 3.3 Delete the dead `R3.detente` `detenteScene()` (~6413). **Goofy**, same pass as 1.1.
- [x] 3.4 AI_TOOLKIT previews: **keep** (CQ-11, 12-10).

## Phase 4 — Bigger builds (one at a time)
- [ ] 4.1 Mil-Mil 7-step plan, mechanics only: no instant death → Thal Readiness → Intel → Hawks vs Keepers → Promises → Arsenal → Summit. Check what already exists first. **Alex**, Opus 5/5.
- [ ] 4.2 Gala effect sizes (the user playtests first). **You → Alex.**
- [ ] 4.3 Mil-Mil DLC art to 8+ (3 blind judges). **Alex.**
- [ ] 4.4 Nightfall staged build: eras → Types 4/5. Owner TBD (CQ-06).
