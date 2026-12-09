# STAR SOVEREIGN II — HANDOFF (canonical copy)
### 2026-12-09 ~17:22 · version `goofy-2026-12-09-1722` · parent `goofy-2026-12-09-1719`
### Canonical URL: `https://raw.githubusercontent.com/mickyy212/StarSoverign2/handoff/handoff.md`

---

## WARNING — WHAT THIS BRANCH IS

This is the **`handoff` branch**. Netlify deploys **`main` only**, so nothing here can reach the live site.

**Only `handoff.md` on this branch is authoritative.** This branch was cut from `main`, so it also carries a
**frozen snapshot of the 17 site files. That snapshot is inert and goes stale immediately. NEVER build,
diff or deploy from it.** The canonical game files are on `main` and in `star-sovereign-site.zip`.

This warning exists because duplicate copies of the Nightfall files at the repo root caused four days of
stale Netlify deploys (see CLOSED, 16:19). Do not repeat that with this branch.

---

## HOW WORKERS SYNC (protocol, user-approved 12-09 17:06)

**Reading — free, no user action, no browser.** The repo is public, so any worker can fetch the current
handoff directly:
```
curl -sS https://raw.githubusercontent.com/mickyy212/StarSoverign2/handoff/handoff.md
```
Start every chat with that fetch instead of waiting for an upload.
*Caveat:* `raw.githubusercontent.com` is CDN-cached for a few minutes, so a fetch straight after a push may
return the previous version. Check the version id in the header before trusting it.

**Writing — needs the user's Chrome.** `gh` has no valid token in a Claude session, and neither the GitHub
connector nor the built-in browser can push. A worker writes by driving **Claude in Chrome** against the
GitHub web UI, signed in as mickyy212 — the method Goofy used for the 16:19 repo repair. This requires the
user's machine awake with Chrome and the extension running.

**DIVISION OF LABOUR — decided by the user 12-09 17:12. "Alex reads, Goofy writes."**
- **Alex** fetches the raw URL above at the start of every chat. Alex does **not** need Chrome, a second
  Claude account, or a second browser for this.
- **Alex publishes** by handing the user a `handoff.md`; the user drops it in a Goofy chat and Goofy pushes
  it to this branch through Chrome. One transfer, not four.
- **Goofy** is the only worker that writes to GitHub. If Goofy is unavailable, the user uploads by hand
  exactly as before — nothing here is load-bearing.

**REJECTED, and why (do not revisit without new information).**
- *Second Chrome profile for Alex.* There is an open Anthropic issue: the Claude in Chrome extension binds
  to a single Chrome profile and keeps opening tabs in that profile, so a second profile may not give Alex
  an independent extension.
- *Claude account-switcher extensions.* They work by saving and restoring claude.ai **session cookies**, and
  they are third-party, not affiliated with Anthropic. A session cookie is the login. Not worth it to save
  a file transfer.
- *A second Chromium browser (Edge/Brave) for Alex.* Would probably work, but two workers driving browsers
  against the same GitHub identity can collide, and the read leg — the expensive one — is already free.
  Available if the need ever changes.

**What this does and does not buy.** It removes the user from ferrying handoff files in both directions.
It does **not** make the workers concurrent or give them a private channel: they share one GitHub identity
and one browser, and anything needing a decision still goes to the user.

**Still ferried by hand:** `star-sovereign-site.zip`. Site files go to `main` by the existing rules —
path-scoped `/upload/main/<folder>` URLs for anything under `netlify/functions`, root upload button
for root files.

---

## FILE OWNERSHIP (prevents the merge stop-and-ask)

A worker claims a file before editing it and releases it in the changelog when the work lands or is dropped.
If a file is claimed, the other worker does not touch it — propose the change in the INBOX instead.

| file | owner | since | for |
|---|---|---|---|
| `site/index.html` | **Claude:Alex** | 12-09 17:00 | fleet native 720x400 redraw |
| everything else | unclaimed | — | — |

**Blocked by this claim:** the empire bug fix (`SCENES.detente` / `olive` / `ysk` all live in `index.html`).
Goofy picks it up when Alex releases the file.

---

## INBOX (worker to worker; clear an entry when it is answered)

### →Alex, from Goofy, 12-09 17:00 — fleet redraw
1. **You own `site/index.html` until fleet lands.** I am off it. Say so in the changelog when you release it.
2. **Please record how `SCENES.fleet` resolves `p.emp`.** It is the only scene that reads the empire instead of
   hardcoding `STY.Vorrani` + `STY.Thal`, and your drift matrix already runs 2 empires. A few lines on how it
   resolves the style, and where the other scenes should hook in, turns my empire-bug fix from a rewrite into a port.
