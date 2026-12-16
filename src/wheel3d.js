/* I-0003 game A v0.60.0 - the wheel in real 3D (입체 판).
   Admin 2026-12-08, after seeing the wheel art of v0.59.0: "룰렛은 입체적으로 보이게 디자인하려했는데 전혀 반영안된거같아보이고"
   -> asked how: "실제 3D로 그림". Flat top-down pictures on a board tilted to 52 degrees read as a tilted picture: the pockets had no
   walls, the dividers were painted lines, the hub a flat disc. Here the wheel is a lit model: the bowl (inner wall, metal ledge,
   the apron with eight raised deflectors, the sloped ball track, the raised outer rim, the side) stands still; the head (pocket
   floors sunk under the lip, raised metal frets between them, the raised hub) turns with the wheel.
   It draws on its own canvas (#b3Wheel) under the HTML board with the same squashed view as board3d.js (orthographic, 52 degrees,
   the same board units, the close-up), so the HTML on top (numbers, tags, clicks, the spin button) stays where it was; board3d.js
   places it and asks it to draw. Without WebGL board3d.js keeps its old look.
   v0.61.0 (admin "D3로 화풍통일하자", the noir sample D3: proto/style-noir/D3_wheel.jpg): drawn as D3 is painted. Black lacquer and
   chrome, charcoal velvet and black lacquer pockets, worn gold leaf, the jackpot's red velvet, a maroon hub; shade cut into three
   hard steps, hard shadows and highlight bands, the red neon on the back wall caught on the edges that face it, a thin charcoal
   outline round every edge (a second pass draws normals and depth, a third finds their edges). The detail pictures are faint
   and made here; the image session's D3 material tiles (B1-B4) replace the pockets' later.
   v0.63.0: seen from 33 degrees (board3d.js TILT, admin: the bg-b-wall picture's angle), lower over the table.
   v0.64.0: the pockets' floors in the image session's D3 tiles (D3-2, art/d3/wheel B1-B4; MAT img).
   v0.70.0 (admin "룰렛의 3D화가 약한거같아 … 조금더 강하게"): a thick rolled chrome rim, a barrel-shaped gunmetal side lit at
   its top and dark at its foot, taller frets, a brighter key over a darker fill, less fall-off away from the middle.
   v0.71.0 (admin "룰렛에서 칸이나 다른 이펙트들이 반투명하게 보이는건 수정"): the pockets' floors take their pay warmth and
   day / night colours (u_tint, tintOf) in place of ui's see-through HTML washes over them.
   v0.72.0 (admin "주사위 베팅시 저 파란줄이 룰렛을 뚫고 나와"): the dice-cover band by the hub is painted on the floors too
   (u_cov, COVER), so the raised hub hides it where it should.
   v0.77.1 (admin "잭팟칸의 노란테두리가 룰렛과 곂쳐보임"): a pocket's state band (aimed, picked, hovered, preview, hit, a lower
   pay) is painted on the floor along its edges too (u_ring, RING), and the cells 칸 빼기 cannot take go grey (u_rd.y).
   v0.79.0 style E (docs/art-e-handoff.md 3-3, docs/art-style-e.md R1 R2 R5, art/e/ref/room.jpg): two tones (lit, or in shade:
   turned from the key light, in a pocket's corners, under the hub, the lip or a fret), the gloss bands, the broad neon
   reflection and the room's fall-off gone (the neon only a thin edge on the far rim); the outline 2 px of #140a0e; the
   pictures art/e/wheel: the bowl's top, the track and the hub the rim's pink, every metal brass, the side a dark red, the
   pockets the E tiles, and a special cell (동전 · 다시 · 작은 잭팟) its own picture once, centred in its pocket (u_one).
   v0.85.0 (admin "룰렛말인데 솔직히 아직도 3D 인게 잘안느껴지고 있어", T-1210-10 A + B + C):
   A. seen in perspective (draw: v.dist, the camera's distance in board units; v.k the close-up; v.z0 the height of the HTML
      board's plane, board3d.js PLANE): near is bigger, far smaller. The close-up still scales the board round its point
      first, as ui.js zoomTo's transform does under the CSS projection. v.dist 0: the old flat view.
   B. a brass turret on the hub, a tapered spindle with a four-armed cross and a knob on top (POST), turning with the head; the
      frets taller (FRET_H 2.1 -> 3.0; board3d.js sinks the pockets deeper). It hides the far pockets' inner edge and its
      shadow falls on the hub (u_post).
   C. the faces parted by their facing (R1 R2): a top (its normal up) is lit by the key light; an upright face (the bowl's
      inner wall, a fret's side, the hub's side) stays in shade; the outer side and the turret are lit only where they turn
      to the key light (MAT vt), so they read round. A thin cream rim light runs along the far edge of every top (the outline
      pass, RIM). */
