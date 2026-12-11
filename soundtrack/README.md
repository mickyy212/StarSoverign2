# SOUNDTRACK — experimental, NOT wired into the game

## ROUND 2 (12-11) — read `RESEARCH-2026-12-11.md` first
Nine new tracks (2:05–4:45, vs round 1's 21–32 s) plus a five-layer adaptive bed, built from the
12-11 research. Generator: `src/variants2.py` (regenerates bit-identically, fixed seeds).
Metrics: `src/variant2-metrics.json`. Shapes: `src/shapes2.json`.
**Audition page with every track, the working adaptive bed, and round 1 for comparison:**
`https://claude.ai/artifact/TwqUyHvoWmKYQAEwqFNevt`
**The round-2 mp3s are NOT in the repo** (40 MB). They live in the artifact; `python3 src/variants2.py OUTDIR`
rebuilds them. Open question for the user (CQ-29): should the audio be committed so GitHub Pages can play it?
Round 1's seven mp3s remain in `audio/`.

**Status: UNUSED.** Nothing in this folder is referenced by `index.html`,
`ambush.html`, `thelist.html`, `nightfall.html` or any other game file.
Deleting this whole folder would change nothing about how the game plays.

This is background-music exploration only. It is parked here so it is easy to
find and pick up in a later chat.

## ⚠ CONFLICT WITH AN EARLIER DECISION — READ FIRST

Main-game art preview **#8 "sound" was REJECTED by the user on 2026-12-10 00:32**,
reversing an approval from 12-09 22:43. `CRITICAL_QUESTIONS.md` on the `handoff`
branch records the follow-up (`A-12-10-x`) as **"Sound questions moot (#8
rejected)"**.

On 2026-12-10 ~11:25 the user asked for background music research and a synth
melody, and at ~12:10 asked for it to be saved to the repo. That reopens audio —
but it is not clear whether it reverses the #8 rejection or sits beside it.

Best reading, **unconfirmed**: #8 was about **sound effects** in the main game,
while this folder is **background music**, which is a separate question. A later
chat must confirm this with the user rather than assume it. Until then this
folder stays unused.

## Standing rule for this folder

Same rule as art: **no audio goes into the main game without the user's
explicit approval.** Everything here is experiment-only. If a later chat wants
to use a track, it asks first.

## What's in here

| Path | What it is |
|---|---|
| `audition.html` | Self-contained A/B player. Open it in a browser to switch between the seven tracks, see each one's waveform and read its measured numbers. |
| `audio/*.mp3` | The seven candidate loops, 192 kbps. All seamless — they repeat with no click. |
| `src/gen.py` | Generates the original baseline loop (variant 1) and prints its metrics. |
| `src/variants.py` | Generates variants 2–5b. This is the main script — edit the `VARIANTS` list at the bottom to make new ones. |
| `src/build_page.py` | Rebuilds `audition.html` from the metrics + shape JSON. |
| `src/variant-metrics.json` | Measured numbers for every track. |
| `src/shapes.json` | Waveform envelope + spectrum curve per track, used to draw the page. |

Live link (**use this one**):
`https://mickyy212.github.io/StarSoverign2/soundtrack/audition.html`

**Not Netlify.** The user paused Netlify builds on purpose (12-11, saving credits while the game is under
construction), so `starsoverignity.netlify.app` serves a frozen older deploy. GitHub Pages is the only host
that tracks `main`. Never re-enable Netlify builds without asking — see CQ-27/CQ-28 on the `handoff` branch.

Hosted copies of the player (Claude artifacts, Claude: Goofy):
- 12-11, **with a pixel scene, waveform and measured numbers per track**: `https://claude.ai/artifact/N1Fg3vQFWqaqDAWfKBQCuF`
- 12-10, plain player: `https://claude.ai/artifact/YRorYWTHKMzX4791kkb1YY`

## The seven candidates

All share the same melody and are loudness-matched, so comparing them compares
treatment, not tune. Root is A throughout.

