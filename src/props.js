/* I-0003 game A v0.87.17 (T-1210-22, docs/art-beat-props.md 2-6) the beat props, plan B: the marquee pillar stage.
   One canvas #bpB right after #prsRoom (fixed, z 0, no clicks): over the room and the pressure layer's darkening, under the
   wheel, the board, the blackboard, the mask shelf, the bubbles, the people, the dealer, #tools, #hubDock and the spin show.
   Bulb pillars at the screen's edges run with the music's beat, and the track heard brings more (idle ① the outer pillars,
   a step a bar; stage1..4 = ② the outer pillars, ③ the velvet curtain and valance, ④ inner pillars, lamps and light shafts,
   ⑤ all gold, garlands, a half-beat chase). Nothing on the title.
   The drawing is the mock's (proto/d3/fx/beat_props/v2/B/propsB.js) as it was. New here: the clock (I3MUSIC.clock(), or with
   no sound the stage's tempo on performance.now(); the music takes over on the next bar), pieces going out (0.6 s, the way
   in played back) when the stage goes down, the rests (hold(): the ball running, 30% bulbs a step a bar, 40% pieces, no
   shafts; the room darkened by a big win or the settlement close-up: the layer at .3), the settings (set(): 회전·당첨 연출
   or 화려한 당첨 연출 off = no layer; reduced motion = a still picture, pieces fade in .2 s), and the still parts drawn once
   (pillars, curtain, valance, the garlands' wires) so a frame redraws only the bulbs and the light, 30 a second, dpr at most
   1.5. It never reads or changes the game. Exposes window.I3PROPS { set, hold, peak, state }.
   v0.87.44 (T-1211-23) peak(): a win's climax lights every bulb, then runs them from the outside in for two bars. */
