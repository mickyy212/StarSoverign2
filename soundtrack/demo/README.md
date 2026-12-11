# Main-game music demo — EXPERIMENT ONLY (Claude: Goofy, 2026-12-11)

**Nothing here is wired into the game on `main`.** `index.html` does not load `music.js`. This folder exists so
the demo is recoverable from the repo instead of living only in an artifact.

Artifact (main game + this mix, playable): `https://claude.ai/artifact/PQoP5nPMEgTKTaUQJr3nmj`

## What it is
Vertical layering of the five stems from `../src/variants2.py` (`stems()`): all five loop in sync from the
first click and only their gains move, over ~1.5 s, so no track switch is ever heard.

| state | layers |
|---|---|
| menu / map | drone .95, pad .65 |
| in a run | + arp .55, lead .35 |
| tension | + pulse .35, lead .55 |
| war | pulse .95, lead .85 |
| ending | lead .95, pad .90, pulse out |

## To rebuild the demo
1. `python3 ../src/variants2.py OUTDIR`, take `OUTDIR/audio/star-sovereign-stem-{drone,pad,arp,pulse,lead}.mp3`
   into `audio/`.
2. Copy `index.html` from `main`, then add the read-only state hook immediately after
   `let RUNA={pc:0,pf:0,reboot:false},LASTFIN=null;`:

```js
try{window.SSMUSIC=function(){return{
  war:(typeof RUNA!=='undefined'&&RUNA&&RUNA.war)?1:0,
  wt:(typeof RUNA!=='undefined'&&RUNA&&RUNA.wt)||0,
  screen:(typeof LAST_SCREEN==='function'&&LAST_SCREEN.name)||''
};};}catch(e){}
```

   It reads state and writes nothing. It is needed because `RUNA` and `LAST_SCREEN` are script-scoped, so a
   separate file cannot otherwise see them.
3. Add `<script src="music.js" defer></script>` after the `offline.js` tag in `<head>`.

**Approval required (CQ-32) before any of this touches the game.**
