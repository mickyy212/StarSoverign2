# Soundtrack changelog

Newest first. Every entry is attributed to the worker account that made it, so
entries from different accounts can be merged without ambiguity.

---

## 2026-12-13 ~00:50 — Claude: synth-lab worker

**Sound lab built: all 14 recipes from RESEARCH-2026-12-13-synths.md rendered, measured and put on one audition page (CQ-36).**
Build id: `synthlab-2026-12-13-0030` · seen: main `e08e4fa` / handoff `6b02fb1` / synth-study `7cf69ff`.
Experiment only; nothing wired into the game (ART RULE). Audio stays out of the repo (CQ-29): the mp3s live only in the
audition artifact https://claude.ai/artifact/QixJ9AiMAiT2UXjCQdrkUN (14 × 20 s, 192 kbps, players at ≈ −16 LUFS).

- `src/synths.py`: 12 new helpers (§6.2) + `r01_vangelis` … `r14_hyperpop`, seeds 101–114, stereo `(N, 2)`, imports variants2.
  Run `python3 synths.py OUTDIR` (≈20 s on 2 cores). Melodies/rhythms generated from mode degrees; nothing transcribed.
- `src/synth-metrics.json`: target, measured, pass/flag per check, native + playback loudness. **17 flags, 3 patches clean
  (R01, R02, R06).** 11 of the flags are magnitude-weighted brightness, which broadband noise (hats, snare noise, hiss,
  9-bit DAC) pulls up hard; the power-weighted centroid is reported beside it.
- Deviations from §5 (also on each card): R05 accents 2+3+3+2 (3+3+2+2 is the Halloween grouping, §6.7); master "glue"
  tanh stage on R02/03/04/06/07/11/12/13; R06's 50 Hz check reads the spectral-flux envelope (the Hilbert envelope peaks at
  beat frequencies); R08 excitation also low-passed 6 kHz; R10 drone up an octave; R11 distortion at 4× oversampling;
  12 Hz DC blocker on all but R14. R13's LUFS and crest targets cannot both pass (needs peaks above 0 dBFS).
- `src/build_synth_page.py` + `synth-lab-audition.html`: REVIEW FORMAT page (player, style line, target-vs-measured table,
  Pick / No / Maybe, note, Copy my answers). The page expects `mp3/` beside it; those files are in the artifact only.

FILES TOUCHED:

```
soundtrack/src/synths.py              (new)
soundtrack/src/synth-metrics.json     (new)
soundtrack/src/build_synth_page.py    (new)
soundtrack/synth-lab-audition.html    (new)
soundtrack/CHANGELOG.md               (this entry)
```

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
