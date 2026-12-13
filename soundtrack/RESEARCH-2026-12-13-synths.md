# Sci-fi synth study — 2026-12-13 (Claude: synth-study worker)

Commissioned by the user: a fairly extensive study of sci-fi synth sound design across three scenes,
turned into patch recipes that `numpy`/`scipy` can render (fixed seeds, no samples, no paid tools, no keys).
**This builds on `RESEARCH-2026-12-11.md` and doesn't repeat it.** That file already covers Stellaris,
CS-80 basics, loop fatigue, loop joins, adaptive stems and Into the Breach.

**Status: research and recipes only (midpoint).** The user asked to stop here so a new chat can do
the sound lab: `src/synths.py`, a 15–30 s demo per recipe, measurements, and one review-format audition page.
See §6 for the lab spec. **ART RULE applies: nothing in this file goes into the game.**

25 web searches. Sources are at the end. In each scene section, the lines marked *Synthesis* are my
own analysis built from the sourced facts, not claims taken from a source.

---

## 0. What this adds to 12-11
- Ring modulation, ribbon pitch-bend and the Lexicon-224-style hall as *separate* Vangelis tools (12-11 used the brass filter envelope only).
- Five more 1970s–80s schools: Radiophonic tape work, Berlin School sequencing, Jarre's phased string machine, Carpenter's 5/4 minimalism and Carlos's orchestra-plus-digital hybrid.
- Sound-chip synthesis (SID, YM2612) as recipes rather than as a "retro" label.
- Modern game scores: Mass Effect, Deus Ex HR, Homeworld, FTL, Hyper Light Drifter, Cyberpunk 2077, Outer Wilds, Signalis, Starfield and Hotline Miami.
- Hyperpop, digicore and darksynth, which are new to this repo.
- **Stereo width and clipping metrics.** `variants2.measure()` is mono-only, so the lab must add these (§6).

---

## 1. Scene 1 — classic sci-fi film and TV

### Vangelis (Blade Runner, 1982)
- The CS-80 was polyphonic and played through velocity, aftertouch and a ribbon controller. The famous brass is a simple patch: performance and heavy reverb do most of the work. The reverb was a Lexicon 224, used from 1980.
- Blade Runner wasn't only the CS-80. A Roland VP-330 played the strings and a Fender Rhodes the electric piano. Gear lists also name the Prophet 10, Jupiter 4, SH-09 and Minimoog.
- The CS-80's ring modulator is part of its signature, and the big hall reverb is what made it sound huge.
- A useful warning from an FM recreation: there is a sweet spot for modulation index, and a few steps past it the illusion breaks and the ear hears "artificial".
- *Synthesis:* it reads as sci-fi because of **per-note instability** (bend, swell, velocity-dependent brightness) inside a **space far larger than the instrument**. It dates when the same patch is played with every note at the same velocity and no bend.

### Wendy Carlos (Tron, 1982)
- The Tron score mixed an analog Moog with a digital Crumar GDS (one of only ten made), alongside the London Philharmonic.
- The Moog gave the fat, chorus-like sounds. The GDS made complex timbres and the drones, and it carried the darker cues.
- Carlos used synth to add colour, to double orchestral lines, and to patch orchestral mistakes.
- *Synthesis:* the hybrid works when the synth adds a timbre the orchestra **can't** make (complex inharmonic drones), not when it imitates strings.

### BBC Radiophonic Workshop / Delia Derbyshire
- The Workshop built its sounds from borrowed BBC test oscillators and tape: splicing, varispeed, reversing and tape echo.
- The 1963 theme came from a plucked string, 12 oscillators and heavy tape manipulation, assembled on three tape machines running in sync.
- Grainer gave Derbyshire one sheet: a bassline, a melody, and mood words such as "wind bubble" and "cloud".
- *Synthesis:* the look is **pure waveforms (sine and triangle) with no filter sweeps**. All the motion comes from tape artifacts: wow, echo and reversal. It is mono and band-limited.

### Tangerine Dream / Berlin School
- The Berlin School sound came from the Moog sequencer: a chugging eighth-note pattern first heard on *Phaedra* (1974).
- *Synthesis:* the standard technique is a short looping step sequence with **hand-moved filter cutoff and resonance**, so the pattern stays the same while its timbre evolves over minutes. This is why Mass Effect used it (scene 2).

### Jean-Michel Jarre (Oxygène, 1976)
- The rig: EMS VCS3 and Synthi AKS, ARP 2600, Eminent string ensemble, RMI, Farfisa, Mellotron and a Korg Mini Pops rhythm machine.
- The signature swirl is the Eminent's string pad through an Electro-Harmonix Small Stone phaser. Jarre added generous echo to the VCS3 effects.
- He stacked two or three copies of a sound, each with different phasing.
- For the 2007 re-recording, two Revox tape machines used as delays were, by his estimate, 40–50% of the sound.
- He taped down rhythm-preset buttons so two presets played at once. Part IV mixed Slow Rock with Rock.

### John Carpenter
- The *Halloween* theme is in 5/4, accented 3+3+2+2.
- His gear included the Prophet-5 and Prophet-10, plus an Elka.
- The guiding note was "fewer notes": simple, synth-driven themes.
- *Synthesis:* a single dry ostinato, an odd-meter accent pattern and a sustained low swell. The menace comes from **restraint and repetition**, not from timbre.

### Scene 1 summary

