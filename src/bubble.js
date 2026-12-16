/* I-0003 game A v0.87.30: the speech bubbles (T-1211-13; docs/art-bubble-1211.md 4-1 and 5, admin 12-11 pick A + C; ported
   from the art lead's draft proto/art-lead/bubble/bubble.js, 47e7608 / d66a848, with A's values only).

   - Each bubble is one SVG path: the box and its tail are one outline, so the ink runs on round the tail with no gap and
     the paper fills both (bubble.css takes the old nine pieces and the tail picture away).
   - Table speech (#npcSay, #mySay): the tail points at the speaker's head, FACE (stand.js) of the picture shown now, R % of
     the picture's height above it (the top of the head). Re-measured every frame, so it follows a mood picture, an idle
     move, a hop or a flinch; drawn again only when the size, the mood group or the head point changes. The twins speak
     together: two tails, one to each clock head.
   - The mood group (data-bm) is taken when a line is said (ui.js speak -> said) and kept for that line. Its rim, ink and
     tail are A's (STY); how it comes in is bubble.css (.bIn, once a new line).
   - Screen bubbles (.scrSay, the title and the select screen): the same drawing, the base group, the tail out of the side
     data-tail names (l r t b) at --ta along it, as before. */
(function () {
  'use strict';
  if (window.I3BUBBLE) return;
  const NS = 'http://www.w3.org/2000/svg';
  // how far the head's top is above FACE (% of the picture's height), measured per picture by the art lead: from FACE up
  // each column near FACE x until the picture is empty for 1.5 % of its height, the median
  const R = { odel: 11.3, odel_shock: 12.1, odel_sour: 12.2, odel_smirk: 15, odel_serious: 15.1, odel_bye: 10.3,
    lira: 9.7, lira_cheer: 4.7, lira_slump: 7.2, lira_nervous: 11.8, lira_spite: 13.6,
    queenie: 10.6, queenie_cheer: 0, queenie_slump: 10.5, queenie_nervous: 8.5, queenie_spite: 10,
    ella: 10.4, ella_cheer: 5.3, ella_slump: 6.3, ella_nervous: 9.9, ella_spite: 8.2,
    roka: 7.3, roka_cheer: 1.9, roka_slump: 2.4, roka_nervous: 10.3, roka_spite: 4.5 };
  // the twins: each clock head's top middle (x %, y %)
  const TWIN = { twins: [[30, 37], [66, 38]], twins_cheer: [[27, 41], [72, 45]], twins_slump: [[32, 50], [58, 55]],
    twins_nervous: [[33, 39], [65, 45]], twins_spite: [[27, 38], [64, 38]] };
  // stand.js moods -> the bubble's six groups (docs/art-bubble-1211.md 3)
  const GROUP = { shock: 'shout', cheer: 'shout', smirk: 'smug', spite: 'smug', serious: 'tense', nervous: 'tense',
    slump: 'down', bye: 'down', sour: 'sour' };
  // sizes in frame units (--u: 1.8 px at 1280 x 720). The base bubble: paper, ink and the corner shade as art/e/ui/bubble.webp
  const BASE = { ink: 1.35, r: 2.4, paper: '#facda1', shade: '#de9c66', hatch: 1,
    tw: 4.4, tcurve: 0.3, lmin: 7, lmax: 30, gap: 1.5, wob: 0, wobF: 0, rough: 0, skew: 0, sag: 0, frown: 0, echo: 0, blunt: 0 };
  // A: the outline's shape tells the mood
  const STY = {
    shout: { ink: 2.5, wob: 0.75, wobF: 0.05, rough: 0, tw: 5.6, tcurve: 0 },
    smug: { skew: 3.4, r: 0.7, tcurve: 1.1, tw: 4 },
    tense: { ink: 0.95, wob: 0.55, wobF: 0.42, rough: 1, echo: 1.5, tw: 3.4, tcurve: -0.4 },
    down: { ink: 1.15, r: 6.5, sag: 2.8, tcurve: -0.9, tw: 4 },
    sour: { ink: 1.9, r: 0.5, frown: 3.6, blunt: 2.4, lmin: 6, lmax: 9, tw: 5.6, tcurve: 0, hatch: 0 }
  };
  const TABLE = [['npcSay', 'npc', 'npcPort'], ['mySay', 'me', 'myPort']];
  const SCREEN = ['titleSay', 'selSay'];
  const SCR_U = 1.8;   // the screens are a 1280 x 720 box scaled whole (title.css .scrBox): a unit is 1.8 of its px

  function unit() { return Math.min(innerHeight / 400, innerWidth / 640); }
  function faces() { return (window.I3STAND && window.I3STAND.face) || {}; }
  function picKey(img, F) {
    const m = /\/([^\/]+)\.webp/.exec(getComputedStyle(img).backgroundImage || '');
    let k = m ? m[1] : '';
    for (let i = 0; i < 4 && k && !F[k]; i++) k = k.replace(/_(idle\d+|t\d|tm|\d+|body|fx)$/, '');   // stand.js in-betweens, idles, breaths
    if (!F[k]) k = k.split('_')[0];
    return F[k] ? k : '';
  }
  // the speaker's head tops in the viewport: [[x, y], ...] (two for the twins)
  function heads(port) {
    if (!port) return [];
    const ims = port.querySelectorAll('.pImg.on:not(.pFx)');
    const img = ims[ims.length - 1];
    if (!img) return [];
    const F = faces(), k = picKey(img, F);
    if (!k) return [];
    const r = img.getBoundingClientRect(), s = Math.min(r.width / 683, r.height / 1024), w = 683 * s, h = 1024 * s;
    const x0 = r.left + (r.width - w) / 2, y0 = r.top + r.height - h;
    if (TWIN[k]) return TWIN[k].map(function (p) { return [x0 + p[0] / 100 * w, y0 + p[1] / 100 * h]; });
    const f = F[k], rr = R[k] !== undefined ? R[k] : (R[k.split('_')[0]] || 10);
    return [[x0 + f[0] / 100 * w, y0 + (f[1] - rr) / 100 * h]];
  }
  // a little seeded noise for the wobbly lines; rough: how much of the fine ripple is in it (0 a smooth swell, 1 a shaky hand)
  function noiseFn(seed, amp, f, rough) {
    const ph = [seed * 1.7 % 6.28, seed * 3.1 % 6.28, seed * 5.3 % 6.28];
    return function (p) {
      return amp * (0.7 * Math.sin(p * f * 6.283 + ph[0]) + 0.3 * Math.sin(p * f * 2.31 * 6.283 + ph[1]) + 0.22 * rough * Math.sin(p * f * 4.7 * 6.283 + ph[2]));
    };
  }
  // the box's outline (clockwise from the top left), with each point's outward normal and the edge it is on
  function outline(w, h, ink, r, step) {
    const i = ink / 2, x0 = i, y0 = i, x1 = w - i, y1 = h - i;
    r = Math.max(0.5, Math.min(r, (x1 - x0) / 2, (y1 - y0) / 2));
    const pts = [];
    let p = 0, last = null;
    function add(x, y, nx, ny, e) { if (last) p += Math.hypot(x - last[0], y - last[1]); last = [x, y]; pts.push({ x: x, y: y, nx: nx, ny: ny, p: p, e: e }); }
    function line(ax, ay, bx, by, nx, ny, e) {
      const n = Math.max(1, Math.ceil(Math.hypot(bx - ax, by - ay) / step));
      for (let k = 0; k < n; k++) add(ax + (bx - ax) * k / n, ay + (by - ay) * k / n, nx, ny, e);
    }
    function arc(cx, cy, a0, a1) {
      const n = Math.max(2, Math.ceil(Math.abs(a1 - a0) * r / step));
      for (let k = 0; k < n; k++) { const a = a0 + (a1 - a0) * k / n; add(cx + r * Math.cos(a), cy + r * Math.sin(a), Math.cos(a), Math.sin(a), 'c'); }
    }
    line(x0 + r, y0, x1 - r, y0, 0, -1, 't');
    arc(x1 - r, y0 + r, -Math.PI / 2, 0);
    line(x1, y0 + r, x1, y1 - r, 1, 0, 'r');
    arc(x1 - r, y1 - r, 0, Math.PI / 2);
    line(x1 - r, y1, x0 + r, y1, 0, 1, 'b');
    arc(x0 + r, y1 - r, Math.PI / 2, Math.PI);
    line(x0, y1 - r, x0, y0 + r, -1, 0, 'l');
    arc(x0 + r, y0 + r, Math.PI, Math.PI * 1.5);
    return { pts: pts, x0: x0, y0: y0, x1: x1, y1: y1, r: r };
  }
  function deformer(s, w, h, u, seed) {
    const nz = s.wob ? noiseFn(seed, s.wob * u, s.wobF / u, s.rough) : null, sk = s.skew * u, sg = s.sag * u, fr = s.frown * u;
    return function (x, y, nx, ny, p) {
      if (nz && p !== undefined) { const o = nz(p); x += nx * o; y += ny * o; }
      if (sk) x += sk * (0.5 - y / h);
      const b = Math.sin(Math.PI * Math.min(1, Math.max(0, x / w)));
      // sag: the bottom (and a little of the top) droops; frown: the lid dips in the middle
      if (sg) y += sg * Math.pow(Math.max(0, y / h), 6) * b + sg * 0.3 * Math.pow(Math.max(0, 1 - y / h), 6) * b;
      if (fr) y += fr * Math.pow(Math.max(0, 1 - y / h), 6) * Math.pow(b, 1.6);
      return [x, y];
    };
  }
  function quad(a, c, b, n, out) {
    for (let k = 1; k <= n; k++) {
      const t = k / n, m = 1 - t;
      out.push([m * m * a[0] + 2 * m * t * c[0] + t * t * b[0], m * m * a[1] + 2 * m * t * c[1] + t * t * b[1]]);
    }
  }
  // one tail: from the base's right end A round the tip to its left end C (the outline runs right to left along the bottom)
  function tail(A, C, T, s, u, out) {
    const M = [(A[0] + C[0]) / 2, (A[1] + C[1]) / 2], dx = T[0] - M[0], dy = T[1] - M[1], len = Math.hypot(dx, dy) || 1;
    let px = -dy / len, py = dx / len;
    if ((A[0] - M[0]) * px + (A[1] - M[1]) * py < 0) { px = -px; py = -py; }   // (px, py) points to A's side
    const bl = s.blunt * u / 2, T1 = [T[0] + px * bl, T[1] + py * bl], T2 = [T[0] - px * bl, T[1] - py * bl];
    const bend = s.tcurve * len * 0.32;
    quad(A, [(A[0] + T1[0]) / 2 + px * bend, (A[1] + T1[1]) / 2 + py * bend], T1, 9, out);
    if (bl) out.push(T2);
    quad(T2, [(T2[0] + C[0]) / 2 + px * bend, (T2[1] + C[1]) / 2 + py * bend], C, 9, out);
  }
  function fmt(v) { return Math.round(v * 10) / 10; }
  // the tails are drawn on the bottom edge of a box turned so that side is its bottom (l r t: a screen bubble), then turned back
  const TURN = {
    b: [function (p) { return p; }, function (p) { return p; }],
    t: [function (p, w, h) { return [w - p[0], h - p[1]]; }, function (p, w, h) { return [w - p[0], h - p[1]]; }],
    l: [function (p, w) { return [p[1], w - p[0]]; }, function (p, w) { return [w - p[1], p[0]]; }],
    r: [function (p, w, h) { return [h - p[1], p[0]]; }, function (p, w, h) { return [p[1], h - p[0]]; }]
  };
  function build(w, h, s, u, targets, seed, side) {
    const T = TURN[side] || TURN.b, rot = side === 'l' || side === 'r', W = rot ? h : w, H = rot ? w : h;
    const ink = s.ink * u, step = Math.max(1.5, u * 1.3), o = outline(W, H, ink, s.r * u, step), D = deformer(s, W, H, u, seed);
    // the tails' bases on the bottom edge, right to left
    const tw = s.tw * u, lo = o.x0 + o.r + 1, hi = o.x1 - o.r - 1;
    let tails = targets.map(function (P0) {
      const P = T[0](P0, w, h), bw = Math.max(2, Math.min(tw, (hi - lo) / 2 - 1));
      const bx = Math.min(hi - bw, Math.max(lo + bw, P[0] + (W / 2 - P[0]) * 0.22));
      return { P: P, bx: bx, bw: bw };
    }).sort(function (a, b) { return b.bx - a.bx; });
    for (let k = 1; k < tails.length; k++) {   // two tails never overlap
      const a = tails[k - 1], b = tails[k];
      if (a.bx - b.bx < a.bw + b.bw + 2 * u) b.bx = a.bx - a.bw - b.bw - 2 * u;
    }
    tails = tails.filter(function (t) { return t.bx - t.bw >= lo - 0.5; });
    const pts = [], b0 = o.pts.find(function (q) { return q.e === 'b'; });
    const pb = function (x) { return b0.p + (b0.x - x); };   // where x is along the outline (the bottom runs right to left)
    let ti = 0;
    o.pts.forEach(function (q) {
      if (q.e === 'b') {
        while (ti < tails.length && q.x < tails[ti].bx + tails[ti].bw) {
          const t = tails[ti++], A = D(t.bx + t.bw, o.y1, 0, 1, pb(t.bx + t.bw)), C = D(t.bx - t.bw, o.y1, 0, 1, pb(t.bx - t.bw));
          const B = D(t.bx, o.y1, 0, 1, pb(t.bx));
          let vx = t.P[0] - B[0], vy = t.P[1] - B[1];
          const dist = Math.hypot(vx, vy) || 1;
          vx /= dist; vy /= dist;
          if (vy < 0.45) { vy = 0.45; const n = Math.hypot(vx, vy); vx /= n; vy /= n; }   // a head above the edge (a hop): point down
          const L = Math.max(s.lmin * u, Math.min(s.lmax * u, dist - s.gap * u));
          pts.push(A);
          tail(A, C, [B[0] + vx * L, B[1] + vy * L], s, u, pts);
        }
        const t = tails[ti - 1];
        if (t && q.x > t.bx - t.bw && q.x < t.bx + t.bw) return;   // inside the tail's base
      }
      pts.push(D(q.x, q.y, q.nx, q.ny, q.p));
    });
    const d = 'M' + pts.map(function (p0) { const p = T[1](p0, w, h); return fmt(p[0]) + ' ' + fmt(p[1]); }).join('L') + 'Z';
    // the corner marks of the style E bubble, on the box as it stands: a shade in the bottom right corner, three hatch
    // strokes in two corners
    const o2 = rot || side === 't' ? outline(w, h, ink, s.r * u, step) : o, D2 = rot || side === 't' ? deformer(s, w, h, u, seed) : D;
    const c = 7 * u, S1 = D2(o2.x1 - c, o2.y1), S2 = D2(o2.x1 - 1.2 * u, o2.y1 - 1.2 * u), S3 = D2(o2.x1, o2.y1 - c), S4 = D2(o2.x1 + u, o2.y1 + u);
    const shade = 'M' + [S1, S2, S3, S4].map(function (p) { return fmt(p[0]) + ' ' + fmt(p[1]); }).join('L') + 'Z';
    let hatch = '';
    if (s.hatch) {
      [[o2.x0 + 1.2 * u, o2.y0 + 3.3 * u], [o2.x1 - 5 * u, o2.y1 - 1.1 * u]].forEach(function (b) {
        [[0, 0, 1.9], [1.3, 0, 1.9], [0.7, 1.1, 1.1]].forEach(function (k) {
          const a = D2(b[0] + k[0] * u, b[1] + k[1] * u), e = D2(b[0] + (k[0] + k[2]) * u, b[1] + (k[1] - k[2]) * u);
          hatch += 'M' + fmt(a[0]) + ' ' + fmt(a[1]) + 'L' + fmt(e[0]) + ' ' + fmt(e[1]);
        });
      });
    }
    return { d: d, shade: shade, hatch: hatch, ink: ink };
  }
  function svgOf(el) {
    let g = el.querySelector(':scope > svg.bblSvg');
    if (!g) {
      g = document.createElementNS(NS, 'svg');
      g.setAttribute('class', 'bblSvg');
      g.setAttribute('aria-hidden', 'true');
      el.insertBefore(g, el.firstChild);
    }
    return g;
  }
  // paint el's bubble when what it shows changed (sig) or its drawing is gone (a new line put in with innerHTML takes the
  // svg with it: a select line as long as the one before has the same sig)
  function paint(el, s, u, T, side, sig) {
    if (sig === el._bSig && el.querySelector(':scope > svg.bblSvg')) return;
    el._bSig = sig;
    const w = el.offsetWidth, h = el.offsetHeight, b = build(w, h, s, u, T, el._bSeed || 1, side), g = svgOf(el), cid = 'bc_' + el.id;
    g.setAttribute('width', w); g.setAttribute('height', h); g.setAttribute('viewBox', '0 0 ' + w + ' ' + h);
    g.innerHTML = '<defs><clipPath id="' + cid + '"><path d="' + b.d + '"/></clipPath></defs>' +
      (s.echo ? '<path d="' + b.d + '" fill="none" stroke="#0a0406" stroke-opacity=".45" stroke-width="' + fmt(b.ink * 0.9) + '" stroke-linejoin="round" transform="translate(' + fmt(s.echo * u) + ' ' + fmt(s.echo * u * 0.7) + ')"/>' : '') +
      '<path d="' + b.d + '" fill="' + s.paper + '"/>' +
      '<g clip-path="url(#' + cid + ')">' +
        '<path d="' + b.shade + '" fill="' + s.shade + '"/>' +
        (b.hatch ? '<path d="' + b.hatch + '" fill="none" stroke="#0a0406" stroke-width="' + fmt(0.42 * u) + '" stroke-linecap="round"/>' : '') +
      '</g>' +
      '<path d="' + b.d + '" fill="none" stroke="#0a0406" stroke-width="' + fmt(b.ink) + '" stroke-linejoin="round"/>';
  }
  function lineKey(el) { const ln = el.querySelector('.tLine'); return ln ? ln.innerHTML : ''; }
  // a new line: its mood group is kept for it, the way in plays once (bubble.css .bIn), the wobble is a new one
  function groupOf(who) {
    const m = window.I3STAND && window.I3STAND.mood ? window.I3STAND.mood(who) : '';
    return GROUP[m] || 'base';
  }
  function fresh(el, who) {
    el._bLine = lineKey(el); el._bSeed = (el._bSeed || 0) + 1; el._bSig = ''; el._bAt = performance.now(); el._aimSide = '';
    el.dataset.bm = groupOf(who);
    el.classList.remove('bIn'); void el.offsetWidth; el.classList.add('bIn');
  }
  // v0.87.83 where a bubble of w x h stands to point at the rect A.r (page px): above it, else right, left, below; the first that
  // is on the screen and covers neither the target nor A.avoid (the other lit things). The last side is kept while it still fits.
  // Returns the bubble's left top, the tip in its own px and the side its tail is on (b: tail down ... l: tail left)
  function aimPlace(el, w, h, A, u) {
    const r = A.r, W = innerWidth, H = innerHeight, m = 8, G = 13 * u, cx = r.x + r.w / 2, cy = r.y + r.h / 2;
    const cl = function (v, lo, hi) { return Math.max(lo, Math.min(hi, v)); };
    const cand = {
      t: { x: cl(cx - w / 2, m, W - w - m), y: r.y - G - h, tail: 'b', tip: [cx, r.y + Math.min(3, r.h / 4)], ok: r.y - G - h >= m },
      r: { x: r.x + r.w + G, y: cl(cy - h / 2, m, H - h - m), tail: 'l', tip: [r.x + r.w - Math.min(3, r.w / 4), cy], ok: r.x + r.w + G + w <= W - m },
      l: { x: r.x - G - w, y: cl(cy - h / 2, m, H - h - m), tail: 'r', tip: [r.x + Math.min(3, r.w / 4), cy], ok: r.x - G - w >= m },
      b: { x: cl(cx - w / 2, m, W - w - m), y: r.y + r.h + G, tail: 't', tip: [cx, r.y + r.h - Math.min(3, r.h / 4)], ok: r.y + r.h + G + h <= H - m }
    };
    const hit = function (c, b) { return c.x < b.x + b.w && c.x + w > b.x && c.y < b.y + b.h && c.y + h > b.y; };
    const free = function (c) { return c.ok && !hit(c, r) && !(A.avoid || []).some(function (b) { return hit(c, b); }); };
    const order = ['t', 'r', 'l', 'b'];
    let k = el._aimSide && free(cand[el._aimSide]) ? el._aimSide : order.filter(function (s) { return free(cand[s]); })[0];
    if (!k) k = order.filter(function (s) { return cand[s].ok && !hit(cand[s], r); })[0] || 't';
    el._aimSide = k;
    const c = cand[k];
    const x = cl(c.x, m, Math.max(m, W - w - m)), y = cl(c.y, m, Math.max(m, H - h - m));
    return { x: Math.round(x), y: Math.round(y), side: c.tail, tip: [c.tip[0] - x, c.tip[1] - y] };
  }
  function drawTable(p, u) {
    const el = document.getElementById(p[0]);
    if (!el || !el.offsetWidth) return;
    if (lineKey(el) !== el._bLine) fresh(el, p[1]);   // a line put in without speak (a hint): the same as a said one
    // a mood given right after its line (a check page: I3UI.say, then I3STAND.said) still picks the line's group
    else if (performance.now() - (el._bAt || -1e9) < 150 && groupOf(p[1]) !== el.dataset.bm) { el._bSeed--; fresh(el, p[1]); }
    if (getComputedStyle(el).visibility === 'hidden') return;
    const s = Object.assign({}, BASE, STY[el.dataset.bm] || {});
    const w = el.offsetWidth, h = el.offsetHeight;
    // v0.87.83 the tutorial board: the bubble stands beside what is lit and its tail points at it (ui.js tbAimOf gives the rect)
    const A = p[0] === 'npcSay' && window.I3BUBBLE.aim ? window.I3BUBBLE.aim() : null;
    if (A) {
      const q = aimPlace(el, w, h, A, u);
      el._aimed = true;
      el.style.left = q.x + 'px'; el.style.top = q.y + 'px'; el.style.right = 'auto'; el.style.bottom = 'auto';
      paint(el, s, u, [q.tip], q.side, [el.dataset.bm, w, h, fmt(u), el._bSeed, q.side, fmt(q.tip[0]), fmt(q.tip[1])].join('|'));
      return;
    }
    if (el._aimed) { el._aimed = false; el._aimSide = ''; el.style.left = el.style.top = el.style.right = el.style.bottom = ''; el._bSig = ''; }
    // the head points in the bubble's own px (a fixed box: offsets from the window; its rectangle moves with the way in,
    // its offsets do not)
    const T = heads(document.getElementById(p[2])).map(function (q) { return [q[0] - el.offsetLeft, q[1] - el.offsetTop]; });
    if (!T.length) T.push([w * (p[1] === 'npc' ? 0.15 : 0.85), h + 30 * u]);
    paint(el, s, u, T, 'b', [el.dataset.bm, w, h, fmt(u), el._bSeed].concat(T.map(function (q) { return fmt(q[0]) + ',' + fmt(q[1]); })).join('|'));
  }
  function drawScreen(el) {
    if (!el || !el.offsetWidth) return;
    const w = el.offsetWidth, h = el.offsetHeight, side = el.dataset.tail || 'b', u = SCR_U;
    const ta = parseFloat(el.style.getPropertyValue('--ta')) || 30, d = 10 * u;
    const P = side === 'l' ? [-d, ta] : side === 'r' ? [w + d, ta] : side === 't' ? [ta, -d] : [ta, h + d];
    paint(el, BASE, u, [P], side, [side, w, h, fmt(ta)].join('|'));
  }
  function tick() {
    const b = document.body;
    if (b) {
      if (b.classList.contains('scrOn')) SCREEN.forEach(function (id) { const el = document.getElementById(id); if (el && el.classList.contains('on')) drawScreen(el); });
      else { const u = unit(); TABLE.forEach(function (p) { drawTable(p, u); }); }
    }
    requestAnimationFrame(tick);
  }
  window.I3BUBBLE = {
    // ui.js speak: who ('npc' | 'me') said a line (after I3STAND.said, so its mood is set): the group, the way in, drawn now
    said: function (who) {
      const p = TABLE[who === 'npc' ? 0 : 1], el = document.getElementById(p[0]);
      if (!el) return;
      fresh(el, who);
      drawTable(p, unit());
    },
    // ui.js sayShow: a screen bubble shown with a new line, drawn now
    shown: function (el) { if (el) drawScreen(el); },
    groups: GROUP,
    dir: function () { return 'AC'; },   // the draft page (proto/art-lead/bubble) picks a direction: the game has the one
    // for checks: the head tops a tail aims at; ms one full redraw of Odel's bubble takes (n times, the mean)
    heads: function (who) { return heads(document.getElementById(who === 'npc' ? 'npcPort' : 'myPort')); },
    bench: function (n) {
      const el = document.getElementById('npcSay'), u = unit(), t0 = performance.now();
      for (let k = 0; k < (n || 50); k++) { el._bSig = ''; el._bSeed = (el._bSeed || 0) + 1; drawTable(TABLE[0], u); }
      return (performance.now() - t0) / (n || 50);
    }
  };
  requestAnimationFrame(tick);
})();