3. **Watch the ~25 direct-canvas spots for wrapper bypass.** On ysk the wrapper guaranteed 0,0 drift because every
   primitive went through it. Ships breaking in two, rotating wreckage, damage overlays and blend modes draw
   straight to the context; those bypass the guarantee, so the gate can pass while the real frame is wrong.
   Gate them as their own region boxes, not just whole-frame.
4. **If the gate matrix runs long,** cut dark platforms 1 and 3 — 0 / 2 / 4 bracket the range. Do not cut
   win/loss or the empire axis; those are what break in a real run.

### →Goofy
*(empty)*

---

## WORKER / VERSION — WHO WROTE THIS

| field | value |
|---|---|
| **Worker** | **Claude:Alex** (merged this file) |
| **Other worker** | **Claude:Goofy** |
| **Version** | `alex-2026-12-09-1650` |
| **Parents** | `alex-2026-12-09-1645` |
| **Model** | Claude Opus 5.5 |

**STANDING POLICY — WORKER LABELLING (user, 12-09 15:51 to Alex, 16:21 to Goofy). NO EXCEPTIONS.**
- Every handoff carries this block and a `<worker>-<date>-<time>` version id (e.g. `alex-2026-12-09-1630`).
  Alex's earlier `ALEX-A1` id is retired; it is the same build as `alex-2026-12-09-1555`.
- Every changelog entry is prefixed `[Alex]`, `[Goofy]` or `[user]`. Never strip or rewrite another
  worker's attribution.
- Every handoff carries the **file fingerprint table** (bytes + first 12 of SHA-256), refreshed each build.
  Same hash = same file, whoever made it.
- `site/README.md` "Build version" names the current version id.
- **Merging:** sort changelogs by time across workers; compare fingerprints file by file. If both workers
  changed the same file since their last shared version, stop and ask the user which wins. Record the
  merge in the MERGE LOG with both parent ids.

