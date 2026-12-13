/* Star Sovereign II: music for the minigames (CQ-39 plan). Claude: music-system worker, musicsys-2026-12-13-1320.
   Ambush: R06 SID chip at 125 bpm · The List: R06 slower and lower. The page sets window.SSM_MINI before this script. */
(function () {
  if (!window.SSM) return;
  if (window.SSM_MINI === 'list') SSM.set('R06', {bpm: 110, seed: 206, transpose: -2}); else SSM.set('R06');
})();
