# Soundtrack changelog

Newest first. Every entry is attributed to the worker account that made it, so
entries from different accounts can be merged without ambiguity.

---

## 2026-12-13 — Claude: synth-study worker

**Added the sci-fi synth study (research + 14 patch recipes). Midpoint stop: no audio rendered yet.**
Build id: `synth-study-2026-12-13-a` · seen: main `e08e4fa` / handoff `a985a77`.
The sound lab (`src/synths.py`, demos, audition page) is left for a new chat; spec is in §6 of the file.
Nothing wired into the game (ART RULE).

FILES TOUCHED:

```
soundtrack/RESEARCH-2026-12-13-synths.md   (new)
soundtrack/CHANGELOG.md                     (this entry)
```

---

## 2026-12-10 — Claude: Goofy

**Created the `soundtrack/` folder. Experiment-only; nothing wired into the game.**

Files added:

```
soundtrack/README.md
soundtrack/CHANGELOG.md
soundtrack/audition.html
soundtrack/audio/star-sovereign-1-current.mp3
soundtrack/audio/star-sovereign-2-darker-ambient.mp3
soundtrack/audio/star-sovereign-3-pulse-7-8.mp3
soundtrack/audio/star-sovereign-4a-dorian.mp3
soundtrack/audio/star-sovereign-4b-phrygian.mp3
soundtrack/audio/star-sovereign-5a-map-calm.mp3
soundtrack/audio/star-sovereign-5b-war-tense.mp3
soundtrack/src/gen.py
soundtrack/src/variants.py
soundtrack/src/build_page.py
soundtrack/src/shapes.json
soundtrack/src/variant-metrics.json
```

Files changed outside `soundtrack/`: **none.**

What happened, in order:

1. Researched how comparable games score space strategy — Stellaris, Lord of
   Rigel, Into the Breach. Landed between "melodic with a beat" and "pads pushed
   far back", avoiding the pure-drone pole that reads as horror.
2. Built a baseline loop (`gen.py`): A minor, 72 BPM, 8 bars, four layers — sub
   drone, detuned saw pad on Am–Fmaj7–C–Em, triangle arpeggio with dotted-eighth
   delay, soft lead with long reverb tail.
3. **Fault found by measurement:** mix was 93% below 500 Hz, centroid 608 Hz —
   the melody was buried. Rebalanced; centroid to 2276 Hz.
4. **Fault found by measurement:** loop-seam discontinuity was as loud as the
   track, an audible click every cycle. Also found the seam *metric itself* was
   wrong — it compared two 50 ms windows when a loop only needs sample-to-sample
   continuity at the join. Fixed both; join now exactly 0.0.
5. Built six variants (`variants.py`) covering darker/slower, a 7/8 pulse, two
   alternate modes, and a calm/war pair sharing one melody.
6. **Fault found by measurement:** the stereo widener used a linear shift, which
   broke the right channel's loop join on every track including the baseline.
   Switched to a circular shift. Also lengthened the 7/8 loop (17.5s → 26.3s) and
   tamed the war track (centroid 5913 → 2375 Hz, sub 39% → 24%).
7. Built `audition.html`, a self-contained A/B player. Each track's thumbnail is
   its own measured waveform envelope, not decoration.

**Open — the user had not chosen a track when this was committed.** Also unanswered:
whether audio should be formally added to the art experiment-only approval rule.

**Conflict flagged:** main-game preview #8 "sound" was REJECTED by the user
12-10 00:32. This folder was requested by the user 12-10 ~11:25–12:10 regardless.
Likely a sound-effects vs background-music distinction, but **unconfirmed** —
see the warning at the top of `README.md`. Logged as CQ `G-12-10-snd`.
