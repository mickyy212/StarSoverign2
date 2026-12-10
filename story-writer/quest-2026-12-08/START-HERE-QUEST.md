# Story writer QUEST MODE: handoff (2026-12-08 16:55 New York)

## UPDATE 2026-12-09 15:00 New York (READ FIRST)
- The live writer is now version 1796768413-8663, which is NEWER than this chat's last publish (1796766761-793d). Another chat changed it after 12-08 16:55.
  => Do NOT rebuild with build.py from orig.html/quest.js: that would wipe the newer work. Pull the live index.html (read_file with paths) and edit that.
- The newest FULL main handoff is star-sovereign-FULL-handoff-2026-12-08b.zip, from the chat "DLC gamified story writer" (12-08 ~22:55). It already covers Quest mode and the sprite normal-map experiment (tools/sprite-normals, URGENT Q5). Use it for all game work.
- RULE (user, keep in every handoff): never put ANY art change into the main game without the user's explicit approval. Art work is experiment-only by default, with before/after shown first.
- Normal-map experiment (detente-relit.mp4): the Vorrani ships light well; the Thal ships come out blotchy when normals are made from the whole scene. The fix is per-ship normal maps. Options are still open (Q5 in the FULL handoff): 1) fix the Thal blotches 2) another ending 3) Rewrite Raid bosses 4) Nightfall scene 5) leave it.

## URGENT QUESTIONS — ALWAYS SHOW BEFORE GITHUB
1. Line order in Quest (still open; ask the user with numbers):
   1) each choice, then its outcome; all extras (aftermath, chronicle, headlines) at the end of the chapter
   2) keep the current order with clearer labels ("The Bill › Choice 1 'Pay it in full' › Outcome")
   3) both
   4) leave it, since the preview makes it clear enough
2. "Original" label: the writer's "Original" is ROUND 3 text, not the user's earlier DLC text. That confused the user (for example the T1 headline). Options offered:
   1) rename the label to "Round 3" and add a "Your first version" box pulled from the older game text (DLC_EVENTS / DLC_NEWS / DLC_NEWS2 in the embedded game), with a Use this button (Opus 3/5, ~20 min)
   2) only rename the label (1/5, ~2 min)
   The user hasn't answered yet.
3. The Claude-powered Word Forge tools (Find a word, Suggest, Deep check) are untested live. Ask the user if they work on the published page.
Note: the game's site/ files are UNCHANGED by all of this work, so there is nothing new to upload to GitHub. No handoff bundle or site zip was attached in this chat.

## Where it lives
- Artifact: https://claude.ai/artifact/EodeQqiDu6iRuPHkYVZkgB (slug 6fc9996b-5ca6-4c66-95a6-20af55c1b9cc), title "MIL-MIL story writer: Quest".
- Capabilities: db, downloads, user, sample. If you republish, keep all four.
- The user's writing is saved online in db collection 'mm25'. Quest progress is saved in W.notes.quest. NEVER remove saved writing changes (the user asked for this explicitly).

## How it's built (files in this folder)
- orig.html = the 12-08 writer BEFORE Quest mode (contains the embedded game and the seed JSON). app.js = its main script.
- quest.js + quest.css = all of Quest mode. build.py patches app.js (adds the tab groups, the Quest tab, the go/render hooks), inserts quest.js before "// boot", appends the CSS and writes index.html.
- To rebuild: `python3 build.py` → index.html → publish_files to the slug with base_version from get_artifact.
- Tests (Playwright, 390x844 phone viewport, network blocked): t3.py (panels and the read/write/check steps), t4.py (variant notes), t6.py (in-game preview with click-through).

## What Quest mode has (see CHANGELOG-quest-1208.md for details)
- A 622-line campaign: 25 turns + Halvane + Ysk + Disaster & rescue + Endings. Every chapter has a boss (mega boss every 5th, final boss on the endings).
- One panel at a time. Hub icon bar: Play / Session / Challenges / Map / Cards / Settings. Each line has 3 steps: 1 Read (Keep / Later / Rewrite) → 2 Write (Word Forge) → 3 Check (notes, then Lock in).
- At the end of a chapter: an in-game style preview, then Confirm or Rewrite later (the chapter goes to the bottom of the queue).
- Live writing notes (qNotes), Pomodoro sessions (15m/30m/1h/3h/6h missions with goals for each block, break quiz), daily weekday events + 3 challenges, a pet buddy, XP and levels, cards.
- Word Forge (Find a word / Suggest / Spelling): free once a day each, then 10 XP.
- Variants: the T1 opening's 3 main-game versions (xBy fleet/few/mor) are grouped, with a note showing the user's first answer with that version's charge swapped in. The user's chat rewrite of the opening is stored as a fallback in QFIRST.
- 👁 Preview in game (reuses the writer's pvPanel/pvSend; the game iframe supports click-through).
- Tabs tidied into 5 groups (Quest, Write, Scenes, Read, World).

## The user's T1 opening rewrite (from chat, with "Vorhani" fixed)
"A week after the last rift closes, Ambassador Rell Tamar lays a four-thousand-line Thal invoice on your floor: emergency border protection, for the forty warships that held your border against the Unmade. Broodmother Ysk holds back a rising anger as she recalls the tens of thousands of Vorrani soldiers who died holding the Reach to protect the Thal homeworld during the Great Galactic War. Did we ask for compensation at Kessar? Ysk questions Tamar. Tamar meekly responds, "You did not," her eyes drifting towards the ground as the proceedings carry on."
Feedback given: 91 words, aim for ~60; add quote marks; show Ysk's anger, don't tell it; cut "meekly" and "as the proceedings carry on"; lore check on "protect the Thal homeworld" (the original says the Reach was held FOR the Thal). Suggested a 66-word version that kept all of their beats.
