/* I-0003 game A v0.86.0: the screens before the table (T-1210-08, docs/title-select-plan.md 1 and 6).
   Pure functions, no page: which screen comes next, which key does what, which face the arrows show, the random pick.
   Screens: 'title' | 'select' | 'game'. Exposes window.I3FLOW (and module.exports for test/flow.test.js). */
(function (root) {
  'use strict';
  // docs/title-select-plan.md 1: [screen][event] -> the next screen (an event a screen does not know keeps it where it is)
  const NEXT = {
    title: { start: 'select' },
    select: { go: 'game', back: 'title' },
    game: { toTitle: 'title', newGame: 'select', same: 'game' }
  };
  // moving: a change of screen is still playing (keys and clicks wait for it)
  function next(scr, ev, moving) {
    if (moving || !NEXT[scr]) return scr;
    return NEXT[scr][ev] || scr;
  }
  // a key on a screen -> its event ('' none). The title: Enter or Space starts; Esc only closes what is open (the page does
  // that). The select screen: 1~6 and the arrows look, Enter goes, Esc goes back, Space does nothing (no start by mistake).
  // The table keeps its own keys ('' here: Esc never leaves the game)
  function key(scr, k) {
    if (scr === 'title') return k === 'Enter' || k === ' ' || k === 'Spacebar' ? 'start' : '';
    if (scr === 'select') {
      if (k === 'Enter') return 'go';
      if (k === 'Escape') return 'back';
      if (/^[1-9]$/.test(k) || k === 'ArrowLeft' || k === 'ArrowRight') return 'look';
      return '';
    }
    return '';
  }
  // the face shown after a key: 1~n that face, the arrows one step round (past the end to the other end); i stays otherwise
  function look(i, k, n) {
    if (/^[1-9]$/.test(k)) { const j = Number(k) - 1; return j < n ? j : i; }
    if (k === 'ArrowLeft') return (i - 1 + n) % n;
    if (k === 'ArrowRight') return (i + 1) % n;
    return i;
  }
  // the random face: one of n from a number in [0, 1) (Math.random; the game's seed is not touched)
  function draw(rnd, n) { return Math.max(0, Math.min(n - 1, Math.floor(rnd * n))); }

  const api = { next: next, key: key, look: look, draw: draw, NEXT: NEXT };
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
  else root.I3FLOW = api;
})(this);
