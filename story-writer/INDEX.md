# STORY WRITER — QUEST MODE (branch `story-writer`)
### Published 2026-12-10 ~12:40 by **Claude: Goofy** · user ask (12-10 12:38): "Push the story quest to repo Alex doesnt have it"

Netlify deploys `main` only, so nothing on this branch can reach the live site. Same purpose as the `art` branch: make one worker's bundle readable by the other.

## READ THIS BEFORE YOU BUILD
1. **`live/index.html` IS the live writer** — artifact version `1796768413-8663`, pushed 12-10 12:46 by Goofy, verified byte-for-byte
   (3,241,347 B, sha256 `1293ab817d78`, identical to the artifact's own hash). **Start from this file. It is the only authoritative copy
   outside the artifact.** No user step is needed and no account access is needed: `git checkout story-writer` and it is there. (CQ-26 CLOSED.)
2. **Do NOT run `build.py` and publish.** It rebuilds `1796766761-793d`, which is ONE DELTA OLDER than `live/index.html` — a third chat
   edited the artifact after the `quest-2026-12-08/` sources were cut. Publishing a rebuild would wipe that newer work.
3. Treat everything in `quest-2026-12-08/` as **reference only**: useful for reading `quest.js` in isolation, for the tests, and for
   diffing, never as a publish source.
4. **Publishing back to the artifact still needs the account that owns it** (artifacts are per-account). If you are Alex: do the work on
   `live/index.html`, push it to this branch, and say so in the INBOX — Goofy publishes it. If a worker cannot publish, hand the user the
   file and name yourself in the instruction.
5. **NEVER remove the user's saved writing changes** (their explicit rule). Writing is saved online in db collection `mm25`; quest progress in `W.notes.quest`.
   A read-only snapshot is in **`saved-writing/`** (3 docs as of 12-10 12:56) — see its README. Snapshots are append-only: never overwrite one,
   and never write one back into a db unless the user says so in that turn. The artifact's db stays the source of truth.
6. Artifact capabilities are **db, downloads, user, sample** — keep all four on any republish.

> **[12-12 23:40] `live/index.html` now carries the CQ-24 fix (`25622d5b575c`, 3,268,884 B), committed but NOT yet published to the artifact.** See `cq24-2026-12-12/README.md`. Goofy publishes.

## WHERE IT LIVES
- Artifact: https://claude.ai/artifact/EodeQqiDu6iRuPHkYVZkgB
- Slug: `6fc9996b-5ca6-4c66-95a6-20af55c1b9cc` · title "MIL-MIL story writer: Quest" · contract `0.2.109`

## FILES

| file | bytes | sha256-12 | what |
|---|---|---|---|
| `saved-writing/mm25-export-2026-12-10-1256.json` | 14908 | `c7df837d3619` | **The user's saved writing**, db collection `mm25`, 3 docs (`notes`, `turn-01`, `turn-02`), array of {id,v,at}. Read-only snapshot, 12-10 12:56 |
| `saved-writing/README.md` | — | — | what the exports are, the never-remove rule, and the server metadata the export leaves out |
| `live/index.html` | 3241347 | `1293ab817d78` | **THE LIVE WRITER**, artifact version `1796768413-8663`. Start here. Byte-verified against the artifact 12-10 12:46 |
| `quest-2026-12-08/START-HERE-QUEST.md` | 5583 | `133698a1d55a` | handoff for the writer; its UPDATE section is the newest truth |
| `quest-2026-12-08/CHANGELOG-quest-1208.md` | 4022 | `f717ced8ce36` | what Quest mode contains, in detail |
| `quest-2026-12-08/quest.js` | 65836 | `6133bc7a9477` | ALL of Quest mode (campaign, hub, 3-step lines, sessions, Word Forge) |
| `quest-2026-12-08/quest.css` | 16572 | `d2823f47ecb5` | Quest mode styles |
| `quest-2026-12-08/build.py` | 2471 | `b3e0d5171245` | patches app.js + inserts quest.js/css -> index.html. STALE: rebuilds 793d, not live 8663 |
| `quest-2026-12-08/app.js` | 436171 | `005c7a0a063e` | main script of the pre-Quest writer (reference) |
| `quest-2026-12-08/orig.html` | 3109988 | `95238641d038` | the 12-08 writer BEFORE Quest; holds the embedded game + seed JSON (reference) |
| `quest-2026-12-08/t3.py` | 1529 | `db8d3808494d` | Playwright test: panels, read/write/check steps (390x844, network blocked) |
| `quest-2026-12-08/t4.py` | 1099 | `0c0b593e505a` | Playwright test: variant notes |
| `quest-2026-12-08/t6.py` | 1331 | `8e5a16fd678f` | Playwright test: in-game preview with click-through |
| `quest-2026-12-08/NEW-CHAT-PROMPT.txt` | 916 | `7839fff5ea58` | the user's own resume prompt for this work |

## DECISIONS AND OPEN QUESTIONS (DOCKET 3.2)

**ANSWERED by the user 2026-12-09 15:04, in a Goofy chat — recorded nowhere else until now:**
- **Line order in Quest = option 1.** Each choice, then its outcome, inline; all extras (aftermath, chronicle, headlines) grouped at the END of the chapter. *Not yet built.*

**CQ-26 is CLOSED** (12-10 12:46): `live/index.html` is in this branch, so the live writer is reachable from the repo with no user step.

**STILL OPEN (filed as CQ-24, CQ-25 in `CRITICAL_QUESTIONS.md` on the `handoff` branch):**
- **CQ-24** The "Original" label shows ROUND 3 text, not the user's earlier DLC text — this confused them (e.g. the T1 headline). Options offered: (1) rename to "Round 3" + add a "Your first version" box pulled from `DLC_EVENTS`/`DLC_NEWS`/`DLC_NEWS2` in the embedded game, with a **Use this** button (Opus 3/5, ~20 min); (2) rename the label only (Opus 1/5, ~2 min). Asked twice, never answered.
- **CQ-25** The Claude-powered Word Forge tools (Find a word / Suggest / Deep check) are **untested on the published page**. Needs the user to try them live.
- **Rewrite Raid feel** — listed in DOCKET 3.2, never specified by the user.

## THE USER'S T1 OPENING REWRITE (their own words, "Vorhani" fixed)

Kept here because it existed only in chat. 91 words; the feedback given was: aim for ~60, add quote marks, show Ysk's anger rather than telling it, cut "meekly" and "as the proceedings carry on", and lore-check "protect the Thal homeworld" (the original says the Reach was held FOR the Thal). A 66-word version keeping all their beats was suggested and is stored as the `QFIRST` fallback in `quest.js`.

> A week after the last rift closes, Ambassador Rell Tamar lays a four-thousand-line Thal invoice on your floor: emergency border protection, for the forty warships that held your border against the Unmade. Broodmother Ysk holds back a rising anger as she recalls the tens of thousands of Vorrani soldiers who died holding the Reach to protect the Thal homeworld during the Great Galactic War. Did we ask for compensation at Kessar? Ysk questions Tamar. Tamar meekly responds, "You did not," her eyes drifting towards the ground as the proceedings carry on.
