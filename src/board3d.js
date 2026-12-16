/* I-0003 game A v0.46: the board in depth (admin "배경, 주사위, 룰렛 등은 스프라이트 스태킹 기법으로 입체적으로" -> the stacking
   test page proto/stack2 -> "매끈(먹선)으로" -> "A 단계적으로").
   Step 1. The HTML board (cells, numbers, tags, the centre) is squashed into a 52 degree view (style.css body.b3d #board) with its
   words standing upright, and two WebGL canvases in #boardWrap draw what has depth as piles of thin layers, as on the test page:
   under the board the bowl's wooden side and its shadow, over it the dice on the cells and the ball, nearest last.
   ui.js tells this file what to show (I3B3D.geom, dice, rot, ball, zoom) and it draws on the next frame; it never reads the rules.
   Without WebGL, or with 설정 > 입체 판 off, body.b3d is not set and the flat board of v0.45 shows.
   Step 2 (v0.47, admin "2단계 진행"): a third canvas #b3Room, first in <body> and as big as the desktop frame (a54.css; the
   narrow layout shows none), draws the room the bowl stands in once per layout: the card table (wooden rim, felt, its
   thickness as layers) and still props in the free corners beside the board, a ledger and chip stacks on the house's side
   (Odel, left), coins and a dice cup on the player's (right). It does not follow the close-up and its pictures are let go
   as soon as it is drawn.
   Step 3 (v0.49, admin "축 높이기 진행"): the ring of pockets sits down in the bowl and the centre stands up (SINK, HUB below).
   Step 4 (v0.60, admin "룰렛은 입체적으로 보이게 … 전혀 반영안된거같아보이고" -> "실제 3D로 그림"): the wheel itself (the bowl,
   the pocket floors, the frets, the hub) is a lit model drawn by wheel3d.js on a fourth canvas (#b3Wheel) between the back
   canvas and the board; body.w3d says so (skin.css lets the flat wheel go), the back canvas then keeps only the shadow.
   v0.70.0 (admin "테이블은 배경과의 일체화되어 구분되지 않아", "룰렛의 3D화가 약한거같아"): the felt lit well over the wall, a
   padded rail with a light band and the neon on its far run, the rail's shadow on the felt; a darker, wider shadow under the bowl.
   v0.72.0 (admin "좀더 고무나 플라스틱처럼 통통튕기는 느낌"): the ball squashes as it lands and swings back (ball(..., sq),
   src/ballsim.js S.sq): flatter and wider, then a little tall, its bottom kept on the floor.
   Board units: -50..50 across #board (as #ballLayer), x right, y down the screen (toward the player), z up. */