| Trait | Values |
|---|---|
| Synth types | Polyphonic analog (CS-80, Prophet), string machine, modular plus sequencer, test oscillators plus tape, early digital (GDS) |
| Oscillator / filter / FX | 2× detuned saw → 12 dB LP with per-note envelope · ring mod · phaser on strings · tape echo · huge hall |
| Tempos | 50–70 (Vangelis, Jarre pads) · 100–130 (Berlin sequences, Jarre rhythm) · fast 8ths at 120–140 in 5/4 (Carpenter) |
| Modes | Aeolian, dorian, blues-minor lead lines (Vangelis), phrygian (Carpenter) |
| Rhythm | Sequenced 8ths; odd meter; rubato pads with no grid |
| Mix | Moderate loudness (wide dynamics, high crest); dark to mid brightness; mono or narrow sources made wide by reverb or phaser |
| Reads as sci-fi | Pitch and brightness instability, inharmonic colour (ring mod, GDS drones), the space |
| Reads as dated | Stock preset with fixed velocity, chorus on everything, General-MIDI-like strings |
| Reads as AI-generic | Cinematic pad + arpeggio + reverb with no per-note expression and symmetric 8-bar phrases |

---

## 2. Scene 2 — video games, classic to modern

### Sound chips
- **SID (C64):** three voices; triangle, saw, variable-width pulse and noise; ring mod and sync; one 12 dB/oct multimode filter. The 6581's filter is far off-spec, and that imperfection is the sound. Fast arpeggios fake chords.
- Rob Hubbard used ring mod for metallic tones and an LFO on volume to make notes flutter.
- **YM2612 (Mega Drive / Genesis):** six channels, four sine operators each, eight algorithms, self-feedback on operator 1, one sine LFO, and per-channel pan (left, right or centre only).
- The YM2612's low-volume distortion became part of the sound: some early games were written around it and sound too quiet on later hardware.
- **OPL (AdLib):** not searched separately. Treat it as a 2-operator cousin of R07.

### Mass Effect (Jack Wall, Sam Hulick)
- Casey Hudson's brief: "80s sci-fi" — Tangerine Dream, Vangelis, Blade Runner, not Star Wars.
- ME1 was mostly synth, using Moog and other analog synths and many arpeggiated synths. ME2 added more orchestra.
- Hulick didn't own a real CS-80 or Moog. He used Arturia's CS-80V, Moog Modular V and Minimoog V.

### Deus Ex: Human Revolution (Michael McCann)
- The score focused on ambience and three-layer compositions rather than character themes.
- Early direction was darker electronic influences, with traditional forms reshaped by technology. Influences included Vangelis, Trent Reznor and John Carpenter.

### Homeworld (Paul Ruskay)
- Ruskay built the 1999 score in MIDI-only Cakewalk, triggering external synth and sampler modules. That combination of modules gave it its sound.
- It is an ambient electronic style with Indian influences, and Homeworld 3 returns to the big ambient synth score.

### FTL (Ben Prunty)
- The score pairs lonely, echoing synth bells, sparse chords, warm leads and chip-like blips.
- Every track has an Explore and a Battle version, layered in sync, with percussion added for battle.

### Hyper Light Drifter (Disasterpeace)
- Vreeland found that his piano themes sounded overwrought once moved to synths, so he cut a 16-bar theme down to three chords.

### Cyberpunk 2077 (Przybyłowicz, Adamczyk, Leonard-Morgan)
- The musical "DNA" is analog synths, distortion in every form, strong beats, and still more distortion.
- The team chose to avoid the obvious 1980s image of cyberpunk music.

### Outer Wilds (Andrew Prahlow) — **the user's favourite reference (12-13)**
- The "backpacking in space" pitch led to banjo, guitar and harmonica for the home area.
- The banjo theme recurs as a reminder of home wherever the player is.
- The score moves through folk, post-rock, ambient, electronic and cinematic, with reversed electronics and 1980s-style synth shots.
- *Synthesis:* the sci-fi reading comes from **contrast**: an intimate acoustic pluck inside an enormous synthetic space. This is the opposite of the scene-1 approach, which puts synthetic tone into natural reverb.

### Signalis (1000 Eyes, Cicada Sirens)
- The soundscape is mostly layered industrial drones, distant machinery and clicking drive heads, in the manner of Silent Hill.
- One contributor says u-he Podolski carried much of the soundtrack, with drums from glitch sample packs and the PO-32.

### Starfield (Inon Zur)
- In many cues, electronic and sound-design elements make up 50–70% of the score. Sometimes the orchestra accompanies while a synth carries the melody.

### Hotline Miami
- M|O|O|N's tracks are rooted in French electro and house, with emotional pads over pared-down 8- or 16-bar vamps.

### Scene 2 summary

| Trait | Values |
|---|---|
| Synth types | Sound chips (SID, YM2612) · VA emulations of 1980s analog (ME) · soft-synth design (Podolski) · hybrid orchestra and synth (Starfield) · acoustic plus synth (Outer Wilds) |
| Oscillator / filter / FX | Pulse PWM with resonant 12 dB filter (SID) · 4-op FM with feedback (YM2612) · resonant ladder sequences · multi-stage distortion (CP2077) · bells with ping-pong delay (FTL) · comb or noise industrial layers (Signalis) |
| Tempos | 60–80 explore and ambient · 110–125 battle and sequenced · 125–150 chip and action |
| Modes | Aeolian, dorian (exploration), phrygian (combat, cyberpunk), lydian (wonder), mixolydian or major (home, Outer Wilds) |
| Rhythm | Layered arpeggios at different rates (ME) · 50 Hz frame-rate arpeggio (SID) · explore/battle percussion layers |
| Mix | Chip: mono or hard-panned, compressed, bright · modern scores: wide, dynamic, −16 to −20 LUFS-ish · CP2077: dense and loud |
| Reads as sci-fi | Inharmonic bells, machine textures, an acoustic element in a synthetic space, motion layered on motion |
| Reads as dated | Chip timbres without chip limits (they sound like a cheap preset), General MIDI orchestra, unmodulated pads |
| Reads as AI-generic | "Epic hybrid trailer": braam + ostinato strings + riser, everything wide, no silence |