(function () {
  'use strict';
  const BW = 1280;
  let BH = 720;
  let cv = null, ctx = null, sc = 1, dpr = 1, W = 0, H = 0, loading = null;
  const img = {}, spr = {};
  let pat = null, PA = 1;

  // ---- the stage's numbers (1280 x 720, the left side; the right side is its mirror, at the screen's right edge) ----
  const OUT = { x: 4, w: 56, cols: [22, 42], top: 14, bot: 712, step: 22 };          // outer pillar, from ② (and ①)
  const INN = { x: 84, w: 44, col: 106, bot: 712, step: 22 };                         // inner pillar, from ④
  const SD = { head: 214, tilt: -30 };                                                // inner head top y, beam lean
  const CURT = { tie: [58, 436], foot: 140, top: { 3: 220, 4: 262, 5: 306 } };        // curtain: tie-back, foot, top inner edge
  const INK = '#14060a', MAR = '#5e1723', MAR_SH = '#3e0d17', CHAN = '#22070d';
  const BR = '#b88b3a', BR_HI = '#ecc873', BR_SH = '#7a5420';
  const GLOW = { cream: [255, 214, 150], red: [255, 70, 78], gold: [255, 192, 72] };
  const BEAM = { 4: [255, 226, 172], 5: [255, 200, 98] };
  const TEMPO = { 1: 100, 2: 120, 3: 128, 4: 136, 5: 144 };                           // the stages' tracks, for no sound
  const STEP = { idle: 1, stage1: 2, stage2: 3, stage3: 4, stage4: 5 };
  const LEAVE = 0.6, CALM = 0.2, REST = 0.2;

  function mk(w, h) { const c = document.createElement('canvas'); c.width = Math.max(1, w); c.height = Math.max(1, h); return c; }
  function load(src) { return new Promise(function (res) { const i = new Image(); i.onload = function () { res(i); }; i.onerror = function () { res(null); }; i.src = window.I3ART ? I3ART.url(src) : src; }); }   // (v0.87.42 with its hash)
  function clamp(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  function backOut(t) { const c1 = 1.4, c3 = c1 + 1; t = clamp(t); return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); }
  function cubOut(t) { t = clamp(t); return 1 - Math.pow(1 - t, 3); }
  // up in `up` s, down (squared) in `down` s
  function pulse(t, up, down) { if (t < 0) return 0; if (t < up) return t / up; const x = (t - up) / down; return x >= 1 ? 0 : (1 - x) * (1 - x); }

  function sprites() {
    const S = 16;
    function bulb(filter) { const c = mk(S, S), x = c.getContext('2d'); x.imageSmoothingEnabled = false; x.filter = filter; if (img.bulb) x.drawImage(img.bulb, 0, 0, S, S); return c; }
    spr.off = bulb('brightness(.36) saturate(.5)');
    spr.cream = bulb('brightness(2.1) sepia(.35)');
    spr.red = bulb('brightness(1.05) sepia(1) saturate(9) hue-rotate(-48deg)');
    spr.gold = bulb('brightness(1.8) sepia(1) saturate(3) hue-rotate(-10deg)');
    Object.keys(GLOW).forEach(function (k) {
      const R = k === 'gold' ? 19 : 15, c = mk(R * 2, R * 2), x = c.getContext('2d'), g = x.createRadialGradient(R, R, 0, R, R, R), q = GLOW[k].join(',');
      g.addColorStop(0, 'rgba(' + q + ',.95)'); g.addColorStop(.3, 'rgba(' + q + ',.5)'); g.addColorStop(1, 'rgba(' + q + ',0)');
      x.fillStyle = g; x.fillRect(0, 0, R * 2, R * 2);
      spr['g' + k] = c;
    });
    if (img.velvet) {   // the panel's middle, without its brass frame
      const v = mk(440, 110), vx = v.getContext('2d');
      vx.drawImage(img.velvet, 36, 25, 440, 110, 0, 0, 440, 110);
      pat = ctx.createPattern(v, 'repeat');
    }
  }

  // v0.87.24 (T-1211-08, admin 12-11 "4라운드인데도 박자장치가 안 보이고 있어", a 2000 x 993 window) the stage follows the
  // game's frame, not the window: at the frame's scale (ui.js fitZoom --frameW, the a54 frame 1152 wide at 720 high) and
  // 64 of its units out from its sides, as at 1280 x 720, but never under the side scrolls (#decoL / #decoR, html.decoOn:
  // z 0 after this canvas, opaque) nor past the window. The pillars run the window's height (bulbs to its foot). x0 / x1:
  // the left side's origin and the right side's mirror line, css px. Looked at each frame (inline styles only), so a
  // resized window is followed at once
  const FW = 1152, FM = 64;
  let x0 = 0, x1 = 0, boxKey = '';
  function boxNow() {
    const s = document.documentElement.style;
    return [window.innerWidth, window.innerHeight, s.getPropertyValue('--frameW'), s.getPropertyValue('--decoW'), document.documentElement.classList.contains('decoOn')].join('|');
  }
  function size() {
    if (!cv) return;
    dpr = Math.min(1.5, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
    const de = document.documentElement, fw = parseFloat(de.style.getPropertyValue('--frameW')) || 0, vw = de.clientWidth || W;
    if (fw > 0) {
      const fl = (vw - fw) / 2;
      sc = fw / FW;
      x0 = Math.max(0, fl - FM * sc); x1 = Math.min(vw, fl + fw + FM * sc);
      if (de.classList.contains('decoOn')) {
        const l = document.getElementById('decoL'), r = document.getElementById('decoR');
        if (l && l.offsetWidth) x0 = Math.max(x0, l.getBoundingClientRect().right);
        if (r && r.offsetWidth) x1 = Math.min(x1, r.getBoundingClientRect().left);
      }
    } else { sc = Math.min(W / BW, H / 720); x0 = 0; x1 = W; }
    BH = H / sc;
    OUT.bot = INN.bot = Math.round(BH - 8);
    boxKey = boxNow();
    cache.key = '';
  }

  function mount() {
    if (cv) return Promise.resolve(cv);
    if (loading) return loading;
    loading = Promise.all([load('art/e/mask/bulb.webp'), load('art/e/mask/velvet_panel.webp')]).then(function (r) {
      img.bulb = r[0]; img.velvet = r[1];
      cv = document.createElement('canvas');
      cv.id = 'bpB';
      cv.setAttribute('aria-hidden', 'true');
      cv.style.cssText = 'position:fixed;left:0;top:0;width:100%;height:100%;z-index:0;pointer-events:none;transition:filter .9s linear;';
      const room = document.getElementById('prsRoom') || document.getElementById('b3Room');
      if (room && room.parentNode) room.parentNode.insertBefore(cv, room.nextSibling); else document.body.insertBefore(cv, document.body.firstChild);
      ctx = cv.getContext('2d');
      size();
      sprites();
      window.addEventListener('resize', size);
      fb.t0 = performance.now() / 1000;
      show();
      raf = requestAnimationFrame(frame);
      return cv;
    });
    return loading;
  }

  // ---- pieces (drawn for the left side; the right side is drawn through a mirror). PA: the piece's opacity (a still
  // picture's fade in and out) ----
  function rect(x, y, w, h, c) { ctx.fillStyle = c; ctx.fillRect(x, y, w, h); }
  function collar(x, w, y, h, lit) {
    rect(x - 5, y - 2, w + 10, h + 4, INK);
    rect(x - 3, y, w + 6, h, BR);
    rect(x - 3, y, w + 6, 2, lit ? '#fff0b8' : BR_HI);
    rect(x - 3, y + h - 2, w + 6, 2, BR_SH);
  }
  function body(x, w, y0, y1, lit) {
    const h = y1 - y0;
    rect(x - 3, y0, w + 6, h, INK);
    rect(x, y0, w, h, MAR);
    rect(x + Math.round(w * .6), y0, w - Math.round(w * .6), h, MAR_SH);
    rect(x + 2, y0, 4, h, lit ? BR_HI : BR); rect(x + 2, y0, 1, h, lit ? '#fff2c2' : BR_HI);
    rect(x + w - 6, y0, 4, h, BR_SH);
    rect(x + 9, y0, w - 18, h, CHAN);
    rect(x + 9, y0, 2, h, '#3a0c15');
  }
  function outerPillar(dx, lit) {
    const x = OUT.x + dx, w = OUT.w;
    body(x, w, -10, BH + 10, lit);
    for (let y = 120; y < BH - 40; y += 154) collar(x, w, y, 10, lit);
    collar(x, w, BH - 30, 30, lit);    // the foot
    collar(x, w, -4, 22, lit);         // the top
  }
  function globe(cx, y, lamp) {
    const g = Math.max(.15, lamp);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.arc(cx, y + 1, 9, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = 'rgb(' + Math.round(70 + 185 * g) + ',' + Math.round(40 + 190 * g) + ',' + Math.round(30 + 140 * g) + ')';
    ctx.beginPath(); ctx.arc(cx, y + 1, 7, 0, Math.PI * 2); ctx.fill();
  }
  function innerPillar(dy, head, lit, lamp) {
    const x = INN.x, w = INN.w, y = head + dy;
    body(x, w, y + 26, BH + 10, lit);
    for (let yy = y + 150; yy < BH - 40; yy += 140) collar(x, w, yy, 8, lit);
    // the head: two brass tiers and a lamp in a bowl
    rect(x - 13, y + 8, w + 26, 20, INK); rect(x - 10, y + 10, w + 20, 16, MAR); rect(x - 10 + Math.round((w + 20) * .6), y + 10, Math.round((w + 20) * .4), 16, MAR_SH);
    rect(x - 10, y + 10, w + 20, 3, lit ? BR_HI : BR); rect(x - 10, y + 23, w + 20, 3, BR_SH);
    collar(x, w, y + 26, 8, lit);
    const cx = x + w / 2;
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse(cx, y + 8, 19, 12, 0, 0, Math.PI); ctx.fill();
    ctx.fillStyle = BR; ctx.beginPath(); ctx.ellipse(cx, y + 8, 16, 9, 0, 0, Math.PI); ctx.fill();
    rect(cx - 16, y + 6, 32, 3, lit ? BR_HI : '#d4a855');
    globe(cx, y, lamp);
  }
  // a light shaft from the lamp up past the top of the screen (soft sides from three passes)
  function beam(cx, y, tilt, lv, col) {
    if (lv <= 0.01) return;
    ctx.save();
    ctx.globalCompositeOperation = 'lighter';
    const q = col.join(',');
    [[1, .22], [.62, .34], [.3, .5]].forEach(function (p) {
      const bw = 26 * p[0] + 6, tw = 230 * p[0];
      const g = ctx.createLinearGradient(0, y, 0, -20);
      g.addColorStop(0, 'rgba(' + q + ',' + (p[1] * lv).toFixed(3) + ')');
      g.addColorStop(.55, 'rgba(' + q + ',' + (p[1] * lv * .45).toFixed(3) + ')');
      g.addColorStop(1, 'rgba(' + q + ',0)');
      ctx.fillStyle = g;
      ctx.beginPath();
      ctx.moveTo(cx - bw / 2, y); ctx.lineTo(cx + bw / 2, y);
      ctx.lineTo(cx + tilt + tw / 2, -20); ctx.lineTo(cx + tilt - tw / 2, -20);
      ctx.closePath(); ctx.fill();
    });
    const r = ctx.createRadialGradient(cx, y, 0, cx, y, 34);
    r.addColorStop(0, 'rgba(' + q + ',' + (.9 * lv).toFixed(3) + ')'); r.addColorStop(1, 'rgba(' + q + ',0)');
    ctx.fillStyle = r; ctx.fillRect(cx - 34, y - 34, 68, 68);
    ctx.restore();
  }
  // warm light on the wall and the velvet beside the pillars (added light), strongest at the edge
  function wash(lv, col) {
    if (lv <= 0.01) return;
    ctx.save(); ctx.globalCompositeOperation = 'lighter';
    const g = ctx.createLinearGradient(0, 0, 200, 0), q = col.join(',');
    g.addColorStop(0, 'rgba(' + q + ',' + (.5 * lv).toFixed(3) + ')'); g.addColorStop(.35, 'rgba(' + q + ',' + (.2 * lv).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + q + ',0)');
    ctx.fillStyle = g; ctx.fillRect(-10, -10, 210, BH + 20);
    ctx.restore();
  }

  // the curtain's inner edge, for an opening `open` (0..1) and the stage's top width
  function edgePts(topIn, open) {
    const o = -8, pts = [], segs = [
      [[topIn, -8], [topIn - 10, 170], [CURT.tie[0] + 40, 330], CURT.tie],
      [CURT.tie, [CURT.tie[0] - 26, 520], [CURT.foot - 20, 640], [CURT.foot, BH + 8]]];
    segs.forEach(function (s, si) {
      for (let i = si ? 1 : 0; i <= 24; i++) {
        const t = i / 24, u = 1 - t;
        const x = u * u * u * s[0][0] + 3 * u * u * t * s[1][0] + 3 * u * t * t * s[2][0] + t * t * t * s[3][0];
        const y = u * u * u * s[0][1] + 3 * u * u * t * s[1][1] + 3 * u * t * t * s[2][1] + t * t * t * s[3][1];
        pts.push([o + (x - o) * open, y]);
      }
    });
    return pts;
  }
  function edgeAt(pts, y) {
    for (let i = 1; i < pts.length; i++) if (pts[i][1] >= y) { const a = pts[i - 1], b = pts[i], t = (y - a[1]) / Math.max(1e-6, b[1] - a[1]); return a[0] + (b[0] - a[0]) * t; }
    return pts[pts.length - 1][0];
  }
  function curtainPath(pts) {
    const o = -8;
    ctx.beginPath(); ctx.moveTo(o, -8);
    pts.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
    ctx.lineTo(o, BH + 8); ctx.closePath();
  }
  // light: the bar's light over the folds (only.light: that light alone, for the still parts' overlay)
  function curtain(topIn, open, light, lit, only) {
    if (open <= 0.01) return;
    const pts = edgePts(topIn, open), o = -8, N = 9;
    ctx.save();
    curtainPath(pts);
    if (only) {
      ctx.clip();
      for (let k = 0; k < N; k++) band(pts, (k + .58) / N, (k + .72) / N, 'rgba(214,70,86,.3)');
      const g = ctx.createRadialGradient(40, 300, 10, 40, 300, 360);
      g.addColorStop(0, 'rgba(255,120,90,.34)'); g.addColorStop(1, 'rgba(255,120,90,0)');
      ctx.fillStyle = g; ctx.fillRect(o, -8, 420, BH + 16);
      ctx.restore();
      return;
    }
    // the gold trim under the velvet's edge, then the velvet
    ctx.lineWidth = 12; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 7; ctx.strokeStyle = lit ? '#e8bd5c' : '#c3923a'; ctx.stroke();
    ctx.fillStyle = '#6a101d'; ctx.fill();
    ctx.clip();
    if (pat) { ctx.fillStyle = pat; ctx.globalAlpha = .9 * PA; ctx.fillRect(o, -8, 420, BH + 16); ctx.globalAlpha = PA; }
    // folds: hard two-tone shadow bands and a thin lit ridge, from the top through the tie-back to the foot
    for (let k = 0; k < N; k++) {
      band(pts, (k + .08) / N, (k + .5) / N, 'rgba(36,3,10,.62)');
      band(pts, (k + .58) / N, (k + .72) / N, 'rgba(214,70,86,' + (.26 + .3 * light).toFixed(3) + ')');
    }
    if (light > 0.01) {
      ctx.globalCompositeOperation = 'lighter';
      const g = ctx.createRadialGradient(40, 300, 10, 40, 300, 360);
      g.addColorStop(0, 'rgba(255,120,90,' + (.34 * light).toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,120,90,0)');
      ctx.fillStyle = g; ctx.fillRect(o, -8, 420, BH + 16);
      ctx.globalCompositeOperation = 'source-over';
    }
    ctx.restore();
    // the tie-back: a gold rope band and a tassel
    const tx = edgeAt(pts, CURT.tie[1]), ty = CURT.tie[1], gold = lit ? '#efc766' : '#c99a3e';
    ctx.fillStyle = INK; ctx.beginPath(); ctx.ellipse((o + tx) / 2, ty, (tx - o) / 2 + 6, 10, 0, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.ellipse((o + tx) / 2, ty, (tx - o) / 2 + 3, 6, 0, 0, Math.PI * 2); ctx.fill();
    rect(tx - 4, ty, 8, 26, INK); rect(tx - 2, ty, 4, 24, gold);
    ctx.fillStyle = INK; ctx.beginPath(); ctx.moveTo(tx - 9, ty + 46); ctx.lineTo(tx + 9, ty + 46); ctx.lineTo(tx + 4, ty + 22); ctx.lineTo(tx - 4, ty + 22); ctx.fill();
    ctx.fillStyle = gold; ctx.beginPath(); ctx.moveTo(tx - 6, ty + 43); ctx.lineTo(tx + 6, ty + 43); ctx.lineTo(tx + 2, ty + 25); ctx.lineTo(tx - 2, ty + 25); ctx.fill();
  }
  function band(pts, u0, u1, col) {
    const o = -8, L = [], R = [];
    for (let y = -8; y <= BH + 8; y += 8) {
      const e = edgeAt(pts, y);
      L.push([o + (e - o) * u0, y]); R.push([o + (e - o) * u1, y]);
    }
    ctx.fillStyle = col; ctx.beginPath(); ctx.moveTo(L[0][0], L[0][1]);
    L.forEach(function (p) { ctx.lineTo(p[0], p[1]); });
    for (let i = R.length - 1; i >= 0; i--) ctx.lineTo(R[i][0], R[i][1]);
    ctx.closePath(); ctx.fill();
  }
  // the valance across the top corner: a velvet strip with scallops and a gold edge
  function valGeo(w, open) {
    const o = -8, W2 = (w - o) * open, n = Math.max(1, Math.round(W2 / 46));
    return { o: o, W: W2, y0: -6 + (1 - open) * -40, h: 34, n: n, sw: W2 / n, y: -6 + (1 - open) * -40 + 24 };
  }
  function valance(w, open, lit) {
    if (open <= 0.01) return;
    const v = valGeo(w, open), o = v.o, y = v.y0, h = v.h;
    ctx.save();
    ctx.beginPath(); ctx.moveTo(o, y);
    ctx.lineTo(o + v.W, y); ctx.lineTo(o + v.W, y + h - 10);
    for (let i = v.n - 1; i >= 0; i--) ctx.quadraticCurveTo(o + v.sw * (i + .5), y + h + 14, o + v.sw * i, y + h - 10);
    ctx.closePath();
    ctx.lineWidth = 10; ctx.strokeStyle = INK; ctx.stroke();
    ctx.lineWidth = 5; ctx.strokeStyle = lit ? '#efc766' : '#c99a3e'; ctx.stroke();
    ctx.fillStyle = '#721321'; ctx.fill();
    ctx.clip();
    if (pat) { ctx.globalAlpha = .85 * PA; ctx.fillStyle = pat; ctx.fillRect(o, y - 4, v.W + 8, h + 30); ctx.globalAlpha = PA; }
    for (let i = 0; i < v.n; i++) { ctx.fillStyle = 'rgba(36,3,10,.55)'; ctx.fillRect(o + v.sw * i + v.sw * .62, y, v.sw * .3, h + 20); }
    ctx.restore();
  }

  // ---- bulbs ----
  let LIST = [];
  function bulb(x, y, lv, col, al) { LIST.push([x, y, lv, col, al]); }
  function flushBulbs(gk) {
    let i, b;
    for (i = 0; i < LIST.length; i++) { b = LIST[i]; ctx.globalAlpha = b[4]; ctx.drawImage(spr.off, b[0] - 8, b[1] - 8); }
    for (i = 0; i < LIST.length; i++) { b = LIST[i]; if (b[2] > .01) { ctx.globalAlpha = clamp(b[2]) * b[4]; ctx.drawImage(spr[b[3]], b[0] - 8, b[1] - 8); } }
    ctx.globalCompositeOperation = 'lighter';
    for (i = 0; i < LIST.length; i++) { b = LIST[i]; if (b[2] > .01) { const g = spr['g' + b[3]]; ctx.globalAlpha = clamp(b[2] * gk) * b[4]; ctx.drawImage(g, b[0] - g.width / 2, b[1] - g.height / 2); } }
    ctx.globalCompositeOperation = 'source-over'; ctx.globalAlpha = 1;
    LIST = [];
  }
  // 1 of 3 rows lit, the lit rows step up by one each time `s` goes up
  function chaseOn(r, s) { return ((r - s) % 3 + 3) % 3 === 0; }
  // a garland of bulbs between two points, sagging by `sag`: its points (the first m of n, as it reaches out)
  function garPts(a, b, sag, open) {
    const n = Math.max(2, Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]) / 20)), m = Math.round(n * open), P = [];
    if (m < 1) return P;
    for (let i = 0; i <= m; i++) { const t = i / n; P.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)]); }
    return P;
  }
  function wire(P) {
    if (P.length < 2) return;
    ctx.strokeStyle = INK; ctx.lineWidth = 3; ctx.beginPath(); ctx.moveTo(P[0][0], P[0][1]);
    P.forEach(function (p) { ctx.lineTo(p[0], p[1]); }); ctx.stroke();
    ctx.strokeStyle = BR_SH; ctx.lineWidth = 1; ctx.stroke();
  }
  function garlands(topIn, open) {
    return [garPts([OUT.x + OUT.w / 2, 150], [INN.x + INN.w / 2, SD.head + 30], 34, open), garPts([OUT.x + OUT.w / 2, 46], [topIn + 40, 98], 46, open)];
  }

  // ---- the pieces' comings and goings. A piece: on, since (s), from (where it was then: 0..1), how long and how ----
  const P = {
    out: { lv: 1, dur: 0.45, ease: backOut, on: false, t: -99, g0: 0 },
    curt: { lv: 3, dur: 0.55, ease: cubOut, on: false, t: -99, g0: 0 },
    inn: { lv: 4, dur: 0.5, ease: backOut, on: false, t: -99, g0: 0 },
    gar: { lv: 5, dur: 0.4, ease: cubOut, on: false, t: -99, g0: 0 }
  };
  const PK = ['out', 'curt', 'inn', 'gar'];
  // g: how far in (the slide, the opening), al: its opacity, done: still
  function pv(p, now) {
    const d = now - p.t;
    if (calm) {
      const u = clamp(d / CALM);
      return { g: (p.on || u < 1) ? 1 : 0, al: p.on ? p.g0 + (1 - p.g0) * u : p.g0 * (1 - u), done: u >= 1 };
    }
    if (p.on) { const u = d / p.dur; return { g: u >= 1 ? 1 : p.g0 + (1 - p.g0) * p.ease(u), al: 1, done: u >= 1 }; }
    const u = d / LEAVE;
    return { g: u >= 1 ? 0 : p.g0 * p.ease(1 - u), al: 1, done: u >= 1 };
  }
  function stepTo(st, now) {
    PK.forEach(function (k) {
      const p = P[k], on = st >= p.lv;
      if (on === p.on) return;
      const v = pv(p, now);
      p.g0 = calm ? v.al : v.g; p.on = on; p.t = now;
    });
  }

  // ---- the clock: the music's (what is heard), else the stage's tempo; { st, gbeat, len (a bar, s) } ----
  const fb = { t0: 0, beat0: 0, bpm: 100, st: 0 };
  let src = 'fb', lastBar = null, cur = { st: 0, gbeat: 0, len: 2 };
  function clockNow(now) {
    const M = window.I3MUSIC, mc = M && M.clock ? M.clock() : null;
    const fgb = fb.beat0 + (now - fb.t0) * fb.bpm / 60, fbar = Math.floor(fgb / 4);
    if (mc && src === 'fb' && (fb.st === 0 || fbar !== Math.floor(cur.gbeat / 4))) src = 'mu';   // on the next bar
    if (!mc) src = 'fb';
    if (src === 'mu') {
      const gb = mc.bar * 4 + mc.beat;
      cur = { st: STEP[mc.id] || 0, gbeat: gb, len: mc.len };
      fb.beat0 = gb; fb.t0 = now; fb.bpm = 240 / mc.len; fb.st = cur.st;   // no sound next: it goes on from here
      return cur;
    }
    // no sound: the track the game wants, in on the next bar (at once if nothing is up)
    const want = M ? STEP[M.state().desired] || 0 : 0;
    if (want !== fb.st && (fb.st === 0 || want === 0 || fbar !== Math.floor(cur.gbeat / 4))) {
      fb.beat0 = fb.st === 0 ? 0 : fbar * 4; fb.t0 = now; fb.bpm = TEMPO[want] || 100; fb.st = want;
      cur = { st: want, gbeat: fb.beat0, len: 240 / fb.bpm };
      return cur;
    }
    cur = { st: fb.st, gbeat: fgb, len: 240 / fb.bpm };
    return cur;
  }

  // ---- the still parts, drawn once per stage (left side, device px) ----
  const cache = { key: '', back: null, light: null, front: null };
  function stillParts(st, lit5, V, topIn) {
    const key = [st, lit5, V.out.g, V.curt.g, V.inn.g, V.gar.g, W, H, dpr].join(',');
    if (cache.key === key) return;
    const kk = sc * dpr, cw = Math.ceil(400 * kk), ch = cv.height, keep = ctx;
    function into(fn) {
      const c = mk(cw, ch);
      ctx = c.getContext('2d'); ctx.setTransform(kk, 0, 0, kk, 0, 0);
      fn(); ctx = keep; return c;
    }
    PA = 1;
    cache.back = V.curt.g ? into(function () { curtain(topIn, 1, 0, lit5); valance(topIn + 30, 1, lit5); }) : null;
    cache.light = V.curt.g ? into(function () { curtain(topIn, 1, 1, lit5, true); }) : null;
    cache.front = into(function () {
      if (V.inn.g) innerPillar(0, SD.head, lit5, 0);
      if (V.out.g) outerPillar(0, lit5);
      if (V.gar.g) garlands(topIn, 1).forEach(wire);
    });
    cache.key = key;
  }

  // ---- a frame ----
  let spinOn = false, spinChase = false, spinT = -99, spinK0 = 0, release = false;
  function spinK(now) { const u = clamp((now - spinT) / REST); return spinOn ? spinK0 + (1 - spinK0) * u : spinK0 * (1 - u); }
  // v0.87.44 (T-1211-23, docs/art-beat-props.md 6-1 · 6-2) a win's climax (peak): every bulb lit at once for a beat, then for two
  // bars they run from the outside in (the outer pillar's two rows, the inner pillar, the garlands and the valance: a step every
  // half beat), gold at the jackpot; the ball's rest and the dark room set aside meanwhile. Reduced motion: all lit, still
  const PEAK = 9;   // beats: 1 all lit + 8 running
  let peakB = null, peakAt = false, peakGold = false;
  function peakPh(c) { return peakB === null ? -1 : c.gbeat - peakB; }
  function paint(c, now) {
    const ph = peakPh(c), pk = ph >= 0 && ph < PEAK;
    const st = c.st, kk = sc * dpr, k = pk ? 0 : spinK(now);
    const gb = Math.floor(c.gbeat), bi = ((gb % 4) + 4) % 4, beatT = (c.gbeat - gb) * c.len / 4, barT = (c.gbeat / 4 - Math.floor(c.gbeat / 4)) * c.len;
    let kick = st <= 1 ? pulse(barT, .04, .26) : pulse(beatT, .04, .26), barP = pulse(barT, .07, .7), beatP = pulse(beatT, .05, .34);
    if (calm) { kick = 0; barP = beatP = .5; }
    const col2 = st >= 5 ? 'gold' : 'cream', swap = st >= 3 && st < 5 && bi % 2 === 1;
    function colOf0(r, i) { if (st < 3 || st >= 5) return col2; return ((r + i + (swap ? 1 : 0)) % 2) ? 'red' : 'cream'; }
    function colOf(r, i) { return pk && peakGold ? 'gold' : colOf0(r, i); }
    // the peak's light of a bulb in line ln from the outside (0, 1 the outer pillar's rows, 2 the inner pillar, 3 the garlands
    // and the valance), else its own (v)
    const pS = pk && ph >= 1 && !calm ? Math.floor((ph - 1) * 2) : -1;
    function pkLv(ln, v) { if (!pk) return v; return pS < 0 || ((ln - pS) % 4 + 4) % 4 === 0 ? 1 : .11; }
    // the chase's step count: ② · ③ a row a beat; ④ outer and inner take turns; ⑤ every half beat; ① and the ball running:
    // once a bar; a still picture: none
    let sOut, sIn;
    const gbar = Math.floor(c.gbeat / 4);
    if (calm) sOut = sIn = 0;
    else if (spinChase || st <= 1) sOut = sIn = gbar;
    else if (st >= 5) sOut = sIn = Math.floor(c.gbeat * 2);
    else if (st === 4) { sOut = Math.floor(gb / 2) + 1; sIn = Math.floor((gb + 1) / 2); }
    else sOut = sIn = gb;
    const runOut = st !== 4 || bi % 2 === 0, runIn = st === 4 ? bi % 2 === 1 : true;
    const LIT = .78 + (.3 - .78) * k, DIM = .11 + (.04 - .11) * k, KICK = .22 * (1 - k);
    const lit5 = st >= 5;
    const V = { out: pv(P.out, now), curt: pv(P.curt, now), inn: pv(P.inn, now), gar: pv(P.gar, now) };
    const still = V.out.done && V.curt.done && V.inn.done && V.gar.done;
    const aOut = V.out.g, aCurt = V.curt.g, aIn = V.inn.g, a5 = V.gar.g;
    const topIn = CURT.top[3] + (CURT.top[4] - CURT.top[3]) * aIn + (CURT.top[5] - CURT.top[4]) * a5;
    const curtLight = st >= 3 ? barP * (1 - k) : 0;
    const b4 = .14 + .72 * barP, b5 = .24 + .72 * beatP;
    const bLv = (st >= 5 ? b4 + (b5 - b4) * a5 : st === 4 ? b4 : .14) * aIn * (1 - k);
    const w0 = st >= 5 ? .22 + .26 * beatP : st === 4 ? .18 + .2 * barP : st === 3 ? .15 + .18 * barP * aCurt : .12 * aOut;
    const wLv = w0 * (1 - k) + .06 * k * aOut;
    const wCol = st >= 5 ? [255, 186, 80] : st >= 3 ? [255, 104, 78] : [255, 176, 110];
    const dyIn = (1 - aIn) * 460, dxOut = -(1 - aOut) * 80;
    if (still) stillParts(st, lit5, V, topIn);

    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, cv.width, cv.height);
    // (v0.87.24 each side from its own edge of the frame, x0 / x1, and kept to its half of it)
    const e0 = x0 * dpr, e1 = x1 * dpr, mid = (e0 + e1) / 2;
    for (let side = 0; side < 2; side++) {
      const px = side ? [-1, 0, 0, 1, e1, 0] : [1, 0, 0, 1, e0, 0], lx = side ? [-kk, 0, 0, kk, e1, 0] : [kk, 0, 0, kk, e0, 0];
      ctx.save();
      ctx.beginPath(); ctx.rect(side ? mid : e0, 0, side ? e1 - mid : mid - e0, cv.height); ctx.clip();
      let G = null;
      if (still) {
        ctx.setTransform.apply(ctx, px);
        if (cache.back) ctx.drawImage(cache.back, 0, 0);
        if (cache.light && curtLight > .01) { ctx.globalCompositeOperation = 'lighter'; ctx.globalAlpha = curtLight; ctx.drawImage(cache.light, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; }
        ctx.setTransform.apply(ctx, lx);
        wash(wLv, wCol);
        if (aIn > 0) beam(INN.x + INN.w / 2, SD.head, SD.tilt, bLv, BEAM[lit5 ? 5 : 4]);
        ctx.setTransform.apply(ctx, px);
        ctx.drawImage(cache.front, 0, 0);
        ctx.setTransform.apply(ctx, lx);
        if (aIn > 0) globe(INN.x + INN.w / 2, SD.head, bLv);
        if (a5 > 0) G = garlands(topIn, 1);
      } else {
        ctx.setTransform.apply(ctx, lx);
        if (aCurt > 0.01) { PA = V.curt.al; ctx.globalAlpha = PA; curtain(topIn, aCurt, curtLight, lit5); valance(topIn + 30, aCurt, lit5); ctx.globalAlpha = 1; PA = 1; }
        wash(wLv, wCol);
        if (aIn > 0.001) {
          beam(INN.x + INN.w / 2, SD.head + dyIn, SD.tilt, bLv * V.inn.al, BEAM[lit5 ? 5 : 4]);
          PA = V.inn.al; ctx.globalAlpha = PA; innerPillar(dyIn, SD.head, lit5, bLv); ctx.globalAlpha = 1; PA = 1;
        }
        if (aOut > 0.001) { PA = V.out.al; ctx.globalAlpha = PA; outerPillar(dxOut, lit5); ctx.globalAlpha = 1; PA = 1; }
        if (a5 > 0.001) { G = garlands(topIn, a5); ctx.globalAlpha = V.gar.al; G.forEach(wire); ctx.globalAlpha = 1; }
      }
      // the ball running: all of it 40%, black .6 over what is drawn
      if (k > 0.001) { ctx.save(); ctx.globalCompositeOperation = 'source-atop'; ctx.fillStyle = 'rgba(8,2,4,' + (.6 * k).toFixed(3) + ')'; ctx.fillRect(-10, -10, 700, BH + 20); ctx.restore(); }
      // the bulbs
      if (aOut > 0.001) {
        for (let r = 0, y = OUT.bot; y >= OUT.top; r++, y -= OUT.step) {
          for (let i = 0; i < 2; i++) bulb(OUT.cols[i] + dxOut, y, pkLv(i, chaseOn(r, sOut) ? LIT + (runOut ? KICK * kick : 0) : DIM), colOf(r, i), V.out.al);
        }
      }
      if (aIn > 0.001) {
        for (let r = 0, y = INN.bot + dyIn; y >= SD.head + dyIn + 52; r++, y -= INN.step) bulb(INN.col, y, pkLv(2, chaseOn(r, sIn) ? LIT + (runIn ? KICK * kick : 0) : DIM), colOf(r, 1), V.inn.al);
      }
      if (G) G.forEach(function (Q, gi) { for (let i = 1; i < Q.length; i++) bulb(Q[i][0], Q[i][1] + 6, pkLv(3, chaseOn(i + gi, sOut) ? LIT + KICK * kick : (LIT + KICK * kick) * .14), 'gold', V.gar.al); });
      if (a5 > 0.01 && aCurt > 0.01) {
        const v = valGeo(topIn + 30, aCurt);
        for (let i = 1; i < v.n; i++) bulb(-8 + v.sw * i, v.y + 2, pkLv(3, chaseOn(i, sOut) ? LIT + KICK * kick : DIM), 'gold', V.gar.al);
      }
      flushBulbs(1 - .5 * k);
      ctx.restore();
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  // ---- the loop (30 a second; a hidden window stops it) and the switches ----
  let raf = 0, lastMs = 0, live = false, calm = false, drawn = false, shown = null;
  // up only over the 3D table (board3d.js puts body.b3d on once it has laid the room out, and off for the flat board)
  function up() { return live && document.body.classList.contains('b3d'); }
  function show() { const on = up(); if (cv && on !== shown) { shown = on; cv.style.display = on ? '' : 'none'; } }
  function darkSync() {
    const r = document.getElementById('prsRoom'), on = peakB === null && (!!(r && r.classList.contains('win')) || document.documentElement.classList.contains('szOn'));
    if (on === (cv.dataset.dark === '1')) return;
    cv.dataset.dark = on ? '1' : '';
    cv.style.transition = 'filter ' + (on ? '.2s' : '.9s') + ' linear';
    cv.style.filter = on ? 'brightness(.3)' : '';
  }
  function frame(ms) {
    raf = requestAnimationFrame(frame);
    if (ms - lastMs < 31) return;
    lastMs = ms;
    show();
    if (!shown) return;
    if (boxNow() !== boxKey) size();   // v0.87.24 the window or the frame changed
    const now = ms / 1000, c = clockNow(now), bar = Math.floor(c.gbeat / 4);
    if (release && lastBar !== null && bar !== lastBar) { release = false; spinK0 = spinK(now); spinOn = false; spinChase = false; spinT = now; }
    lastBar = bar;
    if (peakAt) { peakAt = false; peakB = c.gbeat; }   // (the peak starts on the clock's beat as it is now)
    if (peakB !== null && peakPh(c) >= PEAK) peakB = null;
    stepTo(c.st, now);
    darkSync();
    const any = PK.some(function (k) { const v = pv(P[k], now); return P[k].on || !v.done; });
    if (!any) { if (drawn) { ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.clearRect(0, 0, cv.width, cv.height); drawn = false; } return; }
    paint(c, now); drawn = true;
  }
  // o: on (the 3D table, looked at here, and회전·당첨 연출 on), calm (reduced motion), rich (화려한 당첨 연출; off: none, for slow PCs)
  function set(o) {
    o = o || {};
    live = !!o.on && o.rich !== false;
    if (calm !== !!o.calm) { calm = !!o.calm; cache.key = ''; }
    if (live && !cv) { void mount(); return; }
    show();
  }
  // the ball running (doSpin) and resting (landed): down in .2 s, back on the next bar's first beat
  function hold(on) {
    const now = performance.now() / 1000;
    if (on) { release = false; if (!spinOn) { spinK0 = spinK(now); spinOn = true; spinT = now; } spinChase = true; }
    else if (spinOn) release = true;
  }
  // v0.87.44 a win's climax (stage.js climax · jackpot): o.gold for the jackpot. Nothing while the layer is off
  function peak(o) {
    if (!live) return;
    peakAt = true; peakGold = !!(o && o.gold);
    if (spinOn) { release = false; spinK0 = 0; spinOn = false; spinChase = false; spinT = -99; }   // (the ball's rest is over)
  }
  window.I3PROPS = {
    set: set, hold: hold, peak: peak,
    state: function () { return { live: live, calm: calm, mounted: !!cv, st: cur.st, src: src, gbeat: cur.gbeat, spin: spinOn, peak: peakAt || peakB !== null, peakGold: peakGold, pieces: PK.filter(function (k) { return P[k].on; }) }; }
  };
})();