| # | Name | BPM | Meter | Mode | Length | Idea |
|---|---|---|---|---|---|---|
| 1 | Current | 72 | 4/4 | aeolian | 26.7s | Baseline — drone, pad, arpeggio, lead |
| 2 | Darker ambient | 60 | 4/4 | aeolian | 32.0s | Arpeggio removed, filter closed, drone forward |
| 3 | Pulse in 7/8 | 96 | 7/8 | aeolian | 26.3s | Kick + offbeat ticks, odd-meter push |
| 4a | Dorian | 72 | 4/4 | dorian | 26.7s | Raised 6th — least bleak |
| 4b | Phrygian | 72 | 4/4 | phrygian | 26.7s | Flat 2nd — most alien |
| 5a | Map / calm | 66 | 4/4 | aeolian | 29.1s | Pairs with 5b, same melody |
| 5b | War / tense | 88 | 4/4 | phrygian | 21.8s | Pulse + soft-saw lead |

**Nothing has been chosen yet.** The user had not picked one when this was
committed.

## Design reference

Two poles were researched before building:

- **Stellaris** (Andreas Waldetoft) deliberately avoided pure ambience — the
  brief was melody and a beat pushing toward the unknown, sometimes in odd time
  signatures. Stated inspirations: Vangelis and Mike Oldfield.
- **Lord of Rigel** and similar 4X ambience — breathy pads, mix pushed far back,
  heavy reverb for depth and distance.
- **Into the Breach**'s composer found that going too quiet backfired: lo-fi
  drones with almost no melody read as *horror*, not strategy.

These tracks aim between the first two, since the game is checked 2–3 times a day
and a pure drone would wear thin.

Sources:
- Stellaris Dev Diary #27 (Music & Sound), Andreas Waldetoft —
  `https://forum.paradoxplaza.com/forum/threads/stellaris-dev-diary-27-music-sound.916337/`
- "How I made Into the Breach's soundtrack", Ben Prunty, PC Gamer —
  `https://www.pcgamer.com/how-i-made-into-the-breachs-soundtrack/`
- Lord of Rigel composition series #2 and #4 (sound design, ambient music) —
  `https://www.indiedb.com/games/lord-of-rigel/features/composition-series-2-sound-design-for-lor`
  `https://www.moddb.com/features/composition-series-4-ambient-music`

## How the music was judged without hearing it

Claude cannot hear. Every track is therefore measured rather than auditioned,
and the numbers below are the actual acceptance criteria. They caught three real
faults during the build: a stereo-widening bug that broke the loop on the right
channel, a 7/8 loop that was too short, and a war track that was harsh and
bass-heavy.

| Metric | What it means | Target |
|---|---|---|
| **Loop join** | Sample step at the loop point | **0.0** — anything else clicks |
| **Spectral centroid** | Where the energy sits | 1800–2600 Hz. Lower = drone-dominated, higher = thin |
| **Band split** | sub / low / mid / high energy % | Sub under ~25%, mid 15–25% |
| **Approx. LUFS** | Perceived loudness | −14 to −16, so it sits under UI sound |
| **Crest factor** | Peak over average, in dB | 12–15 dB. Low = flat and lifeless |
| **Loudness swing** | Max/min short-term RMS across the loop | Above ~1.5, or it fatigues on repeat |
| **Chord roughness** | Plomp–Levelt dissonance of the voicings | Lower = more consonant |

**This is not a substitute for listening.** The numbers confirm a track is
structurally sound and in the right range; they say nothing about whether it is
pleasant. A human ear still has to make the call.

## Regenerating

Needs `numpy`, `scipy`, and `ffmpeg` for the mp3 step.

```bash
cd soundtrack/src
python3 gen.py        # writes the baseline wav + metrics
python3 variants.py   # writes all variant wavs + variant-metrics.json
python3 build_page.py # rebuilds audition.html
```

WAV masters are **not** committed — seven of them is ~33 MB. The scripts
regenerate them bit-identically (fixed RNG seed), and the mp3s here were made
with `ffmpeg -c:a libmp3lame -b:a 192k`.

## If a track is ever chosen

Rough notes, not instructions — approval needed first:

1. Loop it with `<audio loop>`, not a timed restart; the files are built to be
   sample-exact at the join.
2. Browsers block autoplay. Music must start from a real user gesture — the
   first click on the menu is the natural hook.
3. Give the player a volume control and a mute that persists. A 4X game runs for
   long sessions and silent-by-default is a defensible choice.
4. Consider 5a/5b as a pair with a crossfade on war declaration. They share a
   melody specifically so the switch reads as the same world changing mood.