---

## 3. Scene 3 — hyperpop, digicore and darksynth

### SOPHIE
- Her main instrument was the Elektron Monomachine. She described it as raw waveforms she could push into shapes and materials, like a sculpting machine.
- She synthesized ideas for latex, balloons and bubbles, and built sounds from scratch to imitate physical materials.
- Her metallic plucks often use comb filtering.

### PC Music / A. G. Cook
- The early "bubblegum bass" sound: synthetic pitched-up vocals and glitchy DAW synths.
- It drew on hardstyle tempos, trance melodies and happy-hardcore euphoria, plus pitched vocals and layered discordant sounds.
- Cook found that pushing supersaw detune to the maximum produces beautiful chords, and he built "Stargon" around that idea.

### 100 gecs / hyperpop generally
- Digital clipping is used deliberately, and tracks escalate into pure distortion.
- Hyperpop is defined by brash synths, heavy compression and distortion, and metallic percussion.
- Producers distort an 808 for presence, and for hyperpop they push it through a guitar-amp simulation.

### Charli XCX — *Brat* (2024)
- Charli described a small set of sounds giving a "very loud and bold" minimalism.
- The synth on one track changes dramatically on every chord.
- Finn Keane described the target as slick and shiny but also messy and chaotic.

### Digicore and glitchcore
- Digicore uses heavy autotune and leans into imperfection.
- Glitchcore uses stutters, pitch shifts, fragments and sudden silences, where a cut can work like a snare hit.

### Darksynth (the bridge back to scene 1)
- Perturbator and Carpenter Brut are the core acts. Darksynth descends from John Carpenter and Goblin scores, and leans on sidechain compression.
- Synthwave sits around 85–110 BPM, with kick on 1 and 3, snare on 2 and 4, a big snare reverb, and sidechained bass.
- Synthwave bass is mono, saturated and usually sidechained.

### Scene 3 summary

| Trait | Values |
|---|---|
| Synth types | Digital, FM and wavetable (Monomachine) · supersaw · sine 808 · VA saw bass and leads |
| Oscillator / filter / FX | Pitch-envelope sine "material" hits · comb filter · max-detune supersaw · amp-sim and hard clip · bitcrush and SR-reduce · stutter edits · sidechain |
| Tempos | 130–170 hyperpop (hardstyle and happy-hardcore lineage) · 85–125 synthwave and darksynth |
| Modes | Major and lydian (bubblegum), aeolian and phrygian (darksynth), chromatic glitch |
| Rhythm | Swung trap 16ths, retriggers, silence as a hit · four-on-the-floor plus gated snare (darksynth) |
| Mix | Loudest of the three scenes (−6 to −10 LUFS), low crest, very bright, very wide supersaws, mono sub |
| Reads as sci-fi | Material-modelled timbres no instrument makes · extreme dynamic contrasts · "posthuman" pitch-shifted voice |
| Reads as dated | 2015 SoundCloud-preset supersaw with no detune motion · stock gated snare without irony |
| Reads as AI-generic | Glossy, mid-loud, safe: sidechain + supersaw + clap at −9 LUFS with no clipping, no silence and no "wrong" sound |

---

## 4. The common thread: what makes a patch read as sci-fi, dated or AI-generic

*Synthesis across all three scenes. This is the checklist the lab should score against.*

