/* I-0003 game A stage: the show round a spin. It never reads or changes the game rules; ui.js tells it the outcome it already has.
   v0.87.44 (T-1211-23, admin 12-11 the win show B "the wheel is the star", climax A the fans; docs/art-winfx-1211.md 2 · 5 · 8,
   the art lead's draft proto/art-lead/winfx/winfx.js) the wheel itself tells the spin:
   - while the ball runs: a light runs round the number ring (a plate lit, a tail of three behind it), slowing to stop on the
     cell the ball stops in, a tick at each cell. Its colour is the notice level (1 white, 2 gold, 3 orange, 4 and 5 red). From
     level 2 the covered cells' payout band breathes and the room dims (I3PRS.dim); from level 3 more heartbeats
     (ui.js beats twice from level 2: one a level in all)
   - the ball is in: a win lights its cell's ring, band and floor, the other cells dim, and the band's money pops out over it;
     the coins fly from there to the chalk board (coin()). A miss stops the light cold, then the covered cells' bands go out
     one by one
   - the climax: a big win (tier 3 and up) and the jackpot open the fan behind the wheel (v0.87.48, T-1211-25: the art lead's
     A-1211-13 in place of the corner fans and the back fan) and light the beat props' bulbs (I3PROPS.peak); tier 2 sends
     one wave of light round the ring. The jackpot pops its pot as a red number
   - gone: the step seals, the cut-in band, the march, the searchlights, the blackout and the fans while the ball runs
   Settings: reduced motion: the light without its tail, the bands still, the fan snaps open without its sway or its run of
   light. 화려한 당첨 연출 off: no running light, breathing, room, wave, fan or bulbs (the hit cell's light, the popped money
   and the coins stay: they tell the money).
   The plates and their light paths (.c3rl over the number ring, .c3bl over the band) are ui.js's (#cv3, the board in depth);
   their own classes are set whole on each render, so the lights are marked with inline styles.
   Layers: #stFan (z 0 before the mask shelf) the fan, #stPop (z 46) the popped money. Pointer events pass through.
   Exposes window.I3STAGE. */