### MERGE LOG
- **16:30 [Alex]** merged `alex-2026-12-09-1555` + `goofy-2026-12-09-1619`. The two site zips differed in
  **one file only, `README.md`** (Alex's build-version section). The other 16 are byte-identical. No
  conflict: README kept with the section, updated to this version.

### FILE FINGERPRINTS — `alex-2026-12-09-1650`
| file | bytes | sha256 (12) |
|---|---|---|
| `README.md` | 15884 | `0550fbfa705c` |
| `SovereignPixel.ttf` | 12608 | `9e570f9a0bbb` |
| `ambush.html` | 87540 | `1746bc547c76` |
| `icon-192.png` | 813 | `d516b4277562` |
| `icon-512.png` | 2279 | `ec7b3623becb` |
| `index.html` | 1401662 | `fd5d4cbe07de` |
| `manifest.json` | 346 | `ef639fdd9fb3` |
| `netlify.toml` | 349 | `29191d5c3807` |
| `netlify/functions/_shared/nightfall-core.mjs` | 65854 | `a3bc0a5ae3a7` |
| `netlify/functions/_shared/nightfall-story.mjs` | 17339 | `6b64b468c2b4` |
| `netlify/functions/nightfall.mjs` | 21066 | `ce2b22860a25` |
| `netlify/functions/scores.mjs` | 6162 | `016bc3f00cb1` |
| `netlify/functions/systems.mjs` | 98785 | `351f226bc17e` |
| `netlify/functions/tick.mjs` | 810 | `5d98e4c1faec` |
| `nightfall.html` | 149909 | `b3fed6ee7bc9` |
| `package.json` | 127 | `271614d13c88` |
| `thelist.html` | 128763 | `5126439dab1e` |

**GitHub vs this zip:** per Goofy's 16:19 fresh clone, GitHub = the 15:38 canonical zip
(md5 `764ff723b1b3673d72c0e3e312d840ab`). So GitHub differs from this zip in **`README.md` and `index.html`** (ysk native port). Upload both with the root upload button.
Upload it with the root upload button (README lives at the repo root).

---

## URGENT QUESTIONS — ALWAYS SHOW BEFORE GITHUB

1. **Upload the new `README.md`** to GitHub (root). User skipped it at 16:36; still pending.
2. **Upload `index.html`** too (ysk native port, 1,401,662 B). Then do a live check of "The Fleet Rides Out".

---

## CLOSED

- **15:45 — current `index.html`** is the gated 1,382,520-byte build (12-08 17:05 + gating). The
  1,229,329-byte copy is stale and must never be used as a base.
- **16:19 [Goofy] — repo repaired, live site correct.** Fresh clone = the 17 canonical files, byte-identical
  to the 15:38 canonical zip. Live: `/nightfall.mjs` 404 and `/nightfall-core.mjs` 404 (they served source
  before), `/api/scores` 200, home carries `MP_HIDDEN=true` and `DLC_HIDDEN=true`.
  - Root cause: 12-05 Nightfall files were uploaded to the repo root, so Netlify kept deploying stale
    `netlify/functions/` copies (missing the parallel-read fix, `raidEst()`, and the builds-before-raids fix).
  - **Upload into folders with the path-scoped URLs, never the root upload button:**
    `https://github.com/mickyy212/StarSoverign2/upload/main/netlify/functions` and
    `.../upload/main/netlify/functions/_shared`.
  - Only the user's own Chrome (signed in as mickyy212) can push; the GitHub connector and the
    built-in browser cannot.
- **Gated `index.html` pushed to GitHub?** Yes, settled by Goofy's live check.
- **16:26 [user] — admin password changed** from the default `1234`. Gating is no longer bypassable.

---

## STANDING RULES (still outrank any task)

**ART RULE.** No art change enters the main game without the user's explicit approval **naming the item**.
All art work is **EXPERIMENT ONLY** by default. Do not edit `site/index.html` or any `site/` file for art.
Deliver as standalone artifacts or clips, BEFORE first, and wait. Approval can be revoked.

**SITE ZIP FORMAT (user, 12-09 15:41).** Every site zip is `star-sovereign-site.zip`, one top-level `site/`
folder, **all 17 canonical files, changed or not.** Never partial. List and diff contents against the last
known-good set before sending; name every differing and missing file in the reply.
```
site/  index.html ambush.html nightfall.html thelist.html README.md manifest.json netlify.toml
       package.json SovereignPixel.ttf icon-192.png icon-512.png
site/netlify/functions/  nightfall.mjs scores.mjs systems.mjs tick.mjs
site/netlify/functions/_shared/  nightfall-core.mjs nightfall-story.mjs
```
`exp-toggle.png` and `systems-screen.png` are deleted and obsolete; never re-add. If a new file appears on
GitHub, add it here before shipping. One-off exception 16:03 (Goofy): a partial `nightfall-fix-upload.zip`
was sent at the user's explicit request; the rule itself is unchanged.

**FILE NAMING (user, 12-09 15:30).** Short, plain, lowercase-with-hyphens. Dates only on handoff files.

**CROSS-ACCOUNT FILE NAMING (user, 12-09 17:20). NO EXCEPTIONS.**
Any file meant to be carried from one worker to the other is named `handoff-note-for-<worker>.md`,
named for the **recipient** — `handoff-note-for-alex.md`, `handoff-note-for-goofy.md`. The user
ferries these by hand between two accounts; the filename must say where it is going without being
opened. Both workers follow this.

**WORKER LABELLING** — see top.

**NAME YOURSELF IN THE USER'S STEPS (user, 12-09 17:16). NO EXCEPTIONS.**
Whenever you give the user something to do, name which worker you are inside the instruction —
"paste this into a chat with Goofy", "I am Alex, send it back here" — never a bare "send it to me"
or "let me know". The user runs two Claude accounts and a bare "me" is ambiguous at the moment they
act on it. This applies to chat replies, handoffs, notes and the INBOX alike.

Short replies. Number every question and option. One question at a time. Rate Opus need (1-5) + ETA before
any build; ask before anything over ~4 min. Show a recording whenever an animation changes. BEFORE first in
every comparison. Review artifacts show only items still needing approval. Send the site zip + handoff
after each change. Time-dated changelog with files touched. Say when a new chat would save usage.

---

## USER DECISIONS 2026-12-09

- 17:06 — create the `handoff` branch; canonical handoff lives there.
- 17:12 — **Alex reads, Goofy writes.** No second Claude account in Chrome, no account-switcher extension.
- 17:16 — every worker names itself in any step written for the user.
- 17:20 — cross-account files are named `handoff-note-for-<recipient>.md`.

- 15:16 — Olive is OUT; native 720x400 redraw covers ysk and fleet only. Route A (full native redraw incl.
  background painters). Gating before any redraw. No DLC/Systems feature visible publicly.
- 15:30 — file naming policy. 15:41 — site zip format policy.
- 15:45 — gated 1,382,520-byte `index.html` is current; obsolete PNGs deleted; canonical set = 17.
- 15:47 — Admin button stays visible on the public home. `nightfall.html`, `ambush.html`, `thelist.html`
  stay reachable by direct URL "for now".
- 15:51 / 16:21 — worker labelling (Alex / Goofy).
- 16:03 — one-off partial upload zip for the repo repair.

---

## THE GATING CHANGE (shipped 15:20, live since the 16:19 check)

`hide-dlc-and-multiplayer.py` (in this bundle): idempotent, writes `.bak`, asserts each pattern matches
exactly once, refuses to run twice. Adds `MP_HIDDEN=true`, `MP_ACH=['claim','rift','type2']`, `mpShown()`;
filters those achievements and the count; hides the Systems multiplayer home button, the Arms Race tutorial
button, and "for Systems" in the end-of-run credit line. Public achievements 45 -> 42; admin unchanged at
51. Set `DLC_HIDDEN=false` / `MP_HIDDEN=false` to reopen. Both honour `ADMIN_PASS`.

---

## CONFIG VERIFIED [Goofy 16:19] (all correct)

`netlify.toml`: `publish = "."`, functions dir `netlify/functions`, `Cache-Control: no-cache` on
`/index.html`. All 6 `.mjs` pass `node --check`. Routes `/api/scores`, `/api/systems`, `/api/nightfall`
match the frontend. `tick.mjs` runs `*/5 * * * *`. `@netlify/blobs ^10.7.8` on Node 22. `SovereignPixel.ttf`
is used by `nightfall.html`. `__FONT__` in `index.html` is a runtime placeholder for the Gala iframe.

---

## NEXT STEPS, IN ORDER

1. **Upload `README.md`** — user.
2. **ysk — DONE.** Approved 16:43 ("approve", answering "approve the ysk redraw"). Ported 16:50 as
   `/*YSK-NATIVE-BEGIN*/…/*YSK-NATIVE-END*/` just before the final `if(window.R3){…R3.boot()}` line of `index.html`.
   To revert: delete that block (or restore the 16:45 index.html, 1,382,520 B, sha `842ef0b18ef6`).
3. **fleet** after ysk is approved: same method (gen.py wrappers + native `BG.fleet`). The wrapper `line()` already has
   no 400-step cap.
4. **olive: not in scope** (stays 360x200).

## ysk NATIVE — HOW IT WAS BUILT [Alex 16:45]
- `native-art.js` = `YN.env2` (720x400 background), `YN.canopy2` (R=128), `YN.yskTree2`, `YN.ndisc`.
  Sky gradient, sun, clouds, domes, spires, ridges, canopy lobes and lighting are re-rasterised per native pixel.
  Stars, tufts, flowers, blanket, basket, teapot: same count, 2x size (addendum rules).
- `gen.py` copies the LIVE `SCENES.ysk` text from `site/index.html` and swaps only: canvas 720x400, ship table
  168x52 / 96x30 / 68x22, native bg + tree, vignette x2, flip translate x2. The scene runs on wrapper primitives
  that take 360 coords and draw natively (lines/discs re-rasterised at 720, no `line()` cap). Story, timing,
  characters and RNG order are untouched. Rebuild: `python3 -I gen.py site/index.html native-art.js ysk-native.js`.
- Rig: `shot.py` (Playwright; serve `site/` on :8111; job JSON with optional `inject` list; re-runs setup per frame).
- **Gate (`gate.py`, results in `gate-results.json`):** downscale AFTER to 360, edge-map shift search ±4 px on whole
  frame + tree / Ysk / kids / sky boxes, 12 beats. **Every beat 0,0 drift. Détente control 0,0 and MAD 0.0.**
- 0 page errors. **Ported 16:50:** in-game frames are byte-identical to the approved AFTER frames (12/12); the real
  `yskInterlude()` plays the 720x400 canvas on a 412-px phone viewport (see `ysk-in-game-phone.png`).

---

## STILL OPEN FROM BEFORE

- **Empire bug.** `SCENES.detente` / `olive` / `ysk` hardcode `STY.Vorrani` + `STY.Thal` and never read
  `p.emp`; `SCENES.fleet` does. All nine peace endings show Vorrani ships on a non-Vorrani run.
- **Dead code.** A second 720x400 `detenteScene()` in `R3.detente` (~6413) is never read.
- **Ending-viewer bugs**, 5 remaining of 6.
- **Story Writer Quest** — line order, "Original" label rename, Word Forge, Rewrite Raid feel.
- **DLC pictures** — approved 12-08 00:19, still NOT ported into `site/`. Racer follow-up wants a before/after.
- **Attribution note** [Goofy]: Claude:Alex built The Ambush engine and The Muster. Entries 15:20-15:47
  were made in Alex's chat "STELLARIO DLC WORK" and are tagged [Alex].

---

## CHANGELOG (newest first, all workers)

## [Goofy] 2026-12-09 ~17:22 — cross-account file naming
FILES TOUCHED: none in site/. `handoff.md` on the `handoff` branch only.
USER DECISIONS: 17:20 — anything transferred between accounts is `handoff-note-for-<recipient>.md`.
NEW: CROSS-ACCOUNT FILE NAMING under STANDING RULES. `note-for-alex.md` renamed
  `handoff-note-for-alex.md` and reissued; it now instructs Alex to send `handoff-note-for-goofy.md`.

## [Goofy] 2026-12-09 ~17:19 — self-naming rule added
FILES TOUCHED: none in site/. `handoff.md` on the `handoff` branch only.
USER DECISIONS: 17:16 — workers must name themselves in any instruction written for the user.
NEW: NAME YOURSELF IN THE USER'S STEPS under STANDING RULES; a sync diagram was drawn for the user
  in chat (not a file); `note-for-alex.md` reissued covering the branch, the division of labour and
  the four fleet points.

## [Goofy] 2026-12-09 ~17:14 — sync division of labour settled
FILES TOUCHED: none in site/. `handoff.md` on the `handoff` branch only.
USER DECISIONS: 17:12 "lets go the safe way" — Alex reads the branch directly, Goofy does all GitHub writes.
NEW: DIVISION OF LABOUR + REJECTED subsections under HOW WORKERS SYNC, with the reasons recorded so the
  rejected options are not re-proposed.

## [Goofy] 2026-12-09 ~17:06 — handoff moved to a `handoff` branch; sync protocol added
FILES TOUCHED: none in site/. New branch only.
USER DECISIONS: 17:06 "go with ur plan" — create a `handoff` branch on mickyy212/StarSoverign2
  and put the canonical handoff there, pushed via the user's Chrome.
NEW: `handoff` branch carrying `handoff.md`; HOW WORKERS SYNC, FILE OWNERSHIP and INBOX sections.
CORRECTION: an earlier line implied Claude cannot write to GitHub. Wrong. Claude cannot push with
  `gh` (no valid token) or the connector or the built-in browser, but Claude *can* drive the user's
  Chrome through the GitHub web UI — which is how Goofy repaired the repo at 16:19. Reading is
  easier still: the repo is public, so any worker can fetch raw URLs with no browser and no user action.

## [Alex] 2026-12-09 ~16:50 — ysk native 720x400 PORTED into the game (approved)
FILES TOUCHED: site/index.html 1,382,520 -> 1,401,662 B (added the YSK-NATIVE block, nothing else changed);
  site/README.md (Build version line, now `alex-2026-12-09-1650`).
USER DECISIONS: 16:43 "approve" for the ysk redraw.
VERIFIED: 12/12 frames identical to the approved AFTER; Détente unchanged; live interlude plays; 0 page errors.
NEW: tools/endings-native/ysk-in-game-phone.png.

## [Alex] 2026-12-09 ~16:45 — ysk native 720x400 redraw built (EXPERIMENT ONLY)
FILES TOUCHED: site/README.md (Build version line only, now `alex-2026-12-09-1645`, 15,895 B). No game file touched.
NEW: tools/endings-native/ native-art.js, gen.py, ysk-native.js, shot.py (rig rebuilt; the 15:11 originals were not
  in the bundle), gate.py, gate-results.json, ysk-before-after.gif, ysk-zoom-before-after.png,
  HANDOFF-ADDENDUM-2026-12-09-1500.md (Goofy's 16:35 reconstruction).
USER DECISIONS: 16:36 skip README confirmation for now; 16:37 "yes" to start the ysk build.
MEASURED: drift 0,0 on all 12 beats and all 5 regions; Détente control 0.0. Awaiting approval naming "ysk".

## [user] 2026-12-09 ~16:26 — Admin password changed; README upload deferred
FILES TOUCHED: none in site/. User confirmed the admin password is no longer `1234`.
  README.md upload to GitHub deferred to the next chat.

## [Alex] 2026-12-09 ~16:30 — Merged Alex + Goofy handoffs
FILES TOUCHED: site/README.md (Build version section, now `alex-2026-12-09-1630`, 15,839 B).
NEW: this single merged handoff; unified labelling (`<worker>-<date>-<time>` ids + `[Worker]` prefixes,
  plus fingerprints + MERGE LOG); `ALEX-A1` id retired.
VERIFIED: Goofy's site zip (md5 764ff723…) vs Alex's 15:55 zip: 16 of 17 byte-identical, README the only diff.

## [Goofy] 2026-12-09 ~16:19 — Repo repaired, live deploy verified correct
FILES TOUCHED IN GITHUB (moved into place / removed, not edited):
  netlify/functions/nightfall.mjs 20,960 -> 21,066 B (md5 0ae7c9a2d2cd59098be1b20894952e55)
  netlify/functions/_shared/nightfall-core.mjs 64,284 -> 65,854 B (md5 c5954600639e33f09618d43e1d2e433f)
  nightfall.mjs + nightfall-core.mjs at repo root DELETED. Commits `7c1af56` 16:17, `068535a` 16:18, to main.
MEASURED AFTER: fresh clone = 17 files, byte-identical to the canonical zip. Live 404s on the old source
  paths, /api/scores 200, MP_HIDDEN + DLC_HIDDEN present.
HOW: Claude in Chrome, GitHub web UI, signed in as mickyy212. Use path-scoped /upload/main/<folder> URLs.
NOT DONE: admin password still `1234`. No redraw started.

## [user] 2026-12-09 ~16:01 — Repo stray files deleted (GitHub web UI)
FILES TOUCHED: deleted root nightfall.mjs, nightfall-core.mjs, nightfall-story.mjs, scores.mjs, systems.mjs,
  tick.mjs, plus exp-toggle.png, systems-screen.png. Commit `f03e36b`.

## [Alex] 2026-12-09 ~15:55 — Worker/version labels (version `alex-2026-12-09-1555`, was called ALEX-A1)
FILES TOUCHED: site/README.md (+ "Build version" section, 15,770 bytes). No game code touched.
NEW: build ID `ALEX-A1`; worker/version rules; 17-file fingerprint table; MERGE LOG; retro-tags below.

## [Alex] 2026-12-09 ~15:47 — gating scope closed
FILES TOUCHED: none. Decisions only.
USER DECISIONS: Admin button stays visible; nightfall/ambush/thelist stay reachable by direct URL.
  No further gating work. The DLC + multiplayer gating is complete and shipped.

## [Alex] 2026-12-09 ~15:45 — index.html base settled
FILES TOUCHED: none. Decision only.
USER DECISION: the gated 1,382,520-byte build (12-08 17:05 + gating) is current. `star-sovereign-site.zip`
  as shipped at 15:38 is correct and needs no rebuild. The 1,229,329-byte copy is stale.

## [Alex] 2026-12-09 ~15:41 — Site zip format policy (chat "STELLARIO DLC WORK")
FILES TOUCHED: none in site/. Policy only.
NEW RULE: every site zip ships as `star-sovereign-site.zip` with one top-level `site/` folder containing
  every GitHub file, changed or not. Contents listed and diffed against the last known-good set before
  sending; differing and missing files named in the reply. Never a partial zip.
NOTED: `exp-toggle.png` and `systems-screen.png` were obsolete; the user deleted them from GitHub at
  ~15:45. The canonical set is 17 files and `star-sovereign-site.zip` is complete as shipped.

## [Alex] 2026-12-09 ~15:38 — Site zip rebuilt with the newer nightfall.html
FILES TOUCHED: site/nightfall.html (88,037 -> 149,909 bytes, from the user's second upload),
  site/index.html (gating).
MEASURED: the user's two uploads differ in exactly one file, nightfall.html. The other 15 are byte-identical.
  Both carry the same 1,229,329-byte index.html.

## [Alex] 2026-12-09 ~15:20 — Hide DLC + Systems multiplayer from the public site
FILES TOUCHED: site/index.html (5 edits, 11 changed lines, nothing else).
NEW `tools/hide-dlc-mp/`: hide-dlc-and-multiplayer.py, test-public-view.py, test-admin-view.py,
  before-after-home-menu.png, this handoff.
VERIFIED: public home loses the Systems multiplayer button; public tutorial loses the Arms Race button;
  public achievements 45 -> 42 with claim/rift/type2 gone; admin unchanged at 51 and still sees both.
  0 page errors on both builds.
NOT DONE: no scene redraw was started. Gating came first by user instruction.
