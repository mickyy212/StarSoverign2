# SAVED WRITING — `mm25` exports (READ-ONLY SNAPSHOTS)

The user's writing lives online in db collection **`mm25`** on the artifact
`6fc9996b-5ca6-4c66-95a6-20af55c1b9cc` ("MIL-MIL story writer: Quest").
These files are **snapshots, not the source of truth** — the artifact's db is.

**THE USER'S STANDING RULE: NEVER REMOVE THEIR SAVED WRITING CHANGES.** Treat every file
here as append-only. Never overwrite an export, never "tidy" one, never write one back to
a db without the user saying to in that turn.

Each export is an array of `{id, v, at}`, one entry per doc, sorted by `id`:
- `id` — the doc id (`notes`, `turn-01`, …)
- `v` — the doc's payload, kept **as the stored string**, not re-serialised, so it is
  byte-identical to what the writer saved. Parse it with `JSON.parse` / `json.loads`.
- `at` — the writer's own save timestamp (ms since epoch)

`db_list` also returns `updatedAt` and `version` per doc; those are server metadata, not
the user's writing, and the user asked for `id`/`v`/`at` only. They are recorded below
instead, so nothing is lost.

## EXPORTS

### `mm25-export-2026-12-10-1256.json`
- Taken 2026-12-10 ~12:56 by **Claude: Goofy**, at the user's instruction, for Alex's new
  copy of the writer on Alex's account.
- **Docs: 3** — `notes`, `turn-01`, `turn-02`
- **sha256-12: `c7df837d3619`** (full: `c7df837d36193a70a58233909aabcdedbcdf6210aba7c708e52b7b42e05578e3`)
- File size 14,908 B · sum of `v` lengths 13,383 B · `db_usage` reported 3 docs / 15,402 B
  for the whole db, the difference being ids, timestamps and version metadata.
- Server metadata at the time of the export (not in the JSON):
  | id | updatedAt | version |
  |---|---|---|
  | `notes` | 2026-12-09T00:47:15.986793Z | 99 |
  | `turn-01` | 2026-12-08T21:46:53.050969Z | 66 |
  | `turn-02` | 2026-12-09T00:46:40.493635Z | 4 |
- Verified: every `v` parses as JSON; the array round-trips unchanged; `notes` keeps 13
  rules, 15 turn notes, xp 415 and pet "Gobo"; `turn-01` keeps 3 choices and all 3 `xBy`
  variants (fleet/few/mor); `turn-02` keeps 3 choices. Non-ASCII survived (the ✒ marker,
  "Détente") and so did the escaped quotes inside the rules.
- **Read-only:** the writer artifact was not edited, deleted or republished to take this.
- Written content, for orientation only: `turn-01` "The Bill" and `turn-02` "Thal Ships
  Mass at the Border" are both flagged `old: true`; `notes` carries the user's 13 lore
  rules, their per-turn ✒ TO WRITE list, and the quest state (xp, cards, pet, order).
