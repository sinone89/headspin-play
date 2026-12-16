/* I-0003 game A: the hint bands (v0.87.57, T-1211-29a; docs/tutorial-plan.md 1 ~ 6, 10-6, 10-7)

   One short line by the thing to do (A), with a light round it (C) for some, the first time it can be done. The words are
   data.js TUT (its 3절 list); the game says when (want) and when it was done (done); this file keeps the rules (5절) and
   the memory (6절):
   - one at a time, by the list's order when several wait; 2 s at least between two bands
   - none while the wheel turns (body.busy), the result plays (I3UI.showing), a screen changes (I3UI.moving, then 0.5 s),
     the settings · log · help are open, the comic plays, or the game holds them (hold)
   - from round 2, 3 new bands a round at most; the rest wait for the act to come again (a new round drops the queue)
   - 'act' bands stay until done (or pressed, or Esc); 'time' bands 4 s, then they are done
   - shown twice, done, or pressed: seen for good ({ seen: { id: 2 } }); once by a band shown and lost (a spin, a screen)
   - the light alone again (idle) on what to do when the player is stuck, even after the words were seen
   - the light goes with 연출 끄기 (I3FX.opt.rich false); the band stays. Reduced motion: the light does not pulse
   Memory: localStorage 'i3a.tut' { v: 1, seen, off, board, pre } beside the comic's own { comic } (kept as it is). The first
   time (no pre) one who has sat 3 times ('i3a.odel' sits) gets TUT.old as seen. board (10-7): 0 not yet, 1 played through
   (TUT.board seen too), 2 skipped; redo 1 after 설정 '튜토리얼 다시 하기' (the next new game has it once more).

   I3TUT.want(id, at)  the moment band id can first be done; at: where it points (an element, a selector or a list of them,
                       a rect { x, y, w, h } in window px, a cell number, or a function giving one of those); none: AT below
   I3TUT.done(id)      it was done: gone if shown, never again
   I3TUT.idle(at)      the light alone on at (C, no words), 4 s or the next press
   I3TUT.step(id, at, opt)  v0.87.66 the tutorial board's own step (tutorial-plan 11-4): the band at once, no queue · gap ·
                      off · count; stays until the next step or stepEnd(id); hold() puts it out while Odel speaks;
                      opt.ring = false for no ring (the game's own spot is there). A step is not 'seen' (board(1) marks T03 ~ T08, W01)
  I3TUT.stepEnd(id)   the step's band goes (id optional)
  I3TUT.hold(on)      the game's own 'not now' (a window opening, a scene): counted, hold(false) to let go
   I3TUT.calm()        0.5 s of nothing (a window opens or closes)
   I3TUT.round(r)      a new round (the cap counts again from round 2)
   I3TUT.reset()       설정 '안내 다시 보기': the seen ones forgotten (the comic and the board stay)
   I3TUT.off(v)        설정 '안내 끄기' (true / false; none: what it is)
   I3TUT.board(v)      the tutorial board: none what it is (0 1 2), 1 played through, 2 skipped, 'redo' once more
   I3TUT.boardDue()    the board is to be played (board 0 and never sat, or redo)
   I3TUT.cellAt(sq)    a wheel cell's rect in window px (for at), the board's box when the depth is off
   I3TUT.seen(id) · state() · text(id) · showing()
*/
(function () {
  'use strict';
  const W = typeof window !== 'undefined' ? window : globalThis;
  const D = W.I3DATA, T = D && D.TUT;
  if (!T) return;
  const DOM = typeof document !== 'undefined' && !!document.body;
  const KEY = 'i3a.tut', ODEL_KEY = 'i3a.odel', OWN = ['v', 'seen', 'off', 'board', 'pre', 'redo'];
  // ms: between two bands, a 'time' band, a screen change's quiet, a 'time' band left waiting (its moment has gone),
  // the idle light, the fade, the check
  const GAP = 2000, TIME = 4000, CALM = 500, STALE = 8000, IDLE = 4000, FADE = 250, TICK = 200;
  const MAX = 2, CAP = 3;
  const ORDER = Object.keys(T.bands);
  const store = (function () { try { return W.localStorage || null; } catch (e) { return null; } })();
  let clock = function () { return (W.performance && performance.now) ? performance.now() : Date.now(); };

  let mem = fresh(read(KEY), read(ODEL_KEY));
  save();
  let q = [];           // waiting: { id, at, t }
  let cur = null;       // showing: { id, at, until, el }
  let lastEnd = -Infinity, calmTo = -Infinity, holds = 0, round = 0, fresh3 = 0, lastScr = '';
  let nudge = null;     // the idle light: { at, until }
  let band = null, ring = null;

  // ---------- memory
  function read(k) {
    if (!store) return null;
    try { return JSON.parse(store.getItem(k) || 'null'); } catch (e) { return null; }
  }
  function obj(o) { return !!o && typeof o === 'object' && !Array.isArray(o); }
  // what is kept (or nothing) and Odel's memory -> the record in use
  function fresh(t, odel) {
    if (!obj(t)) t = {};
    const m = { v: 1, seen: {}, off: !!t.off, board: [0, 1, 2].indexOf(t.board) >= 0 ? t.board : 0, pre: 1, redo: t.redo ? 1 : 0 };
    if (obj(t.seen)) Object.keys(t.seen).forEach(function (id) { const n = t.seen[id] | 0; if (n > 0) m.seen[id] = Math.min(MAX, n); });
    if (!t.pre && obj(odel) && Number.isFinite(odel.sits) && odel.sits >= 3) T.old.forEach(function (id) { m.seen[id] = MAX; });
    return m;
  }
  // only this file's keys over what is kept now (the comic writes its own)
  function save() {
    if (!store) return;
    let t = read(KEY);
    if (!obj(t)) t = {};
    OWN.forEach(function (k) { t[k] = mem[k]; });
    try { store.setItem(KEY, JSON.stringify(t)); } catch (e) { /* not kept: this window remembers */ }
  }
  function isDone(id) { return (mem.seen[id] | 0) >= MAX; }
  function mark(id, n) { mem.seen[id] = Math.min(MAX, Math.max(mem.seen[id] | 0, n)); save(); }

  // ---------- where a band points
  const rokaI = Math.max(0, D.CHARS.findIndex(function (c) { return c.id === 'warden'; }));
  // what each band points at when the game names nothing: the wheel's ones at the cell nearest the player (the game
  // passes the cell: the new one, the gold one, the jackpot), the windows' ones at the window
  const NEAR = function () { return nearCell(); };
  const AT = {
    T01: '#selRow .sFace[data-i="' + rokaI + '"]', T02: '#selInfo .sDeck',
    T03: '#shop .dieCard', T04: NEAR, T05: NEAR,
    T07: NEAR, T08: '#spinBtn', T09: '#spinBtn', T10: '#meter .mDebt', T11: NEAR, T12: NEAR, T13: '.rrDice',
    T15: '#ovBox', T17: '#ovBox', T18: '.againBtn', W01: NEAR,
    B01: '#bagBtn', B02: '#bagWin', B03: '#bagWin', B04: '#shop .dieCard', B06: '#shop .dieCard',
    S01: NEAR, S02: '#ovBox', S03: '#bagWin', S04: '#bagWin', S05: '#bagWin', S06: '#ovBox',
    S07: NEAR, S08: NEAR, S09: NEAR, S10: '#ovBox', S11: '#ovBox',
    P01: '#rounds .rdTrack i:nth-child(3)', P02: '#ovBox', P03: '#ovBox', P04: '#bagWin', P05: '#bagWin', P06: NEAR, P07: '#ovBox'
  };
  const SIDE = { T02: '#selInfo' };   // bands that sit beside their target (right of this panel), not over it
  function shown(e) {
    if (!e || !e.getBoundingClientRect || e.closest && e.closest('[hidden]')) return null;
    const r = e.getBoundingClientRect();
    return r.width > 1 && r.height > 1 ? { x: r.left, y: r.top, w: r.width, h: r.height } : null;
  }
  // at -> a rect in window px, or null (not there now: the band waits). Without a page (the tests) anything is there
  function rectOf(at) {
    if (!DOM) return { x: 0, y: 0, w: 1, h: 1 };
    if (typeof at === 'function') { try { at = at(); } catch (e) { at = null; } }
    if (at === null || at === undefined) return null;
    if (typeof at === 'number') return cellAt(at);
    if (Array.isArray(at)) { for (let i = 0; i < at.length; i++) { const r = rectOf(at[i]); if (r) return r; } return null; }
    if (typeof at === 'string') {
      const all = document.querySelectorAll(at);
      for (let i = 0; i < all.length; i++) { const r = shown(all[i]); if (r) return r; }
      return null;
    }
    if (at.nodeType === 1) return shown(at);
    if (Number.isFinite(at.x) && Number.isFinite(at.y)) return { x: at.x, y: at.y, w: at.w || 1, h: at.h || 1, round: at.round };
    return null;
  }
  // a wheel cell (0 = cell 1) where its band lies on the rim, as ui.js cv3 places its plates (board3d bp: #board's units)
  function cellAt(sq) {
    if (!DOM) return { x: 0, y: 0, w: 1, h: 1 };
    const B = W.I3B3D, b = document.getElementById('board'), w = document.getElementById('boardWrap');
    if (!b || !w) return null;
    if (B && B.on && B.bp && B.bp(0, 0, 0)) {
      const g = B.geo, n = g.n || 12, step = 2 * Math.PI / n, t = sq * step + g.rot * Math.PI / 180, r = (g.p0 + g.p1) / 2;
      const P = function (a) { return B.bp(r * Math.sin(a), -r * Math.cos(a), B.rimZ ? B.rimZ(r) : 0); };
      const p = P(t), pa = P(t - step / 2), pb = P(t + step / 2);
      if (p && pa && pb) {
        const wr = w.getBoundingClientRect(), s = b.offsetWidth / 100;
        const x = wr.left + b.offsetLeft + p[0] * s, y = wr.top + b.offsetTop + p[1] * s;
        // as wide as the cell (at most a sixth of the wheel), flat as the tilted wheel shows it
        const k = Math.max(24, Math.min(b.offsetWidth * 0.16, Math.hypot(pb[0] - pa[0], pb[1] - pa[1]) * s * 0.8)), h = k * 0.62;
        return { x: x - k / 2, y: y - h / 2, w: k, h: h, round: 1 };
      }
    }
    return shown(w);
  }
  // the cell lowest on the screen (nearest the player), or the wheel's box without the depth
  function nearCell() {
    if (!DOM) return { x: 0, y: 0, w: 1, h: 1 };
    const g = W.I3B3D && W.I3B3D.geo, n = (g && g.n) || 12;
    let best = null;
    for (let i = 0; i < n; i++) { const r = cellAt(i); if (r && r.round && (!best || r.y > best.y)) best = r; }
    return best || shown(document.getElementById('boardWrap'));
  }

  // ---------- when (5절)
  function scrNow() { const U = W.I3UI; return U && U.scr ? U.scr() : 'game'; }
  function blocked(now) {
    if (mem.off || holds > 0 || now < calmTo) return true;
    const U = W.I3UI, C = W.I3COMIC;
    if (U && ((U.moving && U.moving()) || (U.showing && U.showing()))) return true;
    if (C && C.playing && C.playing()) return true;
    if (!DOM) return false;
    if (document.body.classList.contains('busy')) return true;
    const open = function (id) { const e = document.getElementById(id); return !!e && (e.open || (e.tagName !== 'DETAILS' && !e.hidden)); };
    return open('settings') || open('logPop') || open('helpPop');
  }
  function scrOf(id) { return T.bands[id].scr || 'game'; }
  function want(id, at) {
    if (!T.bands[id] || mem.off || isDone(id) || (cur && cur.id === id)) return false;
    const now = clock(), w = q.find(function (x) { return x.id === id; });
    if (w) { if (at !== undefined) w.at = at; return true; }
    q.push({ id: id, at: at, t: now });
    q.sort(function (a, b) { return ORDER.indexOf(a.id) - ORDER.indexOf(b.id); });
    tick();
    return true;
  }
  function done(id) {
    if (!T.bands[id]) return;
    q = q.filter(function (x) { return x.id !== id; });
    mark(id, MAX);
    if (cur && cur.id === id) hide();
  }
  function tick() {
    const now = clock(), scr = scrNow();
    if (scr !== lastScr) {   // a new screen: what belongs to another goes, and a moment of quiet
      if (lastScr) calmTo = now + CALM;
      lastScr = scr;
      q = q.filter(function (x) { return scrOf(x.id) === scr; });
      if (cur && scrOf(cur.id) !== scr) hide();
    }
    // v0.87.64 a 'time' band's moment passes only while it could have shown: behind another band it keeps its place (S01
    // waited behind B01, which stays until the bag opens or the first spin, and was dropped)
    if (cur) q.forEach(function (x) { x.t = now; });
    q = q.filter(function (x) { return !(T.bands[x.id].end === 'time' && now - x.t > STALE); });
    const stop = blocked(now);
    if (nudge && (stop || cur || now >= nudge.until)) unNudge();
    if (cur && cur.step) { stepLook(); return; }
    if (cur) {
      if (stop) hide();
      else if (cur.until && now >= cur.until) { mark(cur.id, MAX); hide(); }
      else place(cur.at, cur.id);
      return;
    }
    if (nudge) { light(rectOf(nudge.at)); return; }
    if (stop || now - lastEnd < GAP) return;
    for (let i = 0; i < q.length; i++) {
      const x = q[i], isNew = !(mem.seen[x.id] | 0);
      if (scrOf(x.id) !== scr) continue;
      if (isNew && round > 1 && fresh3 >= CAP) { q.splice(i--, 1); continue; }   // over this round's three: next time
      const r = rectOf(x.at === undefined ? AT[x.id] : x.at);
      if (!r) continue;
      q.splice(i, 1);
      show(x, r, now, isNew);
      return;
    }
  }
  function show(x, r, now, isNew) {
    const b = T.bands[x.id];
    if (isNew && round > 1) fresh3++;
    mark(x.id, (mem.seen[x.id] | 0) + 1);
    cur = { id: x.id, at: x.at === undefined ? AT[x.id] : x.at, until: b.end === 'time' ? now + TIME : 0 };
    draw(cur.id, r);
  }
  function hide() {
    if (!cur) return;
    cur = null;
    lastEnd = clock();
    if (band) { band.classList.remove('on'); band.setAttribute('aria-hidden', 'true'); }
    light(null);
  }
  function close() { if (cur && !cur.step) done(cur.id); }
  // v0.87.64+ (T-1216-02, tutorial-plan 11) the tutorial board's own step: this band shows at once and stays until the next
  // step or stepEnd. No queue, gap, calm, 'off' or seen count (it is the lesson itself, a skipped one comes again in round 1
  // as a plain band); only hold() (Odel is speaking) puts it out for a while. Pressing it does nothing.
  function step(id, at, opt) {
    if (!T.bands[id]) return false;
    q = q.filter(function (x) { return x.id !== id; });
    if (cur) hide();
    cur = { id: id, at: at === undefined ? AT[id] : at, until: 0, step: true, up: false, noRing: !!(opt && opt.ring === false) };
    stepLook();
    return true;
  }
  function stepEnd(id) { if (cur && cur.step && (!id || cur.id === id)) hide(); }
  // the step's band: up where it points when it is there and nothing holds it, else out (it keeps its place in the lesson)
  function stepLook() {
    if (!DOM) return;
    const r = holds > 0 ? null : rectOf(cur.at);
    if (!r) { if (cur.up && band) { band.classList.remove('on'); band.setAttribute('aria-hidden', 'true'); light(null); } cur.up = false; return; }
    if (!cur.up) { draw(cur.id, r); cur.up = true; } else place(r, cur.id);
  }

  // ---------- the page
  function light(r, still) {
    if (!DOM) return;
    const FX = W.I3FX;
    if (!r || (FX && FX.opt && FX.opt.rich === false)) { if (ring) ring.classList.remove('on'); return; }
    if (!ring) { ring = document.createElement('div'); ring.id = 'coachRing'; ring.setAttribute('aria-hidden', 'true'); document.body.appendChild(ring); }
    const pad = Math.max(6, Math.min(r.w, r.h) * 0.08), s = ring.style;
    s.left = (r.x - pad).toFixed(1) + 'px'; s.top = (r.y - pad).toFixed(1) + 'px';
    s.width = (r.w + pad * 2).toFixed(1) + 'px'; s.height = (r.h + pad * 2).toFixed(1) + 'px';
    ring.classList.toggle('round', !!r.round);
    ring.classList.toggle('still', !!still || !!(FX && FX.reduced && FX.reduced()));
    ring.classList.add('on');
  }
  function draw(id, r) {
    if (!DOM) return;
    if (!band) {
      band = document.createElement('div');
      band.id = 'coach';
      band.setAttribute('role', 'status');
      band.innerHTML = '<span class="chLine"></span><i class="chTail" aria-hidden="true"></i>';
      band.addEventListener('click', close);
      document.body.appendChild(band);
    }
    band.querySelector('.chLine').textContent = T.bands[id].say;
    band.dataset.id = id;
    band.removeAttribute('aria-hidden');
    band.classList.add('on');
    place(r, id);
  }
  // over the target (under it when there is no room), the tail at its middle, kept in the window
  function place(at, id) {
    if (!DOM || !band) return;
    const r = at && Number.isFinite(at.x) && at.w !== undefined && !at.nodeType ? at : rectOf(at);
    if (!r) return;
    const vw = W.innerWidth, vh = W.innerHeight, bw = band.offsetWidth, bh = band.offsetHeight;
    const tail = Math.max(6, bh * 0.32), edge = 8, mid = r.x + r.w / 2;
    let x = Math.min(Math.max(edge, mid - bw / 2), vw - bw - edge), y = r.y - bh - tail - 4, under = false, side = false;
    const out = SIDE[id] ? shown(document.querySelector(SIDE[id])) : null;   // the panel the target sits in: the band stays outside it
    const sx = out ? Math.max(r.x + r.w, out.x + out.w) : r.x + r.w;
    if (SIDE[id] && sx + tail + 4 + bw <= vw - edge) {
      // v0.87.95 beside the target (right of its panel), the tail turned to it: the pick's panel text stays clear
      side = true; x = sx + tail + 4; y = Math.max(edge, Math.min(vh - bh - edge, r.y + r.h / 2 - bh / 2));
      band.style.setProperty('--ty', Math.min(Math.max(8, r.y + r.h / 2 - y), bh - 8).toFixed(1) + 'px');
    } else {
      if (y < edge) { y = r.y + r.h + tail + 4; under = true; }
      if (y + bh > vh - edge) { y = Math.max(edge, Math.min(vh - bh - edge, r.y + r.h / 2 - bh / 2)); }
    }
    band.style.left = x.toFixed(1) + 'px'; band.style.top = y.toFixed(1) + 'px';
    band.style.setProperty('--tx', Math.min(Math.max(12, mid - x), bw - 12).toFixed(1) + 'px');
    band.classList.toggle('under', under);
    band.classList.toggle('side', side);
    if (T.bands[id].c && !(cur && cur.noRing)) light(r); else light(null);
  }
  function idle(at) {
    if (mem.off || cur) return false;
    const now = clock();
    if (blocked(now)) return false;
    const r = rectOf(at);
    if (!r) return false;
    nudge = { at: at, until: now + IDLE };
    light(r);
    return true;
  }
  function unNudge() { nudge = null; if (!cur) light(null); }

  if (DOM) {
    setInterval(tick, TICK);
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape' && cur) close(); if (nudge) unNudge(); }, true);
    document.addEventListener('pointerdown', function () { if (nudge) unNudge(); }, true);
  }

  W.I3TUT = {
    want: want, done: done, idle: idle, step: step, stepEnd: stepEnd,
    hold: function (on) { holds = Math.max(0, holds + (on ? 1 : -1)); tick(); },
    calm: function () { calmTo = clock() + CALM; tick(); },
    round: function (r) { if (r !== round) { round = r; fresh3 = 0; q = []; } },
    reset: function () { mem.seen = {}; save(); q = []; hide(); },
    off: function (v) { if (v !== undefined) { mem.off = !!v; save(); if (mem.off) { q = []; if (!(cur && cur.step)) hide(); unNudge(); } } return mem.off; },
    board: function (v) {
      if (v === 1 || v === 2) { mem.board = v; mem.redo = 0; if (v === 1) T.board.forEach(function (id) { mem.seen[id] = MAX; }); save(); }
      else if (v === 'redo') { mem.board = 0; mem.redo = 1; save(); }
      return mem.board;
    },
    boardDue: function () { const o = read(ODEL_KEY), sits = obj(o) && Number.isFinite(o.sits) ? o.sits : 0; return mem.board === 0 && (sits < 1 || !!mem.redo); },
    cellAt: cellAt,
    seen: function (id) { return isDone(id); },
    state: function () { return JSON.parse(JSON.stringify(mem)); },
    text: function (id) { return T.bands[id] ? T.bands[id].say : ''; },
    showing: function () { return cur ? cur.id : ''; },
    // the tests: the clock, a check now, the waiting ids, the record from what is kept
    _t: { clock: function (f) { clock = f; }, tick: tick, queue: function () { return q.map(function (x) { return x.id; }); }, fresh: fresh }
  };
})();