(function () {
  'use strict';
  let reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }
  function FX() { return window.I3FX || null; }
  function rich() { const f = FX(); return !f || !f.opt || f.opt.rich !== false; }
  function snd(name, a) { const f = FX(); if (f) f.play(name, a); }
  const AU = window.I3ART ? window.I3ART.url : function (p) { return p; };

  // ---------- notice levels
  const LV_COL = [null, '#fff1d6', '#ffd36e', '#ffb648', '#ff5a5a', '#ff4a50'];   // the running light's colour
  const DIM = [0, 0, 0.22, 0.38, 0.5, 0.5];                                         // the room while the ball runs
  const EXTRA = [0, 300, 600, 900, 1200, 1200];                                     // ms added to the spin
  // chance of each level by outcome (rows add up to 1): a level never gives the result away
  const ODDS = {
    miss: [0.80, 0.12, 0.06, 0.02, 0, 0],
    small: [0.62, 0.18, 0.13, 0.07, 0, 0],
    t2: [0, 0.10, 0.25, 0.40, 0.25, 0],
    t3: [0, 0, 0.10, 0.40, 0.50, 0],
    t4: [0, 0, 0, 0.30, 0.50, 0.20],
    check: [0, 0, 0, 0.20, 0.50, 0.30]
  };
  // o: { tier (-1 a miss), check (the jackpot), empty (no piece on the board) }
  function pick(o) {
    if (!o || o.empty) return 0;
    const row = o.check ? ODDS.check : o.tier >= 4 ? ODDS.t4 : o.tier === 3 ? ODDS.t3 : o.tier === 2 ? ODDS.t2 : o.tier >= 0 ? ODDS.small : ODDS.miss;
    let r = Math.random(), last = 0;
    for (let i = 0; i < row.length; i++) {
      if (!row[i]) continue;
      last = i;
      r -= row[i];
      if (r < 0) return i;
    }
    return last;
  }
  function extra(lv) { return EXTRA[Math.max(0, Math.min(5, lv | 0))]; }

  // ---------- layers
  let timers = [], built = false;
  function mk(tag, cls, parent) { const e = document.createElement(tag); if (cls) e.className = cls; if (parent) parent.appendChild(e); return e; }
  function build() {
    if (built || !document.body) return;
    built = true;
    fanBuild();
    window.addEventListener('resize', layout);
  }

  // ---------- v0.87.48 (T-1211-25, admin 12-11: in as drawn, the art lead's A-1211-13, 70c0507; docs/art-winfx-1211.md 7 and
  // 8, from the draft proto/art-lead/winfx/winfx.js cl=F) the climax's fan, in place of the two corner fans and the back fan
  // (v0.20 - v0.87.44): one big folding fan behind the wheel. Its pivot is the wheel's centre (#boardWrap), so its blades run
  // on from the wheel's own spokes: FN blades over FSPAN degrees, up past the top from the left to the right, the lowest 15
  // degrees under the level. Its radius reaches 100 frame units short of the beat props' side (1280 x 720: 540 px, 2000 x
  // 993: 657 px). It hangs in the room like a backdrop, so it covers none of the game (fanMount), and it is cut off the beat
  // props where they stand at the music stage it opens in (fanClip): it looks tucked in behind them.
  // Paints: t3 crimson velvet (tier 3), t4 scarlet (4 and up), jack gold leaf with a ruby and tassels (the jackpot), each the
  // picture of one blade, FBL.w x FBL.h, its pivot at (FBL.pad, h / 2), its leaf's arc FBL.len from it. The light behind it
  // is the tier's colour: orange, red, gold
  const FAN_ART = { t3: 'art/e/fx/fan_t3.webp', t4: 'art/e/fx/fan_t4.webp', jack: 'art/e/fx/fan_jack.webp' };
  const FBL = { w: 1088, h: 336, len: 1000, pad: 8 };
  const FN = 15, FSPAN = 210;
  const FGLOW = { t3: 'rgba(255,182,72,.62)', t4: 'rgba(255,84,84,.62)', jack: 'rgba(255,206,90,.75)' };
  let fan = null;
  function fanBuild() {
    if (fan) return fan;
    const box = mk('div', ''); box.id = 'stFan'; box.setAttribute('aria-hidden', 'true');
    const glow = mk('div', 'stFanGlow', box), spin = mk('div', 'stFanSpin', box), bl = [];
    for (let i = 0; i < FN; i++) { const b = mk('div', 'stBl', spin); b.style.setProperty('--i', i); bl.push(b); }
    fan = { box: box, glow: glow, spin: spin, bl: bl, paint: '', open: false, RB: 0 };
    // the blades are loaded now, so they are there the moment the first climax opens them
    const askFan = function () { Object.keys(FAN_ART).forEach(function (k) { const im = new Image(); im.src = AU(FAN_ART[k]); }); };
    if (window.I3LATER) I3LATER.run(askFan); else askFan();   // v0.88.0 after the title (src/later.js)
    fanMount();
    fanSet(false, 0);
    return fan;
  }
  // its layer: z 0 right before the mask shelf (#headShelf, z 0 in #stage), so over the room's wall (#prsRoom) and the beat
  // props' canvas (#bpB) and under the shelf and its ball rack, the table and the wheel (#b3Back ... in #main, after), the
  // dealer, the panels, the bubbles, the busts and the tray. No shelf (another layout): z 1 at the page's end, as the old
  // back fan was
  function fanMount() {
    const hs = document.getElementById('headShelf');
    fan.box.style.zIndex = hs ? 0 : 1;
    if (hs && hs.parentNode) { if (fan.box.nextSibling !== hs) hs.parentNode.insertBefore(fan.box, hs); }
    else if (!fan.box.parentNode) document.body.appendChild(fan.box);
  }
  // The beat props (props.js; their numbers copied here, change both together) on the left side, in their 1280 units, by the
  // music stage they are at: 1 and 2 the outer pillar (x 4 - 60), 3 the velvet curtain (its inner edge from CTOP in at the
  // top, tied back at (58, 436), out to 140 at the foot) and the valance across the top corner (to CTOP + 38, 40 down), 4
  // the inner pillar (x 84 - 128 from its head at y 214), 5 the garland from (32, 46) to (CTOP + 40, 98) sagging 46, its
  // bulbs 14 round. propEdge(y, st): how far in they reach at the height y. The right side is their mirror
  const CTOP = { 3: 220, 4: 262, 5: 306 };
  const curtCache = {};
  function curtPts(top) {
    if (curtCache[top]) return curtCache[top];
    const segs = [[[top, -8], [top - 10, 170], [98, 330], [58, 436]], [[58, 436], [32, 520], [120, 640], [140, 728]]], pts = [];
    segs.forEach(function (p) {
      for (let i = 0; i <= 24; i++) {
        const u = i / 24, v = 1 - u;
        pts.push([v * v * v * p[0][0] + 3 * v * v * u * p[1][0] + 3 * v * u * u * p[2][0] + u * u * u * p[3][0],
                  v * v * v * p[0][1] + 3 * v * v * u * p[1][1] + 3 * v * u * u * p[2][1] + u * u * u * p[3][1]]);
      }
    });
    return (curtCache[top] = pts);
  }
  function propEdge(y, st) {
    let e = st >= 1 ? 62 : 0;
    if (st >= 3) {
      const top = CTOP[Math.min(st, 5)], P = curtPts(top);
      let c = y < P[0][1] ? P[0][0] : 0;
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i];
        if ((y >= a[1] && y <= b[1]) || (y >= b[1] && y <= a[1])) c = Math.max(c, a[0] + (b[0] - a[0]) * ((y - a[1]) / ((b[1] - a[1]) || 1)));
      }
      e = Math.max(e, c + 6);
      if (y <= 40) e = Math.max(e, top + 38);
    }
    if (st >= 4 && y >= 204) e = Math.max(e, 132);
    if (st >= 5) {
      const top = CTOP[5], ax = 32, ay = 46, bx = top + 40, by = 98;
      for (let x = bx; x >= ax; x -= 4) {
        const t = (x - ax) / (bx - ax), gy = ay + (by - ay) * t + 46 * 4 * t * (1 - t);
        if (y <= gy + 14) { e = Math.max(e, x + 14); break; }
      }
    }
    return e;
  }
  function propStage() { const P = window.I3PROPS; try { const s = P && P.state && P.state(); return s && s.live ? s.st || 0 : 0; } catch (e) { return 0; } }
  // the room the fan keeps: between the props' outline on the left and its mirror on the right, the window's height
  function fanClip(x0, x1, sc, bx, by) {
    const st = propStage(), H = window.innerHeight, L = [], R = [];
    if (!st) { fan.box.style.clipPath = ''; return; }
    for (let y = -4; y <= H + 8; y += 6) {
      const e = propEdge(y / sc, st) * sc;
      L.push(Math.round(x0 + e - bx) + 'px ' + Math.round(y - by) + 'px');
      R.push(Math.round(x1 - e - bx) + 'px ' + Math.round(y - by) + 'px');
    }
    fan.box.style.clipPath = 'polygon(' + L.concat(R.reverse()).join(',') + ')';
  }
  // its place (as props.js size places the props: the frame's scale, 64 of its units out from its sides, never under the side
  // scrolls), its radius and its clip
  function layout() {
    if (!fan) return;
    const bw = document.getElementById('boardWrap');
    if (!bw || !bw.offsetWidth) return;
    const r = bw.getBoundingClientRect(), cx = r.left + r.width / 2, cy = r.top + r.height / 2;
    const de = document.documentElement, fw = parseFloat(de.style.getPropertyValue('--frameW')) || 0, vw = de.clientWidth || window.innerWidth;
    const sc = fw ? fw / 1152 : Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    let x0 = fw ? Math.max(0, (vw - fw) / 2 - 64 * sc) : 0, x1 = fw ? Math.min(vw, (vw + fw) / 2 + 64 * sc) : vw;
    if (de.classList.contains('decoOn')) {
      const dl = document.getElementById('decoL'), dr = document.getElementById('decoR');
      if (dl && dl.offsetWidth) x0 = Math.max(x0, dl.getBoundingClientRect().right);
      if (dr && dr.offsetWidth) x1 = Math.min(x1, dr.getBoundingClientRect().left);
    }
    const RB = Math.round(Math.max(r.width * 0.62, Math.min(cx - x0, x1 - cx) - 100 * sc));
    const s = fan.box.style;
    s.left = Math.round(cx) + 'px'; s.top = Math.round(cy) + 'px';
    s.setProperty('--RB', RB + 'px');
    fan.RB = RB;
    fanClip(x0, x1, sc, Math.round(cx), Math.round(cy));
    fanSize();
  }
  function fanSize() {
    const k = fan.RB / FBL.len;
    const w = Math.round(FBL.w * k) + 'px', h = Math.round(FBL.h * k) + 'px', l = Math.round(-FBL.pad * k) + 'px', t = Math.round(-FBL.h * k / 2) + 'px';
    const o = Math.round(FBL.pad * k) + 'px 50%';
    fan.bl.forEach(function (b) { const s = b.style; s.width = w; s.height = h; s.left = l; s.top = t; s.transformOrigin = o; });
  }
  // folded: every blade upright behind the dealer at half size, unseen; open: spread over FSPAN. The middle blades move first
  function fanAngle(i, open) { return open ? -FSPAN / 2 + FSPAN * i / (FN - 1) - 90 : -90; }
  function fanSet(open, ms) {
    const mid = (FN - 1) / 2;
    fan.bl.forEach(function (b, i) {
      const d = reduce ? 0 : Math.round(Math.abs(i - mid) * (open ? 12 : 10));
      b.style.transition = ms && !reduce ? 'transform ' + ms + 'ms ' + (open ? 'cubic-bezier(.16,1.28,.38,1)' : 'cubic-bezier(.5,0,.8,.4)') + ' ' + d + 'ms, opacity ' + (open ? 120 : ms) + 'ms ' + d + 'ms' : 'none';
      b.style.transform = 'rotate(' + fanAngle(i, open).toFixed(2) + 'deg) scale(' + (open ? 1 : 0.5) + ')';
      b.style.opacity = open ? 1 : 0;
    });
  }
  // it snaps open as a folding fan does, fully open in .45 s (reduced motion: at once), the tier's light blooming behind it;
  // as the blades come to rest a light runs once along each, left to right (not with reduced motion); the jackpot's sways
  function fanOpen(paint) {
    fanBuild();
    fanMount();
    layout();
    const f = fan;
    f.paint = paint;
    f.box.className = 'on ' + paint;
    f.box.style.setProperty('--fbl', 'url("' + AU(FAN_ART[paint]) + '")');
    f.box.style.setProperty('--fgl', FGLOW[paint]);
    if (!f.open) fanSet(false, 0);
    void f.box.offsetWidth;
    f.open = true;
    fanSet(true, 360);
    f.box.classList.add('lit');
    snd('fanBig');
    if (!reduce) later(380, function () { if (fan && fan.open) fan.box.classList.add('sweep'); });
  }
  // it folds (ms 0: gone at once)
  function fanClose(ms) {
    if (!fan || !fan.open) return;
    fan.open = false;
    fan.box.classList.remove('lit', 'sweep');
    fanSet(false, ms || 0);
    if (ms) snd('fold');
    const b = fan.box;
    setTimeout(function () { if (fan && !fan.open) b.className = ''; }, (ms || 0) + 200);
  }
  // v0.21 aim(t) (ui.js lifting the wheel to the middle of the screen: no longer called): an open fan follows the wheel
  function aim() { if (fan && fan.open) layout(); }

  // ---------- timers
  let raf = 0;
  function later(ms, fn) { timers.push(setTimeout(fn, Math.max(0, ms))); }
  function clearTimers() { timers.forEach(clearTimeout); timers = []; cancelAnimationFrame(raf); raf = 0; }

  // ---------- the wheel's lights: each plate's ring light and band light (ui.js draws their shapes with the plates)
  function plates() {
    const s = document.getElementById('cv3');
    if (!s || s.style.display === 'none') return [];
    return Array.prototype.filter.call(s.querySelectorAll('.c3pl'), function (g) { return g.style.display !== 'none' && !!g.querySelector('.c3rl'); });
  }
  function op(el, v) { const t = v > 0.004 ? v.toFixed(3) : '0'; if (el._o !== t) { el._o = t; el.style.opacity = t; } }
  function setL(g, ring, band, col, bcol) {
    const L = g._sl || (g._sl = { r: g.querySelector('.c3rl'), b: g.querySelector('.c3bl') });
    if (L.r) { op(L.r, ring); if (col && L.r._c !== col) { L.r._c = col; L.r.style.fill = col; } }
    if (L.b) { op(L.b, band); if (bcol && L.b._c !== bcol) { L.b._c = bcol; L.b.style.fill = bcol; } }
  }
  // the other plates dimmed (focus on sq; -1 none); one plate's money hidden (it popped out)
  function focus(P, sq) { P.forEach(function (g, i) { g.style.opacity = sq >= 0 && i !== sq ? '.38' : ''; }); }
  function hideMoney(g, on) {
    if (!g) return;
    ['.c3am', '.c3ic'].forEach(function (s) { const e = g.querySelector(s); if (e) e.style.opacity = on ? '0' : ''; });
  }
  function allOff() {
    const s = document.getElementById('cv3');
    if (!s) return;
    s.querySelectorAll('.c3pl').forEach(function (g) { if (g._sl) setL(g, 0, 0); g.style.opacity = ''; hideMoney(g, false); });
  }
  // the floor light of the cell the ball stops in (in the cell: the board lies in the floor's plane)
  function floor(sq, col) {
    document.querySelectorAll('.stFloor').forEach(function (f) { f.remove(); });
    const c = sq >= 0 ? document.querySelectorAll('#board > .cell')[sq] : null;
    if (!c || !col) return null;
    const f = document.createElement('i');
    f.className = 'stFloor';
    f.setAttribute('aria-hidden', 'true');
    f.style.setProperty('--stF', col);
    c.insertBefore(f, c.firstChild);
    void f.offsetWidth;
    f.classList.add('on');
    return f;
  }

  // ---------- the money popped out of the band (red for the jackpot); the coins fly from it (coin)
  let pop = null;   // { el, sq, red, t }
  function popOut(P, sq, amt, red) {
    popGone();
    const g = P[sq];
    if (!amt || !g) return null;
    const am = g.querySelector('.c3am'), ic = g.querySelector('.c3ic');
    let r = am && am.textContent ? am.getBoundingClientRect() : null;
    if (!r || !r.width) r = g.querySelector('.c3bd').getBoundingClientRect();
    if (!r || !r.width) return null;
    const p = document.createElement('div');
    p.id = 'stPop';
    p.setAttribute('aria-hidden', 'true');
    if (red) p.classList.add('red');
    const i = document.createElement('i');
    i.style.backgroundImage = 'url(' + AU('art/e/room/chip_ic.webp') + ')';   // v0.87.57 the money is a chip (was the coin)
    const b = document.createElement('b');
    b.textContent = amt;
    p.appendChild(i); p.appendChild(b);
    const fs = Math.max(16, Math.min(40, r.height * 1.05));
    p.style.fontSize = fs + 'px';
    document.body.appendChild(p);
    const w = p.offsetWidth, h = p.offsetHeight;
    const cx = r.left + r.width / 2 - (ic ? fs * 0.3 : 0), cy = r.top + r.height / 2;
    p.style.left = (cx - w / 2) + 'px'; p.style.top = (cy - h / 2) + 'px';
    p.style.transform = 'scale(.9)';
    hideMoney(g, true);
    void p.offsetWidth;
    p.style.transform = 'translateY(-' + (fs * 1.1).toFixed(0) + 'px) scale(' + (red ? 2.6 : 2.1) + ')';
    if (!red) snd('pop');   // v0.87.54 (T-1211-27) a chip set down; the red pot is ui.js's break (burst 4)
    const f = FX(), c = f && f.center(p);
    if (c) {
      f.glint(c.x, c.y, { L: red ? 200 : 120, rx: 60, ry: 26, life: 0.5, rgb: red ? '255,200,210' : '255,236,200' });
      f.sparks(c.x, c.y, { n: red ? 20 : 10, exact: rich(),ang: -Math.PI / 2, spread: 1.4, v0: 160, v1: 420, g: 900, drag: 0.4, life0: 0.35, life1: 0.7, pal: red ? 'red' : 'gold', w: 1.3 });
    }
    pop = { el: p, g: g, red: red, t: 0 };
    return p;
  }
  function popGone() {
    if (!pop) return;
    clearTimeout(pop.t);
    pop.el.remove();
    hideMoney(pop.g, false);
    pop = null;
  }
  // where a coin starts: the popped money (a little spread over it); null: none up.
  // v0.87.46 (T-1211-24) it melts away where it stands as the first coin leaves (stage.css .spent, .3 s), so it is gone before
  // the settlement close-up (ui.js szIn, the whole page) is in: it rode the page out to the screen's left edge, twice its
  // size, over the dimmed room, till .42 s after the last coin. Unseen, it stays the coins' start till .7 s after the last
  function coin() {
    const P = pop, f = FX();
    if (!P || !P.el.isConnected || !f) return null;
    const c = f.center(P.el);
    if (!c) return null;
    if (!P.out) { P.out = performance.now(); P.el.classList.add('spent'); }
    clearTimeout(P.t);
    P.t = setTimeout(function () { if (pop === P) popGone(); }, 700);
    return { x: c.x + (Math.random() - 0.5) * c.w * 0.6, y: c.y + (Math.random() - 0.5) * c.h * 0.4 };
  }
  // v0.87.46 (T-1211-24) for the settlement close-up (ui.js szGo): ms to wait before asking again; 0 none up (or melted), -1
  // no coin has left it yet. By its opacity now, not the clock: after a heavy moment (the jackpot's break) its fade starts a
  // frame or two after the class
  function popWait() {
    if (!pop || !pop.el.isConnected) return 0;
    if (!pop.out) return -1;
    const o = +getComputedStyle(pop.el).opacity;
    return o > 0.05 ? Math.max(40, Math.round(300 * o)) : 0;
  }

  // ---------- the API
  let A = null;   // this spin: { lv, P (the plates), target, covered, popped }
  // the spin starts: lv from pick(), ms the spin's real length (with extra(lv) added), o.sq the cell the ball will stop in
  function spin(lv, ms, o) {
    build();
    reset();
    if (!document.body) return;
    const P = plates(), n = P.length, target = o && o.sq >= 0 ? o.sq : -1;
    A = { lv: lv, P: P, target: target, covered: P.map(function (g) { return g.classList.contains('c3on'); }) };
    if (!n || target < 0 || target >= n || !rich()) return;
    if (lv >= 2) {
      later(ms * 0.3, function () { const R = window.I3PRS; if (R && document.body.classList.contains('b3d')) R.dim(DIM[lv], ms * 0.75 + 400, { on: true }); });
      [0.86, 0.93].forEach(function (p, i) { if (i < lv - 2) later(ms * p, function () { snd('heart'); }); });   // (ui.js beats at .6 and .78)
    }
    const laps = 2 + Math.min(3, lv), start = (target + 3) % n, steps = laps * n + ((target - start + n) % n);
    const col = LV_COL[Math.max(1, lv)], t0 = performance.now();
    let idx = -1;
    const loop = function (now) {
      if (!A || A.done) return;
      const u = Math.min(1, (now - t0) / ms), k = 1 - Math.pow(1 - u, 2.4);
      const head = Math.round(start + steps * k) % n;   // (round: on its cell from about 85% of the spin, waiting for the ball)
      if (head !== idx) { idx = head; snd('bulb', 0.45); }   // v0.87.54 a bulb of the chase (C8), low under the ball
      const br = lv >= 2 && !reduce ? 0.5 + 0.5 * Math.sin(now / (lv >= 3 ? 110 : 170)) : 0.5;
      for (let i = 0; i < n; i++) {
        const back = (head - i + n) % n;   // how far behind the head
        const ring = back === 0 ? 1 : back < 4 && !reduce ? [0, 0.7, 0.42, 0.2][back] : 0;
        let band = A.covered[i] && lv >= 2 ? (0.12 + 0.26 * br) * (lv >= 3 ? 1.3 : 1) : 0;
        if (back === 0) band = Math.max(band, 0.5); else if (back === 1 && !reduce) band = Math.max(band, 0.22);   // the head lights its band too
        setL(P[i], ring, band, col, '#ffb648');
      }
      if (u < 1) raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
  }
  // the ball is in its pocket. o: { tier (-1 a miss), check (the jackpot), mate, sq (its cell), pay (the band's money) }
  function land(o) {
    build();
    o = o || {};
    clearTimers();
    const P = A && A.P && A.P.length ? A.P : plates();
    if (!A) A = { lv: 0, P: P, covered: P.map(function (g) { return g.classList.contains('c3on'); }) };
    A.done = true;
    A.P = P;
    A.target = o.sq >= 0 ? o.sq : A.target;
    const t = A.target, g = P[t];
    P.forEach(function (q) { setL(q, 0, 0); });
    if (!g) return;
    if (o.tier >= 0 || o.check) {
      const col = o.check ? '#ff5a64' : '#ffd36e';
      focus(P, t);
      setL(g, 1, 0.85, col, o.check ? '#ff6a70' : '#ffc860');
      floor(t, o.check ? 'rgba(255, 80, 96, .95)' : 'rgba(255, 214, 120, .95)');
      later(700, function () {
        setL(g, 0.75, 0.55, col);
        const f = document.querySelector('.stFloor');
        if (f) f.classList.add('half');
      });
      const R = window.I3PRS;
      if (!(o.tier >= 2) && !o.check && rich() && R && document.body.classList.contains('b3d')) R.dim(0.22, 1200, { on: true });
      popOut(P, t, o.pay, false);
      return;
    }
    // a miss: the light stops cold on the ball's cell, then the covered cells' bands go out one by one
    setL(g, 1, 0, '#b8c2d4');
    later(260, function () { setL(g, 0.45, 0); });
    later(900, function () { setL(g, 0, 0); });
    let k = 0;
    A.covered.forEach(function (c, i) {
      if (!c || !P[i]) return;
      const at = 180 + k * 70;
      k++;
      later(at, function () { setL(P[i], 0, 0.6, null, '#c8d0dc'); });
      later(at + 90, function () { setL(P[i], 0, 0); P[i].style.opacity = '.32'; snd('bulb'); });
    });
    later(180 + k * 70 + 120, function () { if (k) snd('switch'); });   // v0.87.54 the big switch (C8)
    later(180 + k * 70 + 1300, function () { focus(P, -1); });
    if (A.lv >= 2 && window.I3PRS) window.I3PRS.dim(0, 0);
  }
  // the climax (ui.js runShow): tier 2 one wave of light round the ring; 3 and up the fan in its colour and the bulbs
  function wave(from, col, laps, gap) {
    const P = A ? A.P : [], n = P.length;
    if (!n || from < 0) return;
    for (let lap = 0; lap < laps; lap++) {
      for (let d = 0; d <= n / 2; d++) {
        later(lap * (n / 2 + 2) * gap + d * gap, function () {
          [from + d, from - d].forEach(function (i) {
            const q = P[(i % n + n) % n];
            if (!q) return;
            setL(q, 1, 0.7, col, col);
            later(gap * 3, function () { const keep = q === P[from]; setL(q, keep ? 0.75 : 0, keep ? 0.55 : 0); });
          });
        });
      }
    }
    snd('switch');   // v0.87.54 (was a rise)
  }
  function climax(tier) {
    build();
    if (!(tier >= 2)) return;
    if (A && A.P) focus(A.P, -1);
    if (!rich()) return;
    if (tier < 3) { wave(A ? A.target : -1, '#ffd36e', 1, 40); return; }
    fanOpen(tier >= 4 ? 't4' : 't3');   // v0.87.48 the fan behind the wheel: crimson, scarlet from tier 4
    document.documentElement.setAttribute('data-sg', tier >= 4 ? 5 : tier + 1);
    if (window.I3PROPS && window.I3PROPS.peak) window.I3PROPS.peak({ gold: false });
  }
  // the jackpot is paid (ui.js runShow): the gold fan (v0.87.48: overlapped or not), the bulbs all gold, and the pot popped
  // out of the jackpot's band as a red number (pot)
  function jackpot(mate, pot) {
    build();
    const P = A && A.P && A.P.length ? A.P : plates();
    if (!A) A = { lv: 0, P: P, covered: [], target: -1 };
    if (A.target >= 0) popOut(P, A.target, pot, true);
    if (!rich()) return;
    fanOpen('jack');
    document.documentElement.setAttribute('data-sg', mate ? 5 : 4);
    if (window.I3PROPS && window.I3PROPS.peak) window.I3PROPS.peak({ gold: true });
  }
  function lightsGone() {
    clearTimers();
    popGone();
    floor(-1, '');
    allOff();
    A = null;
  }
  // the show ends (skip: at once): the lights go, the fan folds in .32 s
  function settle(skip) {
    if (!built) return;
    lightsGone();
    document.documentElement.removeAttribute('data-sg');
    fanClose(skip ? 0 : 320);
  }
  // the next spin starts or the show is off: everything goes at once
  function reset() {
    lightsGone();
    document.documentElement.removeAttribute('data-sg');
    fanClose(0);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build);
  else build();

  window.I3STAGE = { pick: pick, extra: extra, spin: spin, land: land, climax: climax, jackpot: jackpot, coin: coin, popWait: popWait, settle: settle, reset: reset, layout: layout, aim: aim };
})();
