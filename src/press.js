/* I-0003 game A v0.81.0 the pressure stages' layer (press.css; style E batch 3: art/e/fx/pressure, docs/art-e-handoff.md 6,
   proto/d3/fx/pressure/plan.md). ui.js works the stage out (0 calm .. 4 the edge) and calls set(); this builds #prsRoom once,
   right after the table canvas, puts the stage's class on it and on the body (prs1..4, for the shelf and the ball rack), makes
   the smoke puffs rising from the floor (4 · 7 · 10 at stages 2 · 3 · 4, fewer with 화려한 당첨 연출 off), and plays the squeeze
   when the stage goes up. It never reads or changes the game. Exposes window.I3PRS.
   v0.82.0: dim() darkens the same room for a big win's light (ui.js winRoom). */
(function () {
  'use strict';
  const PUFFS = [0, 0, 4, 7, 10];
  // how high the puffs rise (units of the 400-unit frame): stage 2 to the feet, 3 to the waist, 4 to the chest
  const RISE = [[0, 0], [0, 0], [36, 68], [88, 136], [144, 208]];
  const B = [1, .76, .64, .5, .36];   // the room's light (press.css --b), for the squeeze's start
  let el = null, rise = null, stage = 0, puffKey = '', offT = 0, upT = 0;
  function build() {
    if (el) return el;
    el = document.createElement('div');
    el.id = 'prsRoom';
    el.setAttribute('aria-hidden', 'true');
    el.innerHTML = '<div class="pF"><div class="pRed"></div><div class="pGrime"><i></i></div><div class="pFar"><i></i></div>' +
      '<div class="pNear"><i></i></div><div class="pSide"><i class="l"><b></b></i><i class="r"><b></b></i></div>' +
      '<div class="pStain"><i class="tl"></i><i class="tr"></i><i class="bl"></i><i class="br"></i></div><div class="pRise"></div></div>' +
      '<div class="pVig"></div><div class="pBeat"></div>';
    const room = document.getElementById('b3Room');
    if (room && room.parentNode) room.parentNode.insertBefore(el, room.nextSibling);
    else document.body.insertBefore(el, document.body.firstChild);
    rise = el.querySelector('.pRise');
    return el;
  }
  // v0.87.42 (T-1211-21) a puff's picture, its address with its hash (src/artv.js)
  function puff(k) { const p = 'art/e/fx/pressure/smoke_puff_' + k + '.webp'; return window.I3ART ? I3ART.url(p) : p; }
  // the puffs for a stage: a random picture, place, size (64 .. 104 px at 1280 x 720), drift, and a time to rise; all start at
  // a random point of their climb, so the floor is never empty or in step
  function puffs(s, rich) {
    const n = rich ? PUFFS[s] : Math.ceil(PUFFS[s] / 2), key = s + ':' + n;
    if (key === puffKey) return;
    puffKey = key;
    let h = '';
    for (let i = 0; i < n; i++) {
      const sz = 36 + Math.random() * 22, r = RISE[s][0] + Math.random() * (RISE[s][1] - RISE[s][0]);
      const du = 46 * r / 400 * (0.8 + Math.random() * 0.4) + 4;   // about a frame's height in 46 s (plan 2)
      const x = (i + Math.random() * 0.8) / Math.max(1, n) * 640 - sz / 2;
      h += '<i style="--x:calc(' + x.toFixed(1) + ' * var(--u));--sz:calc(' + sz.toFixed(1) + ' * var(--u));--rh:calc(' + r.toFixed(1) +
        ' * var(--u));--sx:calc(' + ((Math.random() - 0.5) * 30).toFixed(1) + ' * var(--u));--du:' + du.toFixed(1) + 's;--dl:-' +
        (Math.random() * du).toFixed(1) + 's;background-image:url(' + puff(1 + (i % 6)) + ')"></i>';
    }
    rise.innerHTML = h;
  }
  // o: on (3D table and 회전·당첨 연출 on), calm (reduced motion), rich (화려한 당첨 연출)
  function set(s, o) {
    o = o || {};
    s = o.on ? Math.max(0, Math.min(4, s | 0)) : 0;
    document.body.classList.toggle('prsCalm', !!o.calm);
    if (s === stage && (s === 0 || el)) { if (s) puffs(s, o.rich !== false); return stage; }
    const prev = stage;
    stage = s;
    for (let k = 1; k <= 4; k++) document.body.classList.toggle('prs' + k, k === s);
    if (!s && !el) return stage;
    build();
    clearTimeout(offT); clearTimeout(upT);
    el.classList.add('on', 'lit');
    void el.offsetWidth;   // the layer is shown before its stage changes, so the change steps in
    for (let k = 0; k <= 4; k++) el.classList.toggle('s' + k, k === s);
    if (s) puffs(s, o.rich !== false);
    if (s > prev && !o.calm) {   // the squeeze (from the old light: --bp)
      el.style.setProperty('--bp', B[prev]);
      el.classList.remove('up'); void el.offsetWidth; el.classList.add('up');
      upT = setTimeout(function () { el.classList.remove('up'); }, 1000);
    } else el.classList.remove('up');
    if (!s && !el.classList.contains('win')) offT = setTimeout(function () { if (!stage && !el.classList.contains('win')) { el.classList.remove('on', 'lit'); rise.innerHTML = ''; puffKey = ''; } }, 700);
    return stage;
  }
  // v0.82.0 (T-1210-05, flipbook plan 6-2: L4 under the people) a big win's room: the wall and the table go dark (a: 0.74 for a
  // big win, 0.7 for the jackpot) for ms, in 3 steps in .2 s, back as a stage steps (press.css #prsRoom.win). The darker of it and
  // the stage wins; the wheel, the dealer, the people and the numbers stay lit (they are over this layer). dim(0) or no o.on: off
  let winT = 0;
  function dim(a, ms, o) {
    o = o || {};
    clearTimeout(winT);
    if (!(a > 0) || !o.on) {
      if (el && el.classList.contains('win')) { el.classList.remove('win'); offSoon(); }
      return false;
    }
    build();
    clearTimeout(offT);
    el.style.setProperty('--wb', Math.min(B[stage], 1 - a).toFixed(3));
    if (!el.classList.contains('lit')) { el.classList.add('on', 'lit'); void el.offsetWidth; }
    el.classList.add('win');
    winT = setTimeout(function () { el.classList.remove('win'); offSoon(); }, ms);
    return true;
  }
  function offSoon() {   // at stage 0 the layer goes once the room has come back
    if (stage) return;
    clearTimeout(offT);
    offT = setTimeout(function () { if (!stage && !el.classList.contains('win')) el.classList.remove('on', 'lit'); }, 1000);
  }
  window.I3PRS = { set: set, dim: dim, stage: function () { return stage; } };
})();