(function () {
  'use strict';
  // v0.63.0 (admin, showing docs/concept/bg-b-wall.jpg: "지금그림은 테이블이나 룰렛이 너무 위에서 보는각도라서 평면적인데
  // 저그임은 조금도 입체적으로 보여서 저그림의 구도로 진행하는게 더 좋아보여서") the camera comes down from 52 to 33 degrees over
  // the table, that picture's angle (its wheel is .55 as tall as wide): the pockets' walls, the frets, the hub and the bowl's side
  // show. This is the one angle: style.css's squash (--b3s, --b3u) and wheel3d.js take it from here
  const TILT = 33, SIN = Math.sin(TILT * Math.PI / 180), COS = Math.cos(TILT * Math.PI / 180);
  // v0.79.0 the ink style E's (docs/art-style-e.md R1: near black #140a0e)
  const INK = '#140a0e', INDIGO = [34, 24, 54], SHADE = 0.6;
  const COL = { ivory: '#f3ecdc', pip: '#2b2230', crimson: '#c23b5a', wood: '#7a4a2a', brass: '#cda55a', base: '#2a170c',
    table: '#5a3523', felt: '#1f4a3b', leather: '#7b1e2c', paper: '#e9dfc4', coin: '#d9a83e', chipK: '#1f1a24', bone: '#d8cdb4', cup: '#5b3420' };
  // v0.61.0 (admin "D3로 화풍통일하자", proto/style-noir/D3_screen.jpg) the room in D3's colours: a black leather rail round a
  // charcoal felt, the red neon caught on the rail's far edge, cold metal where there was brass, worn gold only on the coins,
  // red-and-ivory chips, a dark oxblood dice cup, a black ledger
  // v0.79.0 style E (docs/art-e-handoff.md 3, docs/art-style-e.md R4): the rail's dark red leather, the ink-dark felt, red only
  // in the rail's one line; the chips red, black and ivory as before
  const ROOM = { rail: '#6f2e37', felt: '#2a171f', line: '#d8323f', shade: 'rgba(20,6,12,.4)',
    chipR: '#a3263b', chipK: '#17161b', chipW: '#d6d0c4' };
  // canvas past the board's box on each side, in board units (the bowl reaches 14 past it). v0.70.0 30 on the desktop frame,
  // where the bowl's wider shadow falls on the lit felt and fades out inside it; 22 as before elsewhere (a phone's page would
  // scroll sideways)
  const MARGIN = 22, MARGIN_ROOM = 30;
  let marg = MARGIN;
  const SLAB = 7;        // the bowl's wooden side under its top, in board units
  const HOP = 3.2;       // the ball's highest hop, in ball radii
  // v0.49 step 3 (admin "축 높이기 진행"): the ring of pockets sits SINK under the bowl's lip and the centre (the hub, ui.js
  // #wheelWrap) stands HUB over it, as a casino wheel's head sits down in its bowl round a raised turret. The HTML moves by the
  // same amounts seen at 52 degrees (style.css: --b3dz, --b3hz, set here); the far inner wall of the bowl and the hub's side
  // show on the back canvas. SINK + HUB stays under 5.8: higher, the hub's side would reach past the far pockets' inner
  // corners at its left and right ends, which the back canvas cannot draw over.
  // v0.85.0 B (T-1210-10, admin "룰렛말인데 솔직히 아직도 3D 인게 잘안느껴지고 있어") the pockets deeper (3 to 4.4), the hub's
  // top lower (2.8 to 1.4: its brass turret, wheel3d.js POST, stands over it now); the side from the floor to the hub's top
  // stays 5.8
  // v0.87.23 (T-1211-03, admin 12-11 "볼트랙과 중앙경사면의 경사가 … 잘 느껴지지 않아") the
  // slopes drawn clearly (wheel3d.js bowlProfile, hubProfile: g.slope): the track rises to a higher rim and the middle is a
  // cone up to its seat, which stands higher (HUB 3.3); what lies behind the hub is hidden by the cone's outline (hubRAt).
  // v0.87.27 (admin 12-11 "기본으로 넣기") the game's own wheel now; the old flat one only with ?bowl=1, to compare
  const BOWL2 = !/[?&]bowl=1(&|$)/.test(location.search);
  const SINK = 4.4, HUB = BOWL2 ? 3.3 : 1.4, LIP0 = 49.7;   // LIP0: the bowl lip's inner edge (style.css #bowl, 77.6% of 64)
  // v0.87.16 (T-1210-17, docs/cell-readability-plan.md 5-4; only with ui.js ?cellv=5) the new wheel, drawing only: the pockets
  // end at LIP 42.5 and a flat ring at the lip's height runs from there out to RING (49.7, the old lip: the number ring and the
  // payout band lie on it, ui.js cv3Place); the hub is 20 (ui.js passes rRim). The ball's simulation keeps 49.7 and 26: ui.js
  // maps its radius to the drawing (cv5R). Without it LIP is LIP0 and RING 0, as before
  let LIP = LIP0, RING = 0;
  // v0.85.0 A seen in perspective: the camera DIST board units from the board's centre, straight down TILT. At 1280 x 720 the
  // board is 468 px wide, so 287 units are 1343 px: a 30 degree view over the 720 px tall screen (360 / tan 15). Near is
  // bigger: the front edge of the board about 1.17 times, the back 0.87
  const DIST = 287;
  // the HTML board (style.css: #board turned back 90 - TILT degrees under #boardWrap's perspective DIST) is the plane of the
  // pocket floors, so the cells, their numbers and where a click lands lie exactly on the model's floors, near and far.
  // What stands higher is drawn on the canvases; seen on that plane, a point h over it lies (h D COS) / (D SIN - h) farther
  // up the board and (D SIN) / (D SIN - h) times as far from the point straight under the camera's (rise, grow)
  const PLANE = -SINK;
  function rise(h) { return h * DIST * COS / (DIST * SIN - h); }
  function grow(h) { return DIST * SIN / (DIST * SIN - h); }
  const SINK_Y = rise(SINK), HUB_Y = rise(SINK + HUB);   // the lip and the hub's top seen on the floors' plane, board units
  // texture pixels per board unit: the dice and the ball finer than the board at rest (the close-up enlarges 2.2 times), the
  // bowl's plain side coarser; both capped so a phone's GPU memory stays small (dice about 20 MB, the bowl about 13 MB at most)
  const TEX_DICE = function () { return Math.min(s * 1.5, 12); }, TEX_BOWL = function () { return Math.min(s, 6); };
  const KEY = 'i3a.b3d';

  // ---------- state from ui.js
  const st = {
    n: 12, rot: 0, rTrack: 40, rCell: 14, rBall: 1.8, bowlR: 64, rRim: 26, shift: 0, farFU: 0,
    dice: [],                                  // { sq, f, ghost, sel, hit, won }
    ball: { show: false, ang: 0, r: 40, lift: 0 },
    zoom: { k: 1, x: 0, y: 0 },
    pk: [], lit: -1,                           // v0.60 the pockets' kinds (wheel3d.js) and the one under the running ball
    cv3: null,                                 // v0.87.7 the cell-reading draft (ui.js ?cellv=3), else nothing: cv3Items
    streak: { on: 0, h: [] }                   // v0.87.12 the running ball's streak: 0 off, 1 ivory, 2 gold; where it was (streakItems)
  };
  let want = true;
  try { want = localStorage.getItem(KEY) !== '0'; } catch (e) { /* not kept: on */ }
  let on = false;        // drawing (WebGL works, wanted, attached)
  let wrap = null, board = null;
  let rb = null, rf = null;   // the two renderers: back (under #board), front (over it)
  let B = 0, DPR = 1, s = 1;  // the board's side in css px; device px per board unit on the canvases
  let TB = null, TF = null;   // their textures
  let dieSize = 0, raf = 0, wonAt = {}, backDirty = true;
  // v0.60 the wheel in 3D (wheel3d.js): its canvas (undefined till tried, null without WebGL there) and whether it draws now
  let wcv, w3 = false;
  const W3 = function () { return window.I3W3D; };
  let sten = false;   // v0.87.28 the front canvas has its stencil (masked)

  // ---------- colours
  function rgb(h) { const n = parseInt(h.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; }
  function css(a) { return 'rgb(' + a.map(function (v) { return Math.round(Math.max(0, Math.min(255, v))); }).join(',') + ')'; }
  function shadeRGB(h, k) { const c = rgb(h); return c.map(function (v, i) { return Math.round(v * k + INDIGO[i] * (1 - k)); }); }
  function side(h) { return css(shadeRGB(h, SHADE)); }
  function mixRGB(a, b, t) { return a.map(function (v, i) { return v + (b[i] - v) * t; }); }
  function tint(c, a) { a = a === undefined ? 1 : a; return [c[0] / 255 * a, c[1] / 255 * a, c[2] / 255 * a, a]; }   // premultiplied
  const WHITE = [1, 1, 1, 1], INK_C = tint(rgb(INK)), SEL_C = tint([95, 225, 255]), HIT_C = tint([95, 211, 138]);
  const SH_C = tint([6, 3, 10], 0.42), DIE_SH = tint(rgb(INK), 0.35);
  // v0.87.12 (T-1210-16) the ball's soft sheen (drawBall) and its streak (streakItems): how long it stays, ivory or gold
  const HI_SOFT = tint([255, 252, 244], 0.75), STREAK_MS = 90, STREAK_C = [[255, 240, 214], [255, 214, 140]];
  function fade(c, a) { return [c[0] * a, c[1] * a, c[2] * a, c[3] * a]; }

  // ---------- textures: one layer seen from above, drawn once on a 2D canvas round its centre, then given to the GPU
  let texS = 1;   // TEX_DICE or TEX_BOWL while their textures are made
  function mkTex(rad, fn, margin) {
    const m = margin === undefined ? 1.5 : margin, RR = rad + m;
    const size = Math.max(4, Math.min(2048, Math.ceil(2 * RR * texS)));
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const x = c.getContext('2d');
    const k = size / (2 * RR);
    x.setTransform(k, 0, 0, k, size / 2, size / 2);
    x.lineJoin = 'round'; x.lineCap = 'round';
    fn(x, 1 / k);
    return { c: c, R: RR, rad: rad, g: null };
  }
  // a layer that is wider than deep (the table, the ledger): half sizes hw x hd, drawn with blitR
  function mkRect(hw, hd, fn, margin) {
    const m = margin === undefined ? 1.5 : margin, RX = hw + m, RY = hd + m;
    const k = Math.min(texS, 2048 / (2 * RX), 2048 / (2 * RY));
    const c = document.createElement('canvas');
    c.width = Math.max(4, Math.ceil(2 * RX * k)); c.height = Math.max(4, Math.ceil(2 * RY * k));
    const x = c.getContext('2d');
    x.setTransform(c.width / (2 * RX), 0, 0, c.height / (2 * RY), c.width / 2, c.height / 2);
    x.lineJoin = 'round'; x.lineCap = 'round';
    fn(x, 1 / k);
    return { c: c, RX: RX, RY: RY, rad: Math.min(hw, hd), g: null };
  }
  // the same shape in one colour: white is drawn tinted (the ink line, a selected die's line); col paints a pile's side
  function mask(t, col) {
    const c = document.createElement('canvas');
    c.width = t.c.width; c.height = t.c.height;
    const x = c.getContext('2d');
    x.drawImage(t.c, 0, 0);
    x.globalCompositeOperation = 'source-in';
    x.fillStyle = col || '#fff'; x.fillRect(0, 0, c.width, c.height);
    return Object.assign({}, t, { c: c, g: null });
  }
  function disk(x, r) { x.beginPath(); x.arc(0, 0, r, 0, Math.PI * 2); }
  function roundRect(x, l, t, w, h, r) { x.beginPath(); rrPath(x, l, t, w, h, r); }
  // v0.79.0 the same outline added to the path (two make a ring, filled even-odd)
  function rrPath(x, l, t, w, h, r) {
    r = Math.max(0, Math.min(r, w / 2, h / 2));
    x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
    x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
  }
  const inkU = function () { return 1.5 * DPR / s; };   // the ink line's width in board units (1.5 css px)

  // ---------- one renderer per canvas: one shader, quads batched by picture and colour (as proto/stack2)
  // v0.85.0 A each corner as its own point seen in perspective: x, y on the canvas (device px) and w (how far, 1 at the board's
  // centre), handed on as a homogeneous point so a picture runs true across a big layer (the bowl's shadow, the table)
  const QMAX = 4096, VB = new Float32Array(QMAX * 30), BT = [], BC = [], BS = [];
  let G = null, nq = 0, nb = 0, curT = null, curC = null;
  // a layer's frame: its corner (FO) and its two edges (FU, FV), board units
  let FOx = 0, FOy = 0, FOz = 0, FUx = 1, FUy = 0, FUz = 0, FVx = 0, FVy = 1, FVz = 0;
  // sten: a stencil buffer (v0.87.28 the front canvas: what stands in front of a die, a chip or the ball is cut out, masked)
  function makeR(cv, sten) {
    const gl = cv.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, depth: false, stencil: !!sten });
    if (!gl) return null;
    const sh = function (type, src) { const o = gl.createShader(type); gl.shaderSource(o, src); gl.compileShader(o); return o; };
    const prog = gl.createProgram();
    gl.attachShader(prog, sh(gl.VERTEX_SHADER, 'attribute vec3 a_p;attribute vec2 a_u;uniform vec2 u_res;varying vec2 v_u;' +
      'void main(){v_u=a_u;gl_Position=vec4((a_p.x/u_res.x*2.0-1.0)*a_p.z,(1.0-a_p.y/u_res.y*2.0)*a_p.z,0.0,a_p.z);}'));
    gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, 'precision mediump float;uniform sampler2D u_t;uniform vec4 u_c;varying vec2 v_u;' +
      'void main(){gl_FragColor=texture2D(u_t,v_u)*u_c;}'));
    gl.linkProgram(prog);
    if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
    gl.useProgram(prog);
    const loc = { p: gl.getAttribLocation(prog, 'a_p'), u: gl.getAttribLocation(prog, 'a_u'), res: gl.getUniformLocation(prog, 'u_res'), c: gl.getUniformLocation(prog, 'u_c') };
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
    gl.bufferData(gl.ARRAY_BUFFER, VB.byteLength, gl.DYNAMIC_DRAW);
    gl.enableVertexAttribArray(loc.p); gl.enableVertexAttribArray(loc.u);
    gl.vertexAttribPointer(loc.p, 3, gl.FLOAT, false, 20, 0); gl.vertexAttribPointer(loc.u, 2, gl.FLOAT, false, 20, 12);
    gl.uniform1i(gl.getUniformLocation(prog, 'u_t'), 0);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, true);
    // ox / oy: the board's centre on this canvas in device px; still: it does not follow the close-up (the room)
    return { cv: cv, gl: gl, loc: loc, live: [], ox: 0, oy: 0, still: false };
  }
  function flush() {
    if (!G || !nq) { nq = 0; nb = 0; curT = null; curC = null; return; }
    const gl = G.gl;
    gl.bufferSubData(gl.ARRAY_BUFFER, 0, VB.subarray(0, nq * 30));
    let lastT = null, lastC = null;
    for (let i = 0; i < nb; i++) {
      const end = i + 1 < nb ? BS[i + 1] : nq;
      if (end <= BS[i]) continue;
      if (BT[i] !== lastT) { gl.bindTexture(gl.TEXTURE_2D, BT[i]); lastT = BT[i]; }
      if (BC[i] !== lastC) { const c = BC[i]; gl.uniform4f(G.loc.c, c[0], c[1], c[2], c[3]); lastC = c; }
      gl.drawArrays(gl.TRIANGLES, BS[i] * 6, (end - BS[i]) * 6);
    }
    nq = 0; nb = 0; curT = null; curC = null;
  }
  function use(r) {
    flush();
    G = r;
    const gl = r.gl;
    gl.viewport(0, 0, r.cv.width, r.cv.height);
    gl.uniform2f(r.loc.res, r.cv.width, r.cv.height);
    gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT);
  }
  // a picture to renderer r (the 2D canvas is let go)
  function up(r, t) {
    const gl = r.gl, g = gl.createTexture();
    gl.bindTexture(gl.TEXTURE_2D, g);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, t.c);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    t.g = g; t.c = null; r.live.push(g);
    return t;
  }
  function freeAll(r) { if (!r) return; r.live.forEach(function (g) { r.gl.deleteTexture(g); }); r.live = []; }

  // a layer's place: board point (x, y, height z), turned by yaw about the upright axis; the close-up (st.zoom) and the tilt
  const Z1 = { k: 1, x: 0, y: 0 };
  function put(x, y, z, yaw) {
    const c = Math.cos(yaw || 0), si = Math.sin(yaw || 0);
    FOx = x; FOy = y; FOz = z; FUx = c; FUy = si; FUz = 0; FVx = -si; FVy = c; FVz = 0;
  }
  // v0.85.0 A board point (x, y, z) on this canvas: the close-up grows the board k times round its point on the floors' plane
  // (as ui.js zoomTo's transform does on #board, before the turn), then the camera DIST away sees it; o: where in VB
  function proj(o, x, y, z) {
    const zm = G.still ? Z1 : st.zoom, k = zm.k;
    const qx = k * (x - zm.x), qy = k * (y - zm.y), qz = k * (z - PLANE), w = (DIST - qy * COS - qz * SIN) / DIST;
    VB[o] = G.ox + s * qx / w; VB[o + 1] = G.oy + s * (qy * SIN - qz * COS) / w; VB[o + 2] = w;
  }
  function vtx(o, u, v, U, V) {
    proj(o, FOx + FUx * u + FVx * v, FOy + FUy * u + FVy * v, FOz + FUz * u + FVz * v);
    VB[o + 3] = U; VB[o + 4] = V;
  }
  // u0..u1: the picture's columns to use (v0.59 a strip of the bowl's side); all of it when left out
  function quad(tex, c, x0, y0, x1, y1, u0, u1) {
    if (nq >= QMAX) flush();
    if (tex !== curT || c !== curC) { BT[nb] = tex; BC[nb] = c; BS[nb] = nq; nb++; curT = tex; curC = c; }
    const o = nq * 30, a = u0 === undefined ? 0 : u0, b = u1 === undefined ? 1 : u1;
    vtx(o, x0, y0, a, 0); vtx(o + 5, x1, y0, b, 0); vtx(o + 10, x1, y1, b, 1);
    vtx(o + 15, x0, y0, a, 0); vtx(o + 20, x1, y1, b, 1); vtx(o + 25, x0, y1, a, 1);
    nq++;
  }
  function blit(t, c, e) { const r = t.R * (e || 1); quad(t.g, c || WHITE, -r, -r, r, r); }
  function blot(t, ox, oy, r, c) { const k = r / t.rad; quad(t.g, c, ox - t.R * k, oy - t.R * k, ox + t.R * k, oy + t.R * k); }
  function blitR(t, c, grow) { const g = grow || 0; quad(t.g, c || WHITE, -t.RX - g, -t.RY - g, t.RX + g, t.RY + g); }
  // a layer per device pixel of height (v0.85.0 a fifth more: the near side is seen bigger)
  function layersFor(h) { return Math.max(2, Math.ceil(h * s * (G && G.still ? 1 : st.zoom.k) * COS * 1.2) + 1); }

  // ---------- the back: the bowl's wooden side under the HTML board, and its shadow on the room
  function buildBack() {
    const R0 = st.bowlR;
    texS = TEX_BOWL();
    TB = {};
    // v0.70.0 (admin: the wheel's 3D reads weak; the felt is lit now) a darker, wider shadow: black under the bowl's foot,
    // fading over a quarter of its radius past it
    // (within the canvas: on a phone's narrower margin it fades out sooner)
    // v0.79.0 style E (R2 · R3): one hard edge a little past the bowl's foot, the ink hatching over it (room art: hatch)
    const RS = Math.min(R0 * 1.1, 50 + marg - 3.5);
    TB.shadowR = RS;
    TB.shadow = up(rb, mkTex(RS, function (x) { disk(x, RS); hardShadow(x, 'rgba(8,2,6,.62)', 12); }, 0.5));
    const sideT = mkTex(R0, function (x) { disk(x, R0); x.fillStyle = side(COL.wood); x.fill(); });
    TB.ink = up(rb, mask(sideT));
    TB.side = up(rb, sideT);
    TB.brass = up(rb, mkTex(R0, function (x) { disk(x, R0); x.fillStyle = side(COL.brass); x.fill(); }));
    TB.foot = up(rb, mkTex(R0, function (x) { disk(x, R0); x.fillStyle = COL.base; x.fill(); }));
    // v0.59 one repeat of the side's picture, as fine as the bowl's other layers (twice, for the close-up)
    if (sideOK) {
      const c = document.createElement('canvas'), k = Math.max(2, texS * 2);
      c.width = Math.min(1024, Math.ceil(2 * Math.PI * R0 / SIDE_REP * k)); c.height = Math.min(128, Math.ceil(SLAB * k));
      const x = c.getContext('2d');
      x.imageSmoothingQuality = 'high';
      x.drawImage(SIDE, 0, 0, c.width, c.height);
      TB.wrap = up(rb, { c: c, R: 1, rad: 1, g: null });
    }
    // v0.49 white discs, tinted layer by layer: the bowl's inner wall (LIP) and the hub's side (its rim, ui.js R_RIM)
    TB.wall = up(rb, mkTex(LIP, function (x) { disk(x, LIP); x.fillStyle = '#fff'; x.fill(); }, 0.5));
    TB.hub = up(rb, mkTex(st.rRim, function (x) { disk(x, st.rRim); x.fillStyle = '#fff'; x.fill(); }, 0.5));
  }
  // the inner wall: lit at the lip, dark where it meets the ring; the hub: the centre disc's wood (style.css .bowl) on its side,
  // a brass band under its top, a dark foot on the ring
  // v0.59 art batch 3: the wall and the hub's side in the rim's and the hub's own wood (art/wheel rim.webp, hub.webp)
  const WALL_HI = rgb('#5a2015'), WALL_LO = rgb('#1c0907');
  const HUB_TOP = tint(rgb('#752518')), HUB_SIDE = tint(shadeRGB('#752518', SHADE)), HUB_BAND = tint(shadeRGB(COL.brass, 0.8));
  const HUB_FOOT = tint(rgb('#1c120b'));
  // v0.59 art batch 3 (art/wheel/bowl_side.webp, B9): the bowl's side is the picture (wooden staves between brass bands, seamless
  // left to right) wrapped SIDE_REP times round, as flat strips standing on the bowl's edge; the front half shows (the board
  // lies over the rest), lit from the front left. Till it loads, the drawn side.
  const SIDE_REP = 7, SIDE_SEG = 16, SIDE_N = SIDE_REP * SIDE_SEG;
  const SIDE = new Image();
  // v0.87.42 (T-1211-21) a picture's address with its hash, as the style sheets have it (src/artv.js)
  function au(p) { return window.I3ART ? I3ART.url(p) : p; }
  let sideOK = false;
  SIDE.onload = function () { sideOK = true; if (on) { rebuild(); ask(); } };
  const askLater = window.I3LATER ? I3LATER.run : function (f) { f(); };   // v0.88.0 the table's pictures wait for the title to be left (src/later.js); the drawn look stands in till they come
  askLater(function () { SIDE.src = au('art/wheel/bowl_side.webp'); });
  const SIDE_C = [];
  for (let k = 0; k < SIDE_N; k++) {
    const t = (k + 0.5) * 2 * Math.PI / SIDE_N, l = Math.max(0, 0.8 * Math.sin(t) - 0.45 * Math.cos(t));
    const v = 0.62 + 0.38 * Math.min(1, l);
    SIDE_C.push([v, v, v, 1]);
  }
  function drawSide() {
    const R0 = st.bowlR;
    for (let k = 0; k < SIDE_N; k++) {
      const t0 = k * 2 * Math.PI / SIDE_N, t1 = (k + 1) * 2 * Math.PI / SIDE_N;
      if (Math.sin((t0 + t1) / 2) < -0.08) continue;   // the back half: under the board
      // from t1 to t0, so the picture runs left to right across the front; a strip standing from the top's edge down SLAB
      // (v0.85.0 as a frame in the board, seen in perspective)
      const px = R0 * Math.cos(t1), py = R0 * Math.sin(t1);
      FOx = px; FOy = py; FOz = 0; FUx = R0 * Math.cos(t0) - px; FUy = R0 * Math.sin(t0) - py; FUz = 0; FVx = 0; FVy = 0; FVz = -SLAB;
      const j = SIDE_SEG - 1 - k % SIDE_SEG;
      quad(TB.wrap.g, SIDE_C[k], 0, 0, 1, 1, j / SIDE_SEG, (j + 1) / SIDE_SEG);
    }
  }
  function drawBack() {
    use(rb);
    if (!TB) return;
    const n = layersFor(SLAB), e = (st.bowlR + inkU()) / st.bowlR;
    put(2.5, 3, -SLAB, 0); blot(TB.shadow, 0, 0, TB.shadowR, WHITE);
    if (w3) { flush(); return; }   // v0.60 the wheel model draws the side, the inner wall and the hub
    for (let i = 0; i < n; i++) { put(0, 0, -SLAB + SLAB * i / (n - 1), 0); blit(TB.ink, INK_C, e); }
    if (TB.wrap) drawSide();
    else for (let i = 0; i < n; i++) {
      const z = -SLAB + SLAB * i / (n - 1);
      put(0, 0, z, 0);
      blit(z < -SLAB + 1.6 ? TB.foot : z > -1.9 && z < -1.1 ? TB.brass : TB.side);
    }
    // v0.49 the bowl's inner wall from the sunken ring up to the lip: it shows over the far pockets (the lip hides the rest)
    const nw = layersFor(SINK);
    for (let i = 0; i < nw; i++) {
      const u = i / (nw - 1);
      put(0, 0, -SINK * (1 - u), 0);
      blot(TB.wall, 0, 0, LIP, tint(mixRGB(WALL_LO, WALL_HI, u)));
    }
    // the hub's side from the ring up to its raised top (the HTML centre lies on the last layer): an ink pass, then the layers
    const hc = SINK + HUB, nh = layersFor(hc), rr0 = st.rRim;
    for (let i = 0; i < nh; i++) { put(0, 0, -SINK + hc * i / (nh - 1), 0); blot(TB.hub, 0, 0, rr0 + inkU(), INK_C); }
    for (let i = 0; i < nh; i++) {
      const z = -SINK + hc * i / (nh - 1);
      put(0, 0, z, 0);
      blot(TB.hub, 0, 0, rr0, i === nh - 1 ? HUB_TOP : z > HUB - 1 && z < HUB - 0.45 ? HUB_BAND : z < -SINK + 0.5 ? HUB_FOOT : HUB_SIDE);
    }
    flush();
  }

  // ---------- the front: dice on the cells and the ball
  const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  const SIDES = { 1: [2, 3, 5, 4], 2: [1, 4, 6, 3], 3: [1, 2, 6, 5], 4: [1, 5, 6, 2], 5: [1, 3, 6, 4], 6: [2, 4, 5, 3] };
  function pipsOf(f) { return PIPS[f].map(function (i) { return { u: 0.5 + (i % 3 - 1) * 0.27, v: 0.5 - (Math.floor(i / 3) - 1) * 0.27 }; }); }
  // v0.57 art batch 1 (art/ui/dice_1..6.webp, the same faces as the tray's dice): a die's top is its face picture and its
  // sides take the picture's ivory. Until the six pictures load (or if one fails) the drawn pips stand in; when they
  // arrive the dice are made again.
  // v0.78.0 style E (docs/art-e-handoff.md 2): a die is drawn by its kind: its top is art/e/dice/<kind>_<face>, its sides the
  // kind's body colour, taken from the middle of its blank face (<kind>_blank), with the side pips in the kind's own pip
  // colours (the one's from the middle of <kind>_1, the others' the strongest spot of <kind>_6). The plain kind (base) loads
  // with the board, the others the first time one is on the wheel (a die is drawn as base till its pictures come). The v0.76
  // tint, the fixed die's grey and the D3 side grain (art/d3/ui/dice_side) are gone: style E is flat two-tone
  const KART = {};
  function hexOf(p) { return '#' + [p[0], p[1], p[2]].map(function (n) { return (256 + n).toString(16).slice(1); }).join(''); }
  function sampleKind(a) {
    try {
      const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true });
      c.width = c.height = 32;
      x.drawImage(a.blank, 0, 0, 32, 32);
      const b = x.getImageData(16, 16, 1, 1).data;
      if (b[3] > 200) a.side = hexOf(b);
      x.clearRect(0, 0, 32, 32); x.drawImage(a.f[1], 0, 0, 32, 32);
      const o = x.getImageData(16, 16, 1, 1).data;
      if (o[3] > 200) a.one = hexOf(o);
      x.clearRect(0, 0, 32, 32); x.drawImage(a.f[6], 0, 0, 32, 32);
      const d = x.getImageData(6, 6, 20, 20).data;   // inside the outline: the spot most unlike the body is a pip
      let best = -1, bp = null;
      for (let i = 0; i < d.length; i += 4) {
        if (d[i + 3] < 200) continue;
        const dist = Math.abs(d[i] - b[0]) + Math.abs(d[i + 1] - b[1]) + Math.abs(d[i + 2] - b[2]);
        if (dist > best) { best = dist; bp = d.slice(i, i + 3); }
      }
      if (bp) a.pip = hexOf(bp);
      // v0.86.2 the walls (a kind not in KSPEC): the blank's lower bevel, (128, 232) of the 256 picture (A-1210-16 3-3)
      c.width = c.height = 64; x.drawImage(a.blank, 0, 0, 64, 64);
      const w = x.getImageData(32, 58, 1, 1).data;
      if (w[3] > 200) a.wall = hexOf(w);
    } catch (e) { /* keep the drawn colours */ }
  }
  // v0.87.31 (T-1211-11) the odd (day) and even (night) dice (docs/art-dice-1211.md 3 and 6). v0.87.33 (T-1211-14 step 2)
  // their own faces and blank are the art lead's files (e1397f4). v0.87.38 (T-1211-14 follow-up 1, art A-1211-08 a05c322,
  // docs/art-dice-1211.md 7) so are the faces a face card may add (odd 2 4 6, even 1 3 5): every kind has its file for every
  // face, so the twin die's recoloured pictures (and their CSS variables --dk-odd-n ...) went
  function kindArt(k) {
    let a = KART[k];
    if (a) return a;
    a = KART[k] = { f: [], blank: null, ok: false, side: COL.ivory, one: COL.crimson, pip: COL.pip };
    let left = k === 'jack' ? 8 : 7;
    const done = function () {
      if (--left !== 0) return;
      sampleKind(a); a.ok = true; if (on) ask();
    };
    const fail = function () { left = -99; };
    // v0.87.35 (T-1211-14 follow-up) a picture that fails to load is asked for again (0.4, 1.6, 3.6 s later, past the
    // cache), not given up at once: one dropped request kept a kind drawn as the plain die for good (seen once on the jackpot
    // die; made again by failing jack_3 once)
    const load = function (im, src, bad) {
      let tries = 0;
      const u = au(src);
      im.onload = done;
      im.onerror = function () {
        if (++tries > 3) { bad(); return; }
        setTimeout(function () { im.src = u + (u.indexOf('?') < 0 ? '?' : '&') + 'r=' + tries; }, 400 * tries * tries);
      };
      im.src = u;
    };
    // v0.87.32 the jackpot die's gem wall: the wheel's gem stone (docs/art-dice-1211.md 1); without it those walls stay bare
    // v0.88.0 the pictures are asked for after the title (the images exist at once, only their src waits)
    const ims = [];
    if (k === 'jack') ims.push([a.gem = new Image(), 'art/e/wheel/gem_stone.webp', function () { a.gem = null; done(); }]);
    for (let f = 0; f <= 6; f++) {
      const im = new Image();
      if (f) a.f[f] = im; else a.blank = im;
      ims.push([im, 'art/e/dice/' + k + '_' + (f ? f : 'blank') + '.webp', fail]);
    }
    askLater(function () { ims.forEach(function (p) { load(p[0], p[1], p[2]); }); });
    return a;
  }
  // v0.88.0 the kinds' pictures are asked for after the title (kindArt itself makes the record at once, the loads wait inside)
  kindArt('base');
  kindArt('odd'); kindArt('even');   // v0.87.31 now, not on the wheel first: the tray and the bag show their faces from the start
  // v0.87.35 every other kind now too, not when one first lands on the wheel: no plain die stands in while they come
  ['low', 'high', 'fixed', 'coin', 'jack'].forEach(function (k) { kindArt(k); });
  // v0.86.2 (art lead A-1210-16 3, admin's die-on-wheel.png: a tall grey box, a small top with a grey rim, smeared side pips,
  // floating) a die is a rounded square prism D wide and 0.8 D high. Its wall layers are all one picture, not inset (the
  // face picture's bevel already rounds the top): the front and back walls the kind's WALL colour, the left and right ones
  // SIDE (a fifth of the way to the ink), turning at the corners' middle. The side pips are one upright picture on each wall
  // the camera sees (no more strips on the layers' edges), drawn here by the kind's shape and size (no files); the top is
  // the face picture over the whole top, finer than the walls (the close-up grew it blurred).
  // KSPEC: per kind the pips' colour (the middle of <kind>_1), shape and radii (share of D; r1 the one's), the face
  // picture's pad (px of 256) and the fixed die's rivets (spec_table.json)
  // v0.87.32 (T-1211-14, admin 12-11 "A + 눈으로", docs/art-dice-1211.md 1 and 6-2) the walls are the kind's body (the
  // middle of its blank face) under the proto's dark veil: the front and back walls 38 %, the left and right 55 %, their
  // pips with them, so the top (the face it rolled) wins. The spec's wall colours (the lower bevel) went
  const KSPEC = {
    base: { pip: '#241414', shape: 'round', r: 0.095, r1: 0.105, pad: 6 },
    fixed: { pip: '#e38d2d', shape: 'round', r: 0.085, r1: 0.095, pad: 5, rivets: true },
    jack: { pip: '#af272f', shape: 'diamond', r: 0.095, r1: 0.105, pad: 4 },
    high: { pip: '#173d20', shape: 'square', r: 0.075, r1: 0.08, pad: 5 },
    low: { pip: '#ebccab', shape: 'round', r: 0.095, r1: 0.105, pad: 7 },
    // v0.87.31 odd / even: the twin die's spec, the pips' colours of their pictures
    odd: { pip: '#3b1a12', shape: 'round', r: 0.09, r1: 0.1, pad: 2 },
    even: { pip: '#f2dc8a', shape: 'round', r: 0.09, r1: 0.1, pad: 2 },
    coin: { pip: '#b5b6b8', shape: 'ring', r: 0.09, r1: 0.1, pad: 3 }
  };
  const VEIL = [18, 6, 14], WALL_SH = [0.38, 0.55];   // the proto's veil colour; the front / back and the side walls' share
  // the faces on the walls 0 front, 1 right, 2 back, 3 left (WALLS) round a top f: the ones the die can roll besides f, the
  // front and back its second face, the sides its third (docs/art-dice-1211.md 1). The plain die keeps a real die's sides,
  // the jackpot die a gem front and back and a real die's sides, fixed n n n, coin 1 and 6; small, big, odd and even (and
  // a kind of three faces to come) the two of their three the top is not (one changed by a face card: the first two)
  // v0.87.45 (T-1211-22, admin 12-11 "칸을 휠에 맞추기로 하자", docs/art-dice-1211.md 8) every die shows the three faces of its
  // tray picture (top, front, right) whichever two walls the camera sees: the back wall as the front, the left as the right.
  // The plain and the jackpot die showed a real die's back and left faces (7 - front, 7 - right), so a die turned by the
  // wheel or on its right half showed a face its card has not
  const KIND3 = {};
  function wallFaces(k, f) {
    if (k === 'fixed') return [f, f, f, f];
    if (k === 'coin') { const a = f === 1 ? 6 : 1, b = f === 1 ? 1 : 6; return [a, b, a, b]; }
    if (k === 'jack') return ['gem', SIDES[f][1], 'gem', SIDES[f][1]];
    if (KIND3[k] === undefined) {
      const d = window.I3DATA && I3DATA.DIE && I3DATA.DIE[k], set = d && d.faces ? d.faces.filter(function (v, i, A) { return A.indexOf(v) === i; }).sort() : [];
      KIND3[k] = set.length === 3 ? set : null;
    }
    const set = KIND3[k];
    if (!set) return [SIDES[f][0], SIDES[f][1], SIDES[f][0], SIDES[f][1]];
    const rest = set.filter(function (v) { return v !== f; });
    return [rest[0], rest[1], rest[0], rest[1]];
  }
  const DIE_H = 0.8, DIE_RR = 0.154, DIE_INK = 0.05;   // the height, the corners' radius and the outline, shares of D
  // the four walls: k 0 front (+y), 1 right (+x), 2 back, 3 left; n: out of the wall, u: the picture's across (as SIDES)
  const WALLS = [[[0, 1], [1, 0]], [[1, 0], [0, -1]], [[0, -1], [-1, 0]], [[-1, 0], [0, 1]]];
  // a kind's look; key '_drawn': the ivory die drawn till base's pictures come
  function dieLook(key) {
    const a = key === '_drawn' ? null : KART[key], ks = KSPEC[key] || {}, body = rgb(a ? a.side : COL.ivory);
    return { art: a, wall: css(mixRGB(body, VEIL, WALL_SH[0])), side: css(mixRGB(body, VEIL, WALL_SH[1])), shape: ks.shape || 'round', r: ks.r || 0.095,
      r1: ks.r1 || 0.105, rivets: !!ks.rivets, pip: ks.pip || (a ? a.one : COL.pip), one: ks.pip || (a ? a.one : COL.crimson),
      padK: ks.pad === undefined ? 1.045 : 256 / (256 - 2 * ks.pad) };
  }
  // a wall layer (every layer under the top): WALL, its left and right wedges (outside the diagonals) SIDE.
  // v0.87.40 (T-1211-18, admin 12-11: the placed dice's sides drawn with no outline look odd) an ink stripe on the outer part
  // of each diagonal, where a wall meets a side: stacked, the layers draw the die's four upright edges as ink lines (the
  // silhouette has its ink layers, the top its picture's line). DIE_EDGE wide across the diagonal, so seen at a slant it is
  // about as thick as the top picture's line (about 0.048 D)
  const DIE_EDGE = 0.068;
  function dieWall(L, size) {
    const h = size / 2;
    return mkTex(h, function (x) {
      roundRect(x, -h, -h, 2 * h, 2 * h, size * DIE_RR); x.fillStyle = L.wall; x.fill();
      x.save(); x.clip();
      x.beginPath(); x.moveTo(0, 0); x.lineTo(h + 1, -h - 1); x.lineTo(h + 1, h + 1); x.closePath();
      x.moveTo(0, 0); x.lineTo(-h - 1, -h - 1); x.lineTo(-h - 1, h + 1); x.closePath();
      x.fillStyle = L.side; x.fill();
      x.beginPath();
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (c) { x.moveTo(c[0] * 0.55 * h, c[1] * 0.55 * h); x.lineTo(c[0] * (h + 1), c[1] * (h + 1)); });
      x.lineWidth = size * DIE_EDGE; x.lineCap = 'butt'; x.strokeStyle = INK; x.stroke();
      x.restore();
    }, 1);
  }
  // the top: the face picture stretched so its opaque square (inset by pad) meets the walls; no square under it
  function dieTop(L, f, size) {
    const h = size / 2;
    return mkTex(h, function (x, u) {
      if (L.art) { const g = h * L.padK; x.imageSmoothingQuality = 'high'; x.drawImage(L.art.f[f], -g, -g, 2 * g, 2 * g); return; }
      roundRect(x, -h, -h, 2 * h, 2 * h, size * DIE_RR); x.fillStyle = COL.ivory; x.fill();
      pipsOf(f).forEach(function (p) {
        x.beginPath(); x.arc((p.u - 0.5) * size, -(p.v - 0.5) * size, Math.max(0.6 * u, (f === 1 ? 0.13 : 0.09) * size), 0, Math.PI * 2);
        x.fillStyle = f === 1 ? COL.crimson : COL.pip; x.fill();
      });
      roundRect(x, -h, -h, 2 * h, 2 * h, size * DIE_RR);
      x.strokeStyle = INK; x.lineWidth = Math.max(u, size * DIE_INK); x.stroke();
    }, 1);
  }
  function pipAt(x, shape, cx, cy, r, fill, lw) {
    x.beginPath();
    if (shape === 'diamond') { x.moveTo(cx, cy - r * 1.2); x.lineTo(cx + r, cy); x.lineTo(cx, cy + r * 1.2); x.lineTo(cx - r, cy); x.closePath(); }
    else if (shape === 'square') x.rect(cx - r, cy - r, 2 * r, 2 * r);
    else x.arc(cx, cy, r, 0, Math.PI * 2);
    x.fillStyle = fill; x.fill();
    x.lineWidth = lw; x.strokeStyle = INK; x.lineJoin = 'miter'; x.stroke();
  }
  // a wall's pips for face value sf, D wide and H high (the picture's top is the wall's top): the face's rows spread over the
  // wall's height, each pip ink-ringed (0.02 D); the coin's hollow (the wall inside a thicker ring); the fixed die's four
  // rivets. v0.87.32 w: 0 a front or back wall, 1 a side (the colours under its veil); sf 'gem': the gem stone in the middle
  function diePips(L, sf, size, H, w) {
    const sh = WALL_SH[w], dk = function (c) { return css(mixRGB(rgb(c), VEIL, sh)); }, wall = w ? L.side : L.wall;
    return mkRect(size / 2, H / 2, function (x) {
      if (sf === 'gem') {
        const g = Math.min(0.6 * size, 0.8 * H);
        x.drawImage(L.art.gem, -g / 2, -g / 2, g, g);
        x.globalCompositeOperation = 'source-atop';
        x.fillStyle = 'rgba(' + VEIL.join(',') + ',' + sh + ')'; x.fillRect(-size, -H, 2 * size, 2 * H);
        return;
      }
      const ring = L.shape === 'ring', pr = (sf === 1 ? L.r1 : L.r) * size;
      pipsOf(sf).forEach(function (p) {
        pipAt(x, L.shape, (p.u - 0.5) * size, -(p.v - 0.5) * H, pr, ring ? wall : dk(sf === 1 ? L.one : L.pip), size * (ring ? 0.03 : 0.02));
      });
      if (L.rivets) [-0.33, 0.33].forEach(function (ru) {
        [0.14, 0.86].forEach(function (rv) { pipAt(x, 'round', ru * size, -(rv - 0.5) * H, 0.035 * size, dk(L.pip), size * 0.01); });
      });
    }, 0.3);
  }
  function buildFront() {
    texS = TEX_DICE();
    TF = {};
    TF.disc = up(rf, mkTex(8, function (x) { disk(x, 8); x.fillStyle = '#fff'; x.fill(); }, 0.5));
    TF.soft = up(rf, mkTex(8, function (x) {
      const g = x.createRadialGradient(0, 0, 3, 0, 0, 8);
      g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(1, 'rgba(255,255,255,0)');
      x.fillStyle = g; disk(x, 8); x.fill();
    }, 0.5));
    TF.solid = up(rf, mkTex(1, function (x) { x.fillStyle = '#fff'; x.fillRect(-9, -9, 18, 18); }, 0.5));   // v0.87.28 masks
    // the die: a little wider than the flat die it stands in for (style.css .glyph .die: .78em of .68 of a cell), as it is
    // seen at a slant; up to 32 layers (one per device pixel of its height, a little more for the close-up)
    dieSize = st.rCell * 0.56;
    TF.dice = { size: dieSize, H: dieSize * DIE_H, sets: {} };   // v0.78.0 a set per kind, made when first drawn (diceSet)
  }
  // v0.78.0 a kind's dice on the front renderer: its pictures once loaded, else base's, else the drawn ivory die. Made on
  // first use (the batch binds its textures as it draws, so a set can be made between two dice).
  // v0.86.2 a set: one wall layer and its ink mask, the six tops and the six walls' pips (v0.87.32 for a front or back wall
  // and for a side, pips[w][f]; the jackpot die's gem for each, pips[w].gem)
  function diceSet(k) {
    const D = TF.dice, a = kindArt(k || 'base');
    const key = a.ok ? (k || 'base') : KART.base.ok ? 'base' : '_drawn';
    if (D.sets[key]) return D.sets[key];
    const L = dieLook(key), keep = texS;
    texS = TEX_DICE();
    const wall = dieWall(L, D.size);
    const set = { ink: up(rf, mask(wall)), wall: up(rf, wall), top: [], pips: [[], []] };
    texS = Math.min(s * 3, 24);   // the top and the wall pips twice as fine: the close-up grows them 2.2 to 2.6 times
    for (let f = 1; f <= 6; f++) {
      set.top[f] = up(rf, dieTop(L, f, D.size));
      for (let w = 0; w < 2; w++) set.pips[w][f] = up(rf, diePips(L, f, D.size, D.H, w));
    }
    if (a.ok && a.gem && a.gem.naturalWidth) for (let w = 0; w < 2; w++) set.pips[w].gem = up(rf, diePips(L, 'gem', D.size, D.H, w));
    texS = keep;
    return (D.sets[key] = set);
  }
  // v0.86.2 in this order: the ink (the outline 0.05 D outside, 1.8 times for a selected or hit die), the wall layers bottom
  // up, the pips on the walls the camera sees (its point: the close-up's centre, DIST away along the tilt; mostly the front
  // and one side), the top
  function drawDie(f, x, y, z0, yaw, alpha, line, k) {
    const size = TF.dice.size, H = TF.dice.H, set = diceSet(k), zm = G.still ? Z1 : st.zoom;
    const n = Math.max(6, Math.min(48, Math.ceil(H * s * zm.k * COS * 1.6) + 1));
    const e = (size / 2 + size * DIE_INK * (line === INK_C ? 1 : 1.8)) / (size / 2), lc = alpha < 1 ? fade(line, alpha) : line;
    const wc = alpha < 1 ? fade(WHITE, alpha) : WHITE;
    for (let i = 0; i < n; i++) { put(x, y, z0 + H * (i + 0.5) / n, yaw); blit(set.ink, lc, e); }
    for (let i = 0; i < n - 1; i++) { put(x, y, z0 + H * (i + 0.5) / n, yaw); blit(set.wall, wc); }
    const c = Math.cos(yaw), si = Math.sin(yaw), cx = zm.x, cy = zm.y + DIST * COS / zm.k, cz = PLANE + DIST * SIN / zm.k, h = size / 2;
    const faces = wallFaces(k || 'base', f);   // v0.87.32 the faces it can roll, by kind (SIDES only for the plain die)
    for (let w = 0; w < 4; w++) {
      const N = WALLS[w][0], U = WALLS[w][1], nx = c * N[0] - si * N[1], ny = si * N[0] + c * N[1];
      // v0.87.28 (T-1211-09) how squarely the wall faces the camera (the cosine): a wall seen almost edge on drew its pips as
      // white dots and short lines along the die's edge; they fade out from 0.2 and go under 0.08
      const vx = cx - x - nx * h, vy = cy - y - ny * h, fc = (vx * nx + vy * ny) / Math.hypot(vx, vy, cz - z0 - H / 2);
      if (fc <= 0.08) continue;
      const t = set.pips[w % 2][faces[w]];
      if (!t) continue;   // the gem before its picture (or a base set standing in for the jackpot die's)
      FOx = x + nx * h * 1.002; FOy = y + ny * h * 1.002; FOz = z0 + H / 2;
      FUx = c * U[0] - si * U[1]; FUy = si * U[0] + c * U[1]; FUz = 0; FVx = 0; FVy = 0; FVz = 1;
      quad(t.g, fc < 0.2 ? fade(wc, (fc - 0.08) / 0.12) : wc, -t.RX, t.RY, t.RX, -t.RY);
    }
    put(x, y, z0 + H * (n - 0.5) / n, yaw); blit(set.top[f], wc);
  }
  const BALL_LO = shadeRGB(COL.ivory, SHADE), BALL_HI = [255, 255, 255];
  // sq: v0.72.0 the landing's squash (0 round, + flatter and wider, - taller and thinner; the same volume)
  function drawBall(x, y, zc, br, sq) {
    const sy = 1 - Math.max(-0.25, Math.min(0.35, sq || 0)), sx = 1 / Math.sqrt(sy), bh = br * sy;
    const n = Math.max(5, Math.ceil(2 * bh * s * st.zoom.k * COS) + 1);
    const rr = function (z) { const v = (z - zc) / sy; return sx * Math.sqrt(Math.max(0, br * br - v * v)); };
    for (let i = 0; i < n; i++) { const z = zc - bh + 2 * bh * i / (n - 1); put(x, y, z, 0); blot(TF.disc, 0, 0, rr(z) + inkU() * 0.8, INK_C); }
    for (let i = 0; i < n; i++) {
      const z = zc - bh + 2 * bh * i / (n - 1);
      put(x, y, z, 0);
      blot(TF.disc, 0, 0, rr(z), tint(mixRGB(BALL_LO, BALL_HI, i / (n - 1))));
    }
    // v0.87.12 (T-1210-16, admin "공 위에 점? 원이 보이는데 자연스럽지 못한") the sheen: a soft light on the side that faces the
    // camera, up and to the left, well inside the outline. It was a flat white disc laid on the very top and set back: from the
    // slanted camera it stuck out over the outline as a small cap
    putFace(x, y, zc);
    blot(TF.soft, -br * 0.3 * sx, br * 0.32 * sy, br * 0.42, HI_SOFT);
  }
  // a plane through (x, y, z) square to the camera's line of sight (u: right, v: up on the screen)
  function putFace(x, y, z) { FOx = x; FOy = y; FOz = z; FUx = 1; FUy = 0; FUz = 0; FVx = 0; FVy = -SIN; FVz = COS; }
  // v0.87.12 (T-1210-16) the running ball's streak, in depth: where the ball was over the last STREAK_MS, at its own height (on
  // the track, dropping, hopping, in a pocket), soft additive light thinning and fading backwards. Nothing within about a
  // ball's width of it, so a slow or resting ball has none (no glow dot on it). ui.js setTail turns it on (1, or 2 gold when
  // a big win is coming) and off; the flat SVG tail is hidden on the board in depth (style.css)
  function ballAt(ang, r, lift, sq) {
    const br = st.rBall, sp = r <= LIP - 1.2 ? ballSpot(ang * Math.PI / 180, r, br) : { a: ang * Math.PI / 180, r: r };
    const zb = r >= LIP ? (w3 ? W3().trackZ(r) : 0) : r <= LIP - 1.2 ? -SINK : -SINK * (LIP - r) / 1.2;
    const bh = br * (1 - Math.max(-0.25, Math.min(0.35, sq || 0)));
    return { x: sp.r * Math.sin(sp.a), y: -sp.r * Math.cos(sp.a), zb: zb, z: zb + bh + Math.max(0, lift || 0) * HOP * br, bh: bh };
  }
  function streakItems(items, now, cur) {
    const S = st.streak, H = S.h, br = st.rBall;
    while (H.length && now - H[0].t > STREAK_MS) H.shift();
    if (!S.on || H.length < 2) return;
    const col = STREAK_C[S.on > 1 ? 1 : 0], pts = H.map(function (h) { const p = ballAt(h.ang, h.r, h.lift, h.sq); p.age = (now - h.t) / STREAK_MS; return p; });
    pts.push({ x: cur.x, y: cur.y, z: cur.z, age: 0 });
    let left = 48;
    for (let i = pts.length - 1; i > 0 && left > 0; i--) {
      const a = pts[i], b = pts[i - 1], d = Math.hypot(b.x - a.x, b.y - a.y, b.z - a.z), k = Math.max(1, Math.ceil(d / (br * 0.35)));
      for (let j = 0; j < k && left > 0; j++, left--) {
        const u = j / k, x = a.x + (b.x - a.x) * u, y = a.y + (b.y - a.y) * u, z = a.z + (b.z - a.z) * u, age = a.age + (b.age - a.age) * u;
        const off = Math.hypot(x - cur.x, y - cur.y, z - cur.z), near = Math.max(0, Math.min(1, (off - br * 0.9) / (br * 0.9)));
        const al = 0.24 * (1 - age) * near;
        if (al < 0.02) continue;
        const r = br * (0.8 - 0.4 * age);
        items.push({ y: Math.min(y, cur.y) - 0.002, f: function () {   // always under the ball: no light over it
          flush(); const gl = G.gl; gl.blendFunc(gl.ONE, gl.ONE);
          putFace(x, y, z); blot(TF.soft, 0, 0, r, tint(col, al));
          flush(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
        } });
      }
    }
  }
  // v0.85.0 B the turret on the hub (wheel3d.js postProfile): its radius dz over the hub's top, the cross's arms left out
  function postR(dz) {
    if (dz < 0.5) return 4.3;
    if (dz < 1.0) return 2.5 + 1.8 * (1.0 - dz) / 0.5;
    if (dz < 4.7) return 2.5 - 0.9 * (dz - 1.0) / 3.7;
    if (dz < 6.1) return 2.6;
    if (dz < 7.15) return 1.6 - 0.6 * (dz - 6.1) / 1.05;
    const v = dz - 8.4;
    return Math.sqrt(Math.max(0, 1.6 * 1.6 - v * v));
  }
  const POST_TOP = 10;
  function eraseHub() {
    flush();
    const gl = G.gl, hc = SINK + HUB, nh = layersFor(hc);
    gl.blendFunc(gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
    for (let i = 0; i < nh; i++) { const z = -SINK + hc * i / (nh - 1); put(0, 0, z, 0); blot(TF.disc, 0, 0, hubRAt(z) + inkU(), WHITE); }
    // v0.85.0 B the turret hides the far dice and the ball behind it too (with the wheel model only)
    if (w3) {
      const np = layersFor(POST_TOP);
      for (let i = 0; i < np; i++) {
        const dz = POST_TOP * i / (np - 1), r = postR(dz);
        if (r > 0.05) { put(0, 0, HUB + dz, 0); blot(TF.disc, 0, 0, r + inkU(), WHITE); }
      }
    }
    flush();
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
  }
  // v0.86.3 (admin "공이 칸의 반대편에 위치할 때 뭔가 잘리듯이 보여서 어색") the ball lies at its cell's inner edge (ui.js
  // pocketR, by the hub's rim, clear of the flat die). In 3D a far pocket's spot is behind the raised hub (5.8 units over the
  // floor), which hid all but a white sliver of the ball, and a near pocket's is behind its die. Where it is drawn on the
  // floor (the simulation, src/ballsim.js, and the logic's ball are not touched):
  // - with a die in its pocket: beside the die, as far out as the die's middle, on the side the ball is (from the middle,
  //   the side toward the player). It drifts there over the last 2 units as it rolls in toward the die's outer wall;
  // - then, in the far half, as far out as it must be for its foot (and ink) to clear the hub's top rim as seen now (the
  //   close-up too). Near and side pockets without a die keep their place
  // v0.87.5 (v0.86.3 jumped: the ball sprang 9~12 units in a frame, even lying almost still, when it crossed its die's
  // middle (the side flipped), came into a die's pocket (out to the die's middle at once) or rode past the hub's side (the
  // hub test stopped at once)). Now every shift grows and shrinks smoothly with where the ball is, so it slides and never
  // jumps:
  // - in a die's pocket the shift is greatest at the pocket's middle and nothing at its walls (g): out toward the die's
  //   middle, and beside the die on the screen by the die and the ball, the way pushWay gives. Passing over the die it
  //   may cross the die for a moment; at rest (the pocket's middle, every home place) it lies whole beside it;
  // - the hub test is the ball's round (and ink) against the hub's whole outline on the screen (top and foot rims), not
  //   its top rim over the ball's width, so beside the hub it hardly moves (at the side 0.5 units at most)
  function wrapA(x) { return Math.atan2(Math.sin(x), Math.cos(x)); }
  // the way the ball is pushed off its die on the screen (deg: 0 right, 90 toward the player, 180 left) by the die's place
  // (deg from the top, clockwise): right of the die; from 285 to 330 it turns (through toward the player) to the left,
  // where right would take the ball in behind the hub; past the top it turns back (through toward the player, half hidden
  // by the hub for that moment) between a tenth and nine tenths of a pocket, away from every home place, so a ball lying
  // still in its pocket never swings round its die
  function pushWay(deg) {
    const s = 360 / st.n, T = [[0, 180], [0.1 * s, 180], [0.9 * s, 0], [285, 0], [330, 180], [360, 180]];
    deg = ((deg % 360) + 360) % 360;
    for (let i = 1; i < T.length; i++) {
      if (deg <= T[i][0]) return T[i - 1][1] + (T[i][1] - T[i - 1][1]) * (deg - T[i - 1][0]) / (T[i][0] - T[i - 1][0]);
    }
    return 180;
  }
  function ballSpot(a, r, br) {
    const step = 2 * Math.PI / st.n, rot = st.rot * Math.PI / 180;
    let da = null, dA = 0;
    st.dice.forEach(function (d) {
      const c = d.sq * step + rot, w = wrapA(a - c);
      if (Math.abs(w) < step / 2 && (da === null || Math.abs(w) < Math.abs(da))) { da = w; dA = c; }
    });
    if (da === null) return { a: a, r: clearOfHub(a, r, br) };
    const h = dieSize / 2, rDie = st.rTrack - 0.18 * dieSize, need = h + br + 0.3;
    const f = Math.max(0, Math.min(1, (rDie + h + br + 2.5 - r) / 2));   // 0 out by the lip .. 1 at the die's outer wall
    const g = (1 - Math.abs(da) / (step / 2)) * f;                         // 1 at the pocket's middle .. 0 at its walls
    const ph = pushWay(dA * 180 / Math.PI) * Math.PI / 180, ux = Math.cos(ph), uy = Math.sin(ph);
    const r1 = r + (Math.max(r, rDie) - r) * g;
    const x = r1 * Math.sin(a) + need * g * ux, y = -r1 * Math.cos(a) + need * g * uy;
    const r2 = Math.max(st.rRim + br + 0.3, Math.min(LIP - 1.2 - br, Math.hypot(x, y))), lim = step / 2 - (br + 0.4) / r2;
    let a1 = Math.atan2(x, -y);
    const d1 = wrapA(a1 - dA);
    if (Math.abs(d1) > lim) a1 = dA + (d1 < 0 ? -lim : lim);
    return { a: a1, r: clearOfHub(a1, r2, br) };
  }
  function hubScr(x, y, z) {   // proj's camera (the close-up too) without the canvas: [x, y, w]
    const zm = st.zoom, k = zm.k, qx = k * (x - zm.x), qy = k * (y - zm.y), qz = k * (z - PLANE), w = (DIST - qy * COS - qz * SIN) / DIST;
    return [qx / w, (qy * SIN - qz * COS) / w, w];
  }
  function cross2(o, p, q) { return (p[0] - o[0]) * (q[1] - o[1]) - (p[1] - o[1]) * (q[0] - o[0]); }
  let hubCut = null;   // the hub's outline as eraseHub cuts it (top and foot rims, convex hull) and what it was made for
  function hubOutline() {
    const zm = st.zoom, rh = st.rRim + inkU(), key = [zm.k, zm.x, zm.y, rh].join();
    if (hubCut && hubCut.key === key) return hubCut.pts;
    const ps = [], lo = [], up = [];
    // (v0.87.23 ?bowl=2: the cone's rings from its foot up to its seat, each its own radius)
    const lv = BOWL2 && w3 && W3().slope ? [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(function (i) { return -SINK + (SINK + HUB) * i / 10; }) : [HUB, -SINK];
    lv.forEach(function (z) {
      const rz = BOWL2 && w3 && W3().slope ? hubRAt(z) + inkU() : rh;
      for (let i = 0; i < 120; i++) { const t = i / 120 * 2 * Math.PI; ps.push(hubScr(rz * Math.sin(t), -rz * Math.cos(t), z)); }
    });
    ps.sort(function (p, q) { return p[0] - q[0] || p[1] - q[1]; });
    ps.forEach(function (p) { while (lo.length > 1 && cross2(lo[lo.length - 2], lo[lo.length - 1], p) <= 0) lo.pop(); lo.push(p); });
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      while (up.length > 1 && cross2(up[up.length - 2], up[up.length - 1], p) <= 0) up.pop();
      up.push(p);
    }
    hubCut = { key: key, pts: lo.slice(0, -1).concat(up.slice(0, -1)) };
    return hubCut.pts;
  }
  function clearOfHub(a, r, br) {
    const sn = Math.sin(a), cs = Math.cos(a);
    if (cs <= 0) return r;   // the near half is drawn after eraseHub: nothing stands in front of it
    const hull = hubOutline(), k = st.zoom.k, zc = -SINK + br, end = LIP - 1.2 - br;
    for (let rr = r; rr < end; rr += 0.25) {
      const p = hubScr(rr * sn, -rr * cs, zc), R = k * (br + inkU() + 0.3) / p[2];
      let inside = true, dmin = Infinity;
      for (let i = 0; i < hull.length; i++) {
        const A = hull[i], B = hull[(i + 1) % hull.length], ex = B[0] - A[0], ey = B[1] - A[1];
        if (cross2(A, B, p) < 0) inside = false;
        const t = Math.max(0, Math.min(1, ((p[0] - A[0]) * ex + (p[1] - A[1]) * ey) / (ex * ex + ey * ey)));
        dmin = Math.min(dmin, Math.hypot(p[0] - A[0] - t * ex, p[1] - A[1] - t * ey));
      }
      if (!inside && dmin >= R) return rr;
    }
    return Math.max(r, end);
  }
  // v0.87.7 the cell-reading draft, 3판 (docs/cell-readability-plan.md 2-1 · 2-3; only with ui.js ?cellv=3,
  // tools/cell-review.html). The name plates lie on the pink rim from PL0 to PL1 (ui.js draws them, under this canvas);
  // the bowl's top there is rimZ (the apron, then the ball's track)
  const PL0 = LIP0 + 1.3, PL1 = LIP0 + 8.6;
  function rimZ(r) {
    if (RING && r <= RING) return 0.1;   // v0.87.16 cv5: the flat ring (wheel3d.js bowlProfile ringR) and its plates
    const a0 = (RING || LIP) + 1.15, a1 = st.bowlR - 10.5;
    if (r <= a0) return 0.1;
    if (r <= a1 || !w3) return 0.03 + 0.87 * Math.min(1, (r - a0) / (a1 - a0));
    return W3().trackZ(r);
  }
  // each die's range: one thin neon frame round the cells it covers, from the floor's inner edge by the hub out round their
  // name plates, in the plane of the pockets' mouths and on the rim. Light, not a shape: added onto the wheel, a wide faint
  // glow and a bright core, its corners soft. A frame a die (f.lane: placing order), each lane a little further in, so two
  // frames over the same cells read as two lines. f.a dims or brightens it (the die or cell pointed at, the die in hand).
  // Cut into short pieces sorted by depth with the dice (the hub hides the far ones' inner edge)
  function cv3Items(items) {
    const n = st.n, step = 2 * Math.PI / n, rot = st.rot * Math.PI / 180, ds = 0.3;
    const lit = function (f) {   // additive light for f's quads
      return function () { flush(); const gl = G.gl; gl.blendFunc(gl.ONE, gl.ONE); f(); flush(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); };
    };
    (st.cv3.frames || []).forEach(function (fr) {
      if (!fr.cells || !fr.cells.length) return;
      const ins = 0.8 * (fr.lane || 0), a = fr.a === undefined ? 1 : fr.a, g = 0.45 + ins;
      const rIn = st.rRim + 1.2 + ins, rOut = PL1 + 0.8 - ins, all = fr.cells.length >= n;
      const T0 = (fr.cells[0] - 0.5) * step + rot, T1 = (fr.cells[0] + fr.cells.length - 0.5) * step + rot;
      const glow = tint(fr.col, 0.16 * a), core = tint(mixRGB(fr.col, [255, 255, 255], 0.35), 0.62 * a);
      const pts = [];   // [x, y, z] every ds along the frame
      const arc = function (r, t0, t1) {
        const m = Math.max(2, Math.ceil(Math.abs(t1 - t0) * r / ds));
        for (let i = 0; i <= m; i++) { const t = t0 + (t1 - t0) * i / m; pts.push([r * Math.sin(t), -r * Math.cos(t), r < LIP ? 0.25 : rimZ(r) + 0.06]); }
      };
      const edge = function (t, side, r0, r1) {   // from r0 to r1, kept g off the cells' edge at t
        const m = Math.max(2, Math.ceil(Math.abs(r1 - r0) / ds));
        for (let i = 0; i <= m; i++) { const r = r0 + (r1 - r0) * i / m, u = t + side * g / r; pts.push([r * Math.sin(u), -r * Math.cos(u), r < LIP ? 0.25 : rimZ(r) + 0.06]); }
      };
      if (all) { arc(rIn, 0, 2 * Math.PI); arc(rOut, 0, 2 * Math.PI); }
      else {
        arc(rIn, T0 + g / rIn, T1 - g / rIn);
        edge(T1, -1, rIn, rOut);
        arc(rOut, T1 - g / rOut, T0 + g / rOut);
        edge(T0, 1, rOut, rIn);
      }
      for (let i = 0; i < pts.length; i += 10) {
        const run = pts.slice(i, i + 10);
        items.push({ y: run.reduce(function (s, p) { return s + p[1]; }, 0) / run.length, f: lit(function () {
          run.forEach(function (p) { put(p[0], p[1], p[2], 0); blot(TF.soft, 0, 0, 0.85, glow); blot(TF.soft, 0, 0, 0.2, core); });
        }) });
      }
    });
  }
  // v0.87.10 (T-1210-15) the range drafts (only with ui.js ?cellv=4; tools/cell-review.html): st.cv3.range = { mode, dice:
  // [{ sq, f, cells, ci, a, ghost, t0 }] } in placing order. Only the real die stands on its cell; its range is told by
  // - 'chip': a chip a covering die on each cell it covers (its own cell too, the die standing on the stack), lying flat on the
  //   pocket's floor at the dice's ring, stacked a little higher where dice overlap; a chip's colour and the die's pips on its
  //   face say whose it is (CHIP, the noir palette: ivory, crimson, ink with gold, brass, olive, oxblood);
  // - 'pip': a die's pips as soft points of light on the floors it covers, side by side where dice overlap (PIPC, warm: gold,
  //   rose, ivory ...); when it is put down they fly out from it to their cells (about 0.3 s, t0), and a faint pool of its
  //   colour lies under it. Kept 10 to 14 px across on the far cells at 1280 x 720.
  // a: 1 as it is, more for the die pointed at (its chips ringed with light, its pips brighter), less for the others; ghost:
  // the die in hand, faint where it would go
  const CHIP = [
    { body: '#efe2c4', rim: '#c9a24e', pip: '#8f1b2b', side: [196, 176, 142] },
    { body: '#8c1d2c', rim: '#d8b25a', pip: '#f3e6c8', side: [98, 18, 30] },
    { body: '#241b20', rim: '#cfa64f', pip: '#e9c56a', side: [30, 22, 27] },
    { body: '#c99a42', rim: '#6b4417', pip: '#2a1a12', side: [148, 106, 40] },
    { body: '#4f5b3b', rim: '#d1b06a', pip: '#f1e4c3', side: [56, 66, 40] },
    { body: '#5b2f22', rim: '#d9a45a', pip: '#f2dfc0', side: [68, 34, 25] }
  ];
  const PIPC = [[255, 196, 84], [255, 122, 110], [255, 242, 222], [255, 158, 64], [232, 214, 132], [255, 104, 84]];
  function chipFace(ci, f) {
    const key = ci + ':' + f, C = CHIP[ci % CHIP.length];
    TF.chips = TF.chips || {};
    if (TF.chips[key]) return TF.chips[key];
    const R = dieSize * 0.56, keep = texS;
    texS = Math.min(s * 3, 24);
    const t = up(rf, mkTex(R, function (x, px) {
      disk(x, R); x.fillStyle = C.body; x.fill();
      x.lineWidth = R * 0.13; x.strokeStyle = C.rim; disk(x, R * 0.9); x.stroke();
      for (let i = 0; i < 8; i++) {   // the edge spots of a chip
        const a = i * Math.PI / 4;
        x.save(); x.rotate(a); x.fillStyle = C.pip; x.globalAlpha = 0.85;
        x.fillRect(-R * 0.09, -R * 0.99, R * 0.18, R * 0.2); x.restore();
      }
      x.lineWidth = Math.max(px, R * 0.04); x.strokeStyle = C.rim; disk(x, R * 0.6); x.stroke();
      pipsOf(f).forEach(function (p) {
        x.beginPath(); x.arc((p.u - 0.5) * R * 0.86, -(p.v - 0.5) * R * 0.86, R * (f === 1 ? 0.15 : 0.1), 0, Math.PI * 2);
        x.fillStyle = C.pip; x.fill();
      });
      x.lineWidth = Math.max(px, R * 0.06); x.strokeStyle = INK; disk(x, R); x.stroke();
    }, 0.5));
    texS = keep;
    return (TF.chips[key] = t);
  }
  // the dice covering each cell (the stacks), counted from the list (v0.87.16 not a die taken off, d.back: its chips fly home)
  function rangeStacks(R) {
    const n = st.n, k = [];
    for (let i = 0; i < n; i++) k.push([]);
    R.dice.forEach(function (d, i) { if (!d.back) (d.cells || []).forEach(function (c) { if (c >= 0 && c < n) k[c].push(i); }); });
    return k;
  }
  // v0.87.16 (T-1210-17, docs/cell-readability-plan.md 5-3; R.fly, ui.js ?cellv=5) a die put down deals its chips out: from
  // under it, one by one, nearest cells first (clockwise first), FLY_GAP apart, each tossed in an arc over the dice between to
  // its cell in FLY_MS (a little longer a cell further); a soft warm light where it lands. Moved, it deals them again from its
  // new cell (ui.js gives it a new t0); taken off (d.back), they fly back to its cell and fade there. The order and the times
  // of a die's chips: [{ c, dc, dep, dur }]
  const FLY_GAP = 240, FLY_MS = 240, FLY_MORE = 60, LAND_MS = 280;
  function dealOf(d, n) {
    const out = [];
    (d.cells || []).forEach(function (c) {
      if (c === d.sq) return;
      let dc = ((c - d.sq) % n + n) % n;
      if (dc > n / 2) dc -= n;
      out.push({ c: c, dc: dc });
    });
    out.sort(function (p, q) { return Math.abs(p.dc) - Math.abs(q.dc) || q.dc - p.dc; });
    out.forEach(function (o, k) { o.dep = FLY_GAP * k; o.dur = FLY_MS + FLY_MORE * (Math.abs(o.dc) - 1); });
    return out;
  }
  // an upright square facing the camera at (x, y, z) (a point of light that keeps its round shape on the tilted board)
  function putUp(x, y, z) { FOx = x; FOy = y; FOz = z; FUx = 1; FUy = 0; FUz = 0; FVx = 0; FVy = 0; FVz = 1; }
  function wAt(x, y, z) {
    const zm = st.zoom, k = zm.k;
    return (DIST - k * (y - zm.y) * COS - k * (z - PLANE) * SIN) / DIST;
  }
  function rangeItems(items, R, now, rd, chipH, stacks) {
    const n = st.n, step = 2 * Math.PI / n, rot = st.rot * Math.PI / 180, more = { v: false };
    const lit = function (f) { return function () { flush(); const gl = G.gl; gl.blendFunc(gl.ONE, gl.ONE); f(); flush(); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); }; };
    const at = function (sq, off, r) {   // a cell's spot at the dice's ring, off along the rim
      const a = sq * step + rot, rr = r || rd;
      return [rr * Math.sin(a) + off * Math.cos(a), -rr * Math.cos(a) + off * Math.sin(a)];
    };
    const standing = {};
    st.dice.forEach(function (d) { standing[d.sq] = true; });
    if (R.mode === 'chip') {
      const CR = dieSize * 0.56;
      // one chip lying at (x, y) from z0 up: ink under all, its side layers, its face
      const chip = function (d, x, y, z0, a) {
        const L = layersFor(chipH);
        for (let i = 0; i < L; i++) { put(x, y, z0 + chipH * (i + 0.5) / L, 0); blot(TF.disc, 0, 0, CR * 1.07, fade(INK_C, a)); }
        const sc = tint(CHIP[d.ci % CHIP.length].side, a);
        for (let i = 0; i < L; i++) { put(x, y, z0 + chipH * (i + 0.5) / L, 0); blot(TF.disc, 0, 0, CR * 0.99, sc); }
        put(x, y, z0 + chipH, 0);
        blot(chipFace(d.ci, d.f), 0, 0, CR, a < 1 ? fade(WHITE, a) : WHITE);
      };
      // a chip's place in its cell's stack (level j): each one a little off the one under it (to the side by turns and toward
      // the hub), so a stack shows its chips' edges
      const spot = function (sq, j) {
        const q = j ? at(sq, (j % 2 ? 1 : -1) * CR * 0.2, rd - j * CR * 0.12) : at(sq, 0);
        return { x: q[0], y: q[1], z: -SINK + j * chipH, r: j ? rd - j * CR * 0.12 : rd, off: j ? (j % 2 ? 1 : -1) * CR * 0.2 : 0 };
      };
      // v0.87.16 (R.fly) the chips dealt out or flying home (dealOf): which are not down yet, and the ones in the air
      const away = {};
      if (R.fly) {
        const H = dieSize * DIE_H;
        const toss = function (d, di, A, B, u, a, home) {   // A, B: spots; u 0..1 of the flight
          const e = u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
          let dA = B.sq - A.sq;
          dA = ((dA % n) + n) % n; if (dA > n / 2) dA -= n;
          const ang = (A.sq + dA * e) * step + rot, r = A.r + (B.r - A.r) * e, off = A.off + (B.off - A.off) * e;
          const x = r * Math.sin(ang) + off * Math.cos(ang), y = -r * Math.cos(ang) + off * Math.sin(ang);
          const z = A.z + (B.z - A.z) * e + (H * 0.9 + chipH * 2) * Math.sin(Math.PI * u);
          const al = home ? a * (1 - Math.max(0, (u - 0.55) / 0.45)) : a;
          items.push({ y: y, m: [x, y, Math.hypot(x, y) < LIP], f: function () {   // (v0.87.28 masked)
            put(x + 0.2, y + 0.3, -SINK + 0.02, 0);   // its shadow on the floor under it
            blot(TF.soft, 0, 0, CR * 1.1, fade(SH_C, 0.7 * al * (1 - 0.5 * Math.sin(Math.PI * u))));
            chip(d, x, y, z, al);
          } });
        };
        R.dice.forEach(function (d, di) {
          if (d.ghost) return;
          const a = Math.min(1, d.a);
          if (d.back) {   // taken off: every chip home at once, fading as it comes in
            const u0 = (now - d.back) / FLY_MS;
            dealOf(d, n).forEach(function (o) {
              const u = Math.min(1, (now - d.back) / o.dur);
              if (u >= 1) return;
              more.v = true;
              const A = spot(o.c, 0), B = spot(d.sq, 0);
              A.sq = o.c; B.sq = d.sq;
              toss(d, di, A, B, u, a, true);
            });
            if (u0 < 1) {   // its own chip fades where it lay
              more.v = true;
              const p = spot(d.sq, 0);
              items.push({ y: p.y - 0.002, m: [p.x, p.y, true], f: function () { chip(d, p.x, p.y, p.z, a * (1 - u0)); } });
            }
            return;
          }
          if (!d.t0) return;
          dealOf(d, n).forEach(function (o) {
            const t = now - d.t0 - o.dep;
            if (t >= o.dur + LAND_MS) return;
            more.v = true;
            const j = stacks[o.c].indexOf(di), B = spot(o.c, Math.max(0, j)), A = spot(d.sq, 0);
            A.sq = d.sq; B.sq = o.c;
            if (t < o.dur) away[di + ':' + o.c] = true;
            if (t < 0) return;   // still under its die
            if (t < o.dur) { toss(d, di, A, B, t / o.dur, a, false); return; }
            const p = (t - o.dur) / LAND_MS;   // down: a soft warm light where it lies, fading
            items.push({ y: B.y + 0.001, f: lit(function () { put(B.x, B.y, B.z + chipH + 0.05, 0); blot(TF.soft, 0, 0, CR * 1.8, tint([255, 214, 140], 0.36 * (1 - p) * a)); }) });
          });
        });
      }
      stacks.forEach(function (list, sq) {
        if (!list.length) return;
        const p = at(sq, 0);
        items.push({ y: p[1] - 0.002, m: [p[0], p[1], true], f: function () {   // (v0.87.28 masked)
          list.forEach(function (di, j) {
            if (away[di + ':' + sq]) return;
            const d = R.dice[di], a = Math.min(1, d.a) * (d.ghost ? 0.5 : 1), q = spot(sq, j);
            chip(d, q.x, q.y, q.z, a);
          });
          // the die pointed at: its chips ringed with warm light
          const hi = list.filter(function (di) { return R.dice[di].a > 1.01; });
          if (hi.length) lit(function () {
            const top = -SINK + list.length * chipH;
            put(p[0], p[1], top + 0.05, 0);
            blot(TF.soft, 0, 0, CR * 1.9, tint([255, 206, 120], 0.34));
          })();
        } });
      });
      return more.v;
    }
    // 'pip': the points a cell holds, side by side (round a die standing there)
    const pr = function (x, y) { return Math.max(1.0, 6.2 * DPR / s * wAt(x, y, -SINK)); };   // about 12 css px across
    const slots = {};
    stacks.forEach(function (list, sq) {
      const own = list.filter(function (di) { return R.dice[di].sq !== sq; });
      slots[sq] = own;
    });
    R.dice.forEach(function (d, di) {
      const col = PIPC[d.ci % PIPC.length], A = d.a * (d.ghost ? 0.5 : 1);
      // the pool of its colour under the die
      const pd = at(d.sq, 0);
      items.push({ y: pd[1] - 0.003, f: lit(function () { put(pd[0], pd[1], -SINK + 0.03, 0); blot(TF.soft, 0, 0, dieSize * 1.35, tint(col, 0.3 * Math.min(1.3, A))); }) });
      (d.cells || []).forEach(function (c) {
        if (c === d.sq) return;
        const list = slots[c] || [], j = list.indexOf(di), k = list.length, P0 = at(c, 0), r0 = pr(P0[0], P0[1]);
        let off;
        if (standing[c]) { const side = j % 2 ? 1 : -1; off = side * (dieSize * 0.5 + r0 * 1.7 + Math.floor(j / 2) * r0 * 2.6); }
        else off = (j - (k - 1) / 2) * r0 * 2.7;
        // flight: from the die out along the ring to the cell
        let dc = ((c - d.sq) % n + n) % n;
        if (dc > n / 2) dc -= n;
        const dur = 180 + 60 * Math.min(3, Math.abs(dc)), u = d.t0 ? Math.max(0, Math.min(1, (now - d.t0) / dur)) : 1;
        if (u < 1) more.v = true;
        const e = 1 - Math.pow(1 - u, 3), ang = (d.sq + dc * e) * step + rot;
        const x = rd * Math.sin(ang) + off * e * Math.cos(ang), y = -rd * Math.cos(ang) + off * e * Math.sin(ang);
        const land = d.t0 ? Math.max(0, (now - d.t0 - dur) / 260) : 1, pulse = u < 1 ? 1.25 : land < 1 ? 1 + 0.6 * (1 - land) : 1;
        if (u >= 1 && land < 1) more.v = true;
        const r = pr(x, y), a = Math.min(1.5, A) * pulse;
        // a faint shade first, so the light still reads on a bright floor (gold, the coin cell)
        items.push({ y: y - 0.001, f: function () { put(x, y, -SINK + 0.02, 0); blot(TF.soft, 0, 0, r * 2.3, fade(INK_C, 0.38 * Math.min(1, A))); } });
        items.push({ y: y, f: lit(function () {
          // a pool on the floor, a soft glow and a hot middle about 12 px across
          put(x, y, -SINK + 0.03, 0); blot(TF.soft, 0, 0, r * 3.2, tint(col, 0.3 * a));
          putUp(x, y, -SINK + r * 1.05); blot(TF.soft, 0, 0, r * 2.1, tint(col, Math.min(1, 0.8 * a)));
          blot(TF.soft, 0, 0, r * 1.05, tint(mixRGB(col, [255, 255, 255], 0.55), Math.min(1, 0.95 * a)));
        }) });
      });
    });
    return more.v;
  }
  // v0.87.28 (T-1211-09, admin 12-11: the frets seemed to overlap the dice, the chips and the ball) the front canvas drew
  // every die, chip and ball over the whole wheel, so where a fret (or the lip's wall) stands between one and the camera it
  // still showed whole, over the fret's top. Now each is drawn masked: what stands in front of it cut out of it
  // the camera's point (board units), the close-up too (as proj)
  function camAt() { const zm = st.zoom; return [zm.x, zm.y + DIST * COS / zm.k, PLANE + DIST * SIN / zm.k]; }
  // what stands between point (px, py) and the camera, into the stencil: each fret whose plane (through the axis) has the
  // point on the far side from the camera (only then can its outline lie over the point's, and then it is in front), as its
  // two sides, its middle and its rounded top (wheel3d.js FRET, one ink width more); and for a point inside the lip, the lip's
  // wall where it faces the camera (the near arc), from under the floor to the ring's top
  function occluders(px, py, inside) {
    const C = camAt(), n = st.n, step = 2 * Math.PI / n, rot = st.rot * Math.PI / 180, g = inkU(), z0 = -SINK - 0.3;
    const r0 = st.rRim, len = LIP + 0.1 - r0, T = TF.solid.g;
    for (let j = 0; j < n; j++) {
      const b = (j + 0.5) * step + rot, tx = Math.cos(b), ty = Math.sin(b), dx = ty, dy = -tx;
      if ((px * tx + py * ty) * (C[0] * tx + C[1] * ty) >= 0) continue;
      const a = 0.55 + g, zs = -SINK + 2.2 + g, zm = -SINK + 2.78 + g, zt = -SINK + 3.0 + g;
      FUx = dx; FUy = dy; FUz = 0;
      [1, -1].forEach(function (k) {
        const o = k * a, o2 = k * (0.38 + g);
        FOx = dx * r0 + tx * o; FOy = dy * r0 + ty * o; FOz = z0; FVx = 0; FVy = 0; FVz = 1;
        quad(T, WHITE, 0, 0, len, zs - z0);
        FOz = zs; FVx = tx * (o2 - o); FVy = ty * (o2 - o); FVz = zm - zs;   // its shoulder, then up to the ridge
        quad(T, WHITE, 0, 0, len, 1);
        FOx = dx * r0 + tx * o2; FOy = dy * r0 + ty * o2; FOz = zm; FVx = -tx * o2; FVy = -ty * o2; FVz = zt - zm;
        quad(T, WHITE, 0, 0, len, 1);
      });
      FOx = dx * r0; FOy = dy * r0; FOz = z0; FVx = 0; FVy = 0; FVz = 1;
      quad(T, WHITE, 0, 0, len, zt - z0);
    }
    if (!inside) return;
    const top = rimZ(LIP + 0.05) + g, da = 3 * Math.PI / 180, L = LIP + 0.02;
    for (let t = 0; t < 2 * Math.PI - 1e-6; t += da) {
      const m = t + da / 2;
      if (C[0] * Math.sin(m) - C[1] * Math.cos(m) - L <= 0) continue;   // the wall there faces away from the camera
      const x1 = L * Math.sin(t), y1 = -L * Math.cos(t), x2 = L * Math.sin(t + da * 1.05), y2 = -L * Math.cos(t + da * 1.05);
      FOx = x1; FOy = y1; FOz = z0; FUx = x2 - x1; FUy = y2 - y1; FUz = 0; FVx = 0; FVy = 0; FVz = 1;
      quad(T, WHITE, 0, 0, 1, top - z0);
    }
  }
  // draw f with what stands in front of point m = [x, y, inside the lip] cut out of it (the stencil: the occluders mark it,
  // then f draws only where nothing was marked). Without a stencil f is drawn whole, as before
  function masked(m, f) {
    if (!sten || !m) { f(); return; }
    flush();
    const gl = G.gl;
    gl.enable(gl.STENCIL_TEST);
    gl.clearStencil(0); gl.clear(gl.STENCIL_BUFFER_BIT);
    gl.stencilFunc(gl.ALWAYS, 1, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.REPLACE);
    gl.colorMask(false, false, false, false);
    occluders(m[0], m[1], m[2]);
    flush();
    gl.colorMask(true, true, true, true);
    gl.stencilFunc(gl.EQUAL, 0, 0xff); gl.stencilOp(gl.KEEP, gl.KEEP, gl.KEEP);
    f();
    flush();
    gl.disable(gl.STENCIL_TEST);
  }
  function drawFront(now) {
    use(rf);
    if (!TF) return false;
    const step = 360 / st.n, items = [];
    let more = false;
    // v0.87.10 the range drafts (rangeItems): with chips, a die stands on its cell's stack
    const R3 = st.cv3 && st.cv3.range && st.cv3.range.dice && st.cv3.range.dice.length ? st.cv3.range : null;
    const stacks = R3 ? rangeStacks(R3) : null, chipH = dieSize * 0.11;
    // the dice stand at their cells' centres, on the sunken ring (v0.49), and turn with it
    // v0.86.2 (A-1210-16 3-1) 0.18 D in from the track: the squarer foot ends where the old one did (the value tags in front
    // no more covered), nearer the pocket's middle; its shadow a hard ellipse of ink on the floor, a little to the right and
    // toward the player, smaller and fainter on a hop
    // v0.87.28 each die, its shadow, the chips and the ball drawn masked: what stands in front of them (a fret, the lip's
    // wall) cut out of them
    const rd = st.rTrack - 0.18 * dieSize, shR = TF.disc.R / TF.disc.rad;
    st.dice.forEach(function (d) {
      const a = (d.sq * step + st.rot) * Math.PI / 180, x = rd * Math.sin(a), y = -rd * Math.cos(a);
      const base = -SINK + (R3 && R3.mode === 'chip' && stacks[d.sq] ? stacks[d.sq].length * chipH : 0);
      let z = base;
      const w0 = wonAt[d.sq];
      if (w0) {
        const u = (now - w0) / 1000;   // style.css .cell.won .glyph: two pops in a second; here two small hops
        if (u < 1) { z += dieSize * 0.45 * Math.abs(Math.sin(u * 2 * Math.PI)); more = true; }
      }
      const lift = (z - base) / dieSize, sw = shR * dieSize * (1 - 0.3 * lift);
      masked([x, y, true], function () {
        put(x + 0.06 * dieSize, y + 0.1 * dieSize, base + 0.01, 0);
        quad(TF.disc.g, fade(DIE_SH, (d.ghost ? 0.4 : 1) * (1 - 0.5 * lift)), -0.64 * sw, -0.6 * sw, 0.64 * sw, 0.6 * sw);
      });
      const line = d.sel ? SEL_C : d.hit ? HIT_C : INK_C;
      items.push({ y: y, m: [x, y, true], f: function () { drawDie(d.f, x, y, z, st.rot * Math.PI / 180, d.ghost ? 0.55 : 1, line, d.k); } });
    });
    if (st.cv3) {   // v0.87.7 the draft's frames (v0.87.10 or a range draft's chips / pips); its plates follow
      cv3Items(items);
      if (R3 && rangeItems(items, R3, now, rd, chipH, stacks)) more = true;
      if (st.cv3.onDraw) st.cv3.onDraw();
    }
    const b = st.ball;
    if (b.show) {
      // v0.49 on the track it runs at the lip's height; dropping in, it goes down the inner wall to the sunken ring
      // v0.60 with the wheel model, on its sloped track (the groove a little under the lip, the ledge a little over it)
      // v0.70.0 the drop to the floor over 1.2 units (was 3): the simulated ball (src/ballsim.js RAMP) falls by its own lift,
      // and lies on the floor right up to the lip's wall
      // v0.72.0 squashed, its bottom where it was. v0.87.12 worked out in ballAt (the streak uses it for where it was)
      const br = st.rBall, lift = Math.max(0, b.lift || 0), sq = b.sq || 0, P = ballAt(b.ang, b.r, lift, sq), x = P.x, y = P.y;
      const bm = [x, y, Math.hypot(x, y) < LIP - 0.3];
      masked(bm, function () {
        put(x + 0.3, y + 0.4, P.zb + 0.01, 0);
        blot(TF.soft, 0, 0, br * (1.15 + lift * 0.6), fade(SH_C, Math.max(0.35, 1 - lift * 0.6)));
      });
      streakItems(items, now, P);
      if (st.streak.on) more = true;   // it thins away even when the ball is not moved again
      items.push({ y: y + 0.01, m: bm, f: function () { drawBall(x, y, P.z, br, sq); } });
    }
    // v0.49 the raised hub hides what lies behind it: after the far items, its outline is cleared from this canvas, so the
    // HTML centre and the hub's side on the back canvas show there; the near items are drawn after it, over it
    items.push({ y: 0, f: eraseHub });
    items.sort(function (p, q) { return p.y - q.y; }).forEach(function (it) { if (it.m) masked(it.m, it.f); else it.f(); });
    flush();
    return more;
  }

  // ---------- the room (step 2): the card table the bowl stands on and the still props, drawn once per layout on #b3Room.
  // The table's top is the bowl's foot (z -SLAB). Its far edge is past the frame's top (at 52 degrees the bowl fills the frame's
  // height), its sides show at the frame's edges, its front runs under the tray. The props stand where the a54 frame leaves the
  // table bare: left between Odel's tiles and his speech, right under the tools; none is nearer the bowl than its rim.
  // v0.79.0 (handoff 3-2) th 9 → 4.6: the rail's front 18 px at 1280 x 720 (4.6 x cos 33° x 2.6 frame units x 1.8 px); the
  // table's front panel and the floor under it are the frame's backdrop (a54.css body.b3d::before)
  const TABLE = { hw: 104, hd: 80, th: 4.6, rim: 6.5, r: 16 };
  // v0.56 (admin "2번안이 확실하게 더 좋아보이네": the room's back wall shows over the table) the ring is smaller and lower
  // (a54.css, 236 units): the table's far edge is FAR board units behind the bowl's centre (was hd, past the frame's top), so it
  // runs across the frame near 65 units down and the wall (a54.css body.b3d::before) shows above it; the near edge stays hd in
  // front. Its half width and the props keep their places in the frame, not on the smaller board (layoutRoom: k)
  const HALF_U = 299.5;   // HALF_U: the table's half width in frame units (104 board units of the old 288-unit ring)
  // v0.63 the table's far and near edges stay where they ran in the frame (near 65 under the dealer's chest, near 355 across
  // the stands' waists) whatever the angle: layoutRoom turns them into board units behind and in front of the bowl's centre
  // v0.79.0 (handoff 3-2) the near edge 355 → 297: the table's top ends at 534 px of 720 (style E's table stops above the tray;
  // its rail's front, the front panel and the floor below)
  const FAR_FU = 65, NEAR_FU = 297;
  let tableFar = 76, tableNear = TABLE.hd;
  // v0.79.0 (handoff 3-1) the ledger, the dice cup and the coins are gone: only the chip piles, on the house's side (left)
  const PROPS = [
    { kind: 'chips', x: -74, y: -17, col: ROOM.chipR, count: 7 },
    { kind: 'chips', x: -70, y: -7, col: ROOM.chipK, count: 4 },
    { kind: 'chips', x: -80, y: -4, col: ROOM.chipW, count: 10 }
  ];
  const CHIP_R = 4.2, CHIP_H = 1;
  // texture px per board unit for the room: finer than the bowl (the table's ink line is long and straight); its pictures
  // live only while it is drawn
  const TEX_ROOM = function () { return Math.min(s, 10); };
  let rr = null, roomKey = '';
  // v0.65.0 D3-3 (the image session, art/d3/table, G2-G7): the rail's black leather and the charcoal felt as tiles, the props'
  // tops as their pictures (a chip: black with grey insets, the red and ivory ones tinted here; a coin; the cup's mouth and its
  // steel band; the ledger's cover and its pages). Each picture's far edge carries the neon's red. Till all eight load (or if
  // one fails) the drawn room stands in; when they arrive the room is drawn again.
  // v0.79.0 style E (art/e/room, handoff 3-1): the rail's red leather, the felt, the chip, and the ink hatching laid over the big
  // shadows (the rail's on the felt, the bowl's: buildBack). When they come the bowl's shadow is made again too
  const ROOM_ART = ['felt', 'rail', 'chip', 'hatch'];
  const RA = {};
  let roomArt = null;   // the loaded pictures' derived parts (tinted chips, side colours) once all are in
  (function () {
    let left = ROOM_ART.length;
    ROOM_ART.forEach(function (n) {
      const im = new Image();
      im.onload = function () { if (--left === 0) { roomArt = roomParts(); roomKey = ''; if (on) { layoutRoom(); rebuild(); ask(); } } };
      im.onerror = function () { left = -99; };
      askLater(function () { im.src = au('art/e/room/' + n + '.webp'); });   // v0.88.0 after the title
      RA[n] = im;
    });
  })();
  // a round picture's colour just inside its edge (its side's colour), from a small copy
  function edgeOf(im) {
    const S = 64, c = document.createElement('canvas'); c.width = c.height = S;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0, S, S);
    const p = x.getImageData(0, 0, S, S).data; let r = 0, g = 0, b = 0, n = 0;
    for (let y = 0; y < S; y++) for (let i = 0; i < S; i++) {
      const d = Math.hypot(i + 0.5 - S / 2, y + 0.5 - S / 2) / (S / 2 * 0.957), o = (y * S + i) * 4;
      if (d > 0.84 && d < 0.97 && p[o + 3] > 200) { r += p[o]; g += p[o + 1]; b += p[o + 2]; n++; }
    }
    return n ? '#' + [r, g, b].map(function (v) { return (256 + Math.round(v / n)).toString(16).slice(1); }).join('') : null;   // hex, for side()
  }
  // the black chip's picture in another colour: its dark body takes col (keeping its shading), its light insets and ring stay
  // light (warmed) or take ins
  function tintChip(im, col, ins) {
    const c = document.createElement('canvas'); c.width = im.naturalWidth; c.height = im.naturalHeight;
    const x = c.getContext('2d'); x.drawImage(im, 0, 0);
    if (!col) return c;
    const d = x.getImageData(0, 0, c.width, c.height), p = d.data, b = rgb(col), m = ins ? rgb(ins) : null, warm = [1, 0.97, 0.9];
    for (let i = 0; i < p.length; i += 4) {
      if (!p[i + 3]) continue;
      const l = (0.3 * p[i] + 0.59 * p[i + 1] + 0.11 * p[i + 2]) / 255;
      const w = Math.min(1, Math.max(0, (l - 0.35) / 0.3)), k = Math.min(1.6, l / 0.17);
      for (let j = 0; j < 3; j++) p[i + j] = Math.min(255, b[j] * k * (1 - w) + (m ? m[j] * (0.55 + 0.6 * l) : p[i + j] * warm[j]) * w);
    }
    x.putImageData(d, 0, 0);
    return c;
  }
  function roomParts() {
    const chips = {};
    chips[ROOM.chipK] = { pic: tintChip(RA.chip), mark: COL.ivory };
    chips[ROOM.chipR] = { pic: tintChip(RA.chip, ROOM.chipR), mark: COL.ivory };
    chips[ROOM.chipW] = { pic: tintChip(RA.chip, ROOM.chipW, ROOM.chipR), mark: ROOM.chipR };
    return { chips: chips };
  }
  // v0.79.0 a hard-edged shadow (R2: one tone) with the ink hatching over it (R3: only in big shadows); path: the shadow's
  // outline already on x (filled even-odd when ring), units: board units per hatch tile
  function hardShadow(x, col, units, ring) {
    x.save();
    x.clip(ring ? 'evenodd' : 'nonzero');
    x.fillStyle = col; x.fillRect(-500, -500, 1000, 1000);
    if (RA.hatch && RA.hatch.complete && RA.hatch.naturalWidth) { x.globalAlpha = 0.75; x.fillStyle = tileFill(x, RA.hatch, units); x.fillRect(-500, -500, 1000, 1000); }
    x.restore();
  }
  // a tile picture as a fill, one tile across `units` board units
  function tileFill(x, im, units) {
    const p = x.createPattern(im, 'repeat');
    if (p && p.setTransform && window.DOMMatrix) p.setTransform(new DOMMatrix([units / im.naturalWidth, 0, 0, units / im.naturalHeight, 0, 0]));
    return p;
  }
  // a round picture over a disc of radius r (the pictures leave about 5 px of their 256 round the disc)
  const PIC_K = 128 / 122.5;
  function roundPic(x, im, r) { x.drawImage(im, -r * PIC_K, -r * PIC_K, 2 * r * PIC_K, 2 * r * PIC_K); }
  // v0.50 the table's half width now: TABLE.hw, plus a phone's wider frame (a54 --dx, both sides), so its sides keep their place
  // by the frame's edges and the stands of v0.48 stand at its front corners there too (layoutRoom)
  let tableHW = TABLE.hw, propK = 1;   // v0.56 propK: the props' offsets from the bowl's centre x (288 / the ring's units)
  function inkLine(x, w) { x.strokeStyle = INK; x.lineWidth = w; x.stroke(); }
  function ring(x, r0, r1) { x.beginPath(); x.arc(0, 0, r1, 0, Math.PI * 2); x.moveTo(r0, 0); x.arc(0, 0, r0, 0, Math.PI * 2); }
  function wedge(x, a0, a1, r0, r1) { x.beginPath(); x.arc(0, 0, r1, a0, a1); x.arc(0, 0, r0, a1, a0, true); x.closePath(); }
  // one pile on the room canvas: an ink pass (each layer a little larger), then side layers from z0 to z1, the top on the last;
  // sideAt(dz) picks a side layer by its height over z0
  function pile(o, x, y, yaw) {
    const n = layersFor(o.z1 - o.z0), rect = o.top.RX !== undefined, g = inkU();
    for (let i = 0; i < n; i++) {
      put(x, y, o.z0 + (o.z1 - o.z0) * i / (n - 1), yaw);
      if (rect) blitR(o.ink, INK_C, g); else blit(o.ink, INK_C, (o.ink.rad + g) / o.ink.rad);
    }
    for (let i = 0; i < n; i++) {
      const dz = (o.z1 - o.z0) * i / (n - 1);
      put(x, y, o.z0 + dz, yaw);
      const t = i === n - 1 ? o.top : o.sideAt ? o.sideAt(dz) : o.side;
      if (rect) blitR(t); else blit(t);
    }
  }
  // a pile's three pictures from its top: the top, its side colour, its ink (masks first: up() lets the 2D canvas go)
  function trio(top, sideCol) { const sd = mask(top, sideCol), ink = mask(top); return { top: up(rr, top), side: up(rr, sd), ink: up(rr, ink) }; }
  function roomTextures() {
    const R = {}, T = TABLE, hw = tableHW, hd = tableHD(), cy = tableCY(), fw = hw - T.rim, fd = hd - T.rim, fr = T.r - T.rim * 0.6;
    // the table: a wooden rim round the felt, a brass inlay, the lamp's pool of light on the felt round the bowl
    // (v0.56 the table's own centre is cy in front of the bowl's: the pool stays round the bowl)
    // v0.61 D3: the rail black leather, the felt charcoal, a cold line for the inlay; the neon on the rail's far half
    // v0.65 D3-3: the rail and the felt are the tiles (a tile across 30 and 26 units), the lamp's pool laid over the felt
    // v0.70.0 (admin "테이블은 배경과의 일체화되어 구분되지 않아"): the felt's tile was darker than the wall's picture and the
    // pool's dark edge took it to black. Now the lamp's pool lifts the felt (screen) well over the wall, the rail is a padded
    // tube with a light band along its top and the neon's red on its far run, and the rail throws a shadow on the felt
    const A = roomArt;
    // v0.79.0 style E (handoff 3-1, docs/art-style-e.md R2 · R4): the rail's red leather (the tile), its inner slope down to the
    // felt in one hard shadow and the one red line along its outer top; the felt the ink-dark tile; the rail's shadow on the felt
    // one hard band with the ink hatching over it. The light band, the lamp's pool and the neon's glow are gone
    R.table = trio(mkRect(hw, hd, function (x, u) {
      roundRect(x, -hw, -hd, 2 * hw, 2 * hd, T.r); x.fillStyle = A ? tileFill(x, RA.rail, 30) : ROOM.rail; x.fill();
      const rin = T.rim * 0.36, sb = 2.4;
      roundRect(x, -fw - rin, -fd - rin, 2 * (fw + rin), 2 * (fd + rin), fr + rin); x.fillStyle = ROOM.shade; x.fill();
      roundRect(x, -hw + 1.2, -hd + 1.2, 2 * hw - 2.4, 2 * hd - 2.4, T.r - 1.2); x.strokeStyle = ROOM.line; x.lineWidth = 0.42; x.stroke();
      roundRect(x, -fw, -fd, 2 * fw, 2 * fd, fr); x.fillStyle = A ? tileFill(x, RA.felt, 26) : ROOM.felt; x.fill();
      x.beginPath(); rrPath(x, -fw, -fd, 2 * fw, 2 * fd, fr); rrPath(x, -fw + sb, -fd + sb, 2 * (fw - sb), 2 * (fd - sb), Math.max(1, fr - sb));
      hardShadow(x, 'rgba(0,0,0,.3)', 14, true);
      roundRect(x, -fw, -fd, 2 * fw, 2 * fd, fr); inkLine(x, Math.max(u, 0.8 * inkU()));
      roundRect(x, -hw, -hd, 2 * hw, 2 * hd, T.r); inkLine(x, Math.max(u, 1.2 * inkU()));
    }), side(ROOM.rail));
    // chips: the side has the edge marks, a darker seam between two
    const disc = function (col, r, marks, inner) {
      const sideT = mkTex(r, function (x) {
        disk(x, r); x.fillStyle = side(col); x.fill();
        if (marks) for (let k = 0; k < 6; k++) { wedge(x, k * Math.PI / 3 - 0.2, k * Math.PI / 3 + 0.2, r * 0.72, r); x.fillStyle = side(COL.ivory); x.fill(); }
      });
      const seam = mask(sideT, css(shadeRGB(col, SHADE * 0.6)));
      const top = mkTex(r, function (x, u) {
        disk(x, r); x.fillStyle = col; x.fill();
        if (marks) for (let k = 0; k < 6; k++) { wedge(x, k * Math.PI / 3 - 0.2, k * Math.PI / 3 + 0.2, r * 0.72, r); x.fillStyle = COL.ivory; x.fill(); }
        ring(x, r * inner[0], r * inner[1]); x.fillStyle = inner[2]; x.fill('evenodd');
        disk(x, r); inkLine(x, Math.max(u, 0.9 * inkU()));
      });
      const ink = mask(top);
      return { side: up(rr, sideT), seam: up(rr, seam), top: up(rr, top), ink: up(rr, ink) };
    };
    // v0.65 D3-3: the tops are the pictures; a chip's side keeps its marks in its insets' colour (v0.79.0 art/e/room/chip)
    const picDisc = function (pic, sideCol, r, mark) {
      const sideT = mkTex(r, function (x) {
        disk(x, r); x.fillStyle = side(sideCol); x.fill();
        if (mark) for (let k = 0; k < 6; k++) { wedge(x, k * Math.PI / 3 - 0.2, k * Math.PI / 3 + 0.2, r * 0.72, r); x.fillStyle = side(mark); x.fill(); }
      });
      const seam = mask(sideT, css(shadeRGB(sideCol, SHADE * 0.6)));
      const top = mkTex(r, function (x) { roundPic(x, pic, r); });
      const ink = mask(top);
      return { side: up(rr, sideT), seam: up(rr, seam), top: up(rr, top), ink: up(rr, ink) };
    };
    R.chips = {};
    [ROOM.chipR, ROOM.chipK, ROOM.chipW].forEach(function (c) {
      R.chips[c] = A ? picDisc(A.chips[c].pic, c, CHIP_R, A.chips[c].mark) : disc(c, CHIP_R, true, [0.5, 0.58, 'rgba(243,236,220,.8)']);
    });
    // v0.79.0 a pile's shadow hard edged (R2), as a disc
    R.soft = up(rr, mkTex(8, function (x) { disk(x, 8); x.fillStyle = '#fff'; x.fill(); }, 0.5));
    return R;
  }
  // v0.56 the table runs from tableFar behind the bowl's centre to tableNear in front of it: its half depth and its own centre
  function tableHD() { return (tableFar + tableNear) / 2; }
  function tableCY() { return (tableNear - tableFar) / 2; }
  function drawProp(R, q) {
    // (v0.87.20 cv5 2판: the bigger bowl, st.shift farther out, would stand on the piles: they move out as much)
    const p = Object.assign({}, q, { x: q.x * propK - Math.sign(q.x) * st.shift, y: q.y * propK });
    const z0 = -SLAB, sh = fade(SH_C, 1.1);
    // v0.79.0 only chip piles (the ledger, the cup and the coins retired)
    const t = R.chips[p.col], h = CHIP_H, r = CHIP_R;
    put(p.x + 0.9, p.y + 1.1, z0 + 0.01, 0); blot(R.soft, 0, 0, r * 1.08, sh);
    // v0.65 with the pictures every pile faces the same way
    pile({ z0: z0, z1: z0 + p.count * h, top: t.top, ink: t.ink,
      sideAt: function (dz) { const q = (dz / h) % 1; return q < 0.18 && dz > 0.01 ? t.seam : t.side; } }, p.x, p.y, roomArt ? 0 : 0.3 * p.x);
  }
  function drawRoom() {
    use(rr);
    texS = TEX_ROOM();
    const R = roomTextures(), T = TABLE;
    pile({ z0: -SLAB - T.th, z1: -SLAB, top: R.table.top, side: R.table.side, ink: R.table.ink }, 0, tableCY(), 0);
    PROPS.slice().sort(function (p, q) { return p.y - q.y; }).forEach(function (p) { drawProp(R, p); });
    flush();
    freeAll(rr);   // the canvas keeps the picture; a new layout draws it again
  }
  // the room canvas: CSS gives its place and size (a54.css; none in the narrow layout); the board's centre on it from the page
  function layoutRoom() {
    if (!rr) return;
    const c = rr.cv, w = c.offsetWidth, h = c.offsetHeight;
    if (!w || !h) { roomKey = ''; return; }
    const pw = Math.round(w * DPR), ph = Math.round(h * DPR);
    const cr = c.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    const ox = (wr.left + wrap.clientLeft + board.offsetLeft + board.offsetWidth / 2 - cr.left) * DPR;
    const oy = (wr.top + wrap.clientTop + board.offsetTop + board.offsetHeight / 2 - cr.top) * DPR;
    // v0.50 the canvas is the frame, 400 units tall; the board's centre is 320 units in from its left on a PC, 320 + --dx on a
    // phone. Those extra units (1 unit = 100 / 288 board units, the board being 288 wide) go on the table's half width
    const fu = h / 400, dxU = Math.max(0, ox / DPR / fu - 320);
    // v0.56 in frame units, so the smaller ring (a54.css) does not narrow the table: HALF_U plus a phone's --dx, in board units
    const ringU = board.offsetWidth / fu, hw = (HALF_U + (dxU > 0.5 ? dxU : 0)) * 100 / ringU;
    const key = [pw, ph, ox.toFixed(1), oy.toFixed(1), s.toFixed(3), hw.toFixed(2), st.shift, st.farFU].join();
    if (key === roomKey) return;
    roomKey = key;
    tableHW = hw;
    propK = 288 / ringU;
    // v0.63 the table's ends in board units from their frame lines (its top is at z -SLAB): cy + k (y SIN + SLAB COS)
    // v0.85.0 A seen in perspective (proj): the line Ys board units under the centre on the screen meets the table's top at
    // y = (Ys (D - qz SIN) + D qz COS) / (D SIN + Ys COS), qz its height over the floors' plane
    const k = ringU / 100, cyF = oy / DPR / fu, qz = -SLAB - PLANE;
    const yAt = function (Ys) { return (Ys * (DIST - qz * SIN) + DIST * qz * COS) / (DIST * SIN + Ys * COS); };
    tableFar = -yAt(((st.farFU || FAR_FU) - cyF) / k);   // (v0.87.20 cv5 2판: ui.js moves it up for the bigger bowl)
    tableNear = yAt((NEAR_FU - cyF) / k);
    if (c.width !== pw || c.height !== ph) { c.width = pw; c.height = ph; }
    rr.ox = ox; rr.oy = oy;
    drawRoom();
  }

  // ---------- place, size, build
  function mkCanvas(id) {
    const c = document.createElement('canvas');
    c.id = id; c.className = 'b3cv'; c.setAttribute('aria-hidden', 'true');
    return c;
  }
  function attach() {
    wrap = document.getElementById('boardWrap'); board = document.getElementById('board');
    if (!wrap || !board) return false;
    if (!rb) {
      const cb = mkCanvas('b3Back'), cf = mkCanvas('b3Front');
      rb = makeR(cb); rf = makeR(cf, true);
      sten = !!(rf && rf.gl.getContextAttributes().stencil);
      if (!rb || !rf) { rb = rf = null; return false; }
    }
    // v0.60 the wheel model's canvas between the back canvas and the board (its own WebGL context, with depth)
    if (wcv === undefined) { wcv = W3() ? W3().make() : null; if (wcv) W3().wake = ask; }   // v0.64 a pocket tile loaded: draw again
    const under = wcv || board;
    if (wcv && (wcv.parentNode !== wrap || wcv.nextSibling !== board)) wrap.insertBefore(wcv, board);
    if (rb.cv.parentNode !== wrap || rb.cv.nextSibling !== under) wrap.insertBefore(rb.cv, under);
    if (rf.cv.parentNode !== wrap || rf.cv.previousSibling !== board) wrap.insertBefore(rf.cv, board.nextSibling);
    // the room: first in <body>, so every panel of the frame (fixed, z 0 and up, later in the page) stays over it.
    // Without a third WebGL context the board still stands in depth, on the plain frame
    if (!rr) {
      const c = document.createElement('canvas');
      c.id = 'b3Room'; c.setAttribute('aria-hidden', 'true');
      rr = makeR(c);
      if (rr) rr.still = true;
    }
    if (rr && document.body.firstChild !== rr.cv) document.body.insertBefore(rr.cv, document.body.firstChild);
    return true;
  }
  // the canvases cover the board's box and MARGIN units round it; device pixels; the textures follow the board's size
  function layout() {
    if (!on || !board) return;
    const b = board.offsetWidth;
    if (!b) return;
    const dpr = Math.min(2, window.devicePixelRatio || 1), mg = rr && rr.cv.offsetWidth ? MARGIN_ROOM : MARGIN;
    const resize = Math.abs(b - B) > 0.5 || dpr !== DPR || mg !== marg;
    B = b; DPR = dpr; s = B / 100 * DPR; marg = mg;
    const m = B * marg / 100, wpx = B + 2 * m;
    [rb, rf].forEach(function (r) {
      const c = r.cv;
      c.style.left = (board.offsetLeft - m).toFixed(1) + 'px';
      c.style.top = (board.offsetTop - m).toFixed(1) + 'px';
      c.style.width = c.style.height = wpx.toFixed(1) + 'px';
      const px = Math.round(wpx * DPR);
      if (c.width !== px) { c.width = c.height = px; }
      r.ox = r.oy = (marg + 50) * s;
    });
    if (w3) {
      const c = wcv.style, px = Math.round(wpx * DPR);
      c.left = rb.cv.style.left; c.top = rb.cv.style.top; c.width = c.height = rb.cv.style.width;
      W3().resize(px, px);
    }
    if (resize || !TB || !TF) rebuild();
    // v0.60 the ball's tail (ui.js setTail, flat on the board) up to the ball's centre: its radius, and the track's height under
    // it with the wheel model (where it mostly runs), seen at TILT, in the squashed board's units
    // (v0.85.0 over the floors' plane, seen in perspective: rise)
    const tz = (w3 ? W3().trackZ(st.bowlR - 6.2) : 0) + st.rBall;
    document.body.style.setProperty('--b3tz', rise(tz - PLANE).toFixed(3));
    // v0.85.0 A the camera for the HTML board (style.css body.b3d #boardWrap, #board): DIST board units in css px, from
    // straight over the board's centre
    const bs = wrap.style;
    bs.setProperty('--b3P', (DIST * B / 100).toFixed(1) + 'px');
    bs.setProperty('--b3O', (board.offsetLeft + B / 2).toFixed(1) + 'px ' + (board.offsetTop + board.offsetHeight / 2).toFixed(1) + 'px');
    layoutRoom();
    backDirty = true;
    ask();
  }
  function rebuild() {
    if (!on) return;
    freeAll(rb); freeAll(rf);
    TB = TF = null;
    buildBack(); buildFront();
    wheelBuild();
    backDirty = true;
  }
  // v0.60 the wheel model for the ring now (wheel3d.js builds again only when a size or the count changes); the deflectors'
  // radius as ui.js buildBowl puts them (15% of the track out from the ring's edge)
  // v0.87.20 (cv5 2판, ui.js CV5_SHIFT) the track and its apron drawn st.shift farther out: the deflectors with them
  function wheelBuild() {
    if (!w3) return;
    const sh = st.shift || 0;
    W3().build({ n: st.n, rRim: st.rRim, lip: LIP, ringR: RING, sink: SINK, hub: HUB, bowlR: st.bowlR, slab: SLAB, rDia: 50 + sh + (st.bowlR - sh - 50) * 0.15, slope: BOWL2 ? 2 : 0 });
    hubCut = null;   // (v0.87.23 the hub's outline follows the model's)
  }
  // v0.87.23 (?bowl=2) the hub's radius at height z: the cone narrows up to its seat (wheel3d.js hubR); else a drum
  function hubRAt(z) { return BOWL2 && w3 && W3().slope ? W3().hubR(z) : st.rRim; }
  function wheelDraw() {
    if (!w3) return;
    W3().draw({ ox: rb.ox, oy: rb.oy, sk: s * st.zoom.k, zx: st.zoom.x, zy: st.zoom.y, rot: st.rot, pk: st.pk, lit: st.lit, tilt: TILT,
      dist: DIST, k: st.zoom.k, z0: PLANE, gone: !!st.gone });   // v0.85.0 A the same camera as proj; v0.87.43 the gem broken
  }
  // v0.49 the back (the bowl's side, its inner wall, the hub's side) changes only with the layout and the close-up: it is
  // drawn again only then (the canvas keeps its picture), not on every frame of a spin (backDirty)
  function frame(now) {
    raf = 0;
    if (!on) return;
    if (backDirty) { drawBack(); backDirty = false; }
    wheelDraw();   // v0.60 every frame asked for: it turns with the ring, lights the ball's pocket, follows the close-up
    if (drawFront(now)) ask();
  }
  function ask() { if (on && !raf) raf = requestAnimationFrame(frame); }

  // ---------- what ui.js calls
  function set(v) {
    v = !!v && !!window.WebGLRenderingContext;
    if (v && !attach()) v = false;
    on = v;
    w3 = on && !!wcv;
    // v0.49 the hub's move on the board, in board units (style.css body.b3d #wheelWrap). v0.85.0 the ring lies on the board's
    // plane itself: it no longer moves (--b3dz gone)
    document.body.style.setProperty('--b3hz', HUB_Y.toFixed(4));
    // v0.63 the board's squash and the upright words' stretch for TILT (style.css body.b3d). v0.85.0 the board is turned back
    // (--b3r) under the perspective instead of squashed; --b3s stays for the rules sized by it
    document.body.style.setProperty('--b3s', SIN.toFixed(4));
    document.body.style.setProperty('--b3u', (1 / SIN).toFixed(4));
    document.body.style.setProperty('--b3r', (90 - TILT) + 'deg');
    document.body.classList.toggle('b3d', on);
    document.body.classList.toggle('w3d', w3);   // v0.60 skin.css: the flat wheel's pictures go, its marks stay
    if (rb) { rb.cv.hidden = !on; rf.cv.hidden = !on; }
    if (wcv) wcv.hidden = !w3;
    if (rr) rr.cv.hidden = !on;
    roomKey = '';
    if (on) { B = 0; watch(); layout(); }
    else { freeAll(rb); freeAll(rf); TB = TF = null; }
    return on;
  }
  let rz = 0;
  const later = function () { clearTimeout(rz); rz = setTimeout(layout, 140); };
  window.addEventListener('resize', later);
  let ro = null;   // the board changes size with the window and the frame (ui.js fitZoom); the room with the frame (--dx)
  function watch() {
    if (!ro && window.ResizeObserver && board) { ro = new ResizeObserver(later); ro.observe(board); if (rr) ro.observe(rr.cv); }
  }
  window.I3B3D = {
    TILT: TILT, SIN: SIN,
    // v0.49 how far the ring moves down the board (board units) and the lip's inner radius: ui.js cuts the near pockets there.
    // v0.85.0 the lip's inner circle as it is seen on the floors' plane: SINK_Y farther up the board, LIP that big
    SINK_Y: SINK_Y, get LIP() { return LIP * grow(SINK); },
    get on() { return on; },
    get want() { return want; },
    // turn the depth on or off (설정 > 입체 판, kept in this browser); false when WebGL is missing
    enable: function (v) { want = !!v; try { localStorage.setItem(KEY, want ? '1' : '0'); } catch (e) { /* not kept */ } return set(want); },
    // after buildBoard: the ring's sizes in board units; a new board rebuilds the textures (the die follows the cell)
    geom: function (g) {
      const nd = Math.abs((g.rCell || st.rCell) - st.rCell) > 0.01 || Math.abs((g.bowlR || st.bowlR) - st.bowlR) > 0.01 ||
        Math.abs((g.rRim || st.rRim) - st.rRim) > 0.01 || Math.abs((g.lip || LIP0) - LIP) > 0.01;
      LIP = g.lip || LIP0; RING = g.ring || 0;   // v0.87.16 cv5 (ui.js ?cellv=5): the pockets' edge and the flat ring
      hubCut = null;
      Object.assign(st, g);
      if (!on && want) set(true);
      else if (on) { attach(); if (nd) rebuild(); wheelBuild(); layout(); }
    },
    layout: layout,
    // the dice on the cells, nearest the player last: [{ sq, f, k (v0.76 its kind: the body's tint), ghost, sel, hit, won }]
    dice: function (list) {
      const now = performance.now(), nw = {};
      list.forEach(function (d) { if (d.won) nw[d.sq] = wonAt[d.sq] || now; });
      wonAt = nw;
      st.dice = list; ask();
    },
    rot: function (deg) { if (st.rot !== deg) { st.rot = deg; ask(); } },
    ball: function (show, ang, r, lift, sq) {
      const b = st.ball; b.show = !!show; b.ang = ang; b.r = r; b.lift = lift || 0; b.sq = sq || 0;
      const S = st.streak;   // v0.87.12 where it has been, for its streak (only while ui.js has it on)
      if (S.on && b.show) { S.h.push({ t: performance.now(), ang: ang, r: r, lift: b.lift, sq: b.sq }); if (S.h.length > 24) S.h.shift(); }
      ask();
    },
    // v0.87.12 (T-1210-16) the running ball's streak in depth: 0 off (forgets where it was), 1 ivory, 2 gold (a big win coming)
    streak: function (mode) { const S = st.streak; mode = mode | 0; if (!mode) S.h.length = 0; if (S.on !== mode) { S.on = mode; ask(); } },
    // the close-up: k times round board point (x, y); k 1 puts it back
    zoom: function (k, x, y) { st.zoom.k = k; st.zoom.x = x || 0; st.zoom.y = y || 0; backDirty = true; ask(); },
    // v0.60 the wheel model: each pocket's kind (0 light, 1 dark, 2 gold, 3 jackpot; v0.76 4 coin, 5 re, 6 small jackpot) and
    // the pocket the running ball lights
    pockets: function (list) { if (list.join() !== st.pk.join()) { st.pk = list.slice(); ask(); } },
    // v0.87.43 (T-1211-19) the jackpot's gem broken (ui.js gemGone): its pocket shows the empty socket (wheel3d.js pJackGone)
    gemGone: function (on) { if (!!on !== !!st.gone) { st.gone = !!on; ask(); } },
    // v0.87.39 (T-1211-17) the colours of the ci-th placed die's range chips (CHIP), for its tray card's cell plate
    chipCol: function (ci) { const C = CHIP[ci % CHIP.length]; return { body: C.body, rim: C.rim, pip: C.pip }; },
    lit: function (sq) { if (st.lit !== sq) { st.lit = sq; ask(); } },
    get w3d() { return w3; },
    // v0.87.7 the cell-reading draft only (ui.js ?cellv=3): its frames ({ frames: [{ cells, lane, col, a }], onDraw } called
    // as the front canvas draws, so the plates follow the turning wheel and the close-up; null: none); a board point (x, y, z)
    // as #board's own units (0..100 across its box, like the canvases) and its depth w, null while the depth is off; the
    // rim's height; where the plates lie
    cv3: function (o) { st.cv3 = o || null; ask(); },
    bp: function (x, y, z) {
      if (!on) return null;
      const zm = st.zoom, k = zm.k, qx = k * (x - zm.x), qy = k * (y - zm.y), qz = k * (z - PLANE), w = (DIST - qy * COS - qz * SIN) / DIST;
      return [50 + qx / w, 50 + (qy * SIN - qz * COS) / w, w];
    },
    rimZ: rimZ,
    get geo() { return { lip: LIP, ring: RING, hub: HUB, rRim: st.rRim, rot: st.rot, n: st.n, p0: PL0, p1: PL1 }; }
  };
})();