(function () {
  'use strict';
  function norm(a) { const l = Math.hypot(a[0], a[1], a[2]) || 1; return [a[0] / l, a[1] / l, a[2] / l]; }
  // v0.63 the camera's angle over the table comes from board3d.js (draw: v.tilt, 33 degrees from v0.63); 52 till then
  let TILT = 0, SIN = 0, COS = 0, VIEW = null, RDIR = null, RIMT = 0;
  // the lights: a dim cold key from the front left, up; the red neon line on the back wall, behind and a little up; the eye looks
  // along VIEW (toward the viewer: front and up). The neon's height is set from the angle so that its reflection stays 31 degrees
  // off a flat top's (as drawn at 52 degrees): only faces tipped toward the wall catch it, never the whole flat bowl; RIMT: how
  // edge-on a face must be for the red rim, from a flat top's
  function setTilt(t) {
    if (t === TILT) return;
    TILT = t; SIN = Math.sin(t * Math.PI / 180); COS = Math.cos(t * Math.PI / 180);
    VIEW = [0, COS, SIN];
    const e = Math.max(2, t - 31) * Math.PI / 180;
    RDIR = norm([0.05, -Math.cos(e), Math.sin(e)]);
    RIMT = 1 - SIN + 0.26;
  }
  setTilt(52);
  const LDIR = norm([-0.5, 0.36, 0.8]);
  // v0.70.0 (admin "룰렛의 3D화가 약한거같아 … 조금더 강하게"): a brighter key over a darker fill, so the lit tops, the side
  // turning away and the shadows part more
  // v0.79.0 style E: the key white (a lit picture shows as drawn), the ink #140a0e, SHADE the shade tone (R2: two tones)
  const KEY = [1, 1, 1], AMB = [0.02, 0.015, 0.02], NEON = [1.0, 0.09, 0.14], INK = [0.078, 0.039, 0.055, 1.0], SHADE = 0.55;
  // v0.85.0 C the rim light along the tops' far edges: style E's cream (#f3e2c4), most of the way over
  const RIM = [0.953, 0.886, 0.769, 0.85];
  const LK = [LDIR[0] / LDIR[2], LDIR[1] / LDIR[2]];   // a step up toward the key light moves this far across the floor, per unit

  // materials: a faint grey detail picture (tex) tinted by base; spec: highlight strength (also how much of the neon a glossy
  // surface catches), its tightness; uv: board units per tile of the picture
  // v0.79.0 style E: img a picture in art/e/wheel (ib 1: as drawn; base stands in till it loads), one: once per pocket. spec
  // no longer lights anything (the gloss is gone); the side has no picture, its colour multiplies the faint grey one
  // v0.85.0 vt: an upright face (its normal under 43 degrees from level) is lit only where its level facing turns this close to
  // the key light's (dot of the two, -1..1); none has it (2, never): it stays in shade
  const MAT = {
    bowl:   { tex: 'flat',    base: [0.85, 0.5, 0.47],     spec: [0, 1], uv: 18, img: 'rim', ib: 1.0, stp: 1 },
    track:  { tex: 'flat',    base: [0.85, 0.5, 0.47],     spec: [0, 1], uv: 18, img: 'rim', ib: 1.0, stp: 1 },
    stave:  { tex: 'flat',    base: [0.5, 0.17, 0.21],     spec: [0, 1], uv: 22, vt: 0.86 },
    // v0.85.0 B the turret on the hub: brass, lit on its side toward the key light
    post:   { tex: 'brushed', base: [0.78, 0.47, 0.17],    spec: [0, 1], uv: 6,  img: 'brass', ib: 1.0, vt: 0.2 },
    chrome: { tex: 'brushed', base: [0.78, 0.47, 0.17],    spec: [0, 1], uv: 10, img: 'brass', ib: 1.0 },
    seat:   { tex: 'brushed', base: [0.78, 0.47, 0.17],    spec: [0, 1], uv: 12, img: 'brass', ib: 1.0 },
    groove: { tex: 'flat',    base: [0.09, 0.045, 0.062],  spec: [0, 1], uv: 12 },
    hub:    { tex: 'flat',    base: [0.85, 0.5, 0.47],     spec: [0, 1], uv: 14, img: 'rim', ib: 1.0, stp: 1 },
    pLight: { tex: 'velvet',  base: [0.33, 0.1, 0.15],     spec: [0, 1], uv: 9,  img: 'tile_light', ib: 1.0 },
    pDark:  { tex: 'flat',    base: [0.19, 0.06, 0.09],    spec: [0, 1], uv: 14, img: 'tile_dark', ib: 1.0 },
    pGold:  { tex: 'leaf',    base: [0.78, 0.47, 0.17],    spec: [0, 1], uv: 12, img: 'tile_gold', ib: 1.0 },
    // v0.87.43 (T-1211-19, A-1211-10 B) the jackpot's own picture, once in its pocket: crimson velvet quilted in gold, the ruby
    // laid in its floor (point to the hub); pJackGone the same floor with an empty socket, while the broken gem shows (gone)
    pJack:  { tex: 'velvet',  base: [0.46, 0.07, 0.14],    spec: [0, 1], uv: 9,  img: 'tile_jack', ib: 1.0, one: true },
    pJackGone: { tex: 'velvet', base: [0.46, 0.07, 0.14],  spec: [0, 1], uv: 9,  img: 'tile_jack_gone', ib: 1.0, one: true },
    // v0.76 the special cells (data.js CELLS); v0.79.0 their E pictures (green and a coin, blue and an arrow, crimson and a
    // small ruby), one to a pocket
    pCoin:  { tex: 'brushed', base: [0.15, 0.26, 0.25],    spec: [0, 1], uv: 12, img: 'tile_coin', ib: 1.0, one: true },
    pRe:    { tex: 'velvet',  base: [0.11, 0.16, 0.28],    spec: [0, 1], uv: 9,  img: 'tile_re', ib: 1.0, one: true },
    pSj:    { tex: 'velvet',  base: [0.38, 0.12, 0.2],     spec: [0, 1], uv: 9,  img: 'tile_sj', ib: 1.0, one: true }
  };
  // v0.64.0 D3-2 (the art session, art/d3/wheel, B1-B4): the pockets' own pictures, 512 seamless tiles drawn nearly flat (the
  // light is the game's; the old names, no longer wood). img: the picture; ib: how much brighter it is drawn, so its mean
  // comes near the albedo the drawn wheel was tuned with (the tiles came a little darker). Till a tile loads, or without it,
  // the faint grey picture (tex) tinted by base stands in; wake (board3d.js) asks for a frame when one arrives
  const IMG = {};
  let wake = null;
  // board3d.js pockets(): 0 light, 1 dark, 2 gold, 3 jackpot; v0.76 4 동전 칸, 5 다시 칸, 6 작은 잭팟 (no picture: tex x base)
  const POCKET = ['pLight', 'pDark', 'pGold', 'pJack', 'pCoin', 'pRe', 'pSj'];
  // v0.71.0 (admin "룰렛에서 칸이나 다른 이펙트들이 반투명하게 보이는건 수정"): a pocket's code also carries its pay warmth (tens,
  // 1-4: style.css .h1-.h4's gold, gold, orange, red) and the day / night wash (hundreds, 1 day, 2 night). They were see-through
  // HTML washes over the floor (the frets showed through them); now the floor is that colour. [r, g, b, how much]
  const HEAT = [null, [0.9, 0.7, 0.26, 0.3], [0.92, 0.66, 0.2, 0.5], [0.95, 0.48, 0.12, 0.66], [0.9, 0.22, 0.1, 0.78]];
  const DAYNIGHT = [null, [1.0, 0.88, 0.5, 0.42], [0.42, 0.56, 1.0, 0.46]];
  function tintOf(kind, h, dn) {
    if (kind === 3) return [0, 0, 0, 0];   // the jackpot keeps its red velvet
    let t = HEAT[h] || null;
    const d = DAYNIGHT[dn] || null;
    if (t && d) t = [(t[0] + d[0]) / 2, (t[1] + d[1]) / 2, (t[2] + d[2]) / 2, Math.max(t[3], d[3])];
    else t = t || d;
    if (!t) return [0, 0, 0, 0];
    // the gold leaf shows through more; v0.79.0 so do a special cell's picture (its green, blue or crimson and its motif)
    return kind === 2 || kind >= 4 ? [t[0], t[1], t[2], t[3] * 0.5] : t;
  }
  // v0.72.0 (admin "주사위 베팅시 저 파란줄이 룰렛을 뚫고 나와 어색하게보여"): the band that tells a pocket is covered (thousands
  // of its code: one, two, three or more dice; style.css .wcov's blue, green, pink) was a flat HTML strip at the floor's inner
  // edge, laid over the model, so on the far side it ran over the raised hub. Now it is painted on the floor by the hub, and
  // the hub hides it where it stands in front. [r, g, b, how much]; COV_W board units wide
  const COVER = [null, [0.56, 0.83, 1.0, 1], [0.37, 0.89, 0.75, 1], [1.0, 0.48, 0.85, 1]], COV_W = 3.0;
  // v0.77.1 (admin "잭팟칸의 노란테두리가 룰렛과 곂쳐보임"): a pocket's state (ten-thousands of its code, ui.js renderBoard) was a
  // flat HTML band round the slice (.wrm), cut from the flat board's shape and laid over the model, so it ran across the frets,
  // the lip and the rim. Now the floor paints it along its own edges: inside the frets (FRET_FOOT each side of their lines),
  // the lip and the hub, which hide it where they stand in front. The colours are the old band's (skin.css, style.css
  // --cyan --gold --good), flat and unlit as it was: 1 a lower pay in the preview #ff9b9b, 2 hovered white, 3 the preview's
  // cells cyan, 4 the jackpot covered gold, 5 the jackpot under two dice or more #ff4a28, 6 the picked die's cyan, 7 hit
  // green. RING_W board units wide, less in narrow pockets (a wheel of many cells). The hundred-thousands: 1 a cell 칸 빼기
  // cannot take (skin.css .rmNo's grayscale .8, brightness .55)
  const RING = [null, [1.0, 0.608, 0.608], [1, 1, 1], [0.31, 0.82, 0.91], [1.0, 0.769, 0.0], [1.0, 0.29, 0.157], [0.31, 0.82, 0.91], [0.373, 0.827, 0.541]];
  const RING_W = 1.1, FRET_FOOT = 0.55;

  // ---------- the bowl's and the hub's shapes: [material, [[r, z], ...]] from the inside out; smooth inside a list, a crease
  // between lists. The lip's inner edge (lip) is the pockets' outer edge; the ball runs on the track (trackZ)
  // v0.87.16 (T-1210-17, board3d.js RING; only with ui.js ?cellv=5) ringR over the lip: the pockets end at the lip and a flat
  // dark ring at the lip's height runs from a thin brass edge there out to ringR, where the old lip's brass ledge stands (the
  // number ring and the payout band lie on it, ui.js cv3Place); the apron, the track and the rest from there as before
  function bowlProfile(g) {
    const lip = g.ringR > g.lip ? g.ringR : g.lip, R = g.bowlR, sk = g.sink, sl = g.slab;
    const ring = g.ringR > g.lip ? [
      ['bowl',   [[g.lip, -sk - 0.2], [g.lip, -0.35]]],
      ['chrome', [[g.lip, -0.35], [g.lip + 0.1, -0.04], [g.lip + 0.3, 0.06]]],
      ['groove', [[g.lip + 0.3, 0.06], [lip, 0.06]]],
      ['chrome', [[lip, 0.06], [lip + 0.12, 0.1], [lip + 0.45, 0.16], [lip + 0.85, 0.14], [lip + 1.15, 0.03]]]
    ] : [
      ['bowl',   [[lip, -sk - 0.2], [lip, -0.35]]],
      ['chrome', [[lip, -0.35], [lip + 0.12, -0.02], [lip + 0.45, 0.16], [lip + 0.85, 0.14], [lip + 1.15, 0.03]]]
    ];
    // v0.87.23 (T-1211-03, admin 12-11 "볼트랙과 중앙경사면의 경사가 … 잘 느껴지지 않아"; board3d.js ?bowl=2 only) the
    // ball's track slopes clearly: a gentle apron (about 10 degrees, the deflectors on it), a crease, then the track rising
    // 30 to 35 degrees to the rim, which stands SLOPE_DZ higher; its side as much taller (the reference: docs, the admin's
    // section of a European wheel, the track falling in from the fixed rim to the number ring)
    if (g.slope) {
      const a1 = R - 9.0, z1 = 0.55, tz = 3.2 + SLOPE_DZ, tr = [];
      for (let i = 0; i <= 8; i++) { const t = i / 8, u = 0.85 * t + 0.15 * t * t; tr.push([a1 + (R - 1.45 - a1) * t, z1 + (tz - z1) * u]); }
      const up = function (pts) { return pts.map(function (p) { return [p[0], p[1] + SLOPE_DZ]; }); };
      return ring.concat([
        ['bowl',   [[lip + 1.15, 0.03], [(lip + 1.15 + a1) / 2, z1 * 0.5], [a1, z1]]],
        ['track',  tr],
        ['chrome', up([[R - 1.45, 3.2], [R - 1.3, 3.7], [R - 0.95, 4.08], [R - 0.45, 4.25], [R + 0.05, 4.1], [R + 0.35, 3.7], [R + 0.45, 3.2]])],
        ['groove', up([[R + 0.45, 3.2], [R + 0.4, 2.95]])],
        ['stave',  [[R + 0.4, 2.95 + SLOPE_DZ], [R + 0.75, 1.9 + SLOPE_DZ * 0.8], [R + 0.95, 0.4 + SLOPE_DZ * 0.4], [R + 0.95, -1.5], [R + 0.75, -3.4], [R + 0.4, -sl + 1.4]]],
        ['chrome', [[R + 0.4, -sl + 1.4], [R + 0.7, -sl + 1.05], [R + 0.75, -sl + 0.4], [R + 0.55, -sl]]]
      ]);
    }
    return ring.concat([
      // the apron slopes up from the ledge (the deflectors stand on it), the ball's track on up to the steep outer wall: a bowl
      ['bowl',   [[lip + 1.15, 0.03], [R - 10.5, 0.9]]],
      ['track',  [[R - 10.5, 0.9], [R - 9, 1.12], [R - 7.5, 1.26], [R - 6, 1.36], [R - 4.5, 1.5], [R - 3.2, 1.78], [R - 2.3, 2.25], [R - 1.8, 2.75], [R - 1.45, 3.2]]],
      // v0.70.0 the outer rim a thick rolled chrome edge (was a thin strip at 3.46) and the side a barrel: its top turns up to
      // the key light, its foot away, a chrome foot band on the table; the wheel reads as a heavy round body
      ['chrome', [[R - 1.45, 3.2], [R - 1.3, 3.7], [R - 0.95, 4.08], [R - 0.45, 4.25], [R + 0.05, 4.1], [R + 0.35, 3.7], [R + 0.45, 3.2]]],
      ['groove', [[R + 0.45, 3.2], [R + 0.4, 2.95]]],
      ['stave',  [[R + 0.4, 2.95], [R + 0.75, 1.9], [R + 0.95, 0.4], [R + 0.95, -1.5], [R + 0.75, -3.4], [R + 0.4, -sl + 1.4]]],
      ['chrome', [[R + 0.4, -sl + 1.4], [R + 0.7, -sl + 1.05], [R + 0.75, -sl + 0.4], [R + 0.55, -sl]]]
    ]);
  }
  // v0.61 D3: the hub rises toward its middle as a low maroon cone round the chrome seat the spin button stands on (the seat keeps
  // its height, HUB, so the HTML centre stays on it)
  function hubProfile(g) {
    const r = g.rRim, h = g.hub, sk = g.sink;
    // v0.87.23 (T-1211-03, ?bowl=2) the middle a cone, as a casino wheel's: from a short wall at the pockets' inner end it
    // rises about 27 degrees to the brass seat the turret stands on (nearly as wide as before), a brass bead on the way up
    // (a crease: the ink and the rim light run round it); the frets' inner ends stand a little over its foot, as a wheel's
    // separators meet its cone; board3d.js lifts the seat (HUB) to match
    if (g.slope) {
      const zf = -sk + FRET_H - 0.8, zm = zf + (h - zf) * 0.45, rs = r * 0.45, rm = r * 0.7;
      const cone = function (r0, z0, r1, z1) { const p = []; for (let i = 0; i <= 4; i++) { const t = i / 4; p.push([r0 + (r1 - r0) * t, z0 + (z1 - z0) * (1.15 * t - 0.15 * t * t)]); } return p; };
      return [
        ['seat',   [[0, h], [rs - 0.6, h]]],
        ['groove', [[rs - 0.6, h], [rs - 0.45, h - 0.12], [rs - 0.15, h - 0.12], [rs, h]]],
        ['hub',    cone(rs, h, rm - 0.3, zm + 0.15)],
        ['chrome', [[rm - 0.3, zm + 0.15], [rm - 0.1, zm + 0.28], [rm + 0.2, zm + 0.2], [rm + 0.35, zm]]],
        ['hub',    cone(rm + 0.35, zm, r - 0.4, zf + 0.12)],
        ['chrome', [[r - 0.4, zf + 0.12], [r - 0.12, zf + 0.06], [r, zf - 0.2], [r, zf - 0.5]]],
        ['hub',    [[r, zf - 0.5], [r, -sk]]]
      ];
    }
    return [
      ['seat',   [[0, h], [r * 0.6, h]]],
      ['groove', [[r * 0.6, h], [r * 0.615, h - 0.12], [r * 0.64, h - 0.12], [r * 0.655, h]]],
      ['hub',    [[r * 0.655, h], [r * 0.86, h - 0.55]]],
      ['chrome', [[r * 0.86, h - 0.55], [r * 0.873, h - 0.45], [r * 0.897, h - 0.47], [r * 0.91, h - 0.64]]],
      ['hub',    [[r * 0.91, h - 0.64], [r - 0.45, h - 0.92]]],
      ['chrome', [[r - 0.45, h - 0.92], [r - 0.15, h - 0.98], [r, h - 1.25], [r, h - 1.6]]],
      ['hub',    [[r, h - 1.6], [r, -sk]]]
    ];
  }
  // v0.85.0 B the turret on the hub's seat (as a casino wheel's): a collar, a tapered spindle, the cross's boss, a thinner
  // spindle and a round knob on top. [r, height over the seat]; POST.top the knob's top, POST.arm the cross's height and reach
  // (board3d.js postR follows this shape, to hide what stands behind it)
  // (10 tall: at 14.9 or more the knob hid the ball lying at the inner end of the pocket straight behind it, r 29, even in
  // the close-up; at 10 the line from that ball's foot to the eye clears the knob)
  const POST = { top: 10, arm: 5.4, reach: 7.4, armR: 0.55, knob: 1.15, rad: 1.9 };
  function postProfile(g) {
    // the knob: a ball of 1.6 round h + 8.4, from where the spindle (1.0) meets it up to its top
    const h = g.hub, k = [], t0 = Math.asin(-Math.sqrt(1.6 * 1.6 - 1.0 * 1.0) / 1.6);
    for (let i = 0; i <= 8; i++) { const t = t0 + (Math.PI / 2 - t0) * i / 8; k.push([i === 8 ? 0 : 1.6 * Math.cos(t), h + 8.4 + 1.6 * Math.sin(t)]); }
    return [
      [[4.3, h], [4.3, h + 0.5]],
      [[4.3, h + 0.5], [3.8, h + 0.7], [2.5, h + 1.0]],
      [[2.5, h + 1.0], [1.6, h + 4.7]],
      [[1.6, h + 4.7], [2.55, h + 5.0], [2.6, h + 5.4], [2.55, h + 5.8], [1.6, h + 6.1]],
      [[1.6, h + 6.1], k[0]],
      k
    ];
  }
  // a round bar from radius r1 to r2 along angle a at height z (no end caps: the boss and the knob close them)
  function bar(m, a, r1, r2, z, rad, seg) {
    const d = [Math.sin(a), -Math.cos(a)], t = [Math.cos(a), Math.sin(a)], base = m.v.length / 10;
    for (let j = 0; j <= seg; j++) {
      const th = j * 2 * Math.PI / seg, c = Math.cos(th), s = Math.sin(th), n = [t[0] * c, t[1] * c, s];
      [r1, r2].forEach(function (r) { m.vert(d[0] * r + n[0] * rad, d[1] * r + n[1] * rad, z + n[2] * rad, n[0], n[1], n[2], r / 3, j / seg); });
    }
    for (let j = 0; j < seg; j++) { const p = base + 2 * j; m.quad(p, p + 1, p + 3, p + 2); }
  }
  // a ball at (x, y, z)
  function ball(m, x, y, z, rad, lat, lon) {
    const base = m.v.length / 10;
    for (let i = 0; i <= lat; i++) {
      const ph = -Math.PI / 2 + i * Math.PI / lat, cp = Math.cos(ph), sp = Math.sin(ph);
      for (let j = 0; j <= lon; j++) {
        const th = j * 2 * Math.PI / lon, n = [cp * Math.cos(th), cp * Math.sin(th), sp];
        m.vert(x + n[0] * rad, y + n[1] * rad, z + n[2] * rad, n[0], n[1], n[2], j / lon, i / lat);
      }
    }
    for (let i = 0; i < lat; i++) for (let j = 0; j < lon; j++) {
      const p = base + i * (lon + 1) + j;
      m.quad(p, p + lon + 1, p + lon + 2, p + 1);
    }
  }
  function cross(m, g) {
    const z = g.hub + POST.arm;
    for (let i = 0; i < 4; i++) {
      const a = i * Math.PI / 2 + Math.PI / 4;
      bar(m, a, 2.2, POST.reach, z, POST.armR, 10);
      ball(m, (POST.reach + 0.7) * Math.sin(a), -(POST.reach + 0.7) * Math.cos(a), z, POST.knob, 8, 12);
    }
  }
  // the top of the bowl from the ledge to the outer rim: where the ball rolls (board3d.js draws it on this)
  let TOP = [];
  // v0.87.23 (T-1211-03, ?bowl=2) how much higher the rim stands (bowlProfile), and the hub's outline from the axis out
  // (HUBS, [r, z], built with the head): hubZ(r) its top's height at r, hubR(z) its radius at height z (board3d.js hides
  // what lies behind it by these, ui.js lays the hub's words on it)
  const SLOPE_DZ = 3.0;
  let HUBS = [];
  function hubZ(r) {
    for (let i = 1; i < HUBS.length; i++) {
      const a = HUBS[i - 1], b = HUBS[i];
      if (b[0] > a[0] && r <= b[0]) return r <= a[0] ? a[1] : a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]);
    }
    return HUBS.length ? HUBS[HUBS.length - 1][1] : 0;
  }
  // (hubR: the widest the profile reaches at that height, the seat's edge at the seat's own height, none above it)
  function hubR(z) {
    let m = 0;
    for (let i = 1; i < HUBS.length; i++) {
      const a = HUBS[i - 1], b = HUBS[i], lo = Math.min(a[1], b[1]), hi = Math.max(a[1], b[1]);
      if (z < lo - 1e-6 || z > hi + 1e-6) continue;
      m = Math.max(m, hi - lo < 1e-6 ? Math.max(a[0], b[0]) : a[0] + (b[0] - a[0]) * (z - a[1]) / (b[1] - a[1]));
    }
    return m;
  }
  function trackZ(r) {
    if (!TOP.length || r <= TOP[0][0]) return TOP.length ? TOP[0][1] : 0;
    for (let i = 1; i < TOP.length; i++) {
      if (r <= TOP[i][0]) { const a = TOP[i - 1], b = TOP[i]; return a[1] + (b[1] - a[1]) * (r - a[0]) / (b[0] - a[0]); }
    }
    return TOP[TOP.length - 1][1];
  }

  // ---------- meshes: per vertex x y z, normal, uv, q (a pocket's own 0..1 across and out, for its shade; 0.5 0.5 elsewhere)
  function Mesh() { this.v = []; this.i = []; }
  Mesh.prototype.vert = function (x, y, z, nx, ny, nz, u, v, qu, qv) {
    this.v.push(x, y, z, nx, ny, nz, u, v, qu === undefined ? 0.5 : qu, qv === undefined ? 0.5 : qv);
    return this.v.length / 10 - 1;
  };
  Mesh.prototype.quad = function (a, b, c, d) { this.i.push(a, b, c, a, c, d); };
  Mesh.prototype.tri = function (a, b, c) { this.i.push(a, b, c); };
  function avg(a, b) { const x = a[0] + b[0], y = a[1] + b[1], l = Math.hypot(x, y) || 1; return [x / l, y / l]; }
  // a profile turned round the upright axis (angle clockwise from the top: x = r sin, y = -r cos); u wraps a whole number of tiles
  function revolve(m, pts, N, tile) {
    const segN = [];
    for (let j = 0; j < pts.length - 1; j++) {
      const dr = pts[j + 1][0] - pts[j][0], dz = pts[j + 1][1] - pts[j][1], l = Math.hypot(dr, dz) || 1;
      segN.push([-dz / l, dr / l]);
    }
    let rm = 0;
    pts.forEach(function (p) { rm += p[0]; });
    const tiles = Math.max(1, Math.round(2 * Math.PI * Math.max(rm / pts.length, 1) / tile));
    let len = 0;
    for (let j = 0; j < pts.length - 1; j++) {
      const p0 = pts[j], p1 = pts[j + 1], l = Math.hypot(p1[0] - p0[0], p1[1] - p0[1]);
      const n0 = j > 0 ? avg(segN[j - 1], segN[j]) : segN[j], n1 = j < segN.length - 1 ? avg(segN[j], segN[j + 1]) : segN[j];
      const base = m.v.length / 10;
      for (let i = 0; i <= N; i++) {
        const t = i * 2 * Math.PI / N, s = Math.sin(t), c = -Math.cos(t), u = i / N * tiles;
        m.vert(p0[0] * s, p0[0] * c, p0[1], n0[0] * s, n0[0] * c, n0[1], u, len / tile);
        m.vert(p1[0] * s, p1[0] * c, p1[1], n1[0] * s, n1[0] * c, n1[1], u, (len + l) / tile);
      }
      for (let i = 0; i < N; i++) { const a = base + 2 * i; m.quad(a, a + 2, a + 3, a + 1); }
      len += l;
    }
  }
  // a pocket's floor: the slice round angle a (half width hw) from r1 to r2 at height z; uv in board units (tinted by its kind)
  function sector(m, a, hw, r1, r2, z, seed) {
    const K = Math.max(4, Math.ceil(2 * hw / (4 * Math.PI / 180))), M = 5;
    const base = m.v.length / 10;
    for (let j = 0; j <= M; j++) {
      const r = r1 + (r2 - r1) * j / M;
      for (let i = 0; i <= K; i++) {
        const t = a - hw + 2 * hw * i / K;
        m.vert(r * Math.sin(t), -r * Math.cos(t), z, 0, 0, 1, r * (t - a) + seed, r, i / K, j / M);
      }
    }
    for (let j = 0; j < M; j++) for (let i = 0; i < K; i++) {
      const p = base + j * (K + 1) + i;
      m.quad(p, p + 1, p + K + 2, p + K + 1);
    }
  }
  // a metal fret along angle b from r1 to r2, standing on z0: rounded on top, a cap at its inner end
  // v0.70.0 a quarter taller (1.7 to 2.1): the pockets read deeper. v0.85.0 B taller again (3.0) over deeper floors
  const FRET_H = 3.0, FRET = [[-0.55, 0], [-0.55, 2.2], [-0.38, 2.78], [0, FRET_H], [0.38, 2.78], [0.55, 2.2], [0.55, 0]];
  function fret(m, b, r1, r2, z0) {
    const d = [Math.sin(b), -Math.cos(b)], t = [Math.cos(b), Math.sin(b)];
    const segN = [];
    for (let j = 0; j < FRET.length - 1; j++) {
      const dw = FRET[j + 1][0] - FRET[j][0], dh = FRET[j + 1][1] - FRET[j][1], l = Math.hypot(dw, dh);
      segN.push([-dh / l, dw / l]);
    }
    for (let j = 0; j < FRET.length - 1; j++) {
      const p0 = FRET[j], p1 = FRET[j + 1];
      const n0 = j > 0 ? avg(segN[j - 1], segN[j]) : segN[j], n1 = j < segN.length - 1 ? avg(segN[j], segN[j + 1]) : segN[j];
      const P = function (r, p, n) {
        return m.vert(d[0] * r + t[0] * p[0], d[1] * r + t[1] * p[0], z0 + p[1], t[0] * n[0], t[1] * n[0], n[1], r / 6, p[0]);
      };
      const a = P(r1, p0, n0), bb = P(r2, p0, n0), c = P(r2, p1, n1), e = P(r1, p1, n1);
      m.quad(a, bb, c, e);
    }
    const ctr = m.vert(d[0] * r1, d[1] * r1, z0 + 0.6, -d[0], -d[1], 0, 0, 0);
    const cap = FRET.map(function (p) { return m.vert(d[0] * r1 + t[0] * p[0], d[1] * r1 + t[1] * p[0], z0 + p[1], -d[0], -d[1], 0, 0, 0); });
    for (let j = 0; j < cap.length - 1; j++) m.tri(ctr, cap[j], cap[j + 1]);
  }
  // a deflector on the apron: a long four-sided pyramid along the track; v0.87.23 sl: the apron's rise per unit out there
  // (?bowl=2), so its foot lies on the slope
  function deflector(m, c, r0, z0, sl) {
    const d = [Math.sin(c), -Math.cos(c)], t = [Math.cos(c), Math.sin(c)], L = 1.55, W = 0.7, H = 0.75, k = sl || 0;
    const ctr = [d[0] * r0, d[1] * r0];
    const ring = [[t, L, 0], [d, W, W], [t, -L, 0], [d, -W, -W]].map(function (q) { return [ctr[0] + q[0][0] * q[1], ctr[1] + q[0][1] * q[1], z0 + k * q[2]]; });
    const apex = [ctr[0], ctr[1], z0 + H];
    for (let k = 0; k < 4; k++) {
      const p = ring[k], q = ring[(k + 1) % 4];
      const u = [q[0] - p[0], q[1] - p[1], q[2] - p[2]], v = [apex[0] - p[0], apex[1] - p[1], apex[2] - p[2]];
      let n = norm([u[1] * v[2] - u[2] * v[1], u[2] * v[0] - u[0] * v[2], u[0] * v[1] - u[1] * v[0]]);
      if (n[2] < 0) n = [-n[0], -n[1], -n[2]];
      m.tri(m.vert(p[0], p[1], p[2], n[0], n[1], n[2], 0, 0), m.vert(q[0], q[1], q[2], n[0], n[1], n[2], 1, 0),
        m.vert(apex[0], apex[1], apex[2], n[0], n[1], n[2], 0.5, 1));
    }
  }

  // ---------- faint grey detail pictures (256, seamless), drawn once: D3 is nearly untextured (a lacquer's long streaks, a
  // velvet's nap, a gold leaf's sheets, a metal's brushing)
  function rnd(seed) { let a = seed >>> 0; return function () { a = (a + 0x6D2B79F5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  function picture(kind) {
    const S = 256, c = document.createElement('canvas');
    c.width = c.height = S;
    const x = c.getContext('2d'), R = rnd(kind.length * 977 + 13);
    x.fillStyle = '#e0e0e0'; x.fillRect(0, 0, S, S);
    const line = function (y0, amp, ph, w, a, dark) {   // a wavy line across, periodic in x; drawn again a tile up and down
      [-S, 0, S].forEach(function (o) {
        x.beginPath();
        for (let i = 0; i <= 64; i++) {
          const px = i * S / 64, py = y0 + o + amp * Math.sin(px / S * 2 * Math.PI * 2 + ph) + amp * 0.5 * Math.sin(px / S * 2 * Math.PI * 5 + ph * 2);
          if (i) x.lineTo(px, py); else x.moveTo(px, py);
        }
        x.lineWidth = w; x.strokeStyle = (dark ? 'rgba(30,30,34,' : 'rgba(255,255,255,') + a + ')'; x.stroke();
      });
    };
    if (kind === 'flat') {
      for (let i = 0; i < 24; i++) line(R() * S, 0.6, R() * 6.28, 3 + R() * 8, 0.03 + R() * 0.04, R() < 0.5);
    } else if (kind === 'brushed') {
      for (let i = 0; i < 160; i++) line(R() * S, 0.3, R() * 6.28, 0.5 + R(), 0.03 + R() * 0.06, R() < 0.5);
    } else if (kind === 'velvet') {
      for (let i = 0; i < 700; i++) {
        const px = R() * S, py = R() * S, r = 2 + R() * 9;
        x.fillStyle = (R() < 0.5 ? 'rgba(30,30,34,' : 'rgba(255,255,255,') + (0.02 + R() * 0.04) + ')';
        [-S, 0, S].forEach(function (ox) { [-S, 0, S].forEach(function (oy) { x.beginPath(); x.arc(px + ox, py + oy, r, 0, 7); x.fill(); }); });
      }
    } else if (kind === 'leaf') {
      for (let i = 0; i < 50; i++) {
        const px = R() * S, py = R() * S, w = 18 + R() * 34, h = 12 + R() * 24;
        x.fillStyle = (R() < 0.55 ? 'rgba(255,255,255,' : 'rgba(50,40,30,') + (0.05 + R() * 0.1) + ')';
        [-S, 0, S].forEach(function (ox) { [-S, 0, S].forEach(function (oy) { x.fillRect(px + ox, py + oy, w, h); }); });
      }
    }
    return c;
  }

  // ---------- GL: pass 1 normals and nearness (for the outline), pass 2 the painted wheel, pass 3 the outline over it
  // v0.85.0 A: the point is first taken round the close-up (q, board units, k times, its height from the HTML board's plane
  // u_per.z), squashed as before (ex, ey: across and down from the board's centre), then seen in perspective from u_per.x
  // board units away: it grows by D / (D - nearness). As a homogeneous w, so the pictures and the depth run true across a
  // face. u_per.x 0: flat (w 1). As board3d.js proj
  const VS = 'attribute vec3 a_p;attribute vec3 a_n;attribute vec2 a_uv;attribute vec2 a_q;' +
    'uniform vec2 u_cs;uniform vec4 u_v;uniform vec2 u_z;uniform vec2 u_res;uniform vec2 u_tilt;uniform vec3 u_per;' +
    'varying vec3 v_n;varying vec2 v_uv;varying vec2 v_q;varying vec2 v_w;varying float v_d;varying float v_z;' +
    'void main(){vec2 p=vec2(a_p.x*u_cs.x-a_p.y*u_cs.y,a_p.x*u_cs.y+a_p.y*u_cs.x);' +
    'vec2 n=vec2(a_n.x*u_cs.x-a_n.y*u_cs.y,a_n.x*u_cs.y+a_n.y*u_cs.x);' +
    'v_d=p.y*u_tilt.y+a_p.z*u_tilt.x;' +
    'float k=u_per.y,s=u_v.z/k;vec3 q=vec3(p-u_z,a_p.z-u_per.z)*k;' +
    'float ex=s*q.x,ey=s*(q.y*u_tilt.x-q.z*u_tilt.y);float w=1.0,cz=-v_d/u_v.w;' +
    'if(u_per.x>0.0){float D=u_per.x,dn=q.y*u_tilt.y+q.z*u_tilt.x,nn=D*0.3,ff=D*2.2;w=(D-dn)/D;' +
    'cz=(ff+nn)/(ff-nn)*w-2.0*ff*nn/((ff-nn)*D);}' +
    'gl_Position=vec4((u_v.x/u_res.x*2.0-1.0)*w+ex*2.0/u_res.x,(1.0-u_v.y/u_res.y*2.0)*w-ey*2.0/u_res.y,cz,w);' +
    'v_n=vec3(n,a_n.z);v_uv=a_uv;v_q=a_q;v_w=p;v_z=a_p.z;}';
  const FS = 'precision mediump float;uniform sampler2D u_t;uniform vec3 u_base;uniform vec3 u_sp;uniform float u_uvk;' +
    'uniform vec3 u_L;uniform vec3 u_V;uniform vec3 u_R;uniform vec3 u_key;uniform vec3 u_amb;uniform vec3 u_red;' +
    'uniform vec4 u_pk;uniform vec4 u_geo;uniform vec2 u_k;uniform float u_rimT;uniform vec4 u_tint;uniform vec4 u_cov;' +
    'uniform vec4 u_ring;uniform vec4 u_side;uniform vec2 u_rd;uniform vec4 u_one;uniform vec3 u_post;uniform float u_vt;uniform float u_stp;' +
    'varying vec3 v_n;varying vec2 v_uv;varying vec2 v_q;varying vec2 v_w;varying float v_z;' +
    'void main(){vec3 N=normalize(v_n);vec2 tuv=v_uv*u_uvk;' +
    // v0.79.0 a special cell's picture once, centred (u_one.x 1; its centre's radius u_one.y, its size u_one.z): across and out
    // in the pocket's own frame (its angle u_pk.y), upright in the pocket nearest the viewer
    'if(u_one.x>0.5){float b=u_pk.y;vec2 lq=vec2(-dot(v_w,vec2(cos(b),sin(b))),dot(v_w,vec2(sin(b),-cos(b))));' +
    'tuv=vec2(lq.x/u_one.z+0.5,(lq.y-u_one.y)/u_one.z+0.5);}' +
    'vec3 alb=texture2D(u_t,tuv).rgb*u_base;' +
    // v0.71.0 a pocket's own colour (its pay warmth, day / night): the floor takes it, keeping the tile's grain
    'float tl=dot(alb,vec3(0.3,0.59,0.11));alb=mix(alb,u_tint.rgb*(0.62+1.3*tl),u_tint.a);' +
    // v0.72.0 the covered band on the floor by the hub (u_cov.a 0 none, its outer edge u_geo.x + COV_W), hard edged as D3
    'float cb=u_cov.a*(1.0-smoothstep(u_geo.x+' + (COV_W - 0.12).toFixed(2) + ',u_geo.x+' + (COV_W + 0.12).toFixed(2) + ',length(v_w)));' +
    'alb=mix(alb,u_cov.rgb,0.85*cb);' +
    // the key light: v0.79.0 lit or not (it was three steps)
    'float d=max(dot(N,u_L),0.0);' +
    // a pocket darkens into its corners (by the frets, the bowl's wall, the hub): one hard step
    'float ao=(0.45+0.55*smoothstep(0.0,0.2,min(v_q.x,1.0-v_q.x)))*(0.55+0.45*smoothstep(0.0,0.16,1.0-v_q.y))*(0.6+0.4*smoothstep(0.0,0.14,v_q.y));' +
    // the shadows on a pocket's floor (u_pk.x 1): walk from the floor toward the key light; under the raised hub (u_geo.x, its
    // edge u_geo.y over the floor), the lip (u_geo.z, u_geo.w over it) or a fret (the pocket's sides at u_pk.y -+ u_pk.z, u_pk.w
    // tall, 0.55 each side of its line) it is hidden. Hard edged
    'float sh=1.0;if(u_pk.x>0.5){vec2 p=v_w;' +
    'sh*=smoothstep(u_geo.x-0.4,u_geo.x+1.1,length(p+u_k*u_geo.y));' +
    'sh*=1.0-smoothstep(u_geo.z-1.1,u_geo.z+0.4,length(p+u_k*u_geo.w));' +
    'vec2 q=p+u_k*u_pk.w;float a1=u_pk.y-u_pk.z,a2=u_pk.y+u_pk.z;' +
    'sh*=smoothstep(0.3,0.9,sin(a1)*q.y+cos(a1)*q.x)*smoothstep(0.3,0.9,-(sin(a2)*q.y+cos(a2)*q.x));}' +
    // v0.85.0 B the turret's shadow (u_post: its radius, its top, on): toward the key light from here, the ray passes the
    // upright axis nearest at tt; under the turret's top and inside its radius there, this point is in its shadow
    'if(u_post.z>0.5){vec3 P=vec3(v_w,v_z);float tt=-dot(P.xy,u_L.xy)/dot(u_L.xy,u_L.xy);' +
    'if(tt>0.0){vec3 Q=P+u_L*tt;sh*=1.0-(1.0-smoothstep(u_post.x-0.15,u_post.x+0.15,length(Q.xy)))*(1.0-smoothstep(u_post.y-0.3,u_post.y+0.3,Q.z));}}' +
    // v0.79.0 two tones (R2): lit, or SHADE where the key light does not reach (turned away, a pocket's corner, a shadow)
    // v0.85.0 C a top (normal over 43 degrees up) takes the key light; an upright face only where its level facing turns to
    // the key light's past u_vt (the outer side's and the turret's lit flank; the walls inside the bowl never)
    'float top=smoothstep(0.7,0.74,N.z);vec2 lh=normalize(u_L.xy);float dh=dot(N.xy,lh)/max(length(N.xy),0.001);' +
    'float lf=top*smoothstep(0.3,0.34,d)+(1.0-top)*smoothstep(u_vt,u_vt+0.04,dh);' +
    'float lt=lf*smoothstep(0.45,0.55,sh)*smoothstep(0.6,0.66,ao);float tone=' + SHADE.toFixed(2) + '+' + (1 - SHADE).toFixed(2) + '*lt;' +
    // v0.87.23 (T-1211-03, ?bowl=2; u_stp on the bowl's top, the track and the hub) a slope in steps, hard edged (R2 in
    // bands): a lit top turned toward the key light a band brighter, turned from it one or two bands darker (a level top, d
    // about .79, as before), so the bowl and the cone read round their circle
    'if(u_stp>0.5){float sb=1.0+0.14*smoothstep(0.87,0.89,d)-0.2*(1.0-smoothstep(0.61,0.63,d))-0.15*(1.0-smoothstep(0.45,0.47,d));tone=mix(tone,tone*sb,top*lt);}' +
    // the neon (R5: the wall's one line) only as a thin red edge on faces seen edge on and turned to it, on the far half;
    // the gloss bands, the broad reflection and the room's fall-off are gone
    'float fr=max(dot(N,u_R),max(dot(N,normalize(u_R+vec3(0.8,0.0,0.0))),dot(N,normalize(u_R-vec3(0.8,0.0,0.0)))));' +
    'float rim=smoothstep(u_rimT,u_rimT+0.08,1.0-max(dot(N,u_V),0.0))*smoothstep(0.2,0.3,fr)*smoothstep(5.0,-5.0,v_w.y);' +
    'vec3 c=alb*(u_amb+u_key*tone)*(1.0+u_sp.z)+u_red*0.6*rim+vec3(1.0,0.95,0.85)*u_sp.z*0.2;' +
    // (the band glows a little, as the lit HTML strip did, so the hub's shadow does not swallow it)
    'c+=u_cov.rgb*cb*0.42;' +
    // v0.77.1 the state band round the floor (u_ring.a 0 none): how far in from its nearest edge (the frets' feet, the sides'
    // normals in u_side; the hub u_geo.x; the lip u_geo.z), u_rd.x wide, flat and hard edged as the old band was
    'float r0=length(v_w);float e0=min(min(dot(v_w,u_side.xy),-dot(v_w,u_side.zw))-' + FRET_FOOT.toFixed(2) + ',min(r0-u_geo.x,u_geo.z-r0));' +
    'c=mix(c,u_ring.rgb,u_ring.a*(1.0-smoothstep(u_rd.x-0.08,u_rd.x+0.08,e0)));' +
    // v0.77.1 칸 빼기: a cell it cannot take goes grey and dark (u_rd.y 1)
    'c=mix(c,mix(c,vec3(dot(c,vec3(0.3,0.59,0.11))),0.8)*0.55,u_rd.y);' +
    'gl_FragColor=vec4(c,1.0);}';
  // nearness (v_d: toward the viewer is bigger) in two bytes, the normal across the screen in two
  const FS_ND = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'varying vec3 v_n;varying float v_d;' +
    'void main(){vec3 N=normalize(v_n);float d=clamp((v_d+80.0)/160.0,0.0,1.0)*255.0;' +
    'gl_FragColor=vec4(N.xy*0.5+0.5,floor(d)/255.0,fract(d));}';
  const VS_E = 'attribute vec2 a_p;varying vec2 v_t;void main(){v_t=a_p*0.5+0.5;gl_Position=vec4(a_p,0.0,1.0);}';
  // an edge where this pixel stands nearer than its neighbours (a silhouette, a step: the line stays on the near side) or where
  // the surface turns sharply
  const FS_E = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n' +
    'uniform sampler2D u_nd;uniform vec2 u_px;uniform vec4 u_ink;uniform vec4 u_rim;varying vec2 v_t;' +
    'float D(vec4 c){return (c.b+c.a/255.0)*160.0;}vec2 M(vec4 c){return c.rg*2.0-1.0;}' +
    'float E(vec2 t){vec4 c=texture2D(u_nd,t),l=texture2D(u_nd,t-vec2(u_px.x,0.0)),r=texture2D(u_nd,t+vec2(u_px.x,0.0)),' +
    'u=texture2D(u_nd,t+vec2(0.0,u_px.y)),w=texture2D(u_nd,t-vec2(0.0,u_px.y));' +
    'if(c.b+c.a<0.002)return 0.0;' +
    'float lap=D(l)+D(r)+D(u)+D(w)-4.0*D(c);float e=smoothstep(0.35,0.9,-lap);' +
    'float nd=max(length(M(r)-M(c)),length(M(u)-M(c)));return max(e,smoothstep(0.3,0.5,nd));}' +
    // v0.85.0 C the rim light: on a top (its normal over 43 degrees up), three and four pixels under a step where what lies above
    // on the screen is farther than the top's own slope runs (or nothing): a thin light line along the top's far edge, under
    // the ink. nz: how far up a normal points (only its level part is kept)
    'float nz(vec4 c){vec2 m=M(c);return sqrt(max(0.0,1.0-dot(m,m)));}' +
    'float far(vec2 t,float k){vec4 c=texture2D(u_nd,t),a=texture2D(u_nd,t+vec2(0.0,u_px.y*k)),b=texture2D(u_nd,t-vec2(0.0,u_px.y*k));' +
    'if(a.b+a.a<0.002)return 1.0;return step(0.8,(D(c)-D(a))-(D(b)-D(c)));}' +
    // v0.79.0 (R1: lines 2-3 px) the edge widened by a pixel right and down: 2 px on screen (u_px one screen pixel)
    'void main(){float e=max(max(E(v_t),E(v_t-vec2(u_px.x,0.0))),max(E(v_t-vec2(0.0,u_px.y)),E(v_t-u_px)));' +
    'vec4 c=texture2D(u_nd,v_t);float rl=0.0;' +
    'if(c.b+c.a>0.002&&nz(c)>0.74)rl=far(v_t,4.0)*(1.0-far(v_t,2.0));' +
    'gl_FragColor=u_ink*e+u_rim*rl*(1.0-e);}';

  let gl = null, cv = null, prog = null, progN = null, progE = null, loc = null, locN = null, locE = null;
  let TEX = {}, still = [], head = [], pockets = [], geo = null, key = '', fb = null, fbT = null, fbD = null, fbW = 0, fbH = 0, quadB = null;
  function program(g, vs, fs, attrs) {
    const sh = function (type, src) { const o = g.createShader(type); g.shaderSource(o, src); g.compileShader(o); return o; };
    const p = g.createProgram();
    g.attachShader(p, sh(g.VERTEX_SHADER, vs)); g.attachShader(p, sh(g.FRAGMENT_SHADER, fs));
    attrs.forEach(function (a, i) { g.bindAttribLocation(p, i, a); });
    g.linkProgram(p);
    return g.getProgramParameter(p, g.LINK_STATUS) ? p : null;
  }
  function uniforms(g, p, names) { const o = {}; names.forEach(function (u) { o[u] = g.getUniformLocation(p, u); }); return o; }
  const ATTR = ['a_p', 'a_n', 'a_uv', 'a_q'], VIEWU = ['u_cs', 'u_v', 'u_z', 'u_res', 'u_tilt', 'u_per'];
  function make() {
    if (cv) return gl ? cv : null;
    cv = document.createElement('canvas');
    cv.id = 'b3Wheel'; cv.className = 'b3cv'; cv.setAttribute('aria-hidden', 'true');
    const g = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: true, depth: true, stencil: false });
    if (!g) return null;
    const p = program(g, VS, FS, ATTR);
    if (!p) return null;
    gl = g; prog = p;
    loc = uniforms(g, p, VIEWU.concat(['u_t', 'u_base', 'u_sp', 'u_uvk', 'u_L', 'u_V', 'u_R', 'u_key', 'u_amb', 'u_red', 'u_pk', 'u_geo', 'u_k', 'u_rimT', 'u_tint', 'u_cov', 'u_ring', 'u_side', 'u_rd', 'u_one', 'u_post', 'u_vt', 'u_stp']));
    // the outline's two passes; without them (a driver refuses) the wheel is drawn without its outline
    progN = program(g, VS, FS_ND, ATTR);
    progE = program(g, VS_E, FS_E, ['a_p']);
    if (progN && progE) {
      locN = uniforms(g, progN, VIEWU);
      locE = uniforms(g, progE, ['u_nd', 'u_px', 'u_ink', 'u_rim']);
      quadB = g.createBuffer();
      g.bindBuffer(g.ARRAY_BUFFER, quadB); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    } else progN = progE = null;
    ['flat', 'brushed', 'velvet', 'leaf'].forEach(function (k) {
      const t = g.createTexture();
      g.bindTexture(g.TEXTURE_2D, t);
      g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, picture(k));
      g.generateMipmap(g.TEXTURE_2D);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
      g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.REPEAT); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.REPEAT);
      TEX[k] = t;
    });
    // v0.79.0 every material's picture (art/e/wheel), each once; a pocket's own picture (one) does not repeat: past its ends
    // (a wheel of many cells, narrow and deep pockets) its edge runs on
    const asked = {};
    Object.keys(MAT).forEach(function (k) {
      const n = MAT[k].img;
      if (!n || asked[n]) return;
      asked[n] = 1;
      const wrap = MAT[k].one ? g.CLAMP_TO_EDGE : g.REPEAT, im = new Image();
      im.onload = function () {
        const t = g.createTexture();
        g.bindTexture(g.TEXTURE_2D, t);
        g.texImage2D(g.TEXTURE_2D, 0, g.RGBA, g.RGBA, g.UNSIGNED_BYTE, im);
        g.generateMipmap(g.TEXTURE_2D);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR);
        g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, wrap); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, wrap);
        IMG[n] = t;
        if (wake) wake();
      };
      const src = 'art/e/wheel/' + n + '.webp';
      // v0.88.0 asked for after the title (src/later.js); the wheel draws plain till each arrives (wake)
      const go = function () { im.src = window.I3ART ? I3ART.url(src) : src; };   // v0.87.42 with its hash (src/artv.js)
      if (window.I3LATER) I3LATER.run(go); else go();
    });
    return cv;
  }
  // the outline's picture of normals and nearness, as big as the canvas
  function frameBuffer() {
    if (!progN) return false;
    if (fb && fbW === cv.width && fbH === cv.height) return true;
    if (fb) { gl.deleteFramebuffer(fb); gl.deleteTexture(fbT); gl.deleteRenderbuffer(fbD); fb = null; }
    fbW = cv.width; fbH = cv.height;
    fbT = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, fbT);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, fbW, fbH, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    fbD = gl.createRenderbuffer();
    gl.bindRenderbuffer(gl.RENDERBUFFER, fbD); gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT16, fbW, fbH);
    fb = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, fbT, 0);
    gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fbD);
    const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    if (!ok) progN = progE = null;
    return ok;
  }
  function upload(m, mat) {
    const vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(m.v), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(m.i), gl.STATIC_DRAW);
    return { vb: vb, ib: ib, n: m.i.length, mat: mat };
  }
  function free(list) { list.forEach(function (p) { gl.deleteBuffer(p.vb); gl.deleteBuffer(p.ib); }); }
  // g: { n, rRim, lip, sink, hub, bowlR, slab, rDia } in board units (board3d.js); built again when the ring changes
  function build(g) {
    if (!gl) return;
    const k = [g.n, g.rRim, g.lip, g.sink, g.hub, g.bowlR, g.slab, g.rDia, g.ringR || 0, g.slope || 0].map(function (v) { return (+v).toFixed(3); }).join(',');
    if (k === key) return;
    key = k; geo = g;
    free(still); free(head); free(pockets);
    still = []; head = []; pockets = [];
    const S = {}, Hd = {};
    const mesh = function (o, mat) { return o[mat] || (o[mat] = new Mesh()); };
    const N = 144;
    TOP = [];
    bowlProfile(g).forEach(function (s) {
      revolve(mesh(S, s[0]), s[1], N, MAT[s[0]].uv);
      s[1].forEach(function (p) { if (p[0] > g.lip && p[0] <= g.bowlR - 1.45 && p[1] > -0.5) TOP.push(p); });   // the top, in order out
    });
    const dsl = g.slope ? trackZ(g.rDia + 0.5) - trackZ(g.rDia - 0.5) : 0;
    for (let i = 0; i < 8; i++) deflector(mesh(S, 'chrome'), (i + 0.5) * Math.PI / 4, g.rDia, trackZ(g.rDia) - 0.05, dsl);
    HUBS = [];
    hubProfile(g).forEach(function (s) {
      revolve(mesh(Hd, s[0]), s[1], N, MAT[s[0]].uv);
      s[1].forEach(function (p) { const l = HUBS[HUBS.length - 1]; if (!l || l[0] !== p[0] || l[1] !== p[1]) HUBS.push(p); });
    });
    // v0.85.0 B the turret and its cross turn with the head
    postProfile(g).forEach(function (pts) { revolve(mesh(Hd, 'post'), pts, 48, MAT.post.uv); });
    cross(mesh(Hd, 'post'), g);
    // the floors reach a little under the hub's side, so no gap opens at its foot
    const n = g.n, hw = Math.PI / n, r1 = g.rRim - 0.05, r2 = g.lip;
    for (let q = 0; q < n; q++) fret(mesh(Hd, 'chrome'), q * 2 * hw + hw, g.rRim, r2, -g.sink);
    Object.keys(S).forEach(function (m) { still.push(upload(S[m], m)); });
    Object.keys(Hd).forEach(function (m) { head.push(upload(Hd[m], m)); });
    for (let q = 0; q < n; q++) {
      const m = new Mesh();
      sector(m, q * 2 * hw, hw, r1, r2, -g.sink, q * 7.3);
      pockets.push(upload(m, null));
    }
  }
  function resize(w, h) { if (cv && (cv.width !== w || cv.height !== h)) { cv.width = w; cv.height = h; } }
  function bindMesh(p) {
    gl.bindBuffer(gl.ARRAY_BUFFER, p.vb);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 40, 0); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 40, 12);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 40, 24); gl.vertexAttribPointer(3, 2, gl.FLOAT, false, 40, 32);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, p.ib);
  }
  function part(p, mat, cs, lit, uvk) {
    bindMesh(p);
    gl.uniform2f(loc.u_cs, cs[0], cs[1]);
    const it = mat.img && IMG[mat.img], b = it ? [mat.ib, mat.ib, mat.ib] : mat.base;
    gl.bindTexture(gl.TEXTURE_2D, it || TEX[mat.tex]);
    gl.uniform3f(loc.u_base, b[0], b[1], b[2]);
    gl.uniform3f(loc.u_sp, mat.spec[0], mat.spec[1], lit);
    gl.uniform1f(loc.u_uvk, uvk);
    gl.uniform1f(loc.u_vt, mat.vt === undefined ? 2 : mat.vt);
    gl.uniform1f(loc.u_stp, geo.slope && mat.stp ? 1 : 0);   // v0.87.23 (?bowl=2) the slopes in steps
    gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0);
  }
  function viewUniforms(L, v) {
    gl.uniform4f(L.u_v, v.ox, v.oy, v.sk, 80);
    gl.uniform2f(L.u_z, v.zx, v.zy);
    gl.uniform2f(L.u_res, cv.width, cv.height);
    gl.uniform2f(L.u_tilt, SIN, COS);
    gl.uniform3f(L.u_per, v.dist || 0, v.k || 1, v.z0 || 0);
  }
  // v: { ox, oy (the board's centre, device px), sk (device px per board unit), zx, zy (the close-up's centre), rot (degrees),
  // pk (each pocket's kind, POCKET), lit (the pocket under the running ball, -1 none); v0.85.0 dist (the camera's distance,
  // board units; 0 flat), k (the close-up's scale, in sk), z0 (the height of the plane the HTML board lies in) }
  function draw(v) {
    if (!gl || !geo) return;
    setTilt(v.tilt || 52);
    const a = (v.rot || 0) * Math.PI / 180, cs = [Math.cos(a), Math.sin(a)], one = [1, 0], hw = Math.PI / geo.n;
    for (let i = 0; i < 4; i++) gl.enableVertexAttribArray(i);
    gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND);
    gl.clearDepth(1);
    const lined = frameBuffer();
    if (lined) {   // pass 1
      gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
      gl.viewport(0, 0, fbW, fbH);
      gl.clearColor(0.5, 0.5, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(progN);
      viewUniforms(locN, v);
      const geom = function (p, c2) { bindMesh(p); gl.uniform2f(locN.u_cs, c2[0], c2[1]); gl.drawElements(gl.TRIANGLES, p.n, gl.UNSIGNED_SHORT, 0); };
      still.forEach(function (p) { geom(p, one); });
      head.forEach(function (p) { geom(p, cs); });
      pockets.forEach(function (p) { geom(p, cs); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    }
    // pass 2
    gl.viewport(0, 0, cv.width, cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0); gl.uniform1i(loc.u_t, 0);
    viewUniforms(loc, v);
    gl.uniform3f(loc.u_L, LDIR[0], LDIR[1], LDIR[2]); gl.uniform3f(loc.u_V, VIEW[0], VIEW[1], VIEW[2]); gl.uniform3f(loc.u_R, RDIR[0], RDIR[1], RDIR[2]);
    gl.uniform3f(loc.u_key, KEY[0], KEY[1], KEY[2]); gl.uniform3f(loc.u_amb, AMB[0], AMB[1], AMB[2]); gl.uniform3f(loc.u_red, NEON[0], NEON[1], NEON[2]);
    gl.uniform2f(loc.u_k, LK[0], LK[1]); gl.uniform1f(loc.u_rimT, RIMT);
    // (v0.87.23 ?bowl=2: the cone's shade on the pockets as from a wall a little over its foot)
    gl.uniform4f(loc.u_geo, geo.rRim, geo.slope ? FRET_H + 1.6 : geo.sink + geo.hub - 1.0, geo.lip, geo.sink + 0.16);
    gl.uniform4f(loc.u_pk, 0, 0, 0, 0);
    gl.uniform4f(loc.u_tint, 0, 0, 0, 0);
    gl.uniform4f(loc.u_cov, 0, 0, 0, 0);
    gl.uniform4f(loc.u_ring, 0, 0, 0, 0);
    gl.uniform2f(loc.u_rd, 0, 0);
    gl.uniform4f(loc.u_one, 0, 0, 1, 0);
    gl.uniform3f(loc.u_post, POST.rad, geo.hub + POST.top, 1);   // v0.85.0 B the turret's shadow
    still.forEach(function (p) { part(p, MAT[p.mat], one, 0, 1); });
    head.forEach(function (p) { part(p, MAT[p.mat], cs, 0, 1); });
    // v0.77.1 the state band's width: RING_W, at most 0.4 of the floor's half width at the hub (36 cells: about 0.7)
    const rw = Math.min(RING_W, 0.4 * (geo.rRim * Math.sin(hw) - FRET_FOOT));
    // v0.79.0 a special cell's picture: centred between the hub and the lip, as big as the pocket is deep, or (narrow pockets)
    // so its motif (two thirds of the picture) keeps clear of the frets
    const rMid = (geo.rRim + geo.lip) / 2, oneS = Math.min(geo.lip - geo.rRim, 2 * rMid * Math.sin(hw) / 0.75);
    pockets.forEach(function (p, q) {
      const code = v.pk && v.pk[q] !== undefined ? v.pk[q] : q % 2, kind = code % 10;
      // (v0.87.43 the broken gem's empty socket while it shows, once its picture is there)
      const m = kind === 3 && v.gone && IMG[MAT.pJackGone.img] ? MAT.pJackGone : MAT[POCKET[kind]], t = tintOf(kind, Math.floor(code / 10) % 10, Math.floor(code / 100) % 10);
      const cv = COVER[Math.floor(code / 1000) % 10] || [0, 0, 0, 0];
      const rg = RING[Math.floor(code / 10000) % 10], a1 = q * 2 * hw + a - hw, a2 = a1 + 2 * hw;
      gl.uniform4f(loc.u_pk, 1, q * 2 * hw + a, hw, FRET_H);
      gl.uniform4f(loc.u_tint, t[0], t[1], t[2], t[3]);
      gl.uniform4f(loc.u_cov, cv[0], cv[1], cv[2], cv[3]);
      gl.uniform4f(loc.u_ring, rg ? rg[0] : 0, rg ? rg[1] : 0, rg ? rg[2] : 0, rg ? 1 : 0);
      gl.uniform4f(loc.u_side, Math.cos(a1), Math.sin(a1), Math.cos(a2), Math.sin(a2));
      gl.uniform2f(loc.u_rd, rw, Math.floor(code / 100000) % 10 ? 1 : 0);
      gl.uniform4f(loc.u_one, m.one && IMG[m.img] ? 1 : 0, rMid, oneS, 0);
      part(p, m, cs, v.lit === q ? 0.55 : 0, 1 / m.uv);
    });
    gl.uniform4f(loc.u_one, 0, 0, 1, 0);
    gl.uniform4f(loc.u_tint, 0, 0, 0, 0);
    gl.uniform4f(loc.u_cov, 0, 0, 0, 0);
    gl.uniform4f(loc.u_ring, 0, 0, 0, 0);
    gl.uniform2f(loc.u_rd, 0, 0);
    if (lined) {   // pass 3
      gl.disable(gl.DEPTH_TEST); gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
      for (let i = 1; i < 4; i++) gl.disableVertexAttribArray(i);
      gl.useProgram(progE);
      gl.bindBuffer(gl.ARRAY_BUFFER, quadB); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 8, 0);
      gl.bindTexture(gl.TEXTURE_2D, fbT);
      // v0.79.0 one screen pixel (two device pixels on a sharp screen), so the line is 2 px wide on every screen
      const dp = Math.max(1, Math.round(cv.clientWidth ? cv.width / cv.clientWidth : 1));
      gl.uniform1i(locE.u_nd, 0); gl.uniform2f(locE.u_px, dp / fbW, dp / fbH);
      gl.uniform4f(locE.u_ink, INK[0] * INK[3], INK[1] * INK[3], INK[2] * INK[3], INK[3]);
      gl.uniform4f(locE.u_rim, RIM[0] * RIM[3], RIM[1] * RIM[3], RIM[2] * RIM[3], RIM[3]);   // v0.85.0 C premultiplied
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.disable(gl.BLEND);
    }
  }
  window.I3W3D = { make: make, build: build, resize: resize, draw: draw, trackZ: trackZ, hubZ: hubZ, hubR: hubR, get ok() { return !!gl; }, get lined() { return !!progE; },
    get slope() { return !!(geo && geo.slope); },
    set wake(f) { wake = f; }, get tiles() { return Object.keys(IMG).length; } };
})();
