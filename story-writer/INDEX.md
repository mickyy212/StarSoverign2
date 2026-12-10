# STORY WRITER — QUEST MODE (branch `story-writer`)
### Published 2026-12-10 ~12:40 by **Claude: Goofy** · user ask (12-10 12:38): "Push the story quest to repo Alex doesnt have it"

Netlify deploys `main` only, so nothing on this branch can reach the live site. Same purpose as the `art` branch: make one worker's bundle readable by the other.

## READ THIS BEFORE YOU BUILD
1. **The LIVE writer is artifact version `1796768413-8663`.** The sources here rebuild to `1796766761-793d`, which is ONE DELTA OLDER — a third chat edited the artifact after this bundle was made. **Do NOT run `build.py` and publish: it would wipe that newer work.**
2. Edit the live `index.html` instead (artifact `read_file`/`publish_files`), and treat `orig.html`/`app.js`/`quest.js` here as reference only.
3. **GAP (see CQ-26):** the artifact is private to the account that owns it, so **Alex probably cannot open it**, and its 3.2 MB `index.html` is too large for a worker to move into the repo through chat. Until the user downloads it, the newest writer exists ONLY in the artifact.
4. **NEVER remove the user's saved writing changes** (their explicit rule). Writing is saved online in db collection `mm25`; quest progress in `W.notes.quest`.
5. Artifact capabilities are **db, downloads, user, sample** — keep all four on any republish.

## WHERE IT LIVES
- Artifact: https://claude.ai/artifact/EodeQqiDu6iRuPHkYVZkgB
- Slug: `6fc9996b-5ca6-4c66-95a6-20af55c1b9cc` · title "MIL-MIL story writer: Quest" · contract `0.2.109`

## FILES

| file | bytes | sha256-12 | what |
|---|---|---|---|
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

**STILL OPEN (filed as CQ-24, CQ-25, CQ-26 in `CRITICAL_QUESTIONS.md` on the `handoff` branch):**
- **CQ-24** The "Original" label shows ROUND 3 text, not the user's earlier DLC text — this confused them (e.g. the T1 headline). Options offered: (1) rename to "Round 3" + add a "Your first version" box pulled from `DLC_EVENTS`/`DLC_NEWS`/`DLC_NEWS2` in the embedded game, with a **Use this** button (Opus 3/5, ~20 min); (2) rename the label only (Opus 1/5, ~2 min). Asked twice, never answered.
- **CQ-25** The Claude-powered Word Forge tools (Find a word / Suggest / Deep check) are **untested on the published page**. Needs the user to try them live.
- **CQ-26** How should Alex get the live writer (`1796768413-8663`), given the artifact is private to one account and 3.2 MB is too big to carry through chat?
- **Rewrite Raid feel** — listed in DOCKET 3.2, never specified by the user.

## THE USER'S T1 OPENING REWRITE (their own words, "Vorhani" fixed)

Kept here because it existed only in chat. 91 words; the feedback given was: aim for ~60, add quote marks, show Ysk's anger rather than telling it, cut "meekly" and "as the proceedings carry on", and lore-check "protect the Thal homeworld" (the original says the Reach was held FOR the Thal). A 66-word version keeping all their beats was suggested and is stored as the `QFIRST` fallback in `quest.js`.

> A week after the last rift closes, Ambassador Rell Tamar lays a four-thousand-line Thal invoice on your floor: emergency border protection, for the forty warships that held your border against the Unmade. Broodmother Ysk holds back a rising anger as she recalls the tens of thousands of Vorrani soldiers who died holding the Reach to protect the Thal homeworld during the Great Galactic War. Did we ask for compensation at Kessar? Ysk questions Tamar. Tamar meekly responds, "You did not," her eyes drifting towards the ground as the proceedings carry on.