1. **Something must be unstable.** Pitch bend or drift, a brightness swell, tape wow, an evolving filter, PWM. A static timbre reads as preset (dated) or default (AI-generic).
2. **Something must be inharmonic or "material".** Ring mod, high-ratio FM, comb resonance, machine noise. Pure harmonic saw pads alone read as generic synthwave.
3. **There must be a scale contrast.** A dry intimate element next to a vast space (Vangelis's dry CS-80 in a Lexicon hall, Outer Wilds' banjo in the void, SOPHIE's dry hits next to one huge gesture).
4. **Rhythm must have one irregularity.** Odd meter (Carpenter 5/4), polyrhythmic arpeggio layers (ME), stutters or silences (glitchcore).
5. **Every scene has a loudness and crest signature,** and a demo that misses it reads wrong even if the timbre is right. Scene 1 is dynamic, scene 2 is moderate, and hyperpop is crushed and clipped on purpose.
6. **Markers of the AI-generic look:** every element equally wide, equally reverbed and equally loud; symmetric 4- and 8-bar phrases; a quantized grid with no human timing; no silence; no "wrong" sound. Recipes below set at least one deliberate counter to each.

---

## 5. Patch recipes (14)

Common to all recipes: SR 44100, root A (A3 = 220 Hz, `ROOT_MIDI = 57`), modes from `variants2.MODES`. Each demo is 20 s
unless stated. **Melodies must be newly generated from mode degrees with a fixed seed.** Never transcribe or
approximate a reference melody, bassline or rhythm hook. Cents (ct) are hundredths of a semitone.
"Dur" means note duration.

**Target metrics.** The targets are **my estimates of each reference style's character**. I could not measure
the original recordings (no downloads, and I can't hear). Treat a miss as a flag to inspect, not as proof the patch is wrong.
- Centroid: magnitude-weighted, same formula as `variants2.measure()`.
- LUFS: the existing approximate LUFS (60 Hz high-pass proxy, not true K-weighting), measured on the native render before any normalization.
- Crest: peak over RMS, in dB.
- Width: RMS(S)/RMS(M), where M = (L+R)/2 and S = (L−R)/2. Mono = 0; uncorrelated = 1.

### R01 — Ribbon brass + ring-mod bell *(Vangelis)*
- **Osc:** 2× saw, ±7 ct; sub sine −12 st at −12 dB.
- **Filter:** 2-pole LP, Q 0.9. Cutoff 400 Hz + env (2400 Hz × velocity), velocity seeded in 0.6–1.0. Filter ADSR: A 0.35 s, D 1.2 s, S 0.35, R 1.8 s.
- **Aftertouch swell:** cutoff +600 Hz, ramped from 40% to 80% of the note's duration.
- **Ribbon:** every third note glides down 1 semitone over its last 250 ms.
- **Vibrato:** 5.2 Hz, 0→12 ct, delayed 0.6 s.
- **Ring-mod bell (phrase starts only):** sin(f) × sin(2.76f). Amp: A 2 ms, exponential decay τ 0.6 s. −10 dB.
- **FX:** `circ_reverb` decay 4.5 s, mix 0.45, pre-delay 40 ms. No chorus.
- **Music:** 60 BPM, 4/4, aeolian, notes 2–4 beats long, rubato ±40 ms.
- **Targets:** centroid 1100–1700 Hz · LUFS −18 to −15 · crest 13–17 dB · width 0.35–0.60 · loudness swing ≥ 2.5.

### R02 — Tape-oscillator lead + anapest bass *(BBC Radiophonic Workshop)*
- **Lead:** additive sine partials 1–6, amplitudes 1, .35, .2, .1, .06, .03. No filter envelope.
- **Tape wow:** random-walk pitch ±15 ct, low-passed at 0.3 Hz.
- **Flutter:** 6 Hz, ±3 ct.
- **Bass:** Karplus–Strong pluck (loop gain 0.996) in a short-short-long rhythm, which is deliberately *not* the 1963 gallop.
- **Tape echo:** dotted-8th, feedback 0.55, LP 3 kHz inside the loop.
- **"Wind bubble":** white noise → band-pass, Q 8, centre 300→2500 Hz swept by a 0.15 Hz sine. −18 dB.
- **Reverse:** one reversed reverb tail before every fourth downbeat.
- **Master:** HP 60 Hz, LP 9 kHz (tape bandwidth). Mono.
- **Music:** 132 BPM, 4/4, aeolian.
- **Targets:** centroid 900–1500 Hz · LUFS −17 to −14 · crest 12–16 dB · width 0.00–0.15 · high_pct (2–8 kHz) < 4%.

### R03 — Evolving step sequence + polyrhythm arp *(Tangerine Dream → Mass Effect)*
- **Sequence:** 16 steps of 8ths, notes from {1, 5, 8, ♭7} across 2 octaves. Saw + 25% pulse.
- **Filter:** 4-pole ladder LP, Q 2.5. Cutoff 350 Hz + env 1800 Hz, D 90 ms.
- **Accents:** steps 1, 7 and 11 get +4 dB and +600 Hz cutoff.
- **Hand on the knob:** cutoff LFO 0.05 Hz, ±40%.
- **Second arp:** square, 1/16ths, a 3-note cycle over a 4-step grid. 3/16 delay, feedback 0.4. Panned ±0.6, alternating.
- **Pad:** 2× saw ±10 ct, LP 1.2 kHz, A 1.5 s.
- **Music:** 116 BPM, aeolian.
- **Targets:** centroid 1400–2200 Hz · LUFS −16 to −13 · crest 11–14 dB · width 0.30–0.55 · loudness swing 1.3–2.0.

### R04 — Phased string ensemble + double-preset rhythm *(Jarre)*
- **Divide-down strings:** saw at f and 2f (8' + 4').
- **Ensemble:** 3 modulated delays at 7 ms base, depths 1.5, 2.0 and 2.5 ms, rates 0.6, 0.9 and 6.0 Hz. Fixed LP 3.5 kHz. A 0.6 s, R 1.5 s.
- **Phaser:** 4 allpass stages, notch swept 200–1600 Hz at 0.25 Hz, feedback 0.5, mix 0.5. Two layers with different phaser phase (0° and 120°), panned ±0.7.
- **Rhythm:** two simple machine patterns overlaid (sine-drop kick, filtered-noise hat, rimshot click), quiet.
- **Echo:** 375 ms, feedback 0.45, on a VCS3-style noise sweep effect.
- **Music:** 98 BPM, dorian.
- **Targets:** centroid 1500–2400 Hz · LUFS −17 to −14 · crest 12–15 dB · width 0.45–0.75 · notch motion: std/mean of 200–1600 Hz band energy across 0.5 s windows ≥ 0.15.

### R05 — 5/4 pulse, fewer notes *(Carpenter)*
- **Ostinato:** 50% pulse → LP 2.5 kHz. Amp A 2 ms, D 180 ms, S 0. 8ths in 5/4, accents 3+3+2+2.
- **Melody rule:** at most 3 distinct pitches per 4-bar phrase.
- **Drone:** 2× saw ±5 ct, root. Poly-mod: osc B → cutoff, depth 300 Hz. Swells every 2 bars.
- **Stab:** saw-saw brass stab every 4 bars, filter env D 120 ms.
- **FX:** plate 1.6 s, mix 0.2.
- **Music:** 140 BPM, phrygian.
- **Targets:** centroid 1200–1900 Hz · LUFS −16 to −13 · crest 12–15 dB · width 0.10–0.30 · autocorrelation of the onset envelope peaks at 10 eighths (one 5/4 bar).

### R06 — Three-voice chip *(SID)*
- **Exactly 3 voices.**
- **V1 lead:** pulse, width 0.5 ± 0.4 via a 0.7 Hz triangle (PWM).
- **V2:** chord arpeggio at a 50 Hz frame rate (cycling root, m3, 5 every 20 ms).
- **V3:** triangle bass. Drums by switching V3 to noise for 1–2 frames.
- **Filter:** 12 dB/oct, Q 3, on V1. tanh drive ×1.5 before it (6581 grit). Cutoff 300→3000 Hz over 2 bars.
- **Ring mod:** V1 × V3 on every eighth bar.
- **Envelopes:** A 2 ms, D 120 ms, S 0.6, R 80 ms.
- **Output:** mono.
- **Music:** 125 BPM, dorian.
- **Targets:** centroid 1800–3000 Hz · LUFS −15 to −12 · crest 9–13 dB · width 0.00–0.05 · amplitude-modulation spectrum of V2 peaks at 50 ± 2 Hz.

### R07 — Four-operator FM brass and slap bass *(YM2612)*
- **Brass, algorithm 4** (op1→op2, op3→op4; carriers op2 and op4):
  - Stack A ratio 1:1, index 2.2→1.0 over 300 ms, op1 self-feedback β 0.6.
  - Stack B ratio 2:1, index 1.0, +3 ct.
- **Slap bass:** 2-op, ratio 1:1, index 5→0.5 with exponential τ 80 ms.
- **DAC:** quantize to 9 bits, plus a ±1 LSB dead zone around zero (crossover "ladder" grit).
- **Pan:** each part hard L, C or R only.
- **Drums:** 8-bit PCM-like kick and snare, rendered at 13 kHz and upsampled with zero-order hold.
- **Music:** 150 BPM, dorian.
- **Targets:** centroid 2000–3200 Hz · LUFS −14 to −11 · crest 9–12 dB · width 0.20–0.50 · energy above 8 kHz ≥ 1% (alias and quantization sheen).

### R08 — Fingerpicked pluck in a synthetic void *(Outer Wilds — user favourite)*
- **Pluck:** Karplus–Strong. Excitation is a 4 ms noise burst high-passed at 800 Hz; loop gain 0.993.
- **Banjo body:** band-pass resonances at 600 Hz (Q 4) and 2.5 kHz (Q 3).
- **Picking:** forward roll in 8ths (thumb on the root, alternating), timing jitter ±12 ms seeded, velocity 0.7–1.0.
- **Bloom pad:** 2× triangle + saw at −12 dB, LP 900 Hz, A 4 s.
- **Reverse swell:** a reversed swell 1 beat before each chord change.
- **Beeps:** distant sine motif, 40 ms notes, ping-pong 3/8 delay, feedback 0.5, −20 dB.
- **Space:** pad reverb 5 s, mix 0.55. Pluck reverb 1.2 s, mix 0.2. The pluck stays near-dry and near-centre: this is the scale contrast.
- **Music:** 84 BPM, mixolydian, 3-chord loop.
- **Targets:** centroid 1600–2600 Hz · LUFS −19 to −16 · crest 15–19 dB · width 0.40–0.70 · loudness swing ≥ 2.0.

### R09 — Lonely FM bells + warbled three-chord pad *(FTL / Hyper Light Drifter)*
- **Bell 1:** FM ratio 1:3.5, index 3→0.2 with exponential τ 1.5 s.
- **Bell 2:** ratio 1:1.4, +7 ct, an octave above.
- **Delay:** ping-pong 3/8, feedback 0.5, LP 4 kHz in the loop. Reverb 4 s, mix 0.4.
- **Pad:** 3× saw ±12 ct, LP 700 Hz, tape wow 0.4 Hz ±8 ct. **Exactly 3 chords** in the loop.
- **Blips:** 12.5% pulse, 30 ms notes, sparse (~1 per bar), −16 dB.
- **Music:** 92 BPM, lydian.
- **Targets:** centroid 1700–2700 Hz · LUFS −18 to −15 · crest 14–18 dB · width 0.50–0.80.

### R10 — Industrial drone, clicks and a distant choir *(Signalis / Homeworld)*
- **Drone:** 4× saw on root and fifth at ±3 and ±9 ct → LP 300 Hz; sine sub at 55 Hz. Snap all drone frequencies with `snap()`.
- **Machinery:** noise → comb at 73 Hz (13.7 ms, feedback 0.85), amplitude-modulated at 1.7 Hz.
- **Drive-head clicks:** 2 ms clicks, Poisson λ = 3/s seeded, HP 3 kHz, random pan. This layer only: bitcrushed to 10 bits and sample-and-held at 16 kHz.
- **Hiss:** −42 dBFS.
- **Choir:** formant pad (band-passes at 700, 1200 and 2600 Hz on a saw), reverb mix 0.7, −14 dB.
- **Bell:** sine detuned 2%, one every ~6 s.
- **Silence:** ≥ 20% of the duration is bed only, with no clicks, bell or choir.
- **Music:** 60 BPM grid, locrian.
- **Targets:** centroid 600–1200 Hz · LUFS −22 to −18 · crest 15–20 dB · width 0.30–0.60 · sub_pct 20–40% (check on real speakers, as with #13).

### R11 — Distorted throb bass + amber pad *(Cyberpunk 2077 / Deus Ex HR)*
- **Bass:** saw + square −5 ct → 4-pole LP 600 Hz + env 1500 Hz.
- **Distortion chain:** tanh(4x) → wavefolder (threshold 0.6) → 12-bit crush → LP 6 kHz.
- **Throb:** 8th-note amplitude LFO, depth 70%.
- **Amber pad:** 2× saw, slow PWM, LP 1.8 kHz, peak EQ +4 dB at 2 kHz (Q 0.8); "ah" formant layer at −10 dB; reverb 3.5 s.
- **Snare:** noise + 180 Hz tone, clipped at 0.5.
- **Music:** 95 BPM, phrygian, three layers only (bass, pad, drums), following McCann's three-layer habit.
- **Targets:** centroid 1300–2200 Hz · LUFS −13 to −10 · crest 8–11 dB · width 0.25–0.50 · odd/even harmonic energy ratio of the bass ≥ 2.

### R12 — Sidechain drive *(Perturbator / Carpenter Brut, darksynth)*
- **Bass:** mono saw, 16ths on the root, LP 800 Hz + env.
- **Sidechain:** ducks −8 dB on each kick, release 120 ms. Applied to bass and pad.
- **Drums:** four-on-the-floor kick; snare on 2 and 4 into a 2 s reverb gated at 250 ms.
- **Lead:** 2× saw ±15 ct, tanh ×3, LP 5 kHz. 1/16 arp in the second half, ping-pong delay.
- **Pad:** minor triads, chorus, width 0.8.
- **Mono below 150 Hz.**
- **Music:** 118 BPM, aeolian.
- **Targets:** centroid 1600–2600 Hz · LUFS −12 to −9 · crest 8–11 dB · width 0.40–0.70 (and < 0.05 below 150 Hz) · measured pad ducking 6–10 dB.

### R13 — Material blips and clang *(SOPHIE)*
- **"Latex" blip:** sine with pitch f × (1 + 3·e^(−t/12 ms)), plus FM 1:1, index 1.5→0, 50 ms long.
- **Clang snare:** FM 1:1.41, index 8→0 over 60 ms; 20 ms noise; comb at 1.3 ms, feedback 0.7.
- **Comb pluck:** noise burst into a comb tuned to the note, feedback 0.9.
- **Sub:** pure sine, 2-semitone pitch drop per hit.
- **Arrangement:** **hard silences** (true digital zero for 1/8 to 1 beat) between phrases. Everything dry except one large reverb gesture (6 s, mix 0.8) per demo.
- **Music:** 130 BPM, swung 16ths (58%), ionian.
- **Targets:** centroid 1800–3500 Hz · LUFS −12 to −9 · crest 12–16 dB · width 0.10–0.35 · loudness swing ≥ 4 (the silences).

### R14 — Max-detune supersaw, clipped 808, stutters *(PC Music / 100 gecs / digicore)*
- **Supersaw:** 7 saws spread ±50 ct (maximum), random start phases seeded, HP 150 Hz, no low-pass.
- **Hyper lead:** square lead an octave up, with formant band-pass shifted ×1.5 to imitate the pitched-up voice. No real voice is used.
- **808:** sine 50 Hz with a pitch drop, then tanh(6x + 0.2) asymmetric drive (amp-sim stand-in).
- **Stutter:** 1/32 retriggers on the last beat of every second bar; fills crushed to 8 bits at 11 kHz.
- **Master:** +6 dB, then hard clip at 0.9. The clipping is deliberate.
- **Music:** 160 BPM, lydian.
- **Targets:** centroid 2500–4000 Hz · LUFS −9 to −6 · crest 5–8 dB · width 0.40–0.80 · clipped-sample fraction 0.5–3%.

### Target overview

| # | Reference | Centroid Hz | LUFS (approx.) | Crest dB | Width | Extra check |
|---|---|---|---|---|---|---|
| R01 | Vangelis | 1100–1700 | −18…−15 | 13–17 | .35–.60 | swing ≥ 2.5 |
| R02 | Radiophonic | 900–1500 | −17…−14 | 12–16 | 0–.15 | high < 4% |
| R03 | Berlin / ME | 1400–2200 | −16…−13 | 11–14 | .30–.55 | swing 1.3–2 |
| R04 | Jarre | 1500–2400 | −17…−14 | 12–15 | .45–.75 | notch motion ≥ .15 |
| R05 | Carpenter | 1200–1900 | −16…−13 | 12–15 | .10–.30 | ACF peak at 10 eighths |
| R06 | SID | 1800–3000 | −15…−12 | 9–13 | 0–.05 | 50 Hz AM peak |
| R07 | YM2612 | 2000–3200 | −14…−11 | 9–12 | .20–.50 | > 8 kHz ≥ 1% |
| R08 | Outer Wilds ★ | 1600–2600 | −19…−16 | 15–19 | .40–.70 | swing ≥ 2 |
| R09 | FTL / HLD | 1700–2700 | −18…−15 | 14–18 | .50–.80 | 3 chords |
| R10 | Signalis / Homeworld | 600–1200 | −22…−18 | 15–20 | .30–.60 | sub 20–40% |
| R11 | CP2077 / Deus Ex | 1300–2200 | −13…−10 | 8–11 | .25–.50 | odd/even ≥ 2 |
| R12 | Darksynth | 1600–2600 | −12…−9 | 8–11 | .40–.70 | duck 6–10 dB |
| R13 | SOPHIE | 1800–3500 | −12…−9 | 12–16 | .10–.35 | swing ≥ 4 |
| R14 | Hyperpop | 2500–4000 | −9…−6 | 5–8 | .40–.80 | clip 0.5–3% |

---

## 6. Sound-lab spec for the next chat
1. New file `soundtrack/src/synths.py` in `variants2.py` style. Import its helpers (`adsr`, `lpc`, `hpc`, `snap`, `circ_reverb`, `place`, `measure`) rather than copying them. Add **stereo** rendering: return `(N, 2)` arrays.
2. New helpers needed: `ladder4()` (4-pole LP with Q), `allpass_phaser()`, `comb()`, `ks_pluck()`, `fm_op()` with feedback, `bitcrush(bits, sr)`, `wavefold()`, `sidechain(env)`, `stereo_width()`, `clip_fraction()`, `am_peak()`, `notch_motion()`.
3. One function per recipe, `r01_vangelis(seed=…)` to `r14_hyperpop(seed=…)`, with seeds 101–114 and 20 s each.
4. Measure each **native** render against §5. Then make a playback copy normalized to approx −16 LUFS so the audition compares timbre rather than loudness. Report both numbers.
5. Write `src/synth-metrics.json` with target, measured and pass/flag per metric. Never hide a flag; list them as in 12-11.
6. One audition artifact in REVIEW FORMAT: per patch a player, a one-line plain description of the reference style it imitates, a target-vs-measured table, Pick / No / Maybe, a note box, and "Copy my answers". Mp3 at 192 kbps, as in round 2.
7. Copyright: no melody, bassline or rhythm hook from any reference. The descriptions on the page describe the *style*, not a track.
8. Estimate before starting: about 25 coins, about 40 min (coin mode).

---

## Sources
Scene 1
- Vangelis' Blade Runner Synth Sounds (Reverb Machine) — https://reverbmachine.com/blog/vangelis-blade-runner-synth-sounds/
- The 40 greatest synth sounds, No 1: Blade Runner (MusicRadar) — https://musicradar.com/news/blade-runner-best-synth-sound
- Vangelis Blade Runner touchstone synths (Gearnews) — https://www.gearnews.com/vangelis-blade-runner-touchstone-synths/
- How does Vangelis make his CS-80 sound like a choir? (KVR forum) — https://www.kvraudio.com/forum/viewtopic.php?p=8762003
- Replicating the Blade Runner soundtrack (Ali Jamieson) — https://alijamieson.co.uk/?p=2151
- Blade Runner opening recreated on a DX7 (Synthtopia) — https://synthtopia.com/content/2024/08/19/blade-runner-opening-recreated-on-a-yamaha-dx7
- Tron (soundtrack), Wikipedia — https://en.wikipedia.org/wiki/Tron_(soundtrack)
- Music in TRON (Tron wiki) — https://tron.fandom.com/wiki/Music_in_TRON
- Pixel Perfect: Wendy Carlos and Tron (Crooked Marquee) — https://crookedmarquee.com/pixel-perfect-how-wendy-carlos-gave-an-extra-dimension-to-tron/
- The Story of the BBC Radiophonic Workshop (Sound On Sound) — https://www.soundonsound.com/people/story-bbc-radiophonic-workshop
- The closure of the BBC Radiophonic Workshop (Science Museum blog) — https://blog.sciencemuseum.org.uk/bbc-radiophonic-workshop/
- How the Radiophonic Workshop helped pioneer electronic music (Reverb) — https://reverb.com/news/how-the-bbc-radiophonic-workshop-helped-pioneer-electronic-music
- Delia and the Doctor (The Register) — https://www.theregister.com/2013/11/19/doctor_who_theme_elements_examined/?page=4
- Berlin School (Computer Music via Everand) — https://www.everand.com/article/476097857/Berlin-School
- Why we care about Tangerine Dream (Perfect Circuit) — https://perfectcircuit.com/signal/tangerine-dream-history
- Jean-Michel Jarre: 30 years of Oxygène (Sound On Sound) — https://www.soundonsound.com/people/jean-michel-jarre-30-years-oxygene
- How Jarre made Oxygène (Synthtopia, 2026-12-10) — https://www.synthtopia.com/content/2026/12/10/how-jean-michel-jarre-made-oxygene-vintage-synths-and-modern-alternatives/
- Equinoxe production notes (Hi-Fi News) — https://hifinews.com/content/jean-michel-jarre-equinoxe-production-notes
- Jarre on the Mini Pops presets (MusicRadar) — https://musicradar.com/artists/by-using-sellotape-i-could-make-it-play-two-preset-rhythms-at-the-same-time-creating-cool-beats-50-years-ago-this-summer-jean-michel-jarre-began-making-the-album-that-took-electronic-music-global
- Carpenter's 5/4 synth score (Berklee Online) — https://online.berklee.edu/takenote/the-halloween-theme-what-makes-the-music-so-scary/
- Samplers, synths and the Halloween scores (Microchop) — https://microchop.substack.com/p/samplers-synths-and-the-halloween
- Prince of Darkness: Carpenter interview (Rolling Stone) — https://www.rollingstone.com/music/music-news/prince-of-darkness-how-john-carpenter-made-an-eerie-soundtrack-of-his-own-228595/2/

Scene 2
- MOS Technology 6581, Wikipedia — https://en.wikipedia.org/wiki/MOS_Technology_6581
- The MOS 6581 SID review (Affectionate Discourse) — https://affectionatediscourse.substack.com/p/the-mos-technology-6581-sound-interface
- The MOS 6581 SID (All About Circuits) — https://www.allaboutcircuits.com/news/the-mos-6581-sid-giving-the-commodore-64-its-voice/
- Yamaha YM2612, Wikipedia — https://en.wikipedia.org/wiki/Yamaha_YM2612
- Mega Drive Audio (Sonic Retro) — https://info.sonicretro.org/SCHG:Mega_Drive_Audio
- Less Star Wars, more Blade Runner: making Mass Effect 2's soundtrack (inkl) — https://www.inkl.com/news/less-star-wars-more-blade-runner-the-making-of-mass-effect-2-s-bafta-nominated-soundtrack
- Jack Wall on Mass Effect tools (TechRadar) — https://www.techradar.com/gaming/i-get-inspired-by-the-visuals-and-honestly-those-visuals-feel-like-an-embarrassment-of-riches-that-inform-how-i-write-original-mass-effect-composer-reveals-the-groundbreaking-stuff-bioware-used-for-the-soundtrack
- The Music of Mass Effect (Composer Focus, Sam Hulick) — https://composerfocus.com/the-music-of-mass-effect
- Composing Deus Ex: Human Revolution (PlayStation Blog) — https://blog.playstation.com/2011/04/21/composing-deus-ex-human-revolution-conspiracy-transhumanism-and-synthesizers/
- Deus Ex: Human Revolution, Wikipedia — https://en.wikipedia.com/wiki/Deus_Ex_Human_Revolution
- An interview with Paul Ruskay (Fists of Heaven) — https://www.fistsofheaven.com/paul-ruskay-interview/
- Paul Ruskay, Wikipedia — https://en.wikipedia.org/wiki/Paul_Ruskay
- Ruskay Homeworld documentary (SPIN) — https://www.spinmagazine.com/2022/01/paul-ruskay-homeworld-documentary/
- The music of FTL: interview with Ben Prunty (PC Gamer) — https://www.pcgamer.com/ftl-faster-than-light-soundtrack-ben-prunty
- Ben Prunty interview (NPR) — https://www.npr.org/transcripts/229171039
- Interview with Rich Vreeland on restrictions (Designing Sound) — https://designingsound.org/2015/10/12/interview-with-rich-vreeland-disasterpeace-on-restrictions/
- Dirty, heavy, yet beautiful — the music of Cyberpunk 2077 (GOG) — https://www.gog.com/en/news/dirty_heavy_yet_beautiful_the_music_of_cyberpunk_2077
- Cyberpunk 2077's composers (TechRadar) — https://www.techradar.com/news/anarchy-in-night-city-cyberpunk-2077s-composers-explain-the-games-punch-and-attitude
- Andrew Prahlow's banjo (WSHU) — https://www.wshu.org/culture/2019-06-27/andrew-prahlows-banjo-makes-outer-wilds-feel-like-home
- Anatomy of a tracklist: Outer Wilds OST (Spectrum Culture) — https://spectrumculture.com/2026/10/20/anatomy-of-a-tracklist-andrew-prahlow-outer-wilds-original-soundtrack/
- Signalis preview (PC Gamer) — https://www.pcgamer.com/signalis-is-shaping-up-to-be-a-beautiful-fragmented-sci-fi-nightmare
- Signalis production comment (itch.io) — https://itch.io/post/10373147
- How Inon Zur created Starfield's sound (Xbox Wire) — https://news.xbox.com/en-us/2023/11/29/starfield-music-inon-zur-interview/
- How Hotline Miami set M|O|O|N into orbit (Bandcamp Daily) — https://daily.bandcamp.com/features/moon-hotline-miami-interview

Scene 3
- Pioneers: SOPHIE and the Monomachine (MusicRadar) — https://musicradar.com/news/pioneers-sophie
- The SOPHIE & PC Music sound (Internet Tattoo) — https://www.internettattoo.com/blog/sophie-pc-music-vst-plugins-guide-tutorial-how-to
- The producer's fingerprint (Varsity) — https://www.varsity.co.uk/music/31923
- PC Music, Wikipedia — https://en.wikipedia.org/wiki/PC_Music
- A. G. Cook, *Apple* track notes (Apple Music) — https://music.apple.com/gb/album/apple/1527199950
- PC Music retrospective (Dazed) — https://www.dazeddigital.com/music/article/47273/1/pc-music-a-g-cook-history-end-of-decade-2010s-retrospective
- 100 gecs hack the planet (Alternative Press) — https://www.altpress.com/?p=195241
- What is hyperpop? (Soundtrap) — https://blog.soundtrap.com/hyperpop-music/
- SOPHIE-style hyperpop textures (MusicRadar) — https://musicradar.com/tutorials/music-production-tutorials/how-to-craft-extreme-hyperpop-textures-to-make-sophie-style-tunes
- Brat (album), Wikipedia — https://Www.Wikipedia.org/wiki/Brat_(Charli_XCX_album)
- Music theory behind Brat (MusicRadar) — https://musicradar.com/news/charli-xcx-brat-theory
- Brat producers interview (MusicRadar) — https://www.musicradar.com/artists/any-other-musical-discussion-that-has-taken-place-has-been-kind-of-anti-brat-charli-xcx-producers-reveal-a-possible-about-face-in-the-direction-of-the-multi-grammy-winner
- What is digicore? (Soundtrap) — https://blog.soundtrap.com/?p=1950
- Glitchcore (Suno library) — https://suno.com/music-library/genres/glitchcore
- A guide to synthwave (Synth-centric) — https://www.synth-centric.com/articles/a-guide-to-synthwave
- What is synthwave? (EDMProd) — https://www.edmprod.com/what-is-synthwave/
- Best synthwave plugins (Output) — https://output.com/blog/best-plugins-for-synthwave
- Synthwave deep dive (Shapes) — https://www.shapes.inc/fandom/synthwave/deep-dive
- Loudness targets by genre (Mat Leffler-Schulman) — https://matlefflerschulman.squarespace.com/articles/what-are-loudness-targets-for-mastering
- Mastering trends 2024 (iZotope) — https://www.izotope.com/en/learn/mastering-trends
