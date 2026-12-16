/* I-0003 game A gray box UI: the ring of numbered cells round the wheel, the wheel, the tray of dice, the cards,
   log, settings, a roulette ball on the track, and the win show (five tiers by how big a spin is against the average hit,
   beams to each die that paid, a climbing count, multiplier chips, banner, coins flying into the money).
   v0.27 (admin "구현 시작", 2026-12-04): debt payback (ten rounds of five spins, a debt at each round end), the growing wheel,
   one of three cards after a paid round.
   v0.28 (admin plan "베팅 시스템 변경", 2026-12-05; docs/dice-bet.md): dice replace the chess pieces. Each round dice are
   rolled into the tray; up to S.slots of them go on the wheel. A die on cell a covers f cells (its pips) with a in the middle (v0.29);
   lower pips pay more, a cell covered by several dice pays their sum x (1 + 0.25 per extra die). Odel's jackpot cell holds a
   growing pot that a covered jackpot cell pays (times the same overlap multiplier). No king, moves or stars.
   v0.30 (admin "초안대로 넣기"): each character's ability again (tile, pick card, 리라's flip button and F, day / night cells,
   로카's last spin on the spin button); the rules are core.js.
   v0.31 (admin, 2026-12-07): the jackpot is this round's debt and no longer grows (no coin toss after a miss); a die on the
   wheel carries its own money in the tray's gold coin and the cells show no sums.
   v0.32 (admin, 2026-12-07, "A로 해줘"): the cells are the roulette. The number wheel in the middle is gone; the ball runs
   round over the cells (lighting each one it crosses) and settles just inside the drawn cell. The middle keeps the centre circle.
   v0.32.1 (admin "이전의 룰렛칸처럼"): the cells' pockets join into one ring of slices (light / dark, the number at the outer
   edge, frets between them) like the old wheel; the upright square in each slice keeps the die and the tags.
   v0.33 (admin "실제 룰렛처럼 룰렛판도 움직이게, 공은 이리저리"): the ring of cells turns while the ball runs (one turn
   clockwise, slowing to a stop with every cell back home); the ball runs the other way round the outer edge, drops inward
   with a kick or two, hops between pockets and rides its pocket round until the ring stops.
   v0.33.1 (admin "속도는 더 빠르게, 총 돌아가는 시간은 더 길게"): 4.2 s spins; the ring and the ball run about twice as fast.
   v0.34 (admin "부채 연출 중에 공이 튀는 쪽을 클로즈업, 아슬아슬하게 슬로우 모션"): with the stage's notice (the fans) the board
   closes in on the ball and its hops play in slow motion; the ball pops out into a neighbour with the other outcome and back.
   v0.35 (admin "카드 고르기의 칸이 일렬이라 무슨 칸인지 모르겠다"): the card box shows the wheel as a small roulette; a card
   grows its cells in as red slices.
   v0.36 (admin "모바일도 똑같은 가로 화면으로"): a touch screen is landscape only and gets the PC layout (index.html's head):
   fitZoom widens the frame, the tray and the text on a phone, fitOvTouch zooms the boxes, a card is armed by a first tap.
   v0.37 (admin "판에서는 당첨 없이 칸마다 골드 아이콘과 숫자로만"): every paying cell shows what it pays as coin + number.
   v0.38 (admin "카지노 룰렛처럼 공이 도는 판 · 숫자칸 · 도착칸 3구조, 판 크기 그대로"): a still wooden track (#bowl) round the
   ring with gold diamonds; the ball runs round its groove and drops in from a side; a gold line parts each pocket's number.
   v0.39 (admin "트랙 2배, 공이 더 자유롭게, 속도감"): the track is twice as wide; the ball roams across the groove (high when
   fast, wobbling lower as it slows, two skips), knocks off a diamond and one or two more kicks on the drop, runs a third
   faster (ring 5 turns, ball 13) and draws a fading streak behind it.
   v0.40 (admin "놓을 자리와 남은 스핀이 눈에 잘 안 띈다"): the slots are die sockets (empty = dashed gold, filled = the die's
   face, the next one pulses while a die is in hand, gold when full); the hub shows the spins left as a big gold number over
   thick dots, a dot pops off as a spin starts, the last spin turns it red with 마지막 pulsing.
   v0.41 (admin "받침 칸 위에 짧은 문구, 주사위 2/3"): the label 주사위 2/3 over the die sockets.
   v0.42 (admin "대사가 잘리지 않게, 줄바꿈이 어색하지 않게, 쌍둥이는 이름과 대사가 구분되게"): no line cut, the bubbles grow
   up; Korean-aware line breaks (glue · sayHtml); the twins' names are colour chips, one row per voice.
   v0.43 (admin "전부 고쳐줘", the UI review's 19 points): one word per thing (휠 · 당첨 · 게임 오버 · 도는 중 · 낮/밤 칸 ·
   당첨 🪙), the help rules match the engine, 반말 messages, "·" lists break between items (dotHtml), the jackpot tag steps
   off its cell's number, six dice or a three-digit payout stack the tray stamp, larger phone text, the seed in the record.
   v0.44 (admin "대사와 말투가 유치하지 않게 전면 수정", "오델과 캐릭터가 서로 대화하는 느낌으로"): talk is an exchange: Odel
   speaks, the character answers her 1.3 s later; the old line is hushed when she starts and both when the wheel spins; an
   ordinary hit or miss talks 45% of the time; each round opens with its own pair (roundAt / roundBy); Odel's greeting and
   farewell by character (startBy / byeBy).
   v0.45 (admin "공이 굴러갈 때 공을 인식하기 어려움, 공의 크기를 키운다던지"): the ball x1.4, whiter, with a dark outline, a
   shadow under it (further off as it hops) and a warm halo; a brighter tail. Where the band between the centre's rim and a
   diagonal cell is too narrow for it (14 and 16 cells), the ball rests leaning on the rim.
   v0.46 (admin "배경, 주사위, 룰렛 등은 스프라이트 스태킹으로 입체적으로" -> test page -> "매끈(먹선)으로" -> "A 단계적으로"):
   입체 판 step 1. The board is seen at 52 degrees (style.css body.b3d) and board3d.js (window.I3B3D) draws the bowl's side, the
   dice and the ball as piles of layers; this file tells it the ring's sizes, the dice, the turn, the ball and the close-up.
   zoomTo turns round the board's centre now. 설정 > 입체 판 turns it off (kept in this browser).
   v0.70.0 (admin "공이 … 실제 물리적으로 자연스럽게", "조금더 천천히 멈췄으면"): the ball's run is a physics simulation
   (src/ballsim.js) played back by rollBall; 5.4 s spins whose ring brake eases off at the end (RING_P).
   v0.71.0 (admin "룰렛에서 칸이나 다른 이펙트들이 반투명하게 보이는건 수정"): render tells the wheel model each pocket's pay
   warmth and day / night too (the pk codes), so the model paints its floors and the see-through washes go.
   v0.72.0 (admin "주사위 베팅시 저 파란줄이 룰렛을 뚫고 나와", "고무나 플라스틱처럼 통통"): the dice-cover count goes to the
   model too (the band by the hub, painted on its floor), and the ball's landing squash to the board in depth.
   v0.73.0 (admin "더 많이 튕기다가 천천히 멈췄으면"): 6.2 s spins (RING_P 3.1) for the ball's longer hops.
   Rules live in core.js (window.I3); this file only draws and forwards clicks. Effects come from fx.js (window.I3FX). */
(function () {
  'use strict';
  const I3 = window.I3, D = window.I3DATA, MUSIC = window.I3MUSIC;
  // v0.76 the special cells' colours (data.js CELLS): their marks on the wheel, the service cards, the show's words
  const CELL_C = {};
  D.CELLS.forEach(function (c) { CELL_C[c.id] = c.color; });
  const PK_SP = { coin: 4, re: 5, sj: 6 };   // their pocket floors in the wheel model (wheel3d.js POCKET; 금 칸 is 2)
  // v0.87.7 (T-1210-13, docs/cell-readability-plan.md 3판) the cell-reading draft: only with ?cellv=3 (tools/cell-review.html);
  // the game stays as it is till the admin picks. One job for each part of the wheel:
  // - the pink rim: a name plate in front of each cell (cv3Plates): its kind by the plate's colour and a small sign, its money
  //   in the middle only when it pays, its number small and faint at the outer edge;
  // - the floor: covered cells warm, the others sunk once a die is down (the pocket codes);
  // - a die's range: a thin light frame round its cells and their plates (board3d.js cv3Items);
  // - the hub: what is pointed at (cv3Hub): a cell's money and how it is made, a die's money and how many cells it covers.
  // cv3Opt: the frames one warm white ('one') or a colour a die ('each'); the hub's words on its top ('top') or round its
  // rim ('ring')
  // v0.87.10 (T-1210-15) the range drafts: ?cellv=4 is all of the above but the frames, a die's range told instead by chips
  // (range=chip: a chip a covering die on every cell it covers, the die standing on its own) or by its pips spread as light
  // (range=pip), board3d.js rangeItems; range=frame keeps the frames, to compare. The real die stays alone on its cell
  // v0.87.16 (T-1210-17, docs/cell-readability-plan.md 5) the new wheel: ?cellv=5 is the chips of ?cellv=4 (range=chip) on a
  // wheel drawn anew, outside in: the ball's track, a number ring (each cell's number and its special sign), a payout band
  // (what each cell pays: 2-1's money rule), the pockets (their floors' light, their pictures, the chips, the real dice) and
  // a hub of 20 that tells what is pointed at (cv3Hub 'front'). Drawing only (5-4): the ball's simulation keeps its radii
  // (lip 49.7, hub 26); the hub, the pockets, the dice, the chips, the ball and the close-up are drawn where cv5R puts them
  // (board3d.js RING, wheel3d.js ringR). A die put down deals its chips out to its cells (board3d.js dealOf)
  // v0.87.21 (T-1210-17, admin 12-11 picked 2판 (나)) the new wheel is the game's: on with no ?cellv. ?cellv=0 (or any other
  // number) brings the old wheel back, to compare or to go back; ?cellv=3 · 4 the drafts as before
  const CVQ = (/[?&]cellv=(\d)(&|$)/.exec(location.search) || [])[1];
  const CV5 = !CVQ || CVQ === '5';
  const CV4 = CV5 || CVQ === '4';
  const CV3 = CV4 || CVQ === '3';
  const CV3_COL = [[64, 226, 210], [255, 178, 52], [255, 84, 204], [150, 232, 84], [112, 162, 255], [255, 120, 84]], CV3_WHITE = [255, 238, 206];
  // (v0.87.20 cv5 2판 dir: the painted words' way, cv5Place; v0.87.21 'out' (나) the game's, numdir=in (가) kept to compare)
  const cv3Opt = { col: 'one', hub: CV5 ? 'front' : 'top', range: CV5 ? 'chip' : CV4 ? ((/[?&]range=(chip|pip|frame)(&|$)/.exec(location.search) || [])[1] || 'chip') : 'frame',
    dir: ((/[?&]numdir=(in|out)(&|$)/.exec(location.search) || [])[1] || 'out') };
  const cv4Born = {};   // a die's place and face (sq:f) and when it took them: its pips fly out then
  if (CV3) {   // its look: cellv3.css (v0.87.21 index.html loads it for every page; its rules ask for these classes)
    document.body.classList.add('cv3');
    if (CV5) document.body.classList.add('cv5');
  }
  // the new wheel's drawing radii (board units): the pockets from CV5_HUB to CV5_LIP, the ring and the band from there to the
  // simulation's lip (49.7). cv5R: a radius of the simulation (the ball, a pocket's spot, the close-up) where it is drawn: the
  // floor squeezed in (hub to lip), the lip's last CV5_CROSS units stretched over the ring (the ball crosses it quickly as it
  // drops), the track as it is
  // v0.87.20 (T-1210-17 2판, admin 12-11: the number ring and the money band too small, make them bigger even if the whole
  // wheel has to grow; docs/STATUS.md) the band and the ring much wider (cv5Place: CV5_BAND, CV5_NUM, out from the lip) and the wheel
  // bigger round them: the hub, the pockets, the dice, the chips and the ball keep their size; all from the simulation's lip
  // out (the ball's track, the apron and its deflectors, the bowl's rim) is drawn CV5_SHIFT farther out. CV5_RING: the flat
  // ring's outer edge (board3d.js RING, wheel3d.js ringR)
  const CV5_HUB = 20, CV5_LIP = 42.5, SIM_LIP = 49.7, CV5_CROSS = 1.3;
  const CV5_BAND = [0.45, 10.7], CV5_NUM = [11.0, 17.2];
  const CV5_RING = CV5_LIP + CV5_NUM[1] + 0.3, CV5_SHIFT = CV5_RING - SIM_LIP;
  function cv5R(r) {
    const o = SIM_LIP + CV5_CROSS;
    if (r >= o) return r + CV5_SHIFT;
    if (r >= SIM_LIP) return CV5_LIP + (r - SIM_LIP) * (o + CV5_SHIFT - CV5_LIP) / CV5_CROSS;
    if (r >= R_RIM) return CV5_HUB + (r - R_RIM) * (CV5_LIP - CV5_HUB) / (SIM_LIP - R_RIM);
    return r * CV5_HUB / R_RIM;
  }
  const $ = function (id) { return document.getElementById(id); };
  const NS = 'http://www.w3.org/2000/svg';
  let STEP = 360 / 24;    // degrees per wheel pocket (360 / wheel length: cells plus Odell's pockets)
  const SPIN_MS = 6200;   // rotor and ball, start to stop (v0.33.1 admin "총 돌아가는 시간은 더 길게": was 2400)
  // v0.70.0 (admin "룰렛의 회전속도는 괜찮은데 조금더 천천히 멈췄으면 좋겠어 지금은 빠르게 돌다가 확 멈추는 느낌이 강해"): 5.4 s
  // (was 4.2) and the ring's brake eases off as it slows (1 - (1 - u)^2.7, was a power of 2: an even brake to a dead stop).
  // It starts as fast as before (2.7 / 5.4 = 2 / 4.2 nearly) and glides the last second
  // v0.73.0 (admin "아슬아슬한 맛이있게 더 많이 튕기다가 천천히 멈췄으면"): 6.2 s and a power of 3.1, the same start (3.1 / 6.2 =
  // 2.7 / 5.4) and a longer glide, so the ball has about two seconds to hop from pocket to pocket (src/ballsim.js)
  const RING_P = 3.1;
  function ringE(u) { return 1 - Math.pow(1 - Math.min(1, Math.max(0, u)), RING_P); }
  const REDUCE = !!(window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches);   // v0.34 no close-up or slow motion
  // v0.32 (admin "the roulette is what matters, but the ring of cells shrank it and the ball is hardly seen"): the number
  // wheel in the middle is gone and the ball runs over the cells themselves (#ballLayer over #board, board units -50..50).
  // buildBoard sets these from the ring: the track through the cells' centres, a cell's side, the ball, the centre's rim.
  let R_TRACK = 40, R_CELL = 14, R_BALL = 1.7, R_RIM = 26;
  // v0.39 the bowl (board units): the groove's inner and outer edge for the ball's centre (v0.33 R_OUT was one line round the
  // ring's edge, v0.38 one line round the groove) and the diamonds' ring
  let R_LO = 56, R_HI = 59.5, R_DIA = 52;
  const BALL_HALO = 1.75, BALL_SHADE = 1.2;   // v0.45 the light and the shadow round the ball (shares of its radius)
  const RIM = 150, HUB = 132;   // the centre circle in #wheel's units (-170..170): the wooden rim with a stud per cell, the hub
  const WI = 0.0055;            // v0.32.1 a pocket's rim (share of the board): two neighbours' rims make the fret between them
  const TRK = 0.14;             // v0.38 the ball's track (#bowl): this share of the board past the ring's edge, each side (v0.39 x2)
  const DV = 1.15;              // v0.59 a brass divider's width (art/wheel/divider.webp), % of the board

  let S = null;           // game state from core
  let A = null;           // analysis of the current state (made in render; hover only redraws)
  let selId = 0;          // v0.28 the die picked in the tray (or on the wheel): the next cell clicked takes it
  let hoverSq = null;     // board square under the mouse
  let hoverBag = -1;      // v0.27.2 tray die under the mouse (index): a placed die lights the cells it covers
  let busy = false;       // wheel turning
  let wheelRot = 0;
  let ballAng = 0;        // ball angle on screen, degrees clockwise from the top
  let ballR = R_TRACK;    // ball distance from the centre
  let litSq = -1;         // v0.32 the cell the ball is running over (lit while the wheel turns)
  let ballLift = 0;       // v0.33 how high the ball is off the ring while it hops (0..1): drawn a little bigger
  let ballSq = 0;         // v0.72.0 the landing's squash (src/ballsim.js S.sq), for the ball in depth
  let anim = true;
  let lastOpt = {};       // settings of the current run (new run keeps them, new seed)
  let wonFlash = null;    // ids to pop once (won)
  let picking = false;    // v0.12 the character picker is open (a new run waits for a pick). v0.86.0: not playing at the table
                          // (the title or the select screen is up: scr !== 'game')
  // v0.86.0 (T-1210-08) which screen: 'title' | 'select' | 'game' (src/flow.js); scrMove: a change of screen is playing
  let scr = 'title', scrMove = false;
  let drawerOpen = false; // v0.15.1 desktop: the info drawer is open over the board (not kept: every load starts closed)
  const FX = window.I3FX || null;
  const B3D = window.I3B3D || null;   // v0.46 the board in depth (board3d.js); its .on is false without WebGL or with 입체 판 off
  // v0.87.42 (T-1211-21) a picture's address with its hash, as the style sheets have it (src/artv.js, tools/art-stamp.py)
  const AU = window.I3ART ? I3ART.url : function (p) { return p; };
  const askLater = window.I3LATER ? I3LATER.run : function (f) { f(); };   // v0.88.0 pictures the title does not need wait (src/later.js)
  const STAND = window.I3STAND || null;   // v0.48 the character stands' moods and motion (stand.js)
  let show = null;        // the win show in progress: { big, timers[] } (null when none)
  let moneyShown = null;  // money the HUD shows while coins are still flying (null = S.money)
  let lastTier = 0;       // tier of the last spin's win, for the colour of the result number
  // v0.87.49 (T-1211-26) ?dev=1 in the address: the developer's drawer (the old settings) and the cheat row. Without it the
  // player has the settings pop-up alone (stBuild, settings.css), and 돌리기 연출, 정산 확대 and 입체 판 stay on
  // v0.88.1 a packed copy (tools/pack.py puts window.I3BUNDLE = 1 in its index.html) never opens the drawer or the cheats
  const DEV = !window.I3BUNDLE && /[?&]dev=1(?:&|$)/.test(location.search);
  let stMode = '';        // v0.87.49 the settings pop-up: '' shut, 'game' or 'title' (no log, help or back to the title there)
  let cheatOn = false;    // v0.20.1 the cheat row over 돌리기 (settings, kept in this browser). v0.27.2 off unless turned on.
                          // v0.87.49 only with ?dev=1, and then on unless turned off in the drawer
  try { cheatOn = DEV && localStorage.getItem('i3a.cheat') !== '0'; } catch (e) { cheatOn = DEV; }
  let wheelKey = '';      // v0.27 'w12': how many cells the wheel was built for
  // v0.23.3 what Odel remembers between runs (docs/char-personality.md 4-2), kept in this browser ('i3a.odel').
  // Presentation only: S and the seed never read it. Read once at load; without storage it lasts until the page closes.
  //   sits   runs started (with a character)        overs  game overs in all
  //   losses game overs in a row (a goal resets it; a game over after the goal does not add one)
  //   best   the furthest repayment day reached     end    how the last run ended: 'over', 'goal' or '' (left or going)
  //   char   the last run's character
  //   jacks  jackpots won in all (v0.28.1: the "덮으면 잭팟!" hint stops after the first)
  //   told   runs in which Odel explained the jackpot cell (v0.28.1: she does it in the first three)
  const MEMO_KEY = 'i3a.odel';
  const memo = { v: 1, sits: 0, overs: 0, losses: 0, best: 0, end: '', char: '', jacks: 0, told: 0 };
  try {
    const o = JSON.parse(localStorage.getItem(MEMO_KEY) || 'null');
    if (o && o.v === 1) {
      ['sits', 'overs', 'losses', 'best', 'jacks', 'told'].forEach(function (k) { if (Number.isFinite(o[k]) && o[k] >= 0) memo[k] = Math.floor(o[k]); });
      if (o.end === 'over' || o.end === 'goal') memo.end = o.end;
      if (typeof o.char === 'string' && D.CHAR[o.char]) memo.char = o.char;
    }
  } catch (e) { /* not kept: a first visit */ }
  function memoSave() { try { localStorage.setItem(MEMO_KEY, JSON.stringify(memo)); } catch (e) { /* not kept */ } }
  // v0.23.3 the talk of this run (start() makes it new): best0 is the best before this run; the rest stops a line from
  // coming back too often (a day is S.round)
  let run = newRunTalk();
  function newRunTalk() {
    return { best0: memo.best, missRun: 0, winRun: 0, missDay: 0, hotDay: 0, sellDay: 0, idleDay: 0, dangerDay: 0,
      bestSaid: false, wall: false, rrKey: '', rr: 0 };
  }
  // win tiers by won / average hit (the average hit is evWin / hitChance before the spin)
  // v0.82.0 (flipbook plan 2: tiers are not told by colour) one gold light for all; a tier is how far the light reaches (runShow)
  const TIER = [
    { c: '#f2d79a', coins: 3 },
    { c: '#f2d79a', coins: 5 },
    { c: '#f2d79a', coins: 9, name: '횡재!', shake: 4 },
    { c: '#f2d79a', coins: 13, name: '떼돈!', shake: 7 },
    { c: '#f2d79a', coins: 18, name: '돈벼락!', shake: 10 }   // v0.28 '잭팟!' is Odel's jackpot cell now
  ];
  const cells = [];
  const parts = [];

  // the ring (pieces stand on numbered cells round the wheel; cell sq is number sq + 1)
  let boardKey = '';      // 'r12': which ring the cells were built for
  function ringNow() { return true; }
  function nSq() { return S ? I3.nOf(S) : D.CFG.N0; }
  function darkSq(sq) { return S ? I3.darkAt(S, sq) : sq % 2 === 1; }   // even number = dark
  function restRot() { return 0; }   // the wheel stays still so wedge k sits by cell k

  // v0.28 dice: f = pips 1..6. dieName '3눈', dieTxt '⚂ 3눈' (text places), dieHtml a drawn die (3x3 pip grid)
  const PIPS = [[], [4], [0, 8], [0, 4, 8], [0, 2, 6, 8], [0, 2, 4, 6, 8], [0, 2, 3, 5, 6, 8]];
  function dieName(f) { return f + '눈'; }
  function dieTxt(f) { return D.FACES[f] + ' ' + dieName(f); }
  function dieHtml(f, cls) {
    let h = '';
    for (let i = 0; i < 9; i++) h += PIPS[f].indexOf(i) >= 0 ? '<i></i>' : '<b></b>';
    return '<span class="die f' + f + (cls ? ' ' + cls : '') + '" aria-label="' + dieName(f) + '">' + h + '</span>';
  }
  // ---- v0.75 the dice bag (core.js S.own; data.js DICE). No new art: a kind tints the die art (skin.css .kd-*) and has a
  // mark. v0.76.1 (admin: "주사위 옆에 눈이 보이는 부분은 모두 불필요") no face strip or grid any more: the tray shows the die and
  // the face it rolled, the zoom · the bag window · the service card its name and one short effect line (dieFx, dieMod).
  // v0.78.0 style E: each kind has its own drawn die (skin.css .die.kd-<kind>.f<n>, art/e/dice), so the letter mark is gone;
  // kindMark stays as the one place that would put it back
  function kindCls(k) { return k && k !== 'base' ? 'kd-' + k : ''; }
  // v0.87.33 (T-1211-14 step 2, admin 12-11 "A + 눈으로", docs/art-dice-1211.md 6) a die drawn as a thing (the tray, the bag
  // window and the shop's, the service card, the zoom, the start deck): the art lead's three-face cube (skin.css .die.d3,
  // art/e/dice/3f), rolled = the face it shows in front, else (.idle) the kind's not-rolled picture. The small count marks
  // (the cover chip, the sockets, a face card's number) stay dieHtml's one face. v0.87.34 the dice Odel throws are d3 too
  function die3(f, k, cls, rolled) { return dieHtml(f, 'd3' + (rolled ? '' : ' idle') + (cls ? ' ' + cls : '') + (kindCls(k) ? ' ' + kindCls(k) : '')); }
  // v0.87.35 (T-1211-14 follow-up) the three-face pictures load once the page has: a thrown die tumbles through its faces 65
  // ms apart, and one still coming would blink empty. The files of skin.css .d3; kept so they stay decoded. v0.87.38 (art
  // A-1211-08) every kind has all six faces (a face card's too), so all of them: 1~6 and the idle picture (none for fixed),
  // the 55 files of art/e/dice/3f (430 KB)
  const DIE3_ART = [];
  function preloadDie3() {
    if (DIE3_ART.length) return;
    D.DICE.forEach(function (kd) {
      [1, 2, 3, 4, 5, 6].concat(kd.faces ? ['idle'] : []).forEach(function (f) { const im = new Image(); im.src = AU('art/e/dice/3f/' + kd.id + '_' + f + '.webp'); DIE3_ART.push(im); });
    });
  }
  // v0.88.0 not before the title is left (or 4 s), window.I3LATER (src/later.js)
  askLater(preloadDie3);
  // v0.87.36 (T-1211-15, admin 12-11 "주사위 아래에 주사위 이름은 노출되게") the tray card's name under its die, in the kind's
  // colour as the zoom's; ' 주사위' in its own span, which skin.css hides where the card is too narrow (five dice or more)
  function kindMark(k) {
    const kd = I3.kindOf(k), n = kd.name, s = n.replace(/ 주사위$/, '');
    return '<span class="zN kN" style="--zc:' + kd.color + '">' + esc(s) + (s !== n ? '<span class="kNs"> 주사위</span>' : '') + '</span>';
  }
  // a fixed die's number (the face most of its faces show: a face card may have changed one)
  function fixedN(faces) {
    const n = {};
    let best = faces[0];
    faces.forEach(function (f) { n[f] = (n[f] || 0) + 1; if (n[f] > n[best]) best = f; });
    return best;
  }
  // the faces a die of kind k comes with (a fixed die: its number six times)
  function kindFaces(k, faces) {
    if (k === 'fixed') { const n = fixedN(faces || [6]); return [n, n, n, n, n, n]; }
    return I3.kindOf(k).faces || [1, 2, 3, 4, 5, 6];
  }
  // its effect in one short line ("1~6 눈 등장", "늘 4눈")
  function dieFx(k, faces) { return I3.kindOf(k).text.replace('{n}', k === 'fixed' ? fixedN(faces || [6]) : ''); }
  // what Odel's face cards changed on it, short: "면 1 → 6" (the faces it lost → the ones it got), '' when nothing
  function dieMod(k, faces) {
    if (!faces) return '';
    const cnt = [0, 0, 0, 0, 0, 0, 0], lost = [], got = [];
    kindFaces(k, faces).forEach(function (f) { cnt[f]++; });
    faces.forEach(function (f) { cnt[f]--; });
    for (let f = 1; f <= 6; f++) {
      for (let i = 0; i < cnt[f]; i++) lost.push(f);
      for (let i = 0; i < -cnt[f]; i++) got.push(f);
    }
    return got.length ? '면 ' + lost.join('·') + ' → ' + got.join('·') : '';
  }
  // the chance that a die from the bag shows f (the bag's dice on average; 단골 눈 weights w)
  function bagChance(f, w) {
    if (!S.own || !S.own.length) return I3.chanceOf(S, f, w);
    return S.own.reduce(function (s, d) { return s + I3.chanceOf(S, f, w, d.faces); }, 0) / S.own.length;
  }
  function pct(x) { return (Math.round(x * 1000) / 10) + '%'; }
  function sgn(n) { return (n > 0 ? '+' : '') + n; }
  function r1(n) { return Math.round(n * 10) / 10; }
  function evTxt(n) { return n > 0 && n < 0.1 ? n.toFixed(2) : String(r1(n)); } // small expected values keep two decimals instead of showing 0
  function r2(n) { return Math.round(n * 100) / 100; }
  // v0.10 square heat 1..4 from a square's number against the biggest one on the board (0 = pays nothing)
  function heatOf(v, max) {
    if (!(v > 0) || !(max > 0)) return 0;
    const r = v / max;
    return r >= 0.9 ? 4 : r >= 0.6 ? 3 : r >= 0.3 ? 2 : 1;
  }
  function mod(a, n) { return ((a % n) + n) % n; }
  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  // "1눈 +113 · 3눈 +30 외 1" for a spin's hits with what each paid (the compact result line)
  function hitsTxt(e, max) {
    const a = e.hits.map(function (h) { return dieName(h.f) + ' +' + h.amt; });
    if (max && a.length > max) return a.slice(0, max).join(' · ') + ' 외 ' + (a.length - max);
    return a.join(' · ');
  }
  function debtNow() { return I3.debtOf(S); }
  function multTxt(m) { return '×' + (Math.round(m * 100) / 100); }
  // v0.43 (admin "전부 고쳐줘") one line for "too late to change" everywhere (it had four wordings, some 한다체), one for spinning
  const LATE = '첫 스핀 뒤엔 못 바꿔', SPINNING = '도는 중…';
  // the cells a placed die covers now (its own cell first)
  function aimSet(p) { return p && p.sq >= 0 ? I3.aimOf(S, p) : []; }
  function pctR(x) { return Math.round(x * 100) + '%'; }
  // v0.77 a die's ★ (decision A: ★ x2 · ★★ x3): the marks, and the short effect line ("★ 당첨 ×2")
  function starMarks(st) { return st > 0 ? '★'.repeat(st) : ''; }
  // v0.83.0 the ★ marks inside a line, as the star pictures (skin.css .stI; the letters stay for the screen reader)
  function starPic(st, cls) { return st > 0 ? '<i class="stI st' + st + (cls ? ' ' + cls : '') + '">' + starMarks(st) + '</i>' : ''; }
  function starTxt(st) { return st > 0 ? starMarks(st) + ' 당첨 ×' + (1 + st) : ''; }
  // the rule cards and type cards held, as [{ r, n }] in data order
  function heldRules() {
    return D.RULES.filter(function (r) { return S.held[r.id] > 0; }).map(function (r) { return { r: r, n: S.held[r.id] }; });
  }
  function button(html, why, fn, cls) {
    const b = document.createElement('button');
    b.type = 'button';
    b.innerHTML = html;
    if (cls) b.className = cls;
    if (why) { b.disabled = true; b.dataset.tip = '⛔ ' + why; }   // v0.27.2 a text button's tip is only why it is off
    b.addEventListener('click', fn);
    return b;
  }

  let toastT = 0;
  function toast(msg) {
    const t = $('toast');
    t.textContent = msg;
    t.classList.add('on');
    clearTimeout(toastT);
    toastT = setTimeout(function () { t.classList.remove('on'); }, Math.min(4500, 1900 + 40 * msg.length));
  }

  // ---------- v0.12.1 character voice, v0.13 stage (presentation only: nothing here touches S or the game RNG)
  // signature colours as CSS variables for a card, portrait, speech box or quote
  function charVars(c) { return '--cc:' + c.color + ';--cc2:' + c.color2; }
  // a line as HTML: '\n' starts the next voice; a short 'name: ' at the start is bolded as the speaker,
  // and a line with no speaker gets the character's name in front (not when bare: the speech box has a name tag)
  // v0.42 (admin "대사가 잘리지 않게, 줄바꿈이 어색하지 않게, 쌍둥이는 이름과 대사가 구분되게"): two voices are one row each
  // (.vRow), the speaker a small chip in their own colour (data.js voices) with the words hanging beside it.
  // Korean line breaks: glue puts no-break spaces (NB) so a line never ends on a one-syllable word (그 · 한 · 센 · 제 …: it goes
  // with the word after it) and never starts on a bound word (거 · 건 · 수 · 쪽 · 때 …, 님, 말다 after -지, an auxiliary verb
  // after -어/-아: 보다 · 두다 · 주다 · 드리다 …: it stays with the word before it); a number stays with its word, ' & ' inside
  // a name. sayHtml then makes each sentence and comma clause a box (.sen) that wraps on its own (balanced), so a line breaks
  // between sentences and after commas first
  const NB = String.fromCharCode(160), BOUND = '거건걸게것수줄데뿐듯척쪽때땐';
  function glue(s) {
    return String(s)
      .replace(new RegExp(' (?=[' + BOUND + '](?=[\\s.,!?…~]|$))', 'g'), NB)
      .replace(/ (?=님)/g, NB)
      .replace(/(?<=지) (?=[말마])/g, NB)
      .replace(/(?<=[어아해여워와줘춰려켜쳐펴겨]) (?=(?:보|봐|봤|둘|둔|둬|뒀|두|줄|줘|주|드|놓|버)[가-힣]*)/g, NB)
      .replace(/(?<=^|\s)([가-힣]|\d[\d,.]*) (?=\S)/g, function (m, w) { return BOUND.indexOf(w) >= 0 ? m : w + NB; })
      .replace(/ & /g, NB + '&' + NB);
  }
  function sayHtml(s) {
    // a short call before a comma (자, · 봐, · 언니,) stays glued to what follows, and so does a short tail after one (…, 늘.).
    // v0.43 a comma clause and the clause after it that fit one line together (14 syllables) are one box with the two as
    // boxes inside: on one line when there is room, else broken at the comma ("넘겼네. / 이 집 사람들, 다 친절하다." where it
    // read "넘겼네. 이 집 사람들, / 다 친절하다.", and "괜찮아, 뒷면도 / 길은 길이야." is now one line or broken at the comma)
    const hl = function (p) { return (p.match(/[가-힣]/g) || []).length; }, parts = [];
    glue(s).split(/(?<=[.!?…」~,])\s+(?=\S)/).forEach(function (p) {
      const g = parts[parts.length - 1], last = g && g[g.length - 1];
      if (last && /,$/.test(last) && (hl(last) <= 2 || hl(p) <= 2)) g[g.length - 1] = last + ' ' + p;
      else if (last && /,$/.test(last) && hl(g.join('')) + hl(p) <= 14) g.push(p);
      else parts.push([p]);
    });
    const box = function (t) { return '<span class="sen">' + esc(t) + '</span>'; };
    if (parts.length < 2 && parts[0].length < 2) return esc(parts[0][0]);
    return parts.map(function (g) { return g.length < 2 ? box(g[0]) : '<span class="sen">' + g.map(box).join(' ') + '</span>'; }).join(' ');
  }
  // v0.43 a "·" list (abilities, cards, tips): each piece is a box that keeps together, so a line breaks at a "·" first and
  // never starts with one ("홀수 라운드 밝은 / 칸 · 짝수" read badly)
  function dotHtml(s) {
    const ps = String(s).split(' · ');
    if (ps.length < 2) return esc(glue(ps[0]));
    return ps.map(function (p, i) { return '<span class="dch">' + esc(glue(p)) + (i < ps.length - 1 ? ' ·' : '') + '</span>'; }).join(' ');
  }
  function lineHtml(c, line, bare) {
    const re = /^(\S{1,4}): (.*)$/, src = String(line).split('\n');
    const named = src.some(function (row) { return re.test(row); });
    const rows = src.map(function (row) {
      const m = re.exec(row);
      if (!named) return sayHtml(row);
      if (!m) return '<span class="vRow"><span class="vTx">' + sayHtml(row) + '</span></span>';
      const vc = c && c.voices && c.voices[m[1]];
      return '<span class="vRow"' + (vc ? ' style="--vc:' + vc + '"' : '') + '><b class="who">' + esc(m[1]) + '</b><span class="vTx">' + sayHtml(m[2]) + '</span></span>';
    });
    return (named || bare ? '' : '<b class="who">' + esc(c.name) + '</b> ') + rows.map(function (r, i) { return (!named && i ? '<br>' : '') + r; }).join('');
  }
  // {name}-style slots in a line (filled before lineHtml escapes it; an unknown slot stays as written)
  function fill(line, v) {
    return String(line).replace(/\{(\w+)\}/g, function (m, k) { return v && v[k] !== undefined ? String(v[k]) : m; });
  }
  // v0.13 two speech boxes on the stage: the dealer (npc, left) and the player's character (me, right).
  // A line stays until the next one; a lower-priority line does not replace a higher one for SAY_GAP ms,
  // so a buy right after a jackpot does not bury it. pri: 1 small talk, 2 notable, 3 big moment.
  const SAY_GAP = 2600;
  const talk = { npc: { at: -1e9, pri: 0 }, me: { at: -1e9, pri: 0 } };
  let stageKey = null, talkKey = null;
  // raw (v0.19.2): one given line instead of the c.lines[key] list (a character's bossBy answer)
  // v0.23.2 the round line after repayment day vars.day comes from c.roundBy when the character has one (data.js)
  // v0.44 force: a reply in an exchange (below) is said whatever the gap; a spoken bubble comes back from quiet
  function speak(who, key, vars, pri, raw, force) {
    const c = who === 'npc' ? D.NPC : (S && I3.charOf(S));
    const el = $(who === 'npc' ? 'npcSay' : 'mySay');
    if (!raw && key === 'round' && c && c.roundBy && vars && vars.day) raw = roundByLine(c.roundBy, vars.day);
    // v0.87.56 a scene_<k> key is one of Odel's scene pools (data.js NPC.scene, sceneSay below), picked as a line key is
    const l = raw ? [raw] : who === 'npc' && /^scene_/.test(key) ? D.NPC.scene && D.NPC.scene[key.slice(6)] : c && c.lines && c.lines[key];
    const out = el && el.querySelector('.tLine');
    if (!out || !l || !l.length) return false;
    if (tb && tb.lock && !force) return false;   // v0.87.61 the tutorial board's wish and scenes: only its own lines
    const st = talk[who], now = Date.now();
    pri = pri || 1;
    if (!force && pri < st.pri && now - st.at < SAY_GAP) return false;
    st.at = now; st.pri = pri;
    // UI dice; v0.23.3 not the line the bubble shows now (a streak of misses no longer repeats one line)
    let i = Math.floor(Math.random() * l.length);
    if (l.length > 1 && l[i] === st.src) i = (i + 1 + Math.floor(Math.random() * (l.length - 1))) % l.length;
    st.src = l[i];
    out.innerHTML = st.html = lineHtml(c, fill(l[i], vars), true);
    st.quiet = false;
    el.classList.remove('quiet');
    restartClass(el, 'pop');
    if (STAND) STAND.said(who, key);   // v0.48 the line's key picks the speaker's mood picture and move
    if (window.I3BUBBLE) window.I3BUBBLE.said(who);   // v0.87.30 the bubble's group by that mood, its way in, drawn now
    if (FX && c) FX.play('talk', c.id, st.src);   // v0.87.54 (T-1211-27 F) one sound from the speaker's head as it opens
    return true;
  }
  // v0.44 a conversation (admin "오델과 캐릭터가 서로 대화하는 느낌으로"): Odel speaks first and the character answers her
  // REPLY_MS later with a line written as the answer to that key (data.js NPC lists the pairs). The character's old line
  // is hushed the moment Odel starts, so the two bubbles never show lines about different things; a spin hushes both.
  // chance: how often the character answers (UI dice); the reply waits for the same run, on screen.
  const REPLY_MS = 1300;
  let replyT = 0, byeT = 0;
  let tb = null;   // v0.87.61 the tutorial while it plays (tbInit, by I3UI below)
  let tbAfter = false;   // v0.87.71 the tutorial has been played: the select screen asks for the wish lines, the first run lights up (13)
  let mainDark = false;  // the first run's table before its lights (my hook empty)
  let mainT = [];
  function hush(who) {
    const el = $(who === 'npc' ? 'npcSay' : 'mySay');
    talk[who].quiet = true; talk[who].pri = 0;
    if (el) el.classList.add('quiet');
    if (STAND) STAND.calm(who);   // v0.48 the pose relaxes with its line (not after the game)
  }
  function hushAll() { clearTimeout(replyT); clearTimeout(byeT); hush('npc'); hush('me'); }
  function exchange(key, vars, pri, back, chance, backVars, raw) {
    if (!speak('npc', key, vars, pri, raw)) return false;
    clearTimeout(replyT); clearTimeout(byeT);
    if (!S || !I3.charOf(S)) return true;   // no one picked: the right bubble keeps its "pick someone" hint
    hush('me');
    if (back && Math.random() < (chance === undefined ? 1 : chance)) {
      const s0 = S;
      replyT = setTimeout(function () { if (S === s0 && !picking) speak('me', back, backVars, pri, null, true); }, REPLY_MS);
    }
    return true;
  }
  // v0.87.56 (T-1211-28b, docs/lines-e.md 1-8) the scenes that had no words: the shop opens, a buy (once a shop), the
  // service's 다시 뽑기 (once a window), the dice's 다시 굴리기 (once a round, half the time), a 다시 칸 or 동전 칸 that paid (in
  // place of the win / miss line). Odel alone, no answer (as augOffer); stand.js MOOD reads the scene_<k> key for his face
  function sceneSay(k, vars, pri) { return exchange('scene_' + k, vars, pri || 2); }
  // v0.23.3 a fourth-wall line (4-3) from one of D.NPC.wall's pools in place of the trigger's own line: from the 3rd game
  // over in all, once a run, about one time in three (UI dice). Said through speak's raw line, so it is not a line key.
  // v0.44 back: the character's answer (spite) through exchange
  function wallSay(pool, vars, pri, back) {
    if (!run || run.wall || memo.overs < 3 || !pool || !pool.length || Math.random() >= 1 / 3) return false;
    if (!exchange('wall', vars, pri, back, 1, null, pool[Math.floor(Math.random() * pool.length)])) return false;
    run.wall = true;
    return true;
  }
  // the line of the largest key <= day (null below the smallest key: lines.round is used then)
  function roundByLine(rb, day) {
    let best = 0;
    Object.keys(rb).forEach(function (k) { const d = +k; if (d <= day && d > best) best = d; });
    return best ? rb[best] : null;
  }
  function resetTalk() {
    ['npc', 'me'].forEach(function (w) { talk[w].at = -1e9; talk[w].pri = 0; talk[w].html = ''; talk[w].src = ''; talk[w].quiet = false; });
    stageKey = null; talkKey = null;
    clearTimeout(replyT); clearTimeout(byeT);
    if (STAND) STAND.reset();
  }
  // v0.27.2 a frameless stand: the cutout art (whole, on the bottom edge) once it exists, else the glyph; the name a small label
  // at the feet (style.css .port, docs/art-spec-stand.md). v0.48 the art is stand.js's boxes (mood pictures, breathing)
  function portHtml(c) {
    const art = c.art && STAND;
    return '<span class="pArt">' + (art ? STAND.html(c) : '<i class="pGlyph">' + c.glyph + '</i>') + '</span>' +
      '<span class="pName"><b>' + esc(c.name) + '</b></span>';
  }
  // the portraits and name tags are rebuilt only when the character changes (the line itself stays)
  function renderStage() {
    const me = S && I3.charOf(S), n = D.NPC;
    const key = (me ? me.id : '-') + (picking ? ':pick' : '');
    if (key === stageKey) return;
    stageKey = key;
    const np = $('npcPort'), ns = $('npcSay'), mp = $('myPort'), ms = $('mySay');
    np.setAttribute('style', charVars(n));
    np.title = n.name + ' 「' + n.alias + '」';   // v0.27.2 just the name
    np.classList.toggle('hasArt', !!(n.art && STAND));
    np.innerHTML = portHtml(n);
    if (STAND) STAND.mount('npc', np, n);
    ns.setAttribute('style', charVars(n));
    ns.innerHTML = '<b class="tName">' + esc(n.name) + '</b><p class="tLine"></p>';   // v0.27.2 no role: less text
    if (me) {
      mp.setAttribute('style', charVars(me));
      mp.title = me.name + ' 「' + me.alias + '」';
      mp.classList.toggle('hasArt', !!(me.art && STAND));
      mp.classList.remove('empty');
      mp.innerHTML = portHtml(me);
      if (STAND) STAND.mount('me', mp, me);
      ms.setAttribute('style', charVars(me));
      ms.dataset.c = me.id;   // (v0.86.2 a54.css: a speech higher over a tall head)
      ms.innerHTML = '<b class="tName">' + esc(me.name) + '</b><p class="tLine"></p>';
    } else {
      delete ms.dataset.c;
      mp.removeAttribute('style');
      mp.title = '';
      mp.classList.remove('hasArt');
      mp.classList.add('empty');
      if (STAND) STAND.mount('me', null);
      mp.innerHTML = '<span class="pArt"><i class="pGlyph">?</i></span><span class="pName"><b>캐릭터 고르기</b></span>';
      ms.removeAttribute('style');
      ms.innerHTML = '<b class="tName">플레이어</b><p class="tLine"><span class="muted">누구로 시작할지 골라 줘</span></p>';
    }
    // a rebuild keeps the last lines (opening and closing the picker); start() clears them with resetTalk.
    // v0.44 a bubble with no line yet, or hushed, stays hidden (the reply comes REPLY_MS after Odel)
    if (talk.npc.html) ns.querySelector('.tLine').innerHTML = talk.npc.html;
    if (me && talk.me.html) ms.querySelector('.tLine').innerHTML = talk.me.html;
    ns.classList.toggle('quiet', !talk.npc.html || !!talk.npc.quiet);
    ms.classList.toggle('quiet', !!me && (!talk.me.html || !!talk.me.quiet));
    // v0.84.1 (docs/ui-audit-e.md U9 / G13) Odel says nothing while the picker is open: the box covers his bubble, so his pick,
    // retry and fourth-wall lines (v0.23.3) only ran behind it. He speaks again once a face is picked (start)
  }

  // v0.32.1 a slice of the ring as a CSS polygon in % of the board: centre angle a (radians, clockwise from the top),
  // half width hw, radii r1..r2 (shares of the board), cut in by ins on every side (the sides keep their direction)
  // v0.49 cut (with ins 0): the outer arc stops at lipR (the bowl's lip over the sunken ring)
  function slicePoly(a, hw, r1, r2, ins, cut) { return 'polygon(' + slicePts(a, hw, r1, r2, ins, cut).join(', ') + ')'; }
  // v0.59 the points alone; with ins and cut both, the outer arc keeps ins inside the lip
  function slicePts(a, hw, r1, r2, ins, cut) {
    const K = Math.max(3, Math.ceil(hw * 2 / (6 * Math.PI / 180)));   // a point every 6 degrees or so along each arc
    const ro = r2 - ins, ri = r1 + ins;
    const ho = hw - Math.asin(Math.min(1, ins / ro)), hi = hw - Math.asin(Math.min(1, ins / ri));
    const pts = [];
    function P(rr, t) { pts.push((50 + 100 * rr * Math.sin(t)).toFixed(2) + '% ' + (50 - 100 * rr * Math.cos(t)).toFixed(2) + '%'); }
    for (let j = 0; j <= K; j++) { const t = a - ho + 2 * ho * j / K; P(cut ? lipR(cut, t, r2) - ins : ro, t); }
    for (let j = K; j >= 0; j--) P(ri, a - hi + 2 * hi * j / K);
    return pts;
  }
  // v0.59 art batch 3: the jackpot pocket's red velvet frame (art/wheel/tile_velvet.webp, B4) just inside its rim (the rim
  // keeps saying aimed / two dice), the pocket less its inside (one outline round both, even-odd, so the inside stays out)
  const JV = 0.017;   // the frame's width, share of the board
  function framePoly(a, hw, r1, r2, cut) { return bandPoly(a, hw, r1, r2, WI, WI + JV, cut); }
  // v0.60 a band from i0 to i1 inside the slice's edge (the jackpot's frame; till v0.77.1 also the pockets' state, .wrm)
  function bandPoly(a, hw, r1, r2, i0, i1, cut) {
    const o = slicePts(a, hw, r1, r2, i0, cut), i = slicePts(a, hw, r1, r2, i1, cut);
    return 'polygon(evenodd, ' + o.concat([o[0]], i, [i[0]]).join(', ') + ')';
  }

  // v0.59 art batch 3 (art/wheel rim.webp B8, hub.webp B11): the rim and the hub are rings drawn with widths of their own; the
  // board keeps its sizes (the dealer's hands are drawn to them), so each picture is redrawn once, ring by ring, onto the
  // board's radii. map: [radius in the picture, radius here], shares of each one's half side, outward; nothing outside.
  function ringFit(img, size, map) {
    const S0 = img.naturalWidth, sc = document.createElement('canvas');
    sc.width = sc.height = S0;
    const sx = sc.getContext('2d');
    sx.drawImage(img, 0, 0);
    const sd = sx.getImageData(0, 0, S0, S0).data;
    const c = document.createElement('canvas');
    c.width = c.height = size;
    const cx = c.getContext('2d'), out = cx.createImageData(size, size), od = out.data;
    const h = size / 2, hs = S0 / 2, lo = map[0][1], hi = map[map.length - 1][1], W = S0 * 4;
    for (let j = 0; j < size; j++) {
      const dy = (j + 0.5 - h) / h;
      for (let i = 0; i < size; i++) {
        const dx = (i + 0.5 - h) / h, r = Math.sqrt(dx * dx + dy * dy);
        if (r < lo || r > hi) continue;
        let k = 1;
        while (k < map.length - 1 && map[k][1] < r) k++;
        const m0 = map[k - 1], m1 = map[k], q = m0[0] + (m1[0] - m0[0]) * (r - m0[1]) / (m1[1] - m0[1]);
        const ux = r > 1e-6 ? dx / r : 1, uy = r > 1e-6 ? dy / r : 0;
        const fx = hs + ux * q * hs - 0.5, fy = hs + uy * q * hs - 0.5, x0 = Math.floor(fx), y0 = Math.floor(fy);
        if (x0 < 0 || y0 < 0 || x0 + 1 >= S0 || y0 + 1 >= S0) continue;
        const tx = fx - x0, ty = fy - y0, p = (y0 * S0 + x0) * 4, o = (j * size + i) * 4;
        const w0 = (1 - tx) * (1 - ty), w1 = tx * (1 - ty), w2 = (1 - tx) * ty, w3 = tx * ty;
        for (let ch = 0; ch < 4; ch++) od[o + ch] = sd[p + ch] * w0 + sd[p + 4 + ch] * w1 + sd[p + W + ch] * w2 + sd[p + W + 4 + ch] * w3;
      }
    }
    cx.putImageData(out, 0, 0);
    return c;
  }
  // the rim onto #bowl (its box is the board plus TRK each side, the ring's edge at 0.5 / (0.5 + TRK) = 78.1%): its inner brass
  // ledge at the pockets' outer edge, its dark band under the diamonds, its wide wood where the ball runs (R_LO..R_HI), its
  // outer brass at the old gold line. The hub onto #wheel (r 170): the brass seat just round the spin button (52cqw, its
  // picture 95.5% of that, so r 84.4), the rivet ring and the wooden rim out to RIM.
  const RIM_MAP = [[0.600, 0.770], [0.607, 0.772], [0.664, 0.795], [0.755, 0.845], [0.925, 0.962], [0.990, 1]];
  const HUB_MAP = [[0, 0], [0.41, 0.545], [0.425, 0.556], [0.55, 0.618], [0.725, 0.753], [0.955, 0.865], [0.99, 0.887]];
  let hubURL = '';
  function wheelArt() {
    function fit(src, size, map, done) {
      const im = new Image();
      im.onload = function () {
        try { ringFit(im, size, map).toBlob(function (b) { if (b) done(URL.createObjectURL(b)); }); } catch (e) { /* the drawn look stays */ }
      };
      im.src = AU(src);
    }
    fit('art/wheel/rim.webp', 1024, RIM_MAP, function (u) {
      document.documentElement.style.setProperty('--rimArt', 'url("' + u + '")');
      document.documentElement.classList.add('rimArt');
    });
    fit('art/wheel/hub.webp', 512, HUB_MAP, function (u) { hubURL = u; hubImg(); });
  }
  // the fitted hub turns with the studs' group (#rot); its studs and the old hub disc go
  function hubImg() {
    const svg = $('wheel'), rot = $('rot');
    if (!hubURL || !svg || !rot) return;
    let im = rot.querySelector('.hubArt');
    if (!im) {
      im = svgEl('image', { 'class': 'hubArt', x: -170, y: -170, width: 340, height: 340, preserveAspectRatio: 'none' });
      rot.insertBefore(im, rot.firstChild);
    }
    im.setAttribute('href', hubURL);
    svg.classList.add('art');
  }
  // v0.49 입체 판 (board3d.js SINK): the ring is drawn cut board units lower (shares of the board) while the bowl stays, so
  // along direction t the lip's inner circle (B3D.LIP, round the unmoved centre) crosses the ring at this radius; the far
  // pockets keep their whole edge, the near ones lose up to cut under the lip
  function lipR(cut, t, ro) {
    const L = B3D.LIP / 100, s = Math.sin(t);
    return Math.min(ro, cut * Math.cos(t) + Math.sqrt(Math.max(0, L * L - cut * cut * s * s)));
  }
  // the pockets' outer clip and their numbers, for the board as it is drawn now (sunken with body.b3d, flat without);
  // after buildBoard and when 설정 > 입체 판 changes
  let wedgeG = null;
  function clipWedges() {
    if (!wedgeG) return;
    const g = wedgeG, n = nSq(), hw = Math.PI / n, cut = B3D && B3D.on ? B3D.SINK_Y / 100 : 0;
    for (let sq = 0; sq < n; sq++) {
      const el = cells[sq], w = el && el.querySelector('.wedge');
      if (!w) continue;
      const a = sq * 2 * Math.PI / n, wn = w.querySelector('.wn');
      w.style.clipPath = slicePoly(a, hw, g.rI, g.rO, 0, cut);
      w.querySelector('.wjv').style.clipPath = framePoly(a, hw, g.rI, g.rO, cut);   // v0.59 the velvet frame follows the lip
      const rN = g.rN - (cut ? g.rO - lipR(cut, a, g.rO) : 0);   // the number moves in with the visible band
      wn.style.left = (50 + 100 * rN * Math.sin(a)).toFixed(2) + '%';
      wn.style.top = (50 - 100 * rN * Math.cos(a)).toFixed(2) + '%';
    }
  }

  // v0.38 (admin: a casino wheel is three rings from the outside in, the track the ball runs round, the numbers, the pockets
  // it lands in; "판 크기 그대로"): #bowl is the still wooden track round the ring of cells, TRK of the board past its edge each
  // side (style.css draws the lip, the groove and the slope). Eight gold diamonds stand on its inner slope, off the top and
  // the bottom (the PC frame's round bar and tray lie over those). It never turns and never takes a click.
  function buildBowl() {
    const w = document.createElement('div');
    w.id = 'bowl';
    w.setAttribute('aria-hidden', 'true');
    w.style.inset = (-100 * TRK).toFixed(2) + '%';
    const D = 1 + 2 * TRK, rd = 0.5 + 0.15 * TRK;   // the bowl's width and the diamonds' radius, in shares of the board
    for (let i = 0; i < 8; i++) {
      const a = (i + 0.5) * Math.PI / 4, s = document.createElement('i');
      s.className = 'dia';
      s.style.left = (50 + 100 * rd * Math.sin(a) / D).toFixed(2) + '%';
      s.style.top = (50 - 100 * rd * Math.cos(a) / D).toFixed(2) + '%';
      s.style.rotate = (a * 180 / Math.PI + 90).toFixed(1) + 'deg';   // v0.59 the picture's long axis (upright) along the track
      w.appendChild(s);
    }
    return w;
  }

  // ---------- build once
  // v0.22: the cells stand in a circle around the wheel (cell 1 at the top, clockwise) and the wheel itself moves
  // into the middle of #board (v0.23: the only board).
  function buildBoard() {
    const b = $('board'), ww = $('wheelWrap');
    const n = nSq();
    if (ww && ww.parentNode === b) b.removeChild(ww);
    b.innerHTML = '';
    cells.length = 0; parts.length = 0;
    hoverSq = null;
    document.body.classList.add('ringMode');
    b.appendChild(buildBowl());   // v0.38 first, so the cells and the ball lie over it
    b.setAttribute('aria-label', '룰렛 칸 (1~' + n + ')');
    function mk(sq) {
      const el = document.createElement('div');
      el.className = 'cell ' + (darkSq(sq) ? 'dark' : 'light');
      // v0.32.1 .wedge: the cell's roulette pocket (a slice of the ring, board-sized and clipped to the slice in buildBoard):
      // its own colour shows as the thin rim round the fill (.wf), the number (.wn) stands at the outer edge and the pocket's
      // floor (.wcov, a band at the inner edge) lights when dice cover the cell (one, two, three or more)
      // v0.59 art batch 3: .wjv the jackpot's velvet frame, .wdv the brass divider down each side (half of it: the
      // neighbour draws the other half inside its own slice, so the bar stays whole while the cells turn one by one)
      // (v0.60 .wrm, the pocket's state as a flat band round its floor with the wheel model: gone in v0.77.1, the model paints
      // it on the floor, wheel3d.js RING)
      el.innerHTML = '<i class="wedge"><b class="wf"></b><b class="wcov"></b><b class="wfr"></b><b class="wjv"></b><b class="wdv"></b><b class="wdv"></b>' +
        '<span class="wn">' + (sq + 1) + '</span></i>' +
        '<i class="th"></i><span class="num">' + (sq + 1) + '</span><span class="val"></span><span class="glyph"></span><span class="star"></span><span class="cnt"></span><span class="win"></span><i class="ring"></i>' +
        '<span class="jt"></span><span class="jh">베팅하고 나오면 잭팟!</span>';   // v0.28.1 the jackpot tag and the first-round hint (v0.43 덮고 나오면; v0.87.91 베팅하고)
      el.addEventListener('click', function () { onCell(sq); });
      el.addEventListener('mouseenter', function () { if (busy) return; hoverSq = sq; renderBoard(); });
      el.addEventListener('mouseleave', function () { if (busy || hoverSq !== sq) return; hoverSq = null; renderBoard(); });
      b.appendChild(el);
      cells[sq] = el;
      parts[sq] = { g: el.querySelector('.glyph'), st: el.querySelector('.star'), cnt: el.querySelector('.cnt'), win: el.querySelector('.win'), val: el.querySelector('.val'),
        jt: el.querySelector('.jt'), up: Math.cos(sq * 2 * Math.PI / n) > 0.01 };   // v0.28.1 up: the upper half (the hint hangs below)
      return el;
    }
    {
      // cells of side f (share of the board) on a circle of radius r; 0.66 f keeps the corner cells (45 deg) inside.
      // Square cells stay upright, so two neighbours near the diagonals sit corner to corner: k (cell side per
      // gap between centres) stays under the smallest max(|cos|,|sin|) of the neighbour directions so they never overlap.
      let m = 1;
      for (let i = 0; i < n; i++) {
        const t = (i + 0.5) * 2 * Math.PI / n;
        m = Math.min(m, Math.max(Math.abs(Math.cos(t)), Math.abs(Math.sin(t))));
      }
      const k = Math.min(0.88, 0.97 * m), s = Math.sin(Math.PI / n);
      const r = 0.492 / (1 + 2 * k * s * 0.66), f = 2 * k * r * s;
      const rw = r - 0.649 * f - 0.012;   // wheel radius: clear of the inner corners
      // v0.45 (admin "공이 굴러갈 때 공을 인식하기 어려움, 공의 크기를 키운다던지"): the ball x1.4 (was max(1.3, 12 f))
      R_TRACK = 100 * r; R_CELL = 100 * f; R_BALL = Math.max(1.8, 16.8 * f); R_RIM = 100 * rw * RIM / 170;   // v0.32
      b.style.setProperty('--rcf', f.toFixed(4));
      b.style.setProperty('--rIn', ((0.5 - rw) * 100).toFixed(2) + '%');
      b.style.setProperty('--rInF', (0.5 - rw).toFixed(4));
      // v0.32.1 (admin "the cells should look like the old roulette's: now they all stand apart"): the cells' pockets join
      // into one ring from just outside the centre's rim to the board's edge. Each pocket is a board-sized layer inside its
      // cell, clipped to its slice (a polygon in % of the board, so it scales with the board); the fill is the same slice
      // cut in by WI, so the layer's colour shows as a thin rim. The upright square keeps the die, tags and the click.
      // v0.87.16 (?cellv=5) the slices from the smaller hub, the squares where the pockets are drawn (cv5R); the slices still
      // reach the board's edge, so a click on the ring (over the pocket's floor) lands in its cell
      const rI = (CV5 ? CV5_HUB : R_RIM) / 100 + 0.004, rO = 0.497, hw = Math.PI / n, rN = rO - WI - 0.024, rC = CV5 ? cv5R(100 * r) / 100 : r;
      // v0.33 the ball ran round the ring's outer edge (over the numbers) before it dropped; v0.38 round the bowl's groove;
      // v0.39 anywhere across the groove (style.css #bowl: the slope to 30% of the track, the groove to 82%, then the lip)
      R_LO = 50 + 100 * TRK * 0.3 + R_BALL + 0.2;
      R_HI = 50 + 100 * TRK * 0.82 - R_BALL - 0.3;
      R_DIA = 50 + 100 * TRK * 0.15;
      const rB = rN - 0.027;   // v0.38 the line between a pocket's number (the outer band) and its floor
      for (let sq = 0; sq < n; sq++) {
        const a = sq * 2 * Math.PI / n;
        const el = mk(sq);
        const x0 = 0.5 + rC * Math.sin(a) - f / 2, y0 = 0.5 - rC * Math.cos(a) - f / 2;
        el.style.left = (100 * x0).toFixed(3) + '%';
        el.style.top = (100 * y0).toFixed(3) + '%';
        // v0.33 the board's centre in the cell's own box: the cell (pocket, die, tags) turns round it with the ring
        el.style.setProperty('--ox', (100 * (0.5 - x0) / f).toFixed(3) + '%');
        el.style.setProperty('--oy', (100 * (0.5 - y0) / f).toFixed(3) + '%');
        const w = el.querySelector('.wedge');
        w.style.left = (-100 * x0 / f).toFixed(3) + '%';
        w.style.top = (-100 * y0 / f).toFixed(3) + '%';
        w.style.width = w.style.height = (100 / f).toFixed(3) + '%';
        w.style.clipPath = slicePoly(a, hw, rI, rO, 0);
        w.children[0].style.clipPath = slicePoly(a, hw, rI, rO, WI);
        w.children[1].style.clipPath = slicePoly(a, hw, rI, rI + 2 * WI + 0.016, WI);
        w.children[2].style.clipPath = slicePoly(a, hw, rB - WI - 0.002, rB + WI + 0.002, WI);
        w.children[3].style.clipPath = framePoly(a, hw, rI, rO, 0);
        // v0.59 the pocket's wood turns with its slice, so the grain runs round the wheel in every pocket
        el.style.setProperty('--wa', (a * 180 / Math.PI).toFixed(2) + 'deg');
        for (let e = 0; e < 2; e++) {
          const dv = w.children[4 + e].style;
          dv.left = (50 - DV / 2).toFixed(3) + '%'; dv.width = DV.toFixed(3) + '%';
          dv.top = (50 - 100 * rO).toFixed(3) + '%'; dv.height = (100 * (rO - rI)).toFixed(3) + '%';
          dv.transformOrigin = '50% ' + (100 * rO / (rO - rI)).toFixed(3) + '%';
          dv.rotate = ((a + (e ? hw : -hw)) * 180 / Math.PI).toFixed(2) + 'deg';
        }
        const wn = w.querySelector('.wn');
        wn.style.left = (50 + 100 * rN * Math.sin(a)).toFixed(2) + '%';
        wn.style.top = (50 - 100 * rN * Math.cos(a)).toFixed(2) + '%';
        if (CV5) jhPlace(el, sq, a, rC, f);
      }
      wedgeG = { rI: rI, rO: rO, rN: rN };   // v0.49 clipWedges cuts the near pockets under the lip when the board is sunken
      if (ww) b.appendChild(ww);
    }
    // v0.32 the ball's layer lies over the whole board (it never takes a click): a soft light under the ball so it shows
    // on light and dark cells alike
    const bl = svgEl('svg', { id: 'ballLayer', viewBox: '-50 -50 100 100', 'aria-hidden': 'true' });
    const defs = svgEl('defs', {});
    // v0.45 whiter (the grey edge sank into the tan wood and the lit cream pocket)
    const grad = svgEl('radialGradient', { id: 'ballG', cx: '35%', cy: '32%', r: '72%' });
    grad.appendChild(svgEl('stop', { offset: '0%', 'stop-color': '#ffffff' }));
    grad.appendChild(svgEl('stop', { offset: '55%', 'stop-color': '#f2f4f7' }));
    grad.appendChild(svgEl('stop', { offset: '100%', 'stop-color': '#a3abb6' }));
    defs.appendChild(grad);
    // v0.57 art batch 1: the ball is its picture (art/ui/ball.webp, its own outline: skin.css drops the circle's line),
    // stretched over the circle's box
    const pat = svgEl('pattern', { id: 'ballP', patternContentUnits: 'objectBoundingBox', width: 1, height: 1 });
    pat.appendChild(svgEl('image', { href: AU('art/e/dice/ball_ivory.webp'), width: 1, height: 1, preserveAspectRatio: 'none' }));   // v0.62 D3-1, v0.78.0 style E ivory
    defs.appendChild(pat);
    bl.appendChild(defs);
    // v0.39 (admin "속도감도 높혀줘") the ball's tail while it runs: where it was over the last 36 ms of the spin's clock, in
    // three pieces fading and thinning behind it (rollBall draws them; long when it is fast, short when it hops)
    for (let i = 0; i < 3; i++) bl.appendChild(svgEl('path', { 'class': 'tail t' + i, d: '' }));
    // v0.45 a soft light round the ball (shows on the dark wood and dark cells) and a dark shadow just under it (shows on the
    // light wood and the lit pocket), so the white ball stands out on both
    bl.appendChild(svgEl('circle', { id: 'ballHalo', r: (R_BALL * BALL_HALO).toFixed(2), 'class': 'ballHalo' }));
    bl.appendChild(svgEl('circle', { id: 'ballShade', r: (R_BALL * BALL_SHADE).toFixed(2), 'class': 'ballShade' }));
    bl.appendChild(svgEl('circle', { id: 'ball', r: R_BALL.toFixed(2), 'class': 'ball', fill: 'url(#ballP)' }));
    b.appendChild(bl);
    litSq = -1;
    if (B3D) B3D.lit(-1);
    boardKey = 'r' + n;
    // v0.46 the board in depth (board3d.js): the ring's sizes in board units; it draws the bowl's side, the dice and the ball
    // v0.49 rRim: the centre disc's radius (its side stands on the sunken ring)
    if (B3D) B3D.geom(CV5 ? { n: n, rTrack: cv5R(R_TRACK), rCell: R_CELL, rBall: R_BALL, bowlR: 50 + 100 * TRK + CV5_SHIFT, rRim: CV5_HUB, lip: CV5_LIP, ring: CV5_RING, shift: CV5_SHIFT, farFU: 55 }
      : { n: n, rTrack: R_TRACK, rCell: R_CELL, rBall: R_BALL, bowlR: 50 + 100 * TRK, rRim: R_RIM });
    if (B3D) { clipWedges(); placeHub(); }   // after geom: the first geom turns the depth on (v0.85.0 and the wheel model)
  }

  function pt(r, deg) { const a = deg * Math.PI / 180; return (r * Math.sin(a)).toFixed(2) + ',' + (-r * Math.cos(a)).toFixed(2); }
  function svgEl(tag, attrs) {
    const e = document.createElementNS(NS, tag);
    Object.keys(attrs).forEach(function (k) { e.setAttribute(k, attrs[k]); });
    return e;
  }
  // v0.32 the cells are the roulette: the ball runs round over them and stops by the drawn one. The middle keeps only
  // the centre circle (jackpot, result, hit chance) inside a wooden rim with a gold stud by each cell; the rim turns
  // while the ball runs and comes back with each stud by its cell.
  function buildWheel() {
    const svg = $('wheel');
    svg.innerHTML = '';
    svg.appendChild(svgEl('circle', { r: RIM, 'class': 'bowl' }));
    const rot = svgEl('g', { id: 'rot' });
    const n = nSq();
    STEP = 360 / n;
    for (let i = 0; i < n; i++) {
      const p = pt((RIM + HUB) / 2, i * STEP).split(',');
      rot.appendChild(svgEl('circle', { cx: p[0], cy: p[1], r: 3.4, 'class': 'stud' }));
    }
    svg.appendChild(rot);
    svg.appendChild(svgEl('circle', { r: HUB, 'class': 'hub' }));
    hubImg();   // v0.59 the hub's picture, once it is fitted
    wheelKey = 'w' + n;
    setRot();
    setBall(false);
  }
  // the wooden rim's studs and (v0.33) the ring of cells turn together; the cells take the turn only while the wheel
  // spins (style.css body.ringMode.busy), so at rest they keep no transform (and no stacking layer of their own)
  function setRot() {
    const r = $('rot'), b = $('board');
    if (r) r.style.transform = 'rotate(' + wheelRot + 'deg)';
    if (b) b.style.setProperty('--wrot', wheelRot.toFixed(2) + 'deg');
    if (B3D) B3D.rot(wheelRot);   // v0.46 the dice on the ring turn with it
  }
  // v0.32 where the ball rests by cell sq: just inside it, between the cell and the centre's rim (clear of the cell's
  // number, die and money tag). Upright square cells: the edge along the radius is half a side / max(|cos|, |sin|).
  function pocketR(sq) {
    const a = sq * 2 * Math.PI / nSq(), m = Math.max(Math.abs(Math.cos(a)), Math.abs(Math.sin(a)));
    const edge = R_TRACK - R_CELL / 2 / m, want = edge - R_BALL - 0.3;
    // v0.45 the bigger ball: where the band between the centre's rim and a diagonal cell is too narrow for the usual
    // margins (14 and 16 cells), the ball sits a little inside the middle of the band: it leans on the rim, clear of the die
    return want >= R_RIM + R_BALL + 0.3 ? want : (R_RIM + edge) / 2 - 0.3;
  }
  // v0.32 the cell under the running ball lights up (the chase); -1 puts the light out
  function lightCell(sq) {
    if (litSq === sq && (sq < 0 || (cells[sq] && cells[sq].classList.contains('ballOn')))) return;
    cells.forEach(function (c) { if (c) c.classList.remove('ballOn'); });
    litSq = sq;
    if (sq >= 0 && cells[sq]) cells[sq].classList.add('ballOn');
    if (B3D) B3D.lit(sq);   // v0.60 the wheel model lights the pocket's floor
  }
  function setBall(show) {
    const b = $('ball'), h = $('ballHalo'), sh = $('ballShade');
    if (!b) return;
    const a = ballAng * Math.PI / 180;
    const x = (ballR * Math.sin(a)).toFixed(2), y = (-ballR * Math.cos(a)).toFixed(2);
    const k = 1 + 0.45 * ballLift;   // v0.33 a hopping ball comes nearer: bigger
    b.setAttribute('cx', x); b.setAttribute('cy', y); b.setAttribute('r', (R_BALL * k).toFixed(2));
    b.style.display = show ? '' : 'none';
    if (h) { h.setAttribute('cx', x); h.setAttribute('cy', y); h.setAttribute('r', (R_BALL * BALL_HALO * k).toFixed(2)); h.style.display = show ? '' : 'none'; }
    // the shadow sits a little below the ball and falls further off it as the ball hops up
    if (sh) {
      sh.setAttribute('cx', x); sh.setAttribute('cy', (+y + R_BALL * (0.22 + 0.5 * ballLift)).toFixed(2));
      sh.setAttribute('r', (R_BALL * BALL_SHADE).toFixed(2)); sh.style.display = show ? '' : 'none';
    }
    if (!show) setTail(null);
    if (B3D) B3D.ball(show, ballAng, CV5 ? cv5R(ballR) : ballR, ballLift, ballSq);   // v0.46 drawn as a ball in depth (style.css hides these circles then); v0.87.16 cv5: where it is drawn
  }
  // v0.39 the tail: pts are [angle (deg), radius] from the ball backwards; null clears it. Three pieces: the newest third
  // thick and bright, the oldest thin and faint (style.css .tail); gold when a big win is coming.
  // v0.87.12 (T-1210-16) on the board in depth the SVG tail is hidden (it lay flat at the track's height and floated off the
  // ball as pale ovals): board3d.js draws the streak at the ball's own height instead, on while there are points
  function setTail(pts, gold) {
    if (B3D && B3D.streak) B3D.streak(pts && pts.length > 3 ? (gold ? 2 : 1) : 0);
    const ps = document.querySelectorAll('#ballLayer .tail');
    if (!ps.length) return;
    const m = pts ? pts.length : 0;
    for (let i = 0; i < ps.length; i++) {
      let d = '';
      if (m > 3) {
        const a = Math.floor(i * (m - 1) / ps.length), z = Math.floor((i + 1) * (m - 1) / ps.length);
        for (let j = a; j <= z; j++) {
          const q = pts[j][0] * Math.PI / 180;
          d += (j === a ? 'M' : 'L') + (pts[j][1] * Math.sin(q)).toFixed(2) + ' ' + (-pts[j][1] * Math.cos(q)).toFixed(2);
        }
      }
      ps[i].setAttribute('d', d);
      ps[i].setAttribute('stroke-width', (R_BALL * [1.7, 1.25, 0.8][i]).toFixed(2));
      ps[i].classList.toggle('gold', !!gold);
    }
  }
  // v0.33 (admin "실제 룰렛처럼 룰렛판도 움직이게, 공은 이리저리"): like a real wheel. The ring of cells turns one turn
  // clockwise and slows to a stop with every cell back home (style.css turns the cells by --wrot). The ball runs the other
  // way round the ring's outer edge, slowing; drops inward (two deflector kicks throw it up and out); lands a pocket or
  // three off, hops across the drawn pocket and back (hype: one hop more, out of it and back in) and rides its pocket
  // round until the ring stops. ph is the ball's place on the ring (degrees from cell 0, turning with it), so the cell
  // under the ball is round(ph / STEP); on the screen it stands at wheelRot + ph. The hop path and the kicks are picked
  // at random here (looks only: core drew the cell). lift (0..1) is how high the ball is off the ring (setBall draws it
  // bigger). done() runs once at the end (a timer backs up the frames: a hidden tab stops them). ms = length; hype (a big
  // win is coming) makes the spin longer, adds a hop and two heartbeats near the end, so the stop builds the tension.
  // v0.33.1 (admin "속도는 더 빠르게, 총 돌아가는 시간은 더 길게"): 4.2 s instead of 2.4 s; the ring turns four turns
  // (was one) and the ball ten more against it (was two), so both run about twice as fast; the ball keeps its speed
  // longer (power 1.8, was 2.2), stays on the outer edge for half the spin and hops four times (hype five).
  // v0.34 (admin "부채 연출 중에 공이 튀는 쪽을 클로즈업하고 아슬아슬하게 슬로우 모션"): warp (spinWarp) runs the spin's own
  // clock t from the real time e since the press; with a notice it slows the hops and the camera (zoomTo) closes in on the
  // ball from 60% to 93% of the spin, then backs out before it stops. pays(sq): the cell pays this spin (frozen board);
  // with a notice the ball then drops into the drawn pocket, pops out into a neighbour with the other outcome and falls
  // back: a paying cell beside a miss (so close), a miss beside a win (it nearly got away).
  function rollBall(pocket, done, ms, hype, warp, pays) {
    ms = ms || SPIN_MS;
    warp = warp || spinWarp(ms, false);
    const n = nSq();
    const RING_TURNS = 5, BALL_TURNS = 13, SLOW = 1.8;   // v0.39 (admin "속도감도 높혀줘"): 4 and 10 before, a third faster
    const w0 = wheelRot, w1 = w0 + 360 * RING_TURNS + mod(restRot(pocket) - w0, 360);   // the ring: whole turns and home
    const uB = 0.68, uC = 0.9;                    // shares of ms: the ball lands in a pocket, it rests (uA below: the drop starts)
    const PATHS = hype ? [[2, -1, 0, -1, 1, 0], [3, 1, 0, -2, 1, 0], [2, 0, -1, 1, -1, 0]]   // pockets off the drawn one, hop by hop
      : [[2, -1, 1, -1, 0], [3, 1, -1, 1, 0], [1, -2, -1, 1, 0], [2, -2, 1, -1, 0]];
    let path = PATHS[Math.floor(Math.random() * PATHS.length)];
    if (hype && pays) {   // v0.34 the near miss: in, out into the other outcome, back in
      const win = !!pays(pocket), ds = [1, -1, 2, -2].filter(function (d) { return !!pays(mod(pocket + d, n)) !== win; });
      const near = ds.filter(function (d) { return Math.abs(d) === 1; }), pool = near.length ? near : ds;
      if (pool.length) {
        const d = pool[Math.floor(Math.random() * pool.length)];
        path = [2 + Math.floor(Math.random() * 2), d > 0 ? -1 : 1, 0, d, 0];
      }
    }
    const nb = path.length - 1;                   // hops
    const hd = [];                                // each hop a little shorter (and lower) than the one before
    let hs = 0;
    for (let k = 0; k < nb; k++) { hd.push(Math.pow(0.78, k)); hs += hd[k]; }
    const phT = pocket * STEP, phL = phT + path[0] * STEP;   // the drawn pocket; where the ball first lands
    const D0 = mod(ballAng - w0 - phL, 360) + 360 * BALL_TURNS;   // from where the ball is to its landing, against the ring
    // v0.38 the ball leaves the bowl's groove on a side of the wheel, not at its top or bottom where the PC frame's round bar
    // and tray lie over the bowl: of the moments 0.44..0.56 of the spin, the one with the ball furthest left or right
    let uA = 0.5;
    for (let u = 0.44, best = -1; u <= 0.5601; u += 0.005) {
      const s = Math.abs(Math.sin((w0 + (w1 - w0) * ringE(u) + phL + D0 * Math.pow(1 - u / uB, SLOW)) * Math.PI / 180));
      if (s > best) { best = s; uA = u; }
    }
    const r0 = ballR, rP = pocketR(pocket);
    // v0.39 (admin "공이 더 자유롭게 돌아다니게"): the ball keeps no one line round the track. While fast it rides high on the
    // outer wall; as it slows it sinks toward the slope and wobbles more and more (two random beats), and it skips twice (a
    // small hop out or in). On the drop it meets a diamond as it crosses their ring (the first kick) and then one or two more
    // kicks at random: each throws it up, back out (up to the groove) and forward or back (a jolt that fades by the landing,
    // so it still lands in its pocket). All of it is looks only: core drew the cell.
    const WB = { f: 5 + Math.random() * 3, p: Math.random() * 2 * Math.PI, f2: 11 + Math.random() * 5, p2: Math.random() * 2 * Math.PI };
    const SKW = 0.03, skips = [0.18 + Math.random() * 0.1, Math.max(0.34, uA - 0.08 - Math.random() * 0.06)].map(function (c) {
      return { c: c, d: Math.random() < 0.5 ? -1 : 1, s: 0.6 + Math.random() * 0.5 };
    });
    function bump(x, c, w) { const d = Math.abs(x - c); return d < w ? 0.5 + 0.5 * Math.cos(Math.PI * d / w) : 0; }
    function trackR(u) {   // on the track (u from 0.05 to the drop): how far out, how high
      const sp = Math.pow(Math.max(0, 1 - u / uB), SLOW - 1);   // its speed, 1 at the start
      let r = R_LO + (R_HI - R_LO) * Math.min(1, sp * 1.15), lift = 0;
      r += (0.25 + 1.1 * (1 - sp)) * (0.65 * Math.sin(2 * Math.PI * WB.f * u + WB.p) + 0.35 * Math.sin(2 * Math.PI * WB.f2 * u + WB.p2));
      skips.forEach(function (s) { const k = bump(u, s.c, SKW); if (k) { r += 1.8 * s.s * s.d * k; lift = Math.max(lift, 0.5 * s.s * k); } });
      return { r: clampN(r, R_LO - 1.2, R_HI + 0.8), lift: lift };
    }
    const rA = trackR(uA).r, KW = 0.085;          // where the drop starts; a kick's half width (share of the drop)
    const kicks = [{ c: Math.pow(clampN((rA - R_DIA) / (rA - rP), 0.05, 0.6), 1 / 1.25), s: 0.85 + Math.random() * 0.35 }];
    for (let i = 1, nK = hype || Math.random() < 0.5 ? 3 : 2; i < nK; i++) {
      const c = kicks[i - 1].c + 0.16 + Math.random() * 0.18;
      if (c < 0.86) kicks.push({ c: c, s: 0.45 + Math.random() * 0.5 });
    }
    kicks.forEach(function (k) { k.j = (Math.random() * 2 - 1) * 0.9 * STEP; });   // forward or back, up to most of a pocket
    function jolt(w, k) {   // rises across the kick, fades out by the landing
      const a = (w - k.c + KW) / (2 * KW);
      if (a <= 0) return 0;
      const b = (w - k.c - KW) / Math.max(0.01, 1 - k.c - KW);
      return k.j * (a >= 1 ? 1 : a * a * (3 - 2 * a)) * (b <= 0 ? 1 : b >= 1 ? 0 : 1 - b * b * (3 - 2 * b));
    }
    // v0.70.0 (admin "실제 물리적으로 자연스럽게"): the run is simulated (src/ballsim.js): thrown onto the wall, rolling, off
    // the wall and down the apron, the diamonds, over the ledge, off the frets and the floors, dragged round till it lies
    // still in the drawn pocket; the made-up run below stays for a browser without it or a spin no throw could fit
    const sim = window.I3BALL ? window.I3BALL.plan({
      n: n, target: pocket, ms: ms, rotor: function (t) { return w0 + (w1 - w0) * ringE(t / ms); },
      th0: ballAng, r0: ballR, hype: hype, pays: pays || null,
      R: { hi: R_HI, lo: R_LO, dia: R_DIA, lip: 49.7, rim: R_RIM, ball: R_BALL, rest: pocketR }
    }) : null;
    const tRest = sim ? sim.tSettle : uC * ms;   // the ball lies still from here on (no tail)
    // the ball and the ring at t on the spin's clock (no side effects: place draws it and the tail looks back with it)
    function pose(t) {
      const u = Math.min(1, t / ms);
      const wr = w0 + (w1 - w0) * ringE(u);   // braked, easing off: still turning while the ball hops and rides
      if (sim) {
        if (t >= (sim.tHome || sim.tSettle + 260) + 40) return { u: u, wr: wr, ph: phT, r: rP, lift: 0, hop: -1, sq: 0 };   // home in its pocket
        const s = sim.at(t);
        return { u: u, wr: wr, ph: s.th - wr, r: s.r, lift: s.lift, hop: -1, sq: s.sq || 0 };
      }
      let ph = phT, r = rP, lift = 0, hop = -1;
      if (u < uB) {
        // slows against the ring's turn: on the screen the ball runs anticlockwise round the track, the ring clockwise
        ph = phL + D0 * Math.pow(1 - u / uB, SLOW);
        if (u < 0.05) { r = r0 + (trackR(0.05).r - r0) * u / 0.05; lift = 0.6 * Math.sin(Math.PI * u / 0.05); }   // thrown out
        else if (u < uA) { const q = trackR(u); r = q.r; lift = q.lift; }
        else {
          const w = (u - uA) / (uB - uA);   // the drop, from the track in to the pocket's floor
          r = rA + (rP - rA) * Math.pow(w, 1.25);
          kicks.forEach(function (k) { const b = bump(w, k.c, KW); r += 0.36 * R_CELL * k.s * b; lift = Math.max(lift, 0.9 * k.s * b); ph += jolt(w, k); });
        }
      } else if (u < uC) {
        // hop k from pocket path[k] to path[k + 1]: across in a straight line, up and down in an arc
        let q = (u - uB) / (uC - uB) * hs, k = 0;
        while (k < nb - 1 && q > hd[k]) { q -= hd[k]; k++; }
        q = Math.min(1, q / hd[k]);
        ph = phT + STEP * (path[k] + (path[k + 1] - path[k]) * q);
        lift = 4 * q * (1 - q) * Math.pow(0.62, k);
        r = rP + 0.4 * R_CELL * lift;
        hop = k;
      }
      return { u: u, wr: wr, ph: ph, r: r, lift: lift, hop: hop };
    }
    const cam = !!warp.slow, CAM_K = 2.2, camR = rP + 0.4 * R_CELL;   // v0.34 the close-up: zoom, the point it looks at
    let camA = null, camT = 0;
    const t0 = performance.now();
    let over = false, raf = 0, lastPk = null, lastHop = -1, kicked = 0, skipped = 0, beats = 0, evI = 0;
    if (FX) { FX.play('spin'); fxScale(); }
    const ballEl = $('ball'), trailC = hype ? ['#f2d79a', '#fff4d6', '#d9ad55'] : ['#f4f1ea', '#b8c2d4'];   // v0.82.0 E gold · steel
    let lastTrail = 0;
    // v0.14 a spark trail behind the ball (thicker and gold when a big win is coming)
    function trail(t) {
      if (!FX || !ballEl || t - lastTrail < 24) return;   // v0.33.1 closer sparks for the faster ball (was 34 ms)
      lastTrail = t;
      const b = FX.center(ballEl);
      if (!b || !b.w) return;
      FX.burst(b.x, b.y, { n: hype ? 3 : 2, colors: trailC, speed: 26, g: 0, drag: 0.9, life: 0.42, size: hype ? 2.8 : 2.2 });
    }
    function place(t, e) {   // t: the spin's own clock, e: real ms since the press
      const P = pose(t), u = P.u, ph = P.ph;
      wheelRot = P.wr;
      if (sim) {   // v0.70 the run's own knocks: the diamonds and hard landings knock, the frets and small skips tick
        while (evI < sim.ev.length && sim.ev[evI][0] <= t) { if (FX) FX.play(sim.ev[evI][1]); evI++; }
        if (t >= sim.tSettle && lastHop < nb) { lastHop = nb; if (FX) FX.play('drop'); }   // it lies still (v0.87.54 the roll ends)
      } else {
        if (u >= uA && u < uB) {   // a kick: a knock
          const w = (u - uA) / (uB - uA);
          if (kicked < kicks.length && w >= kicks[kicked].c - KW / 2) { kicked++; if (FX) FX.play('bounce'); }
        } else if (u >= 0.05 && u < uA && skipped < skips.length && u >= skips[skipped].c) { skipped++; if (FX) FX.play('tick'); }   // a skip
        if (P.hop >= 0) { if (P.hop !== lastHop) { if (FX) FX.play('bounce'); lastHop = P.hop; } }
        else if (u >= uC && lastHop < nb) { lastHop = nb; if (FX) FX.play('drop'); }   // it settles in the drawn pocket
      }
      ballAng = wheelRot + ph;
      ballR = P.r;
      ballLift = P.lift;
      ballSq = P.sq || 0;
      // v0.39 the tail: where the ball was over the last 36 ms of the spin's clock (a fast ball draws a long streak)
      if (t < tRest && t > 0) {
        const pts = [];
        for (let i = 0; i <= 9; i++) { const q = pose(Math.max(0, t - 4 * i)); pts.push([q.wr + q.ph, q.r]); }
        setTail(pts, hype);
      } else setTail(null);
      const pk = mod(Math.round(ph / STEP), n);   // the cell under the ball (the cells turn with the ring)
      lightCell(pk);
      if (FX && !sim && u >= uA && u < uB && lastPk !== null && pk !== lastPk) FX.play('tick');   // clicks over the pockets as it drops
      lastPk = pk;
      if (cam) {   // v0.34 in from 60% to 70%, out from 93% (eased); the camera trails the ball by about 0.14 s
        const z0 = Math.max(0, Math.min(1, (u - 0.6) / 0.1, (1 - u) / 0.07)), z = z0 * z0 * (3 - 2 * z0);
        camA = camA === null ? ballAng : camA + (mod(ballAng - camA + 180, 360) - 180) * (1 - Math.exp(-Math.max(0, t - camT) / 140));
        camT = t;
        zoomTo(z, camA, camR, CAM_K);
      }
      // the heartbeats keep to the real clock: the stage flaps its fans at the same shares of the real length
      if (hype && FX && beats < 2 && e >= warp.R * (beats ? 0.78 : 0.6)) {
        beats++; FX.play('heart');
        FX.flash({ edge: true, color: '#d9ad55', alpha: 0.22 + 0.12 * beats, dur: 0.55 });   // v0.14 the screen's rim pulses with the beat (v0.82.0 E gold)
        FX.shake(1.5 + beats);
      }
      setRot();
      setBall(true);
    }
    function finish() {
      if (over) return;
      over = true;
      cancelAnimationFrame(raf);
      place(ms, warp.R);
      zoomTo(0);   // v0.34 (place has backed the camera out already; this also covers a stop from the backup timer)
      ballAng = mod(ballAng, 360);
      wheelRot = mod(wheelRot, 360);   // v0.33 the ring is home (a whole turn)
      ballLift = 0; ballSq = 0;
      setRot();
      lightCell(-1);   // the drawn cell's own show takes over
      if (FX) {
        FX.play('clack');
        const b = FX.center(ballEl);   // v0.14 the ball lands with a small ring and a puff of sparks
        if (b && b.w) {
          FX.ring(b.x, b.y, { r0: 3, r1: 26, dur: 0.35, color: trailC[0], w: 2.5 });
          FX.burst(b.x, b.y, { n: 10, colors: trailC, speed: 150, g: 0, drag: 0.9, life: 0.4, size: 2 });
        }
      }
      done();
    }
    function frame(now) {
      if (over) return;
      const e = Math.max(0, now - t0);   // v0.33.1 a frame stamped before the press would turn the ring back
      place(warp.at(e), e);
      trail(e);   // sparks keep to the real clock: in slow motion they lie closer behind the ball
      if (e >= warp.R) finish(); else raf = requestAnimationFrame(frame);
    }
    raf = requestAnimationFrame(frame);
    setTimeout(finish, warp.R + 250);
  }
  // v0.34 slow motion: with a notice the spin's own clock runs at SLOWMO from 70% to 90% of the spin (eased in from 67%,
  // out to 93%), so the ball's hops in and out of the pockets play slowly. spinWarp returns the real length R (the stage
  // times its fans by it) and at(e): the spin's own time e real ms after the press.
  const SLOWMO = 0.4, SM = [0.67, 0.7, 0.9, 0.93];
  function slowRate(u) {
    if (u <= SM[0] || u >= SM[3]) return 1;
    if (u < SM[1]) return 1 - (1 - SLOWMO) * (u - SM[0]) / (SM[1] - SM[0]);
    if (u <= SM[2]) return SLOWMO;
    return SLOWMO + (1 - SLOWMO) * (u - SM[2]) / (SM[3] - SM[2]);
  }
  function spinWarp(ms, slow) {
    if (!slow) return { R: ms, slow: false, at: function (e) { return Math.min(ms, e); } };
    const N = 400, real = [0];
    for (let i = 0; i < N; i++) real.push(real[i] + ms / N / slowRate((i + 0.5) / N));
    const R = real[N];
    return { R: R, slow: true, at: function (e) {
      if (e >= R) return ms;
      let lo = 0, hi = N;
      while (hi - lo > 1) { const m = (lo + hi) >> 1; if (real[m] <= e) lo = m; else hi = m; }
      return ms * (lo + (e - real[lo]) / (real[lo + 1] - real[lo])) / N;
    } };
  }
  // v0.34 the close-up: the board grows K times round the point at angle a (deg) and radius r (board units), which moves
  // to the board's centre; z (0..1) how far in, 0 puts it back. #boardWrap clips the board to its own circle while it is
  // in, and rises over the stage's layer (its blackout, lights and fans) but under the effects canvas and the seals.
  function zoomTo(z, a, r, K) {
    const b = $('board'), w = $('boardWrap');
    if (!b || !w) return;
    if (!(z > 0.001)) {
      if (w.classList.contains('cam')) { w.classList.remove('cam'); w.style.clipPath = ''; b.style.transform = ''; b.style.transformOrigin = ''; }
      if (B3D) B3D.zoom(1);
      return;
    }
    if (!w.classList.contains('cam')) {
      const R = b.offsetWidth / 2;
      w.style.clipPath = 'circle(' + R.toFixed(1) + 'px at ' + (b.offsetLeft + R).toFixed(1) + 'px ' + (b.offsetTop + R).toFixed(1) + 'px)';
      w.classList.add('cam');
      const m = $('main');   // a shake's last offset on #main would keep the close-up under the fans (fx.js shakes the close-up now)
      if (m) m.style.transform = '';
    }
    if (CV5) r = cv5R(r);   // v0.87.16 round the pocket where it is drawn
    const rad = a * Math.PI / 180, k = 1 + (K - 1) * z;
    const qx = 0.5 + z * r / 100 * Math.sin(rad), qy = 0.5 - z * r / 100 * Math.cos(rad);
    // v0.46 round the board's centre (was round its top left corner, the same picture), so the 입체 판 tilt (style.css body.b3d
    // #board scale, applied after this transform) keeps its own origin; board3d.js draws the dice, the ball and the bowl's side
    // with the same close-up
    b.style.transformOrigin = '';
    b.style.transform = 'translate(' + (k * (0.5 - qx) * 100).toFixed(2) + '%,' + (k * (0.5 - qy) * 100).toFixed(2) + '%) scale(' + k.toFixed(3) + ')';
    if (B3D) B3D.zoom(k, 100 * (qx - 0.5), 100 * (qy - 0.5));
  }


  function buildSettings() {
    // v0.27 the debt payback numbers (data.js CFG); [id, label, step or 'text']
    const rows = [
      ['s_rounds', '라운드 수 (마지막 라운드 소원값을 치르면 목표 달성)', 1], ['s_spins', '라운드당 스핀', 1],
      ['s_draw', '라운드마다 가방에서 꺼내는 주사위 수', 1], ['s_slots', '룰렛에 베팅할 수 있는 주사위 수', 1],   // v0.75 (was 굴리는)
      ['s_start', '시작 칩', 1], ['s_debt', '라운드별 소원값 (쉼표로, 모자라면 마지막 값)', 'text'],
      ['s_pay', '눈별 당첨금 1~6 (쉼표로)', 'text'],
      ['s_stack', '겹침 하나마다 배율 증가 (2개 = 1 + 이 값)', 0.05],
      ['s_N0', '처음 룰렛 칸 수 (6~36)', 1], ['s_capN', '룰렛 칸 상한 (이보다 커지지 않음)', 1],
      ['s_jackMul', '잭팟 (그 라운드 소원값 × 이 값)', 0.05],   // v0.31 one number: the jackpot does not grow
      ['s_seed', '시드 (비우면 무작위)', 'text']
    ];
    // v0.11: three sections — screen and sound (applies now), rules, test numbers (both from a new game)
    let h = '<h3 class="sec full">화면 · 소리 <span class="muted small">바로 적용</span></h3>';
    h += '<label for="s_anim">돌리기·당첨 연출</label><input id="s_anim" type="checkbox" checked>';
    h += '<label for="s_zoom">정산 확대 (칩이 들어올 때 흑판 쪽으로)</label><input id="s_zoom" type="checkbox">';   // v0.87.9
    if (FX) {
      h += '<label for="s_snd">소리 (M)</label><input id="s_snd" type="checkbox">';
      if (MUSIC) h += '<label for="s_music">음악 <output id="s_music_n"></output></label><input id="s_music" type="range" min="0" max="100" step="1">';
      h += '<label for="s_fxvol">효과음 <output id="s_fxvol_n"></output></label><input id="s_fxvol" type="range" min="0" max="100" step="1">';
      h += '<label for="s_shk">화면 흔들림</label><input id="s_shk" type="checkbox">';
      h += '<label for="s_rich">화려한 당첨 연출 (끄면 입자 · 동전 수를 줄임)</label><input id="s_rich" type="checkbox">';
    }
    // v0.46 the board in depth (board3d.js), kept in this browser; hidden where WebGL does not work
    if (B3D && window.WebGLRenderingContext) h += '<label for="s_b3d">입체 룰렛 (룰렛을 기울이고 주사위 · 공을 입체로)</label><input id="s_b3d" type="checkbox">';
    h += '<label for="s_cheat">치트 버튼 (돌리기 위: 칩·당첨·꽝, 치트 + 로 더 보기, 시험용)</label><input id="s_cheat" type="checkbox">';
    h += '<h3 class="sec full">규칙 <span class="muted small">새 게임부터</span></h3>';
    // v0.75 the abilities are off (no checkbox; cfg.abil stays for a test); a jackpot die makes the jackpot x1.3
    h += '<label for="s_jack">오델의 잭팟 칸 (베팅하고 나오면 이번 소원값만큼 · 잭팟 주사위 ×' + D.CFG.jackDie + ')</label><input id="s_jack" type="checkbox">';
    h += '<h3 class="sec full">시험값 <span class="muted small">새 게임부터</span></h3>';
    rows.forEach(function (r) {
      const text = r[2] === 'text';
      h += '<label for="' + r[0] + '">' + r[1] + '</label><input id="' + r[0] + '" type="' + (text ? 'text' : 'number') + '"' + (text ? '' : ' step="' + r[2] + '"') + '>';
    });
    h += '<p class="muted full small" id="s_piles"></p>';
    // v0.76.1 the step-2 rule (was "카드를 하나 고를 때마다 휠이 1~3칸 커져")
    h += '<p class="muted full small">라운드 끝에 칩이 소원값보다 적으면 게임 오버 · 치르면 오델이 룰렛에 ' + D.CFG.autoN + '칸 더해 (특수 칸 카드면 그 칸, 상한까지)</p>';
    h += '<span></span><button id="s_go" type="button">이 설정으로 새 게임</button>';
    // v0.86.0 back to the title (in a run: a second press within 3 s; title.css hides it on the title and the select screen)
    h += '<span></span><button id="s_title" type="button">' + D.SCREEN.toTitle[0] + '</button>';
    $('setForm').innerHTML = h;
    $('s_title').addEventListener('click', toTitleBtn);
    $('s_anim').addEventListener('change', function () {
      anim = this.checked;
      if (!anim && show) endShow(true);
      if (!anim && window.I3STAGE) window.I3STAGE.reset();
      if (STAND) STAND.motion(anim);   // v0.48 the stands stop moving (their pictures still change)
      prsSync();   // v0.81.0 the pressure layer goes (or comes back)
    });
    // v0.87.9 the settlement close-up (kept in this browser; on unless turned off)
    $('s_zoom').checked = szPref;
    $('s_zoom').addEventListener('change', function () {
      szPref = this.checked;
      try { localStorage.setItem('i3a.zoom', szPref ? '1' : '0'); } catch (e) { /* not kept */ }
      if (!szPref && show && szOn()) endShow(true);
    });
    if ($('s_b3d')) {
      $('s_b3d').checked = B3D.want;
      $('s_b3d').addEventListener('change', function () {
        B3D.enable(this.checked);
        clipWedges();   // v0.49 the near pockets cut under the lip, or whole again
        placeHub();     // v0.85.0 the hub's words out under the wheel model, or back in the hub
        if (S) { renderBoard(); renderWheel(); renderHud(); }   // the flat dice and ball come back, or go (v0.56 the wall, the dealer)
        prsSync();
      });
    }
    $('s_cheat').checked = cheatOn;
    $('s_cheat').addEventListener('change', function () {
      cheatOn = this.checked;
      try { localStorage.setItem('i3a.cheat', cheatOn ? '1' : '0'); } catch (e) { /* not kept */ }
      renderCheat();
      fitZoom();
    });
    if (FX) {
      $('s_snd').checked = FX.opt.sound;
      $('s_shk').checked = FX.opt.shake;
      $('s_rich').checked = FX.opt.rich;
      $('s_snd').addEventListener('change', function () { setSound(this.checked); });
      const volumeLabel = function (id, value) { $(id).value = Math.round(value * 100); $(id + '_n').textContent = ' ' + Math.round(value * 100) + '%'; };
      volumeLabel('s_fxvol', FX.opt.volume);
      $('s_fxvol').addEventListener('input', function () { const v = Number(this.value) / 100; FX.set('volume', v); volumeLabel('s_fxvol', v); });
      if (MUSIC) {
        volumeLabel('s_music', MUSIC.volume());
        $('s_music').addEventListener('input', function () { const v = Number(this.value) / 100; MUSIC.volume(v); volumeLabel('s_music', v); });
      }
      $('s_shk').addEventListener('change', function () { FX.set('shake', this.checked); });
      $('s_rich').addEventListener('change', function () { FX.set('rich', this.checked); prsSync(); });
    }
    $('s_go').addEventListener('click', applySettings);
    ['s_rounds', 's_debt'].forEach(function (id) { $(id).addEventListener('input', debtPreview); });
  }
  function fillSettings() {
    const c = S.cfg;
    $('s_jack').checked = !!c.jack;
    $('s_rounds').value = c.rounds; $('s_spins').value = c.spins;
    $('s_draw').value = c.draw; $('s_slots').value = c.slots;
    $('s_start').value = c.start; $('s_debt').value = c.debt.join(', ');
    $('s_pay').value = c.pay.join(', '); $('s_stack').value = c.stack;
    $('s_N0').value = c.N0; $('s_capN').value = c.capN;
    $('s_jackMul').value = c.jackMul;
    $('s_seed').value = lastOpt.seed !== undefined ? lastOpt.seed : '';
    debtPreview();
  }
  function num(id, lo, hi, dflt) {
    const v = Number($(id).value);
    if ($(id).value === '' || !isFinite(v)) return dflt;
    return Math.min(hi, Math.max(lo, v));
  }
  // digits are used as they are; any other text becomes a number (FNV-1a) so "전당포" is a seed too
  function seedOf(txt) {
    if (/^\d+$/.test(txt)) return Number(txt);
    let h = 0x811c9dc5;
    for (let i = 0; i < txt.length; i++) { h ^= txt.charCodeAt(i); h = Math.imul(h, 0x01000193) >>> 0; }
    return h;
  }
  // "5, 16, 23" -> [5, 16, 23]; anything that is not a positive number is dropped; nothing left -> null (keep the default)
  function tableOf(txt) {
    const a = String(txt).split(/[\s,]+/).map(Number).filter(function (v) { return isFinite(v) && v > 0; }).slice(0, 100);
    return a.length ? a.map(function (v) { return Math.round(Math.min(v, 1e9)); }) : null;
  }
  // v0.27 the debts of the rounds, read from the form (a short table repeats its last value)
  function debtPreview() {
    const rounds = Math.round(num('s_rounds', 1, 50, D.CFG.rounds));
    const t = tableOf($('s_debt').value) || D.CFG.debt;
    const out = [];
    let sum = 0;
    for (let r = 1; r <= rounds; r++) { const d = t[Math.min(r, t.length) - 1]; sum += d; if (r <= 20) out.push('R' + r + ' ' + d); }
    $('s_piles').textContent = '라운드별 소원값: ' + out.join(' · ') + (rounds > 20 ? ' …' : '') + ' (합 ' + sum + ')';
  }
  function applySettings() {
    const d = D.CFG;
    const N0 = Math.round(num('s_N0', 6, 36, d.N0));
    const pay = tableOf($('s_pay').value);
    const cfg = {
      jack: $('s_jack').checked ? 1 : 0,
      rounds: Math.round(num('s_rounds', 1, 50, d.rounds)),
      spins: Math.round(num('s_spins', 1, 30, d.spins)),
      draw: Math.round(num('s_draw', 1, 12, d.draw)),
      slots: Math.round(num('s_slots', 1, 12, d.slots)),
      start: Math.round(num('s_start', 0, 100000, d.start)),
      debt: tableOf($('s_debt').value) || d.debt.slice(),
      pay: pay && pay.length >= 6 ? pay.slice(0, 6) : d.pay.slice(),   // six numbers or the default
      stack: num('s_stack', 0, 5, d.stack),
      N0: N0,
      capN: Math.max(N0, Math.round(num('s_capN', 6, 60, d.capN))),
      jackMul: num('s_jackMul', 0, 10, d.jackMul)
    };
    const seedTxt = $('s_seed').value.trim();
    // v0.12 keeps the character. v0.86.0 on the title or the select screen no game starts: the next face starts with these
    // settings (and a seed typed here)
    start({ cfg: cfg, seed: seedTxt === '' ? undefined : seedOf(seedTxt), char: scr === 'game' ? lastOpt.char : undefined });
    if (scr !== 'game') { toast('설정 적용'); return; }
    if (!S.char) { openSelect('set'); toast('설정 적용 · 캐릭터를 골라'); return; }   // no character yet: pick one first
    toast('새 게임 시작 (시드 ' + S.seed + ')');
  }
  // ---------- actions
  function clearSel() { selId = 0; }
  // v0.86.0 hold: the start lines wait (pickChar says them with greet once the table room has lit). On the title or the select
  // screen (picking) a run starts with no lines: the one behind them, or the settings applied there
  function start(opt, hold) {
    if (!(opt && opt.tut)) tbClear(true);   // v0.87.61 the tutorial board ends with any new game (its beam may stay to fade; v0.87.71 not its own start)
    lastOpt = opt || {};
    setBag(false);   // v0.75 the bag window closes with the old game
    S = I3.newGame(lastOpt);
    clearSel();
    hoverSq = null;
    busy = false; wonFlash = null;
    if (MUSIC) MUSIC.duck(false);
    if (window.I3PROPS) window.I3PROPS.hold(false);
    endShow(true); lastTier = 0; resetTalk();
    document.body.classList.remove('busy');
    wheelRot = mod(wheelRot, 360);
    ballAng = mod(ballAng, 360);
    ensureWheel(true);
    fillSettings();
    render();
    rollIn();   // v0.28.1 Odel throws the first round's dice (not while the title or the select screen is up)
    run = newRunTalk();
    jackTell();
    if (!hold) greet();
  }
  // the run's first lines (and Odel's memo of the sit)
  function greet() {
    const c = S && I3.charOf(S);
    if (!c || picking) return;
    // v0.23.3 a sit after a game over (4-2): Odel greets the comeback by name, and the character answers (spite)
    // v0.44 a first sit: now and then Odel's greeting for this character (NPC.startBy), and the character answers (pick)
    const back = memo.end === 'over' && !!memo.char, same = back && memo.char === c.id;
    memo.sits++; memo.end = ''; memo.char = c.id; memoSave();
    if (!back) {
      // v0.54 the first three sits in this browser open with the deal (NPC.deal): ten paydays, no way out before
      const deal = memo.sits <= 3 && D.NPC.deal, by = D.NPC.startBy && D.NPC.startBy[c.id];
      if (deal) exchange('start', { name: c.name }, 3, 'pick', 1, null, deal[Math.floor(Math.random() * deal.length)]);
      else if (by && Math.random() < 0.5) exchange('start', null, 3, 'pick', 1, null, by);
      else exchange('start', { name: c.name }, 3, 'pick');
      return;
    }
    exchange(same ? 'retrySame' : 'retryOther', { name: c.name }, 3, 'spite');
  }
  // v0.12: a new run opens the character picker first; the same seed keeps the character. v0.86.0 the select screen
  function newRun() { openSelect('end'); }
  function sameSeed() { start({ cfg: lastOpt.cfg, seed: S.seed, char: lastOpt.char }); }  // same settings, seed and character
  // v0.28.1 in the first three runs Odel explains the jackpot cell once the start lines have been read (round 1, before the
  // first spin, while no die covers it). Presentation only.
  let jackT = 0;
  function jackTell() {
    clearTimeout(jackT);
    if (!S || !S.cfg.jack || memo.told >= 3 || tb) return;   // v0.87.61 the tutorial board's wish tells the jackpot instead
    const s0 = S;
    jackT = setTimeout(function () {
      if (S !== s0 || picking || busy || S.phase !== 'place' || S.round !== 1 || S.spin > 0 || S.jack < 0) return;
      if (A && A.cov[S.jack] && A.cov[S.jack].length) return;
      if (exchange('jackHint', { n: Math.round(S.pot), sq: S.jack + 1 }, 2, 'aim', 0.7)) { memo.told++; memoSave(); }
    }, 4600);   // v0.44 after the greeting and its answer have been read
  }
  // '로' after a vowel or ㄹ, '으로' after other final consonants (Hangul syllables only)
  function roOf(w) {
    const k = w.charCodeAt(w.length - 1) - 0xAC00;
    if (k < 0 || k > 11171) return '로';
    const f = k % 28;
    return f === 0 || f === 8 ? '로' : '으로';
  }

  // ---------- v0.28 dice: pick one in the tray (or keys 1..9), then click a cell; only before the round's first spin.
  // The die covers that cell in the middle and the cells left and right of it (as many as its pips, v0.29). A die already on the wheel moves.
  function free() { return S.bag.filter(function (p) { return p.sq < 0; }); }
  function full() { return I3.placed(S).length >= S.slots; }
  function pickPiece(id) {
    if (busy || !S || (tb && !tb.canPick)) return;
    skipRoll();
    const p = I3.pieceOf(S, id);
    if (!p) return;
    if (!I3.canEdit(S)) { selId = 0; render(); toast(LATE); return; }
    if (p.sq < 0 && full() && selId !== id) { toast('주사위는 ' + S.slots + '개까지 · 베팅한 주사위를 취소하고 베팅해'); return; }
    selId = selId === id ? 0 : id;
    render();
  }
  // v0.28.1 a die covers this round's jackpot cell (A is the analysis of the last render)
  function jackOn() { return !!S && S.jack >= 0 && !!A && !!A.cov[S.jack] && A.cov[S.jack].length > 0; }
  // the jackpot cell lights up the first time it is covered: a ring and a bump on its tag, and Odel names what it would pay
  // (once a round)
  function jackArmed(f) {
    const sq = S.jack, tag = parts[sq] && parts[sq].jt;
    if (tag) restartClass(tag, 'jup');
    if (FX && anim && tag) {
      const p = FX.center(tag);
      if (p) { FX.ring(p.x, p.y, { color: '#ffc400', r1: 40, w: 3, dur: 0.4 }); FX.burst(p.x, p.y, { n: 10, colors: ['#ffc400', '#ffffff'], speed: 120, life: 0.4 }); }
      FX.play('jack');
    }
    if (run.aimDay === S.round) { placedTalk(f); return; }
    run.aimDay = S.round;
    exchange('jackAim', { n: A.cells[sq].jack, sq: sq + 1 }, 2, 'aim', 0.8);
  }
  // v0.13 the dealer remarks on a placed die now and then (UI dice). v0.44 the character only answers her (half the time)
  function placedTalk(f) {
    if (Math.random() < 0.25) exchange('place', { die: dieName(f) }, 1, 'place', 0.5);
  }
  function onCell(sq) {
    if (busy || !S || (tb && !tb.canCell)) return;   // v0.87.61 the tutorial: only its own scene's press (v0.87.71)
    if (S.phase === 'shop') { shopCell(sq); return; }   // v0.77 칸 없애기 picks a plain cell
    skipRoll();
    const at = I3.pieceAt(S, sq);
    if (!I3.canEdit(S)) {
      if (S.phase === 'play') toast(LATE);
      return;
    }
    if (selId) {
      const p = I3.pieceOf(S, selId);
      if (p.sq === sq) { selId = 0; render(); return; }
      const r = I3.place(S, selId, sq);
      if (!r.ok) { toast(r.why); return; }
      const jc0 = jackOn();
      selId = 0;
      render();
      if (FX) FX.play('place');   // v0.87.54 (T-1211-27 B3)
      if (anim) popGlyph(sq);
      if (!jc0 && jackOn()) jackArmed(p.f);   // v0.28.1 the jackpot cell just got covered
      else placedTalk(p.f);
      return;
    }
    if (at) { selId = at.id; render(); return; }
    toast(free().length && !full() ? '주사위를 고르고' + (noKeys() ? '' : '(숫자 키)') + ' 칸을 눌러' : '돌려!');
  }
  function doRemove(id) {
    id = id || selId;
    if (busy || !S || !id) return;
    const p = I3.pieceOf(S, id);
    const r = I3.unplace(S, id);
    if (!r.ok) { toast(r.why); return; }
    if (selId === id) selId = 0;
    if (FX) FX.play('unplace');   // v0.87.54 (T-1211-27 B4)
    toast(dieName(p.f) + ' 뺐어');
    render();
  }
  // v0.30 리라 동전 뒤집기: the picked die turns to its opposite face (the same die again turns it back)
  function flipWhy(id) {
    if (busy) return SPINNING;
    if (!I3.canEdit(S)) return LATE;
    const p = id ? I3.pieceOf(S, id) : null;
    if (!p) return S.flips > 0 ? '주사위를 고른 뒤 뒤집어' : '이번 라운드는 이미 뒤집었어';
    if (!p.flip && S.flips <= 0) return '이번 라운드는 이미 뒤집었어';
    const c = I3.canFlip(S, id);
    return c.ok ? '' : c.why;
  }
  function flipLabel() { const p = selId ? I3.pieceOf(S, selId) : null; return p && p.flip ? '↻ 되돌리기' : '↻ 뒤집기'; }
  function doFlip(id) {
    id = id || selId;
    if (!S || I3.abil(S) !== 'wanderer') return;
    skipRoll();
    const why = flipWhy(id);
    if (why) { toast(why); return; }
    const r = I3.flip(S, id);
    if (!r.ok) { toast(r.why); return; }
    const jc0 = jackOn();
    render();
    const i = S.bag.findIndex(function (p) { return p.id === id; }), p = I3.pieceOf(S, id);
    const card = $('shop').children[i];
    if (anim) {
      restartClass(card, 'flipA');
      if (p.sq >= 0) { restartClass(cells[p.sq], 'flipA'); popGlyph(p.sq); }
      if (FX) {
        const c = FX.center(card);
        if (c) FX.burst(c.x, c.y, { n: 10, colors: ['#a874ff', '#ffe066'], speed: 120, life: 0.4 });
        FX.play('clack', 1);
      }
    }
    toast(r.back ? dieName(r.to) + roOf(dieName(r.to)) + ' 되돌렸어' : dieName(r.from) + ' → ' + dieName(r.to));
    if (!jc0 && jackOn()) jackArmed(p.f);
  }
  function doClear() {
    if (busy || !S) return;
    if (!I3.placed(S).length) { toast('베팅한 주사위가 없어'); return; }
    const r = I3.clearBoard(S);
    if (!r.ok) { toast(r.why); return; }
    selId = 0;
    toast('주사위를 모두 뺐어');
    render();
  }

  // ---------- v0.54 소모처 (admin "소모처 추가하자 총 세군데로 1. 주사위 다시굴리기 2. 카드 다시 뽑기 3. 주사위 눈 강화"): money
  // left over has a use before the round's first spin. 다시 굴리기 (R): Odel throws the dice not on the wheel again (put the good
  // ones on the wheel first); (강화 (U) was here till v0.76);
  // in the card pick 다시 굴리기 (R) brings three new cards (cardBox). Prices are shares of a debt (data.js rrDice, rrCard)
  // that grow with each buy; the price stands in the button and a grey button tells why in its tip.
  // v0.77 강화 (U) is gone (decision A: a die's ★ comes from the shop or the service's ★ 하나); 다시 굴리기 stays
  function sinkCost(n) { return '<span class="cost">' + coinAmt(n) + '</span>'; }
  function rrDiceWhy() {
    if (busy) return SPINNING;
    const c = I3.canRerollDice(S);
    return c.ok ? '' : c.why;
  }
  // the button: the desktop's block right of the dice (#sinkBlock), the narrow tray's bar (#shopBar)
  function sinkBtns(cls) {
    const out = [];
    if (S.cfg.rrDice > 0) {
      const off = S.bag.filter(function (p) { return p.sq < 0; }).length;
      // v0.67.0 .skIc: the sink's D3-5 icon (skin.css)
      const b = button('<span class="skL"><i class="skIc" aria-hidden="true"></i>다시 굴리기</span>' + sinkCost(I3.diceRerollCost(S)) + '<kbd>R</kbd>', rrDiceWhy(), doRerollDice, cls + ' rrDice');
      if (!b.disabled) b.dataset.tip = '꺼낸 주사위 ' + off + '개를 다시 굴려';
      out.push(b);
    }
    return out;
  }
  function renderSinks() {
    const box = $('sinkBlock');
    if (!box) return;
    box.innerHTML = '';
    sinkBtns('skBtn').forEach(function (b) { box.appendChild(b); });
  }
  // v0.78.0 where the money shows: the chalk board's (the desktop frame) or the meter's (narrow screens); num = its figure
  function moneyEl(num) {
    const s = $('slate');
    if (s && s.offsetWidth > 0) return s.querySelector(num ? '.slCol.r .v' : '.slCol.r');
    return document.querySelector(num ? '#meter .money b' : '#meter .money');
  }
  // the money just spent rises red off the money counter
  function spentFx(cost) {
    if (!FX || !anim) return;
    const m = moneyEl(), c = m && FX.center(m);
    if (c) FX.text(c.x, c.y - 12, '−' + cost, { color: '#ff8a8a', size: 18, weight: '900', rise: 18, dur: 0.8 });
    FX.play('buy');   // v0.87.54 chips pushed across (B8)
  }
  function doRerollDice() {
    if (!S || tb) return;   // v0.87.61 off on the tutorial board
    skipRoll();
    const why = rrDiceWhy();
    if (why) { toast(why); return; }
    const r = I3.rerollDice(S);
    if (!r.ok) { toast(r.why); return; }
    spentFx(r.cost);
    render();
    const only = new Set();
    S.bag.forEach(function (p, i) { if (r.ids.indexOf(p.id) >= 0) only.add(i); });
    rollIn(only);
    toast('다시 굴렸어 · −' + r.cost);
    TUT('done', 'T13');   // v0.87.60 the hint band
    if (run && run.rerollAt !== S.round) { run.rerollAt = S.round; if (Math.random() < 0.5) sceneSay('reroll'); }   // v0.87.56 once a round, half the time
  }

  // ---------- v0.28.1 the round opens with Odel throwing this round's dice into the tray: each die flies from the dealer,
  // tumbling through random faces, bounces once and lands on its own face in its slot; then a gold coin drops on the jackpot
  // cell. Presentation only (S already holds the dice): the dice fly in a DOM layer (#diceFly, under the boxes) and the tray
  // keeps their slots empty (renderShop .inAir) until each one lands. Off with "돌리기·당첨 연출"; picking a die or a cell, a
  // spin or a new game finishes it at once.
  let roll = null;   // { hide: tray indexes still in the air, timers, ivs, layer }
  const ROLL_MS = 640, ROLL_GAP = 95, ROLL_HIT = 0.68;   // a die's flight, the gap between dice, the first touch (share)
  // where the dice come from: Odel's hand when she is on screen, else just above the tray's left end
  function rollFrom() {
    const np = $('npcPort'), art = np && (np.querySelector('.pBody') || np.querySelector('.pArt') || np);   // (v0.86.2 the picture's box)
    const r = art ? art.getBoundingClientRect() : null;
    if (r && r.width > 4 && r.bottom > 0 && r.top < innerHeight && r.right > 0 && r.left < innerWidth) {
      return { x: r.left + r.width * 0.6, y: r.top + r.height * 0.45 };
    }
    const b = $('shop').getBoundingClientRect();
    return { x: b.left - 20, y: b.top - 70 };
  }
  // v0.54 only: a Set of tray indexes (다시 굴리기 throws just those again, and no new jackpot coin drops)
  function rollIn(only) {
    endRoll();
    if (!anim || !S || picking || S.phase !== 'place' || S.spin > 0) return;
    const cards = $('shop').querySelectorAll('.dieCard');
    if (!cards.length) return;
    const dt = dealerThrow(), from = dt || rollFrom(), lead = dt ? dt.lead : 0;
    // v0.56 the left hand winds back and throws: the dice leave its reached-out hand (v0.80.0 it draws back after the last one)
    dealerAct('Throw', only ? Array.prototype.filter.call(cards, function (c) { return only.has(+c.dataset.i); }).length : cards.length);
    const layer = document.createElement('div');
    layer.id = 'diceFly';
    layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const r = roll = { hide: new Set(), timers: [], ivs: [], layer: layer };
    const at = function (ms, fn) { r.timers.push(setTimeout(function () { if (roll === r) fn(); }, ms)); };
    let k = 0;
    Array.prototype.forEach.call(cards, function (card) {
      const i = +card.dataset.i, p = S.bag[i], g = card.querySelector('.die.g');
      if (only && !only.has(i)) return;
      const box = g && g.getBoundingClientRect();
      if (!p || !box || box.width < 4) return;
      r.hide.add(i);
      card.classList.add('inAir');
      const w = document.createElement('div');
      w.className = 'fd';
      w.style.cssText = 'left:' + box.left + 'px;top:' + box.top + 'px;font-size:' + box.width + 'px';
      // v0.87.34 (T-1211-14 step 3, admin 12-11: the start's dice flew plain and turned special in the tray) it flies as its
      // own kind from the hand (the tray's three-face picture, box = the tray die as drawn, its grown size in it: skin.css
      // #diceFly .d3) and tumbles only through the faces it can roll, never the same twice running
      const faces = I3.facesOf(S, p);
      const any = function (prev) {
        const o = faces.filter(function (v) { return v !== prev; });
        return (o.length ? o : faces)[Math.floor(Math.random() * (o.length || faces.length))];
      };
      const fly = function (f) { w._f = f; w.innerHTML = die3(f, p.k, '', true); };
      fly(any(0));
      layer.appendChild(w);
      const dx = from.x - (box.left + box.width / 2), dy = from.y - (box.top + box.height / 2);
      const spin = (Math.random() < 0.5 ? -1 : 1) * (720 + 360 * Math.floor(Math.random() * 2));
      const lift = Math.min(170, 50 + Math.abs(dx) * 0.22), hop = box.height * 0.42;
      const tf = function (x, y, a, s) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + Math.round(a) + 'deg) scale(' + s + ')'; };
      const delay = lead + k * ROLL_GAP;
      if (w.animate) {
        w.animate([
          { transform: tf(dx, dy, 0, 0.45), opacity: 0, easing: 'ease-out' },
          { transform: tf(dx * 0.92, dy * 0.92 - lift * 0.3, spin * 0.08, 0.7), opacity: 1, offset: 0.08, easing: 'linear' },
          { transform: tf(dx * 0.42, dy * 0.42 - lift, spin * 0.45, 1.15), offset: 0.4, easing: 'ease-in' },
          { transform: tf(0, 0, spin * 0.82, 1), offset: ROLL_HIT, easing: 'ease-out' },
          { transform: tf(-dx * 0.02, -hop, spin * 0.95, 1), offset: 0.85, easing: 'ease-in' },
          { transform: tf(0, 0, spin, 1), opacity: 1 }
        ], { duration: ROLL_MS, delay: delay, fill: 'both' });
      }
      // the faces tumble until the first touch, then it shows its own face
      at(delay, function () {
        const iv = setInterval(function () { fly(any(w._f)); }, 65);
        r.ivs.push(iv);
        at(ROLL_MS * ROLL_HIT, function () {
          clearInterval(iv);
          fly(p.f);
          if (FX) FX.play('throw');
        });
      });
      at(delay + ROLL_MS, function () {
        if (w.parentNode) w.parentNode.removeChild(w);
        r.hide.delete(i);
        const c2 = $('shop').querySelector('.dieCard[data-i="' + i + '"]');
        if (c2) { c2.classList.remove('inAir'); restartClass(c2, 'landed'); }
        if (FX) {
          FX.play('land');
          if (c2) { const pt0 = FX.center(c2.querySelector('.die.g')); if (pt0) FX.burst(pt0.x, pt0.y + pt0.h * 0.45, { n: 5, colors: ['#e8dcc0', '#9a8f78'], speed: 70, life: 0.3, g: 260, size: 1.8 }); }
        }
        if (!r.hide.size) { endRoll(); render(); if (!only) dropJack(from); }
      });
      k++;
    });
    if (!r.hide.size) endRoll();
  }
  function endRoll() {
    const r = roll;
    if (!r) return;
    roll = null;
    r.timers.forEach(clearTimeout);
    r.ivs.forEach(clearInterval);
    if (r.layer.parentNode) r.layer.parentNode.removeChild(r.layer);
    Array.prototype.forEach.call($('shop').querySelectorAll('.dieCard.inAir'), function (c) { c.classList.remove('inAir'); });
  }
  // a press while the dice are in the air puts them all down at once (then the press does what it does)
  function skipRoll() { if (!roll) return; endRoll(); render(); }
  // v0.28.1 Odel drops a gold coin on this round's jackpot cell: the cell rings and its tag bumps
  function dropJack(from) {
    if (!FX || !anim || !S || S.jack < 0 || !parts[S.jack]) return;
    const sq = S.jack, s0 = S, tag = parts[sq].jt;
    fxScale();
    FX.fly(from.x, from.y, function () { return FX.center(tag); }, { kind: 'coin', size: 10, dur: 0.6, arc: 110, side: 0,
      done: function (x, y) {
        if (S !== s0 || S.jack !== sq) return;
        FX.ring(x, y, { color: '#ffc400', r1: 46, w: 4, dur: 0.45 });
        FX.burst(x, y, { n: 14, colors: ['#ffc400', '#fff1b8', '#ffffff'], speed: 150, life: 0.45, up: 30 });
        FX.play('jack');
        restartClass(tag, 'jup');
        restartClass(cells[sq], 'jdrop');
      } });
  }
  // v0.27 a card may grow the wheel: the ring and the wheel are built again when the cell count changes
  function ensureWheel(force) {
    const key = 'r' + nSq();
    if (!force && key === boardKey && 'w' + nSq() === wheelKey) return;
    if (key !== boardKey) { buildBoard(); sideNow = ''; fitZoom(); }
    if ('w' + nSq() !== wheelKey) buildWheel();
    wheelRot = 0; ballAng = 0;
    setRot();
  }
  // v0.76 Odel's service: card i (keys 1..3 while it is open). A die card opens the bag window (pick mode) to put it in: ＋ on
  // an empty place, ⇄ on a bag die (a full bag: ⇄ only, that die goes); a face card opens it to press a die, then the face that
  // becomes the card's number. The other cards are taken at once. The next round rolls new dice.
  function pickCardUI(i) {
    if (busy || !S || S.phase !== 'pick' || bagUI) return;
    const c = S.offer && S.offer[i];
    if (!c) return;
    if (c.kind === 'die') {
      const faces = c.k === 'fixed' ? [1, 2, 3, 4, 5, 6].map(function () { return c.n; }) : I3.kindOf(c.k).faces;
      openBag({ take: { k: c.k, faces: faces }, add: S.own.length < S.cfg.bagMax, swap: true,
        onPick: function (res) { takeCard(i, res.add ? { add: true } : { swap: res.uid }); } });
      return;
    }
    if (c.kind === 'face') {
      openBag({ face: c.n, pickFace: true, keep: function (d) { return d.faces.some(function (f) { return f !== c.n; }); },
        onPick: function (res) { takeCard(i, { uid: res.uid, fi: res.i }); } });
      return;
    }
    if (c.kind === 'star') {   // v0.77 ★ 하나: a die below ★★ (★★ ones grey)
      openBag({ star: true, keep: function (d) { return I3.starOk(S, d); },
        onPick: function (res) { takeCard(i, { uid: res.uid }); } });
      return;
    }
    takeCard(i, null);
  }
  function takeCard(i, opt) {
    if (busy || !S || S.phase !== 'pick') return;
    const prev = S.round, c = S.offer[i];
    const d = opt && opt.uid ? I3.ownOf(S, opt.uid) : null;
    const r = I3.pickCard(S, i, opt);
    if (!r.ok) { toast(r.why); return; }
    clearSel();
    // v0.87.15 (T-1210-19 follow-up, head: the card's name "floated" over the burning box, then over 돌리기 like a stuck tip) the
    // notice at the band spot (#toast) no longer says the card's name: the light flying from it shows where it went. Only news
    // the box did not show (a die given out for it, a die's new stars) is told, once the box has gone
    const news = (r.out ? kindWord(r.out.k) + ' 내줌' : '') + (c.kind === 'star' && d ? (r.out ? ' · ' : '') + kindWord(d.k) + ' ' + starMarks(d.st) : '');
    ovExit(i, c, function () { afterTake(prev); if (news) toast(news); });   // v0.87.13 the card taken goes, the others burn, then the box (was v0.81.0 burnCards)
  }
  // 용돈: no card, money now (Odel still adds her cell)
  function skipUI() {
    if (busy || !S || S.phase !== 'pick' || bagUI) return;
    const prev = S.round, r = I3.skipService(S);
    if (!r.ok) { toast(r.why); return; }
    clearSel();
    if (FX) FX.play('buy');
    ovExit(-1, null, function () { afterTake(prev); toast('용돈 +' + r.gift); });   // (v0.87.15 told once the box has gone)   // v0.81.0 none taken: all three burn (v0.87.13 in the box, then it goes)
  }
  function afterTake(prev) {
    ensureWheel();
    render();
    if (S.phase === 'shop') { openShopFx(); return; }   // v0.77 after rounds 3 · 6 · 9 the shop first, then the next round
    rollIn();   // v0.28.1 the next round's dice come flying
    afterNext(prev);   // v0.44 no augPick line: the round's opening said over it at once
  }
  // a service card's name in a line: "큰 주사위" · "고정 주사위 3" · "면 바꾸기 · 1눈" · "동전 칸" · "★ 하나"
  function cardName(c) {
    if (c.kind === 'die') return I3.kindOf(c.k).name + (c.k === 'fixed' ? ' ' + c.n : '');
    if (c.kind === 'face') return '면 바꾸기 · ' + c.n + '눈';
    if (c.kind === 'cell') return D.CELL[c.id].name;
    if (c.kind === 'star') return STAR_CARD.name;
    return D.RULE[c.id].name;
  }
  // v0.77 the service's ★ 하나 card (decision A: in 귀한 눈's tier-2 place)
  const STAR_CARD = { name: '★ 하나', text: '주사위 하나에 ★ · 당첨 ×2' };

  // ---------- v0.77 the shop (head task T-1209-10; docs/deckbuild-plan.md 8): after the service of rounds 3 · 6 · 9 Odel's
  // counter opens over the wheel. Four goods (data.js SHOP), each a tile with its stand-in icon (drawn in code, keyed by
  // .shI-<id> for the art to replace) and its price; as many buys as the money allows, then 나가기 starts the next round.
  // 주사위 강화 · 면 바꾸기 · 주사위 버리기 open the bag window's pick mode; 칸 없애기 hides the counter and a plain cell of the
  // wheel is pressed (✕ / Esc gives the counter back).
  let shopUI = null;   // { cell: true } while 칸 없애기 waits for a cell
  function openShopFx() {
    shopUI = null;
    if (FX) FX.play('shop');
  }
  function shopPriceTxt(g) {
    if (g.id !== 'up') return coinAmt(I3.shopPrice(S, g.id));
    // 주사위 강화: the price of a ★ and of a ★★ (the die's level picks one)
    return coinAmt(I3.shopPrice(S, 'up', 0, 0)) + starPic(1, 'shStep') + ' · ' + coinAmt(I3.shopPrice(S, 'up', 0, 1)) + starPic(2, 'shStep');
  }
  // the cheapest this good costs now (for "money short" on the tile)
  function shopMinPrice(id) {
    if (id !== 'up') return I3.shopPrice(S, id);
    let lo = Infinity;
    S.own.forEach(function (d) { if (I3.starOk(S, d)) lo = Math.min(lo, I3.shopPrice(S, 'up', d.uid)); });
    return lo === Infinity ? I3.shopPrice(S, 'up', 0, 0) : lo;
  }
  function shopWhy(id) {
    if (busy) return SPINNING;
    const o = I3.shopOpen(S, id);
    if (!o.ok) return o.why;
    const p = shopMinPrice(id);
    return S.money < p ? '칩이 ' + (p - S.money) + ' 모자라' : '';
  }
  // the overlay box (renderOverlay kind 'shop'): the head with the money, the four tiles, 나가기
  function shopOvBox(box) {
    box.innerHTML = ovHead('라운드 ' + S.round + ' 뒤', '오델의 상점', 'win') +
      '<div class="shMoney">' + coinAmt(S.money) + '</div>';
    const row = document.createElement('div');
    row.className = 'shRow';
    D.SHOP.forEach(function (g, i) {
      const why = shopWhy(g.id);
      const b = button('<span class="shIc shI-' + g.id + '" aria-hidden="true">' + esc(g.icon) + '</span>' +
        '<b class="shN">' + esc(g.name) + '</b><span class="shP">' + shopPriceTxt(g) + '</span><kbd>' + (i + 1) + '</kbd>',
        why, function () { shopPick(g.id); }, 'shTile sh-' + g.id);
      b.dataset.tip = g.text + (why ? '\n⛔ ' + why : '');
      row.appendChild(b);
    });
    box.appendChild(row);
    const bought = (S.shopBuys || []).length;
    const out = goButton('나가기<kbd>Enter</kbd>', busy ? SPINNING : '', shopLeave);
    out.classList.add('shOut');
    out.dataset.tip = bought ? '산 것 ' + bought + '개 · 다음 라운드로' : '사지 않고 다음 라운드로';
    box.appendChild(acts([out]));
  }
  // good id pressed: the bag window (pick a die; 면 바꾸기 a face, then its new number) or the wheel (칸 없애기)
  function shopPick(id) {
    if (busy || !S || S.phase !== 'shop' || bagUI) return;
    const why = shopWhy(id);
    if (why) { toast(why); return; }
    if (id === 'rmCell') { shopUI = { cell: true }; render(); return; }   // the bar over the wheel says it (#shopCellBar)
    const done = function (opt) { shopBuy(id, opt); };
    if (id === 'up') openBag({ shop: 'up', keep: function (d) { return I3.starOk(S, d) && S.money >= I3.shopPrice(S, 'up', d.uid); }, onPick: function (r) { done({ uid: r.uid }); } });
    else if (id === 'face') openBag({ shop: 'face', pickFace: true, pickNum: true, onPick: function (r) { done({ uid: r.uid, fi: r.i, n: r.n }); } });
    else if (id === 'rmDie') openBag({ shop: 'rmDie', keep: function () { return S.own.length > S.cfg.bagMin; }, onPick: function (r) { done({ uid: r.uid }); } });
  }
  function shopBuy(id, opt) {
    const d = opt && opt.uid ? I3.ownOf(S, opt.uid) : null, k = d ? d.k : '';
    const r = I3.buy(S, id, opt);
    if (!r.ok) { toast(r.why); return; }
    spentFx(r.cost);   // (its sound is the buy: v0.87.54 no rise after it)
    const g = I3.shopOf(id);
    toast(g.name + (id === 'up' ? ' · ' + kindWord(k) + ' ' + starMarks(d.st) : id === 'face' ? ' · ' + kindWord(k) + ' ' + opt.n + '눈' : id === 'rmDie' ? ' · ' + kindWord(k) : '') + ' · −' + r.cost);
    if (id === 'rmCell') { shopUI = null; ensureWheel(); }
    render();
    if (run && run.buyAt !== S.round && sceneSay('buy')) run.buyAt = S.round;   // v0.87.56 once a shop
  }
  // 칸 없애기: a cell pressed while it waits (only plain cells; the others say why)
  function shopCell(sq) {
    if (!shopUI || !shopUI.cell) return false;
    if (S.cells[sq]) { toast('보통 칸만 없앨 수 있어'); return true; }
    shopBuy('rmCell', { sq: sq });
    return true;
  }
  function shopCellCancel() { if (!shopUI) return false; shopUI = null; render(); return true; }
  // while 칸 없애기 waits: a small bar over the wheel (the price, ✕ back to the counter); body.shopCell dims the special cells
  function renderShopCell() {
    const on = !!(S && S.phase === 'shop' && shopUI && shopUI.cell);
    document.body.classList.toggle('shopCell', on);
    let bar = $('shopCellBar');
    if (!on) { if (bar) bar.remove(); return; }
    if (!bar) {
      bar = document.createElement('div');
      bar.id = 'shopCellBar';
      bar.addEventListener('click', function (e) { if (e.target.closest('.scX')) shopCellCancel(); });
      document.body.appendChild(bar);
    }
    bar.innerHTML = '<span class="shIc shI-rmCell" aria-hidden="true">' + esc(I3.shopOf('rmCell').icon) + '</span><b>없앨 칸을 눌러</b>' +
      '<span class="shP">' + coinAmt(I3.shopPrice(S, 'rmCell')) + '</span><button type="button" class="scX" aria-label="취소">✕</button>';
  }
  function shopLeave() {
    if (busy || !S || S.phase !== 'shop' || bagUI) return;
    const prev = S.round, r = I3.leaveShop(S);
    if (!r.ok) { toast(r.why); return; }
    shopUI = null;
    clearSel();
    render();
    rollIn();
    afterNext(prev);
  }
  // three new cards: money (서비스 다시 뽑기), or a coin if one is ever given
  function rerollUI() {
    if (busy || !S || S.phase !== 'pick' || bagUI) return;
    const r = I3.reroll(S);
    if (!r.ok) { toast(r.why); return; }
    toast('새 카드 셋' + (r.cost ? ' · −' + r.cost : ''));
    if (r.cost) spentFx(r.cost);
    render();
    if (run && run.redrawAt !== S.round && sceneSay('redraw')) run.redrawAt = S.round;   // v0.87.56 once a window
  }
  // v0.13 the dealer opens the next round, the character answers. v0.44 Odel's line is the one for the round just paid
  // (NPC.roundAt) and the character's roundBy line for that round answers it (comeback and bestRun moved to the settle box)
  function afterNext(prev) {
    if (S.round > memo.best) { memo.best = S.round; memoSave(); }   // the furthest round reached, kept between runs
    if (S.phase !== 'place') return;
    const at = D.NPC.roundAt && D.NPC.roundAt[prev];
    exchange('roundStart', { r: S.round, debt: debtNow() }, 2, 'round', 1, { day: prev }, at || null);
  }

  function lockForSpin() {
    $('result').innerHTML = '<div class="muted">도는 중…</div>';
    $('wheelWrap').classList.remove('hasRes');
    $('spinBtn').disabled = true;
    popSpinPip();   // v0.40
    renderCheat();   // v0.20.1 the cheat buttons wait too (busy is already set)
    $('selbox').innerHTML = '<div class="muted">도는 중…</div>';
    Array.prototype.forEach.call(document.querySelectorAll('#shopDock button, #augs button'), function (b) { b.disabled = true; });
    renderBoard();
    hideTip();   // v0.27.2 no tips while the wheel turns
    renderDeco();   // v0.19 busy: the scrolls roll up
  }
  // ---------- win show (v0.9). Presentation only: S already holds the result; the show replays it in steps
  // and the HUD money climbs coin by coin from moneyShown. Any click or key skips to the end state.
  // v0.27 the tier is what the pieces paid this spin (the pot left out) against the average hit (ev / chance before the spin)
  function tierOf(got, pre) {
    if (!(got > 0)) return -1;
    const avg = pre && pre.chance > 0 && pre.ev > 0 ? pre.ev / pre.chance : 0;
    const x = avg > 0 ? got / avg : 1;
    return x >= 4 ? 4 : x >= 3 ? 3 : x >= 2 ? 2 : x >= 1 ? 1 : 0;
  }
  // what the pieces themselves paid on a spin (no pot, no move bonus, no miss refund)
  function hitSum(e) { return e.hits.reduce(function (s, h) { return s + h.amt; }, 0); }
  function later(sh, ms, fn) {
    sh.timers.push(setTimeout(function () { if (show === sh) fn(); }, Math.max(0, ms)));
  }
  function cb(sh, fn) { return function () { if (show === sh) fn.apply(null, arguments); }; }
  function restartClass(el, cls) {
    if (!el) return;
    el.classList.remove(cls);
    void el.offsetWidth;   // restart the CSS animation
    el.classList.add(cls);
  }
  function popGlyph(sq) { if (parts[sq]) restartClass(parts[sq].g, 'wpop'); }
  // v0.14 effects grow with the board: a 58 px square is scale 1 (fx.js keeps it between 1 and 2.2)
  function fxScale() { if (FX && cells[0]) FX.scale(cells[0].getBoundingClientRect().width / 58); }
  // v0.14 sparks drawn in from round the wheel's rim to a point (the wind-up before a big win). v0.82.0 gold hairlines (L3) that
  // brighten as they arrive, no star shapes
  function charge(to, dur) {
    const wp = FX.center($('wheelWrap'));
    if (!wp || !to) return;
    FX.sparks(to.x, to.y, { n: 24, from: wp.w * 0.62, life0: 0.3, life1: 0.3, drag: 1, g: 0, stagger: Math.max(0.05, dur - 0.1), pal: 'gold', w: 1.2, st: 0.05, inv: true });
  }
  // v0.82.0 (T-1210-05; proto/d3/fx/flipbook/plan.md 1-2 · 6) the wheel's ellipse from its cells' centres (E) and its outer rim (R: 1.62
  // times as wide, 1.68 as tall, 7% of its height higher), as the plan's preview measured them on the 1280 x 720 screen
  function wheelE() {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (let i = 0; i < cells.length; i++) {
      const c = cells[i], b = c && c.isConnected ? c.getBoundingClientRect() : null;
      if (!b || !b.width) continue;
      const x = b.left + b.width / 2, y = b.top + b.height / 2;
      x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y);
    }
    if (x1 <= x0 || y1 <= y0) return null;
    return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, rx: (x1 - x0) / 2, ry: (y1 - y0) / 2 };
  }
  function rimOf(E) { return E ? { x: E.x, y: E.y - E.ry * 0.14, rx: E.rx * 1.62, ry: E.ry * 1.68 } : null; }
  // L4 the room goes dark round the wheel (a: how dark, ms). On the 3D table it is the pressure layer (press.js dim: under the people,
  // the dealer, the wheel and the numbers, so they stay lit; the darker of it and the stage), on the flat board the fx canvas.
  // None with 화려한 당첨 연출 off (flipbook plan 3)
  function winRoom(a, ms, E) {
    if (!FX || !FX.opt.rich) return;
    if (B3D && B3D.on && window.I3PRS && window.I3PRS.dim(a, ms, { on: anim })) return;
    const R = rimOf(E);
    if (E && R) FX.room(E.x, E.y, R.rx, ms / 1000, a);
  }
  // the light of a big win (flipbook plan 2). Tier 2: a small spotlight on the drawn cell and a faint sheen over the wheel. 3+: the
  // room goes dark (2.4 s) and a spotlight falls on the wheel, a long streak across it, the sheen, gold light once round the rim;
  // 4: the red neon twice round the rim, fine electricity on it and gold sparks thrown off it. 화려한 당첨 연출 off: none of it (the
  // cell's streak and its six sparks stay). Reduced motion: fx.js keeps the room, the spotlights and a still streak
  function winLight(sh, tier, cell) {
    if (!FX.opt.rich) return;
    const E = wheelE(), R = rimOf(E), K = FX.scale();
    if (!E) return;
    if (tier === 2) {
      if (cell) FX.spot(cell.x, cell.y, 100 * K, 1.3);
      later(sh, 80, function () { FX.sweep(R, 0.6, 0.3, 1); });
      return;
    }
    winRoom(0.74, 2400, E);
    FX.spot(E.x, E.y + 10, R.rx * 1.02, 2.6);
    later(sh, 60, function () { FX.glint(E.x, E.y, { L: 420, rx: R.rx * 1.05, ry: R.ry * 1.05, life: 0.8, abs: true, rgb: '255,236,200' }); });
    later(sh, 100, function () { FX.rim(R, { life: 1.2, laps: 1.05, rgb: '255,222,150', w: 3.5 }); });
    later(sh, 120, function () { FX.sweep(R, 0.7, 0.42, 0.5); });
    if (tier >= 4) {
      later(sh, 500, function () { FX.rim(R, { life: 1.2, laps: 2, th0: Math.PI / 2, rgb: '255,43,61', w: 4 }); FX.crackle(R, { life: 0.6 }); });
      later(sh, 550, function () { FX.sparks(R.x, R.y, { n: 40, ring: { rx: R.rx, ry: R.ry }, spread: 0.6, v0: 160, v1: 420, g: 900, drag: 0.4, life0: 0.4, life1: 0.8, pal: 'gold', w: 1.5, stagger: 0.5 }); });
    }
  }
  // the jackpot's gem on its cell (the DOM picture, skin.css .jGem), and its empty socket after the break (body.gemGone, ms)
  function jackGem(sq) { return cells[sq] ? FX.center(cells[sq].querySelector('.jGem')) : null; }
  // v0.87.44 (T-1211-23) where a coin starts: the money popped out of the hit cell's band (stage.js), null when none is up
  function stCoin() { const T = window.I3STAGE; return T && T.coin ? T.coin() : null; }
  let gemT = 0;
  // v0.87.43 (T-1211-19) the wheel's jackpot pocket too: its floor with the empty socket (B3D.gemGone)
  function gemGone(ms) {
    clearTimeout(gemT);
    document.body.classList.toggle('gemGone', ms > 0);
    if (B3D && B3D.gemGone) B3D.gemGone(ms > 0);
    if (ms > 0) gemT = setTimeout(function () { document.body.classList.remove('gemGone'); if (B3D && B3D.gemGone) B3D.gemGone(false); }, ms);
  }
  function setWin(v, bump) {
    if (show) show.win = v;
    const el = $('winNum');
    if (!el) return;
    el.textContent = '+' + v;
    if (bump) restartClass(el, 'bump');
  }
  function heat(t) {
    [$('wheelWrap'), $('board')].forEach(function (el) {
      if (!el) return;
      for (let i = 1; i <= 4; i++) el.classList.toggle('heat' + i, i === t);
    });
  }
  // v0.81.0 (style E batch 3, proto/d3/fx/flipbook/plan.md 1-2) gold leaf (art/e/fx/flip/leaf, fx.js leaf) and gold dust (L5, light:
  // small gold dots that drift down slowly). Up: flakes thrown up from a point that fall back. Down: flakes and dust coming down
  // over the wheel from above it, as into a light. FX.n (in fx.js) thins them with 화려한 당첨 연출 off
  function leafUp(p, n) {
    if (!FX || !p) return;
    FX.leaf({ x: p.x, y: p.y, n: n, ang: -Math.PI / 2, spread: 1.3, v0: 260, v1: 460, g: 520, drag: 0.3, life0: 1.2, life1: 1.8, sz0: 14, sz1: 22, spin: 9, sway: 22 });
  }
  function leafDown(wp, n, dust) {
    if (!FX || !wp) return;
    const w = Math.max(420, wp.w * 1.6);
    FX.leaf({ x: wp.x - 30, y: wp.y - 190, area: { w: w, h: 120 }, n: n, ang: Math.PI / 2, spread: 0.8, v0: 40, v1: 110, g: 70, drag: 0.5,
      life0: 1.8, life1: 2.6, sz0: 14, sz1: 24, spin: 5, sway: 26, stagger: 0.7 });
    if (dust) goldDust(wp.x, wp.y - 80, w, 260, dust, 2.4);
  }
  // (v0.82.0 the dust is fx.js motes: specks that twinkle and now and then catch the light, falling slowly through dur)
  function goldDust(x, y, w, h, n, dur) {
    if (!FX || REDUCE || !anim) return;
    FX.motes(x, y - h * 0.3, { n: n, area: { w: w, h: h * 0.6 }, ang: Math.PI / 2, spread: 0.4, v0: 20, v1: 80, g: 30, drag: 0.7, life0: 1.6, life1: 2.6,
      sz0: 1.5, sz1: 3.2, stagger: Math.min(1, dur * 0.4), sway: 16 });
  }
  function pieceSq(h) { const p = I3.pieceOf(S, h.id); return p && p.sq >= 0 ? p.sq : -1; }
  // v0.25 where the coins fly to: the HUD chip count (FX.fly calls it each frame, the HUD is redrawn as they land)
  function moneyPt() { return FX.center(moneyEl(true)); }   // v0.27.5 the meter's money (v0.78.0 the board's)
  // v0.25 the coins bring the spin's gross into the HUD chips (the cost was already taken at landing)
  function addChips(v) {
    if (moneyShown === null || !v) return;
    moneyShown += v;
    renderHud();
    const chip = moneyEl();
    restartClass(chip, v > 0 ? 'pop' : 'drain');
    if (v > 0) {
      FX.play('coin');
      const p = FX.center(chip);
      if (p) {   // v0.82.0 (flipbook plan L1 · L3) a coin's arrival: a short streak and three gold sparks
        FX.glint(p.x, p.y, { L: 40, life: 0.22 });
        FX.sparks(p.x, p.y, { n: 3, ang: -Math.PI / 2, spread: 1.6, v0: 120, v1: 260, g: 900, drag: 0.3, life0: 0.2, life1: 0.35, pal: 'gold', w: 1.3 });
      }
    }
  }
  function endShow(skip) {
    const sh = show;
    show = null;
    if (sh) sh.timers.forEach(clearTimeout);
    szReset();   // v0.87.9 the close-up is back at once (a skip) or already back
    if (FX && (skip || !sh)) FX.clear();
    if (skip || !sh) { if (window.I3PRS) window.I3PRS.dim(0); gemGone(0); }   // v0.82.0 a skipped win's dark room and empty socket go too
    if (sh && window.I3STAGE) window.I3STAGE.settle(skip);   // v0.20 the fan folds away (at once on a skip; v0.87.48 the one behind the wheel)
    moneyShown = null;
    heat(0);
    if (sh && sh.talk && sh.S === S && !sh.talked) { sh.talked = true; sh.talk(); }
    if (sh && S) { renderHud(); renderResult(); renderOverlay(); }
  }
  // (v0.31: the jackpot no longer grows, so Odel's coin toss onto it after a miss, growJack, is gone)
  // v0.13 what the dealer and the character say about a spin (UI dice for which line and whether the character joins)
  // v0.23.3 streaks (4-2): 3 hits in a row -> hotStreak, every 3rd miss in a row -> missStreak, each once a round at most
  // v0.28 a hit is a spin where a die paid; the jackpot speaks with the jackpot lines (inside the show, or here when the
  // show is off or skipped before the call)
  // v0.44 (admin: Odel talked every spin from small pools) an ordinary hit or miss gets a word TALK_SPIN of the time,
  // and the character answers it about half the time; big hits, streaks, the jackpot and the last-spin danger always talk
  const TALK_SPIN = 0.45;
  function spinTalk(e, tier) {
    const hit = e.hits.length > 0;
    if (hit) { run.winRun++; run.missRun = 0; } else { run.missRun++; run.winRun = 0; }
    if (e.jack) { exchange('jackpot', { n: e.pot }, 3, 'jackpot'); return; }
    if (dangerTalk(e)) return;   // the last spin still short: that is the line, not the spin's
    // v0.87.56 a 동전 칸 that paid or a 다시 칸 that gave the spin back: Odel's scene line in place of the win / miss line
    const sc = e.coin > 0 ? 'coinCell' : e.re ? 'reCell' : '';
    if (hit) {
      const n = hitSum(e);
      if (tier >= 3) exchange('big', { sq: e.num, n: n }, 2, 'big');
      else if (run.winRun >= 3 && run.hotDay !== S.round) { run.hotDay = S.round; exchange('hotStreak', { n: run.winRun }, 2, 'big', 0.7); }
      else if (Math.random() < TALK_SPIN && !(sc && sceneSay(sc, { n: e.coin }, 1))) exchange('win', { sq: e.num, n: n }, 1, 'win', 0.55);
    } else {
      if (run.missRun >= 3 && run.missRun % 3 === 0 && run.missDay !== S.round) {
        run.missDay = S.round;
        exchange('missStreak', { n: run.missRun }, 2, 'miss', 0.7);
      } else if (Math.random() < TALK_SPIN && !(sc && sceneSay(sc, { n: e.coin }, 1))) exchange('miss', { sq: e.num }, 1, 'miss', 0.55);
    }
  }
  // v0.27 one spin left and the money still short of this round's debt: Odel names the gap (once a round).
  // Paying the debt anyway gets comeback when the next round opens (afterNext).
  function dangerTalk(e) {
    if (e.end || S.phase !== 'play' || run.dangerDay === S.round) return false;
    const short = debtNow() - S.money;
    if (S.spins - S.spin > 1 || short <= 0) return false;
    run.dangerDay = S.round;
    if (!wallSay(D.NPC.wall.danger, null, 3, 'spite')) exchange('danger', { short: short }, 3, 'danger');
    return true;
  }
  // v0.28 the multipliers shown one by one after the count: the overlap (n dice on the cell) and the gold cell.
  // Each die's amount already holds them, so the beams show amt / (their product) = the die's own pay.
  // v0.30 the abilities join them: 루체 & 노테's day / night cell, 로카's last spin
  function multChips(e) {
    if (!e.hits.length) return [];
    const out = [];
    if (e.n > 1) out.push({ m: e.mult, name: e.n + '개 겹침' });
    if (e.gold) out.push({ m: S.cfg.goldMul, name: '금 칸' });
    if (e.dn > 1) out.push({ m: e.dn, name: e.dark ? '밤' : '낮' });
    if (e.roka > 1) out.push({ m: e.roka, name: '마지막 스핀' });
    return out;
  }
  // v0.30 the character's ability is on in this run (reads the settings before a run has a character). v0.86.0 unused while
  // the abilities are off: the select screen's info panel would show the ability's name and line with it (title-select-plan 3-2)
  function abilOn() { return !!(S ? S.cfg.abil : D.CFG.abil); }
  function myAbil() { const c = I3.charOf(S); return c && S.cfg.abil && c.ability ? c.ability : null; }
  // the ability tile's tip: the name, the rule, and where it stands now (flip left, this round's cells, the last spin)
  function abilTip(ab) {
    const a = I3.abil(S), live = S.phase === 'place' || S.phase === 'play';
    let now = '';
    if (a === 'wanderer' && live) now = S.flips > 0 && S.phase === 'place' ? '이번 라운드 뒤집기 남음' + (noKeys() ? '' : ' · F')
      : S.bag.some(function (p) { return p.flip; }) ? '이번 라운드 뒤집기 씀' : '다음 라운드에 다시';
    else if (a === 'prelate' && live) now = '이번 라운드: ' + (S.dn === 1 ? '☾ 밤 칸' : '☀ 낮 칸');
    else if (a === 'drill' && live && S.cfg.jack) now = '잭팟 ' + Math.round(S.pot);
    else if (a === 'rider') now = '5눈 ' + pctR(I3.chanceOf(S, 5)) + ' · 6눈 ' + pctR(I3.chanceOf(S, 6));
    else if (a === 'warden' && live) now = I3.lastSpin(S) ? '다음 스핀이 마지막' : '남은 스핀 ' + Math.max(0, S.spins - S.spin);
    return ab.name + '\n' + ab.text + (ab.more ? '\n' + ab.more : '') + (now ? '\n' + now : '');
  }
  // ---------- v0.87.9 (T-1210-14, docs/result-zoom-plan.md) the settlement close-up: when the coins fly the whole page moves
  // in on the chalk board (#slate) like a camera (SZ_MS, no shake) till the board fills about half the screen (SZ_FW of its
  // width, SZ_FH of its height, at most SZ_MAX times; admin 12-10 "더 흑판쪽을 클로즈업", after a score board close-up in a
  // reference clip): the board in the middle, the rest of the room dimmed and a little out of focus behind it (#szDim; the board
  // is lifted over it and over the stage's fans, the coins and sparks stay over all). The money is settled on the board (the
  // count, the gauge, its line wiped and written again, a light once when it covers the debt; at the round's end the debt struck
  // and the round's ring filled, or the gap left red), then it stays SZ_HOLD and moves back before anyone talks. The page (html)
  // takes the transform, so the effects canvas moves with it (fx.js view turns screen boxes back into page px). Only with the
  // show (s_anim), without reduced motion and with 정산 확대 on (s_zoom, kept). Any click or key skips the show and puts it back
  // at once; while it is in, a cover (#szLock) takes the clicks so nothing under it is pressed
  // v0.87.46 (T-1211-24) SZ_LAG: the close-up waits so long after the first coin, so the money popped out of the band (stage.js
  // coin, .3 s) melts into its coins where it stands, not riding the page out to the screen's edge.
  // v0.87.48 (T-1211-25, the head's call on docs/art-winfx-1211.md 7-3) SZ_FAN: a big win (tier 3 and up) and the jackpot wait
  // that much longer when the fan behind the wheel opens (stage.js fanOpen, open in .45 s), so it is seen fully open first
  const SZ_FW = 0.5, SZ_FH = 0.62, SZ_MAX = 3, SZ_MS = 350, SZ_HOLD = 300, SZ_LAG = 240, SZ_FAN = 500;
  let szPref = true, szV = { s: 1, x: 0, y: 0 }, szT = 1, szRaf = 0, szHold = false;
  try { szPref = !DEV || localStorage.getItem('i3a.zoom') !== '0'; } catch (e) { /* kept on */ }   // v0.87.49 off only in the drawer
  function szBoard() { const b = document.querySelector('#slate .slB'); return b && b.offsetWidth ? b : null; }
  function szOK() { return szPref && anim && !REDUCE && !!FX && !!szBoard(); }
  function szOn() { return szV.s !== 1 || !!szRaf; }
  function szEl(id) {
    let k = $(id);
    if (!k) { k = document.createElement('div'); k.id = id; k.hidden = true; k.setAttribute('aria-hidden', 'true'); document.body.appendChild(k); }
    return k;
  }
  // szT: the scale it is going to (or coming from); the dimming follows how far in it is
  function szApply(s, x, y) {
    szV = { s: s, x: x, y: y };
    const h = document.documentElement, on = Math.abs(s - 1) > 1e-4 || Math.abs(x) > 0.01 || Math.abs(y) > 0.01;
    h.classList.toggle('szOn', on);
    h.style.transformOrigin = on ? '0 0' : '';
    h.style.transform = on ? 'translate(' + x.toFixed(2) + 'px,' + y.toFixed(2) + 'px) scale(' + s.toFixed(4) + ')' : '';
    if (FX && FX.view) FX.view(s, x, y);
    const d = $('szDim');
    if (d) { d.hidden = !on; d.style.opacity = on && szT > 1 ? clampN(Math.log(s) / Math.log(szT), 0, 1).toFixed(3) : '0'; }
  }
  // a camera's zoom: the scale goes evenly in its log, round the one point that does not move (where the zoomed view and the
  // whole view meet), so everything slides straight out from it. In: fast, then settling; out: smooth both ends
  function szTween(to, ms, inward, done) {
    cancelAnimationFrame(szRaf);
    const from = szV, t0 = performance.now(), z = Math.abs(to.s - 1) > 1e-4 ? to : from;
    const px = Math.abs(z.s - 1) > 1e-4 ? z.x / (1 - z.s) : 0, py = Math.abs(z.s - 1) > 1e-4 ? z.y / (1 - z.s) : 0;
    const l0 = Math.log(from.s), l1 = Math.log(to.s);
    const step = function (now) {
      const u = Math.min(1, (now - t0) / ms), k = inward ? 1 - Math.pow(1 - u, 3) : u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
      const s = Math.exp(l0 + (l1 - l0) * k);
      szApply(s, px * (1 - s), py * (1 - s));
      if (u < 1) { szRaf = requestAnimationFrame(step); return; }
      szRaf = 0;
      if (done) done();
    };
    szRaf = requestAnimationFrame(step);
  }
  function szLock(on) {
    if (on) { szEl('szLock').hidden = false; szEl('szDim'); return; }
    ['szLock', 'szDim'].forEach(function (id) { const k = $(id); if (k) k.hidden = true; });
  }
  // in: the board as big as SZ_FW / SZ_FH allow, its middle at the screen's middle (as far as the page reaches)
  function szIn(sh) {
    const b = szBoard();
    if (!b || show !== sh) return;
    sh.big = true;   // a press now only skips (doSpin)
    szHold = true;
    hideTip(); closeZoom();
    szLock(true);
    const r = FX.center(b), W = document.documentElement.clientWidth, H = window.innerHeight;
    const s = clampN(Math.min(SZ_FW * W / r.w, SZ_FH * H / r.h), 1.3, SZ_MAX);
    const ox = clampN(r.x - W / (2 * s), 0, W - W / s), oy = clampN(r.y - H / (2 * s), 0, H - H / s);
    szT = s;
    szTween({ s: s, x: -ox * s, y: -oy * s }, SZ_MS, true);
  }
  // v0.87.46 (T-1211-24) in once the money popped out of the band has melted into its first coins (stage.js popWait): its
  // timers run late after a heavy moment (the jackpot's break), the first coin with them, so SZ_LAG alone was not enough.
  // At most SZ_WAIT more
  const SZ_WAIT = 500;
  function szGo(sh, waited) {
    const T = window.I3STAGE, w = T && T.popWait ? T.popWait() : 0;
    if (!w || waited >= SZ_WAIT) { szIn(sh); return; }
    const d = w < 0 ? 40 : w;
    later(sh, d, function () { szGo(sh, waited + d); });
  }
  // the money is all in: the board's line is written again (renderSlate) if it changed
  function szSettle() { szHold = false; renderHud(); }
  function szOut(sh) { if (show === sh) szTween({ s: 1, x: 0, y: 0 }, SZ_MS, false, function () { szApply(1, 0, 0); szLock(false); }); }
  function szReset() {
    cancelAnimationFrame(szRaf); szRaf = 0;
    szHold = false;
    if (szV.s !== 1 || szV.x || szV.y) szApply(1, 0, 0);
    szLock(false);
    const sl = $('slate');
    if (sl) sl.classList.remove('szPaid', 'szLost');
  }
  function openShow(ctx) {
    endShow(true);
    show = { big: ctx.tier >= 2 || ctx.jack, timers: [], win: 0, cls: '' };
    moneyShown = ctx.money0;
  }
  function runShow(e, ctx) {
    const sh = show;
    if (!sh || !FX) return;
    const tier = ctx.tier, T = TIER[Math.max(0, tier)];
    // v0.87.12 (T-1210-16) on the board in depth no orb: the flat #ball is display:none there (its box 0 0 0 0, so the orb flew
    // in from the screen's top left), and from the drawn ball it is only a second white dot beside it, the ball already in
    // its pocket. The cell's glint (below) stays
    const bb = FX.center($('ball')), ballPt = bb && bb.w ? bb : null;
    const numPt = FX.center(cells[e.sq]);
    const big = $('result').querySelector('.big');
    restartClass(big, 'land');
    let t = 0, money = 0;   // money: what the coins have brought into the HUD so far
    // v0.87.9 the settlement close-up: when money comes in or the round ends (not on a plain miss). zIn(at) starts it once
    const Z = szOK() && (e.got > 0 || !!e.end) ? { at: -1 } : null;
    const zIn = function (at) { if (Z && Z.at < 0) { Z.at = at; later(sh, at, function () { szGo(sh, 0); }); } };
    // 1. the ball's light drops onto the drawn cell
    const hs = hitSum(e), lit = hs > 0, rich = FX.opt.rich;
    const orbC = tier >= 0 ? T.c : e.jack ? '#ff5a6a' : '#b8c2d4';
    fxScale();
    if (ballPt && numPt) FX.fly(ballPt.x, ballPt.y, numPt, { kind: 'orb', color: orbC, size: 8, dur: 0.28, arc: 40, side: 0 });
    later(sh, 280, function () {
      if (!numPt) return;
      // v0.82.0 (T-1210-05, flipbook plan 1-2: L1 · L2 · L3 · L5) no ring, column, flash or burst at the cell: a lens streak and a thin
      // ring on the wheel's tilt, and sparks. A win: gold sparks thrown up that fall back (longer streak, more sparks the bigger the
      // tier; six with 화려한 당첨 연출 off), from tier 1 gold dust round the cell. A miss: a small cold streak, steel sparks low along
      // the ball's way
      if (lit) {
        FX.glint(numPt.x, numPt.y, { L: [90, 110, 130, 150, 170][tier], rx: 60 + tier * 14, ry: 32 + tier * 8, life: 0.45 });
        FX.sparks(numPt.x, numPt.y, { n: rich ? [12, 16, 20, 26, 30][tier] : 6, exact: true, ang: -Math.PI / 2, spread: 0.9, v0: 260, v1: 620, g: 1250, drag: 0.4,
          life0: 0.45, life1: 0.9, pal: 'gold', w: 1.4, st: 0.035 });
        if (tier >= 1 && rich) FX.motes(numPt.x, numPt.y, { n: 18 + tier * 6, ang: -Math.PI / 2, spread: 2.2, v0: 40, v1: 180, g: 60, drag: 0.35, life0: 1, life1: 1.8, sz0: 1.2, sz1: 2.8, sway: 12 });
        FX.play('beam');
      } else {
        const W0 = wheelE(), tg = W0 ? Math.atan2(numPt.y - W0.y, numPt.x - W0.x) + Math.PI / 2 : 0;
        FX.play('thud');
        restartClass($('result').querySelector('.bad'), 'nope');
        FX.glint(numPt.x, numPt.y, { L: 70, rx: 40, ry: 22, life: 0.3, rgb: e.jack ? '255,214,220' : '235,242,255' });
        FX.sparks(numPt.x, numPt.y, { n: rich ? 14 : 4, exact: true, ang: tg - 0.35, spread: 0.8, v0: 200, v1: 620, g: 1100, drag: 0.3, life0: 0.2, life1: 0.5, pal: 'steel', w: 1.1, st: 0.04 });
        // (v0.87.44 T-1211-23 no word on a miss: the covered bands go out, stage.js; a 동전 칸 still says so)
        if (e.coin) FX.text(numPt.x, numPt.y - 20, '동전', { color: CELL_C.coin, size: 30, weight: '900', rise: 24, dur: 0.8 });
        if (e.got > 0) {   // v0.76 a 동전 칸 no die covers (v0.87.9 with the close-up its coins land once the board is near)
          FX.text(numPt.x, numPt.y - 46, '+' + e.got, { color: '#f2d79a', size: 20, weight: '900', rise: 20 });
          if (Z) later(sh, SZ_MS, function () { addChips(e.got); });
          else addChips(e.got);
        }
      }
    });
    if (!lit && e.got > 0) money += e.got;
    t = 300;
    if (Z && !lit && e.got > 0) { zIn(280); t = 280 + SZ_MS + 250; }   // (a short one)
    // 2. win: a beam to each die that paid (smallest first) with its own pay, then the multipliers, then the climax
    const W = hs;
    if (hs > 0 && numPt) {
      const chips = multChips(e);
      let M = 1;
      chips.forEach(function (c) { M *= c.m; });
      const ws = e.hits.slice().sort(function (a, b) { return a.amt - b.amt; });
      const gap = Math.max(70, Math.min(150, 520 / ws.length));
      t += 40;
      let base0 = 0;
      ws.forEach(function (h, i) {
        const base = h.amt / M;
        later(sh, t + i * gap, function () {
          const sq = pieceSq(h), p = sq >= 0 ? FX.center(cells[sq]) : null;
          const col = T.c;
          if (p) {   // v0.14 a beam, a light pillar on the die and a glowing number (v0.82.0 gold light: a streak and sparks, no burst)
            if (sq !== e.sq) FX.beam(numPt.x, numPt.y, p.x, p.y, { color: col, w: 3.5, dur: 0.45 });
            FX.glint(p.x, p.y, { L: 60, rx: 30, ry: 16, life: 0.4 });
            FX.pillar(p.x, p.y, { color: '#d9ad55', w: 26, h: 110, dur: 0.55 });
            FX.sparks(p.x, p.y, { n: rich ? 8 : 3, exact: true, ang: -Math.PI / 2, spread: 0.8, v0: 180, v1: 420, g: 1100, drag: 0.4, life0: 0.35, life1: 0.6, pal: 'gold', w: 1.2 });
            FX.text(p.x, p.y - 18, '+' + Math.round(base), { color: '#fff4d6', size: 24, weight: '900', glow: '#d9ad55' });
          }
          if (sq >= 0) popGlyph(sq);
          FX.play('note', Math.min(15, i + 1));
          base0 += base;
          setWin(Math.round(base0), true);
        });
      });
      t += ws.length * gap + 120;
      // multipliers, one by one, each one moving the count
      let prod = 1;
      const hitTotal = ws.reduce(function (s, h) { return s + h.amt / M; }, 0);
      chips.forEach(function (c, i) {
        later(sh, t + i * 240, function () {
          prod *= c.m;
          const v = i === chips.length - 1 ? hs : Math.round(hitTotal * prod);
          setWin(v, true);
          const p = FX.center($('winNum'));
          if (p) {   // v0.14 bigger glowing chip text (v0.82.0 E gold, a streak and a few sparks)
            FX.text(p.x, p.y - 30, c.name + ' ×' + r2(c.m), { color: '#f2d79a', size: 22, rise: 30, weight: '900', glow: '#c08a36' });
            FX.glint(p.x, p.y, { L: 80, rx: 44, ry: 24, life: 0.4 });
            FX.sparks(p.x, p.y, { n: rich ? 8 : 3, exact: true, ang: -Math.PI / 2, spread: 1.4, v0: 160, v1: 380, g: 900, drag: 0.4, life0: 0.3, life1: 0.55, pal: 'gold', w: 1.2 });
          }
          FX.play('chip', i);
          FX.shake(3);
        });
      });
      t += chips.length * 240;
      // wind-up for the big tiers: the count swells and the screen starts to shake
      if (tier >= 2) {
        later(sh, t, function () {
          FX.jitter(0.38, 0.5, tier + 1);
          FX.play('rise', 0.38);
          restartClass($('winNum'), 'swell');
          charge(FX.center($('winNum')), 0.36);   // v0.14 sparks rush in to the count
        });
        t += 380;
      }
      // climax
      later(sh, t, function () {
        setWin(W, false);
        sh.cls = 't' + tier;
        if (window.I3STAGE) window.I3STAGE.climax(tier);   // v0.20 a big tier opens the fan (v0.87.48 the one behind the wheel)
        renderDeco();   // v0.19 the right scroll (what it paid) unrolls at the climax
        const el = $('winNum');
        if (el) { el.classList.remove('swell'); el.classList.add(sh.cls); restartClass(el, 'bump'); }
        const wp = FX.center($('wheelWrap'));
        const p = FX.center(el) || wp;
        // v0.82.0 (T-1210-05, flipbook plan 2): no burst, rings, flash, turning rays, side cannons or rainbow sparks. The tiers differ
        // by how far the light reaches: the count's streak (all), a spotlight on the cell (2), the dark room and the wheel lit (3),
        // the red neon on the rim (4) — winLight
        if (p) FX.glint(p.x, p.y, { L: 70 + 20 * tier, life: 0.5 });
        FX.play('burst', tier);
        // v0.87.44 (T-1211-23) no banners (the tier's name, a small win's amount): the money popped out of the band says it
        // (stage.js). Without it (the flat board) a small win's amount still rises over the count
        if (tier < 2 && p && !document.getElementById('stPop')) FX.text(p.x, p.y - 34, '+' + W, { color: '#fff4d6', size: 30, weight: '900', glow: '#d9ad55', rise: 30, dur: 0.85 });
        if (tier >= 2 && wp) {
          FX.shake(T.shake);
          heat(tier);
          // v0.81.0 (style E batch 3, proto/d3/fx/flipbook/plan.md 2): no confetti. Tier 2: seven flakes of gold leaf thrown up from
          // the cell; 3+: 10 + 5 x tier drifting down over the wheel (as into a light from above) and gold dust (v0.82.0 90 + 30 x tier)
          if (tier === 2) leafUp(p || wp, 7);
          else leafDown(wp, 10 + 5 * tier, 90 + 30 * tier);
          winLight(sh, tier, numPt);
        }
      });
      t += tier >= 2 ? 420 : 200;
      // coins from the count to the money; each one adds its share (v0.87.9 the close-up starts with them, unless the jackpot
      // follows: then with its coins, so its break is seen on the wheel)
      if (!(e.jack && e.pot > 0)) zIn(t + SZ_LAG + (rich && tier >= 3 ? SZ_FAN : 0));
      const nC = FX.n(Math.round(T.coins * 1.5)), share = Math.floor(W / nC);
      // v0.87.9 once the step's sum is set (shut), a coin still in the air (slow frames slow the effects) adds nothing more
      const B = { shut: false };
      money += W;
      for (let i = 0; i < nC; i++) {
        const amt = i === nC - 1 ? W - share * (nC - 1) : share;
        later(sh, t + i * 40, function () {
          const p = stCoin() || FX.center($('winNum'));   // v0.87.44 from the money popped out of the band
          if (!p) { addChips(amt); return; }
          FX.fly(p.x, p.y, moneyPt, { kind: 'coin', size: 9, dur: 0.52 + Math.random() * 0.13, arc: 80 + Math.random() * 60,
            done: cb(sh, function () { if (!B.shut) addChips(amt); }) });
        });
      }
      t += nC * 40 + 700;
      const after = ctx.money0 + money;
      later(sh, t, function () { B.shut = true; if (moneyShown !== after) { moneyShown = after; renderHud(); } });
    }
    // 2b. v0.28 Odel's jackpot cell (the stage of the old check): above every win tier. mate = the jackpot was overlapped
    if (e.jack && e.pot > 0) {
      const mate = e.n > 1, pot = e.pot;
      // v0.82.0 (T-1210-05, flipbook plan 2 "잭팟 시간표"; the art lead's order, plan 6-5: the room goes out and the gem cracks,
      // it breaks, the stage's fans and medallion, the neon round the rim and the gold dust) no burst, rings, column, white flash,
      // gold frame, turning rays, side cannons or rainbow sparks.
      // The wind-up: the room goes out (0.7, 3.4 s), a small light on the gem, hairline cracks spread over it, the screen trembles
      later(sh, t, function () {
        const gem = jackGem(e.sq) || numPt;
        winRoom(0.7, 3400, wheelE());
        if (gem) {
          if (rich) FX.spot(gem.x, gem.y, 70 * FX.scale(), 0.6);
          FX.cracks(gem.x, gem.y, Math.max(12, (gem.w || 24) * 0.5), 0.56);
        }
        FX.jitter(0.55, 1, mate ? 9 : 7);
        FX.play('crack');   // v0.87.54 the gem cracks (D7), it breaks with burst(4) 560 ms on
      });
      t += 560;
      // the call, the break: the gem's socket goes empty, a long streak and a ring, the gem's ten pieces, red sparks, glass, the
      // electricity out to the rim, then the red neon twice round the rim, the spotlight and the sheen, leaf and dust in the light.
      // The banner gold on ink in the red neon, the pot amount in the result box
      later(sh, t, function () {
        sh.jackDone = true;
        if (window.I3STAGE) window.I3STAGE.jackpot(!!mate, pot);   // the gold fan (v0.87.48 behind the wheel) and the pot popped out in red (v0.87.44)
        renderResult();
        restartClass($('result').querySelector('.ckNum'), 'bump');
        const wp = FX.center($('wheelWrap')), gem = jackGem(e.sq) || numPt, E = wheelE(), R = rimOf(E);
        FX.play('burst', 4); musicDip();
        exchange('jackpot', { n: pot }, 3, 'jackpot'); sh.talked = true;   // v0.13 both voices at the jackpot itself (v0.44 she, then the answer)
        FX.shake(mate ? 16 : 13);
        heat(4);
        if (gem) {
          gemGone(2600);
          FX.glint(gem.x, gem.y, { L: rich ? 340 : 120, rx: 150, ry: 82, life: 0.7, rgb: '255,214,220' });
          FX.shards(gem.x, gem.y, { n: 10, ang: -Math.PI / 2 - 0.3, spread: 3.4, v0: 160, v1: 460, g: 980, drag: 0.5, life0: 0.9, life1: 1.5, sz0: 18, sz1: 34, spin: 14 });
          FX.sparks(gem.x, gem.y, { n: rich ? 34 : 10, exact: true, ang: -Math.PI / 2 - 0.2, spread: 2.2, v0: 260, v1: 720, g: 1100, drag: 0.45, life0: 0.4, life1: 0.85, pal: 'red', w: 1.7 });
          if (rich) {
            FX.slivers(gem.x, gem.y, { n: 26, ang: -Math.PI / 2, spread: 3.6, v0: 160, v1: 520, g: 900, drag: 0.5, life0: 0.7, life1: 1.3, sz0: 8, sz1: 20, spin: 16 });
            if (R) FX.crackle(R, { life: 0.5, gem: gem });
          }
        }
        if (rich && R) {
          const jb = gem ? Math.atan2((gem.y - R.y) / R.ry, (gem.x - R.x) / R.rx) : -Math.PI / 2;
          later(sh, 100, function () { FX.rim(R, { life: 1.3, laps: 2, th0: jb, rgb: '255,43,61', w: 4 }); });
          later(sh, 250, function () { FX.sweep(R, 0.7, 0.4, 0.5); });
          later(sh, 300, function () { FX.spot(E.x, E.y + 10, R.rx * 1.02, 2.8); });
        }
        // (v0.87.44 T-1211-23 no '잭팟!' banner: the pot pops out of the jackpot's band, stage.js)
        if (wp) later(sh, 350, function () { leafDown(wp, 30, 200); });
      });
      t += 700;
      // gold coins from the jackpot cell to the money
      zIn(t + SZ_LAG + (rich ? SZ_FAN : 0));
      money += pot;
      const nJ = FX.n(mate ? 40 : 30), shJ = Math.floor(pot / nJ), BJ = { shut: false };
      for (let i = 0; i < nJ; i++) {
        const amt = i === nJ - 1 ? pot - shJ * (nJ - 1) : shJ;
        later(sh, t + i * 35, function () {
          const p = stCoin() || numPt;   // v0.87.44 from the red pot over the band
          if (!p) { addChips(amt); return; }
          FX.fly(p.x, p.y, moneyPt, { kind: 'coin', size: 8, dur: 0.55 + Math.random() * 0.15, arc: 90 + Math.random() * 70,
            done: cb(sh, function () { if (!BJ.shut) addChips(amt); }) });
        });
      }
      t += nJ * 35 + 750;
      const afterJ = ctx.money0 + money;
      later(sh, t, function () { BJ.shut = true; if (moneyShown !== afterJ) { moneyShown = afterJ; renderHud(); } });
    }
    // 2c. v0.76 the special cells: a covered 동전 칸's coins and a 작은 잭팟 come after the dice; a 다시 칸 gives the spin back
    const extra = hs > 0 ? (e.coin || 0) + (e.sj || 0) : 0;
    if ((extra > 0 || e.re) && numPt) {
      later(sh, t, function () {
        if (e.sj) {
          FX.ring(numPt.x, numPt.y, { color: CELL_C.sj, r1: 96, w: 5 });
          FX.text(numPt.x, numPt.y - 62, '작은 잭팟 +' + e.sj, { color: CELL_C.sj, size: 26, weight: '900', rise: 26, dur: 1.1 });
          FX.play('stamp');
        }
        if (e.coin && hs > 0) FX.text(numPt.x, numPt.y - (e.sj ? 96 : 62), '동전 +' + e.coin, { color: CELL_C.coin, size: 22, weight: '900', rise: 22 });
        if (e.re) {
          FX.ring(numPt.x, numPt.y, { color: CELL_C.re, r1: 72, w: 4 });
          FX.text(numPt.x, numPt.y + 34, '다시 한 번', { color: CELL_C.re, size: 22, weight: '900', rise: 18, dur: 1.0 });
        }
        if (extra) { addChips(extra); FX.play('coin'); }
      });
      money += extra;
      t += 650;
      const afterX = ctx.money0 + money;
      later(sh, t, function () { if (moneyShown !== afterX) { moneyShown = afterX; renderHud(); } });
    }
    // v0.87.9 the close-up: the money is in, the board's line is written again (a round's end with no money: it comes in now)
    if (Z) {
      if (Z.at < 0) { zIn(t); t += SZ_MS + 100; }
      else t = Math.max(t, Z.at + SZ_MS + 100);
      const inNow = ctx.money0 + money;
      later(sh, t, function () { if (moneyShown !== inNow) moneyShown = inNow; szSettle(); });
      t += 450;
    }
    // 3. the round's last spin: this round's debt leaves the money (v0.87.9 on the board: the debt struck, the round's ring
    // filled; not paid: the gap stays red)
    if (e.end) {
      if (e.end.paid) {
        const debt = e.end.debt;
        later(sh, t, function () {
          // (in the close-up under the board, small, so the struck debt and the money stay clear)
          const q = Z && szOn() ? FX.center(szBoard()) : null, p = q ? { x: q.x, y: q.y + q.h / 2 + 10 } : moneyPt();
          if (p) FX.text(p.x, p.y + (q ? 0 : 26), '치름 −' + debt, { color: '#ff8a8a', size: q ? 12 : 22, weight: '900', rise: q ? 4 : 22, dur: 1.0 });
          FX.play('down');
          if (Z) $('slate').classList.add('szPaid');
          addChips(-debt);
        });
        t += 900;
      } else if (Z) {
        later(sh, t, function () { $('slate').classList.add('szLost'); FX.play('unpaid'); });
        t += 700;
      }
    }
    const fin = ctx.money0 + money - (e.end && e.end.paid ? e.end.debt : 0);
    later(sh, t, function () { if (moneyShown !== fin) { moneyShown = fin; renderHud(); } });
    // v0.87.9 it stays a moment (longer after a big win or the jackpot), then back, then the talk
    if (Z) {
      t += SZ_HOLD + (tier >= 2 ? 250 : 0) + (e.jack ? 350 : 0);
      later(sh, t, function () { szOut(sh); });
      t += SZ_MS - 200;
    }
    later(sh, t + 250, function () { endShow(false); });
  }
  function setSound(on) {
    if (!FX) return;
    FX.set('sound', on);
    if (MUSIC) MUSIC.mute(!on);
    const b = $('soundBtn');
    if (b) { b.textContent = on ? '🔊' : '🔇'; b.title = '소리 ' + (on ? '끄기' : '켜기'); b.classList.toggle('off', !on); }   // v0.67.0 .off: skin.css's picture
    const c = $('s_snd');
    if (c) c.checked = on;
    stSw('stSnd', on);   // v0.87.49 the settings pop-up's switch
  }

  // ---------- v0.20.1 cheats (testing): the small buttons over 돌리기 ----------
  // v0.28 the cell a forced spin lands on ({ sq }) or why there is none ({ why }).
  // win: a covered cell (not the jackpot's; best: the one that pays most), miss: a cell no die covers,
  // stack: a cell two or more dice cover
  function cheatTarget(kind, best) {
    if (!I3.placed(S).length) return { why: '베팅한 주사위가 없어 · 주사위를 골라 칸에 베팅해' };
    const sq = I3.cheatCell(S, kind === 'win' ? (best ? 'best' : 'hit') : kind);
    if (sq >= 0) return { sq: sq };
    return { why: kind === 'win' ? '지금 칩을 주는 칸이 없어' : kind === 'miss' ? '모든 칸에 베팅했어 · 꽝이 없어' : '겹친 칸이 없어' };
  }
  const CHEAT_NAME = { win: '당첨', miss: '꽝', stack: '겹침' };   // v0.76 the special cells: cheatCellSpin
  function cheatSpin(kind, best) {
    if (!cheatReady()) return;
    const t = cheatTarget(kind, best);
    if (t.sq === undefined) { toast('치트 ' + CHEAT_NAME[kind] + ': ' + t.why); return; }
    doSpin(t.sq);
  }
  // money + this round's debt (at least 20)
  function cheatMoney() {
    if (!cheatReady()) return;
    const add = Math.max(20, debtNow());
    I3.cheatMoney(S, add);
    moneyShown = null;
    if (FX) FX.play('coin');
    toast('치트 칩: +' + add + ' (지금 ' + S.money + ')');
    render();
  }

  // ---------- v0.20.2 more cheats: the 치트 + tag opens #cheatMore above the row ----------
  // the cheats use Math.random (core cheat* too), so the seeded streams are untouched
  let moreOpen = false;
  function setMore(on) {
    moreOpen = !!on;
    const box = $('cheatMore'), tag = $('chMore');
    if (!box || !tag) return;
    box.hidden = !moreOpen;
    tag.textContent = moreOpen ? '치트 −' : '치트 +';
    tag.setAttribute('aria-expanded', moreOpen ? 'true' : 'false');
  }
  function pickOne(list) { return list[Math.floor(Math.random() * list.length)]; }
  // a cheat that changes the game waits for the spin and the show, and works only while a round is on with no box open
  function cheatReady() {
    if (show) endShow(true);
    return !!(S && !busy && (S.phase === 'play' || S.phase === 'place') && $('overlay').hidden);
  }
  // 스핀 +1: one spin of this round back
  function cheatSpinPlus() {
    if (!cheatReady()) return;
    if (!I3.cheatSpin(S)) { toast('치트 스핀 +1: 이번 라운드 스핀이 아직 다 남아 있어'); return; }
    toast('치트 스핀 +1: 남은 스핀 ' + (S.spins - S.spin));
    render();
  }
  // 라운드 끝: the round ends now with enough money to pay its debt (core cheatRound)
  function cheatEnd() {
    if (!cheatReady()) return;
    const r = S.round;
    const end = I3.cheatRound(S);
    if (!end) { toast('치트 라운드 끝: 지금은 안 돼'); return; }
    clearSel();
    toast('치트 라운드 끝: ' + r + '라운드 소원값을 치렀어');
    render();
  }
  // 잭팟 / 겹친 잭팟: the jackpot cell moves onto a covered cell (the most overlapped one for top) and the spin lands there
  function cheatJack(top) {
    if (!cheatReady()) return;
    const name = top ? '겹친 잭팟' : '잭팟';
    if (!S.cfg.jack) { toast('치트 ' + name + ': 잭팟이 꺼져 있어 (설정)'); return; }
    if (!I3.placed(S).length) { toast('치트 ' + name + ': 베팅한 주사위가 없어'); return; }
    const sq = I3.cheatJack(S, top);
    if (sq < 0) { toast('치트 ' + name + ': 베팅한 칸이 없어'); return; }
    doSpin(sq);
  }
  // v0.76 the special cells: spin onto one (a covered one first); with none on the wheel, a plain cell (a covered one first)
  // becomes one first
  function cheatCellSpin(id) {
    if (!cheatReady()) return;
    const name = D.CELL[id].name;
    if (id === 'sj' && !I3.placed(S).length) { toast('치트 ' + name + ': 베팅한 주사위가 없어'); return; }
    let sq = I3.cheatCell(S, id);
    if (sq < 0 || (id === 'sj' && !I3.payAt(S, sq).n)) sq = I3.cheatPutCell(S, id);
    if (sq < 0) { toast('치트 ' + name + ': 바꿀 칸이 없어'); return; }
    ensureWheel();
    render();
    doSpin(sq);
  }
  const CHEAT_MORE = ['chSpin', 'chEnd', 'chMate', 'chGold', 'chCoin', 'chRe', 'chSj'];
  function renderCheat() {
    const row = $('cheatRow');
    if (!row) return;
    row.hidden = !cheatOn;
    if (!cheatOn || !S) return;
    const off = busy || (S.phase !== 'play' && S.phase !== 'place');
    ['chMoney', 'chWin', 'chMiss', 'chMove', 'chCheck'].concat(CHEAT_MORE).forEach(function (id) { const b = $(id); if (b) b.disabled = off; });
  }

  // forced: the cell to land on (0..N-1; the cheat buttons, tests). A click passes its event, which is ignored.
  function doSpin(forced) {
    if (show) {   // a press during the show skips it; after a small win the same press also spins (fast play)
      const big = show.big;
      endShow(true);
      if (big || !S || (S.phase !== 'play' && S.phase !== 'place') || !$('overlay').hidden) return;
    }
    if (busy || !S) return;
    skipRoll();
    if (tb && !tb.canSpin) return;   // v0.87.61 the tutorial: its two spins only
    if (tb) { TUT('stepEnd'); tb.allow = []; tb.focus = null; }   // v0.87.77 pressed: the band and the light go at once
    if (S.phase === 'place' && !I3.placed(S).length) { toast('주사위를 칸에 베팅해야 돌릴 수 있어'); return; }
    if (tb && !Number.isInteger(forced)) forced = tb.aim;   // ... each set (docs/tutorial-plan.md 10-4, 11)
    const pre = I3.analysis(S), money0 = S.money;   // for the win tier and the money count-up
    frozen = snapBoard();   // the board keeps this look until the ball lands
    const r = I3.spin(S, Number.isInteger(forced) && forced >= 0 && forced < nSq() ? forced : undefined);
    if (!r.ok) { frozen = null; toast(r.why); return; }
    hushAll();   // v0.44 the last exchange is over: the spin's own talk (if any) comes when the ball lands
    renderCandles();   // v0.54 a candle goes out as the wheel starts
    const e = r.entry;
    if (e.jack) { memo.jacks++; memoSave(); }   // v0.28.1 the hint over the jackpot cell stops after the first one
    clearSel();
    const hs = hitSum(e);
    const tier = tierOf(hs, pre);
    lastTier = Math.max(0, tier);
    const fxOn = !!FX && anim;
    wonFlash = fxOn ? null : e.hits.map(function (h) { return h.id; });   // with the show the beams pop them one by one
    const ctx = { pre: pre, money0: money0, tier: tier, jack: e.jack };
    // a long spin with heartbeats before every big win, and now and then before a small one or a miss,
    // so the heartbeat raises hope without giving the result away (UI dice only; the game RNG is untouched)
    // v0.20 the stage (stage.js) picks a notice level 0-5 from the result: the fans, seals and lights climb with it,
    // and the spin runs longer the higher it goes (the jackpot always climbs to the top)
    const ST = fxOn ? window.I3STAGE : null;
    const lv = ST ? ST.pick({ tier: tier, check: e.jack, empty: false }) : 0;
    const hype = fxOn && (ST ? lv >= 2 : (tier >= 2 || e.jack || Math.random() < 0.12));
    const spinMs = SPIN_MS + (ST ? ST.extra(lv) : (hype ? 600 : 0));
    function landed() {
      frozen = null;
      if (fxOn) openShow(ctx);
      // v0.87.44 (T-1211-23) the stage lights the hit cell and pops its band's money out (pay), or puts the bands out on a miss
      if (ST) ST.land({ tier: tier, check: e.jack, mate: e.jack && e.n > 1, sq: e.sq, pay: hs > 0 ? hs : e.got });
      render();
      if (fxOn) runShow(e, ctx);
      // v0.13 the voices: a miss right away; a win once the show ends or is skipped, so the amount is not told early
      if (!fxOn || !show || !(e.got > 0)) spinTalk(e, tier);
      else { show.S = S; show.talk = function () { spinTalk(e, tier); }; }
      if (e.jack && !fxOn) toast('잭팟! +' + e.pot);
    }
    const pocket = e.sq;
    if (!anim) {
      wheelRot += mod(restRot(pocket) - wheelRot, 360);
      ballAng = pocket * STEP;   // v0.32 the ball rests just inside the drawn cell
      ballR = pocketR(pocket);
      setRot();
      landed();
      return;
    }
    busy = true;   // v0.32 rollBall lifts the ball from where it rests onto the cells
    if (MUSIC) MUSIC.duck(true);
    if (window.I3PROPS) window.I3PROPS.hold(true);   // v0.87.17 the beat props step back while the ball runs
    document.body.classList.add('busy');
    lockForSpin();
    // v0.34 with the notice (the fans) the hops play in slow motion under a close-up; the stage times its fans by the
    // real length. Motion-sensitive players (prefers-reduced-motion) keep the plain spin
    const warp = spinWarp(spinMs, hype && !REDUCE);
    if (ST) ST.spin(lv, warp.R, { sq: pocket });   // v0.87.44 the ring's light stops where the ball will
    dealerAct('Spin');   // v0.56 the right hand pushes the wheel along its rim
    const fz = frozen;
    rollBall(pocket, function () {
      busy = false;
      if (MUSIC) MUSIC.duck(false);
      if (window.I3PROPS) window.I3PROPS.hold(false);   // back on the next bar
      document.body.classList.remove('busy');
      landed();
    }, spinMs, hype, warp, function (sq) { const c = fz && fz.cells[sq]; return !!(c && c.total > 0); });
  }

  // ---------- render
  // v0.27 while the wheel turns the board keeps its pre-spin look: the engine has already paid (and may have moved the
  // jackpot), and the board must not tell the result before the ball lands (doSpin takes the snapshot, landed() drops it)
  let frozen = null;
  function snapBoard() {
    return { jack: S.jack, pot: potNow(), cells: (A || I3.analysis(S)).cells };
  }
  function shownJack() { return busy && frozen ? frozen.jack : S.jack; }
  // the pot keeps its pre-spin value while the wheel turns (v0.31 it no longer grows, only a new round changes it)
  function shownPot() { return Math.round(busy && frozen ? frozen.pot : potNow()); }
  // v0.75 what the jackpot pays now: x cfg.jackDie while a 잭팟 주사위 covers its cell
  function potNow() {
    if (S.jack < 0) return S.pot;
    const by = I3.placed(S).filter(function (p) { return I3.aimOf(S, p).indexOf(S.jack) >= 0; }).map(function (p) { return p.id; });
    return S.pot * I3.jackBy(S, by);
  }
  // v0.28.1 "덮으면 잭팟!" over the jackpot cell: round 1 before the first spin, until a jackpot has been won once in this browser
  function hintOn() { return !!S && !!S.cfg.jack && !busy && !picking && S.phase === 'place' && S.round === 1 && S.spin === 0 && memo.jacks < 1; }

  function render() {
    if (!S) return;
    A = I3.analysis(S);
    if (selId && !I3.pieceOf(S, selId)) selId = 0;
    renderStage();
    renderHud();
    renderBoard();
    renderResult();
    renderShop();
    renderSel();
    renderAugs();
    renderRail();
    renderStrips();
    placeFloat();
    renderLog();
    renderSpinBtn();
    renderOverlay();
    renderShopCell();
    renderHelp();
    tipifyAll();
    refreshTip();
    syncZoom();   // v0.75.1 the die in hand keeps its zoom up
    wonFlash = null;
    if (S.phase !== 'over') document.body.classList.remove('trayBurnt');   // v0.81.0 the burnt tray (burnCards) is back for a new game
    if (!busy && !show) prsSync();   // v0.81.0 never mid-spin: after the money is counted, or a new round
  }

  // v0.81.0 the pressure stage (style E batch 3, proto/d3/fx/pressure/plan.md 1): 0 calm .. 4 the edge, from how much of the
  // round's debt the money still lacks (p) and the spins left. None once it is covered, in the card and shop boxes and at the goal;
  // 4 at game over. src/press.js and press.css draw it (the 3D table, 돌리기·당첨 연출 on)
  function prsStage() {
    if (!S) return 0;
    if (S.phase === 'over') return 4;
    if (S.phase !== 'place' && S.phase !== 'play') return 0;
    const debt = debtNow(), short = Math.max(0, debt - S.money);
    if (!debt || !short) return 0;
    const p = short / debt, col = p < 0.25 ? 0 : p < 0.6 ? 1 : 2, left = S.spins - S.spin;
    if (left >= 3) return col ? 1 : 0;
    return left === 2 ? [1, 2, 3][col] : [2, 3, 4][col];
  }
  function prsSync() {
    musicSync();
    if (!window.I3PRS) return;
    window.I3PRS.set(prsStage(), { on: anim && document.body.classList.contains('b3d'), calm: REDUCE, rich: !FX || FX.opt.rich });
  }

  function musicSync() {
    // v0.87.17 (T-1210-22) the beat props follow the track heard; here only whether they are up (props.js)
    if (window.I3PROPS) window.I3PROPS.set({ on: anim, calm: REDUCE, rich: !FX || FX.opt.rich });   // (and the 3D table: props.js looks)
    // v0.87.54 (T-1211-27 G1 · G2) the neon's hum (very low) at the table
    // v0.87.94 (12-16 admin) the rain is the comic's alone (comic.js rainSound: on at the rainy panels, off at the room panel,
    // at the end and at a skip); a screen change only makes sure it is off, never while the comic plays
    if (FX && FX.loop) {
      if (!document.body.classList.contains('cmOn')) FX.loop('rain', false);
      FX.loop('neon', scr === 'game');
    }
    if (!MUSIC) return;
    // v0.87.19 (T-1211-02) the track goes by the round (music.js ROUND_TRACKS: 1-3 ②, 4-6 ③, 7-9 ④, 10 ⑤), no longer by
    // prsStage(): one track lasts its rounds and its game over. The pressure's room (press.js) still follows prsStage()
    // v0.87.61 the tutorial board keeps track ① until its lights (docs/tutorial-plan.md 10-3)
    // v0.87.71 the tutorial (2nd edition) goes on with the title's track (the comic's), the first run's table is dark on ① until its lights
    MUSIC.track(tb ? 'title' : mainDark ? 'idle' : MUSIC.pickTrack(scr, S && S.round, S && S.phase));
  }
  // v0.87.54 (T-1211-27, sfx-plan 3-3) the music steps back 1.5 s for the jackpot's break and the goal (the spin's own duck)
  function musicDip() {
    if (!MUSIC) return;
    MUSIC.duck(true);
    setTimeout(function () { if (!busy) MUSIC.duck(false); }, 1500);
  }

  // v0.27.5 the debt meter right under the wheel, the same at every width: the money, a bar filling toward this round's debt
  // with what it means inside it (N 모자람 / ✓ 치를 수 있어), the debt. It replaces the goal card over the stage and the desktop
  // tray's header line (빚, 판, the money tab and the note were four places). #stat is only the desktop tray's background now.
  // renderHud runs on every coin of the win count: the meter is built once and only its numbers, the bar and the note change,
  // so the bar slides instead of jumping.
  function renderHud() {
    const money = moneyShown !== null ? moneyShown : S.money;   // the win show counts the money up coin by coin
    const debt = debtNow();
    const last = S.round >= S.cfg.rounds;
    const ok = money >= debt;
    const fill = debt > 0 ? Math.max(0, Math.min(1, money / debt)) : 1;
    const m = $('meter');
    if (m) {
      if (!m._b) {
        m.innerHTML = '<div class="mMoney money" tabindex="0"><i class="mIc" aria-hidden="true">🪙</i><b></b></div>' +
          '<div class="mBar"><i></i><span></span></div>' +
          '<div class="mDebt debt" tabindex="0"><b></b><i class="mIc" aria-hidden="true">📜</i></div>';
        m._b = { mo: m.querySelector('.mMoney'), mb: m.querySelector('.mMoney b'), bar: m.querySelector('.mBar > i'),
          note: m.querySelector('.mBar > span'), de: m.querySelector('.mDebt'), db: m.querySelector('.mDebt b') };
      }
      const b = m._b;
      m.classList.toggle('ok', ok);
      m.classList.toggle('warn', !ok);
      b.mb.textContent = money;
      b.db.textContent = debt;
      b.bar.style.width = (fill * 100).toFixed(1) + '%';
      b.note.textContent = ok ? '✓ 치를 수 있어' : (debt - money) + ' 모자람';
      // v0.27.2 tips are one or two short lines
      b.mo.dataset.tip = '칩 ' + money + '\n라운드 끝에 치를 소원값 ' + debt;
      b.de.dataset.tip = '소원값 ' + debt + '\n' + (last ? '치르면 목표 달성' : '다음 소원값 ' + I3.debtOf(S, S.round + 1));
    }
    renderSlate(money, debt, ok, fill, last);
    renderBadges();
    renderRounds();
    renderCandles();
    renderShelf();
    renderDealer();
  }
  // v0.56 (admin "맞은편에 배치할 오델은 얼굴이 보이지 않도록 가슴아래쪽으로 보이도록 그리고 팔과 손만보이게해보자", "주사위를 굴릴 떄와
  // 룰렛을 돌릴때 는 애니메이션효과를 넣어는 방향으로"): the dealer across the table (a54.css #dealer, 입체 판 on the desktop frame only;
  // Odel's stand on the left stays). dealerAct plays a move: 'Spin' the right hand pushes the wheel as the ball goes (doSpin),
  // 'Throw' the left hand throws the round's dice (rollIn, which then flies them from that hand: dealerThrow)
  function dealerOn() { const d = $('dealer'); return !!(d && S && !d.classList.contains('off') && d.offsetWidth > 0); }
  let dealerArt = false;
  function renderDealer() {
    const d = $('dealer'), on = !!(d && S && B3D && B3D.on);
    if (d) d.classList.toggle('off', !on);
    // v0.56.1 the other poses load before the first throw, so the switch does not blink (v0.58: the whole poses 2..7; v0.80.0
    // 2..18, kept so they stay decoded)
    if (on && !dealerArt) {
      dealerArt = [];
      askLater(function () { for (let n = 2; n <= 18; n++) { const im = new Image(); im.src = AU('art/dealer/v2/pose' + n + '.webp'); dealerArt.push(im); } });   // v0.88.0 after the title
      dealerIdleLater();
    }
  }
  // v0.80.0 (art A-1209-01, a54.css): a move's pose classes and how long each plays (ms); the throw holds its open hand
  // (actThrow) till 60 ms after the round's last die leaves it (at least 620 ms in), then draws back (actBack)
  const DL_ACTS = ['actSpin', 'actThrow', 'actBack', 'actTap', 'actCuff'], DL_MS = { Spin: 720, Back: 180, Tap: 720, Cuff: 1330 };   // (v0.82.0 Cuff 1220 → 1330: a54.css)
  function dealerAct(kind, n) {
    const d = $('dealer');
    if (!anim || !dealerOn()) return;
    clearTimeout(d._t); clearTimeout(d._b);
    DL_ACTS.forEach(function (c) { d.classList.remove(c); });
    void d.offsetWidth;   // restart the move if the same one is still playing
    d.classList.add('act' + kind);
    d._at = performance.now();
    const end = function (k) { d._t = setTimeout(function () { d.classList.remove('act' + k); }, DL_MS[k] + 40); };
    if (kind === 'Throw') {
      const back = Math.max(620, THROW_AT - 30 + (Math.max(1, n || 1) - 1) * ROLL_GAP + 60);
      d._b = setTimeout(function () { d.classList.remove('actThrow'); void d.offsetWidth; d.classList.add('actBack'); end('Back'); }, back);
    } else end(kind);
  }
  // v0.80.0 the dealer's idle moves (tapping the felt, pulling the waistcoat straight), the two in turn, one every DL_IDLE (a random
  // time in it), only while the table waits: not during a move, a spin, a roll of the dice, a window, a stand's idle move
  // (stand.js), or with the page hidden
  const DL_IDLE = [8000, 15000];
  let dlIdleT = 0, dlIdleLast = '';
  function dealerIdleLater(ms) {
    clearTimeout(dlIdleT);
    dlIdleT = setTimeout(dealerIdle, ms || DL_IDLE[0] + Math.random() * (DL_IDLE[1] - DL_IDLE[0]));
  }
  function dealerIdle() {
    const d = $('dealer');
    if (!d) return;
    const moving = DL_ACTS.some(function (c) { return d.classList.contains(c); });
    const standIdle = STAND && STAND.idling && (STAND.idling('npc') || STAND.idling('me'));
    if (!anim || !dealerOn() || moving || busy || roll || document.hidden || !S || (S.phase !== 'place' && S.phase !== 'play') || picking || bagUI || standIdle ||
        performance.now() - (d._at || 0) < 2500) { dealerIdleLater(3000); return; }
    const k = dlIdleLast === 'Tap' ? 'Cuff' : dlIdleLast === 'Cuff' ? 'Tap' : (Math.random() < 0.5 ? 'Tap' : 'Cuff');
    dlIdleLast = k;
    dealerAct(k);
    dealerIdleLater();
  }
  // where the left hand lets the dice go and how long after the throw starts: a54.css @keyframes dlThrow opens the hand over
  // the wheel's far edge at 40% of .9s (pose 3: wrist 287, 83, the open palm near 284, 96, measured on the picture). With
  // reduced motion the dealer does not move and the dice leave the resting left hand (pose 1, palm near 224, 80) at once
  const THROW_AT = 360, THROW_PT = [284, 96], REST_PT = [224, 80];
  function dealerThrow() {
    if (!anim || !dealerOn()) return null;
    const d = $('dealer'), box = d.getBoundingClientRect(), u = d.offsetWidth / 640, p = REDUCE ? REST_PT : THROW_PT;
    return { x: box.left + p[0] * u, y: box.top + p[1] * u, lead: REDUCE ? 0 : THROW_AT - 30 };
  }
  // v0.55 (admin "계약서칸으로는 눈에 잘안띄잖아 배경요소로 쓰는게 낫지않을까 배경어딘가에 선반이 있고 선반에 머리가 보이도록 머리는
  // 유리병이나 어딘가에 포장되어있는상태로 실루엣만보이게"; memo 1 ideas 1 and 5): Odel's display shelf on the table's far right corner
  // (a54.css #headShelf). Past customers' heads in jars and cloth bundles with number tags, silhouettes only; slot 1 stands empty
  // (the canon keeps it for Odel's own). The player's jar in the middle glows in the character's colour (the twins: two heads).
  // Game over darkens it and gives it the next number; the finish takes the lid off, empty. The narrow layout hides it.
  // v0.56 입체 판: the shelf runs along the back wall (a54.css body.b3d #headShelf). v0.78.0: the mask display below.
  // v0.78.0 (style E; docs/art-e-handoff.md 2 · 4, proto/d3/ui/hud/plan.md 10, the chosen layout L): the jars, silhouettes,
  // bundles and tags are retired. Odel's mask display stands on the shelf's left, where the candles stood: a red velvet panel,
  // three customers' masks on hooks with pawn tags (3 · 7 · 9), my hook empty with a mask-shaped mark whose rim takes my colour;
  // a lit sign (PRIZE / 당신의 소원: the admin's words, plan 10; v0.87.56 was 당신의 얼굴), cut-out arrows with chasing bulbs and two white-glove hands
  // pointing at my hook. Lost: my own mask (art/e/mask/mask_<name>) drops onto my hook and its tag takes a number; paid: the
  // mark fades and my tag falls. 입체 판 only (plan 10: the flat board has no wall, so no display). Places are the preview's
  // 1280 x 720 px (skin.css: --p is one preview pixel, the box's origin is the preview's)
  const MK_NUM = ['3', '7', '9'];
  const SHELF_NUMBER = { wanderer: '2', drill: '12', rider: '23', prelate: '36·37', warden: '64' };
  const MK_DECO = [
    { sg: 1, x: 66, y: 3, w: 82, h: 50 },
    // v0.87.3: chosen shelf B. One glove points at the player's own hook.
    { t: 'hd', b: 1, me: 1, x: 169, y: 98, w: 54, h: 30, r: -90 }
  ];
  function ppos(x, y, w, h) { return '--x:' + x + ';--y:' + y + ';--w:' + w + ';--h:' + h; }
  // the bulbs round the sign, clockwise from its top-left corner every 9 px, so the chase runs right along the top (to the masks)
  function signBulbs(w, h) {
    const x0 = 4, y0 = 4, x1 = w - 4, y1 = h - 4, per = 2 * (x1 - x0 + y1 - y0), n = Math.round(per / 9);
    let b = '';
    for (let i = 0; i < n; i++) {
      let d = per * i / n, x, y;
      if (d < x1 - x0) { x = x0 + d; y = y0; } else if ((d -= x1 - x0) < y1 - y0) { x = x1; y = y0 + d; }
      else if ((d -= y1 - y0) < x1 - x0) { x = x1 - d; y = y1; } else { d -= x1 - x0; x = x0; y = y1 - d; }
      b += '<i class="bl" style="--k:' + (i % 3) + ';--x:' + x.toFixed(1) + ';--y:' + y.toFixed(1) + '"></i>';
    }
    return b;
  }
  // the arrow board's five bulb holes (art/e/mask/arrow_board, measured on the picture), tail to tip
  const AR_BULB = [23.8, 35.5, 47.3, 58.6, 69.5];
  // v0.87.59 (docs/story-e.md 1, admin 12-11 "목표는 소원이지 얼굴이 아니니까"; art A-1211-17 wish_ticket): the masks are retired.
  // Every hook holds a wish voucher (one picture for all, WISH stamped on it); the guests' three are dim, wishes never
  // collected. Mine hangs there from the run's start with my number on its tag and my colour's light breathing round its
  // edge. A game over leaves it on the hook (no fall): its light goes out, it dims like the others, its tag turns red. The goal
  // brings it down off the hook towards me and the tag falls, the hook left empty. (The tutorial's empty hook and the
  // voucher's hanging at the lights' coming on are T-1211-29b's.)
  function maskHtml(ch, lost) {
    let h = '<i class="mkPanel pp" style="' + ppos(150, 2, 316, 90) + '"></i>', me = '';
    const tk = '<i class="hk"></i><img class="mkImg" src="' + AU('art/e/mask/wish_ticket.webp') + '" alt="" draggable="false">';   // the ring it hangs from
    for (let i = 0; i < 4; i++) {
      const st = ppos(164 + i * 75, 9, 64, 80);
      if (i === 0) me = '<i class="mk me pp" style="' + st + '">' + tk +
        '<b class="tag' + (ch.id === 'prelate' ? ' pair' : '') + (lost ? ' red' : '') + '">' + SHELF_NUMBER[ch.id] + '</b></i>';
      else h += '<i class="mk guest pp" style="' + st + '">' + tk + '<b class="tag">' + MK_NUM[i - 1] + '</b></i>';
    }
    let deco = '', hand = '';
    MK_DECO.forEach(function (o) {
      const st = ppos(o.x, o.y, o.w, o.h);
      if (o.sg) {
        deco += '<i class="sgn pp" style="' + st + '">' + signBulbs(o.w, o.h) + '<b class="tx"><b class="red">PRIZE</b><b class="meC">당신의 소원</b></b></i>';
        return;
      }
      let el = '<i class="dc ' + o.t + (o.tiny ? ' tiny' : '') + (o.b ? ' b' : '') + (o.me ? ' meHand' : '') + ' pp" style="' + st + ';--r:' + (o.r || 0) + 'deg;--sx:' + (o.sx || 1) + '">';
      if (o.t === 'ar' && !o.tiny) AR_BULB.forEach(function (x, k) { el += '<i class="bl" style="--k:' + (k % 3) + ';left:' + x + '%"></i>'; });
      el += '</i>';
      if (o.me) hand += el; else deco += el;
    });
    return '<i class="mkBox">' + h + deco + me + hand + '</i>';
  }
  function renderShelf() {
    const sh = $('headShelf');
    if (!sh) return;
    const ch = S && I3.charOf(S);
    const wall = !!(B3D && B3D.on);
    if (!ch || !wall) { sh.classList.add('off'); sh._k = ''; return; }
    sh.classList.toggle('tutEmpty', !!tb || mainDark);   // v0.87.61 the tutorial: my hook is empty until the first run's lights (13)
    const lost = S.phase === 'over', free = S.phase === 'cleared', key = ch.id + ':' + (lost ? 'l' : free ? 'f' : 'p');
    if (sh._k === key) return;
    const was = sh._k;
    sh._k = key;
    sh.innerHTML = '<i class="hsStand"></i>' + maskHtml(ch, lost);
    sh.setAttribute('style', charVars(ch) + ';--me:' + ch.color);
    sh.classList.remove('off');
    sh.classList.toggle('lost', lost);
    sh.classList.toggle('dim', lost && !!was && was !== key);   // v0.87.59 the light goes out when it happens, not on a reload
    sh.classList.toggle('free', free);
    sh.classList.toggle('down', free && !!was && was !== key);   // the voucher comes down when it happens (a reload: the empty hook)
    const number = SHELF_NUMBER[ch.id];
    const tip = '오델의 진열판\n' + (lost ? '소원은 진열판 ' + number + '번에 남아' : free ? '소원을 받았어' : '소원 교환권 · ' + S.cfg.rounds + '라운드 다 치르면 받아');
    sh.dataset.tip = tip;
    sh.setAttribute('aria-label', tip.replace('\n', ' · '));
  }
  // v0.54 (admin memo 1 "왜 돌리는지", idea 10 촛불): the round's spins as candles on the table (desktop; the narrow layout keeps
  // the count in the wheel's centre). A spin puts out the rightmost lit one with a wisp of smoke; a new round lights them all.
  // v0.78.0 (style E; docs/art-e-handoff.md 2 · 4, proto/d3/ui/hud/plan.md 11): the candles are retired. The round's spins are
  // ivory balls in a brass rack on the shelf's right (between the dealer's right arm and the chalk board), one ball a spin, the
  // holes = the spins a round. A spin lifts the leftmost ball over the dealer's right hand into the wheel's ball track (.5 s)
  // and the hole it left flashes; the last ball shivers; a new round rolls them in from the right one by one; a new hole (the
  // 한 번 더 card, the cheat) flashes gold and its ball rolls in last. 입체 판 only (plan 11-4: the flat board has no shelf; the
  // spin button's ● n tells it). The rack is art/e/rack/rack_top · rack_front, 3-slice 42 · 82 · 44 of 168 x 139 drawn 34
  // preview px tall: the ends 10.3 · 10.8, one hole a 20.1 tile; a ball sits 11.5 px down (skin.css; --p = a preview px)
  const RK_S = 34 / 139, RK_L = 42 * RK_S, RK_M = 82 * RK_S, RK_R = 44 * RK_S;
  // v0.82.0 (T-1210-05; art log A-1209-01 "돌리기 11 → 12 → 13 을 공이 딜러 손 위를 지나는 때에 맞춘다") the leaving ball waits in its
  // hole RK_GO ms after the push starts (a54.css dlSpin: 11 0 · 4 70 · 7 250 · 5 430 · 12 540 · 13 630 · 1 720), so it crosses the
  // dealer's right hand (the curve's 0.55 point, 263 ms into its .5 s) at about 583 ms, between 12 and 13, and lands at 820 ms
  const RK_GO = 320;
  function rkHole(i) { return RK_L + RK_M / 2 + i * RK_M; }
  function renderCandles() {
    const box = $('candles');
    if (!box) return;
    if (!S || !(B3D && B3D.on)) { box.classList.add('off'); box._k = ''; return; }
    box.classList.remove('off');
    const n = S.spins, left = Math.max(0, S.spins - S.spin), key = S.seed + ':' + S.round + ':' + n + ':' + left;
    if (box._k === key) return;
    const same = box._s === S && box._r === S.round, was = same ? box._left : -1, wasN = same ? box._n : n;
    const fresh = box._s === S && box._r !== S.round;   // a new round of this run: they roll in (not on the first draw)
    box._k = key; box._s = S; box._r = S.round; box._left = left; box._n = n;
    const b = n <= 5 ? 20 : 18, w = RK_L + n * RK_M + RK_R, roll = anim && !REDUCE;
    let h = '<i class="rkTop"></i><i class="rkFront"></i>';
    for (let i = 0; i < n; i++) {
      const x = rkHole(i).toFixed(2), bonus = same && n > wasN && i >= wasN, gone = same && was > left && i >= n - was && i < n - left;
      if (bonus || gone) h += '<i class="rkFlash' + (bonus ? ' gold' : '') + (gone && roll ? ' go' : '') + '" style="--x:' + x + '"></i>';
      if (gone && roll) h += '<i class="rkBall go" style="--x:' + x + ';--b:' + b + '"></i>';   // v0.82.0 it waits RK_GO, then lifts (skin.css)
      if (i < n - left) continue;
      const mv = roll && (fresh || bonus) ? (bonus ? ' bin' : ' rin') : '';
      h += '<i class="rkBall' + (left === 1 ? ' last' : '') + mv + '" style="--x:' + x + ';--b:' + b + ';--dx:' + Math.round(w + 26 - x) +
        (mv === ' rin' ? ';animation-delay:' + ((i - (n - left)) * 0.14).toFixed(2) + 's;animation-duration:' + (0.35 + (w - x) / 260).toFixed(2) + 's' : '') + '"></i>';
    }
    box.innerHTML = h;
    box.style.setProperty('--rw', w.toFixed(2));
    if (same && was > left && roll) rkFly(box, n - was, b);
    box.setAttribute('aria-label', '남은 스핀 ' + left + ' / ' + n);
    box.dataset.tip = '남은 스핀 ' + left + ' / ' + n;
  }
  // the frame on screen from the dealer (640 units wide at the frame's corner, 입체 판)
  function frameBox() {
    const d = $('dealer');
    if (!d || !d.offsetWidth) return null;
    const r = d.getBoundingClientRect();
    return { x: r.left, y: r.top, u: r.width / 640 };
  }
  // one spin: the ball from hole i hops up, crosses the dealer's right hand and drops into the wheel's ball track (plan 11-4: a
  // quadratic curve through (437u, 22u) to (379u, 130u), .5 s ease-in-out, 540°, size 1 → .7), then a ring of light (.45 s).
  // The game's wheel stands higher than the preview's: (379u, 130u) is on cell 2, its ball track there is (385u, 104u)
  function rkFly(box, i, b) {
    const f = $('rkFly');
    if (!f) return;
    clearTimeout(f._t); clearTimeout(f._g);
    f.style.display = 'none'; f.className = '';
    f._g = setTimeout(function () { rkGo(box, i, b, f); }, RK_GO);   // v0.82.0 the push first (RK_GO)
  }
  function rkGo(box, i, b, f) {
    const F = frameBox();
    if (!F || !box.isConnected) return;
    const r = box.getBoundingClientRect(), p = F.u / 1.8, sz = b * p;
    const x0 = r.left + rkHole(i) * p, y0 = r.top + 11.5 * p, x1 = F.x + 437 * F.u, y1 = F.y + 22 * F.u, x2 = F.x + 385 * F.u, y2 = F.y + 104 * F.u;
    const t0 = performance.now();
    f.className = '';
    f.style.cssText = 'display:block;width:' + sz + 'px;height:' + sz + 'px;margin:' + (-sz / 2) + 'px 0 0 ' + (-sz / 2) + 'px;left:' + x0 + 'px;top:' + y0 + 'px';
    function step(now) {
      const t = Math.min(1, (now - t0) / 500), e = t < .5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2, v = 1 - e;
      f.style.left = (v * v * x0 + 2 * v * e * x1 + e * e * x2) + 'px';
      f.style.top = (v * v * y0 + 2 * v * e * y1 + e * e * y2) + 'px';
      f.style.transform = 'scale(' + (1 - .3 * e) + ') rotate(' + (e * 540) + 'deg)';
      if (t < 1) { requestAnimationFrame(step); return; }
      f.style.transform = 'none';
      f.className = 'land';
      f._t = setTimeout(function () { f.style.display = 'none'; f.className = ''; }, 460);
    }
    requestAnimationFrame(step);
  }
  // v0.78.0 (style E; handoff 2, plan 1 · 4 · 7): the chalk board over my head on two chains takes the money row (#meter) and
  // the contract strip (#rounds) on the desktop frame: what I owe | what I have in chalk, the gauge, one line (n 모자람 /
  // ✓ 치를 수 있어), the round row (a chalk ring a round, paid ones filled, the shop's mark over the rounds the shop follows,
  // my mask's shape at the end, filled in my colour once all are paid). Covered: a chalk ring round the debt in my colour; the
  // last spin still short: the red neon blinks and the line gets a double underline; the money changes: it sways on its chains
  // v0.87.9 the board's line rubbed out (a short smudge) and written again from the left; covered: a light once over it and a few
  // specks of gold
  function slRewrite(b, line, glow) {
    const st = b.st;
    clearTimeout(b.wt);
    st.classList.remove('slW');
    st.classList.add('slE');
    b.wt = setTimeout(function () {
      st.innerHTML = line;
      st.classList.remove('slE');
      restartClass(st, 'slW');
      if (!glow) return;
      restartClass($('slate'), 'slGlow');
      const p = FX && FX.center(st);
      if (p) FX.motes(p.x, p.y, { n: 14, area: { w: p.w * 0.6, h: p.h }, ang: -Math.PI / 2, spread: 2.4, v0: 20, v1: 70, g: 20, drag: 0.6, life0: 0.6, life1: 1.1, sz0: 1.2, sz1: 2.4, sway: 8 });
    }, 140);
  }
  function renderSlate(money, debt, ok, fill, last) {
    const el = $('slate');
    if (!el || !S) return;
    const ch = I3.charOf(S);
    if (!el._b) {
      el.innerHTML = '<i class="slCh" style="--cx:60"></i><i class="slCh" style="--cx:180"></i><i class="slEye" style="--cx:60"></i><i class="slEye" style="--cx:180"></i>' +
        '<div class="slB"><div class="slIn">' +
        '<div class="slCol l" tabindex="0"><b class="lab chalk">소원값</b><i class="ic tk" aria-hidden="true"></i><span class="num chalk"><span class="v"></span>' +
          '<svg class="slRing" viewBox="0 0 100 44" preserveAspectRatio="none" aria-hidden="true"><ellipse cx="50" cy="22" rx="47" ry="19" transform="rotate(-4 50 22)"/></svg></span></div>' +
        '<i class="slDiv" aria-hidden="true"></i>' +
        '<div class="slCol r" tabindex="0"><b class="lab chalk">가진 칩</b><i class="ic cn" aria-hidden="true"></i><span class="num chalk"><span class="v"></span></span></div>' +
        '<div class="slGauge" aria-hidden="true"><i></i></div><div class="slStat chalk"></div>' +
        '<div class="slDays"></div></div></div>' +
        '<svg class="slFx" width="0" height="0" aria-hidden="true"><filter id="slRough"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="1" seed="3"/>' +
        '<feDisplacementMap in="SourceGraphic" scale="1.3"/></filter></svg>';
      el._b = { dv: el.querySelector('.slCol.l .v'), mv: el.querySelector('.slCol.r .v'), dc: el.querySelector('.slCol.l'), mc: el.querySelector('.slCol.r'),
        g: el.querySelector('.slGauge > i'), st: el.querySelector('.slStat'), days: el.querySelector('.slDays') };
    }
    const b = el._b;
    if (ch) el.style.setProperty('--me', ch.color);
    // v0.87.9 the settlement close-up: once the debt is paid on the board (szPaid) its line and ring stay as they were
    const paidNow = el.classList.contains('szPaid');
    const covered = paidNow ? el.classList.contains('covered') : ok && debt > 0, live = S.phase === 'place' || S.phase === 'play';
    el.classList.toggle('covered', covered);
    el.classList.toggle('danger', live && !covered && !busy && I3.lastSpin(S));
    // one sway at a time (the win show counts the money up coin by coin; none in the close-up)
    if (b.m0 !== undefined && b.m0 !== money && anim && !REDUCE && !szOn() && performance.now() - (b.sw || 0) > 900) { b.sw = performance.now(); restartClass(el, 'swing'); }
    b.m0 = money;
    // v0.84.0 (F3) the game font's digits are not one width: while the coins count the money up, the box keeps the width of
    // the number it ends on (1ch = the widest digit), so the coin and the chalk around it do not twitch at each coin
    // (skin.css turns --dg, the digit count, into a width)
    const digits = function (a, z) { return String(Math.max(Math.abs(a), Math.abs(z), 0)).length; };
    b.dv.textContent = debt;
    b.dv.style.setProperty('--dg', digits(debt, debt));
    b.mv.textContent = money;
    b.mv.style.setProperty('--dg', digits(money, S.money));
    b.g.style.width = 'calc(' + (fill * 100).toFixed(1) + '% - ' + (fill * 18).toFixed(1) + ' * var(--p))';
    // the line. v0.87.9 in the close-up it waits while the coins come in (szHold) and is wiped and written again once they are
    // in; covering the debt writes it at once, with a light
    const line = covered ? '✓ 치를 수 있어' : '<span class="slN" style="--dg:' + digits(debt - money, debt - S.money) + '">' + (debt - money) + '</span> 모자람';
    const flip = covered !== !!b.cv;
    if (!paidNow && !(szHold && !flip) && line !== b.stH) {
      b.stH = line;
      if (szOn()) slRewrite(b, line, flip && covered);
      else { clearTimeout(b.wt); b.st.classList.remove('slE'); b.st.innerHTML = line; }
    }
    if (!paidNow) b.cv = covered;
    b.mc.dataset.tip = '칩 ' + money + '\n라운드 끝에 치를 소원값 ' + debt;
    b.dc.dataset.tip = '소원값 ' + debt + '\n' + (last ? '치르면 목표 달성' : '다음 소원값 ' + I3.debtOf(S, S.round + 1));
    // the round row: rounds under cur are paid (as the contract counted them)
    const g = S.cfg.rounds, done = S.phase === 'cleared';
    const cur = done ? g + 1 : (S.phase === 'pick' || S.phase === 'shop') && !busy && !show ? S.round + 1 : S.round;
    const key = S.seed + ':' + g + ':' + cur + ':' + done;
    if (b.dk !== key) {
      b.dk = key;
      let h = '';
      if (g > 12) h = '<b class="dNum chalk">' + Math.min(cur, g) + ' / ' + g + '</b>';
      else for (let i = 1; i <= g; i++) h += '<b class="d' + (i < cur ? ' past' : i === cur ? ' now' : '') + (I3.shopAfter(S, i) ? ' shop' : '') + '" title="라운드 ' + i + ' · 소원값 ' + I3.debtOf(S, i) +
        (i < cur ? ' · 치름' : '') + (I3.shopAfter(S, i) ? ' · 뒤에 상점' : '') + '">' + (i === cur ? i : '') + '</b>';
      b.days.innerHTML = h + '<b class="face" title="' + g + '라운드 다 치르면 소원을 받아"></b>';
      el.classList.toggle('won', done);
    }
  }
  // v0.27.5 the dice on the wheel against the room for them: in the tray's head line (tablet, phone) and over the remove buttons in
  // the desktop tray. v0.40 die sockets instead of dots (자리 ●●○): one per slot, an empty one a dashed gold outline, a filled one the
  // placed die's face. While a die from the tray is in hand the next empty socket pulses; all full = gold glow; a die just put on
  // the wheel pops into its socket.
  let sockPrev = [], sockPop = { id: 0, until: 0 };
  function slotPips(el) {
    if (!el) return;
    const on = I3.placed(S), np = on.length, now = performance.now();
    const ids = on.map(function (p) { return p.id; });
    for (let i = 0; i < ids.length; i++) if (sockPrev.indexOf(ids[i]) < 0 && sockPrev.length < ids.length) sockPop = { id: ids[i], until: now + 450 };
    sockPrev = ids;
    const selP = selId ? I3.pieceOf(S, selId) : null;
    const hand = !!selP && selP.sq < 0 && !busy && (S.phase === 'place' || S.phase === 'play');
    let d = '';
    for (let i = 0; i < S.slots; i++) {
      const p = on[i];
      if (p) d += '<i class="sock on' + (p.id === sockPop.id && now < sockPop.until ? ' pop' : '') + '">' + dieHtml(p.f) + '</i>';
      else d += '<i class="sock' + (hand && i === np ? ' next' : '') + '"></i>';
    }
    // v0.41 (admin "받침 칸 위에 짧은 문구, 4번 주사위 2/3") a label over the sockets: placed / room. The word 주사위 shows in the
    // desktop tray only (the old tray head already says 주사위 beside it)
    // (v0.87.26 data-n: four or more sockets are smaller to stay in the tray's left column, skin.css)
    el.innerHTML = '<span class="spLb"><span class="spW">주사위 </span><b>' + np + '/' + S.slots + '</b></span><span class="pipRow" data-n="' + Math.min(S.slots, 6) + '">' + d + '</span>';
    el.classList.toggle('full', np >= S.slots);
    el.dataset.tip = '베팅한 주사위 ' + np + ' / ' + S.slots;
    el.setAttribute('aria-label', '베팅한 주사위 ' + np + ' / ' + S.slots);
    el.tabIndex = 0;
  }
  // the hit chance in the wheel's centre circle.
  // renderHud runs on every coin of the win count, so the badge only rewrites itself when what it shows changes.
  // v0.87.11 (A-1210-20) a whole number ('67%'), on the brush band over the spin button; a chance is never rounded to 0% or a
  // miss to 100%
  function renderBadges() {
    const hb = $('hitBadge');
    if (hb) {
      const c = A.chance, p = c > 0 && c < 0.005 ? '1%' : c < 1 && c >= 0.995 ? '99%' : pctR(c);
      if (hb._k !== p) {
        hb._k = p;
        hb.innerHTML = '<span class="lb">당첨률</span><b>' + p + '</b>';
        hb.classList.toggle('zero', !A.chance);
      }
      hb.dataset.tip = '당첨률 ' + p + '\n주사위를 베팅하면 바뀌어';
      hb.tabIndex = 0;
    }
    renderPotChip();
  }
  // v0.19 the last spin while it is still on screen: not during a spin, and not once the next round has begun
  function freshLast() {
    const e = S && S.last;
    return e && !busy && e.r === S.round ? e : null;
  }
  // v0.28 Odel's jackpot cell (the left scroll's glyph too)
  const JACK_G = '♦';
  // v0.28 the jackpot chip in the wheel's centre: lit while a die covers the jackpot cell, gold when several dice do
  function renderPotChip() {
    const pb = $('potBadge');
    if (!pb) return;
    // v0.84.1 (docs/ui-audit-e.md D1 · G4) the jackpot is said once: while its cell is on the wheel the cell's own tag ('잭팟 45',
    // its tip says the rest) is it, and the hub keeps only the spin button; the chip comes back when the jackpot is gone this round
    const on = !!S && !!S.cfg.jack && shownJack() < 0;
    if (pb.hidden === on) pb.hidden = !on;
    if (!on) return;
    const pot = shownPot(), k = shownJack();
    const n = !busy && A && k >= 0 && A.cov[k] ? A.cov[k].length : 0;
    const key = pot + ':' + k + ':' + n;
    if (pb._k === key) return;
    pb._k = key;
    pb.className = 'hChip pot' + (n > 1 ? ' mate' : n ? ' aim' : '') + (k < 0 ? ' gone' : '');
    pb.innerHTML = JACK_G + ' 잭팟 <b>' + pot + '</b>';
    pb.dataset.tip = '잭팟 ' + pot + ' = 이번 소원값' + (I3.abil(S) === 'drill' ? ' ×' + S.cfg.quinnJack : '') + '\n' +   // v0.31
      (k < 0 ? '다음 라운드에 다시 나와' : (k + 1) + '번 칸에 베팅하면 받아');
    pb.tabIndex = 0;
  }
  // the top bar: one node per round up to the goal, or a plain count when there are many rounds.
  // v0.54 (admin memo 1 "왜 돌리는지", idea 4 계약서): the bar is the contract, ten boxes and the exit at the end. A paid round's
  // box gets a red stamp as the settle box opens (Odel stamps it); it is rewritten only when what it shows changes, so the
  // stamp plays once.
  let stampSeen = { s: null, n: 0 };
  // v0.77 the shop mark on the contract's boxes 3 · 6 · 9: a little shop front (awning + counter), drawn in code till the art comes
  const SHOP_MARK = '<b class="rdShop" aria-hidden="true"><svg viewBox="0 0 12 12"><path class="aw" d="M1 4.2 2.2 1h7.6L11 4.2z"/>' +
    '<path class="st" d="M3.5 1 3 4.2M6 1v3.2M8.5 1 9 4.2"/><rect class="bd" x="2" y="4.2" width="8" height="6.6"/><rect class="dr" x="4.6" y="6.6" width="2.8" height="4.2"/></svg></b>';
  function renderRounds() {
    const g = S.cfg.rounds, r = S.round, done = S.phase === 'cleared';
    const cur = done ? g + 1 : (S.phase === 'pick' || S.phase === 'shop') && !busy && !show ? r + 1 : r;   // boxes under cur are stamped
    const el = $('rounds'), key = S.seed + ':' + g + ':' + cur + ':' + S.phase + ':' + (S.char || '');
    if (el._k === key) return;
    el._k = key;
    const nDone = Math.min(g, cur - 1), fresh = stampSeen.s === S && nDone > stampSeen.n ? nDone : 0;
    stampSeen = { s: S, n: nDone };
    const ch = I3.charOf(S);   // v0.12 the character of this run, left of the round track
    let h = (ch ? '<span class="rdChar" style="' + charVars(ch) + '" title="' + esc(ch.name + ' 「' + ch.alias + '」') + '"><i>' + ch.glyph + '</i>' + esc(ch.name) + '</span>' : '') +
      '<span class="rdLabel">계약서</span>';
    if (g > 12) {
      h += '<span class="rdNum"><b>' + r + '</b><small> / ' + g + '</small>' + (done ? ' <small class="good">목표 달성</small>' : '') + '</span>';
    } else {
      h += '<span class="rdTrack">';
      for (let i = 1; i <= g; i++) {
        const st = i < cur ? 'done' : i === cur ? 'now' : 'next';
        const shop = I3.shopAfter(S, i);   // v0.77 the shop opens after this round: a small shop front on its box (.rdShop, drawn in code)
        h += '<i class="' + st + (i === g ? ' goal' : '') + (i === fresh ? ' stampIn' : '') + (shop ? ' shopAt' : '') + '" title="라운드 ' + i + ' · 소원값 ' + I3.debtOf(S, i) +
          (i < cur ? ' · 치름' : '') + (shop ? ' · 뒤에 상점' : '') + '">' + i + (shop ? SHOP_MARK : '') + '</i>';
      }
      // v0.66 the door's picture (skin.css .rdDoor, D3-4 D3: shut, open once all are stamped); the letter stays for the narrow look
      h += '</span><span class="rdGoal' + (done ? ' good' : '') + '" title="도장 ' + g + '개를 다 받으면 나가"><i class="rdDoor" aria-hidden="true">🚪</i> ' + (done ? '열림' : '출구') + '</span>';
    }
    el.innerHTML = h;
  }

  // v0.28 the ring of cells: each die drawn on its first cell, the cells the dice cover (darker with more overlap), Odel's
  // jackpot cell, the gold cells, what each covered cell pays, and the die in hand (a ghost and what every cell pays then)
  function renderBoard() {
    if (!S || !A) return;
    const n = nSq();
    if (cells.length !== n) return;   // ensureWheel rebuilds the ring when a card grows it
    const jack = shownJack();
    const top = {}, cnt = {};   // the top die on each cell (the last one put there) and how many dice start there
    I3.placed(S).forEach(function (p) {
      cnt[p.sq] = (cnt[p.sq] || 0) + 1;
      if (!top[p.sq] || p.at > top[p.sq].at) top[p.sq] = p;
    });
    const edit = !busy && I3.canEdit(S);
    const cov = A.cov;
    // the die in hand over a cell it can go to: a ghost there, the cells it would cover, what every cell pays then
    const selP = selId ? I3.pieceOf(S, selId) : null;
    let covW = null, pvSet = null, ghost = -1;
    if (edit && selP && hoverSq !== null && hoverSq !== selP.sq && I3.canPlace(S, selId, hoverSq).ok) {
      covW = I3.coverWith(S, selId, hoverSq);
      pvSet = new Set();
      covW.forEach(function (ids, c) { if (ids.indexOf(selId) >= 0) pvSet.add(c); });
      ghost = hoverSq;
    }
    const cellsNow = busy && frozen ? frozen.cells : A.cells;
    const cellsPv = covW ? covW.map(function (ids, c) { return I3.cellOf(S, covW, c); }) : null;
    const cl = cellsPv || cellsNow;
    let vmax = 0;
    for (let c = 0; c < n; c++) vmax = Math.max(vmax, cellsNow[c].total, cellsPv ? cellsPv[c].total : 0);
    // the die hovered (on the wheel or in the tray) or picked lights the cells it covers
    // (v0.31.1 its money floated on the empty cells it covers; v0.37 every paying cell shows its money, see below)
    let hvSet = null;
    if (!pvSet && !busy) {
      let fx = hoverSq !== null ? top[hoverSq] : null;
      const hb = hoverBag >= 0 ? S.bag[hoverBag] : null;
      if (!fx && hb && hb.sq >= 0) fx = hb;
      if (!fx && selP && selP.sq >= 0) fx = selP;
      if (fx) hvSet = new Set(aimSet(fx));
    }
    // v0.87.7 the draft (CV3): any die on the wheel (or in hand over it) sinks the cells nothing covers
    const cvAny = CV3 && (I3.placed(S).length > 0 || !!covW);
    const fresh = !busy && S.last && S.last.r === S.round && S.spin > 0;
    const lastHit = new Set(fresh ? S.last.hits.map(function (h) { return h.id; }) : []);
    const pot = shownPot(), hint = hintOn();
    const d3 = [];   // v0.46 the dice board3d.js draws standing on the cells (style.css hides the flat ones then)
    const pk = [];   // v0.60 each pocket's floor in the wheel model (wheel3d.js): 0 light, 1 dark, 2 gold leaf, 3 the jackpot's velvet
    for (let sq = 0; sq < n; sq++) {
      const x = top[sq] || null, isG = ghost === sq, isJ = sq === jack;
      const c = cl[sq], v = c.total, h = heatOf(v, vmax), nOn = c.n;
      const q = parts[sq];
      let cls = 'cell ' + (darkSq(sq) ? 'dark' : 'light');
      if (h) cls += ' h' + h;
      if (nOn) cls += ' cov n' + Math.min(nOn, 3);
      if (cellsPv && cellsPv[sq].total !== cellsNow[sq].total) cls += cellsPv[sq].total > cellsNow[sq].total ? ' vup' : ' vdn';
      if (x || isG) cls += ' occ';
      if (isJ) cls += ' jack' + (nOn ? ' aim' : '') + (nOn > 1 ? ' mate' : '') + (hint && !nOn ? ' hint' + (q.up ? ' up' : '') + (q.jm ? ' jm-' + q.jm : '') : '');
      const gold = I3.isGold(S, sq), kind = I3.cellKind(S, sq);
      if (gold) cls += ' gold';
      else if (kind) cls += ' sp sp-' + kind + (kind === 're' && S.reUsed >= S.cfg.reN ? ' spent' : '') + (kind === 'sj' && S.sjUsed[sq] ? ' spent' : '');   // v0.76 the special cells
      // v0.71.0 (admin "룰렛에서 칸이나 다른 이펙트들이 반투명하게 보이는건 수정"): the pay warmth (tens) and the day / night
      // wash (hundreds: 1 day, 2 night) go to the model too, which colours the floor itself (style.css's see-through washes
      // over it are off with the model, skin.css)
      // v0.72.0 (admin "주사위 베팅시 저 파란줄이 룰렛을 뚫고 나와"): and the dice covering it (thousands, 1-3), the band by the hub
      // v0.76 4 동전 칸, 5 다시 칸, 6 작은 잭팟 (wheel3d.js POCKET)
      let code = (isJ ? 3 : gold ? 2 : kind ? PK_SP[kind] : darkSq(sq) ? 1 : 0) + 10 * (h || 0) + (c.dn > 1 ? (darkSq(sq) ? 200 : 100) : 0) + 1000 * Math.min(nOn || 0, 3);
      // v0.87.7 the draft: a covered cell's floor warm (the pay warmth's gold), an uncovered one sunk (grey and dark) once a die
      // is on the wheel; no band by the hub (the frames say it)
      if (CV3) code = (isJ ? 3 : gold ? 2 : kind ? PK_SP[kind] : darkSq(sq) ? 1 : 0) + (nOn ? 20 : 0) + (cvAny && !nOn ? 100000 : 0);
      if (c.dn > 1) cls += ' dnx';   // v0.30 루체 & 노테: this round's day / night cells
      const isPv = !!pvSet && pvSet.has(sq), isHv = !isPv && !!hvSet && hvSet.has(sq);
      if (isPv) cls += ' pv';
      else if (isHv) cls += ' hv';
      const rmNo = !!shopUI && !!shopUI.cell && !!(kind || gold);
      if (shopUI && shopUI.cell) cls += rmNo ? ' rmNo' : ' rmOk';   // v0.77 칸 없애기: the plain cells can go
      const isSel = !isG && !!x && selId === x.id, isHit = !isG && !!x && lastHit.has(x.id);
      if (isG) cls += ' ghost';
      else if (x) {
        if (isSel) cls += ' sel';
        if (!busy && wonFlash && wonFlash.indexOf(x.id) >= 0) cls += ' won';
        if (isHit) cls += ' hit';
      }
      cells[sq].className = cls;
      // v0.77.1 (admin "잭팟칸의 노란테두리가 룰렛과 곂쳐보임"): the pocket's state band goes to the model too (ten-thousands,
      // wheel3d.js RING), which paints it inside the frets and the lip; the flat HTML band (.wrm) ran over them. Which one wins
      // is the old band's order (skin.css, later and stronger rules first): two dice on the jackpot, the jackpot covered, hit,
      // the picked die's, the preview's cells, hovered, a lower pay in the preview. And a cell 칸 없애기 cannot take goes grey
      // (hundred-thousands)
      const isVdn = !!cellsPv && cellsPv[sq].total < cellsNow[sq].total;
      const ring = CV3 ? (isHit ? 7 : 0) : isJ && nOn > 1 ? 5 : isJ && nOn ? 4 : isHit ? 7 : isSel ? 6 : isPv ? 3 : isHv ? 2 : isVdn ? 1 : 0;
      code += 10000 * ring + (rmNo ? 100000 : 0);
      pk.push(code);
      const shown = isG ? selP : x;
      // v0.76 a die on the wheel in its kind's colour too (board3d.js kindTint, skin.css .kd-*)
      if (shown) d3.push({ sq: sq, f: shown.f, k: shown.k, ghost: isG, sel: !isG && selId === x.id, hit: !isG && lastHit.has(x.id),
        won: !isG && !busy && !!wonFlash && wonFlash.indexOf(x.id) >= 0 });
      q.g.innerHTML = shown ? dieHtml(shown.f, kindCls(shown.k)) : isJ ? '<i class="jGem"></i>' : '';   // v0.59 the jackpot's red gem (art/wheel/gem.webp, B7)
      q.st.textContent = nOn > 1 ? multTxt(c.mult) : '';
      // v0.31 a die on the wheel carries its own money in the same gold coin as in the tray (+90): this die is the bet, a hit on
      // its cells pays this. The cells hold no sums any more (warmer cells pay more; the tip says how much). The jackpot tag
      // holds the jackpot.
      // v0.31.1 the tag reads "당첨 +90" (a bare gold number read like the price of the die). The die hovered or picked shows
      // its money on the empty cells it covers too: land here, get this.
      // v0.37 (admin "판에 놓은 주사위에는 당첨 가 필요 없다, 칸마다 골드가 얼마나 벌리는지 골드 아이콘과 숫자로만"): every cell
      // that pays shows what it pays when it comes up (c.total: the dice on it, the overlap, gold, day / night) as coin + number,
      // no stamp. Under the die (or the jackpot mark) on a cell that has one, in the middle of the others. With a die in hand over
      // a cell the numbers are the ones after placing it (cyan up, red down). The tray and the help keep "당첨 🪙90".
      const mid = !!(shown || isJ);
      const wv = v > 0 && mid ? v : 0, ev = v > 0 && !mid ? v : 0;
      if (q.win._v !== wv) { q.win._v = wv; q.win.innerHTML = wv ? cellMoney(wv) : ''; }
      if (q.val._v !== ev) { q.val._v = ev; q.val.innerHTML = ev ? cellMoney(ev) : ''; }
      const jv = isJ ? pot : -1;   // v0.31 the jackpot as it is, covered or not
      if (q.jt._v !== jv) { q.jt._v = jv; q.jt.innerHTML = isJ ? '<i>잭팟</i><b>' + jv + '</b>' : ''; }
      const more = (cnt[sq] || 0) + (isG && !(selP.sq === sq) ? 1 : 0) - 1;
      q.cnt.textContent = more > 0 ? '+' + more : '';
      q.cnt.className = 'cnt';
      cells[sq].dataset.tip = cellTip(sq, c, isJ, isG ? selP : null);
    }
    if (jack >= 0 && jack < n) nudgeJt(jack);
    jkGlowAt(jack >= 0 && jack < n ? cells[jack] : null);
    nudgeMoney(n);
    if (B3D) { B3D.dice(d3); B3D.pockets(pk); }
    if (CV3) cv3Draw(cl, covW || cov, covW, selP, ghost);
    renderWheel();
  }
  // ---- v0.87.7 the cell-reading draft, 3판 (CV3 above; docs/cell-readability-plan.md 2)
  // what is pointed at (the die in hand, a die in the tray, else a cell), each die's frame (the dice in placing order; the one
  // pointed at or covering the cell pointed at bright, the others faint; the die in hand where it would go), then the plates
  // and the hub. Not while the wheel turns: it shows what is on it
  let cv3Svg = null, cv3St = null;
  function cv3Draw(cl, covM, covW, selP, ghost) {
    const n = nSq(), ord = I3.placed(S).slice().sort(function (a, b) { return a.at - b.at; }), frames = [];
    const die = busy ? null : selP || (hoverBag >= 0 ? S.bag[hoverBag] : null), cellSq = busy || die ? null : hoverSq;
    const lit = die ? [die.id] : cellSq !== null ? covM[cellSq] || [] : [];
    const colOf = function (i) { return cv3Opt.col === 'each' ? CV3_COL[i % CV3_COL.length] : CV3_WHITE; };
    // v0.87.10 the range drafts: the same dice as chips or pips (board3d.js rangeItems), the frames off
    const rng = CV4 && cv3Opt.range !== 'frame' ? [] : null, now = performance.now();
    const born = function (p, i) {
      const k = p.sq + ':' + p.f, b = cv4Born[p.id];
      if (!b || b.k !== k || b.gone) cv4Born[p.id] = { k: k, t: busy ? 0 : now, sq: p.sq, f: p.f };
      cv4Born[p.id].ci = i;
      return cv4Born[p.id].t;
    };
    ord.forEach(function (p, i) {
      if (covW && p.id === selP.id) return;   // in hand over another cell: drawn there
      const a = lit.length ? (lit.indexOf(p.id) >= 0 ? 1.45 : 0.3) : covW && !rng ? 0.55 : 1;   // (chips / pips: the die in hand faint, the rest as they are)
      if (rng) rng.push({ sq: p.sq, f: p.f, cells: I3.coverOf(p.f, p.sq, n), ci: i, a: a, t0: born(p, i) });
      else frames.push({ cells: I3.coverOf(p.f, p.sq, n), lane: i, col: colOf(i), a: a });
    });
    // v0.87.16 (cv5) a die taken off the wheel: its chips fly home to its cell for a moment (board3d.js d.back), then it is forgotten
    if (rng && CV5) Object.keys(cv4Born).forEach(function (id) {
      if (ord.some(function (p) { return String(p.id) === id; })) return;
      const b = cv4Born[id];
      if (!b.gone) b.gone = now;
      if (now - b.gone < 900) rng.push({ sq: b.sq, f: b.f, cells: I3.coverOf(b.f, b.sq, n), ci: b.ci || 0, a: 1, back: b.gone });
      else delete cv4Born[id];
    });
    if (covW && ghost >= 0) {
      const i = ord.indexOf(selP) >= 0 ? ord.indexOf(selP) : ord.length;
      if (rng) rng.push({ sq: ghost, f: selP.f, cells: I3.coverOf(selP.f, ghost, n), ci: i, a: 1, ghost: true, t0: 0 });
      else frames.push({ cells: I3.coverOf(selP.f, ghost, n), lane: i, col: colOf(i), a: 1.45 });
    }
    if (rng && !CV5) Object.keys(cv4Born).forEach(function (id) { if (!ord.some(function (p) { return String(p.id) === id; })) delete cv4Born[id]; });   // off the wheel
    const span = die ? (covW && ghost >= 0 ? I3.coverOf(die.f, ghost, n).length : Math.min(die.f, n)) : 0;
    cv3St = { cl: cl, jack: shownJack(), any: ord.length > 0 || !!covW, die: die, span: span, cellSq: cellSq };
    if (B3D) B3D.cv3({ frames: frames, range: rng ? { mode: cv3Opt.range, dice: rng, fly: CV5 } : null, onDraw: cv3Place });
    cv3Place();
  }
  // the plates and the hub's words, as #board's own units (B3D.bp, like the canvases) in an svg over #board's box: under the
  // front canvas (its dice, ball and frames over them), over the wheel. The plates point and click like their cells
  const CV3_DEFS = '<defs>' +
    [['Plain', '#3b2528', '#170c0f'], ['Gold', '#c4973e', '#5e3d10'], ['Coin', '#a8633a', '#4c2410'], ['Re', '#2e4c88', '#111f40'],
      ['Sj', '#97202f', '#3e0712'], ['Jack', '#4a0b1f', '#170309']].map(function (g) {
      return '<linearGradient id="cv3g' + g[0] + '" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="' + g[1] + '"/><stop offset="1" stop-color="' + g[2] + '"/></linearGradient>';
    }).join('') +
    '<radialGradient id="cv3gLit"><stop offset="0" stop-color="#ffd690" stop-opacity=".55"/><stop offset="1" stop-color="#ffb850" stop-opacity="0"/></radialGradient>' +
    '<radialGradient id="cv3gRuby" cx=".4" cy=".3"><stop offset="0" stop-color="#ff8f9a"/><stop offset=".45" stop-color="#d0182f"/><stop offset="1" stop-color="#5a0414"/></radialGradient>' +
    '<radialGradient id="cv3gCoin" cx=".4" cy=".35"><stop offset="0" stop-color="#ffe7b0"/><stop offset="1" stop-color="#b8752c"/></radialGradient>' +
    '<radialGradient id="cv3gDim"><stop offset="0" stop-color="#080306" stop-opacity=".86"/><stop offset=".6" stop-color="#080306" stop-opacity=".6"/><stop offset="1" stop-color="#080306" stop-opacity="0"/></radialGradient>' +
    [['Glow', '#ffb648', 0.55], ['GlowHi', '#ffd36e', 0.8], ['GlowRed', '#ff4a50', 0.7]].map(function (f) {
      return '<filter id="cv3' + f[0] + '" x="-50%" y="-50%" width="200%" height="200%"><feGaussianBlur in="SourceAlpha" stdDeviation="' + f[2] + '" result="b"/>' +
        '<feFlood flood-color="' + f[1] + '" result="c"/><feComposite in="c" in2="b" operator="in" result="g"/>' +
        '<feMerge><feMergeNode in="g"/><feMergeNode in="g"/><feMergeNode in="SourceGraphic"/></feMerge></filter>';
    }).join('') +
    // v0.87.44 (T-1211-23) the stage's lights on the plates (.c3rl, .c3bl): their own colour, blurred round them
    '<filter id="cv3GlowL" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur in="SourceGraphic" stdDeviation=".45" result="b"/>' +
    '<feMerge><feMergeNode in="b"/><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge></filter>' +
    // v0.87.43 (T-1211-19, A-1211-10) the jackpot's sign: the ruby in a thin gold inlay with an ink line round it
    '<filter id="jkInlay" x="-40%" y="-40%" width="180%" height="180%">' +
    '<feMorphology in="SourceAlpha" operator="dilate" radius=".09" result="d1"/><feFlood flood-color="#e2aa4a"/><feComposite in2="d1" operator="in" result="gold"/>' +
    '<feMorphology in="SourceAlpha" operator="dilate" radius=".16" result="d2"/><feFlood flood-color="#140a0e"/><feComposite in2="d2" operator="in" result="ink"/>' +
    '<feMerge><feMergeNode in="ink"/><feMergeNode in="gold"/><feMergeNode in="SourceGraphic"/></feMerge></filter></defs>';
  // the small signs, drawn in code round (0, 0) for a size of about 1
  const CV3_SIGN = {
    coin: '<circle r="1" fill="url(#cv3gCoin)" stroke="#ffe4a8" stroke-width=".12"/><circle r=".58" fill="none" stroke="#7a3c12" stroke-width=".12"/>',
    re: '<path d="M.62-.62A.88.88 0 1 0 .86.2" fill="none" stroke="#b9d2ff" stroke-width=".26" stroke-linecap="round"/><path d="M.98-1.02L.78-.28L.18-.66Z" fill="#b9d2ff"/>',
    sj: '<path d="M0-.9L.72-.22L0 .95L-.72-.22Z" fill="url(#cv3gRuby)" stroke="#ffd2d8" stroke-width=".08"/><path d="M-.72-.22H.72" stroke="#ffd2d8" stroke-width=".06" opacity=".7"/>',
    // v0.87.43 (T-1211-19) the jackpot's: the pocket's ruby picture (point to the hub, as in the pocket), inlaid
    jack: '<image href="' + AU('art/e/wheel/gem_stone.webp') + '" x="-1.05" y="-1.05" width="2.1" height="2.1" filter="url(#jkInlay)"/>'
  };
  function cv3Make() {
    const s = document.createElementNS(NS, 'svg');
    s.id = 'cv3'; s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('preserveAspectRatio', 'none'); s.setAttribute('aria-hidden', 'true');
    let h = CV3_DEFS;
    // its own class names (c3…): the game's sheets style .ring, .on, .gold … elsewhere
    // (v0.87.16 cv5: the band's plate .c3bd and its light, then the number ring's plate .c3rg; cv5Place)
    // (v0.87.21 cv5: the coin before the band's money, .c3ic, the game's own coin as on the dice cards' '당첨 ●40')
    // (v0.87.44 cv5: the stage's lights over the band, .c3bl, and over the number ring, .c3rl; stage.js)
    for (let sq = 0; sq < 24; sq++) h += '<g class="c3pl" data-sq="' + sq + '"><path class="c3bd"/><path class="c3lt" fill="url(#cv3gLit)"/>' + (CV5 ? '<path class="c3bl"/><path class="c3rg"/><path class="c3rl"/>' : '') + '<g class="c3sg"></g>' +
      (CV5 ? '<image class="c3ic" href="' + AU('art/e/room/chip_ic.webp') + '" preserveAspectRatio="xMidYMid meet" visibility="hidden"/>' : '') + '<text class="c3am"></text><text class="c3no"></text></g>';   // v0.87.57 the band's money: the chip
    h += '<g id="cv3Hub"><ellipse class="c3T c3dim" fill="url(#cv3gDim)"/><text class="c3T c3big"></text><text class="c3T c3sub"></text>' +
      '<path id="cv3RN" class="c3R" fill="none"/><path id="cv3RF" class="c3R" fill="none"/>' +
      '<text class="c3R c3big"><textPath href="#cv3RN" startOffset="50%"></textPath></text><text class="c3R c3sub"><textPath href="#cv3RF" startOffset="50%"></textPath></text></g>';
    s.innerHTML = h;
    s.querySelectorAll('.c3pl').forEach(function (g) {
      const sq = +g.dataset.sq;
      g.addEventListener('click', function () { onCell(sq); });
      g.addEventListener('mouseenter', function () { if (busy) return; hoverSq = sq; renderBoard(); });
      g.addEventListener('mouseleave', function () { if (busy || hoverSq !== sq) return; hoverSq = null; renderBoard(); });
    });
    return s;
  }
  function cv3Place() {
    const b = $('board'), w = $('boardWrap'), st = cv3St;
    if (!CV3 || !b || !w || !st || !B3D) return;
    if (!cv3Svg) cv3Svg = cv3Make();
    // in #boardWrap over #board's box (#board itself is tilted in 3D), first so the canvases keep their order: z 2 like the
    // front canvas, which comes later, so it stays over it
    if (cv3Svg.parentNode !== w) w.insertBefore(cv3Svg, w.firstChild);
    const bs = cv3Svg.style, px = function (v) { return v.toFixed(1) + 'px'; };
    bs.left = px(b.offsetLeft); bs.top = px(b.offsetTop); bs.width = bs.height = px(b.offsetWidth);
    const g = B3D.geo, n = nSq(), step = 2 * Math.PI / n, rot = g.rot * Math.PI / 180, on = !!B3D.bp(0, 0, 0);
    // v0.87.26 (T-1211-06) a new game with more cells: the 3D frame can come before renderBoard has its cells (cv3St), which
    // threw "reading 'n'" at cv5Place; wait for them (the plates stay as they were for that frame)
    if (!st.cl || st.cl.length < n) return;
    cv3Svg.style.display = on ? '' : 'none';
    if (!on) return;
    const P = function (r, t, z) { return B3D.bp(r * Math.sin(t), -r * Math.cos(t), z === undefined ? B3D.rimZ(r) : z); };
    const f2 = function (v) { return v.toFixed(2); };
    if (CV5) { cv5Place(g, P, f2, n, step, rot, st); cv3Hub(g, P, f2); return; }
    const rm = (g.p0 + g.p1) / 2;
    cv3Svg.querySelectorAll('.c3pl').forEach(function (e, sq) {
      if (sq >= n) { e.style.display = 'none'; return; }
      e.style.display = '';
      const c = st.cl[sq], kind = sq === st.jack ? 'jack' : I3.cellKind(S, sq) || 'plain', mid = sq * step + rot;
      // the plate: an arc of the rim, a little gap each side
      let d = '';
      [[g.p1, 1], [g.p0, -1]].forEach(function (rs, j) {
        const r = rs[0], gap = 0.55 / r, t0 = mid - step / 2 + gap, t1 = mid + step / 2 - gap;
        for (let i = 0; i <= 8; i++) {
          const t = j ? t1 + (t0 - t1) * i / 8 : t0 + (t1 - t0) * i / 8, p = P(r, t);
          d += (d ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]);
        }
      });
      d += 'Z';
      const bd = e.firstChild;
      if (bd._d !== d) { bd._d = d; bd.setAttribute('d', d); e.children[1].setAttribute('d', d); }
      // its money: covered, what it pays; a 동전 칸 always; the jackpot's pot faint while nothing covers it
      let v = 0, cls = '';
      if (c.n) { v = c.total; cls = ' c3on'; }
      else if (c.coin) v = c.coin;
      else if (kind === 'jack') { v = shownPot(); cls = ' c3aim'; }
      if (st.any && !c.n && !c.coin) cls += ' c3off';
      cls = 'c3pl c3k-' + kind + cls;
      if (e.getAttribute('class') !== cls) e.setAttribute('class', cls);
      const pc = P(rm, mid), sz = 3.3 / pc[2];
      const am = e.children[3];
      am.textContent = v ? v : '';
      am.setAttribute('x', f2(pc[0])); am.setAttribute('y', f2(pc[1])); am.setAttribute('font-size', f2(sz));
      // its sign: in the middle alone, else a little along the rim from the money
      const sg = e.children[2];
      if (sg._k !== kind) { sg._k = kind; sg.innerHTML = CV3_SIGN[kind] || ''; }
      if (CV3_SIGN[kind]) {
        const ps = v ? P(rm, mid - 0.3 * step) : pc, k = 1.9 / ps[2];
        sg.setAttribute('transform', 'translate(' + f2(ps[0]) + ' ' + f2(ps[1]) + ') scale(' + k.toFixed(3) + ')');
      }
      const pn = P(g.p1 + 1.35, mid), no = e.children[4];
      no.textContent = sq + 1;
      no.setAttribute('x', f2(pn[0])); no.setAttribute('y', f2(pn[1])); no.setAttribute('font-size', f2(1.9 / pn[2]));
    });
    cv3Hub(g, P, f2);
  }
  // v0.87.16 (T-1210-17, cv5) each cell's two plates on the flat ring (board3d.js RING), out from the pockets' edge (the lip):
  // the payout band by the pockets, then the number ring by the ball's track. The band says what the cell pays (2-1's rule:
  // covered, its money big; a 동전 칸 always; the jackpot its pot, faint while nothing covers it; nothing else), and sinks with
  // its floor where nothing is to be won; the ring holds the number and, on a special cell, the kind's colour and its sign
  // (the pocket's floor shows its picture too). Sizes in board units over the depth (B3D.bp's w), as the 3판 plates
  // v0.87.20 (2판, admin 12-11: the numbers should follow the band round the circle) the money and the number are painted on their plates:
  // along the circle, seen in the wheel's own depth (cv5Paint), turning with it. cv3Opt.dir 'in' (가): a word's top toward
  // the hub, the near ones upright; 'out' (나): its top outward, as on a real wheel, the near ones upside down. Sizes in
  // board units, a word made smaller to fit its cell's arc (CV5_FILL of it)
  const CV5_AM = 11, CV5_NO = 6.2, CV5_SG = 3.1, CV5_FILL = 0.9;
  // v0.87.21 the money's coin (.c3ic), in ems of the money's size: its width (the font's digits stand .77 of an em: the coin
  // about 92% of them), the gap after it, its move down to sit level with the digits; CV5_SQ: how narrow a long sum's digits
  // may go before its size goes down (CV5_FILL .84 → .9 with the coin)
  const CV5_IC = 0.71, CV5_GAP = 0.07, CV5_ICY = 0, CV5_SQ = 0.85;
  const cv5Len = {};   // a word's length at font-size 1 (board units), measured once
  function cv5Width(el, txt) {
    if (!txt) return 0;
    if (cv5Len[txt] !== undefined) return cv5Len[txt];
    el.textContent = txt; el.setAttribute('font-size', '10'); el.removeAttribute('transform');
    const len = (el.getComputedTextLength() || 0) / 10;
    if (document.fonts && document.fonts.status === 'loaded') cv5Len[txt] = len;   // (not kept while the game's font is still coming)
    return len || 0.6 * txt.length;
  }
  // the matrix that lays a word's own units (x along its line, y down its letters, board units) on the wheel at radius r,
  // angle t: the projection's own stretch there along the circle and across it, never mirrored
  function cv5Paint(P, r, t, dir, f2) {
    const p = P(r, t), dt = 0.01, q = P(r, t + dt), o = P(r + 0.25, t);
    const tx = (q[0] - p[0]) / (r * dt), ty = (q[1] - p[1]) / (r * dt);
    let rx = (o[0] - p[0]) / 0.25, ry = (o[1] - p[1]) / 0.25;
    if (dir === 'out') { rx = -rx; ry = -ry; }
    const s = tx * ry - ty * rx > 0 ? 1 : -1;
    return 'matrix(' + f2(s * tx) + ' ' + f2(s * ty) + ' ' + f2(rx) + ' ' + f2(ry) + ' ' + f2(p[0]) + ' ' + f2(p[1]) + ')';
  }
  function cv5Place(g, P, f2, n, step, rot, st) {
    const arc = function (r0, r1, mid) {
      let d = '';
      [r1, r0].forEach(function (r, j) {
        const gap = 0.45 / r, t0 = mid - step / 2 + gap, t1 = mid + step / 2 - gap;
        for (let i = 0; i <= 8; i++) {
          const t = j ? t1 + (t0 - t1) * i / 8 : t0 + (t1 - t0) * i / 8, p = P(r, t);
          d += (d ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]);
        }
      });
      return d + 'Z';
    };
    const b0 = g.lip + CV5_BAND[0], b1 = g.lip + CV5_BAND[1], n0 = g.lip + CV5_NUM[0], n1 = g.lip + CV5_NUM[1], rn = (n0 + n1) / 2;
    cv3Svg.querySelectorAll('.c3pl').forEach(function (e, sq) {
      if (sq >= n) { e.style.display = 'none'; return; }
      e.style.display = '';
      const R = e._r || (e._r = { bd: e.querySelector('.c3bd'), lt: e.querySelector('.c3lt'), rg: e.querySelector('.c3rg'), sg: e.querySelector('.c3sg'),
        am: e.querySelector('.c3am'), no: e.querySelector('.c3no'), ic: e.querySelector('.c3ic'), bl: e.querySelector('.c3bl'), rl: e.querySelector('.c3rl') });
      const c = st.cl[sq], kind = sq === st.jack ? 'jack' : I3.cellKind(S, sq) || 'plain', mid = sq * step + rot;
      const db = arc(b0, b1, mid), dr = arc(n0, n1, mid);
      if (R.bd._d !== db) { R.bd._d = db; R.bd.setAttribute('d', db); R.lt.setAttribute('d', db); R.bl.setAttribute('d', db); }
      if (R.rg._d !== dr) { R.rg._d = dr; R.rg.setAttribute('d', dr); R.rl.setAttribute('d', dr); }
      let v = 0, cls = '';
      if (c.n) { v = c.total; cls = ' c3on'; }
      else if (c.coin) v = c.coin;
      else if (kind === 'jack') { v = shownPot(); cls = ' c3aim'; }
      if (st.any && !c.n && !c.coin) cls += ' c3off';
      cls = 'c3pl c3k-' + kind + cls;
      if (e.getAttribute('class') !== cls) e.setAttribute('class', cls);
      // the money in the band's middle, painted along it, the coin just before it (v0.87.21, admin: so it reads as money at
      // once); the pair at most CV5_FILL of the cell's arc there: a long sum makes that cell's words smaller, no other's
      // (the digits first narrowed, to CV5_SQ of their width at most, then the pair made smaller: the height reads first)
      const ra = (b0 + b1) / 2, at = v ? String(v) : '', tw = cv5Width(R.am, at), room = CV5_FILL * (step * ra - 0.9), lead = CV5_IC + CV5_GAP;
      const sx = Math.max(CV5_SQ, Math.min(1, (room / CV5_AM - lead) / Math.max(0.01, tw)));
      const fa = Math.min(CV5_AM, room / Math.max(0.01, lead + tw * sx)), em = lead + tw * sx;
      if (R.am.textContent !== at) R.am.textContent = at;
      if (at) {
        const m = cv5Paint(P, ra, mid, cv3Opt.dir, f2), x0 = -em * fa / 2, ic = CV5_IC * fa;
        R.am.setAttribute('x', f2((x0 + lead * fa + tw * sx * fa / 2) / sx)); R.am.setAttribute('y', '0');
        R.am.setAttribute('font-size', f2(fa)); R.am.setAttribute('transform', sx < 0.999 ? m + ' scale(' + sx.toFixed(3) + ' 1)' : m);
        R.ic.setAttribute('x', f2(x0)); R.ic.setAttribute('y', f2(-ic / 2 + CV5_ICY * fa)); R.ic.setAttribute('width', f2(ic)); R.ic.setAttribute('height', f2(ic));
        R.ic.setAttribute('transform', m);
      }
      R.ic.setAttribute('visibility', at ? 'visible' : 'hidden');
      if (R.sg._k !== kind) { R.sg._k = kind; R.sg.innerHTML = CV3_SIGN[kind] || ''; }
      // the number in the ring's middle, the kind's sign before it on the same line (both painted, so they keep their order
      // round the wheel)
      const sp = !!CV3_SIGN[kind], nt = String(sq + 1), wn = cv5Width(R.no, nt) * CV5_NO, m = cv5Paint(P, rn, mid, cv3Opt.dir, f2);
      if (R.no.textContent !== nt) R.no.textContent = nt;
      // (the sign about 2 CV5_SG wide, a gap, the number: the pair centred on the cell)
      R.no.setAttribute('x', f2(sp ? CV5_SG + 0.25 : 0)); R.no.setAttribute('y', '0'); R.no.setAttribute('font-size', f2(CV5_NO)); R.no.setAttribute('transform', m);
      if (sp) R.sg.setAttribute('transform', m + ' translate(' + f2(-(wn / 2 + 0.25)) + ' 0) scale(' + CV5_SG.toFixed(2) + ')');
    });
  }
  // the hub tells what is pointed at, in numbers and signs only: a cell, its money and how it is made (the dice, × overlap,
  // × 금 칸, + jackpot ...); a die, its money and a mark a cell it covers. Nothing pointed at: the hub as it is.
  // cv3Opt.hub 'top': over the hub's top, its post dimmed; 'ring': round its rim, the money in front, the sum behind
  function cv3Hub(g, P, f2) {
    const st = cv3St, hub = cv3Svg.querySelector('#cv3Hub');
    let big = '', sub = '', aim = false;
    if (st.die) { big = I3.piecePay(S, st.die); sub = new Array(st.span + 1).join('■'); }
    else if (st.cellSq !== null) {
      const c = st.cl[st.cellSq], parts = [];
      big = c.total;
      if (c.n) parts.push(c.dice.map(function (d) { return d.pay; }).join('+'));
      if (c.n > 1) parts.push(multTxt(c.mult));
      if (c.n && c.gold) parts.push('×' + S.cfg.goldMul);
      if (c.n && c.dn !== 1) parts.push(multTxt(c.dn));
      if (c.jack) parts.push('+' + c.jack);
      if (c.sj) parts.push('+' + c.sj);
      if (c.coin) parts.push('+' + c.coin);
      if (c.re) parts.push('↻');
      if (!c.n && st.cellSq === st.jack) { parts.push('+' + shownPot()); aim = true; }
      sub = parts.join(' ');
    }
    hub.style.display = big === '' ? 'none' : '';
    hub.dataset.pos = cv3Opt.hub;
    if (big === '') return;
    const q = hub.querySelectorAll('text');
    hub.classList.toggle('c3aim', aim);
    if (cv3Opt.hub === 'front') {
      // v0.87.16 (cv5, the hub of 20) on its near half, between the turret's foot and its rim: the brass turret stands behind
      // the words, not over them; a soft shade under them
      // (v0.87.23 ?bowl=2, T-1211-03: the hub a cone, the words on its slope where they stand, wheel3d.js hubZ)
      const W = window.I3W3D, hz = function (r) { return W && W.slope ? W.hubZ(r) : g.hub; };
      const rr = g.rRim, pb = P(rr * 0.55, Math.PI, hz(rr * 0.55) + 0.05), ps = P(rr * 0.8, Math.PI, hz(rr * 0.8) + 0.05), pc = P(rr * 0.68, Math.PI, hz(rr * 0.68));
      const dim = hub.firstChild, rx = rr * 0.64 / pc[2];
      dim.setAttribute('cx', f2(pc[0])); dim.setAttribute('cy', f2(pc[1])); dim.setAttribute('rx', f2(rx)); dim.setAttribute('ry', f2(rx * 0.5));
      q[0].textContent = big; q[0].setAttribute('x', f2(pb[0])); q[0].setAttribute('y', f2(pb[1])); q[0].setAttribute('font-size', f2(5.2 / pb[2]));
      q[1].textContent = sub; q[1].setAttribute('x', f2(ps[0])); q[1].setAttribute('y', f2(ps[1])); q[1].setAttribute('font-size', f2(2.5 / ps[2]));
    } else if (cv3Opt.hub === 'top') {
      const c0 = P(0, 0, g.hub), cp = P(0, 0, g.hub + 4.5), dim = hub.firstChild, rx = 12.5 / c0[2];
      dim.setAttribute('cx', f2(cp[0])); dim.setAttribute('cy', f2(cp[1])); dim.setAttribute('rx', f2(rx)); dim.setAttribute('ry', f2(rx * 0.9));
      q[0].textContent = big; q[0].setAttribute('x', f2(c0[0])); q[0].setAttribute('y', f2(c0[1] - 1.6 / c0[2])); q[0].setAttribute('font-size', f2(5.6 / c0[2]));
      q[1].textContent = sub; q[1].setAttribute('x', f2(c0[0])); q[1].setAttribute('y', f2(c0[1] + 3.0 / c0[2])); q[1].setAttribute('font-size', f2(2.2 / c0[2]));
    } else {
      const arc = function (r, a0, a1) {
        let d = '';
        for (let i = 0; i <= 24; i++) { const p = P(r, (a0 + (a1 - a0) * i / 24) * Math.PI / 180, g.hub + 0.05); d += (d ? 'L' : 'M') + f2(p[0]) + ' ' + f2(p[1]); }
        return d;
      };
      hub.querySelector('#cv3RN').setAttribute('d', arc(g.rRim - 0.9, 250, 110));
      hub.querySelector('#cv3RF').setAttribute('d', arc(g.rRim - 3.6, 290, 430));
      const pn = P(g.rRim, Math.PI, g.hub), pf = P(g.rRim, 0, g.hub);
      q[2].firstChild.textContent = big; q[2].setAttribute('font-size', f2(3.4 / pn[2]));
      q[3].firstChild.textContent = sub; q[3].setAttribute('font-size', f2(2.7 / pf[2]));
    }
  }
  // v0.43 (admin "전부 고쳐줘": the jackpot tag hid its cell's number near the top of the wheel) at rest the cells stand upright
  // and the tag sits on the cell's top edge, where the upper cells keep their number: there it steps aside along the edge,
  // just clear of the number (measured, so any tag width and any wheel size fit)
  function nudgeJt(sq) {
    const jt = parts[sq] && parts[sq].jt, wn = cells[sq] && cells[sq].querySelector('.wn');
    if (!jt || !wn) return;
    jt.style.translate = '';
    if (busy) return;
    const a = jt.getBoundingClientRect(), b = wn.getBoundingClientRect();
    if (!a.width || !b.width || a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) return;
    const k = jt.offsetWidth ? a.width / jt.offsetWidth : 1, gap = 3 * k;   // screen px per css px (a scaled board)
    const dx = (b.left + b.right) / 2 >= (a.left + a.right) / 2 ? b.left - gap - a.right : b.right + gap - a.left;
    jt.style.translate = (dx / k).toFixed(1) + 'px 0';
  }
  // v0.84.1 (docs/ui-audit-e.md U3 / G5) on the tilted board the lower cells' money tags stood on their own numbers: a tag that
  // covers its cell's number steps away from the hub, just past it onto the rim (toward the hub the standing dice, drawn over
  // the board, would hide it). Measured; --ny is in the board's px, before the tag's own upright scale, so the screen step is
  // divided by the board's squash
  function nudgeMoney(n) {
    // (v0.85.0 the hub itself: the spin button may stand under the wheel, in #hubDock)
    const hub = $('wheelWrap') && $('wheelWrap').getBoundingClientRect();
    for (let sq = 0; sq < n; sq++) {
      const q = parts[sq], wn = cells[sq] && cells[sq].querySelector('.wn');
      if (!q || !wn) continue;
      [q.win, q.val].forEach(function (el) {
        if (!el) return;
        if (el.style.getPropertyValue('--ny')) el.style.removeProperty('--ny');
        const t = el.querySelector('.cMoney');   // the tag itself (.val is a box over the whole cell)
        if (busy || !hub || !t) return;
        const a = t.getBoundingClientRect(), b = wn.getBoundingClientRect();
        if (!a.height || !b.height || a.right <= b.left || a.left >= b.right || a.bottom <= b.top || a.top >= b.bottom) return;
        const own = parseFloat(String(getComputedStyle(el).scale).split(' ')[1]) || 1;
        const k = t.offsetHeight ? a.height / (t.offsetHeight * own) : 1, gap = 2 * k;
        const dy = (hub.top + hub.bottom) / 2 < (b.top + b.bottom) / 2 ? b.bottom + gap - a.top : b.top - gap - a.bottom;
        el.style.setProperty('--ny', (dy / k).toFixed(1) + 'px');
      });
    }
  }
  // v0.28 the cell's tip, two or three short lines: the cell (gold, jackpot), what it pays (overlap), the dice that start here
  function cellTip(sq, c, isJ, ghostP) {
    const pot = shownPot();
    let t1 = (sq + 1) + '번 칸' + (c.gold ? ' · 금 칸 ' + multTxt(S.cfg.goldMul) : '') + (c.dn > 1 ? ' · ' + (darkSq(sq) ? '밤 칸' : '낮 칸') + ' ' + multTxt(c.dn) : '');
    if (isJ) t1 += ' · ' + JACK_G + ' 잭팟 ' + pot;
    const tl = [t1];
    // v0.76 a special cell's line: what it does now
    if (c.kind === 'coin') tl.push('동전 칸 · 나오면 ' + COIN + c.coin + ' (베팅 안 해도)');
    else if (c.kind === 're') tl.push('다시 칸 · ' + (c.re ? '나오면 스핀 돌려받기 (' + (S.cfg.reN - S.reUsed) + '번 남음)' : '이번 라운드는 다 썼어'));
    else if (c.kind === 'sj') tl.push('작은 잭팟 칸 · ' + (S.sjUsed[sq] ? '이번 라운드는 받았어' : '베팅하고 나오면 ' + COIN + Math.round(S.cfg.sjMul * debtNow())));
    // v0.28.1 the jackpot cell says how to get it while it is not covered, and splits the money once it is
    if (isJ && !c.n) tl.push('주사위로 베팅하고 나오면 잭팟');
    else if (isJ) tl.push((c.n > 1 ? c.n + '개 겹침 ' + multTxt(c.mult) + ' · ' : '') + '주사위 ' + COIN + c.amt + ' · 잭팟 ' + COIN + pot);
    else tl.push(c.n ? (c.n > 1 ? c.n + '개 겹침 ' + multTxt(c.mult) + ' · ' : '') + COIN + c.total : c.coin ? '주사위 없음' : '꽝');
    const here = I3.diceAt(S, sq).map(function (p) { return D.FACES[p.f]; });
    if (ghostP) here.push(D.FACES[ghostP.f]);
    if (here.length) tl.push('여기 베팅한 ' + here.join(' '));   // v0.29 the dice standing here cover left and right of it
    return tl.join('\n');
  }

  // v0.32 the number wheel is gone (the cells are the roulette): only the ball is left to show
  function renderWheel() {
    const fresh = !busy && S.last && S.last.r === S.round && S.spin > 0;
    const lastSq = fresh ? S.last.sq : -1;
    if (lastSq >= 0 && !busy) { ballAng = lastSq * STEP; ballR = pocketR(lastSq); }   // after a resize or a rebuild too
    setBall(busy || lastSq >= 0);   // the ball sits in this round's last cell; a new round picks it up
  }

  // the centre circle: the number, one main line (+what the dice paid / 꽝), small lines (hits, jackpot, pot)
  // v0.84.1 (docs/ui-audit-e.md U2 · U5 / G4 · D2) the last result folds a few seconds after its show, so the spin button shows
  // the spins left again (the log and the tips keep it); between rounds (the service, the shop) the hub shows the next round
  let resKey = '', resFold = '', resTimer = 0;
  function renderResult() {
    const e = S.last;
    const key = S.seed + ':' + S.round + ':' + S.spin;
    const between = (S.phase === 'pick' || S.phase === 'shop') && !busy && !show && !picking;
    if (!e || between || resFold === key || (e.r !== S.round && S.spin === 0)) {
      // v0.27.5 the round only: what to do is said once, on the spin button, not here a second time
      $('result').innerHTML = '<div class="idle"><b>라운드 ' + (between ? S.round + 1 : S.round) + '</b>' +
        (S.dn >= 0 ? (S.dn ? '☾ 밤 ' : '☀ 낮 ') + multTxt(S.cfg.twinsMul) : '') + '</div>';   // v0.30 루체 & 노테
      $('wheelWrap').classList.remove('hasRes');
      renderPotChip(); renderDeco();
      return;
    }
    const cls = e.dark ? 'dk' : 'ld';
    const hs = hitSum(e);
    // during the win show the number climbs from 0 and takes its tier colour at the climax
    const wv = show ? show.win : hs, wt = show ? show.cls : 't' + lastTier;
    const jack = e.jack && (!show || show.jackDone);
    const mt = [e.n > 1 && hs > 0 ? e.n + '개 겹침 ' + multTxt(e.mult) : '', e.gold && hs > 0 ? '금 칸 ' + multTxt(S.cfg.goldMul) : '',
      e.dn > 1 && hs > 0 ? (e.dark ? '밤 ' : '낮 ') + multTxt(e.dn) : '', e.roka > 1 && hs > 0 ? '마지막 ' + multTxt(e.roka) : ''].filter(Boolean).join(' · ');
    const g = mt ? '<div class="rsm one goldtx">' + mt + '</div>' : '';
    const ck = jack ? '<div class="ckNum' + (e.n > 1 ? ' mate' : '') + '">잭팟! +' + e.pot + '</div>' : '';
    const main = hs > 0 ? '<div class="good winNum ' + wt + '" id="winNum">+' + wv + '</div>' : (e.jack ? '' : '<div class="bad">꽝</div>');
    let sm = '';
    if (hs > 0) sm += '<div class="rsm one">' + esc(hitsTxt(e, 2)) + '</div>';
    // v0.76 the special cells' part: 작은 잭팟, 동전 칸 (covered or not), 다시 칸 (the spin back)
    const sp = [e.sj ? '작은 잭팟 +' + e.sj : '', e.coin ? '동전 +' + e.coin : '', e.re ? '다시 한 번' : ''].filter(Boolean).join(' · ');
    if (sp) sm += '<div class="rsm one spx">' + sp + '</div>';
    if (e.miss && !sp && S.cfg.jack) sm += '<div class="rsm one">잭팟 ' + Math.round(e.potNow) + '</div>';
    $('result').innerHTML = '<div class="big ' + cls + '">' + e.num + '</div>' + g + ck + main + sm;
    // v0.27.2 the hub's label steps down under the number (a54.css)
    $('wheelWrap').classList.add('hasRes');
    renderPotChip(); renderDeco();
    if (!show && !busy && resKey !== key) {
      resKey = key;
      clearTimeout(resTimer);
      resTimer = setTimeout(function () {
        if (!S || S.seed + ':' + S.round + ':' + S.spin !== key) return;
        if (show || busy) { resKey = ''; return; }   // the next quiet render tries again
        resFold = key;
        renderResult();
      }, 4000);
    }
  }

  // ---------- v0.19 side-margin decorations (mockup v7 ②; style.css .deco). Each side margin of a framed desktop has a gold rod
  // with a hanging scroll and a row of bulbs. The left scroll unrolls when the number lands (the number and the dice that hit),
  // the right one with what it paid: at the win climax, or at once on a 꽝. Both roll up when the next spin starts.
  // Decoration only (aria-hidden): the wheel centre says the same.
  const DECO_DIE = '⚄';
  let decoKey = '';
  function initDeco() {
    ['l', 'r'].forEach(function (s) {
      const el = $(s === 'l' ? 'decoL' : 'decoR');
      if (!el || el.firstChild) return;
      const knobs = s === 'l' ? [6, 126] : [16, 136];
      let h = '<div class="dBox"><div class="dRays"></div><div class="dGlyph">' + (s === 'l' ? JACK_G : DECO_DIE) + '</div>' +
        '<div class="dRod"></div>' + knobs.map(function (x) { return '<i class="dKnob" style="left:' + x + 'px"></i>'; }).join('') +
        '<div class="ban"><div class="cloth"><div class="cin"></div></div><div class="roll"></div></div>';
      for (let i = 0; i < 32; i++) {
        h += '<i class="bulb' + (i === (s === 'l' ? 13 : 20) ? ' fl' : '') + '" style="--i:' + i + ';left:' + (s === 'l' ? 141 : 7) + 'px;top:' + (96 + 24 * i) + 'px"></i>';
      }
      el.innerHTML = h + '</div>';
    });
  }
  // the size class of a scroll's big number by its length ("+1234" is 5)
  function decoN(s) { const n = String(s).length; return n >= 6 ? ' n6' : n === 5 ? ' n5' : n === 4 ? ' n4' : ''; }
  function renderDeco() {
    const L = $('decoL'), R = $('decoR');
    if (!L || !R || !S) return;
    if (!L.firstChild) initDeco();
    const e = freshLast();
    const hs = e ? hitSum(e) : 0;
    const st = !e ? '' : hs > 0 ? 'win' : 'miss';
    const jack = !!e && e.jack && (!show || !!show.jackDone);
    const openL = !!e;
    const openR = !!e && (st === 'miss' || !show || !!show.cls);
    const key = (e ? e.r + ':' + e.k : '-') + '|' + st + '|' + openL + '|' + openR + '|' + jack;
    if (key === decoKey) return;
    decoKey = key;
    if (e && st) {
      const hits = e.hits || [];
      const gl = hits.slice(0, 3).map(function (h) { return D.FACES[h.f]; }).join('<br>');
      let l = '', r = '';
      if (st === 'win') {
        l = '<span class="cl">당첨</span><b class="cbig' + decoN(e.num) + '">' + e.num + '</b><span class="cmid">번</span>' +
          (gl ? '<span class="cico">' + gl + '</span>' : '');
        const lines = hits.slice(0, 3).map(function (h) { return dieName(h.f) + ' +' + h.amt; });
        if (hits.length > 3) lines.push('외 ' + (hits.length - 3));
        if (e.n > 1) lines.push(e.n + '개 겹침 ' + multTxt(e.mult));
        if (jack) lines.push('잭팟 +' + e.pot);
        const got = hs + (jack ? e.pot : 0);
        r = '<span class="cl">번 칩</span><b class="cbig gold' + decoN('+' + got) + '">+' + got + '</b><span class="cmid">' + coinAmt('') + '</span>' +   // v0.43 번 돈 (as the settlement), no 돈 twice; v0.66 the coin picture (.wc)
          (lines.length ? '<span class="csm">' + lines.join('<br>') + '</span>' : '');
      } else {
        l = '<b class="cbig grey' + decoN(e.num) + '">' + e.num + '</b><span class="cmid grey">번</span>';
        r = '<b class="cbig grey">꽝</b><span class="csm tan">' + (e.coin ? '동전 +' + e.coin : '아무 주사위도<br>베팅 안 한 칸') + '</span>';
      }
      L.querySelector('.cin').innerHTML = l;
      R.querySelector('.cin').innerHTML = r;
    }
    // the state class stays while rolled up, so the cloth keeps its colour as it rolls
    [[L, 'l', openL], [R, 'r', openR]].forEach(function (a) {
      const el = a[0], keep = st || ['win', 'miss'].filter(function (c) { return el.classList.contains(c); })[0] || '';
      el.className = 'deco ' + a[1] + (keep ? ' ' + keep : '') + (a[2] ? ' open' : '');
    });
  }

  // ---------- v0.28 the tray: this round's dice (keys 1..9). Pick one, then press a cell to put it there (before the round's
  // first spin). A die covers its cell and the ones left and right of it, as many as its pips (v0.29); fewer pips pay more.
  // Two short lines in the tip: the die and what it pays, then how many cells it covers. The cells light on the wheel.
  // v0.31.1 what a die pays when one of its cells comes up, as a two-tone tag: a red "당첨" and the money (tray, wheel, help).
  // v0.31.2 (admin): "당첨" -> "당첨", the money shown with the money counter's coin (🪙 90) instead of "+90"
  const COIN = '🪙';
  function coinAmt(pay) { return '<span class="wc" aria-hidden="true">' + COIN + '</span>' + pay; }
  // v0.87.26 (T-1211-06, docs/art-ui-review-1211.md 7) a coin letter in a card's or the help's words becomes the coin picture
  // (skin.css .wc), as on the buttons, the shop and the slate; one already in a .wc stays as it is
  function coinPics(h) { return String(h).replace(/(aria-hidden="true">)?🪙/g, function (m, p) { return p ? m : '<span class="wc" aria-hidden="true">' + COIN + '</span>'; }); }
  // v0.87.36 (T-1211-15, admin 12-11 "당첨 > 당첨시로 변경") '당첨 시': what the die pays if it comes up (docs/terms.md)
  function winTag(pay) { return '<span class="wTag" aria-label="당첨 시 ' + pay + '"><i>당첨 시</i><b>' + coinAmt(pay) + '</b></span>'; }
  // v0.87.83 (admin 12-16 "고리로 진행") a tray die's cover as a small roulette ring, no words: six arcs from 12 o'clock
  // clockwise, one per pip (the die covers f cells; a six covers the whole ring), the covered ones gold, the rest dark. What it
  // pays moved to the card's tip and the die zoom (the roulette itself keeps its twelve cells)
  function dieRing(n) {
    const R = 11.5, C = 16, d2r = Math.PI / 180;
    let h = '<svg class="dRing" viewBox="0 0 32 32" aria-hidden="true"><circle class="rb" cx="16" cy="16" r="15.2"/>';
    for (let i = 0; i < 6; i++) {
      const a0 = (i * 60 + 5) * d2r, a1 = (i * 60 + 55) * d2r;
      h += '<path' + (i < n ? ' class="on"' : '') + ' d="M' + (C + R * Math.sin(a0)).toFixed(2) + ' ' + (C - R * Math.cos(a0)).toFixed(2) +
        'A' + R + ' ' + R + ' 0 0 1 ' + (C + R * Math.sin(a1)).toFixed(2) + ' ' + (C - R * Math.cos(a1)).toFixed(2) + '"/>';
    }
    return h + '<circle class="hb" cx="16" cy="16" r="3.2"/></svg>';
  }
  // v0.37 the wheel's cells: coin + number only (what the cell pays when it comes up)
  function cellMoney(pay) { return '<span class="cMoney" aria-label="나오면 ' + pay + '">' + coinAmt(pay) + '</span>'; }
  function bagTip(p) {
    // v0.43 the same words as the card's tag: 당첨 + the coin (was 맞으면 +90). v0.75 a special die's kind first
    const kd = I3.kindOf(p.k), st = I3.starOf(S, p);
    return (p.k !== 'base' ? kd.name + ' · ' + dieFx(p.k, I3.facesOf(S, p)) + '\n' : '') + (st ? starTxt(st) + '\n' : '') +   // v0.77 ★
      dieTxt(p.f) + ' · 당첨 시 ' + COIN + I3.piecePay(S, p) + '\n' + p.f + '칸 베팅' + (p.sq >= 0 ? ' · ' + rangeTxt(p) : '') +
      (p.flip ? '\n↻ 뒤집음 (' + (7 - p.f) + '눈이었어)' : '');   // v0.30 리라
  }
  // v0.87.41 (T-1211-20, art lead 12-11: the round-1 hint hid the lower half of a far jackpot cell's pocket, and the top of a
  // near one's) the hint off the jackpot cell on the new wheel (cv5; cells at rest do not turn): a far cell's over its number
  // ring (o: outward, the bubble above that point), a near cell's on the hub (i: the bubble above the pocket's inner edge), a
  // cell to the side on the hub beside it (r, l: the bubble toward the centre). The point in % of the cell's box (--jhx,
  // --jhy), the side by class (cellv3.css .jm-o / -i / -r / -l)
  // v0.87.43 (T-1211-19, A-1211-10) a soft red light breathing on the jackpot pocket's floor round its ruby: first in its cell
  // (#board lies in the floor's plane, so the light lies there too, under the dice and the ball's canvas, and turns with the
  // cell); skin.css .jkGlow, out while the gem is broken
  let jkGlow = null;
  function jkGlowAt(cell) {
    if (!cell) { if (jkGlow && jkGlow.parentNode) jkGlow.parentNode.removeChild(jkGlow); return; }
    if (!jkGlow) { jkGlow = document.createElement('i'); jkGlow.className = 'jkGlow'; jkGlow.setAttribute('aria-hidden', 'true'); }
    if (cell.firstChild !== jkGlow) cell.insertBefore(jkGlow, cell.firstChild);
  }
  function jhPlace(el, sq, a, rC, f) {
    const c = Math.cos(a), s = Math.sin(a);
    const m = c >= 0.7 ? 'o' : c <= -0.35 ? 'i' : s > 0 ? 'r' : 'l';
    // (the number ring (#cv3) is drawn over the cells and stands farther out on the screen than the cells' plane: the far point
    // lies 12 units out to clear it)
    const R = (m === 'o' ? CV5_RING + 12 : CV5_HUB - 1.2) / 100;
    el.style.setProperty('--jhx', (100 * (R - rC) * s / f).toFixed(2) + '%');
    el.style.setProperty('--jhy', (-100 * (R - rC) * c / f).toFixed(2) + '%');
    parts[sq].jm = m;
  }
  // v0.87.39 (T-1211-17, admin 12-11 "이미 배치한 주사위와 배치 안 한 주사위의 구분을 더 눈에 확실하게") a tray die on the wheel:
  // the cells it covers on a plate at its card's top left (skin.css .onR), in the colours of its range chips on the wheel
  // (board3d.js CHIP by placing order ci, as cv3Draw deals them)
  function onPlate(p, ci) {
    const c = B3D && B3D.chipCol ? B3D.chipCol(Math.max(0, ci)) : null;
    return '<span class="onR"' + (c ? ' style="--rb:' + c.body + ';--rr:' + c.rim + ';--rp:' + c.pip + '"' : '') + '>' + rangeTxt(p) + '</span>';
  }
  // "3~5번" (a one-pip die: "3번")
  function rangeTxt(p) {
    const a = aimSet(p);
    return a.length > 1 ? (a[0] + 1) + '~' + (a[a.length - 1] + 1) + '번' : (p.sq + 1) + '번';
  }
  function editWhy(what) { return busy ? SPINNING : !I3.canEdit(S) ? LATE : ''; }
  function renderShop() {
    const box = $('shop');
    box.innerHTML = '';
    // v0.27.2 a tray die under the mouse lights what it covers on the wheel (instead of a list in the tip)
    box.onmouseover = function (e) {
      const c = e.target.closest ? e.target.closest('.card:not(.empty)') : null, i = c ? +c.dataset.i : -1;
      if (i !== hoverBag) { hoverBag = i; if (!busy) renderBoard(); }
    };
    box.onmouseleave = function () { if (hoverBag < 0) return; hoverBag = -1; if (!busy) renderBoard(); };
    const isFull = full();
    // v0.43 six dice or more (놓기 하나 더), or a three-digit payout (귀한 눈 · 덤): "당첨 🪙90" no longer fits a card on one
    // line, so the stamp goes over the money
    // v0.54 the row gave 58 units to the 소모처 block: five dice are already dense (was six), seven or more a size smaller (dense2)
    box.classList.toggle('dense', S.bag.length >= 5 || S.bag.some(function (p) { return I3.piecePay(S, p) >= 100; }));
    box.classList.toggle('dense2', S.bag.length >= 7);
    box.classList.toggle('n6', S.bag.length === 6);   // v0.87.47 six dice: the die a size smaller in its gold frame (skin.css)
    box.classList.toggle('kShort', S.bag.length >= 5);   // v0.87.36 the die names without ' 주사위' (skin.css .kNs)
    box.style.setProperty('--nd', Math.max(1, S.bag.length));   // v0.75 the desktop grid: the dice, then a narrow bag button
    const ord = I3.placed(S).slice().sort(function (a, b) { return a.at - b.at; });   // v0.87.39 placing order: the chips' colours (cv3Draw)
    S.bag.forEach(function (p, i) {
      const b = document.createElement('button');
      b.type = 'button';
      const why = busy ? SPINNING : '';
      const wait = p.sq < 0 && I3.canEdit(S) && isFull && selId !== p.id;   // no room left on the wheel for it
      b.className = 'card dieCard f' + p.f + (selId === p.id ? ' sel' : '') + (p.sq >= 0 ? ' on' : '') + (wait ? ' wait' : '') +
        (p.flip ? ' flipped' : '') + (roll && roll.hide.has(i) ? ' inAir' : '') +   // v0.28.1 still in the air (rollIn)
        ' k-' + p.k;   // v0.75 the die's kind
      const st = I3.starOf(S, p);   // v0.77 the die's ★ (decision A; was v0.54's ▲ per number level): small gold stars, top right
      b.innerHTML = '<span class="k">' + (i + 1) + '</span>' + (p.flip ? '<span class="flp" aria-label="뒤집음">↻</span>' : '') +
        (st ? '<span class="upM stM st' + st + '" aria-label="' + starTxt(st) + '">' + starMarks(st) + '</span>' : '') + die3(p.f, p.k, 'g', true) +
        (p.sq >= 0 ? onPlate(p, ord.indexOf(p)) : '') +
        kindMark(p.k) +   // v0.76.1 the die and the face it rolled only (the face strip went: admin); v0.87.36 its name
        '<span class="c" aria-label="' + p.f + '칸 베팅 · 당첨 시 ' + I3.piecePay(S, p) + '">' + dieRing(p.f) + '</span>' +   // v0.87.83 the cover as a ring (was the pay tag)
        '<span class="tr">' + (p.sq >= 0 ? rangeTxt(p) : p.f + '칸') + '</span>';
      b.disabled = !!why;
      b.dataset.tip = bagTip(p) + (why ? '\n⛔ ' + why : '');
      b.dataset.zoom = 'p:' + p.id;   // v0.75.1 the mouse resting on it (a long press) shows the die zoom, not this text
      b.dataset.i = i;
      b.addEventListener('click', function () { pickPiece(p.id); });
      box.appendChild(b);
    });
    box.appendChild(bagButton());   // v0.75 beside the dice: the bag (its window shows every die in it)
    if (bagUI) renderBagWin();
    const bar = $('shopBar');
    bar.innerHTML = '';
    const run = editWhy('베팅하고 취소할');
    const np = I3.placed(S).length;
    if (I3.abil(S) === 'wanderer') bar.appendChild(button(flipLabel() + '<kbd>F</kbd>', flipWhy(selId), function () { doFlip(selId); }, 'flipBtn'));
    bar.appendChild(button('모두 취소<kbd>X</kbd>', run || (np ? '' : '베팅한 주사위가 없어'), doClear));
    sinkBtns('').forEach(function (b) { bar.appendChild(b); });   // v0.54 다시 굴리기 (v0.77 강화 gone)
    slotPips($('shopPips'));   // v0.27.5 the dots by the tray's name
    renderLvBlock();
    renderSinks();
  }
  // ---- v0.75 the bag button: a pouch + how many dice the bag holds. It opens the bag window (view mode).
  // v0.78.0 the pouch is the style E picture (skin.css .pouch, art/e/dice/pouch) on the paper button (the SVG went)
  const POUCH = '<i class="pouch" aria-hidden="true"></i>';
  function bagButton() {
    const n = S.own.length, on = !!bagUI && bagUI.mode === 'view';
    const b = button(POUCH + '<b class="bagN">' + n + '</b>', '', function () { setBag(!(bagUI && bagUI.mode === 'view')); }, 'bagBtn' + (on ? ' open' : ''));
    b.id = 'bagBtn';
    b.setAttribute('aria-label', '가방 · 주사위 ' + n + '개');
    b.setAttribute('aria-expanded', on ? 'true' : 'false');
    b.dataset.tip = '가방 · 주사위 ' + n + '개';
    return b;
  }
  // ---- v0.75.1 (admin: "각 주사위가 어떤 효과를 가지고 있는지 보여 주는 영역이 너무 작다") the die's sign, drawn in code:
  // jackpot = ♦ ×1.3, fixed = a lock. Its name is one word (the kind's name without 주사위).
  const LOCK = '<svg class="lock" viewBox="0 0 24 24" aria-hidden="true"><path class="sh" d="M7.5 10.5V8a4.5 4.5 0 0 1 9 0v2.5"/>' +
    '<rect x="5" y="10.5" width="14" height="10.5" rx="2"/><circle class="kh" cx="12" cy="15.2" r="1.6"/><path class="kh" d="M12 16v2.4"/></svg>';
  function kindWord(k) { return I3.kindOf(k).name.replace(/ 주사위$/, ''); }
  function fxHtml(k) {
    if (k === 'jack') return '<span class="fx fxJk" aria-hidden="true"><b>♦</b>×' + ((S && S.cfg.jackDie) || D.CFG.jackDie) + '</span>';
    if (k === 'fixed') return '<span class="fx fxLk" aria-hidden="true">' + LOCK + '</span>';
    return '';
  }
  // ---- the die zoom: a big panel over the tray for the die under the mouse (a long press on touch) or in hand: the die big
  // (the face it rolled), the kind's sign, its name and its effect line (v0.76.1: no six faces; what a face card changed in a
  // small gold line). Elements carry data-zoom: "p:<piece id>" (a tray
  // die), "k:<kind>" (the pick card's start dice). The tip machinery shows it in place of the text tip; the die in hand
  // (selId) keeps it up while it is held.
  let zoomEl = null;   // the element the zoom is shown for (a hovered one, or the card of the die in hand)
  function zoomOf(spec) {
    const m = /^([pk]):(.+)$/.exec(spec || '');
    if (!m) return null;
    if (m[1] === 'p') {
      const p = S && I3.pieceOf(S, +m[2]);
      return p ? { k: p.k, faces: I3.facesOf(S, p), fi: p.fi, f: p.f, st: I3.starOf(S, p), roll: true, pay: I3.piecePay(S, p) } : null;   // v0.87.83 pay: the tray card no longer shows it
    }
    const fxn = /^fixed:([1-6])$/.exec(m[2]);   // v0.76 a service card's fixed die: "k:fixed:3"
    const kd = I3.kindOf(fxn ? 'fixed' : m[2]), faces = fxn ? [1, 2, 3, 4, 5, 6].map(function () { return +fxn[1]; }) : kd.faces || [6, 6, 6, 6, 6, 6];
    return { k: kd.id, faces: faces, fi: -1, f: faces[5] };
  }
  // the name, the effect line and what a face card changed (the zoom and the bag window). No sign beside the name: the
  // effect line says it ("잭팟 칸 ×1.3" by "♦ ×1.3" read twice)
  // v0.77 st = the die's ★: a gold line "★ 당첨 ×2" under the effect
  function dieWords(k, faces, cls, st, pay) {
    const mod = dieMod(k, faces);
    return '<span class="' + cls + '"><span class="dwHd"><b class="zN">' + esc(I3.kindOf(k).name) + '</b></span>' +
      '<span class="dwFx">' + esc(dieFx(k, faces)) + '</span>' + (st ? '<span class="dwSt">' + starPic(st) + ' 당첨 ×' + (1 + st) + '</span>' : '') +
      (pay != null ? '<span class="dwPay">당첨 시 <b>' + coinAmt(pay) + '</b></span>' : '') +   // v0.87.83 the money a die pays (moved off the tray card)
      (mod ? '<span class="dwMod">' + esc(mod) + '</span>' : '') + '</span>';
  }
  // v0.77 the ★ marks on a die (tray .upM, zoom and bag window .dSt), top right
  function starOn(st) { return st ? '<span class="dSt st' + st + '" aria-hidden="true">' + starMarks(st) + '</span>' : ''; }
  function zoomHtml(z) {
    return '<span class="zBig">' + die3(z.f, z.k, 'zD', z.roll) + starOn(z.st) + '</span>' + dieWords(z.k, z.faces, 'zTx', z.st, z.pay);
  }
  function showZoom(el) {
    const z = el && zoomOf(el.dataset.zoom);
    if (!z) { closeZoom(); return false; }
    let box = $('dieZoom');
    if (!box) {
      box = document.createElement('div');
      box.id = 'dieZoom';
      box.setAttribute('aria-hidden', 'true');
      document.body.appendChild(box);
    }
    box.className = 'k-' + z.k;
    box.innerHTML = zoomHtml(z);
    box.style.setProperty('--zc', I3.kindOf(z.k).color);
    zoomEl = el;
    // over the tray row (the wheel above stays clear: the panel takes the money row's place while it shows); else over the thing
    const r = el.getBoundingClientRect(), row = el.closest('#pieceRow') || el.closest('#shop');
    const top = row ? row.getBoundingClientRect().top : r.top;
    const w = box.offsetWidth, h = box.offsetHeight, vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    let x = (r.left + r.right) / 2 - w / 2, y = top - h - 4;
    if (y < 6) y = Math.min(vh - h - 6, r.bottom + 8);
    box.style.left = Math.round(Math.max(6, Math.min(x, vw - w - 6))) + 'px';
    box.style.top = Math.round(Math.max(6, y)) + 'px';
    return true;
  }
  function closeZoom() { zoomEl = null; const box = $('dieZoom'); if (box) box.remove(); }
  // the die in hand keeps its zoom up (unless a tip or another zoom is showing)
  function syncZoom() {
    if (tipEl && tipEl.dataset.zoom && document.contains(tipEl)) return;
    const card = selId && S && !busy && !picking && I3.canEdit(S) ? document.querySelector('#shop .dieCard[data-zoom="p:' + selId + '"]') : null;
    if (card) showZoom(card); else closeZoom();
  }
  // ---- v0.75.1 the bag window, big (admin: "인벤토리도 너무 작아서 뭘 가지고 있는지 전혀 안 보여"): in the middle of the screen over
  // a dim veil, every place of the bag (cfg.bagMax, more if it ever holds more) as a big cell: the kind's colour band, the die,
  // its sign, its name and its effect line (v0.76.1: no six faces; admin "이름과 효과가 짧은 텍스트로"), the count "6/7".
  // One part with two modes:
  //   view (the bag button): the dice drawn this round bright (showing the face they rolled), the rest dim, the empty places dashed.
  //   pick (Odel's service, the shop): openBag({ take: {k, faces} | face: n, add, swap, pickFace, keep, onPick, onCancel }).
  //        The head shows what comes in (a die, or a face card's number). An empty place takes ＋ when add is on, a die ⇄
  //        when swap is on; with pickFace a die opens and one of its faces is pressed (v0.76.1: its six faces as number
  //        buttons, only then). keep(d) = false greys a die out.
  //        v0.77 star (service ★ 하나) · shop: 'up' | 'face' | 'rmDie' (the shop's goods; the price stands in each die's place).
  //        pickNum (shop 면 바꾸기): after the face, the six numbers 1~6 to put on it (onPick gets n too).
  //        onPick({ uid, add, i, n }) once picked (the window closes first); ✕ · Esc · the veil: onCancel.
  let bagUI = null;
  function setBag(on) { if (on) openBag({ mode: 'view' }); else closeBag(); }
  function openBag(o) {
    if (!S || tb) return;   // v0.87.61 off on the tutorial board
    bagUI = Object.assign({ mode: 'pick', arm: 0, armFi: -1 }, o || {});
    closeZoom();
    hideTip();
    renderBagWin();
  }
  function closeBag(cancel) {
    const ui = bagUI;
    bagUI = null;
    ['bagWin', 'bagVeil'].forEach(function (id) { const e = $(id); if (e) e.remove(); });
    const b = $('bagBtn');
    if (b) { b.classList.remove('open'); b.setAttribute('aria-expanded', 'false'); }
    if (cancel && ui && ui.onCancel) ui.onCancel();
  }
  function bagPick(res) {
    const ui = bagUI;
    closeBag();
    if (ui && ui.onPick) ui.onPick(res);
  }
  // the die of one bag place. v0.87.37 (T-1211-16, admin 12-11 "가방 안에서 표시되는 주사위들의 눈은 기본 눈으로", the same
  // kind showing different faces read as different dice) always the kind's not-rolled picture, also when it is out in the
  // tray (was its rolled face): one kind, one look. A fixed die has no such picture: its own number (fixedN); a face card's changes show in the zoom
  function bwDice(faces, k) { return die3(k === 'fixed' ? fixedN(faces) : faces[5], k, 'bwD', false); }
  // v0.76.1 a face card, once a die is picked: its six faces as number buttons (same = the card's number: a face already
  // showing it stays a dim plain number)
  function bwNums(faces, same) {
    let h = '';
    for (let i = 0; i < 6; i++) {
      h += faces[i] === same ? '<span class="bwNb same">' + faces[i] + '</span>'
        : '<button type="button" class="bwNb" data-i="' + i + '" aria-label="' + (i + 1) + '번째 면 · ' + faces[i] + '눈">' + faces[i] + '</button>';
    }
    return '<span class="bwNs">' + h + '</span>';
  }
  // v0.77 the shop's 면 바꾸기, once the face is picked: the numbers 1~6 to put on it (its own number dim)
  function bwNewNums(was) {
    let h = '';
    for (let n = 1; n <= 6; n++) {
      h += n === was ? '<span class="bwNb same">' + n + '</span>'
        : '<button type="button" class="bwNb nn" data-n="' + n + '" aria-label="' + n + '눈으로">' + n + '</button>';
    }
    return '<span class="bwNs nn">' + h + '</span>';
  }
  // v0.77 what a pick in the window does to a die: its sign in the corner (none for ★: a corner ★ would read as a ★ it has;
  // the head's "★ ➜" says it). v0.83.0 the signs are pictures by their class (skin.css: face card_face, swap mark_swap, add
  // mark_plus); '−' stays a letter
  function bwActOf(ui) {
    if (ui.star || ui.shop === 'up') return '';
    if (ui.shop === 'rmDie') return '<span class="bwAct rm">−</span>';
    if (ui.pickFace) return '<span class="bwAct face">◎</span>';
    return ui.swap ? '<span class="bwAct swap">⇄</span>' : '';
  }
  function bwCell(d, ui, idx) {
    const view = ui.mode === 'view';
    if (!d) {
      const add = !view && ui.add;
      return (add ? '<button type="button" class="bwS empty add" data-add="1" aria-label="빈 자리에 넣기">' : '<span class="bwS empty">') +
        (add ? '<span class="bwAct add">＋</span></button>' : '</span>');
    }
    const out = S.drawn.indexOf(d.uid) >= 0;
    const off = !view && ui.keep && !ui.keep(d);
    const armed = !view && ui.pickFace && ui.arm === d.uid;
    const act = view || off || armed ? '' : bwActOf(ui);
    const cls = 'bwS k-' + d.k + (view ? (out ? ' out' : ' dim') : '') + (off ? ' off' : '') + (armed ? ' armed' : '');
    // v0.77 the shop: what this die's buy costs (주사위 강화 by its ★)
    const pr = !view && ui.shop && !(ui.shop === 'up' && !I3.starOk(S, d)) ? '<span class="bwPr">' + coinAmt(I3.shopPrice(S, ui.shop, d.uid)) + '</span>' : '';
    const nums = !armed ? '' : ui.pickNum && ui.armFi >= 0 ? bwNewNums(d.faces[ui.armFi]) : bwNums(d.faces, ui.face);
    const inner = '<span class="bwBand"></span><span class="bwDie">' + bwDice(d.faces, d.k) + starOn(d.st) + '</span>' +
      dieWords(d.k, d.faces, 'bwTx', d.st) + nums + pr + act;
    const style = ' style="--zc:' + I3.kindOf(d.k).color + '"';
    if (view || off || armed) return '<span class="' + cls + '"' + style + ' data-uid="' + d.uid + '">' + inner + '</span>';
    return '<button type="button" class="' + cls + '"' + style + ' data-uid="' + d.uid + '" aria-label="' + esc(I3.kindOf(d.k).name) + ' ' + (idx + 1) + '">' + inner + '</button>';
  }
  // what comes in (pick mode): a die with its name and effect, or a face card's number
  function bwIn(ui) {
    if (ui.take) {
      const kd = I3.kindOf(ui.take.k), faces = ui.take.faces || kd.faces;
      return '<span class="bwIn"><span class="bwS k-' + kd.id + ' new" style="--zc:' + kd.color + '"><span class="bwBand"></span><span class="bwDie">' +
        bwDice(faces, kd.id) + '</span>' + dieWords(kd.id, faces, 'bwTx') + '</span><span class="bwArr" aria-hidden="true">➜</span></span>';
    }
    if (ui.face) return '<span class="bwIn"><span class="bwNew">' + dieHtml(ui.face, 'bwD') + '</span><span class="bwArr" aria-hidden="true">➜</span></span>';
    // v0.77 ★ 하나 · the shop's goods: their sign (면 바꾸기 with a face picked: that face ➜ ?)
    const arr = '<span class="bwArr" aria-hidden="true">➜</span>';
    if (ui.star || ui.shop === 'up') return '<span class="bwIn"><span class="bwNew bwStar">★</span>' + arr + '</span>';
    if (ui.shop === 'face') {
      const d = ui.arm ? I3.ownOf(S, ui.arm) : null;
      if (d && ui.armFi >= 0) return '<span class="bwIn"><span class="bwNew">' + dieHtml(d.faces[ui.armFi], 'bwD') + '</span>' + arr + '<span class="bwNew bwQ">?</span></span>';
      return '<span class="bwIn"><span class="bwNew shIc shI-face">' + esc(I3.shopOf('face').icon) + '</span>' + arr + '</span>';
    }
    if (ui.shop === 'rmDie') return '<span class="bwIn"><span class="bwNew shIc shI-rmDie">' + esc(I3.shopOf('rmDie').icon) + '</span></span>';
    return '';
  }
  function renderBagWin() {
    if (!bagUI || !S) { closeBag(); return; }
    const ui = bagUI;
    let veil = $('bagVeil'), win = $('bagWin');
    if (!veil) {
      veil = document.createElement('div');
      veil.id = 'bagVeil';
      veil.addEventListener('click', function () { closeBag(true); });
      document.body.appendChild(veil);
    }
    if (!win) {
      win = document.createElement('div');
      win.id = 'bagWin';
      win.setAttribute('role', 'dialog');
      win.setAttribute('aria-label', '가방');
      win.addEventListener('click', bagClick);
      document.body.appendChild(win);
    }
    win.className = 'bagWin ' + ui.mode + (ui.pickFace && ui.arm ? ' arming' : '');
    const max = Math.max(S.cfg.bagMax || 7, S.own.length);
    let cells = '';
    for (let i = 0; i < max; i++) cells += bwCell(S.own[i], ui, i);
    win.innerHTML = '<div class="bwTop">' + bwIn(ui) + '<span class="bwCnt">' + POUCH + '<b>' + S.own.length + '</b><i>/' + (S.cfg.bagMax || 7) + '</i></span>' +
      '<button type="button" class="bwX" aria-label="닫기">✕</button></div><div class="bwRow">' + cells + '</div>';
    const b = $('bagBtn');
    if (b) { b.classList.toggle('open', ui.mode === 'view'); b.setAttribute('aria-expanded', ui.mode === 'view' ? 'true' : 'false'); }
  }
  function bagClick(e) {
    const ui = bagUI, t = e.target;
    if (!ui || !t.closest) return;
    if (t.closest('.bwX')) { closeBag(true); return; }
    if (ui.mode === 'view') return;
    const fb = t.closest('button.bwNb');
    if (fb && fb.dataset.n) { bagPick({ uid: ui.arm, i: ui.armFi, n: +fb.dataset.n }); return; }   // v0.77 the new number
    if (fb && ui.pickNum) { ui.armFi = +fb.dataset.i; renderBagWin(); return; }   // v0.77 the face; the number next
    if (fb) { bagPick({ uid: ui.arm, i: +fb.dataset.i }); return; }
    const c = t.closest('button.bwS');
    if (!c) { if (ui.arm && !t.closest('.bwS.armed')) { ui.arm = 0; ui.armFi = -1; renderBagWin(); } return; }
    if (c.dataset.add) { bagPick({ add: true }); return; }
    const uid = +c.dataset.uid;
    if (ui.pickFace) { ui.arm = uid; ui.armFi = -1; renderBagWin(); return; }
    bagPick({ uid: uid });
  }
  document.addEventListener('keydown', function (e) {
    if (!bagUI || e.key !== 'Escape') return;
    if (bagUI.armFi >= 0) { bagUI.armFi = -1; renderBagWin(); }
    else if (bagUI.arm) { bagUI.arm = 0; renderBagWin(); } else closeBag(true);
    e.stopPropagation(); e.preventDefault();
  }, true);
  // v0.27 desktop: the block under the HUD strips holds the dice count, the spins left and the place buttons
  function renderLvBlock() {
    const box = $('lvBlock');
    if (!box) return;
    box.innerHTML = '';
    const np = I3.placed(S).length, left = Math.max(0, S.spins - S.spin);
    const head = document.createElement('div');
    head.className = 'lvHead';
    // v0.27.2 the label and the number say it all: no tips here; a greyed button tells why on its own
    head.innerHTML = '<b>베팅한 주사위</b><span class="lvCap' + (np >= S.slots ? ' full' : '') + '">' + np + ' / ' + S.slots + '</span>';
    box.appendChild(head);
    const sp = document.createElement('div');
    sp.className = 'lvHead';
    sp.innerHTML = '<span class="muted">남은 스핀</span><span class="lvCap' + (left === 0 ? ' full' : '') + '">' + left + ' / ' + S.spins + '</span>';
    box.appendChild(sp);
    // v0.27.5 the desktop tray: the dots over the buttons (a54.css; the two heads above are the old columns' only)
    const pp = document.createElement('div');
    pp.className = 'slotPips lvPips';
    slotPips(pp);
    box.appendChild(pp);
    const run = editWhy('베팅하고 취소할');
    const selP = selId ? I3.pieceOf(S, selId) : null;
    box.appendChild(button('취소<small>E</small>', run || (selP && selP.sq >= 0 ? '' : '베팅한 주사위를 눌러 고른 뒤 취소해'), function () { doRemove(selId); }, 'lvBtn'));
    if (I3.abil(S) === 'wanderer') box.appendChild(button(flipLabel() + '<small>F</small>', flipWhy(selId), function () { doFlip(selId); }, 'lvBtn flipBtn'));
    box.appendChild(button('모두 취소<small>X</small>', run || (np ? '' : '베팅한 주사위가 없어'), doClear, 'lvBtn'));
  }

  // v0.18 desktop: the picked die gets a small chip instead of the card beside the board
  function renderSel() {
    const box = $('selbox'), panel = $('selPanel');
    panel.classList.remove('chip');
    const p = selId ? I3.pieceOf(S, selId) : null;
    $('selHead').textContent = p && p.sq >= 0 ? '베팅한 주사위' : '꺼낸 주사위';
    if (!p) {
      const say = S.phase === 'place' ? (noKeys() ? '' : '숫자 키 1~' + Math.min(9, S.bag.length) + ' · ') + '주사위를 고르고 칸을 눌러 베팅해'
        : S.phase === 'play' ? '이번 라운드 주사위는 그대로 · 돌려'
        : '라운드가 끝났어';
      box.innerHTML = '<div class="empty-note">' + say + '</div>';
      return;
    }
    const pay = I3.piecePay(S, p);
    const where = p.sq >= 0 ? rangeTxt(p) : p.f + '칸 베팅';
    // v0.27.3 E-24 a phone has no keys: only the tap words stay (the 빼기 button is right below, a second tap on the die cancels)
    const keys = !noKeys();
    const how = I3.canEdit(S) ? (p.sq >= 0 ? '칸을 누르면 옮기기' + (keys ? ' · <kbd>E</kbd> 취소' : '') : '칸을 누르면 베팅') + (keys ? ' · <kbd>Esc</kbd> 취소' : '') : '';
    if (isDesk()) {
      panel.classList.add('chip');
      box.innerHTML = '<div class="chipRow">' + dieHtml(p.f, 'g') + '<b>' + dieName(p.f) + '</b>' +
        '<span class="muted">' + where + ' · 당첨 <b class="gold">' + coinAmt(pay) + '</b>' + (how ? ' · ' + how : '') + '</span></div>';
      if (p.sq >= 0 || canFlipNow(p)) box.appendChild(selActs(p));
      return;
    }
    box.innerHTML = '<div class="selhead">' + dieHtml(p.f, 'big g') + '<div><b>' + dieName(p.f) + '</b><br>' +
      '<span class="muted">' + where + '</span></div></div>' +
      '<div class="selStats"><span>베팅 칸<b>' + p.f + '</b></span><span>당첨<b class="gold">' + coinAmt(pay) + '</b></span></div>' +
      (how ? '<div class="muted small">' + how + '</div>' : '');
    if (p.sq >= 0 || canFlipNow(p)) box.appendChild(selActs(p));
  }
  // the picked die's buttons: 빼기 (off the wheel, before the round's first spin); v0.30 리라: 뒤집기
  function canFlipNow(p) { return !!p && I3.canFlip(S, p.id).ok && !busy; }
  function selActs(p) {
    const acts = document.createElement('div');
    acts.className = 'acts';
    if (canFlipNow(p)) acts.appendChild(button((p.flip ? '↻ 되돌리기' : '↻ 뒤집기') + '<kbd>F</kbd>', '', function () { doFlip(p.id); }, 'flipBtn'));
    if (p.sq >= 0) acts.appendChild(button('취소<kbd>E</kbd>', editWhy('취소할'), function () { doRemove(p.id); }, 'sell'));
    return acts;
  }

  // v0.27 card colours by tier (the pill, the medallion and the glow of its card): 1 green, 2 blue, 3 violet.
  // v0.83.0 style E batch 4 (docs/art-e-handoff.md 8, R4): one warm colour for every tier; the tier is in the card's frame
  const CARD_KC = { 1: '#d2ae86', 2: '#d2ae86', 3: '#d2ae86' };
  function ruleTip(id) {
    const r = D.RULE[id], n = S.held[id] || 0;   // v0.77 no face card any more (귀한 눈 went)
    return r.name + (n > 1 ? ' (' + n + '장)' : '') + '\n' + r.text;   // v0.27.2 the gold cells shine on the wheel itself
  }
  // v0.27.1 the chance of one wheel cell (the cell is drawn evenly, core.js spin): 100 / n, one decimal
  function pctTx(n) { return (100 / Math.max(1, n)).toFixed(1).replace(/\.0$/, '') + '%'; }
  // the card box's wheel. v0.35 (admin "칸이 일렬로 나와서 무슨 칸인지 알기 어렵다, 룰렛 모양으로, 휠 칸이 추가되는 것처럼"):
  // a small roulette like the board (light / dark slices, cell 1 at the top, the cell count in the hub) instead of a row of
  // squares. wheelPeek(add) grows the cells a card would add as red slices after the last cell (where the real wheel puts
  // them, just left of cell 1) while the others narrow to make room, and writes the before -> after; wheelPeek(null) goes back
  function wheelBar() {
    const n = nSq(), capN = S.cfg.capN;
    return '<div class="wBar"><svg class="wWheel" viewBox="-50 -50 100 100" aria-hidden="true"><g class="wSl"></g>' +
      '<circle class="wRim" r="48.6"></circle><circle class="wHub" r="21"></circle>' +
      '<text class="wHubN" y="3">' + n + '</text><text class="wHubK" y="13">칸</text></svg>' +
      '<div class="wTx"><b class="wN">' + n + '칸</b><span class="wP">한 칸 <b>' + pctTx(n) + '</b></span>' +
      (capN > 0 ? '<span class="wCap">상한 ' + capN + '칸</span>' : '') + '</div></div>';
  }
  function arcPt(r, deg) { const t = deg * Math.PI / 180; return (r * Math.sin(t)).toFixed(2) + ' ' + (-r * Math.cos(t)).toFixed(2); }
  // a ring slice from a0 to a1 (degrees clockwise from 12 o'clock) between radii r1 and r2, as an SVG path
  function ringSlice(a0, a1, r1, r2) {
    const big = a1 - a0 > 180 ? 1 : 0;
    return 'M' + arcPt(r2, a0) + 'A' + r2 + ' ' + r2 + ' 0 ' + big + ' 1 ' + arcPt(r2, a1) +
      'L' + arcPt(r1, a1) + 'A' + r1 + ' ' + r1 + ' 0 ' + big + ' 0 ' + arcPt(r1, a0) + 'Z';
  }
  // ws: how far each new slice has grown (0..1); the n cells keep a full share each, cell 1 centred at the top
  function miniDraw(svg, n, ws) {
    let tot = n;
    ws.forEach(function (w) { tot += w; });
    let a = -180 / tot, h = '';
    for (let i = 0; i < n + ws.length; i++) {
      const w = i < n ? 1 : ws[i - n];
      if (w < 0.002) continue;
      const da = 360 * w / tot, sp = i < n ? I3.cellKind(S, i) : '';   // v0.76 a special cell in its colour
      h += '<path class="' + (i < n ? (sp ? 'sp' : darkSq(i) ? 'd' : 'l') : 'nw') + '"' + (sp ? ' style="fill:' + CELL_C[sp] + '"' : '') +
        ' d="' + ringSlice(a, a + da, 23, i < n ? 48 : 49.4) + '"></path>';
      a += da;
    }
    svg.querySelector('.wSl').innerHTML = h;
  }
  const mini = { ws: [], raf: 0 };
  // the new slices grow in one after another (and shrink back together) over about 0.36 s
  function miniPeek(add) {
    const svg = document.querySelector('#ovBox .wWheel');
    if (!svg) return;
    const n = nSq(), k = add || 0;
    while (mini.ws.length < k) mini.ws.push(0);
    const from = mini.ws.slice(), to = from.map(function (w, j) { return j < k ? 1 : 0; });
    const t0 = performance.now(), D = REDUCE ? 1 : 360;
    cancelAnimationFrame(mini.raf);
    (function step(now) {
      let more = false;
      mini.ws = from.map(function (f, j) {
        const p = Math.max(0, Math.min(1, (now - t0 - (to[j] > f ? j * 80 : 0)) / D));
        if (p < 1) more = true;
        return f + (to[j] - f) * (1 - Math.pow(1 - p, 3));
      });
      miniDraw(svg, n, mini.ws);
      if (more) mini.raf = requestAnimationFrame(step);
    })(t0);
    svg.querySelector('.wHubN').textContent = n + k;
    svg.classList.toggle('peek', k > 0);
  }
  function wheelPeek(add) {
    const bar = document.querySelector('#ovBox .wBar');
    if (!bar) return;
    const n = nSq(), on = add !== null && add !== undefined;
    miniPeek(on ? add : 0);
    bar.classList.toggle('peek', on && add > 0);
    bar.classList.toggle('same', on && !add);
    bar.querySelector('.wN').innerHTML = !on ? n + '칸' : add ? n + '칸 → <em>' + (n + add) + '칸</em>' : n + '칸 <em>그대로</em>';
    bar.querySelector('.wP b').innerHTML = on && add ? pctTx(n) + ' → <em>' + pctTx(n + add) + '</em>' : pctTx(n);
  }
  // v0.76 a special cell drawn in code (till its tile comes): the colour, a sign; 금 칸 its gold leaf (art/d3/wheel/tile_gold)
  const CELL_G = { gold: '✦', coin: '◎', re: '↻', sj: '♦' };
  function cellIc(id) { return '<span class="cellIc sp-' + id + '" style="--cc:' + CELL_C[id] + '" aria-hidden="true"><b>' + CELL_G[id] + '</b></span>'; }
  // what a special cell does, in a short line with this round's money
  function cellTx(id) {
    if (id === 'gold') return '베팅한 주사위 칩 ' + multTxt(S.cfg.goldMul);
    if (id === 'coin') return '나오면 ' + COIN + Math.round(S.cfg.coinCell * I3.debtOf(S, S.round + 1)) + ' · 베팅 안 해도';
    if (id === 're') return '나오면 스핀 돌려받기';
    return '베팅하고 나오면 ' + COIN + Math.round(S.cfg.sjMul * I3.debtOf(S, S.round + 1));
  }
  // one service card, key = its number key: the picture (a die in its colour with its sign, a face card's number, a special
  // cell, the card icon), the name, one short line and, for the bag cards, what the bag window will ask
  function cardTile(c, key) {
    let ic, name, text, band = '';
    if (c.kind === 'die') {
      const kd = I3.kindOf(c.k), faces = c.k === 'fixed' ? [1, 2, 3, 4, 5, 6].map(function () { return c.n; }) : kd.faces;
      ic = die3(faces[5], c.k, 'g', false) + fxHtml(c.k);
      name = kd.name;
      text = dieFx(c.k, faces);   // v0.76.1 the same name + effect line as the zoom and the bag window (no face strip)
      // v0.83.0 the bag window's own marks as pictures (skin.css .mkI): ＋ an empty place, ⇄ a swap, the turning die a face
      band = '<span class="svHow" aria-hidden="true">' + (S.own.length < S.cfg.bagMax ? '<i class="mkI add"></i>' : '') + '<i class="mkI swap"></i></span>';
    } else if (c.kind === 'face') {
      // v0.83.0 on card_face (skin.css), the number on its blank face; that picture is the bag window's mark too, so no band
      ic = '<span class="fcIc">' + dieHtml(c.n, 'g') + '</span>';
      name = '면 바꾸기';
      text = '주사위 면 하나를 ' + c.n + '눈으로';
    } else if (c.kind === 'cell') {
      ic = cellIc(c.id);
      name = D.CELL[c.id].name;
      text = cellTx(c.id);
    } else if (c.kind === 'star') {   // v0.77 ★ 하나 (.svStar; v0.83.0 the star1 picture), the bag window picks the die
      ic = '<span class="svStar" aria-hidden="true">★</span>';
      name = STAR_CARD.name;
      text = STAR_CARD.text;   // (v0.87.26 no turning-die mark: it read as 다시 뽑기, docs/art-ui-review-1211.md 6)
    } else {
      const r = D.RULE[c.id];
      ic = ruleIc(r);
      name = r.name;
      text = r.text;
    }
    // v0.83.0 a ★ in the name or the line (★ 하나) is the star picture
    const starIn = function (h) { return h.replace(/★★|★/g, function (m) { return starPic(m.length); }); };
    const b = button('<kbd>' + key + '</kbd><i class="aIc">' + ic + '</i><b>' + starIn(esc(name)) + '</b>' +
      '<span class="tx">' + coinPics(starIn(dotHtml(text))) + '</span>' + band + '<span class="aPick">고르기</span>',
      busy ? SPINNING : '', function () { pickCardUI(key - 1); }, 'augc sv t' + c.tier + ' sk-' + c.kind);
    b.style.setProperty('--kc', CARD_KC[c.tier] || '#ffd23a');
    b.style.setProperty('--i', key - 1);
    // the tip: what you hold of it (a die card: its zoom, the big die, its name and effect)
    if (c.kind === 'die') b.dataset.zoom = 'k:' + (c.k === 'fixed' ? 'fixed:' + c.n : c.k);
    const tip = c.kind === 'cell' ? '판에 ' + I3.cellCount(S, c.id) + '/' + D.CELL[c.id].max
      : c.kind === 'board' ? '보유 ' + (S.held[c.id] || 0) + '/' + D.RULE[c.id].max
      : c.kind === 'star' ? '★ ×2 · ★★ ×3' : '';
    if (tip) b.dataset.tip = tip; else if (c.kind !== 'die') delete b.dataset.tip;
    if (c.kind === 'die') b.dataset.tip = name;
    return b;
  }
  // v0.13 the held cards as icon tiles (the name and rule are in the tooltip). v0.28: no ability tile (abilities are off).
  // v0.27 offers live in the round-end box only
  function renderAugs() {
    const box = $('augs');
    box.innerHTML = '';
    const grid = document.createElement('div');
    grid.className = 'augGrid';
    const held = heldRules(), ch = I3.charOf(S), ab = myAbil();
    if (ab) {   // v0.30 the character's ability first, in its colour
      const d = document.createElement('span');
      d.className = 'augIc abil';
      d.tabIndex = 0;
      d.setAttribute('aria-label', ab.name);
      d.style.cssText = charVars(ch);
      d.dataset.tip = abilTip(ab);
      d.innerHTML = abilIc(ch, ab);
      grid.appendChild(d);
    }
    held.forEach(function (h) {
      const d = document.createElement('span');
      d.className = 'augIc';
      d.tabIndex = 0;
      d.setAttribute('aria-label', h.r.name);
      d.dataset.tip = ruleTip(h.r.id);
      d.innerHTML = '<i>' + ruleIc(h.r) + '</i>' + (h.n > 1 ? '<b class="augN">' + h.n + '</b>' : '');
      grid.appendChild(d);
    });
    if ((S.phase === 'place' || S.phase === 'play') && S.round < S.cfg.rounds) {
      const nx = document.createElement('span');
      nx.className = 'augIc next';
      nx.tabIndex = 0;
      nx.dataset.tip = '다음 서비스\n소원값을 치르면 셋 중 하나를 골라';   // v0.76 Odel's service
      nx.innerHTML = '<small>다음</small><b>R' + S.round + '</b>';
      grid.appendChild(nx);
    }
    box.appendChild(grid);
    const note = document.createElement('div');
    note.className = 'muted small';
    note.textContent = (held.length ? '' : '카드 아직 없음 · ') + '룰렛 ' + nSq() + '칸 · 꺼내기 ' + I3.drawN(S) + '개 · 베팅 ' + S.slots + '개';   // v0.75 drawn from the bag
    box.appendChild(note);
  }

  // v0.15 the rail (desktop): one button per info panel with its count; a press opens the info drawer over the board,
  // scrolls to that panel and lights it. The bag stays in the rail: CSS turns its cards into short rows under these buttons.
  function renderRail() {
    const box = $('sideRail');
    if (!box) return;
    box.innerHTML = '';
    const held = heldRules(), cnt = held.reduce(function (s, h) { return s + h.n; }, 0);
    // [panel id, icon, big value, label, tooltip, lit]
    const chips = [
      ['augPanel', boxIc('icon/cards', '🃏'), cnt, '카드', '카드 ' + cnt + '장\n' +
        (held.length ? held.map(function (h) { return h.r.name + (h.n > 1 ? ' (' + h.n + '장)' : ''); }).join(' · ') : '아직 없음') +
        '\n룰렛 ' + nSq() + '칸', false]
    ];
    chips.forEach(function (c) {
      const b = button('<i class="rcIc">' + c[1] + '</i><b>' + c[2] + '</b><small>' + c[3] + '</small>', '', function () { setDrawer(true, c[0]); }, 'rchip' + (c[5] ? ' lit' : ''));
      b.dataset.tip = c[4];
      b.setAttribute('aria-label', c[3] + ' ' + c[2] + ' · 정보 창 열기');
      box.appendChild(b);
    });
  }

  // v0.55.2 the ability's own icon (the art session's art/icon/ability_<id>.webp, 128 px, the ability's object, not the character);
  // the character's sign comes back if the picture does not load. v0.67.0: the D3-5 redraw (art/d3/icon, the same names)
  // v0.78.0 the five ability pictures are retired (docs/art-e-handoff.md 4): the character's sign stands in, as when they failed
  function abilIc(ch) {
    return '<i class="abIc">' + esc(ch.glyph) + '</i>';
  }
  // v0.67.0 a card's own icon (D3-5, art/d3/icon/card_<id>.webp, 256 px) in place of its emoji, inside the tile's <i>;
  // the emoji comes back if the picture does not load. Text-only places (toasts, the log, tips) keep the emoji.
  // v0.83.0 style E batch 4 (art/e/icon/card_<id>, docs/art-e-handoff.md 8)
  function ruleIc(r) {
    return '<img class="riImg" src="' + AU('art/e/icon/card_' + r.id + '.webp') + '" alt="" draggable="false" data-g="' + esc(r.icon) +
      '" onerror="this.parentNode.textContent = this.dataset.g">';
  }
  // v0.69.0 the settle and end boxes' icons (D3-7 art/d3/icon: purse, target, moneybag, flag, cards; the pawn ticket of D2
  // for the debt) inside their <i>; the emoji comes back if the picture does not load. ➡️ stays text
  // v0.78.0 the coin and the pawn ticket are style E (art/e/dice); v0.83.0 the others too (batch 4, art/e/icon)
  function boxIc(p, g) {
    const src = p.indexOf('coin/') === 0 ? 'art/e/dice/' + p.slice(5) : 'art/e/' + p;
    return '<img class="bxImg" src="' + AU(src + '.webp') + '" alt="" draggable="false" data-g="' + g +
      '" onerror="this.parentNode.textContent = this.dataset.g">';
  }
  function stripTile(cls, html, tip, fn, label) {
    const b = document.createElement('button');
    b.type = 'button';
    b.className = 'sTile ' + cls;
    b.innerHTML = html;
    b.dataset.tip = tip;
    b.dataset.tipSide = 'r';
    b.setAttribute('aria-label', label || tip.split('\n')[0]);
    if (fn) b.addEventListener('click', fn);
    return b;
  }
  // v0.27 the left strip holds the held cards (the right strip that held the relics is gone). v0.28: no ability tile.
  function renderStrips() {
    const aug = $('augStrip'), rel = $('relStrip');
    if (rel) { rel.innerHTML = ''; rel.hidden = true; }
    if (!aug) return;
    aug.innerHTML = '';
    // v0.27.2 no "카드 N" label and no "다음 R" tile: the held cards as icons only (their tips name them)
    const held = heldRules(), ch = I3.charOf(S), ab = myAbil();
    if (ab) {   // v0.30 the ability tile first
      const b = stripTile('aug abil', abilIc(ch, ab), abilTip(ab), function () { setDrawer(true, 'augPanel'); }, '능력 ' + ab.name);
      b.style.cssText = charVars(ch);
      aug.appendChild(b);
    }
    held.forEach(function (h) {
      aug.appendChild(stripTile('aug', '<i>' + ruleIc(h.r) + '</i>' + (h.n > 1 ? '<b class="augN">' + h.n + '</b>' : ''), ruleTip(h.r.id),
        function () { setDrawer(true, 'augPanel'); }, h.r.name));
    });
    fitStrips();
  }
  function fitStrips() {
    ['augStrip', 'relStrip'].forEach(function (id) {
      const s = $(id);
      if (!s) return;
      let ts = id === 'augStrip' ? 50 : 44;
      if (isDesk() && A54) {
        // v0.26.0 A5-4: the augments are 20-unit tiles (v0.26.1: top left, over the opponent's speech); they shrink while they spill
        // out of their box (#hudStrips)
        if (id !== 'augStrip') return;
        const u = Math.min(window.innerHeight / 400, document.documentElement.clientWidth / 640), box = $('hudStrips');
        ts = Math.round(20 * u * (touchLand() ? 1.3 : 1));   // v0.36 26 units on a touch screen, for a finger
        s.style.setProperty('--ts', ts + 'px');
        while (box && ts > 12 && box.scrollHeight > box.clientHeight + 1) { ts -= 1; s.style.setProperty('--ts', ts + 'px'); }
        return;
      }
      s.style.setProperty('--ts', ts + 'px');
      if (!isDesk() || !s.clientHeight) return;
      while (ts > 22 && s.scrollHeight > s.clientHeight + 1) { ts -= 2; s.style.setProperty('--ts', ts + 'px'); }
    });
  }

  // v0.16 the help popup (the ? at the wheel's top-right): how to read the board, the rules and the keys.
  // v0.28 the dice rules; the numbers follow the current settings and cards
  function helpHtml() {
    const row = function (sw, txt) { return '<div class="hpRow"><span class="sws">' + sw + '</span><span>' + txt + '</span></div>'; };
    const li = function (t) { return '<li>' + t + '</li>'; };
    const key = function (k, t) { return '<kbd>' + k + '</kbd><span>' + t + '</span>'; };
    const c = S.cfg;
    // v0.27.2 short lines, the dice as a table of pay, the keys only here (no key letters on buttons)
    // v0.31.1 the dice tag first (what a die wins), then the warmth of a cell (cells hold no sums any more)
    // v0.43 (admin "전부 고쳐줘") 휠 like everywhere else; the overlap and the jackpot follow the settings, the jackpot is won when
    // its cell is covered and comes up (not on covering), the dice cover as many cells as their pips with their own in the middle
    let h = '<button type="button" class="hpX" aria-label="도움말 닫기" title="닫기">×</button><section><h3>룰렛 보는 법</h3>' +
      row(winTag(90), '베팅한 칸이 나오면 당첨') +
      row('<span class="sw" style="background:rgba(255,196,0,.20)"></span><span class="sw" style="background:rgba(255,196,0,.40)"></span>' +
        '<span class="sw" style="background:rgba(255,140,30,.52)"></span><span class="sw" style="background:rgba(255,74,40,.62)"></span>',
        '진할수록 많이 주는 칸') +
      row('<span class="sw" style="border:2px dashed var(--cyan)"></span>', '베팅할 칸') +
      row('<b class="small">' + multTxt(1 + c.stack) + '</b>', '겹친 칸 배율') +
      (c.jack ? row('<b>' + JACK_G + '</b>', '잭팟 칸 · 베팅하고 나오면 잭팟') : '') +
      // v0.76 the special cells on the wheel now, each with its sign
      D.CELLS.filter(function (x) { return I3.cellCount(S, x.id); }).map(function (x) { return row(cellIc(x.id), x.name + ' · ' + cellTx(x.id)); }).join('') +
      '</section>';
    const debts = []; for (let i = 1; i <= c.rounds; i++) debts.push(I3.debtOf(S, i));
    const rules = [
      '라운드마다 가방에서 주사위 ' + I3.drawN(S) + '개 · ' + S.slots + '개까지 베팅',   // v0.75 the bag
      '주사위는 눈 수만큼 칸에 베팅해 · 제 칸이 가운데',
      '넓게 걸수록 칩은 적어 · 주사위마다 면이 달라',   // v0.75 every face as often (no hidden weights); the face strip shows a die's six
      '겹친 칸은 더 줘 · 2개 ' + multTxt(1 + c.stack) + ' · 3개 ' + multTxt(1 + 2 * c.stack),
      '스핀 ' + S.spins + '번 뒤 소원값을 치러 · 모자라면 게임 오버',
      '소원값 ' + debts[0] + ' → ' + debts[debts.length - 1] + ' (' + c.rounds + '라운드)'
    ];
    if (c.jack) rules.push('잭팟 칸에 베팅하고 나오면 이번 잭팟 🪙' + I3.jackOf(S) +   // v0.31; v0.43 the number (퀴니 ×1.5, not "이번 빚만큼")
      (S.own.some(function (d) { return d.k === 'jack'; }) ? ' · 잭팟 주사위로 베팅하면 ×' + c.jackDie : ''));   // v0.75
    rules.push('치르면 오델의 서비스 하나 · 룰렛 칸 +' + (c.autoN || 0));   // v0.76
    if ((c.shopAt || []).length) rules.push(c.shopAt.join(' · ') + '라운드 뒤 상점 · 주사위 강화(★ ×2 · ★★ ×3) · 면 바꾸기 · 주사위 버리기 · 칸 없애기');   // v0.77
    // v0.54 돈 쓰는 곳 (one line, only the ones switched on; v0.77 눈 강화 went to the shop)
    const sinks = [c.rrDice > 0 ? '주사위 다시 굴리기' : '', c.rrCard > 0 ? '서비스 다시 뽑기' : ''].filter(Boolean);
    if (sinks.length) rules.push('남는 칩으로 ' + sinks.join(' · '));
    const ab = myAbil();
    if (ab) rules.push(I3.charOf(S).glyph + ' ' + ab.name + ': ' + ab.text);   // v0.30 the character's ability
    h += '<section><h3>규칙</h3><ul>' + rules.map(function (t) { return li(dotHtml(t)); }).join('') + '</ul></section>';
    h += '<section><h3>주사위</h3><div class="hpPcs">' + [1, 2, 3, 4, 5, 6].map(function (f) {
      return dieHtml(f, 'g') + '<b>' + f + '칸 베팅</b>' + winTag(I3.payOf(S, f)) + '<span class="muted">' + pctR(bagChance(f)) + '</span>';
    }).join('') + '</div></section>';
    if (!noKeys()) h += '<section><h3>단축키</h3><div class="hpKeys">' +   // v0.36 none on a touch screen (no keys)
      key('Space', '돌리기') + key('Enter', '다음') + key('1~9', '고르기') +
      key('E', '취소') + key('X', '모두 취소') + (I3.abil(S) === 'wanderer' ? key('F', '뒤집기') : '') +
      (c.rrDice > 0 || c.rrCard > 0 ? key('R', '다시 굴리기') : '') + key('G', '용돈') +   // v0.54; v0.76 G; v0.77 no U
      key('I', '정보') + key('H', '도움말') + key('M', '소리') + key('Esc', '닫기 · 설정') +
      '</div></section>';
    return coinPics(h);   // v0.87.26 the coin letters as the coin picture
  }
  // v0.28 the log: the newest spin first — round·spin, the number, what the dice paid, then the small notes
  function renderLog() {
    if (!S.log.length) { $('log').innerHTML = '<li class="muted">아직 돌린 적 없어</li>'; return; }
    const sep = ' <span class="muted">·</span> ';
    $('log').innerHTML = S.log.slice(-60).reverse().map(function (e) {
      const hs = hitSum(e);
      let notes = '';
      if (e.jack) notes += sep + '<b class="goldtx">잭팟 +' + e.pot + '</b>';
      if (e.n > 1 && hs > 0) notes += sep + '<span class="small">' + e.n + '개 겹침 ' + multTxt(e.mult) + '</span>';
      if (e.dn > 1 && hs > 0) notes += sep + '<span class="small">' + (e.dark ? '밤 ' : '낮 ') + multTxt(e.dn) + '</span>';   // v0.30
      if (e.roka > 1 && hs > 0) notes += sep + '<span class="small">마지막 ' + multTxt(e.roka) + '</span>';
      if (e.sj) notes += sep + '<b class="goldtx">작은 잭팟 +' + e.sj + '</b>';   // v0.76 the special cells
      if (e.coin) notes += sep + '<span class="small">동전 +' + e.coin + '</span>';
      if (e.re) notes += sep + '<span class="small">다시 한 번</span>';
      if (e.end) {
        const en = e.end;
        notes += sep + '<b class="' + (en.paid ? 'good' : 'bad') + '">' + (en.paid ? '소원값 ' + en.debt + ' 치름' + (en.last ? ' · 목표 달성' : '') : en.short + ' 모자람 · 게임 오버') + '</b>';
      }
      return '<li class="' + (hs > 0 || e.jack ? 'w' : 'l') + '"><span class="lgR muted">R' + e.r + '·' + e.k + '</span> <b class="lgN">' + e.num + '</b>' +
        (e.gold && hs > 0 ? '<span class="goldtx">금 칸</span>' : '') + ' ' +
        (hs > 0 ? '<b class="good">+' + hs + '</b> <span class="muted small">' + esc(hitsTxt(e, 3)) + '</span>' : '<span class="muted">꽝</span>') +
        notes + '</li>';
    }).join('');
  }

  function btnHtml(main, sub) { return main + '<span class="sub">' + sub + '</span>'; }
  let spinSeen = { s: null, r: 0, n: 0 }, spinPop = { i: -1, until: 0 };   // v0.40 the spin last drawn, the dot popping off
  // v0.40 the hub's spins left: the number, then the dots (popI = the dot popping off), or 마지막 (tag) or the hint line
  function spinLeftHtml(left, popI, last, tag, hint) {
    let bp = '';
    for (let i = 0; i < S.spins; i++) bp += '<i class="' + (i >= S.spin ? 'on' : '') + (i === popI ? ' pop' : '') + '"></i>';
    const tail = hint ? '<span class="slHint">' + hint + '</span>' : last ? '<em class="slTag">' + tag + '</em>' : '<span class="spinPips big">' + bp + '</span>';
    return '<span class="spinLeft' + (last ? ' last' : '') + (left === 0 ? ' zero' : '') + '" aria-label="남은 스핀 ' + left + '">' +
      '<b class="slNum' + (popI >= 0 ? ' bump' : '') + '">' + left + '</b>' + tail + '</span>';
  }
  // v0.40 a spin starts: its dot pops off and the number drops. Only this line changes: a full render now would show the money and
  // the round's end before the ball lands
  function popSpinPip() {
    const b = $('spinBtn'), sub = b && b.querySelector('.sub');
    if (!sub || !sub.querySelector('.spinLeft')) return;
    spinSeen = { s: S, r: S.round, n: S.spin };
    spinPop = { i: S.spin - 1, until: performance.now() + 520 };
    sub.innerHTML = spinLeftHtml(Math.max(0, S.spins - S.spin), S.spin - 1, false, '', '');
    b._h = null;
    b.classList.remove('roka', 'no');
  }
  // v0.27 the spin button: the round's spins as dots, the money against this round's debt. 멈추기 is gone (its button stays hidden).
  function renderSpinBtn() {
    const b = $('spinBtn');
    const can = S.phase === 'play' || S.phase === 'place';
    b.disabled = busy || !can;
    // v0.17 the spins left as dots inside the button: lit = still to spin
    const spins = S.spins, left = Math.max(0, spins - S.spin);
    let pips = '';
    for (let i = 0; i < spins; i++) pips += '<i' + (i >= S.spin ? ' class="on"' : '') + '></i>';
    pips = '<span class="spinPips">' + pips + '</span>';
    const empty = !I3.placed(S).length;
    const debt = debtNow();
    // v0.30 로카: the round's last spin says what it pays more
    const roka = I3.abil(S) === 'warden' && can && !busy && I3.lastSpin(S);
    const leftTxt = roka ? '마지막 ' + multTxt(S.cfg.rokaMul) : '남은 ' + left;
    let main = '돌리기', sub = pips + leftTxt + '<kbd>Space</kbd>', no = false;
    if (S.phase === 'over') sub = '게임 오버 · 새 게임<kbd>Enter</kbd>';
    else if (S.phase === 'cleared') sub = '목표 달성 · 새 게임<kbd>Enter</kbd>';
    else if (S.phase === 'pick') sub = '카드 고르기<kbd>1~3</kbd>';
    else if (S.phase === 'shop') sub = '상점<kbd>1~4</kbd>';   // v0.77
    else if (busy) sub = pips + '도는 중…';
    else if (S.phase === 'place' && empty) { sub = '주사위를 칸에 베팅해'; no = true; }   // v0.27.2 the one main instruction
    if (isDesk() && A54) {
      // v0.26.0 A5-4: the button is the wheel's hub; and the ring round it is the money against the debt.
      // v0.27.2 one short line under 돌리기 (the money and the debt are in the tray, not here again)
      // v0.40 the spins left as a big gold number over thick dots (also while the wheel turns); a dot pops off as a spin starts;
      // one spin left = a red number and 마지막 pulsing (로카: 마지막 ×N). With no die on the wheel the line says so under the number
      const now = performance.now();
      if (spinSeen.s === S && spinSeen.r === S.round && S.spin > spinSeen.n) spinPop = { i: S.spin - 1, until: now + 520 };
      spinSeen = { s: S, r: S.round, n: S.spin };
      const popI = now < spinPop.until ? spinPop.i : -1;
      if (busy || can) sub = spinLeftHtml(left, popI, left === 1 && !busy, roka ? '마지막 ' + multTxt(S.cfg.rokaMul) : '마지막', no ? sub : '');
      else sub = '<span>' + sub.replace(/<kbd>.*?<\/kbd>/, '') + '</span>';
      const sr = $('spinRow');
      if (sr) {
        sr.style.setProperty('--gp', debt > 0 ? Math.max(0, Math.min(1, S.money / debt)).toFixed(3) : '1');
        sr.classList.toggle('full', S.money >= debt);
      }
    }
    const html = btnHtml(main, sub);
    if (b._h !== html) { b.innerHTML = html; b._h = html; }   // v0.40 an unchanged button is left alone (its pop keeps playing)
    delete b.dataset.tip;   // v0.27.2 the button's own line says what to do: no tip
    b.classList.toggle('no', no);
    b.classList.toggle('roka', roka && !no);   // (v0.87.11 A-1210-20 the always-hidden 멈추기 button is gone)
    renderCheat();
  }

  // ---------- overlay: character pick, the card pick after a paid round, game over, goal cleared
  let ovKey = '';
  // v0.27.1 a paid round ends in two boxes: the settlement (the money, the round, the next round), then the card pick.
  // settled = the run (S) and round whose settlement was closed (its button, Enter or Space)
  let settled = { s: null, r: 0 };
  function isSettled() { return !!S && settled.s === S && settled.r === S.round; }
  function toPick() {
    if (busy || !S || S.phase !== 'pick' || isSettled()) return;
    settled = { s: S, r: S.round };
    render();
  }
  function renderOverlay() {
    if (ovEx) return;   // v0.87.13 the card box is going away (ovExit): it stays as it is till then
    const ov = $('overlay'), box = $('ovBox');
    // (v0.87.15 a box going: a tip of a thing in it, e.g. 용돈's after G, would stay over the table: it goes with it)
    const off = function () { if (!ov.hidden && tipEl && ov.contains(tipEl)) hideTip(); ov.hidden = true; document.body.classList.remove('ovTalk', 'ovSettle'); talkBeside(); };
    // the box waits for the wheel and the win show
    // v0.86.0 the title and the select screen stand over the table: no box (the old pick box is gone)
    if (busy || show || picking) { off(); return; }
    let kind;
    if (S.phase === 'pick') kind = isSettled() ? 'card' : 'settle';
    else if (S.phase === 'shop') { if (shopUI && shopUI.cell) { off(); return; } kind = 'shop'; }   // v0.77 (칸 없애기: the wheel shows)
    else if (S.phase === 'over') kind = 'over';
    else if (S.phase === 'cleared') kind = 'cleared';
    else { off(); return; }
    // v0.14 the box re-renders often: its parts play their entrance only when the box is new (class 'enter').
    // new cards (a reroll) are part of the key
    let key = kind + ':' + S.round + ':' + S.seed;
    // v0.76 a service card by its kind, die / cell / rule and number; a paid reroll changes the money
    if (kind === 'card' && S.offer) key += ':' + S.offer.map(function (c) { return c.kind + (c.id || c.k) + (c.n || '') + (c.f || ''); }).join(',') + ':' + S.coin + ':' + S.money;
    if (kind === 'shop') key += ':' + S.money + ':' + (S.shopBuys || []).length;   // v0.77 a buy redraws the prices and the money
    const fresh = ov.hidden || key !== ovKey;
    box.classList.toggle('enter', fresh);
    ovKey = key;
    ov.dataset.kind = kind;
    document.body.classList.toggle('ovSettle', kind === 'settle');   // v0.54 the contract bar stays lit over the dimming: its stamp lands now
    ({ settle: settleBox, card: cardBox, shop: shopOvBox, over: overBox, cleared: clearedBox })[kind](box);
    ov.hidden = false;
    placeOv();
    const said = talkKey === kind + ':' + S.round + ':' + S.seed;
    phaseTalk(kind);
    if (fresh && said && kind === 'card') cardsFx(kind, 120);   // new cards after a coin toss
  }
  // v0.13 on desktop a box other than the picker opens under the stage, which stays lit, so the voices stay readable.
  // v0.27.4 narrower screens do the same when the whole stage is in view and the box fits under it (measured with
  // ovTalk on, so without its quote); otherwise the box stands in the middle of the screen and keeps its quote.
  // Either way the box sits in the middle of the room it has (style.css margin-block: auto), not at its top.
  // A resize (a phone turned) places an open box again.
  function placeOv() {
    const ov = $('overlay'), box = $('ovBox');
    if (!ov || ov.hidden) return;
    const stR = $('stage').getBoundingClientRect(), stageB = Math.max(0, Math.round(stR.bottom));
    ov.style.setProperty('--stageB', stageB + 'px');
    document.body.classList.add('ovTalk');   // (v0.86.0 the picker is no box any more)
    if (!matchMedia('(min-width: 1180px)').matches &&
        (stR.top < -1 || box.scrollHeight > window.innerHeight - stageB - 30)) document.body.classList.remove('ovTalk');
    // v0.36 a touch screen turned sideways: the box is zoomed as large as the screen lets it (fitOvTouch) and would run under the
    // speech, so the speech stays under the dimmed page and the box keeps its own one-line quote (.cQuote), as on a narrow screen
    if (touchLand()) document.body.classList.remove('ovTalk');
    fitOvTouch(box);
    fitOvDesk(box);
    talkBeside();
  }
  // v0.87.13 (T-1210-19, admin "팝업의 크기가 너무 길어서 스크롤이 생기고 화면 안에 다 안 잡히고 있어"): the boxes kept their
  // size on a short window (--z stops at 1), so the card box (552 px at 1280 x 720) scrolled below about 600 px of height, e.g.
  // 1280 x 590, a 1920 x 1080 screen at 150 % in a browser window. A box taller than its room (under the stage, and at most 82 %
  // of the window's height, some air above and below) is zoomed down to fit: frames, pictures and words shrink together. Its
  // height is its own layout height (offsetHeight, unzoomed px, as the entrance's transform does not change it) times its zoom.
  // A mouse screen only: a touch screen turned sideways has its own zoom (fitOvTouch)
  function fitOvDesk(box) {
    if (touchLand()) return;
    box.style.zoom = ''; box.style.maxHeight = '';
    const ov = $('overlay'), cs = getComputedStyle(ov);
    const room = Math.min(ov.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom) - 6, window.innerHeight * 0.82);
    const z = parseFloat(getComputedStyle(box).zoom) || 1;
    box.style.maxHeight = 'none';
    const h = box.offsetHeight;
    if (h * z > room && h > 0) box.style.zoom = (Math.max(0.6, room / h)).toFixed(3);
    else box.style.maxHeight = '';
  }
  // v0.56.2 (play-through: at 1280 x 720 and at 1920 x 1080 alike Odel's speech covered the box's top-left corner and its first
  // tile, the player's its last one, "남은 돈"). On the A5-4 frame an open box (settle and end 640, cards 680, times --z) is about
  // 345 to 380 frame units wide in the middle, while each speech reaches 124 units in from over its speaker's head (Odel's
  // 70..194, the player's 456..580, a54.css). While a box is open each speech steps out sideways just clear of it, as far as the
  // window lets it, and its tail stays over the head (--tail, a54.css .talk.beside); it goes back when the box closes.
  // The box's width comes from its CSS width and zoom, not its rectangle, which is still growing in while it enters (ovIn).
  function talkBeside() {
    const ov = $('overlay'), box = $('ovBox');
    const on = !!(A54 && isDesk() && !touchLand() && ov && !ov.hidden && document.body.classList.contains('ovTalk'));
    const W = document.documentElement.clientWidth, u = Math.min(window.innerHeight / 400, W / 640), gap = 4 * u;
    let bl = 0, br = 0;
    if (on) {
      const cs = getComputedStyle(box), w = parseFloat(cs.width) * (parseFloat(cs.zoom) || 1), mid = ov.clientWidth / 2;
      bl = mid - w / 2; br = mid + w / 2;
    }
    [['npcSay', true], ['mySay', false]].forEach(function (p) {
      const t = $(p[0]);
      if (!t) return;
      t.style.left = ''; t.style.removeProperty('--tail'); t.classList.remove('beside');
      if (!on) return;
      const r = t.getBoundingClientRect(), left = p[1];
      const tail = left ? r.left + 15 * u : r.right - 15 * u;   // the tail's middle: 12 units in from the outer end, 6 wide
      const x = clampN(left ? Math.min(r.left, bl - gap - r.width) : Math.max(r.left, br + gap), 4, W - 4 - r.width);
      if (Math.abs(x - r.left) < 1) return;
      t.style.left = Math.round(x) + 'px';
      t.style.setProperty('--tail', Math.round(clampN(tail - x - 3 * u, 6 * u, r.width - 12 * u)) + 'px');
      t.classList.add('beside');
    });
  }
  // v0.36 a touch screen turned sideways shows the 1180-wide page smaller, so the box gets its own zoom instead of --z: as large as
  // the screen's height lets it be, at most 1.15 / the page scale (14 px words near 16 screen px), at least 1 (a taller box
  // scrolls inside). It starts at the most and only steps down, measured each time with no height cap: the character picker is
  // as wide as the screen at its zoom, so its cards wrap into more rows as it grows. A mouse screen keeps the CSS (--z).
  function fitOvTouch(box) {
    const st = box.style;
    st.zoom = ''; st.maxHeight = ''; st.width = '';
    if (!touchLand() || !matchMedia('(min-width: 1180px)').matches) return;
    const ocs = getComputedStyle($('overlay'));
    const room = window.innerHeight - (parseFloat(ocs.paddingTop) || 0) - (parseFloat(ocs.paddingBottom) || 0);   // inside #overlay
    let oz = clampN(1.15 / pageScale(), 1, 1.8);
    st.maxHeight = 'none';
    for (let k = 0; k < 5; k++) {
      st.zoom = oz + '';
      const nat = box.getBoundingClientRect().height / oz + 16;   // + a little: some boxes grow a few px as their parts come in
      const next = Math.round(clampN(Math.min(oz, room / Math.max(1, nat)), 1, 1.8) * 1000) / 1000;
      if (next >= oz - 0.005) break;
      oz = next;
    }
    st.zoom = oz + '';
    st.maxHeight = Math.floor(room / oz) + 'px';
  }
  window.addEventListener('resize', placeOv);
  // v0.14 a burst for a new box, after its parts have come in (#fxLayer sits above the overlay while a box is open).
  // Presentation only; the box may have re-rendered by then, so the parts are looked up again.
  function ovStill(kind) { const ov = $('overlay'); return !ov.hidden && ov.dataset.kind === kind; }
  function ovAt(sel, i) { const el = document.querySelectorAll(sel)[i || 0]; return el ? FX.center(el) : null; }
  // the offered cards come in one by one
  function cardsFx(kind, t0) {
    if (!FX) return;
    const n = document.querySelectorAll('#ovBox .augc').length;
    for (let i = 0; i < n; i++) setTimeout(function () {
      const p = ovStill(kind) && ovAt('#ovBox .augc .aIc', i);
      if (!p) return;
      const card = document.querySelectorAll('#ovBox .augc')[i];
      const col = (card && getComputedStyle(card).getPropertyValue('--kc').trim()) || '#ffd23a';
      FX.ring(p.x, p.y, { r0: 20, r1: 64, dur: 0.5, color: col, w: 3 });
      FX.burst(p.x, p.y, { n: 12, colors: [col, '#ffffff'], speed: 150, g: 120, life: 0.6 });
      FX.play('card');   // v0.87.54 one card laid down (E2)
    }, t0 + 90 * i);
  }
  // v0.81.0 (style E batch 3) the service cards not taken, and at game over the dice in the tray, burn.
  // v0.87.13 (T-1210-19, admin "카드가 태워져 사라지는 연출도 지금 너무 부자연스럽게 나오고 있고"): the flip book (art/e/fx/flip/
  // card_burn, 8 frames) went to an opaque ink at its end, so a card became a black slab and was gone at once, and it stepped.
  // Now an element burns where it is (burnEl): an SVG filter eats it along a map (burnMap: a corner's distance and soft noise),
  // the burnt part see-through, the edge a band of gold light with a red one behind it, softly blurred (light, not a shape);
  // embers rise from the edge, and what is left fades in its last quarter. BURN_MS a card. Reduced motion: it fades (0.2 s).
  // None with 돌리기·당첨 연출 off
  const BURN_MS = 560, BURN_S = 40, BURN_W = [0.022, 0.06];
  const burnMaps = {};
  let burnDefs = null, burnN = 0;
  // the map, grey 0..1 over the element: low where it burns first. corner 0 from the bottom right, 1 from the bottom left
  function burnMap(corner) {
    if (burnMaps[corner]) return burnMaps[corner];
    const W = 96, H = 128, cv = document.createElement('canvas');
    cv.width = W; cv.height = H;
    const x = cv.getContext('2d'), im = x.createImageData(W, H);
    const oct = [[4, 5, 1], [9, 12, 0.5], [19, 25, 0.3]].map(function (o) {
      const g = [];
      for (let i = 0; i < (o[0] + 1) * (o[1] + 1); i++) g.push(Math.random());
      return { gx: o[0], gy: o[1], a: o[2], g: g };
    });
    const sm = function (t) { return t * t * (3 - 2 * t); };
    const noise = function (u, v) {
      let s = 0, n = 0;
      oct.forEach(function (o) {
        const fx = u * o.gx, fy = v * o.gy, ix = Math.min(o.gx - 1, Math.floor(fx)), iy = Math.min(o.gy - 1, Math.floor(fy));
        const tx = sm(fx - ix), ty = sm(fy - iy), r = o.gx + 1, g = o.g, k = iy * r + ix;
        const a = g[k] + (g[k + 1] - g[k]) * tx, b = g[k + r] + (g[k + r + 1] - g[k + r]) * tx;
        s += (a + (b - a) * ty) * o.a; n += o.a;
      });
      return s / n;
    };
    const cx = corner ? 0 : 1, vals = new Float32Array(W * H);
    let lo = 9, hi = -9;
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const u = (i + 0.5) / W, v = (j + 0.5) / H, d = Math.hypot((u - cx) * 0.75, v - 1) / 1.25;
      const val = 0.74 * d + 0.26 * noise(u, v);   // a ragged front, not islands
      vals[j * W + i] = val; lo = Math.min(lo, val); hi = Math.max(hi, val);
    }
    for (let k = 0; k < W * H; k++) {
      const g = Math.round((vals[k] - lo) / (hi - lo) * 255);
      im.data[4 * k] = im.data[4 * k + 1] = im.data[4 * k + 2] = g; im.data[4 * k + 3] = 255;
    }
    x.putImageData(im, 0, 0);
    return (burnMaps[corner] = cv.toDataURL());
  }
  // a filter of its own for each burning element (its own front t: set(t), 0..1 over the map; below 0 nothing is burnt)
  function burnFilter(corner) {
    const NS = 'http://www.w3.org/2000/svg';
    if (!burnDefs) {
      const s = document.createElementNS(NS, 'svg');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden';
      burnDefs = document.createElementNS(NS, 'defs');
      s.appendChild(burnDefs);
      document.body.appendChild(s);
    }
    const f = document.createElementNS(NS, 'filter'), id = 'i3burn' + (++burnN);
    f.id = id;
    [['x', '-0.08'], ['y', '-0.08'], ['width', '1.16'], ['height', '1.16'], ['primitiveUnits', 'objectBoundingBox'], ['color-interpolation-filters', 'sRGB']]
      .forEach(function (a) { f.setAttribute(a[0], a[1]); });
    const fa = '<feFuncA type="linear" slope="' + BURN_S + '" intercept="0"/>';
    f.innerHTML = '<feImage x="0" y="0" width="1" height="1" preserveAspectRatio="none" href="' + burnMap(corner) + '" result="m"/>' +
      '<feColorMatrix in="m" type="matrix" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0 0 0 0" result="a"/>' +
      '<feComponentTransfer in="a" result="k0">' + fa + '</feComponentTransfer>' +
      '<feComponentTransfer in="a" result="k1">' + fa + '</feComponentTransfer>' +
      '<feComponentTransfer in="a" result="k2">' + fa + '</feComponentTransfer>' +
      '<feComposite in="SourceGraphic" in2="k0" operator="in" result="src"/>' +
      '<feComposite in="k0" in2="k1" operator="arithmetic" k2="1" k3="-1" result="hot"/>' +
      '<feComposite in="k1" in2="k2" operator="arithmetic" k2="1" k3="-1" result="emb"/>' +
      '<feFlood flood-color="#fff0c0" result="c1"/><feComposite in="c1" in2="hot" operator="in" result="g1"/>' +
      '<feFlood flood-color="#ff8a3a" flood-opacity=".55" result="c2"/><feComposite in="c2" in2="emb" operator="in" result="g2"/>' +
      '<feMerge result="gl"><feMergeNode in="g2"/><feMergeNode in="g1"/></feMerge>' +
      '<feComposite in="gl" in2="SourceAlpha" operator="in" result="gi"/>' +
      '<feComposite in="g1" in2="SourceAlpha" operator="in" result="hi"/>' +
      '<feGaussianBlur in="gi" stdDeviation="0.018" result="gb"/>' +
      '<feMerge><feMergeNode in="src"/><feMergeNode in="gb"/><feMergeNode in="gb"/><feMergeNode in="hi"/></feMerge>';
    burnDefs.appendChild(f);
    const fn = f.querySelectorAll('feFuncA');
    const set = function (t) { [t, t + BURN_W[0], t + BURN_W[1]].forEach(function (v, i) { fn[i].setAttribute('intercept', (-BURN_S * v).toFixed(3)); }); };
    set(-0.2);
    return { id: id, set: set, remove: function () { f.remove(); } };
  }
  // el burns from t0 ms on (corner: which one it starts at; embers: sparks from its edge). stop() takes the filter away
  function burnEl(el, t0, corner, embers) {
    if (REDUCE) {
      const tm = setTimeout(function () { el.style.transition = 'opacity .2s ease-out'; el.style.opacity = '0'; }, Math.min(t0, 60));
      return { stop: function () { clearTimeout(tm); } };
    }
    const F = burnFilter(corner), r = el.getBoundingClientRect(), at = [0.14, 0.4, 0.66];
    el.style.filter = 'url(#' + F.id + ')';
    let raf = 0, start = 0, e = 0;
    const step = function (now) {
      if (!start) start = now;
      const p = Math.min(1, (now - start) / BURN_MS), q = 0.7 * p + 0.3 * p * p * (3 - 2 * p);
      F.set(-0.04 + 1.14 * q);
      el.style.opacity = p > 0.75 ? (1 - (p - 0.75) / 0.25).toFixed(3) : '';
      if (embers && FX && e < at.length && p >= at[e]) {   // a few embers from the front as it crosses the card
        const k = Math.min(1, q * 1.1), sx = corner ? r.left : r.right, x = sx + (r.left + r.width / 2 - sx) * k * 1.3 + (Math.random() - 0.5) * r.width * 0.3;
        FX.burst(clampN(x, r.left, r.right), r.bottom - r.height * Math.min(0.95, k * 0.9 + 0.05), { n: 5, colors: ['#ff5a3c', '#ffb347', '#ffd27a'], speed: 60,
          dir: -Math.PI / 2, spread: 0.7, g: -150, drag: 0.97, life: 0.8, size: 1.2, star: 0 });
        e++;
      }
      if (p < 1) raf = requestAnimationFrame(step);
      else el.style.visibility = 'hidden';
    };
    const tm = setTimeout(function () { raf = requestAnimationFrame(step); }, t0);
    return { stop: function () { clearTimeout(tm); cancelAnimationFrame(raf); F.remove(); } };
  }
  // v0.87.13 (T-1210-19) the card box goes: the card taken lights up and goes off as light (a streak to the wheel for a cell, else
  // to the tray: press.css .taken), the others burn where they are (burnEl), and the box fades with its dimming as they finish;
  // then the game goes on (done: afterTake). Nothing is left burning over the table. A click or a key skips to the end.
  // Reduced motion: they fade (0.32 s); 돌리기·당첨 연출 off: at once
  let ovEx = null;
  function ovExit(taken, c, done) {
    const ov = $('overlay'), cards = Array.prototype.slice.call(document.querySelectorAll('#overlay:not([hidden]) #ovBox .augc'));
    if (tipEl && ov.contains(tipEl)) hideTip();   // v0.87.15 no tip of the box's things stays over it while it goes
    if (!anim || !cards.length) { done(); return; }
    const T = REDUCE ? 320 : 860, timers = [], burns = [];
    let over = false;
    const skip = function (e) {
      if (e.type === 'keydown' && /^(Shift|Control|Alt|Meta)$/.test(e.key)) return;
      e.preventDefault(); e.stopPropagation();
      if (e.type === 'pointerdown') {   // the click that ends this press lands on the table under the box: it does nothing
        const eat = function (ev) { ev.stopPropagation(); ev.preventDefault(); };
        document.addEventListener('click', eat, true);
        setTimeout(function () { document.removeEventListener('click', eat, true); }, 450);
      }
      end();
    };
    const end = function () {
      if (over) return;
      over = true;
      timers.forEach(clearTimeout);
      burns.forEach(function (b) { b.stop(); });
      document.removeEventListener('keydown', skip, true);
      ov.removeEventListener('pointerdown', skip, true);
      ov.classList.remove('ovExit', 'ovOut');
      ovEx = null;
      done();
    };
    ovEx = { end: end };
    ov.classList.add('ovExit');
    let n = 0;
    cards.forEach(function (el, k) {
      if (k !== taken) { burns.push(burnEl(el, 80 + 70 * n, n % 2, !REDUCE)); n++; return; }
      el.classList.add('taken');
      const p = FX && !REDUCE ? FX.center(el) : null;
      if (!p) return;
      FX.glint(p.x, p.y, { L: 80, rx: 50, ry: 30, life: 0.35 });
      FX.play('swoosh');
      // where it goes: a die or a face to the tray (under the box, below it), a cell or the board into the small wheel in the box
      const toTray = c && /^(die|face|star|swap)$/.test(c.kind), wh = document.querySelector('#ovBox .wWheel');
      const to = FX.center(toTray ? $('shop') : wh) || FX.center(wh);
      if (to) timers.push(setTimeout(function () { FX.fly(p.x, p.y - p.h * 0.1, to, { kind: 'orb', color: '#ffe3a0', size: 9, dur: 0.42, arc: toTray ? 40 : 70, side: 0 }); }, 120));
    });
    timers.push(setTimeout(function () { ov.classList.add('ovOut'); }, T - (REDUCE ? 160 : 220)));
    timers.push(setTimeout(end, T));
    timers.push(setTimeout(function () { if (!over) { document.addEventListener('keydown', skip, true); ov.addEventListener('pointerdown', skip, true); } }, 0));
  }
  function burnCopy(el, r) {
    const c = el.cloneNode(true), src = [el].concat(Array.prototype.slice.call(el.querySelectorAll('*'))), dst = [c].concat(Array.prototype.slice.call(c.querySelectorAll('*')));
    src.forEach(function (s, i) {
      const cs = getComputedStyle(s), d = dst[i];
      let t = '';
      for (let k = 0; k < cs.length; k++) t += cs[k] + ':' + cs.getPropertyValue(cs[k]) + ';';
      d.style.cssText = t + 'animation:none;transition:none;pointer-events:none;';
      d.removeAttribute('id');
    });
    c.style.position = 'absolute'; c.style.left = '0'; c.style.top = '0'; c.style.margin = '0'; c.style.transform = 'none'; c.style.translate = 'none';
    c.style.boxSizing = 'border-box'; c.style.width = r.width + 'px'; c.style.height = r.height + 'px';
    return c;
  }
  function burnCards(list, kind) {
    if (!anim) return;
    Array.prototype.forEach.call(list, function (el, i) {
      const r = el.getBoundingClientRect();
      if (r.width < 8 || r.height < 8 || r.bottom < 0 || r.top > window.innerHeight) return;
      // (only the tray's dice at game over now: a copy over each, above the boxes, burns as burnEl; the dice under it are hidden
      // at once, trayBurnt, so nothing shows through the burnt part)
      const w = document.createElement('div'), cp = burnCopy(el, r), t0 = 120 + i * 70;   // a beat, then one after another
      w.className = 'burnG';
      w.setAttribute('aria-hidden', 'true');
      w.style.cssText = 'left:' + r.left + 'px;top:' + r.top + 'px;width:' + r.width + 'px;height:' + r.height + 'px';
      w.appendChild(cp);
      document.body.appendChild(w);
      const b = burnEl(cp, t0, i % 2, i < 4);
      setTimeout(function () { b.stop(); w.remove(); }, t0 + BURN_MS + 80);
    });
    if (kind === 'tray' && S && S.phase === 'over') document.body.classList.add('trayBurnt');
  }
  function ovFx(kind) {
    if (!FX) return;
    fxScale();
    if (kind === 'settle') {
      setTimeout(function () {
        if (!ovStill(kind)) return;
        const p = ovAt('#ovBox .eqT.after');
        if (!p) return;
        // v0.82.0 (flipbook plan 2: no green, no burst) a gold streak and sparks thrown up
        FX.glint(p.x, p.y, { L: 90, life: 0.5 });
        FX.sparks(p.x, p.y, { n: 14, ang: -Math.PI / 2, spread: 1, v0: 220, v1: 480, g: 1100, drag: 0.4, life0: 0.4, life1: 0.8, pal: 'gold', w: 1.4, st: 0.035 });
        FX.play('clear');   // v0.87.54 the contract stamped (E1)
      }, 420);
    } else if (kind === 'card') {
      cardsFx(kind, 280);
    } else if (kind === 'over') {
      setTimeout(function () {
        if (!ovStill(kind)) return;
        FX.flash({ edge: true, color: '#ff2d4a', alpha: 0.55, dur: 1.6 });
        burnCards(document.querySelectorAll('#shop .dieCard'), 'tray');   // v0.81.0 the dice in the tray burn (no burst at the head)
        FX.play('over');   // v0.87.54 the lights go out (E3)
      }, 260);
    } else if (kind === 'cleared') {
      setTimeout(function () {
        if (!ovStill(kind)) return;
        FX.flash({ edge: true, color: '#ffd23a', alpha: 0.55, dur: 1.8 });
        // v0.81.0 no confetti (flipbook plan 2: L5): gold dust drifting down over the box, a ring of light from its title
        const b = ovAt('#ovBox'), p = ovAt('#ovBox h2');
        if (b) goldDust(b.x, b.y - b.h * 0.15, b.w * 1.1, b.h * 0.9, 200, 3);
        if (p) FX.ring(p.x, p.y, { r0: 20, r1: 110, dur: 0.8, color: '#ffd23a', w: 4 });
        FX.play('goal'); musicDip();   // v0.87.54 the goal reached (E4)
      }, 300);
    }
  }
  // v0.13 the voices for a box, once per box and round (the box re-renders often)
  function phaseTalk(kind) {
    const key = kind + ':' + S.round + ':' + S.seed;
    if (key === talkKey || kind === 'pick') return;
    talkKey = key;
    ovFx(kind);
    const c = I3.charOf(S), name = c ? c.name : '캐릭터';
    if (kind === 'settle') settleTalk();
    else if (kind === 'card') exchange('augOffer', null, 2);
    else if (kind === 'over') overTalk(name);
    else if (kind === 'cleared') goalTalk(name);
    else if (kind === 'shop') { hushAll(); sceneSay('shop'); }   // v0.77 the service's line does not stay over the shop; v0.87.56 the shop's own
  }
  // v0.44 the settle box: comeback after a round that ran short at its last spin, bestRun when the next round is past the
  // old best (once a run), else roundClear; the character answers (paid). They were said when the next round opened.
  function settleTalk() {
    const end = S.lastEnd || {}, next = S.round + 1;
    if (run.dangerDay === S.round) exchange('comeback', null, 2, 'paid', 0.8);
    else if (!run.bestSaid && run.best0 && next > run.best0) { run.bestSaid = true; exchange('bestRun', { r: next }, 2, 'paid', 0.8); }
    else exchange('roundClear', { debt: end.debt || 0 }, 2, 'paid', 0.8);
  }
  // v0.23.3 a game over (4-2, 4-3): kept in the memo first, then Odel picks the sharpest line that fits, in this order:
  // a fourth-wall line (from the 3rd game over), nearMiss (the debt short by 10% or less), worseThanBest (before the
  // best round of the earlier runs), earlyLose (by round 3), else lose.
  function overTalk(name) {
    const o = S.lastEnd || { r: S.round, debt: debtNow(), short: 0 }, best0 = run.best0;
    memo.overs++;
    memo.losses++;
    memo.end = 'over';
    if (o.r > memo.best) memo.best = o.r;
    memoSave();
    if (wallSay(D.NPC.wall.over, { name: name }, 3, 'spite')) return;
    const short = o.short || 0;
    if (short > 0 && short <= o.debt * 0.1) exchange('nearMiss', { short: short }, 3, 'lose');
    else if (best0 && o.r < best0) exchange('worseThanBest', { r: best0 }, 3, 'lose');
    else if (o.r <= 3) exchange('earlyLose', { r: o.r }, 3, 'lose');
    else exchange('lose', { name: name }, 3, 'lose');
    // v0.44 once the character has answered, Odel has the last word: where she hangs this face (NPC.byeBy).
    // v0.87.74 (T-1216-02) first the head line (NPC.lines.byeHead: she keeps the head, not what the character wears), then that
    const c = I3.charOf(S), bye = c && D.NPC.byeBy && D.NPC.byeBy[c.id], s0 = S;
    const hd = D.NPC.lines && D.NPC.lines.byeHead, head = hd && hd.length ? hd[Math.floor(Math.random() * hd.length)] : null;
    const said = function (line, next) {
      if (S !== s0 || picking) return;
      exchange('bye', null, 3, null, 0, null, line);
      if (next) byeT = setTimeout(function () { said(next); }, BYE_GAP_MS);
    };
    if (head || bye) byeT = setTimeout(function () { said(head || bye, head && bye); }, BYE_MS);
  }
  const BYE_MS = 5000, BYE_GAP_MS = 3600;
  function goalTalk(name) {
    const n = memo.losses;
    memo.losses = 0; memo.end = 'goal'; memoSave();
    if (n >= 2) exchange('winAfterLosses', { n: n }, 3, 'goal');
    else exchange('goal', { name: name }, 3, 'goal');
  }
  function acts(list) {
    const d = document.createElement('div');
    d.className = 'ovActs';
    list.forEach(function (b) { d.appendChild(b); });
    return d;
  }
  function goButton(text, why, fn) { const b = button(text, why, fn); b.id = 'ovGo'; return b; }

  // v0.14 pieces of the end boxes: a title with a small line above it (and a big crest for game over / goal),
  // a tile with an icon, and a row with an icon and a label
  // v0.69.0 the crest is the D3-7 end picture (F1 the chained ticket for game over, F2 the torn ticket for the goal),
  // the old sign if it does not load
  // v0.81.0 (style E batch 3, docs/art-e-handoff.md 6) no crest: the end boxes' title stands on a blank plate (skin.css .endPlate:
  // art/e/fx/end_paid, cream paper, dark letters; end_lost, scorched paper, cream letters)
  function ovHead(kick, title, cls, crest) {
    return '<h2 class="' + cls + (crest ? ' endPlate ' + (cls === 'lose' ? 'lost' : 'paid') : '') + '">' + (kick ? '<small class="ovKick">' + kick + '</small>' : '') + title + '</h2>';
  }
  function ovTile(icon, label, val, cls) {
    return '<div class="ovStat' + (cls ? ' ' + cls : '') + '"><i>' + icon + '</i><small>' + label + '</small><b>' + val + '</b></div>';
  }
  function ovRow(icon, label, html, cls) {
    return '<div class="ovRow' + (cls ? ' ' + cls : '') + '"><i>' + icon + '</i><span class="k">' + label + '</span><span class="v">' + html + '</span></div>';
  }


  // v0.27 the box after a paid round. v0.27.1 its first step, the settlement: the money of the round
  // (start + earned - debt = left), the round in short, the next round; its button (Enter / Space) opens the card pick.
  function settleBox(box) {
    const end = S.lastEnd || {}, r = end.r || S.round;
    const got = S.roundGot || 0, start0 = (end.had || 0) - got;
    let h = ovHead('라운드 ' + r + '/' + S.cfg.rounds, '소원값을 치렀어', 'win');
    h += '<div class="ovEq">' +
      '<div class="eqT"><i>' + boxIc('icon/purse', '👛') + '</i><small>시작 칩</small><b>' + start0 + '</b></div><span class="eqOp">+</span>' +
      '<div class="eqT good"><i>' + boxIc('icon/target', '🎯') + '</i><small>번 칩</small><b>' + got + '</b></div><span class="eqOp">−</span>' +
      '<div class="eqT"><i>' + boxIc('coin/ticket', '📜') + '</i><small>소원값</small><b>' + (end.debt || 0) + '</b></div>' +
      '<span class="eqOp">=</span><div class="eqT gold after"><i>' + boxIc('icon/moneybag', '💰') + '</i><small>남은 칩</small><b>' + (end.left || 0) + '</b></div></div>';
    const L = S.log.filter(function (e) { return e.r === r; });
    const hitN = L.filter(function (e) { return e.hits.length > 0; }).length;
    const jk = L.filter(function (e) { return e.jack; }), stN = L.filter(function (e) { return e.n > 1; }).length;
    const rows = [];
    // v0.43 one word for a win (당첨, as 당첨률 · 당첨), numbers round a slash without spaces
    rows.push(ovRow(boxIc('icon/target', '🎯'), '이번 라운드', '당첨 스핀 <b>' + hitN + '</b>/' + L.length + (stN ? ' · 겹친 칸 ' + stN : '') +
      (jk.length ? ' · <b class="goldtx">' + JACK_G + ' 잭팟 +' + jk.reduce(function (s, e) { return s + e.pot; }, 0) + '</b>' : '')));
    // v0.84.1 (docs/ui-audit-e.md U11 / D9) the next round's line a little shorter: the counts without '개'
    const next = ['소원값 <b>' + I3.debtOf(S, r + 1) + '</b>', '스핀 ' + S.spins, '꺼내기 ' + I3.drawN(S) + ' · 베팅 ' + S.slots];
    if (r + 1 === S.cfg.rounds) next.push('<b class="good">마지막!</b>');
    rows.push(ovRow('<b class="nxAr">→</b>', '라운드 ' + (r + 1), next.join(' · ')));   // v0.69.0 a text arrow (the blue ➡️ emoji clashed with the D3 icons)
    h += '<div class="ovRows">' + rows.join('') + '</div>';
    box.innerHTML = h;
    box.appendChild(acts([goButton('서비스 ▶<kbd>Enter</kbd>', busy ? SPINNING : '', toPick)]));   // v0.76 Odel's service
  }
  // v0.27.1 the card pick, the second step. v0.76 Odel's service (the rule cards' window): the small roulette with Odel's new
  // cell (+1 whatever is taken; a special cell card's hover colours it), three cards (keys 1..3), then 용돈 (no card, money now)
  // and 다시 굴리기 (R, three new cards for money)
  function cardBox(box) {
    const end = S.lastEnd || {}, r = end.r || S.round, offers = S.offer || [], add = I3.svcAdd(S);
    let h = ovHead('라운드 ' + r + ' 뒤', '오델의 서비스', 'win');
    h += wheelBar();
    box.innerHTML = h;
    if (anim && !REDUCE) [0, 1].forEach(function (k) { new Image().src = burnMap(k); });   // v0.87.13 the burn maps ready before a card is taken
    cancelAnimationFrame(mini.raf);   // v0.35 the small roulette starts with the wheel as it is
    mini.ws = [];
    miniPeek(0);
    const peek = function (c) {
      const bar = box.querySelector('.wBar');
      if (bar) { if (c && c.kind === 'cell') { bar.dataset.sp = c.id; bar.style.setProperty('--nwc', CELL_C[c.id]); } else { delete bar.dataset.sp; bar.style.removeProperty('--nwc'); } }
      wheelPeek(add);
    };
    peek(null);
    const list = document.createElement('div');
    list.className = 'augList';
    // v0.36 a finger has no hover: the first tap on a card arms it (lit, its slices grow on the small roulette, "한 번 더 눌러
    // 고르기"), a second tap on it picks it; a tap on another card arms that one. A mouse and the keys pick at once, as before.
    let armed = -1, lastPt = '';
    const arm = function (i) {
      armed = i;
      list.querySelectorAll('.augc').forEach(function (x, j) {
        x.classList.toggle('armed', j === i);
        const p = x.querySelector('.aPick');
        if (p) p.textContent = j === i ? '한 번 더 눌러 고르기' : '고르기';
      });
    };
    list.addEventListener('pointerdown', function (e) { lastPt = e.pointerType; }, true);
    list.addEventListener('keydown', function () { lastPt = ''; }, true);
    list.addEventListener('click', function (e) {
      const b = e.target.closest('.augc'), i = b ? Array.prototype.indexOf.call(list.querySelectorAll('.augc'), b) : -1;
      if (i < 0 || lastPt !== 'touch' || armed === i || b.disabled) return;
      e.stopPropagation();
      e.preventDefault();
      arm(i);
      peek(offers[i]);
    }, true);
    offers.forEach(function (c, i) {
      const b = cardTile(c, i + 1);
      const on = function () { peek(c); };
      const off = function (e) {
        if (e.pointerType === 'touch') return;   // a finger lifting is not a mouse leaving: the armed card keeps its slices
        if (e.type === 'blur' && armed >= 0) arm(-1);
        peek(null);
      };
      b.addEventListener('pointerenter', on);
      b.addEventListener('focus', on);
      b.addEventListener('pointerleave', off);
      b.addEventListener('blur', off);
      list.appendChild(b);
    });
    box.appendChild(list);
    // v0.76 용돈 (always: skipGift x the next debt) and 서비스 다시 뽑기 (v0.54 카드 다시 뽑기: a coin first, else money, its
    // price in the button, a grey one says what is short)
    const row = [];
    const gift = button('용돈' + sinkCost(I3.giftOf(S)) + '<kbd>G</kbd>', busy ? SPINNING : '', skipUI, 'coinBtn svGift');
    gift.dataset.tip = '카드 없이 받기';
    row.push(gift);
    if (S.coin > 0 || S.cfg.rrCard > 0) {
      const rc = I3.canRerollCards(S);
    const lab = S.coin > 0 ? '다시 뽑기' : '다시 뽑기' + sinkCost(I3.cardRerollCost(S));
      row.push(button('<i class="skIc" aria-hidden="true"></i>' + lab + '<kbd>R</kbd>', busy ? SPINNING : rc.ok ? '' : rc.why, rerollUI, 'coinBtn rrCard'));
    }
    box.appendChild(acts(row));
  }

  // the record rows of the end boxes (game over, goal)
  function recRows() {
    const st = S.stats, ch = I3.charOf(S);
    return [
      ch ? ['캐릭터', ch.glyph + ' ' + esc(ch.name)] : null,
      ['스핀', st.spins + ' (당첨 ' + st.hits + ' · 꽝 ' + st.misses + ')'],
      ['번 칩 / 치른 소원값', st.earned + ' / ' + S.paid],
      ['가장 큰 한 스핀', st.best > 0 ? '+' + st.best : '없음'],
      [JACK_G + ' 잭팟', st.jacks + '번' + (st.jackGot ? ' · +' + st.jackGot : '')],
      ['겹친 칸 당첨 / 최대 겹침', st.stacked + ' / ' + (st.maxN || 0) + '개'],
      ['카드', S.picks.length + ' · 룰렛 ' + nSq() + '칸'],
      ['시드', S.seed]
    ].filter(Boolean);
  }
  function overBox(box) {
    const o = S.lastEnd || { r: S.round, debt: debtNow(), had: S.money, short: 0 }, st = S.stats;
    const rows = recRows();
    // v0.14 a crest, the reason as one line, three big tiles, the record folded under them
    // v0.43 the reason in short (소원값 85 · 25 모자람), 당첨 for a win, the record folded as on the goal box
    box.innerHTML = ovHead('라운드 ' + o.r + '에서', '게임 오버', 'lose', JACK_G) + charQuote('lose') +
      '<p class="ovSub ovWhy">' + charTag() + '소원값 ' + o.debt + ' · <b class="bad">' + o.short + ' 모자람</b></p>' +
      '<div class="ovStats">' + ovTile(boxIc('icon/flag', '🏁'), '도달 라운드', o.r + '/' + S.cfg.rounds, 'gold') + ovTile(boxIc('coin/ticket', '📜'), '치른 소원값', S.paid) +
      ovTile(boxIc('icon/target', '🎯'), '당첨 스핀', st.hits) + '</div>' + recMore(rows);
    box.appendChild(endActs());
  }
  function recMore(rows) {
    return '<details class="ovMore"><summary>자세한 기록</summary><table>' + rows.map(function (r) { return '<tr><td>' + r[0] + '</td><td>' + r[1] + '</td></tr>'; }).join('') + '</table></details>';
  }
  // v0.43 "같은 시드로 다시" -> "같은 판 다시" (no developer word on the screen; the seed is in the record and the button's tip)
  function endActs() {
    const again = button('같은 판 다시', '', sameSeed, 'againBtn');   // v0.84.1 (U6 / G7) the small E button (skin.css)
    again.dataset.tip = '같은 주사위 · 같은 카드로 처음부터\n시드 ' + S.seed;
    return acts([goButton('새 게임<kbd>Enter</kbd>', '', newRun), again]);
  }

  // v0.12 '♞ 엘라 · ' before a line of the end boxes (empty without a character)
  function charTag() { const c = I3.charOf(S); return c ? '<b class="cTag">' + c.glyph + ' ' + esc(c.name) + '</b> · ' : ''; }
  // v0.12.1 a character's line in an end box: a small face in the signature colour and the quote.
  // The box re-renders often, so the line is fixed by the seed and round (not by a new die each time).
  function charQuote(key) {
    const c = I3.charOf(S), l = c && c.lines && c.lines[key];
    if (!l || !l.length) return '';
    return '<p class="cQuote" style="' + charVars(c) + '"><i class="cFace">' + c.glyph + '</i><span>' + lineHtml(c, l[(S.seed + S.round) % l.length]) + '</span></p>';
  }
  // v0.27 the goal: the last round's debt paid. No endless play.
  function clearedBox(box) {
    const st = S.stats;
    // v0.43 a short kicker (the big title says the rest) and the same folded record as game over (the seed inside it)
    box.innerHTML = ovHead(S.cfg.rounds + '라운드 완주', '목표 달성!', 'win', '🏆') + charQuote('goal') +
      '<div class="ovStats">' + ovTile(boxIc('icon/moneybag', '💰'), '남은 칩', S.money, 'gold') + ovTile(boxIc('coin/ticket', '📜'), '치른 소원값', S.paid) +
      ovTile(boxIc('icon/cards', '🃏'), '고른 카드', S.picks.length) + '</div>' + recMore(recRows());
    box.appendChild(endActs());
  }

  // ---------- v0.86.0 (T-1210-08, docs/title-select-plan.md) the title and the character select screen, full screen over the
  // table (index.html #titleScr · #selScr, title.css). They took the place of the v0.12 pick box (charBox · charCard). The
  // table keeps a run with no one in it behind them (start({})); 출발 starts the real one. Which screen comes after which,
  // and the keys: src/flow.js. Their words and pictures: data.js SCREEN. A change of screen is light and dark only
  // (#scrVeil), on timers, not transitionend (a hidden tab still gets there); keys and clicks wait for it
  const FLOW = window.I3FLOW, SCR = D.SCREEN, NSEL = D.CHARS.length + 1;   // the five, then the random face
  let selI = 0;            // the face on the select screen (D.CHARS index; NSEL - 1 the random one)
  let selBuilt = -1;       // the face the screen shows now
  let selSeq = [];         // a face change's timers
  let silT = 0, silK = 0;  // the random face's silhouettes: their timer, the one shown
  let scrSeq = [];         // a change of screen's timers
  function scrMotion() { return anim && !REDUCE; }
  function artName(c) { return c.art.replace(/^.*\//, '').replace(/\.webp$/, ''); }
  function selPath(pat, c) { return pat.replace('{n}', artName(c)); }
  function selChar(i) { return i >= 0 && i < D.CHARS.length ? D.CHARS[i] : null; }   // null: the random face
  function selHd(c) { return SCR.sel.noHd.indexOf(artName(c)) < 0; }
  function scrLater(seq, ms, fn) { seq.push(setTimeout(fn, ms)); }
  function scrSound(name) { if (FX) FX.play(name || 'click'); }   // v0.87.54 a menu button (A1); the pick's next face: slide (A2)
  // v0.86.1 a bubble on a screen (title.css .scrSay): its spot p from data.js SCREEN (x, y, w, the tail's side and place),
  // the line through the table's lineHtml (twins' named rows too). A new line pops it again
  let saySeq = [];         // the bubbles' timers (both screens)
  const saidLast = {};     // the line each speaker said last (not twice in a row)
  function sayAt(el, p) {
    const right = p.r !== undefined;   // r: the right edge stays put (a bubble left of its speaker, a short line hugs them)
    el.style.left = right ? 'auto' : p.x + 'px'; el.style.right = right ? (1280 - p.r) + 'px' : 'auto';
    el.style.top = p.y + 'px'; el.style.maxWidth = p.w + 'px';
    el.dataset.tail = p.tail || 'b'; el.style.setProperty('--ta', (p.at === undefined ? 30 : p.at) + 'px');
  }
  function sayPick(who, l) {
    let i = Math.floor(Math.random() * l.length);   // UI dice
    if (l.length > 1 && l[i] === saidLast[who]) i = (i + 1) % l.length;
    return (saidLast[who] = l[i]);
  }
  function sayShow(el, c, line) {
    el.innerHTML = lineHtml(c, line, true); el.classList.remove('on'); void el.offsetWidth; el.classList.add('on');
    if (window.I3BUBBLE) window.I3BUBBLE.shown(el);   // v0.87.30 its paper, ink and tail (src/bubble.js)
    if (FX && c) FX.play('talk', c.id, line);   // v0.87.54 (T-1211-27 F) the speaker's head object, once
  }
  function sayHush() { saySeq.forEach(clearTimeout); saySeq = []; ['titleSay', 'selSay'].forEach(function (id) { if ($(id)) $(id).classList.remove('on'); }); }
  // the title: Odel says one pick line (first: the page has just opened) or, back from a run that ended (game over · goal),
  // one retry line ({n} the sit to come). ms after the screen is in
  function titleSay(first, ms) {
    sayHush();
    scrLater(saySeq, ms, function () {
      const el = $('titleSay'), L = D.NPC.lines;
      if (!el || scr !== 'title' || scrMove) return;
      const back = !first && (memo.end === 'over' || memo.end === 'goal') && memo.sits > 0;
      const l = back ? L.retry : L.pick;
      if (l && l.length) sayShow(el, D.NPC, fill(sayPick('npc', l), { n: memo.sits + 1 }));
    });
  }
  // the select screen: the face shown says one of its own pick lines by the big picture (the random face: nothing)
  function selSay(i, ms) {
    sayHush();
    const c = selChar(i);
    if (!c) return;
    scrLater(saySeq, ms, function () {
      const wish = tbAfter && D.NPC.tut && D.NPC.tut.oneMore && D.NPC.tut.oneMore[c.id];   // v0.87.71 after the tutorial: their wish
      const el = $('selSay'), l = wish ? [wish] : c.lines && c.lines.pick;
      if (!el || scr !== 'select' || selI !== i || selBuilt !== i || !l || !l.length) return;
      sayAt(el, SCR.sel.sayBy[artName(c)] || SCR.sel.say);
      sayShow(el, c, fill(sayPick(c.id, l), { name: c.name }));
    });
  }
  function verTxt() { const v = document.querySelector('#settings .ver'), m = v && /v\d+\.\d+\.\d+/.exec(v.textContent); return m ? m[0] : ''; }

  // the screen shown: body classes (title.css; stand.js idles the select stand alone), the sections, picking = not at the table
  function setScr(s) {
    scr = s; picking = s !== 'game';
    if (s === 'title') tbAfter = false;
    if (s !== 'game') tbClear();   // v0.87.61 the tutorial board is left (the title): all its layers off
    musicSync();
    const b = document.body.classList;
    b.toggle('scrTitle', s === 'title'); b.toggle('scrSelect', s === 'select'); b.toggle('scrOn', s !== 'game');
    $('titleScr').hidden = s !== 'title';
    $('selScr').hidden = s !== 'select';
    sayHush();
    if (s !== 'title') setRec(false);
    if (s !== 'select') { silStop(); selSeq.forEach(clearTimeout); selSeq = []; selBuilt = -1; if (STAND) STAND.mount('sel', null); }
    if (s !== 'game') { hideTip(); closeZoom(); }
  }
  // ---- the veil over everything (#scrVeil): 'dim' (all dark), 'hole' (dark round a light at --vx --vy of radius --vr),
  // 'top' (the light comes in from the top as --vd goes past 100%). from: set at once; to: eased over ms
  function veilVars(v, o) { Object.keys(o).forEach(function (k) { v.style.setProperty(k, o[k]); }); }
  function veilGo(mode, from, to, ms) {
    const v = $('scrVeil');
    v.className = 'on ' + mode;
    v.style.transitionDuration = '0ms';
    veilVars(v, from);
    void v.offsetWidth;
    v.style.transitionDuration = ms + 'ms';
    veilVars(v, to);
  }
  function veilOff() { const v = $('scrVeil'); v.className = ''; v.style.transitionDuration = '0ms'; v.style.opacity = '0'; }
  // the light on the select screen's stand: 830, 300 of 1280 x 720, wherever the screen box stands on the page
  function spotAt() {
    const r = $('selBox') && $('selBox').getBoundingClientRect(), k = r && r.width ? r.width / 1280 : 1;
    return { '--vx': Math.round((r ? r.left : 0) + 830 * k) + 'px', '--vy': Math.round((r ? r.top : 0) + 300 * k) + 'px', k: k };
  }
  // a change of screen: out (the light goes), then swap() builds the next screen, then in (its light comes). steps by motion:
  // full (docs/title-select-plan.md 4), s_anim off (one 0.15 s veil), less motion (0.25 s, brightness only)
  function scrChange(out, swap, inn, after) {
    scrSeq.forEach(clearTimeout); scrSeq = [];
    scrMove = true;
    hideTip(); closeZoom();
    const done = function () { veilOff(); scrMove = false; if (after) after(); };
    if (!anim) {
      veilGo('dim', { opacity: 1 }, { opacity: 1 }, 0);
      swap();
      scrLater(scrSeq, 20, function () { veilGo('dim', { opacity: 1 }, { opacity: 0 }, 150); scrLater(scrSeq, 160, done); });
      return;
    }
    if (REDUCE) {
      veilGo('dim', { opacity: 0 }, { opacity: 1 }, 120);
      scrLater(scrSeq, 130, function () { swap(); veilGo('dim', { opacity: 1 }, { opacity: 0 }, 120); scrLater(scrSeq, 130, done); });
      return;
    }
    const t1 = out();
    scrLater(scrSeq, t1, function () { swap(); const t2 = inn(); scrLater(scrSeq, t2, done); });
  }
  // the outs and ins (each sets the veil going and says how long it takes)
  function outDim(ms) { return function () { veilGo('dim', { opacity: 0 }, { opacity: 1 }, ms); return ms; }; }
  function outFlick() { $('scrVeil').className = 'on dim flick'; return 350; }   // the lamp blinks once, the room goes dark
  function outSpot(ms, r0) {
    return function () { const s = spotAt(); veilGo('hole', { opacity: 1, '--vx': s['--vx'], '--vy': s['--vy'], '--vr': (r0 || 900) * s.k + 'px' }, { '--vr': '0px' }, ms); return ms; };
  }
  function inDim(ms) { return function () { veilGo('dim', { opacity: 1 }, { opacity: 0 }, ms); return ms; }; }
  function inSpot(ms) {
    return function () { const s = spotAt(); veilGo('hole', { opacity: 1, '--vx': s['--vx'], '--vy': s['--vy'], '--vr': '0px' }, { '--vr': Math.round(1500 * s.k) + 'px' }, ms); return ms; };
  }
  function inTop(ms) { return function () { veilGo('top', { opacity: 1, '--vd': '0%' }, { '--vd': '140%' }, ms); return ms; }; }

  // ---- the title: bg, Odel (when he is a stand over it), table, light beam and dust, front, then the logo, the name, the menu
  const TITLE_LOGO = { text: 'art/e/title/logo_text.webp', wheel: 'art/e/title/logo_wheel.webp', glint: 'art/e/title/logo_glint.webp' };
  function buildTitle() {
    const el = $('titleScr');
    if (el.dataset.built) return;
    el.dataset.built = '1';
    const T = SCR.title, o = T.odel;
    const odel = o && D.NPC.art ? '<i class="tOdel" style="left:' + o.x + 'px;top:' + o.y + 'px;height:' + o.h + 'px;--art:url(&quot;' + esc(AU(D.NPC.art)) + '&quot;)"></i>' : '';
    let motes = '';
    for (let i = 0; i < 7; i++) motes += '<b style="--i:' + i + '"></b>';
    // v0.86.1 the places on this art (data.js SCREEN.title): title.css reads them as --hx --hy, --mx --my, --rx --ry, --bx --by
    const px = function (v, a) { return v ? '--' + a + 'x:' + v[0] + 'px;--' + a + 'y:' + v[1] + 'px;' : ''; };
    el.style.setProperty('--fill', 'url("' + AU(T.bg) + '")');
    // v0.87.8 the spinning spokes (handoff 9-1): bg without its spokes, the box that does not turn (its clip and shadow) with
    // the spokes turning in it, the hub; less motion (title.css) shows bg alone
    const P = T.spin, url = function (s) { return 'url(&quot;' + esc(AU(s)) + '&quot;)'; };
    const spin = P ? '<i class="tSpokes" aria-hidden="true"><i style="--art:' + url(P.spokes) + '"></i></i><i class="tHub" style="--art:' + url(P.hub) + '"></i>' : '';
    el.innerHTML = '<div class="scrBox" id="titleBox" style="' + px(T.head, 'h') + px(T.menu, 'm') + px(T.rec, 'r') + px(T.beam, 'b') + '">' +
      '<i class="tBg' + (P ? ' spun' : '') + '" style="--art:' + url(T.bg) + (P ? ';--still:' + url(P.still) : '') + '"></i>' + spin + odel +
      (T.table ? '<i class="tTable" style="--art:' + url(T.table) + '"></i>' : '') +
      (T.beam ? '<i class="tBeam" aria-hidden="true"></i><span class="tMotes" aria-hidden="true">' + motes + '</span>' : '') +
      (T.front ? '<i class="tFront" style="--art:' + url(T.front) + '"></i>' : '') +
      // v0.87.80 (A-1216-02, admin picked W3) the name as the brush word, a big wheel half hidden behind it turning slowly (60 s round,
      // a rim glint the other way, 12 s); below the menu, over the table. The h1 stays for the page, out of sight
      '<div class="tWheel" aria-hidden="true"><img class="tWr" src="' + esc(AU(TITLE_LOGO.wheel)) + '" alt=""><img class="tWg" src="' + esc(AU(TITLE_LOGO.glint)) + '" alt=""></div>' +
      '<div class="tHead"><img class="tLogo" src="' + esc(AU(T.logo)) + '" alt=""><h1 class="tName">' + esc(SCR.name) + '</h1></div>' +
      '<img class="tLogoImg" src="' + esc(AU(TITLE_LOGO.text)) + '" alt="">' +
      '<div class="scrSay" id="titleSay" aria-live="polite"></div>' +
      '<nav class="tMenu" aria-label="' + esc(SCR.name) + '">' +
      SCR.menu.map(function (m, i) { return '<button type="button" class="' + (i ? 'tBtn' : 'tBtn tGo') + '" data-m="' + i + '">' + esc(m) + '</button>'; }).join('') +
      '</nav><div class="tRec" id="titleRec" role="dialog" aria-label="' + esc(SCR.rec.head) + '" hidden></div>' +
      '<span class="scrVer">' + esc(verTxt()) + '</span></div>';
    sayAt($('titleSay'), T.say);
    el.querySelector('.tMenu').addEventListener('click', function (e) {
      const b = e.target.closest && e.target.closest('button');
      if (!b || scrMove || scr !== 'title') return;
      scrSound();
      const m = +b.dataset.m;
      if (m === 0) openSelect('title');
      else if (m === 1) { setRec(false); closePops(null); stOpen('title'); }   // v0.87.49 the settings pop-up (was the drawer)
      else if (m === 2) setRec(!recShown());
      else { setRec(false); setHelp(true, true); }
    });
  }
  function recShown() { return !!$('titleRec') && !$('titleRec').hidden; }
  // the title's 기록: Odel's memo, three numbers
  function setRec(on) {
    const r = $('titleRec');
    if (!r) return;
    if (on) {
      const R = SCR.rec;
      r.innerHTML = '<h2>' + esc(R.head) + '</h2><dl>' + [[R.sits, memo.sits], [R.best, memo.best], [R.overs, memo.overs]].map(function (p) {
        return '<dt>' + esc(p[0]) + '</dt><dd>' + p[1] + '</dd>';
      }).join('') + '</dl>';
    }
    r.hidden = !on;
  }
  document.addEventListener('pointerdown', function (e) {
    if (recShown() && !(e.target.closest && e.target.closest('#titleRec, #titleScr .tMenu'))) setRec(false);
  }, true);

  // ---- the select screen
  function buildSelect() {
    const el = $('selScr');
    if (el.dataset.built) return;
    el.dataset.built = '1';
    const T = SCR.sel;
    const faces = D.CHARS.map(function (c, i) {
      const face = T.noFace.indexOf(artName(c)) < 0;
      return '<button type="button" class="sFace' + (face ? '' : ' crop') + '" data-i="' + i + '" aria-label="' + esc(c.name) + '" data-tip="' + esc(c.name + ' · ' + (i + 1)) +
        '" style="' + charVars(c) + ';--face:url(&quot;' + esc(AU(face ? selPath(T.face, c) : c.art)) + '&quot;)"><i></i></button>';
    }).join('') + '<button type="button" class="sFace rand" data-i="' + (NSEL - 1) + '" aria-label="' + esc(SCR.rand.name) + '" data-tip="' + esc(SCR.rand.name + ' · ' + NSEL) +
      '" style="--face:url(&quot;' + esc(AU(T.rand)) + '&quot;)"><i></i></button>';
    el.innerHTML = '<div class="scrBox" id="selBox">' +
      '<i class="sBg" id="selBg"></i><span class="sSil" id="selSil" hidden></span><div class="port selStand" id="selPort"></div>' +
      '<i class="sSpot" aria-hidden="true"></i><i class="sFoot" aria-hidden="true"></i><i class="sDim" aria-hidden="true"></i>' +
      '<div class="scrSay" id="selSay" aria-live="polite"></div>' +
      '<p class="sLore">' + esc(SCR.lore) + '</p>' +
      '<div class="sInfo" id="selInfo" aria-live="polite"></div><div class="sDiff" hidden></div>' +
      '<div class="sFaces" id="selRow">' + faces + '</div>' +
      '<button type="button" class="sTab sBack" id="selBack"><b>' + esc(SCR.tabs.back) + '</b><small>Esc</small></button>' +
      '<button type="button" class="sTab sGo" id="selGo"><b>' + esc(SCR.tabs.go) + '</b><small>Enter</small></button>' +
      '<span class="scrVer">' + esc(verTxt()) + '</span></div>';
    $('selRow').addEventListener('click', function (e) {
      const b = e.target.closest && e.target.closest('.sFace');
      if (b && !scrMove && scr === 'select') selLook(+b.dataset.i);
    });
    $('selBack').addEventListener('click', function () { if (!scrMove && scr === 'select') openTitle('select'); });
    $('selGo').addEventListener('click', function () { if (!scrMove && scr === 'select') goSel(); });
  }
  // the start dice by kind: a die picture, the short name and the count ('동전 ×6'); the mouse on one shows its zoom
  // v0.87.93 (T-1216-03, the admin's pick A) one row a kind: its picture, the short name, the count, then the different pips it can
  // roll as small cells (the die's colour and pip colour), and a short tail where the pips alone do not say it (잭팟 칸 ×1.3, ☀, ☾)
  const SEL_TX = { ab: '능력', dice: '주사위 {n}개 · 나올 수 있는 눈', hint: '눈이 곧 베팅하는 칸 수예요.' };
  const SEL_TAIL = { jack: 'text', odd: 'mark', even: 'mark' };
  function selDeck(deck) {
    const n = {}, order = [];
    deck.forEach(function (k) { if (!n[k]) { n[k] = 0; order.push(k); } n[k]++; });
    return '<small class="sSub">' + esc(SEL_TX.dice.replace('{n}', deck.length)) + '</small>' +
      '<div class="sDeck" aria-label="' + esc(deckTip(deck)) + '">' + order.map(function (k) {
      const kd = I3.kindOf(k), faces = kd.faces || [6, 6, 6, 6, 6, 6], seen = [];
      faces.forEach(function (f) { if (seen.indexOf(f) < 0) seen.push(f); });
      seen.sort(function (a, b) { return a - b; });
      const body = kd.id === 'even' ? '#2c2a5e' : kd.color, tail = SEL_TAIL[kd.id] ? kd[SEL_TAIL[kd.id]] : '';
      return '<span class="sdk" data-zoom="k:' + kd.id + '" data-tip="' + esc(kd.name + ' ' + n[k]) + '">' + die3(faces[5], kd.id, 'sdD', false) +
        '<b>' + esc(kd.name.replace(/ 주사위$/, '')) + '</b><span class="sdN">×' + n[k] + '</span>' +
        '<span class="sdF" style="--b:' + body + ';--r:' + kd.color + ';--p:' + kd.pip + '">' + seen.map(function (f) { return '<i>' + f + '</i>'; }).join('') + '</span>' +
        (tail ? '<em class="sdT">' + esc(tail) + '</em>' : '') + '</span>';
    }).join('') + '</div>';
  }
  // the character's one ability: a small head, its name in bold, its line and the extra line
  function selAbility(c) {
    const a = c.ability;
    if (!a) return '';
    return '<div class="sAb"><small class="sSub">' + esc(SEL_TX.ab) + '</small><b>' + esc(a.name) + '</b><span>' + esc(a.text) + '</span>' +
      (a.more ? '<em>' + esc(a.more) + '</em>' : '') + '</div>';
  }
  // the persona cut at its '·' into two small rows
  function selPersona(c) {
    return '<p class="sPers">' + String(c.persona || '').split(/\s*·\s*/).map(function (t) { return '<span>' + esc(t) + '</span>'; }).join('') + '</p>';
  }
  // "기본 주사위 3 · 쌍둥이 주사위 3" (the deck's words for a screen reader)
  function deckTip(deck) {
    const n = {}, order = [];
    deck.forEach(function (k) { if (!n[k]) { n[k] = 0; order.push(k); } n[k]++; });
    return order.map(function (k) { return I3.kindOf(k).name + ' ' + n[k]; }).join(' · ');
  }
  // put face i on the screen at once (the backdrop, the stand or the silhouettes, the info panel, the lit portrait)
  function selPut(i) {
    const c = selChar(i), T = SCR.sel, el = $('selScr');
    selBuilt = i;
    el.classList.toggle('isRand', !c);
    const bg = 'url("' + AU(c ? selPath(T.bg, c) : SCR.title.bg) + '")';
    $('selBg').style.setProperty('--art', bg);
    el.style.setProperty('--fill', bg);   // (the page outside the 1280 x 720 box)
    const port = $('selPort');
    if (c) {
      silStop();
      const hd = selHd(c), cs = hd ? Object.assign({}, c, { art: selPath(T.hd, c) }) : c, at = T.at[artName(c)] || [460, 30];
      port.hidden = false;
      port.className = 'port selStand hasArt';
      port.style.left = at[0] + 'px'; port.style.top = at[1] + 'px';
      port.innerHTML = STAND ? STAND.html(cs) : '';
      if (STAND) STAND.mount('sel', port, cs);
    } else {
      if (STAND) STAND.mount('sel', null);
      port.hidden = true; port.innerHTML = '';
      silGo();
    }
    $('selInfo').innerHTML = c
      ? '<h2 class="sName"><span>' + esc(c.name) + '</span></h2><p class="sRole">' + esc(c.role) + '</p><p class="sText">' + esc(c.text) + '</p>' + selPersona(c) + selAbility(c) + selDeck(c.deck || []) +
        '<p class="sHint">' + esc(SEL_TX.hint) + '</p>'
      : '<h2 class="sName"><span>' + esc(SCR.rand.name) + '</span></h2><p class="sText">' + esc(SCR.rand.text) + '</p><div class="sDeck blank" aria-hidden="true">' +
        new Array(6).join('.').split('.').map(function () { return '<i class="sBlank" style="--art:url(&quot;' + esc(AU(T.blank)) + '&quot;)"></i>'; }).join('') + '</div>';
    document.querySelectorAll('#selRow .sFace').forEach(function (b) {
      const on = +b.dataset.i === i;
      b.classList.toggle('on', on);
      b.setAttribute('aria-pressed', String(on));
    });
  }
  // the random face: the five as black silhouettes in turn (0.6 s); still with less motion
  function silPic(k) {
    const c = D.CHARS[k], at = SCR.sel.at[artName(c)] || [460, 30], s = $('selSil');
    s.style.left = at[0] + 'px'; s.style.top = at[1] + 'px';
    s.style.setProperty('--art', 'url("' + AU(c.art) + '")');
  }
  function silGo() {
    const s = $('selSil');
    s.hidden = false;
    clearInterval(silT);
    silPic(silK);
    if (!scrMotion()) return;
    silT = setInterval(function () { silK = (silK + 1) % D.CHARS.length; silPic(silK); }, 600);
  }
  function silStop() { clearInterval(silT); silT = 0; if ($('selSil')) $('selSil').hidden = true; }
  // look at face i: the light goes (0.15 s), the new backdrop lights (0.25 s), the spotlight comes on the stand (0.3 s);
  // keys pressed fast: only the last one plays (the screen stays dark till they stop)
  function selLook(i) {
    if (i === selI && selBuilt === i) return;
    selI = i;
    scrSound('slide');
    const el = $('selScr');
    selSeq.forEach(clearTimeout); selSeq = [];
    sayHush();
    if (!scrMotion()) { el.classList.remove('chOut', 'chDark'); selPut(i); selSay(i, 80); return; }
    el.classList.add('chOut');
    scrLater(selSeq, 150, function () {
      selPut(selI);
      el.classList.remove('chOut'); el.classList.add('chDark');
      scrLater(selSeq, 250, function () { el.classList.remove('chDark'); selSay(selI, 300); });   // (once its spotlight is on)
    });
  }
  function selFirst() { const k = D.CHARS.findIndex(function (c) { return c.id === memo.char; }); return k >= 0 ? k : 0; }

  // ---- the moves between screens
  // the first screen: the title out of the dark
  function bootTitle() {
    buildTitle(); buildSelect();
    setScr('title');
    if (scrMotion()) { scrMove = true; veilGo('dim', { opacity: 1 }, { opacity: 0 }, 500); scrLater(scrSeq, 510, function () { veilOff(); scrMove = false; titleSay(true, 400); }); }
    else titleSay(true, 400);
  }
  // from: 'select' (뒤로 · Esc) or 'game' (settings 타이틀로: the run is folded, a fresh one with no one waits behind)
  function openTitle(from) {
    if (scrMove || FLOW.next(scr, from === 'game' ? 'toTitle' : 'back') !== 'title') return;
    endShow(true); endRoll(); closePops(null); setBag(false); setHelp(false);
    const game = scr === 'game';
    scrChange(game ? outDim(400) : outSpot(300), function () {
      if (game) start({ cfg: lastOpt.cfg });
      setScr('title');
      render();
    }, inDim(game ? 400 : 300), function () { titleSay(false, 300); });
  }
  // from: 'title' (시작), 'end' (game over · goal: 새 게임), 'set' (settings applied with no one picked)
  function openSelect(from) {
    const ev = from === 'title' ? 'start' : 'newGame';
    if (scrMove || busy || (from !== 'set' && FLOW.next(scr, ev) !== 'select')) return;
    endShow(true); endRoll(); closePops(null); setBag(false); setHelp(false); setRec(false);
    selI = selFirst();
    const swap = function () { setScr('select'); selPut(selI); render(); selSay(selI, 600); };
    if (from === 'set') { swap(); return; }
    // v0.87.71 (T-1216-01) the tutorial comes first on the first run (and after 설정 '튜토리얼 다시 하기'): the comic, then the
    // table with the nameless guest, then this select screen (tbToSelect)
    const tut = TUT('boardDue') === true;
    if (from === 'title' && window.I3COMIC && I3COMIC.due()) { comicThen(tut ? tbInit : swap, tut); return; }   // v0.87.53 the first 시작 here
    if (tut) { scrChange(from === 'title' ? outFlick : outDim(400), tbInit, inDim(600)); return; }
    scrChange(from === 'title' ? outFlick : outDim(400), swap, inSpot(400));
  }
  // v0.87.53 the opening comic (src/comic.js, dev 2's v0.87.52; docs/comic-e.md) between the title and the select screen, the
  // first 시작 in this browser: the title's lamp blinks out, the comic (z 58, under the veil) comes in its own dark and the
  // veil goes; at its end, all dark, the veil comes back at once, the select screen is put up under it and its light comes
  function comicThen(swap, toTable) {
    scrSeq.forEach(clearTimeout); scrSeq = [];
    scrMove = true;
    hideTip(); closeZoom();
    const full = anim && !REDUCE;
    const after = function () {
      veilGo('dim', { opacity: 1 }, { opacity: 1 }, 0);
      swap();
      scrLater(scrSeq, toTable ? inDim(full ? 700 : 150)() : full ? inSpot(400)() : inDim(150)(), function () { veilOff(); scrMove = false; });
    };
    scrLater(scrSeq, full ? outFlick() : outDim(150)(), function () {
      if (I3COMIC.play({ onDone: after })) veilOff();
      else after();
    });
  }
  // the music a little lower over the comic's first three panels, back at panel 4's neon (no muffling, admin 12-11)
  document.addEventListener('i3comic', function (e) {
    const s = e.detail && e.detail.step;
    // v0.87.60 the die in hand's zoom card (#dieZoom, z 75) does not stay over the comic (z 58): skin.css body.comicOn
    if (s === 'start') { document.body.classList.add('comicOn'); closeZoom(); }
    else if (s === 'end') document.body.classList.remove('comicOn');
    if (!MUSIC || !MUSIC.duck) return;
    if (s === 'start') MUSIC.duck(true);
    else if (s === 'clear' || s === 'end') MUSIC.duck(false);
  });
  // 출발: the random face draws one first (Math.random: the run's seed is not touched) and lights them; the cheer (0.4 s),
  // the spotlight narrows and goes out (0.4 s), the table room lights from the top (0.5 s), and only then Odel speaks
  function goSel() {
    if (scrMove || scr !== 'select' || FLOW.next(scr, 'go') !== 'game') return;
    let c = selChar(selI);
    const rand = !c;
    if (rand) c = D.CHARS[FLOW.draw(Math.random(), D.CHARS.length)];
    scrSound();
    pickChar(c.id, rand);
  }
  // (v0.12) start a run with c: v0.86.0 the 출발 of the select screen (I3UI.pickChar for checks: from the title too)
  function pickChar(id, rand) {
    const c = D.CHAR[id];
    if (!c || !picking || busy || scrMove) return;
    sayHush();
    // same settings and a fresh random seed; a seed typed in the settings before any pick is kept
    const keepSeed = !S.char && lastOpt.seed !== undefined;
    const opt = { cfg: lastOpt.cfg, char: id, seed: keepSeed ? lastOpt.seed : undefined };
    const k = D.CHARS.indexOf(c);
    const after = tbAfter;   // v0.87.71 the first run after the tutorial: the table opens dark (13)
    tbAfter = false;
    const begin = function () {
      setScr('game');
      start(opt, true);   // (the lines wait for the light)
      if (after) mainOpen();
    };
    const greetNow = function () {
      if (after) { mainLights(c); return; }
      greet();
      toast(c.glyph + ' ' + c.name + roOf(c.name) + ' 시작');   // v0.27.2 short: the hub says what to do
    };
    if (scr !== 'select' || !scrMotion()) {   // the title (checks), or no motion: the stand's cheer and the light are left out
      scrChange(outDim(300), begin, inTop(400), greetNow);
      return;
    }
    scrMove = true;
    selSeq.forEach(clearTimeout); selSeq = [];
    $('selScr').classList.remove('chOut', 'chDark');
    const cheer = function () {
      if (STAND) STAND.said('sel', 'win');
      scrLater(scrSeq, 400, function () { scrMove = false; scrChange(outSpot(400, 700), begin, inTop(500), greetNow); });
    };
    if (!rand) { cheer(); return; }
    // the random face: the silhouettes stop on the one drawn, then the light comes on them
    selI = k;
    $('selScr').classList.add('chDark');
    selPut(k);
    scrLater(scrSeq, 120, function () { $('selScr').classList.remove('chDark'); scrLater(scrSeq, 450, cheer); });
  }
  // settings 타이틀로: in a run (someone picked, not over) it asks once first. v0.87.49 (T-1211-26) in the pop-up's small window
  // (was a second press within 3 s); after a game over or the goal it goes at once
  function toTitleBtn() {
    if (scrMove || scr !== 'game') return;
    const inRun = !!(S && S.char && S.phase !== 'over' && S.phase !== 'cleared');
    if (inRun && $('stBack')) { closePops(null); if (stMode !== 'game') stOpen('game'); stAsk(true); return; }
    stClose();
    openTitle('game');
  }
  // the screens follow the page size: the 1280 x 720 box is scaled to fit (title.css --sk)
  function scrFit() {
    const k = Math.min(window.innerWidth / 1280, window.innerHeight / 720);
    document.documentElement.style.setProperty('--sk', (Math.round(k * 10000) / 10000) + '');
  }
  window.addEventListener('resize', scrFit);
  scrFit();
  // the keys on the title and the select screen (src/flow.js key): nothing while a change of screen plays
  function scrKey(e) {
    if (scrMove) { if (e.key !== 'Tab') e.preventDefault(); return; }
    if (e.key === 'Escape') {
      if (closePops(null)) return;
      if (recShown()) { setRec(false); return; }
      if (scr === 'title' && !helpOpen) { stOpen('title'); return; }   // v0.87.49 nothing else open: the settings pop-up
    }
    if (document.querySelector('details.pop[open]') || helpOpen) return;
    // a focused title menu button other than 시작 takes its own Enter / Space
    if ((e.key === 'Enter' || e.key === ' ') && e.target.closest && e.target.closest('#titleScr .tBtn:not(.tGo)')) return;
    const ev = FLOW.key(scr, e.key);
    if (e.key === ' ' || ev) e.preventDefault();
    if (!ev) return;
    if (ev === 'look') { selLook(FLOW.look(selI, e.key, NSEL)); return; }
    if (ev === 'start') { scrSound(); openSelect('title'); }
    else if (ev === 'go') goSel();
    else if (ev === 'back') { scrSound(); openTitle('select'); }
  }

  // ---------- input
  document.addEventListener('mousedown', function (e) {
    if (e.target.closest && e.target.closest('button, summary')) e.preventDefault();   // keep focus off buttons so Space never double-fires
  });
  // v0.13 tooltip: anything with data-tip (synergy rows, augment icons, relic slots and cards) shows it on hover or focus.
  // The first line is the title. Text goes in with textContent, so no markup in a tip ever runs.
  // v0.16 every native title becomes one (tipify), so all hover text looks the same.
  // v0.27.2 small and quiet. A tip opens only once the mouse rests 0.4s on a thing (passing over shows nothing), and beside it
  // where it covers nothing: a cell outward from the wheel, a bag piece to its side, the top bar below, anything else by the
  // cursor. None while the wheel turns, while a piece is in hand to place (the board lights where it would aim) or over the
  // settlement. A button with words on it has no tip but its ⛔ line when it is off. A phone shows it on a long press.
  const TIP_REST = 400, TIP_PRESS = 450;
  let tipEl = null, tipText = '', tipHow = '', tipTimer = 0, tipWait = null, tipDone = null, tipXY = null;
  function hideTip() {
    const wasZoom = !!(tipEl && tipEl.dataset.zoom);
    tipEl = null;
    tipText = '';
    tipWait = null;
    clearTimeout(tipTimer);
    const t = $('tip');
    if (t && !t.hidden) t.hidden = true;
    if (wasZoom || zoomEl) syncZoom();   // v0.75.1 a hovered die's zoom goes (the die in hand's comes back)
  }
  function tipShown() { const t = $('tip'); return !!(tipEl && ((t && !t.hidden) || (tipEl.dataset.zoom && zoomEl === tipEl))); }
  function tipOff(el) {
    return !!(busy || show || !el || el.closest('#log') || ovStill('settle') ||
      (selId && S && I3.canEdit(S) && !el.closest('#overlay')));
  }
  // a button (or summary) that says what it does in words needs no tip; it keeps only the line saying why it is off
  function wordy(el) {
    if (!el.matches('button, summary') || 'tipKeep' in el.dataset || el.closest('.cell, .card, .sTile, .augc, #cheatRow')) return false;
    const c = el.cloneNode(true);
    c.querySelectorAll('kbd').forEach(function (k) { k.remove(); });
    return /[가-힣A-Za-z]/.test(c.textContent);
  }
  function tipLines(el) {
    const text = el.dataset.tip;
    if (!text) return null;
    let lines = text.split('\n');
    if (wordy(el)) lines = lines.filter(function (l) { return l.charAt(0) === '⛔'; });
    return lines.length ? lines : null;
  }
  function showTip(el, how) {
    const t = $('tip');
    clearTimeout(tipTimer);
    tipWait = null;
    const lines = t && el && !tipOff(el) ? tipLines(el) : null;
    if (!lines) { hideTip(); return false; }
    if (el.dataset.zoom && !/^⛔/.test(lines[0])) {   // v0.75.1 a die: the big zoom panel instead of the text
      t.hidden = true;
      if (!showZoom(el)) { hideTip(); return false; }
      tipEl = el; tipText = el.dataset.tip; tipHow = how || 'mouse';
      return true;
    }
    tipEl = el;
    tipText = el.dataset.tip;
    tipHow = how || 'mouse';
    t.textContent = '';
    const plain = !!el.dataset.tipPlain || lines[0].charAt(0) === '⛔';   // a long one-line title or a ⛔ line: no bold head
    lines.forEach(function (line, i) {
      const d = document.createElement(i || plain ? 'div' : 'b');
      d.innerHTML = dotHtml(line);   // v0.43 a line breaks at its "·" first (style.css #tip: no lone word on the last line)
      t.appendChild(d);
    });
    t.hidden = false;
    placeTip(t, el, tipHow);
    return true;
  }
  function placeTip(t, el, how) {
    const r = el.getBoundingClientRect(), w = t.offsetWidth, h = t.offsetHeight, g = 10;
    const vw = document.documentElement.clientWidth, vh = document.documentElement.clientHeight;
    const mx = (r.left + r.right) / 2, my = (r.top + r.bottom) / 2;
    let x = mx - w / 2, y = r.top - h - g;
    if (how === 'touch' && tipXY) {   // above the finger
      x = tipXY[0] - w / 2; y = tipXY[1] - h - 36;
      if (y < 6) y = tipXY[1] + 36;
    } else if (el.dataset.tipSide === 'r') {   // v0.18 the HUD strip tiles: right of both strips, level with the tile
      x = (el.closest('#hudStrips') || el).getBoundingClientRect().right + g; y = my - h / 2;
    } else if (el.classList.contains('cell')) {   // outward from the wheel's middle: the hub and the next cells stay in sight
      const wr = ($('wheelWrap') || $('board')).getBoundingClientRect();
      let ux = mx - (wr.left + wr.right) / 2, uy = my - (wr.top + wr.bottom) / 2;
      const len = Math.hypot(ux, uy) || 1;
      ux /= len; uy /= len;
      x = ux > 0.38 ? r.right + g : ux < -0.38 ? r.left - g - w : mx - w / 2;
      y = uy > 0.38 ? r.bottom + g : uy < -0.38 ? r.top - g - h : my - h / 2;
    } else if (el.closest('#shop')) {   // a bag piece: above it when the bag is a row (the next card stays clear), else to its side
      const sr = el.closest('#shop').getBoundingClientRect();
      if (sr.width > sr.height * 2) y = r.top - h - g;
      else {
        x = r.right + g; y = my - h / 2;
        if (x + w > vw - 6) x = r.left - g - w;
      }
    } else if (el.closest('#top, #stat')) {   // the top bar: below
      y = r.bottom + g;
    } else if (how === 'mouse' && tipXY) {   // anything else: by the cursor
      x = tipXY[0] + 14; y = tipXY[1] + 20;
      if (x + w > vw - 6) x = tipXY[0] - 14 - w;
      if (y + h > vh - 6) y = tipXY[1] - 12 - h;
    } else if (y < 6) y = r.bottom + g;
    x = Math.max(6, Math.min(x, vw - w - 6));
    y = Math.max(6, Math.min(y, vh - h - 6));
    t.style.left = Math.round(x) + 'px';
    t.style.top = Math.round(y) + 'px';
  }
  function tipTarget(n) { return n && n.closest ? n.closest('[data-tip]') : null; }
  // a title moves into data-tip (data-tip-t marks it, so a later title on the same element replaces it; an explicit data-tip
  // wins and the title is just dropped). A one-line title splits at its first ' · ' into a bold head and a line.
  function tipify(el) {
    const t = el.getAttribute('title');
    if (t === null) return;
    el.removeAttribute('title');
    if (!t || (el.dataset.tip && !el.dataset.tipT)) return;
    let tip = t, plain = false;
    if (t.indexOf('\n') < 0) {
      const i = t.indexOf(' · ');
      if (i > 0 && i <= 28) tip = t.slice(0, i) + '\n' + t.slice(i + 3); else plain = t.length > 28;
    }
    el.dataset.tip = tip;
    el.dataset.tipT = '1';
    if (plain) el.dataset.tipPlain = '1'; else delete el.dataset.tipPlain;
    if (!el.getAttribute('aria-label') && !el.textContent.trim()) el.setAttribute('aria-label', t);
  }
  function tipifyAll() { document.querySelectorAll('[title]').forEach(tipify); }
  function tipAt() { return tipXY ? tipTarget(document.elementFromPoint(tipXY[0], tipXY[1])) : null; }
  // the mouse: a tip waits until the mouse rests on its thing (each move restarts the wait); a press closes it until the mouse
  // leaves that thing. Touch and pen go through the long press below.
  function waitTip(el) {
    clearTimeout(tipTimer);
    tipWait = el;
    tipTimer = setTimeout(function () { if (tipWait === el && document.contains(el)) showTip(el, 'mouse'); }, el.dataset.zoom ? 160 : TIP_REST);   // v0.75.1 a die's zoom sooner
  }
  document.addEventListener('pointerover', function (e) {
    if (e.pointerType !== 'mouse') return;
    tipXY = [e.clientX, e.clientY];
    const tt = e.target && e.target.closest ? e.target.closest('[title]') : null;
    if (tt) tipify(tt);   // drawn outside render(): convert on the way in
    const el = tipTarget(e.target);
    if (el && (el === tipEl || el === tipWait)) return;
    if (el !== tipDone) tipDone = null;
    hideTip();
    if (el && !tipDone) waitTip(el);
  });
  document.addEventListener('pointermove', function (e) {
    if (e.pointerType !== 'mouse') return;
    tipXY = [e.clientX, e.clientY];
    if (tipWait) waitTip(tipWait);
  }, { passive: true });
  document.addEventListener('pointerout', function (e) {
    if (e.pointerType !== 'mouse' || tipTarget(e.relatedTarget)) return;
    hideTip();
    tipDone = null;
  });
  document.addEventListener('pointerdown', function (e) {
    if (e.pointerType !== 'mouse') return;
    hideTip();
    tipDone = tipTarget(e.target);
  });
  // the keyboard: a thing reached with Tab shows its tip at once (a focus from a click or from the code does not)
  document.addEventListener('focusin', function (e) {
    const el = tipTarget(e.target);
    if (el && e.target.matches(':focus-visible')) showTip(el, 'focus');
  });
  document.addEventListener('focusout', function (e) { if (tipEl && tipHow === 'focus' && tipTarget(e.target) === tipEl) hideTip(); });
  window.addEventListener('scroll', hideTip, true);
  // a phone: a long press shows the tip above the finger and is not a tap; the next touch closes it
  let press = null, pressT = 0, pressed = false;
  document.addEventListener('touchstart', function (e) {
    clearTimeout(pressT);
    press = null;
    pressed = false;
    if (tipShown()) hideTip();
    if (e.touches.length !== 1) return;
    const tt = e.target && e.target.closest ? e.target.closest('[title]') : null;
    if (tt) tipify(tt);
    const el = tipTarget(e.target), p = e.touches[0];
    if (!el) return;
    press = { el: el, x: p.clientX, y: p.clientY };
    pressT = setTimeout(function () {
      if (!press || press.el !== el || !document.contains(el)) return;
      tipXY = [press.x, press.y];
      pressed = showTip(el, 'touch');
    }, TIP_PRESS);
  }, { passive: true });
  document.addEventListener('touchmove', function (e) {
    const p = e.touches[0];
    if (press && p && Math.hypot(p.clientX - press.x, p.clientY - press.y) > 10) { clearTimeout(pressT); press = null; }
  }, { passive: true });
  document.addEventListener('touchend', function (e) {
    clearTimeout(pressT);
    press = null;
    if (pressed) { pressed = false; if (e.cancelable) e.preventDefault(); }   // no click after a long press
  }, { passive: false });
  document.addEventListener('touchcancel', function () { clearTimeout(pressT); press = null; pressed = false; });
  document.addEventListener('contextmenu', function (e) { if (press || (tipShown() && tipHow === 'touch')) e.preventDefault(); });
  // a redraw replaces the hovered element: show the new copy's tip, or hide it when that thing is gone or tips are off now.
  // v0.16 also when the same element's tip text changed (a square's numbers after a spin)
  function refreshTip() {
    if (tipWait && !document.contains(tipWait)) {
      const w = tipAt();
      if (w && w !== tipDone) waitTip(w); else { tipWait = null; clearTimeout(tipTimer); }
    }
    if (!tipEl) return;
    if (document.contains(tipEl)) {
      if (tipOff(tipEl)) hideTip();
      else if (tipEl.dataset.tip !== tipText) showTip(tipEl, tipHow);
      return;
    }
    const el = tipHow === 'mouse' ? tipAt() : null;
    if (el) showTip(el, 'mouse'); else hideTip();
  }
  // v0.16 help: the ? (v0.27.3 in the top row, after 기록, ⚙ and the sound) replaces the legend that sat under the bar. Hovering it opens #helpPop (it closes
  // when the mouse leaves both), a click pins it open; a second click, Esc, H or a press outside closes it. render() redraws it.
  let helpOpen = false, helpPinned = false, helpT = 0;
  function placeHelp() {
    // v0.87.49 the ? is hidden (settings.css): the gear in its place is measured instead
    const b = $('helpBtn') && $('helpBtn').offsetParent ? $('helpBtn') : document.querySelector('#settings > summary'), p = $('helpPop');
    if (!b || !p || p.hidden) return;
    const r = b.getBoundingClientRect(), vw = document.documentElement.clientWidth, vh = window.innerHeight;
    const w = p.offsetWidth, h = p.offsetHeight;
    // v0.84.1 (docs/ui-audit-e.md U8 / D3) across the middle of the screen, under the top row (was flush with the button's right
    // edge, so the box leaned right)
    let x = clampN((vw - w) / 2, 12, Math.max(12, vw - w - 12)), y = r.bottom + 8;
    if (y + h > vh - 12) {   // no room below: as low as fits; left of the button only if the box would cover it there
      y = Math.max(12, vh - h - 12);
      const covers = x < r.right && x + w > r.left && y < r.bottom;
      if (covers && r.left - 8 - w >= 12) { x = r.left - 8 - w; y = clampN(r.top, 12, Math.max(12, vh - h - 12)); }
    }
    p.style.left = Math.round(x) + 'px';
    p.style.top = Math.round(y) + 'px';
  }
  function renderHelp() {
    if (!helpOpen || !S) return;
    $('helpPop').innerHTML = helpHtml();
    placeHelp();
  }
  function setHelp(on, pin) {
    clearTimeout(helpT);
    const b = $('helpBtn'), p = $('helpPop');
    if (!b || !p) return;
    helpOpen = !!on && !!S;
    helpPinned = helpOpen && !!pin;
    if (helpOpen) { p.innerHTML = helpHtml(); p.hidden = false; hideTip(); placeHelp(); }
    else p.hidden = true;
    b.setAttribute('aria-expanded', String(helpOpen));
    b.classList.toggle('pinned', helpPinned);
  }
  function helpLater(on) {
    clearTimeout(helpT);
    helpT = setTimeout(function () { if (on || !helpPinned) setHelp(on, false); }, on ? 150 : 250);
  }
  if ($('helpBtn') && $('helpPop')) {
    $('helpBtn').addEventListener('mouseenter', function () { if (helpOpen) clearTimeout(helpT); else helpLater(true); });
    $('helpBtn').addEventListener('mouseleave', function () { if (!helpPinned) helpLater(false); });
    $('helpPop').addEventListener('mouseenter', function () { clearTimeout(helpT); });
    $('helpPop').addEventListener('mouseleave', function () { if (helpOpen && !helpPinned) helpLater(false); });
    $('helpBtn').addEventListener('click', function () { if (helpOpen && helpPinned) setHelp(false); else setHelp(true, true); });
    // the × inside: on a phone or a short screen the popup can cover the ? itself, so it closes from inside too
    $('helpPop').addEventListener('click', function (e) { if (e.target && e.target.closest && e.target.closest('.hpX')) setHelp(false); });
  }
  document.addEventListener('pointerdown', function (e) {
    if (!helpOpen) return;
    const t = e.target;
    if (t && t.closest && t.closest('#helpPop, #helpBtn')) return;
    setHelp(false);
  }, true);
  window.addEventListener('scroll', function () { if (helpOpen) placeHelp(); }, { passive: true });
  // v0.13.1 desktop: the side column and the bench are zoomed (CSS --z) by the height #main has over the design height (693),
  // so on tall screens they grow with the board and the wheel. 1 below the design height, at most 1.6.
  // v0.15 the rail is RAIL_W wide at zoom 1 (style.css --railW). With the room the side column gave back the wheel
  // moves beside the dock (spin buttons, hint, picked piece) and grows to the board's size, when that makes it at least
  // 24px bigger than over the dock; --wheelS and --dockW are its two column widths.
  // v0.15.1 the rail is always there on desktop (the info opens as a drawer over the board), so these sizes never depend on it.
  // v0.16 the wheel always sits over the spin bar (no wheelSide / --dockW): it is the board's size where the width allows
  // (--wheelS), and the play column is the wheel plus a lane between the board and the wheel, up to the picked-piece card's width
  // (CARD_W at zoom 1, style.css --cardW), so on wide screens the card beside the board covers nothing (--playW).
  // v0.17 the lane is gone (it left an empty strip and pushed the wheel right): the play column is the wheel, and on screens wider
  // than rail + board + wheel the top bar, the stage and #main narrow to that width in the middle (--frameW, html.framed) with a
  // darker backdrop on both sides. The picked-piece card floats over the wheel's left part.
  // v0.18 the side column is the two HUD strips (HUD_W at zoom 1) over the level block; the board column is the board over the bench
  // (style.css --benchH) and the piece shop (--shopH); the play column is the wheel over the spin bar (at least DOCK_H). The board
  // gets the height those leave, the wheel the column's height less the bar (or the width that is left, if less), and the frame is
  // their sum. The board's square and size are set here (--cellD, --boardPx: the strips are as tall as the board), not in the CSS.
  const DESIGN_H = 702, HUD_W = 140, CARD_W = 330, DOCK_H = 84;
  const DESK = window.matchMedia ? matchMedia('(min-width: 1180px)') : null;
  function isDesk() { return !!(DESK && DESK.matches); }
  // v0.27.3 E-24 a phone (style.css's one-column width) has no keys: the words drop the key hints (숫자 키, E 빼기, Esc 취소)
  const PHONE = window.matchMedia ? matchMedia('(max-width: 760px)') : null;
  // v0.36 a touch screen has no keys either, whatever its width (index.html marks it html.touchDev)
  function noKeys() { return !!(PHONE && PHONE.matches) || document.documentElement.classList.contains('touchDev'); }
  // v0.26.0 the desktop layout A5-4 is on while its stylesheet is linked (index.html); without it the v0.18 columns come back
  const A54 = !!document.querySelector('link[href^="a54.css"]');
  let zNow = '', sideNow = '', decoNow = '', touchNow = '';
  function clampN(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
  // v0.36 index.html's head marks a touch screen (html.touchDev) and whether it is turned sideways (.touchLand) or upright
  // (.touchPort: a note asks to turn it). pageScale: screen px per page px (the page is laid out 1180 wide on a phone).
  function touchLand() { return document.documentElement.classList.contains('touchLand'); }
  function pageScale() {
    if (!touchLand()) return 1;
    return clampN(Math.max(screen.width, screen.height) / (document.documentElement.clientWidth || 1), 0.3, 1);
  }
  function fitZoom() {
    const m = $('main');
    let z = 1, side = null, dx = 0, dt = 0, tf = 1, pz = 1;
    if (m && isDesk() && A54) {
      // v0.26.0 A5-4: one 640 x 400 frame (a54.css: --u = min(window height / 400, width / 640)), everything fixed in it. #main has
      // no box of its own there, so nothing is measured: the ring is 288 units (v0.26.1, was 302: the round bar sits over it now; the
      // same 288 as a54.css --ringS), the frame 640, and --z (the drawer, the boxes, the floating chip) follows the frame's height
      // (400 units; the window's height unless a tall window letterboxes the frame).
      const W = document.documentElement.clientWidth, H = window.innerHeight, u = Math.min(H / 400, W / 640);
      z = clampN((400 * u - 28) / 745, 1, 1.6);   // so the round window (about 745 high before zoom) fits without a scroll bar
      const ring = Math.round(288 * u * 100) / 100;
      const cell = Math.round(clampN((ring - 12) / 8, 40, 150) * 100) / 100;
      // v0.36 a touch screen turned sideways (index.html lays the page out 1180 px wide and the screen shows it smaller): the frame
      // grows into the phone's wide screen by dx units each side (the columns move out), the tray by dt, and the text by tf so the
      // smallest words stay near 9 screen px (tf = 1.45 / the frame unit in screen px, 1..1.5). A mouse screen keeps 0 / 0 / 1.
      if (touchLand()) {
        dx = clampN(Math.floor((W / u - 640) / 2 - 4), 0, 90);
        dt = Math.min(dx, 40);
        tf = Math.round(clampN(1.45 / (u * pageScale()), 1, 1.5) * 100) / 100;
        pz = Math.round(clampN(0.8 / pageScale(), 1, 1.6) * 100) / 100;
      }
      side = [Math.round(202 * u), Math.round((640 + 2 * dx) * u), cell, ring, ring];
    } else if (m && isDesk()) {
      const cs = getComputedStyle(m), rcs = getComputedStyle(document.documentElement);
      const h = m.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      // v0.17 the window's width, not #main's: #main itself is narrowed to the frame below
      const W = document.documentElement.clientWidth, padX = parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);
      const cg = parseFloat(cs.columnGap) || 24;
      const benchH = parseFloat(rcs.getPropertyValue('--benchH')) || 72, shopH = parseFloat(rcs.getPropertyValue('--shopH')) || 100;
      z = clampN(h / DESIGN_H, 1, 1.6);
      const rg = (parseFloat(rcs.getPropertyValue('--rowG')) || 18) * z;   // the row gap (style.css: --rowG x zoom)
      const boardPx = Math.min(h - (benchH + shopH) * z - 2 * rg, W - padX - HUD_W * z - 2 * cg - 240);
      const cell = Math.round(clampN((boardPx - 12) / 8, 40, 150) * 100) / 100;   // .board has a 6px frame
      const board = 8 * cell + 12;
      const room = W - padX - HUD_W * z - board - 2 * cg;   // what the play column can have
      const wheel = Math.floor(Math.max(240, Math.min(room, h - DOCK_H * z - rg)));
      // v0.17 no lane: the frame is the side column + board + wheel, and whatever the window has beyond that goes to its two sides
      const fw = Math.ceil(padX + HUD_W * z + board + wheel + 2 * cg) + 2;
      side = [wheel, fw < W - 2 ? fw : 0, cell, Math.round(board * 100) / 100, 0];
      if (ringNow()) {
        // v0.22 the ring board (wheel inside) takes the whole height; the right column is the spin bar over the bench and the shop
        // (340..560 x zoom). The strips keep the 8x8 board's height (--boardPx) so the level block still lines up with the bench.
        const ring = Math.floor(Math.max(300, Math.min(h, W - padX - HUD_W * z - 2 * cg - 340 * z)));
        const right = Math.floor(clampN(W - padX - HUD_W * z - 2 * cg - ring, 340 * z, 560 * z));
        const fr = Math.ceil(padX + HUD_W * z + ring + right + 2 * cg) + 2;
        side = [right, fr < W - 2 ? fr : 0, cell, Math.round(board * 100) / 100, ring];
      }
    }
    const v = z.toFixed(3);
    if (v !== zNow) { zNow = v; document.documentElement.style.setProperty('--z', v); }
    // v0.36 the touch numbers (a54.css --dx --dt --tf, style.css --pz); back to 0 / 0 / 1 / 1 when the A5-4 frame is off
    const tv = dx + ',' + dt + ',' + tf + ',' + pz;
    if (tv !== touchNow) {
      touchNow = tv;
      const rs = document.documentElement.style;
      rs.setProperty('--dx', dx); rs.setProperty('--dt', dt); rs.setProperty('--tf', tf); rs.setProperty('--pz', pz);
    }
    const sv = side ? side.join(',') : '';
    if (sv !== sideNow) {
      sideNow = sv;
      const de = document.documentElement, rs = de.style;
      if (side) {
        rs.setProperty('--wheelS', side[0] + 'px'); rs.setProperty('--playW', side[0] + 'px');
        rs.setProperty('--cellD', side[2] + 'px'); rs.setProperty('--boardPx', side[3] + 'px');
        if (side[4]) rs.setProperty('--ringPx', side[4] + 'px'); else rs.removeProperty('--ringPx');
      } else ['--wheelS', '--playW', '--cellD', '--boardPx', '--ringPx'].forEach(function (k) { rs.removeProperty(k); });
      if (side && side[1]) { rs.setProperty('--frameW', side[1] + 'px'); de.classList.add('framed'); }
      else { rs.removeProperty('--frameW'); de.classList.remove('framed'); }
    }
    // v0.19 the side-margin scrolls (renderDeco): each as wide as a margin, the 158x900 box scaled to that width and the window's
    // height (at most x1.6); none when the margin is under 100px or the box would shrink below x0.6
    const vw = document.documentElement.clientWidth;
    const mg = side && side[1] ? Math.max(0, Math.floor((vw - side[1]) / 2)) : 0;
    const ds = Math.min(mg / 158, window.innerHeight / 900, 1.6);
    const dv = mg >= 100 && ds >= 0.6 ? mg + ',' + ds.toFixed(3) : '';
    if (dv !== decoNow) {
      decoNow = dv;
      const de = document.documentElement, rs = de.style;
      if (dv) { rs.setProperty('--decoW', mg + 'px'); rs.setProperty('--ds', ds.toFixed(3)); de.classList.add('decoOn'); }
      else { rs.removeProperty('--decoW'); rs.removeProperty('--ds'); de.classList.remove('decoOn'); }
    }
    fitStrips();
    if (helpOpen) placeHelp();
    placeFloat();
  }
  if (window.ResizeObserver) new ResizeObserver(fitZoom).observe($('main'));
  window.addEventListener('resize', fitZoom);
  // v0.18 the floating card and chip are fixed in the page, so they follow #main if it ever scrolls (very short windows)
  if ($('main')) $('main').addEventListener('scroll', function () { placeFloat(); }, { passive: true });
  // v0.15.1 the info panels (synergy and augments, relics, the relic shop) live in the drawer on desktop and in the side column
  // below that width. They are moved, not copied, so every renderer, button and tooltip works the same in both places.
  let deskNow = null;
  function placeSide() {
    const desk = isDesk(), inn = $('drawerIn'), side = $('side'), dock = $('shopDock'), shop = $('drawerShop');
    if (!inn || !side || !dock || !shop || desk === deskNow) return;
    deskNow = desk;
    const top = $('sideTop'), relics = $('relicPanel'), row = $('relicRow');
    if (desk) { inn.insertBefore(top, shop); inn.insertBefore(relics, shop); shop.appendChild(row); }
    else { side.insertBefore(top, dock); side.insertBefore(relics, dock); dock.insertBefore(row, dock.firstChild); setDrawer(false); }
    // v0.18 desktop: the piece shop is a row of #main under the bench, as wide as the board; below that it goes back to the side
    const pr = $('pieceRow'), bp = $('benchPanel'), m = $('main');
    if (pr && bp && m) { if (desk) m.insertBefore(pr, bp.nextSibling); else dock.appendChild(pr); }
    // v0.16 the picked-piece card and the hover peek float beside the board on desktop, and sit under the spin buttons
    // below that (v0.17.1: under the buttons; the hint they used to follow is gone). v0.18: fixed in the page instead of in #main,
    // so they can stand left of the board, over the strips and the backdrop, without #main's scroll box cutting them off.
    // v0.27.2 the hover peek is gone: what a cell or piece does shows in a small tip beside the mouse (no eye travel)
    const sel = $('selPanel'), sr = $('spinRow'), tst = $('toast');
    placeHub();
    if (sel && sr) {
      if (desk) document.body.insertBefore(sel, tst);
      else sr.parentNode.insertBefore(sel, sr.nextSibling);
    }
  }
  // v0.26.0 A5-4: the spin button is the wheel's hub (under the result and the hit chip); below desktop it goes back into the dock,
  // after the cheat row, and the picked card and the peek follow it there as before.
  // v0.85.0 B (T-1210-10, admin "룰렛말인데 솔직히 아직도 3D 인게 잘안느껴지고 있어") the wheel model's hub carries a brass turret
  // now: on the desktop frame with the model (body.w3d) the hub's words leave the wheel for #hubDock, a strip on the table
  // right under it (a54.css): the jackpot chip, the last result, the spin button (the spins left, the hint) and the chance chip,
  // in that order. Without the model they stay in the hub. Moved, not copied (their renderers and keys work the same)
  function placeHub() {
    const sr = $('spinRow'), ww = $('wheelWrap'), res = $('result'), pd = $('dock'), chr = $('cheatRow');
    if (!sr || !ww || !res || !pd || !chr) return;
    const desk = isDesk(), out = desk && A54 && document.body.classList.contains('w3d'), pot = $('potBadge'), hit = $('hitBadge');
    let hd = $('hubDock');
    if (!hd) { hd = document.createElement('div'); hd.id = 'hubDock'; document.body.appendChild(hd); }
    if (out) [pot, res, sr, hit].forEach(function (e) { if (e && e.parentNode !== hd) hd.appendChild(e); });
    else {
      [res, pot, hit].forEach(function (e) { if (e && e.parentNode !== ww) ww.appendChild(e); });
      if (desk && A54) { if (sr.nextSibling !== res) ww.insertBefore(sr, res); }
      else if (sr.parentNode !== pd) pd.insertBefore(sr, chr.nextSibling);
    }
    hd.hidden = !out;
  }
  // v0.16 desktop: the picked card and the hover peek sit beside the board, level with what they are about, so the eye does not
  // travel to the far right. v0.18 a picked pledge on the ring or a picked palette type is a chip (renderSel) just over it, with its
  // arrow at it; the peek stands left of the board where that side has 260px (x zoom), else right of the board.
  // v0.25 the anchor is the picked pledge's cell or the picked palette card; the peek follows the hovered cell.
  // v0.27 the anchor is the picked piece: its cell on the board, or its card in the bag. The peek follows the hovered cell.
  function placeFloat() {
    const sel = $('selPanel'), bd = $('board');
    if (!sel || !bd) return;
    if (!(isDesk() && sel.parentNode === document.body && S && A)) {
      sel.classList.remove('flOff', 'below'); sel.style.left = ''; sel.style.top = ''; sel.style.maxHeight = ''; sel.style.width = ''; sel.style.removeProperty('--ax');
      return;
    }
    const br = bd.getBoundingClientRect(), vw = document.documentElement.clientWidth, z = parseFloat(zNow) || 1;
    const top0 = br.top, bot = br.bottom;
    const lRoom = br.left - 20, goLeft = lRoom >= 260 * z;
    const cwN = Math.round(Math.min(CARD_W * z, goLeft ? lRoom : vw - 12 - (br.right + 10)));
    const left = goLeft ? Math.round(br.left - 10 - cwN) : Math.round(br.right + 10);
    const cw = cwN + 'px';
    function mid(el) { if (!el) return null; const r = el.getBoundingClientRect(); return (r.top + r.bottom) / 2; }
    const live = !busy && (S.phase === 'place' || S.phase === 'play');
    let card = false, aEl = null;
    if (live && selId) {
      const p = I3.pieceOf(S, selId);
      if (p) { card = true; aEl = p.sq >= 0 ? cells[p.sq] : document.querySelector('#shop .card.sel'); }
    }
    const chip = card && sel.classList.contains('chip');
    sel.classList.toggle('flOff', !card);
    sel.classList.toggle('below', false);
    let cTop = null, cH = 0;
    if (chip) {
      sel.style.width = ''; sel.style.maxHeight = '';
      const ar = (aEl || bd).getBoundingClientRect(), w = sel.offsetWidth, ch = sel.offsetHeight, bw = br.right - br.left;
      const ax = (ar.left + ar.right) / 2;
      let x = w <= bw ? clampN(ax - w / 2, br.left, br.right - w) : br.left + (bw - w) / 2;
      x = clampN(x, 8, vw - 8 - w);
      const mt = $('main').getBoundingClientRect().top;
      let y = ar.top - ch - 9;
      if (y < mt + 2) { y = ar.bottom + 9; sel.classList.add('below'); }
      sel.style.left = Math.round(x) + 'px';
      sel.style.top = Math.round(y) + 'px';
      sel.style.setProperty('--ax', Math.round(clampN(ax - x, 14, w - 14)) + 'px');
    } else if (card) {
      sel.style.width = cw;
      sel.style.left = left + 'px';
      sel.style.maxHeight = Math.floor(bot - top0) + 'px';
      cH = sel.offsetHeight;
      const anchor = mid(aEl);
      cTop = clampN(anchor === null ? top0 : anchor - 30, top0, bot - cH);
      sel.style.top = Math.round(cTop) + 'px';
    }
  }
  function applyDrawer() {
    document.body.classList.toggle('drawerOpen', drawerOpen);
    // v0.27.2 A5-4: the drawer stands in the left column right under the augment tiles, down to the frame's foot (a54.css)
    const dr = $('sideDrawer'), hs = $('hudStrips');
    if (dr) {
      if (drawerOpen && A54 && isDesk() && hs) {
        const top = Math.round(hs.getBoundingClientRect().bottom + 6);
        const u = Math.min(innerHeight / 400, innerWidth / 640), foot = innerHeight / 2 + 196 * u;
        dr.style.top = top + 'px';
        dr.style.maxHeight = Math.max(120, Math.round(foot - top)) + 'px';
      } else { dr.style.top = ''; dr.style.maxHeight = ''; }
    }
    const b = $('sideFold');
    if (!b) return;
    b.innerHTML = drawerOpen ? '<span class="fdIc">◀</span><span class="fdTx">닫기</span><kbd>I</kbd>' : '<span class="fdIc">▶</span><span class="fdTx">정보</span><kbd>I</kbd>';
    b.setAttribute('aria-expanded', String(drawerOpen));
    b.setAttribute('aria-label', drawerOpen ? '정보 창 닫기' : '정보 창 열기');
    delete b.dataset.tip;   // v0.27.2 a text button: no tip
  }
  // open or close the drawer (desktop only); a rail button passes the panel to scroll to and light up
  function setDrawer(on, panel) {
    drawerOpen = !!on && isDesk();
    applyDrawer();
    hideTip();
    const el = drawerOpen && panel ? $(panel === 'relicRow' ? 'drawerShop' : panel) : null;
    if (el) {
      el.scrollIntoView({ block: 'nearest' });
      el.classList.remove('railHit');
      void el.offsetWidth;
      el.classList.add('railHit');
      setTimeout(function () { el.classList.remove('railHit'); }, 1300);
    }
  }
  if ($('sideFold')) $('sideFold').addEventListener('click', function () { setDrawer(!drawerOpen); });
  // a press anywhere but the drawer and the rail closes the drawer, and still does what it pressed
  document.addEventListener('pointerdown', function (e) {
    if (!drawerOpen) return;
    const t = e.target;
    if (t && t.closest && t.closest('#sideDrawer, #side')) return;
    setDrawer(false);
  }, true);
  if (DESK) {
    // v0.18 render again too: the picked piece is a chip on desktop and a card below it
    const onDesk = function () { placeSide(); if (S && A) render(); fitZoom(); };
    if (DESK.addEventListener) DESK.addEventListener('change', onDesk); else if (DESK.addListener) DESK.addListener(onDesk);
    // and on resize: a size change does not always send the media 'change' event (seen with an emulated viewport), and then the
    // shop row and the floating card would stay in their desktop places below 1180px
    window.addEventListener('resize', function () { if (isDesk() !== deskNow) onDesk(); });
  }
  try { localStorage.removeItem('i3a.sideFold'); } catch (e) { /* v0.15 kept the fold here; nothing is kept now */ }
  placeSide();
  applyDrawer();
  fitZoom();
  // v0.17 once more after the page and its fonts settle: the first pass can see #main a few px taller, and with no lane left a
  // wheel bigger than the board shows (662 against 657 at 1850x1030)
  window.addEventListener('load', fitZoom);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(fitZoom);
  // v0.11 top-bar pop-ups (기록, 설정): a click outside closes them, and so does Esc
  function closePops(except) {
    let n = 0;
    document.querySelectorAll('details.pop[open]').forEach(function (d) { if (d !== except) { d.open = false; n++; } });
    return n;
  }
  document.addEventListener('click', function (e) {
    const t = e.target;
    // v0.27.2 the × in a pop-up closes it
    if (t && t.closest && t.closest('.popX')) { closePops(null); return; }
    closePops(t && t.closest ? t.closest('details.pop') : null);
  });
  // the win show: any click skips it (and still does what it clicked); the spin button decides itself in doSpin
  document.addEventListener('mousedown', function (e) {
    if (e.button !== 0 || !show) return;
    if (e.target.closest && e.target.closest('#spinBtn, #soundBtn')) return;
    endShow(true);
  }, true);
  // ---------- v0.87.49 (T-1211-26) the player's settings pop-up: the art lead's A-1211-16 draft (admin "이대로 넣기"),
  // docs/art-settings-1211.md, settings.css. The gear (the top row's one button), the title's 설정 and Esc with nothing else
  // open bring it up on a darkened room. Music, effects, sound, shake and 연출 줄이기 (= 화려한 당첨 연출 off) write through
  // the drawer's own inputs (buildSettings, hidden without ?dev=1), so each keeps one handler and the drawer shows the same.
  // While it is open no key reaches the game: M still turns the sound, Tab goes round its buttons, Esc closes.
  function stBuild() {
    document.body.classList.toggle('stDev', DEV);
    const sl = function (id, w) {
      return '<b>' + w + '</b><input class="stSl" id="' + id + '" type="range" min="0" max="100" step="1" aria-label="' + w + '"><output id="' + id + '_n"></output>';
    };
    const sw = function (id, w) { return '<b>' + w + '</b><button type="button" class="stSw" id="' + id + '" role="switch" aria-checked="false" aria-label="' + w + '"></button>'; };
    let rows = '';
    if (FX) rows = (MUSIC ? sl('stMusic', '음악') : '') + sl('stFx', '효과음') + sw('stSnd', '소리') + '<i class="stLine"></i>' +
      sw('stShake', '화면 흔들림') + sw('stCalm', '연출 줄이기');
    // v0.87.53 the opening comic once more (src/comic.js): 처음 이야기 [다시 보기]
    const CM = window.I3COMIC && D.SCREEN.comic;
    if (CM) rows += '<i class="stLine"></i><b>' + esc(CM.label) + '</b><button type="button" class="stB sm" id="stComic" aria-label="' + esc(CM.again) + '">다시 보기</button>';
    // v0.87.61 (T-1211-29b, docs/tutorial-plan.md 7 · 10-1) the hint bands again, off, and the tutorial board on the next run
    const TU = window.I3TUT && D.TUT && D.TUT.ui;
    if (TU) rows += '<i class="stLine"></i><b>안내</b><button type="button" class="stB sm" id="stTutAgain" aria-label="' + esc(TU.again) + '">다시 보기</button>' +
      sw('stTutOff', TU.off) + '<b>튜토리얼</b><button type="button" class="stB sm" id="stTutRedo" aria-label="' + esc(TU.redo) + '">다시 하기</button>';
    const back = document.createElement('div');
    back.id = 'stBack';
    back.innerHTML = '<div id="stWin" role="dialog" aria-modal="true" aria-labelledby="stHead">' +
      '<button type="button" class="stX" id="stX" aria-label="닫기">×</button><b class="stHead" id="stHead">설정</b>' +
      '<div class="stRows">' + rows + '</div>' +
      '<div class="stBtns stInRun"><button type="button" class="stB" id="stLog"><i class="iLog"></i>기록</button>' +
      '<button type="button" class="stB" id="stHelp"><i class="iHelp"></i>도움말</button></div>' +
      '<div class="stFoot"><button type="button" class="stB quiet stInRun" id="stTitle">' + esc(D.SCREEN.toTitle[0]) + '</button>' +
      '<button type="button" class="stGo" id="stGo">계속하기</button></div></div>' +
      '<div id="stAsk" role="alertdialog" aria-modal="true" aria-labelledby="stAskQ"><p id="stAskQ">타이틀로 갈까요?</p>' +
      '<small>지금 판은 여기서 접혀요.</small><div class="stBtns"><button type="button" class="stB" id="stAskGo">나가기</button>' +
      '<button type="button" class="stB" id="stAskNo">계속하기</button></div></div>';
    document.body.appendChild(back);
    // a value goes into the drawer's input, whose own handler applies it (and keeps it in this browser)
    const pass = function (id, v) {
      const d = $(id);
      if (!d) return;
      if (d.type === 'range') d.value = v; else d.checked = v;
      d.dispatchEvent(new Event(d.type === 'range' ? 'input' : 'change'));
    };
    [['stMusic', 's_music'], ['stFx', 's_fxvol']].forEach(function (p) {
      const s = $(p[0]);
      if (!s) return;
      s.addEventListener('input', function () { stSl(p[0], +this.value); pass(p[1], this.value); });
      s.addEventListener('pointerdown', function () { this.classList.add('drag'); });
      ['pointerup', 'pointercancel', 'blur'].forEach(function (t) { s.addEventListener(t, function () { s.classList.remove('drag'); }); });
    });
    if (FX) {
      $('stSnd').addEventListener('click', function () { setSound(!FX.opt.sound); });
      $('stShake').addEventListener('click', function () { pass('s_shk', !FX.opt.shake); stPull(); });
      $('stCalm').addEventListener('click', function () { pass('s_rich', !FX.opt.rich); stPull(); });
    }
    $('stX').addEventListener('click', stClose);
    $('stGo').addEventListener('click', stClose);
    back.addEventListener('click', function (e) { if (e.target === back) { if (back.classList.contains('ask')) stAsk(false); else stClose(); } });
    // 기록 and 도움말: the pop-up shuts and the old ones open (after this click, which closes the top row's pop-ups)
    $('stLog').addEventListener('click', function () { stClose(); setTimeout(function () { if ($('logPop')) $('logPop').open = true; }, 0); });
    $('stHelp').addEventListener('click', function () { stClose(); setTimeout(function () { setHelp(true, true); }, 0); });
    $('stTitle').addEventListener('click', toTitleBtn);
    // the comic from the start, over whatever screen is up (no new game, not marked as seen again)
    if ($('stComic')) $('stComic').addEventListener('click', function () { stClose(); if (!I3COMIC.playing()) I3COMIC.play({ replay: true }); });
    if ($('stTutAgain')) {
      $('stTutAgain').addEventListener('click', function () { TUT('reset'); toast('안내를 처음부터 다시 띄울게'); });
      $('stTutOff').addEventListener('click', function () { TUT('off', TUT('off') !== true); stPull(); });
      $('stTutRedo').addEventListener('click', function () { TUT('board', 'redo'); toast('새 판을 시작하면 튜토리얼부터 해'); });
    }
    $('stAskNo').addEventListener('click', function () { stAsk(false); });
    $('stAskGo').addEventListener('click', function () { stClose(); if (!scrMove && scr === 'game') openTitle('game'); });
    // ?dev=1: a dashed '개발용' tag left of the gear opens the old drawer (or shuts it)
    if (DEV && $('tools') && $('settings')) {
      const tag = document.createElement('button');
      tag.id = 'stDevTag';
      tag.type = 'button';
      tag.textContent = '개발용';
      $('tools').insertBefore(tag, $('settings'));
      tag.addEventListener('click', function () { const was = $('settings').open; setTimeout(function () { $('settings').open = !was; }, 0); });
    }
  }
  function stSl(id, v) { const s = $(id); if (!s) return; s.value = v; s.style.setProperty('--v', v + '%'); $(id + '_n').textContent = v; }
  function stSw(id, on) { const b = $(id); if (b) b.setAttribute('aria-checked', on ? 'true' : 'false'); }
  function stPull() {   // the pop-up shows the values in use
    if (!FX) return;
    if (MUSIC) stSl('stMusic', Math.round(MUSIC.volume() * 100));
    stSl('stFx', Math.round(FX.opt.volume * 100));
    stSw('stSnd', FX.opt.sound); stSw('stShake', FX.opt.shake); stSw('stCalm', !FX.opt.rich);
    if ($('stTutOff')) stSw('stTutOff', TUT('off') === true);
  }
  function stOpen(mode) {
    const back = $('stBack');
    if (!back || scrMove) return;
    stMode = mode === 'title' ? 'title' : 'game';
    hideTip();
    if (helpOpen) setHelp(false);
    closePops(null);
    stPull();
    back.classList.toggle('title', stMode === 'title');
    back.classList.remove('ask');
    $('stGo').textContent = stMode === 'title' ? '닫기' : '계속하기';
    if (FX && !back.classList.contains('on')) FX.play('open');   // v0.87.54 (T-1211-27 A3)
    back.classList.add('on');
    setTimeout(function () { if (stMode) $('stGo').focus({ preventScroll: true }); }, 0);
  }
  function stClose() {
    const back = $('stBack');
    if (back && FX && back.classList.contains('on')) FX.play('close');   // v0.87.54 (T-1211-27 A3)
    if (back) back.classList.remove('on', 'ask');
    stMode = '';
  }
  function stAsk(on) {   // back to the title asks once, in a small window over the pop-up
    const back = $('stBack');
    if (!back) return;
    back.classList.toggle('ask', !!on);
    const f = $(on ? 'stAskNo' : 'stGo');
    if (f) f.focus({ preventScroll: true });
  }
  // the gear opens the pop-up, not the drawer (before the page's own click handlers)
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest || !e.target.closest('#settings > summary')) return;
    e.preventDefault();
    stOpen(scr === 'game' ? 'game' : 'title');
  }, true);
  // its keys, first of all (before the show's skip below and the table's keys)
  window.addEventListener('keydown', function (e) {
    if (!stMode) return;
    e.stopImmediatePropagation();
    if (e.ctrlKey || e.metaKey || e.altKey) return;
    const back = $('stBack'), ask = back.classList.contains('ask');
    if (e.key === 'Escape') { e.preventDefault(); if (ask) stAsk(false); else stClose(); return; }
    if (e.code === 'KeyM') { e.preventDefault(); if (!e.repeat && FX) setSound(!FX.opt.sound); return; }
    if (e.key === 'Tab') {   // round the open window's own buttons
      e.preventDefault();
      const f = Array.prototype.filter.call((ask ? $('stAsk') : $('stWin')).querySelectorAll('button, input'), function (x) { return !!x.offsetParent && !x.disabled; });
      if (!f.length) return;
      const i = f.indexOf(document.activeElement), n = f.length;
      f[i < 0 ? 0 : (i + (e.shiftKey ? n - 1 : 1)) % n].focus({ preventScroll: true });
      return;
    }
    const onSl = e.target && e.target.classList && e.target.classList.contains('stSl');
    if (e.key === 'Enter' || e.key === ' ' || (onSl && /^(Arrow|Home|End|Page)/.test(e.key))) return;
    e.preventDefault();
  }, true);
  // any key but Space (doSpin) and M (sound) skips the show and is used up, so Enter cannot close the round box at once
  window.addEventListener('keydown', function (e) {
    if (!show || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.code === 'KeyM' || e.code === 'Space') return;
    if (e.key === 'Shift' || e.key === 'Control' || e.key === 'Alt' || e.key === 'Meta') return;
    endShow(true);
    e.preventDefault();
    e.stopPropagation();
  }, true);
  // v0.28 keys: Space spins; 1..9 pick a die in the tray, 1..3 a card in the card box; R new cards (needs a coin);
  // E takes the picked die off, X takes them all off; Enter starts a new game after the end; Esc lets go of the pick.
  // v0.27.1 the settlement box: Enter or Space opens the card pick; 1..3 and R work in the card pick box only
  document.addEventListener('keydown', function (e) {
    const tag = e.target && e.target.tagName;
    if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.code === 'KeyM') { if (FX) setSound(!FX.opt.sound); return; }
    if (e.key === 'Escape' && helpOpen) { setHelp(false); return; }   // v0.16 the help closes first
    if (!S) return;
    // v0.86.0 the title and the select screen have their own keys (src/flow.js); none at all while a screen changes
    if (scr !== 'game' || scrMove) { scrKey(e); return; }
    const ovOpen = !$('overlay').hidden, ovK = ovOpen ? $('overlay').dataset.kind : '';
    if (e.code === 'Space') { e.preventDefault(); if (ovK === 'settle') toPick(); else if (!ovOpen) doSpin(); return; }
    if (e.key === 'Enter') {
      if (busy) return;
      if (ovK === 'settle') { e.preventDefault(); toPick(); return; }
      if (ovK === 'shop') { e.preventDefault(); shopLeave(); return; }   // v0.77 나가기
      if (S.phase === 'over' || S.phase === 'cleared') { e.preventDefault(); newRun(); }
      return;
    }
    if (e.key === 'Escape') {
      if (closePops(null)) return;
      if (S.phase === 'shop' && shopCellCancel()) return;   // v0.77 칸 없애기 waiting for a cell: back to the counter
      if (moreOpen && !ovOpen) { setMore(false); return; }   // v0.20.2 the cheat panel
      if (drawerOpen && !ovOpen) { setDrawer(false); return; }   // v0.15.1 the info drawer closes first
      if (ovOpen) return;
      if (selId) { selId = 0; render(); return; }
      stOpen('game');   // v0.87.49 (T-1211-26) nothing else to close: the settings pop-up
      return;
    }
    if (/^[1-9]$/.test(e.key)) {
      const i = Number(e.key) - 1;
      if (S.phase === 'pick') { if (ovK === 'card') pickCardUI(i); return; }
      if (S.phase === 'shop') { if (ovK === 'shop' && D.SHOP[i]) shopPick(D.SHOP[i].id); return; }   // v0.77 the four goods
      if (ovOpen) return;
      if (S.bag[i]) pickPiece(S.bag[i].id);
      return;
    }
    if (e.code === 'KeyR') { if (S.phase === 'pick' && ovK === 'card') rerollUI(); else if (!ovOpen && S.phase === 'place') doRerollDice(); return; }   // v0.54
    if (e.code === 'KeyG') { if (S.phase === 'pick' && ovK === 'card') skipUI(); return; }   // v0.76 용돈
    if (ovOpen) return;
    if (e.code === 'KeyI') { if (isDesk()) setDrawer(!drawerOpen); return; }   // v0.15.1 open or close the info drawer
    if (e.code === 'KeyH') { setHelp(!helpOpen, true); return; }   // v0.16 the help, pinned
    if (e.code === 'KeyE') { if (selId) doRemove(selId); }
    else if (e.code === 'KeyX') doClear();
    else if (e.code === 'KeyF') doFlip(selId);   // v0.30 리라 동전 뒤집기 (other characters: nothing)
  });
  $('spinBtn').addEventListener('click', doSpin);
  // v0.20.1 cheats: Shift + 당첨 lands on the cell that pays most. v0.28: chMove = 겹침, chCheck = 잭팟, chMate = 겹친 잭팟
  $('chMoney').addEventListener('click', cheatMoney);
  $('chWin').addEventListener('click', function (e) { cheatSpin('win', e.shiftKey); });
  $('chMiss').addEventListener('click', function () { cheatSpin('miss'); });
  if ($('chMove')) $('chMove').addEventListener('click', function () { cheatSpin('stack'); });
  if ($('chCheck')) $('chCheck').addEventListener('click', function () { cheatJack(false); });
  // v0.20.2 the 치트 + tag opens the more panel (Esc or the tag again closes it)
  $('chMore').addEventListener('click', function () { setMore(!moreOpen); });
  $('chSpin').addEventListener('click', cheatSpinPlus);
  $('chEnd').addEventListener('click', function () { cheatEnd(); });
  if ($('chMate')) $('chMate').addEventListener('click', function () { cheatJack(true); });
  // v0.76 the special cells
  [['chGold', 'gold'], ['chCoin', 'coin'], ['chRe', 're'], ['chSj', 'sj']].forEach(function (p) {
    const b = $(p[0]);
    if (b) b.addEventListener('click', function () { cheatCellSpin(p[1]); });
  });
  renderCheat();
  if (FX && $('tools')) {   // sound on/off in the top bar (M does the same)
    const sb = document.createElement('button');
    sb.id = 'soundBtn';
    sb.type = 'button';
    $('tools').insertBefore(sb, $('helpBtn') && $('helpBtn').parentNode === $('tools') ? $('helpBtn') : null);   // v0.27.3 the ? stays last
    sb.addEventListener('click', function () { setSound(!FX.opt.sound); });
    setSound(FX.opt.sound);
  }

  // v0.23.3 idle (4-2): 15 s with no click, key or wheel while a day is in play and nothing else is on screen -> Odel
  // says idle (now and then a fourth-wall line instead), once a day. A hidden tab does not count.
  const IDLE_MS = 15000;
  let idleAt = Date.now();
  ['pointerdown', 'keydown', 'wheel'].forEach(function (t) {
    window.addEventListener(t, function () { idleAt = Date.now(); }, { capture: true, passive: true });
  });
  setInterval(function () {
    const now = Date.now();
    if (!S || !run || (S.phase !== 'play' && S.phase !== 'place') || busy || show || picking || stMode || (window.I3COMIC && I3COMIC.playing()) || !$('overlay').hidden || document.hidden ||
        run.idleDay === S.round) { idleAt = now; return; }
    if (now - idleAt < IDLE_MS) return;
    run.idleDay = S.round; idleAt = now;
    if (!wallSay(D.NPC.wall.idle, null, 1, 'spite')) exchange('idle', null, 1, 'idle', 0.8);
  }, 1000);
  buildBoard();
  buildWheel();
  wheelArt();   // v0.59 the rim and the hub fitted to the board (a moment after the first paint: the drawn look till then)
  buildSettings();
  stBuild();   // v0.87.49 the player's settings pop-up
  // v0.87.49 입체 판 is no longer the player's to turn off: one turned off in this browser comes back (the drawer under ?dev=1
  // still turns it off)
  if (!DEV && B3D && !B3D.want && window.WebGLRenderingContext) { B3D.enable(true); clipWedges(); placeHub(); }
  start({});
  bootTitle();   // v0.12: every run starts with the character pick. v0.86.0 the title first, then the select screen

  // for checking in the browser console
  // ---------- v0.87.71 (T-1216-01, docs/tutorial-plan.md 11, docs/tutorial-v2/steps.json) the tutorial's second edition. The first
  // run goes title -> comic -> straight here (no one is picked yet: the guest is the nameless one's black shape from the comic),
  // then the select screen, then the real run. Every scene shows what to do with light, never with words alone: the room dims
  // (#tbShade, a hole cut round each target), a ring breathes on what to press, a ghost of the thing slides once to where it
  // goes (#tbGhost), the band (src/tutorial.js step) stands beside it, and nothing else works (tbGuard). The scenes:
  // 0 enter · 1 env (press the money: Odel throws the dice) · 2 pick the 1 die · 3 place it · 4 pick the 6 die, place it, the
  // covered cells' pay · 5 spin · 6 the win (watch) · 7 the jackpot cell (press) · 8 the wish (다 걸기) · 9 the wish spin (no
  // music) · 10 the loss, the lights go out one by one · 11 the offer, the head, the hand at the hat, all lights cut ·
  // (black ~2.4 s, four sounds) · 12 the select screen lights straight from it · 13 (the first real run) the lights, the voucher
  // on the empty hook, appraiseBy, the deal. 건너뛰기 (1 ~ 9) goes to 11. Not in Odel's memo (no greet, no sit). (tb: near talk)
  // Left out on purpose: the board's close-up (zoomTo) on the jackpot cell. The ball's own spin camera stays.
  const TB_DICE = [1, 6, 3, 4];
  const TB_FB = { tutPick: '하나 골라 보세요. 눈 하나짜리가 좋겠네요.', tutPlace: '저기 빛나는 칸에 올려 두세요.',
    tutCover: '눈만큼 칸에 베팅해요. 넓게 걸수록 칩은 적어요.', tutSpin: '이제 돌려 보세요. 돌리고 나면 못 옮겨요.',
    tutWin: '베팅한 칸에 서면 칸에 적힌 만큼 칩을 드려요.' };
  function tbL(k, i) { const v = D.NPC.tut && D.NPC.tut[k], x = Array.isArray(v) ? v[i || 0] : v; return x || (i ? '' : TB_FB[k] || ''); }
  // v0.87.81 (admin 12-16) a scene's lines as bubbles one after another: every entry of the key from..to (tbSeq times each one by its length)
  function tbSeqOf(k, from, to) {
    const v = D.NPC.tut && D.NPC.tut[k];
    let a = Array.isArray(v) ? v : v ? [v] : [];
    if (!a.length && TB_FB[k]) a = [TB_FB[k]];
    return a.slice(from || 0, to).map(function (l) { return ['npc', k, l]; });
  }
  function tbLater(ms, f) { const me = tb; if (me) me.t.push(setTimeout(function () { if (tb === me) f(); }, ms)); }
  // a target (an element, a selector, a cell number, a rect, or a function giving one) as a window rect
  function tbRectOf(g) {
    try { if (typeof g === 'function') g = g(); } catch (e) { g = null; }
    if (g === null || g === undefined) return null;
    if (typeof g === 'number') return tbCellRect(g);
    if (typeof g === 'string') g = document.querySelector(g);
    if (g && g.getBoundingClientRect) {
      const r = g.getBoundingClientRect();
      return r.width > 1 && r.height > 1 ? { x: r.left, y: r.top, w: r.width, h: r.height, br: parseFloat(getComputedStyle(g).borderTopLeftRadius) || 0 } : null;
    }
    if (g && Number.isFinite(g.x) && Number.isFinite(g.y)) return { x: g.x, y: g.y, w: g.w || 1, h: g.h || 1, soft: g.soft };
    return null;
  }
  // v0.87.77 a wheel cell as one rect in window px: the whole wedge, from the pockets out to the number ring (the jewel stands
  // out there), not the point tutorial.js cellAt gives (a spot of the rim, and wrong once #boardWrap is scaled: the board's
  // offsets are not scaled in it). The scale of the wrap (the close-up) is read from the wrap itself
  function tbCellRect(sq) {
    const B = window.I3B3D, b = $('board'), w = $('boardWrap');
    if (!b || !w) return null;
    const wr = w.getBoundingClientRect();
    if (!(B && B.on && B.bp && B.bp(0, 0, 0))) return wr.width > 1 ? { x: wr.left, y: wr.top, w: wr.width, h: wr.height, br: '50%' } : null;
    const g = B.geo, n = g.n || 12, step = 2 * Math.PI / n, t = sq * step + g.rot * Math.PI / 180;
    const s0 = b.offsetWidth / 100, sc = w.offsetWidth ? wr.width / w.offsetWidth : 1;
    const r0 = (g.rRim || 20) + 3, r1 = g.lip + (CV5 ? CV5_NUM[1] : 8.6);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    [r0, (r0 + r1) / 2, r1].forEach(function (r) {
      [-0.4, 0, 0.4].forEach(function (a) {
        const u = t + a * step, p = B.bp(r * Math.sin(u), -r * Math.cos(u), r < g.lip ? 0 : (B.rimZ ? B.rimZ(r) : 0));
        if (!p) return;
        const x = wr.left + (b.offsetLeft + p[0] * s0) * sc, y = wr.top + (b.offsetTop + p[1] * s0) * sc;
        x0 = Math.min(x0, x); y0 = Math.min(y0, y); x1 = Math.max(x1, x); y1 = Math.max(y1, y);
      });
    });
    return x1 > x0 ? { x: x0, y: y0, w: x1 - x0, h: y1 - y0, br: '50%' } : null;
  }
  // v0.87.73 the close-up (tbZoomIn) scales the whole page, and the tutorial's own layers live in it: a target's rect is read in
  // window px, so tbLR gives it back in the page's own px (the scale and the point it is about, tb.zo, are known exactly)
  function tbMat() {
    const t = tb && tb.zo ? getComputedStyle(document.body).transform : 'none';
    if (!t || t === 'none') return null;
    const m = new DOMMatrixReadOnly(t);
    return m.a ? { a: m.a, e: m.e, f: m.f, ox: tb.zo.x, oy: tb.zo.y } : null;
  }
  function tbLR(g) {
    const r = tbRectOf(g), m = tbMat();
    if (!r || !m) return r;
    return { x: (r.x - m.ox - m.e) / m.a + m.ox, y: (r.y - m.oy - m.f) / m.a + m.oy, w: r.w / m.a, h: r.h / m.a, br: r.br, soft: r.soft };
  }
  function tbAt(g) { return function () { return tbLR(g); }; }
  function tbZoomReset() {
    const b = document.body, w = $('boardWrap');
    b.style.transition = ''; b.style.transform = ''; b.style.transformOrigin = '';
    if (w && tb && tb.zw) { w.style.transition = ''; w.style.transform = ''; w.style.transformOrigin = ''; }
    if (tb) { tb.zo = null; tb.zw = false; }
  }
  // v0.87.77 the close-up on the wheel only: #boardWrap grows k times about the cell sq (the cell stays where it is, the dealer,
  // the tray and the speaking figures stay put)
  function tbZoomWheel(sq, k) {
    if (!tb || !anim || REDUCE) return;
    tbZoomReset();
    const w = $('boardWrap'), r = tbRectOf(sq);
    if (!w || !r) return;
    const wr = w.getBoundingClientRect();
    tb.zw = true;
    w.style.transformOrigin = (r.x + r.w / 2 - wr.left) + 'px ' + (r.y + r.h / 2 - wr.top) + 'px';
    w.style.transition = 'none'; w.style.transform = 'scale(1)';
    void w.offsetWidth;
    w.style.transition = 'transform .5s cubic-bezier(.3, .7, .4, 1)'; w.style.transform = 'scale(' + k + ')';
  }
  // the page grows k times about the middle of g (0.5 s); tbZoomOut brings it back. Not with less motion
  function tbZoomIn(g, k, pin) {
    if (!tb || !anim || REDUCE) return;
    tbZoomReset();
    const r = tbRectOf(g), b = document.body;
    if (!r) return;
    // the room is narrower than the window (1152 of 1280, 64 px each side): about a point too near an edge the scaled room would
    // not reach that side, and the empty strip shows. The point is held where the scaled room still covers the window (the
    // room's edges L / R, k * (L - o) + o <= 0 and k * (R - o) + o >= W, the same up and down)
    const rm = $('b3Room'), rr = rm && rm.getBoundingClientRect(), W = window.innerWidth, H = window.innerHeight;
    const fit = function (o, L, R, size) {
      const lo = L > 0 ? k * L / (k - 1) : 0, hi = R < size ? (k * R - size) / (k - 1) : size;
      return lo > hi ? (lo + hi) / 2 : Math.min(hi, Math.max(lo, o));
    };
    const room = rr && rr.width > 200 ? rr : { left: 0, right: W, top: 0, bottom: H };
    tb.zo = { x: fit(r.x + r.w / 2, room.left, room.right, W), y: pin ? H : fit(r.y + r.h / 2, room.top, room.bottom, H) };
    b.style.transformOrigin = tb.zo.x + 'px ' + tb.zo.y + 'px';
    b.style.transition = 'none'; b.style.transform = 'scale(1)';
    void b.offsetWidth;
    b.style.transition = 'transform .5s cubic-bezier(.3, .7, .4, 1)'; b.style.transform = 'scale(' + k + ')';
  }
  function tbZoomOut() {
    if (!tb || !(tb.zo || tb.zw)) return;
    const z = tb.zo, zw = tb.zw, w = $('boardWrap'), e = zw ? w : document.body;
    e.style.transition = 'transform .5s cubic-bezier(.3, .7, .4, 1)'; e.style.transform = 'scale(1)';
    tb.zout = true;
    tbLater(650, function () { if (tb.zo === z && tb.zw === zw) { tbZoomReset(); tb.zout = false; } });
  }
  // a band of the board (tutorial.js step) once the close-up has settled (the band reads its target's rect when it opens)
  // v0.87.83 (admin 12-16, plan A) the board has no band any more: the bubble stands beside what is lit (tbAimOf) and the lit
  // target with its breathing ring says what to press (v0.87.87: no to-do row in the bubble either)
  // what Odel's bubble points at in each scene, as a rect in the page's px (bubble.js places the bubble and its tail from it)
  function tbAimOf() {
    if (!tb || tb.black || !S) return null;
    const st = tb.step;
    const g = st === 'pick' ? tbCard(tbDie(1)) : st === 'place' || st === 'win' ? tb.c1 : st === 'pick6' ? tbCard(tbDie(6)) : st === 'place6' || st === 'amounts' ? tb.c6
      : st === 'spin' || st === 'wishSpin' ? '#spinBtn' : st === 'jack' ? S.jack : st === 'wish' ? '#tbAllIn' : null;
    const r = g === null || g === undefined ? null : tbLR(g);
    if (!r) return null;
    const avoid = (tb.focus || []).map(tbLR).filter(Boolean).filter(function (a) { return Math.abs(a.x - r.x) > 2 || Math.abs(a.y - r.y) > 2; });
    return { r: r, avoid: avoid };
  }
  function tbCard(p) { return function () { const i = S ? S.bag.indexOf(p) : -1; return i < 0 ? null : $('shop').querySelector('.dieCard[data-i="' + i + '"]'); }; }
  function tbDie(f) { return S && S.bag.filter(function (p) { return p.f === f; })[0]; }
  function tbGuestEl() { return $('tbGuestImg'); }
  // the hat brim of the guest's picture (art/e/comic/guest_sil.webp, 683 x 1024 as the stands: contain, bottom middle; the brim 195 ~ 441 across, 195 ~ 285 down)
  function tbHat() {
    const g = tbGuestEl(), r = g && g.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = Math.min(r.width / 683, r.height / 1024), ox = r.left + (r.width - 683 * k) / 2, oy = r.bottom - 1024 * k;
    return { x: ox + 190 * k, y: oy + 195 * k, w: 260 * k, h: 90 * k };
  }
  // v0.87.77 the light on the guest: the silhouette from hat to foot (the picture's box is wider and taller than it), softly
  function tbGuestLight() {
    const g = tbGuestEl(), r = g && g.getBoundingClientRect();
    if (!r || !r.width) return null;
    const k = Math.min(r.width / 683, r.height / 1024), ox = r.left + (r.width - 683 * k) / 2, oy = r.bottom - 1024 * k;
    return { x: ox + 150 * k, y: oy + 170 * k, w: 380 * k, h: 840 * k, soft: 1.1 };
  }
  function tbMk() {
    ['tbShade', 'tbGhost', 'tbCone'].forEach(function (id) { if (!$(id)) { const d = document.createElement('div'); d.id = id; d.setAttribute('aria-hidden', 'true'); document.body.appendChild(d); } });
  }
  // the dark with soft spots: every target of tb.focus is lit by an ellipse that fades out at its edge (a mask of radial
  // gradients, one for each; no frame), the rest dimmed tb.dim. Only what is to be pressed (tb.allow) gets a ring that breathes,
  // in its own shape (a button, a card, a cell's ellipse). tb.cone: a narrow beam from above onto the guest.
  // Called by the 250 ms look, a scene change and a resize
  function tbLayout() {
    const sh = $('tbShade');
    if (!tb || !sh) return;
    const k = tb.k || 1, rs = (tb.focus || []).map(tbLR).filter(Boolean);
    const mask = rs.length ? rs.map(function (r) {
      const f = r.soft || 1.8, rx = (r.w / 2 * f + (r.soft ? 8 : 24)) * k, ry = (r.h / 2 * f + (r.soft ? 8 : 24)) * k;
      return 'radial-gradient(ellipse ' + rx.toFixed(1) + 'px ' + ry.toFixed(1) + 'px at ' + (r.x + r.w / 2).toFixed(1) + 'px ' + (r.y + r.h / 2).toFixed(1) + 'px, transparent 70%, #000 100%)';
    }).join(',') : 'none';
    const sig = rs.map(function (r) { return Math.round(r.x / 16) + ',' + Math.round(r.y / 16) + ',' + Math.round(r.w / 16); }).join(';');
    if (sig !== tb.sig && !tb.tween && tb.sig !== undefined && tb.focus) {   // the spots change: a short dip, so they do not jump
      sh.style.transition = 'opacity .1s'; sh.style.opacity = '.4';
      requestAnimationFrame(function () { sh.style.transition = 'opacity .4s'; sh.style.opacity = '1'; });
    } else sh.style.opacity = tb.focus ? '1' : '0';
    tb.sig = sig;
    sh.style.webkitMaskImage = sh.style.maskImage = mask;
    sh.style.webkitMaskComposite = 'source-in'; sh.style.maskComposite = 'intersect';
    sh.style.background = 'rgba(6, 2, 10, ' + (tb.dim === undefined ? 0.7 : tb.dim) + ')';
    const rings = tb.rings || (tb.rings = []), want = (tb.ring !== false && tb.allow ? tb.allow : []).map(tbLR).filter(Boolean);
    while (rings.length < want.length) { const e = document.createElement('i'); e.className = 'tbRing'; e.setAttribute('aria-hidden', 'true'); document.body.appendChild(e); rings.push(e); }
    while (rings.length > want.length) rings.pop().remove();
    rings.forEach(function (e, i) {
      const r = want[i], pad = 6;
      e.style.left = (r.x - pad) + 'px'; e.style.top = (r.y - pad) + 'px'; e.style.width = (r.w + pad * 2) + 'px'; e.style.height = (r.h + pad * 2) + 'px';
      e.style.borderRadius = r.br === '50%' ? '50%' : ((r.br || 0) + pad) + 'px';
    });
    const cn = $('tbCone'), gl = tb.cone ? tbLR(tbGuestLight) : null;
    document.body.classList.toggle('tbGuestLit', !!gl);
    if (cn) {
      if (gl) {
        const w = Math.max(gl.w * 1.7, 240), h = gl.y + gl.h + 10;
        cn.style.left = (gl.x + gl.w / 2 - w / 2) + 'px'; cn.style.top = '0px'; cn.style.width = w + 'px'; cn.style.height = h + 'px';
      }
      cn.style.opacity = gl ? String(0.62 * (tb.coneA === undefined ? 1 : tb.coneA)) : '0';
    }
  }
  // the follow-me light: a ghost of from slides once to where it goes, then fades
  function tbGhost(from, to, ms) {
    const g = $('tbGhost'), a0 = tbLR(from), b0 = tbLR(to);
    if (!g || !a0 || !b0) return;
    // a small round light, from the middle of the one to the middle of the other (not a box the size of what it leaves)
    const orb = function (r) { const c = Math.min(64, Math.max(36, Math.min(r.w, r.h))); return { x: r.x + r.w / 2 - c / 2, y: r.y + r.h / 2 - c / 2, w: c, h: c, br: '50%' }; };
    const a = orb(a0), b = orb(b0);
    ms = ms || 1100;
    const put = function (r) { g.style.left = r.x + 'px'; g.style.top = r.y + 'px'; g.style.width = r.w + 'px'; g.style.height = r.h + 'px'; };
    g.style.borderRadius = a.br === '50%' ? '50%' : (a.br || 10) + 'px';
    g.style.transition = 'none'; g.style.opacity = '0'; put(a);
    void g.offsetWidth;
    if (!anim || REDUCE) { g.style.opacity = '0'; return; }
    // v0.87.79 only while it moves: it fades in as it sets off and out as it arrives, never resting where it began
    g.style.transition = 'left ' + ms + 'ms ease-in-out, top ' + ms + 'ms ease-in-out, width ' + ms + 'ms, height ' + ms + 'ms, opacity .25s';
    g.style.opacity = '.8'; put(b);
    tbLater(Math.max(200, ms - 250), function () { g.style.transition = 'left ' + ms + 'ms, top ' + ms + 'ms, opacity .3s'; g.style.opacity = '0'; });
  }
  // a click or a key that is not the scene's own does nothing, and the ring on the thing to press pulses once
  function tbGuard(e) {
    if (!tb || !tb.lockOn || tb.black) return;
    const t = e.target;
    if (t && t.closest && t.closest('#tbSkip, #settings, #stBack, details.pop, #bagWin')) return;
    if (e.type === 'keydown') {
      if (e.ctrlKey || e.metaKey || e.altKey || /^(Escape|Tab|F\d+|Shift|Control|Alt|Meta)$/.test(e.key)) return;
      e.stopPropagation(); e.preventDefault();
      return;
    }
    const x = e.clientX, y = e.clientY;
    const hit = (tb.allow || []).some(function (g) { const r = tbRectOf(g); return r && x >= r.x - 8 && x <= r.x + r.w + 8 && y >= r.y - 8 && y <= r.y + r.h + 8; });
    if (hit) { if (e.type === 'pointerdown' && tb.press) { const f = tb.press; f(); } return; }
    e.stopPropagation(); e.preventDefault();
    if (e.type === 'pointerdown' && tb.rings) tb.rings.forEach(function (r) { restartClass(r, 'bad'); });
  }
  ['pointerdown', 'mousedown', 'mouseup', 'click', 'dblclick', 'touchstart', 'keydown'].forEach(function (ev) { document.addEventListener(ev, tbGuard, true); });
  window.addEventListener('resize', function () { if (tb) { tbLayout(); tbPlace(); } });
  // a line of the board's own (force: the run's other lines wait), and how long it stays
  // todo: the scene's to-do, the bubble's last row in bold (Odel's own bubbles only; the guest's carry none)
  function tbSay(who, key, line) {
    if (!line) return 0;
    hushAll();
    speak(who, key, null, 9, line, true);
    return Math.min(6500, Math.max(2600, 1400 + (line || '').length * 75));
  }
  // lines one after another (a click on the room moves on after half a second), then 'then'; todo goes on the last bubble
  // v0.87.84 onLast: called the moment the last bubble is up (the scene lights what is to be pressed only then, so a quick press
  // cannot skip the lines before it)
  function tbSeq(list, then, onLast) {
    let i = 0;
    const next = function () {
      if (!tb) return;
      clearTimeout(tb.seqT); tb.adv = null;
      if (i >= list.length) { if (then) then(); return; }
      const l = list[i++], ms = tbSay(l[0], l[1], l[2]);
      tb.adv = next; tb.advAt = Date.now() + 500;
      tb.seqT = setTimeout(next, ms);
      if (i >= list.length && onLast) { const f = onLast; onLast = null; f(); }
    };
    next();
  }
  document.addEventListener('pointerdown', function (e) {
    if (!tb || !tb.adv || tb.black || Date.now() < tb.advAt || (e.target.closest && e.target.closest('#tbSkip, #stBack, #settings'))) return;
    tb.adv();
  }, true);
  // where the dice go: a plain cell for the 1 die (never the jackpot), a run for the 6 die that touches neither it nor the jackpot
  function tbPlan() {
    const p1 = tbDie(1), p6 = tbDie(6), N = S.N, J = S.jack;
    let c1 = -1, c6 = -1;
    const front = [6, 7, 5, 8, 4, 9, 3, 10, 2, 11, 1, 0];   // from the cell nearest the player (7 / 8), out
    for (let ai = 0; ai < N && c1 < 0; ai++) {
      const a = front[ai] % N;
      if (a === J || S.cells[a]) continue;
      const cov = I3.coverWith(S, p1.id, a);
      if (!(J >= 0 && cov[J].length) && cov[a].length === 1) c1 = a;
    }
    if (c1 < 0) c1 = (J + 3) % N;
    p1.sq = c1;
    for (let pass = 0; pass < 2 && c6 < 0; pass++) {
      for (let b = 0; b < N && c6 < 0; b++) {
        const cov = I3.coverWith(S, p6.id, b), mine = [];
        for (let k = 0; k < N; k++) if (cov[k].indexOf(p6.id) >= 0) mine.push(k);
        if ((J >= 0 && cov[J].length) || mine.indexOf(c1) >= 0) continue;
        if (pass === 0 && mine.some(function (k) { return S.cells[k]; })) continue;
        c6 = b;
      }
    }
    p1.sq = -1; p1.at = 0;
    if (c6 < 0) c6 = (c1 + 6) % N;
    tb.c1 = c1; tb.c6 = c6; tb.aim = c1;
  }
  // the first run enters here (the comic's end, or the title when it has been seen): a plain game of four dice on the table
  function tbInit() {
    const keep = lastOpt && lastOpt.cfg;
    tbClear();
    tb = { step: 'enter', t: [], seqT: 0, adv: null, advAt: 0, lock: true, lockOn: true, allow: null, press: null, focus: null, rings: [],
      canPick: false, canCell: false, canSpin: false, aim: -1, held: false, skipped: false, c1: -1, c6: -1, black: false, dim: 0.7 };
    document.body.classList.add('tutBoard', 'tbNoDice', 'tbNoJack');
    if (STAND && STAND.plain) STAND.plain(true);   // Odel's moods without their stars and marks while it lasts
    tbMk();
    setScr('game');
    start({ cfg: keep, char: 'warden', deck: ['base', 'base', 'base', 'base'], dice: TB_DICE, tut: true }, true);
    clearTimeout(jackT);
    endRoll();
    if (STAND && STAND.sil) STAND.sil('me', true);   // no rest moves, no mood pictures, no lights on the nameless guest (head 12-16)
    const port = $('myPort'), g = document.createElement('i');   // the guest's black shape goes in the stand's own box (.pMove, as .pImg)
    g.id = 'tbGuestImg'; (port.querySelector('.pMove') || port).appendChild(g); port.classList.add('tutGuest');
    const T = D.TUT && D.TUT.ui, sk = document.createElement('button');
    sk.type = 'button'; sk.id = 'tbSkip'; sk.textContent = T ? T.skip : '건너뛰기';
    sk.addEventListener('click', tbSkip);
    const al = document.createElement('button');
    al.type = 'button'; al.id = 'tbAllIn'; al.hidden = true; al.textContent = T ? T.allIn : '올인';
    al.addEventListener('click', tbAllIn);
    document.body.appendChild(sk); document.body.appendChild(al);
    if (window.I3BUBBLE) window.I3BUBBLE.aim = tbAimOf;   // v0.87.83 Odel's bubble stands beside what is lit
    tbPlan();
    tbLater(80, tbPlace); tbLater(700, tbPlace);
    musicSync();
    render();
  }
  // the skip button by the tray's lower right corner, the beam over the guest
  function tbPlace() {
    const sk = $('tbSkip'), tr = ['shop', 'sinkBlock'].map(function (id) { const e = $(id); return e ? e.getBoundingClientRect() : null; })
      .filter(function (r) { return r && r.width; });
    if (sk && tr.length) {
      const rx = Math.max.apply(null, tr.map(function (r) { return r.right; })), by = Math.max.apply(null, tr.map(function (r) { return r.bottom; }));
      sk.style.left = (rx + 18) + 'px'; sk.style.top = (by - 34) + 'px'; sk.style.right = 'auto'; sk.style.bottom = 'auto';
    }
    const port = $('myPort'), beam = $('tutBeam');
    if (beam && port && !tb) {
      const pr = port.getBoundingClientRect(), bw = pr.width * 1.3;
      beam.style.cssText = 'left:' + (pr.left + pr.width * 0.5 - bw / 2) + 'px;top:0;width:' + bw + 'px;height:' + (pr.top + pr.height * 0.45) + 'px';
    }
  }
  // all off (a new start, the title, the select screen)
  function tbClear(keepLit) {
    const b = document.body.classList;
    b.remove('tutBoard', 'tbNoDice', 'tbNoJack', 'tbGuestLit', 'tbAllOn');
    if (window.I3BUBBLE) window.I3BUBBLE.aim = null;
    if (STAND && STAND.plain) STAND.plain(false);
    if (!keepLit && !mainDark) b.remove('tutLit', 'tutFade');
    if (!tb) return;
    tb.t.forEach(clearTimeout); clearTimeout(tb.seqT);
    if (tb.held) { TUT('hold', false); }
    TUT('stepEnd');
    if (tb.muted) { tb.muted = false; tbSoundBack(); }
    (tb.rings || []).forEach(function (e) { e.remove(); });
    tbZoomReset();
    ['tbSkip', 'tbAllIn', 'tbShade', 'tbGhost', 'tbCone', 'tbEnv'].forEach(function (id) { const e = $(id); if (e) e.remove(); });
    if (STAND && STAND.sil) STAND.sil('me', false);
    const port = $('myPort');
    if (port) { port.classList.remove('tutGuest'); const g = $('tbGuestImg'); if (g) g.remove(); }
    tb = null;
  }
  function tbSoundBack() { if (MUSIC) MUSIC.mute(!!(FX && FX.opt && FX.opt.sound === false)); }
  function tbHold() { if (tb && !tb.held) { tb.held = true; TUT('hold', true); } }
  // one scene: what it says, what is lit, what works, what it waits for
  function tbGo(step) {
    if (!tb) return;
    clearTimeout(tb.seqT);
    tb.step = step; tb.adv = null; tb.press = null; tb.allow = null; tb.canPick = tb.canCell = tb.canSpin = false;
    tb.lockOn = true; tb.ring = true; tb.dim = 0.72; tb.focus = null; tb.cone = false; tb.coneA = 1; tb.k = 1; tb.tween = false;
    tbZoomOut();
    TUT('stepEnd');
    const p1 = tbDie(1), p6 = tbDie(6), T = D.NPC.tut;
    switch (step) {
      case 'env': {   // 1: press the money
        const e = document.createElement('i');
        e.id = 'tbEnv'; document.body.appendChild(e);
        // v0.87.83 (A-1216-03) the stack of play notes art/e/ui/cash_stack.webp (480 x 246 art): 240 x 123 at 1280, its middle on the
        // frame's middle, 135 over the spin button's top (all scaled with the screen)
        const sb = $('spinBtn').getBoundingClientRect(), ks = Math.min(innerHeight / 400, innerWidth / 640) / 1.8;
        e.style.width = Math.round(240 * ks) + 'px'; e.style.height = Math.round(123 * ks) + 'px';
        e.style.left = Math.round(innerWidth / 2 - 120 * ks) + 'px'; e.style.top = Math.round(sb.top - 135 * ks) + 'px';
        tb.dim = 0.78;   // v0.87.84 the money is lit and pressable only once the last bubble is up (below)
        tb.press = function () {
          tb.press = null;
          const f = rollFrom(), er = e.getBoundingClientRect();   // v0.87.83 the bills slide to Odel's hand
          e.style.setProperty('--gx', Math.round(f.x - (er.left + er.width / 2)) + 'px'); e.style.setProperty('--gy', Math.round(f.y - (er.top + er.height / 2)) + 'px');
          e.classList.add('go');
          if (FX) FX.play('place');
          tb.focus = null;
          document.body.classList.remove('tbNoDice');
          rollIn();
          tbLater(2300, function () { tbGo('pick'); });
        };
        tbSeq(tbSeqOf('tutIntro'), null, function () {   // v0.87.81 three bubbles in a row
          if (tb.step !== 'env') return;
          tb.focus = ['#tbEnv']; tb.allow = ['#tbEnv'];
          tbLayout();
        });
        break;
      }
      case 'pick': {   // 2
        tb.focus = [tbCard(p1)]; tb.allow = [tbCard(p1)]; tb.canPick = true;
        tbZoomIn('#shop', 1.15, true);
        tbSay('npc', 'tutPick', tbL('tutPick'));
        break;
      }
      case 'place': {   // 3
        tb.focus = [tb.c1, tbCard(p1)]; tb.allow = [tb.c1]; tb.canCell = true;
        tbSay('npc', 'tutPlace', tbL('tutPlace'));
        tbGhost(tbCard(p1), tb.c1);
        break;
      }
      case 'pick6': {   // 4: the 6 die
        tb.focus = [tbCard(p6)]; tb.allow = [tbCard(p6)]; tb.canPick = true;
        tbSay('npc', 'tutCover', tbL('tutCover'));
        break;
      }
      case 'place6': {
        tb.focus = [tb.c6, tbCard(p6)]; tb.allow = [tb.c6]; tb.canCell = true;
        tbSay('npc', 'tutCover', tbL('tutCover', 1) || tbL('tutCover'));   // the second line: this one covers six
        tbGhost(tbCard(p6), tb.c6);
        break;
      }
      case 'amounts': {   // the covered cells and what they pay
        const cells = I3.aimOf(S, p6).concat([tb.c1]);
        tb.focus = cells; tb.dim = 0.66; tb.allow = [];
        tbSay('npc', 'tutCover', tbL('tutCover', 1) || tbL('tutCover'));   // v0.87.83 the bubble beside the covered cells; v0.87.87 the band's words 'less eyes, more money' went into this line (data.js tutCover 2)
        tbLater(4200, function () { tbGo('spin'); });
        break;
      }
      case 'spin': {   // 5
        tb.focus = ['#spinBtn', '#boardWrap']; tb.allow = ['#spinBtn']; tb.canSpin = true; tb.aim = tb.c1;
        tbSay('npc', 'tutSpin', tbL('tutSpin'));
        break;
      }
      case 'win': {   // 6: the cell it stopped on, then the money board
        tb.focus = [tb.c1, '#slate']; tb.dim = 0.6;
        tbGhost(tb.c1, '#slate', 1400);
        tb.advAt = Date.now() + 1500;
        tb.adv = function () { tbGo('jack'); };
        tbSay('npc', 'tutWin', tbL('tutWin'));
        tbLater(7000, function () { if (tb.step === 'win') tbGo('jack'); });
        break;
      }
      case 'jack': {   // 7: press the jackpot cell
        clearSel(); render();
        document.body.classList.remove('tbNoJack');   // the jackpot's sign is shown from here
        const sq = S.jack;
        tb.focus = [sq]; tb.allow = [sq]; tb.dim = 0.8;
        tbZoomWheel(sq, 1.22);
        const l = D.NPC.lines && D.NPC.lines.jackHint && D.NPC.lines.jackHint[0];
        if (T.tutJack && T.tutJack.length) tbSeq(tbSeqOf('tutJack'), null);   // v0.87.81 the tutorial's own two bubbles (the main game keeps jackHint)
        else if (l) tbSay('npc', 'jackHint', fill(l, { n: Math.round(S.pot), sq: sq + 1 }));
        tb.press = function () { tb.press = null; tbLater(250, tbWish); };
        break;
      }
      case 'wish': {   // 8
        tbWish();
        break;
      }
      case 'wishSpin': {   // 9: no music
        tb.focus = ['#spinBtn', '#boardWrap']; tb.allow = ['#spinBtn']; tb.canSpin = true; tb.aim = ((S.jack - 1) % S.N + S.N) % S.N;
        if (MUSIC) { MUSIC.mute(true); tb.muted = true; }
        break;
      }
      case 'lose': {   // 10: the dice go to Odel, the lights go out one by one, the guest asks once more
        tbHold();
        ['tbAllIn'].forEach(function (id) { const e = $(id); if (e) e.remove(); });
        S.bag = []; S.money = 0; moneyShown = null; clearSel(); render();
        tb.focus = ['#boardWrap', '#shop']; tb.dim = 0.6; tb.allow = [];
        tbSay('npc', 'tutLose', tbL('tutLose'));
        tbLater(1800, function () { tb.focus = ['#shop']; tb.dim = 0.7; });
        tbLater(2700, function () { tb.focus = [tbGuestLight]; tb.dim = 0.9; tb.cone = true; });
        tbLater(5200, function () { tbSay('me', 'tutGuest', tbL('tutGuest', 0)); });
        tbLater(8200, function () { tbGo('offer'); });
        break;
      }
      case 'offer': {   // 11: the offer, the head, the hand at the hat, the lights cut
        tbHold();
        if (tb.skipped) { S.bag = []; S.money = 0; moneyShown = null; clearSel(); render(); }
        tb.focus = ['#headShelf .mk.me', tbGuestLight]; tb.dim = 0.9; tb.allow = []; tb.cone = true;
        tbSeq([['npc', 'offer', T.offer && T.offer[0]], ['me', 'tutGuest', tbL('tutGuest', 1)]].concat(tbSeqOf('tutTake')), function () { tbGo('cut'); });   // v0.87.81 the take's three bubbles, then the light narrows
        break;
      }
      case 'cut': {   // the light narrows on the hat (0.8 s), rests, then all lights out at once (art A-1216-01: light only, no hand)
        tb.dim = 0.92; tb.allow = []; tb.ring = false; tb.cone = true;
        // the spot closes from the whole silhouette on the hat brim over 0.8 s (ease-in), rests 0.25 s: the guest stays in it
        const G = tbGuestLight(), H = tbHat();
        let u = 0;
        tb.focus = [function () {
          const a = tbGuestLight(), h = tbHat();
          if (!a || !h) return a || h;
          return { x: a.x + (h.x - a.x) * u, y: a.y + (h.y - a.y) * u, w: a.w + (h.w - a.w) * u, h: a.h + (h.h - a.h) * u, soft: a.soft + (1.0 - a.soft) * u };
        }];
        if (anim && !REDUCE && G && H) {
          const t0 = performance.now();
          tb.tween = true;
          (function narrow() {
            if (!tb || tb.step !== 'cut') return;
            const x = Math.min(1, (performance.now() - t0) / 800);
            u = x * x;
            tb.coneA = 1 - u;   // the beam dims as the spot closes: at the end only the hat's rim is lit
            tbLayout();
            if (x < 1) requestAnimationFrame(narrow); else tb.tween = false;
          })();
        } else u = 1;
        tbLater(1050, tbBlack);
        break;
      }
    }
    tbLayout();
  }
  // 3: the wish board (the chips turn into one more die) / 4: 다 걸기
  function tbWish() {
    if (!tb) return;
    tbZoomOut(); tb.step = 'wish'; tb.lock = true; tb.lockOn = true; tb.canPick = tb.canCell = tb.canSpin = false; tb.press = null;
    TUT('stepEnd');
    I3.tutWish(S);
    clearSel(); moneyShown = null;
    document.body.classList.remove('tbNoDice');
    render();
    const al = $('tbAllIn'), sb = $('spinBtn');
    if (al && sb) {
      // v0.87.83 the all-in button takes the spin button's place and size (the spin button waits under it)
      const r = sb.getBoundingClientRect();
      al.style.left = r.left + 'px'; al.style.top = r.top + 'px'; al.style.width = r.width + 'px'; al.style.height = r.height + 'px';
      al.hidden = false;
      document.body.classList.add('tbAllOn');
    }
    tb.focus = null; tb.allow = []; tb.dim = 0.75; tb.ring = true;
    // v0.87.84 the all-in is lit and pressable only once the last of these bubbles is up
    tbSeq(tbSeqOf('tutWish', 0, (D.NPC.tut.tutWish || []).length >= 3 ? 2 : 1), null, function () {   // v0.87.81 the first two bubbles (the third goes with the all-in)
      if (!tb || tb.step !== 'wish') return;
      tb.focus = ['#tbAllIn', S.jack]; tb.allow = ['#tbAllIn'];
      tbLayout();
      tbLater(1200, function () { if (tb.step === 'wish') tbGhost('#tbAllIn', S.jack, 1000); });
    });
    tbGhost('#slate', '#shop', 1000);
    tbLayout();
  }
  // v0.87.83 (admin 12-16) the all-in: every die of the tray flies to the jackpot cell (a layer of its own, the tray's slots
  // empty meanwhile), lands, and then the dice are put there and the spin button is back
  function tbAllIn() {
    if (!tb || tb.step !== 'wish' || busy) return;
    const me = tb, al = $('tbAllIn'), jr = tbRectOf(S.jack);
    me.step = 'wishFly'; me.allow = []; me.focus = [S.jack]; me.press = null; clearTimeout(me.seqT); me.adv = null;
    if (al) al.hidden = true;
    hushAll();
    TUT('stepEnd');
    if (FX) FX.play('place');
    const fin = function () {
      if (tb !== me || me.step !== 'wishFly') return;
      me.aim = I3.tutAllIn(S);
      clearSel();
      document.body.classList.remove('tbAllOn');
      render();
      if (FX) FX.play('land');
      tbGo('wishSpin');
      const wi = (D.NPC.tut.tutWish || []).length >= 3 ? 2 : 1;
      tbSeq(tbSeqOf('tutWish', wi, wi + 1), null);
    };
    const cards = $('shop').querySelectorAll('.dieCard');
    if (!anim || REDUCE || !jr || !cards.length || !document.body.animate) { fin(); return; }
    const layer = document.createElement('div');
    layer.id = 'diceFly'; layer.setAttribute('aria-hidden', 'true');
    document.body.appendChild(layer);
    const tx = jr.x + jr.w / 2, ty = jr.y + jr.h / 2;
    let k = 0;
    Array.prototype.forEach.call(cards, function (card) {
      const p = S.bag[+card.dataset.i], g = card.querySelector('.die.g'), box = g && g.getBoundingClientRect();
      if (!p || !box || box.width < 4) return;
      card.classList.add('inAir');
      const w = document.createElement('div');
      w.className = 'fd';
      w.style.cssText = 'left:' + box.left + 'px;top:' + box.top + 'px;font-size:' + box.width + 'px';
      w.innerHTML = die3(p.f, p.k, '', true);
      layer.appendChild(w);
      const dx = tx - (box.left + box.width / 2), dy = ty - (box.top + box.height / 2), lift = Math.min(150, 60 + Math.abs(dx) * 0.12);
      const tf = function (x, y, a, s) { return 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px) rotate(' + Math.round(a) + 'deg) scale(' + s + ')'; };
      w.animate([
        { transform: tf(0, 0, 0, 1), opacity: 1, easing: 'ease-out' },
        { transform: tf(dx * 0.5, dy * 0.5 - lift, 360, 1.1), offset: 0.5, easing: 'ease-in' },
        { transform: tf(dx, dy, 720, 0.55), opacity: 0.2 }
      ], { duration: 720, delay: k * 90, fill: 'both' });
      k++;
    });
    if (FX) FX.play('throw');
    tbLater(720 + Math.max(0, k - 1) * 90 + 60, function () {
      if (layer.parentNode) layer.parentNode.removeChild(layer);
      if (me.step !== 'wishFly') return;
      const c = tbRectOf(S.jack);
      if (FX && c) { FX.ring(c.x + c.w / 2, c.y + c.h / 2, { color: '#ffc400', r1: 46, w: 4, dur: 0.45 }); FX.burst(c.x + c.w / 2, c.y + c.h / 2, { n: 14, colors: ['#ffc400', '#fff1b8', '#ffffff'], speed: 150, life: 0.45, up: 30 }); }
      fin();
    });
  }
  function tbSkip() {
    if (!tb || /^(lose|offer|cut)$/.test(tb.step) || tb.black) return;
    if (busy || show) { tb.skipAsk = true; return; }
    tb.skipped = true;
    tbGo('offer');
  }
  // the lights are cut: black, four sounds only (a hat falling, shoes, a click, the bulb's hum), then the select screen's light
  function tbBlack() {
    if (!tb) return;
    tb.black = true; tb.lockOn = true; tb.step = 'black'; tb.focus = []; tb.dim = 1; tb.ring = false; tb.allow = []; tb.cone = false; tb.tween = false; tb.k = 1;
    scrMove = true;
    hushAll(); TUT('stepEnd');
    document.body.classList.add('tbBlack');
    const sh = $('tbShade');
    if (sh) sh.style.transition = 'none';   // one frame, no fade
    tbLayout();
    if (MUSIC) { MUSIC.mute(true); tb.muted = true; }
    [['tbHat', 250], ['tbSteps', 800], ['tbClick', 1500], ['tbHum', 1900]].forEach(function (s) { tbLater(s[1], function () { if (FX) FX.play(s[0]); }); });
    tbLater(2500, tbToSelect);
  }
  function tbToSelect() {
    if (!tb) return;
    const skipped = tb.skipped;
    TUT('board', skipped ? 2 : 1);
    tbAfter = true;
    if (tb.muted) tb.muted = false;
    endShow(true); endRoll(); closePops(null); setBag(false); setHelp(false); setRec(false);
    const cfg = lastOpt && lastOpt.cfg;
    veilGo('dim', { opacity: 1 }, { opacity: 1 }, 0);
    tbClear();
    document.body.classList.remove('tbBlack');
    tbSoundBack();
    selI = selFirst();
    setScr('select');
    start({ cfg: cfg }, true);
    selPut(selI); render(); selSay(selI, 600);
    scrLater(scrSeq, inSpot(400)(), function () { veilOff(); scrMove = false; });
  }
  // the first real run (scene 13): the table opens dark, the lights, the voucher on the empty hook, the wish's own line, appraiseBy
  function mainOpen() {
    mainDark = true;
    clearTimeout(jackT);   // (the jackpot's hint waits for the lines below)
    const b = document.body.classList;
    b.add('tutPre', 'tutOff');
    b.remove('tutLit', 'tutFade');
    ['tutDark', 'tutBeam'].forEach(function (id) { if (!$(id)) { const d = document.createElement('div'); d.id = id; document.body.appendChild(d); } });
    $('myPort').classList.add('tutSil');
    renderShelf();
    tbPlace();
  }
  function mainLights(c) {
    const b = document.body.classList, T = D.NPC.tut, L = function (ms, f) { mainT.push(setTimeout(f, ms)); };
    mainT.forEach(clearTimeout); mainT = [];
    hushAll();
    const beam = $('tutBeam'), port = $('myPort');
    if (beam && port) { const pr = port.getBoundingClientRect(), bw = pr.width * 1.3; beam.style.cssText = 'left:' + (pr.left + pr.width * 0.5 - bw / 2) + 'px;top:0;width:' + bw + 'px;height:' + (pr.top + pr.height * 0.45) + 'px'; }
    b.add('tutLit');
    port.classList.remove('tutSil');
    if (FX) FX.play('lights');
    L(200, function () { const sh = $('headShelf'); if (sh) { mainDark = false; renderShelf(); sh.classList.remove('tutEmpty'); restartClass(sh, 'tutHang'); } });
    L(650, function () { if (FX) FX.play('hook'); });
    L(1600, function () { b.remove('tutOff', 'tutPre'); mainDark = false; musicSync(); });
    L(1900, function () { const sh = $('headShelf'); if (sh) sh.classList.remove('tutHang'); });
    const lines = [];
    if (T.accept && T.accept[c.id]) lines.push(['me', 'accept', T.accept[c.id]]);
    const ab = T.appraiseBy && T.appraiseBy[c.id];
    (Array.isArray(ab) ? ab : ab ? [ab] : []).forEach(function (l) { lines.push(['npc', 'appraiseBy', l]); });
    let at = 2100;
    lines.forEach(function (l) { L(at, function () { tbSay(l[0], l[1], l[2]); }); at += Math.min(6500, Math.max(2600, 1400 + l[2].length * 75)); });
    L(at, function () {
      greet();
      toast(c.glyph + ' ' + c.name + roOf(c.name) + ' 시작');
      jackTell();
      setTimeout(function () {
        if (!b.contains('tutLit')) return;
        b.add('tutFade');
        setTimeout(function () { b.remove('tutLit', 'tutFade'); }, 2100);
      }, 2500);
    });
  }
  // the scenes move on when a click, a spin and its show are over
  setInterval(function () {
    if (!tb || !S || scr !== 'game') return;
    tbLayout();
    if (tb.black) return;
    const free = !busy && !show && $('overlay').hidden;
    if (tb.skipAsk && free) { tb.skipAsk = false; tbSkip(); return; }
    const p1 = tbDie(1), p6 = tbDie(6);
    switch (tb.step) {
      case 'enter': if (!tb.entered) { tb.entered = true; tbLater(1600, function () { tbGo('env'); }); } break;
      case 'pick': if (selId === p1.id) tbLater(250, function () { if (tb.step === 'pick') tbGo('place'); }); break;
      case 'place': if (p1.sq >= 0 && !tb.moved) { tb.moved = true; tbLater(900, function () { tbGo('pick6'); }); } break;
      case 'pick6': if (selId === p6.id) tbLater(250, function () { if (tb.step === 'pick6') tbGo('place6'); }); break;
      case 'place6': if (p6.sq >= 0 && !tb.moved6) { tb.moved6 = true; tbLater(700, function () { tbGo('amounts'); }); } break;
      case 'spin': if (S.spin >= 1 && free) { tb.step = 'wait'; tb.canSpin = false; tbLater(1100, function () { tbGo('win'); }); } break;
      case 'wishSpin': if (S.spin >= 1 && free) { tb.step = 'wait'; tb.canSpin = false; tbLater(1000, function () { tbGo('lose'); }); } break;
    }
  }, 250);

  // ---------- v0.87.60 (T-1211-29, dev 2's src/tutorial.js I3TUT; docs/tutorial-plan.md 4 · 5) the hint bands. The game only
  // says when: one look at the state every 400 ms, want when a band's moment has come, done when its action was taken. The
  // bands' own rules (seen once, the queue, quiet while the wheel turns, a show plays or a window is open) are tutorial.js's.
  // Not yet: the bag window's (B02 ~ B06), the service cards' kinds (S03 ~ S10), the shop goods' (P03 ~ P06), T11 · T12, idle
  function TUT(f) {
    const T = window.I3TUT;
    if (!T || typeof T[f] !== 'function') return undefined;
    try { return T[f].apply(T, Array.prototype.slice.call(arguments, 1)); } catch (e) { return undefined; }
  }
  const tv = { sel: -1, r: 0, placed: 0, seed: null, ph: '', money: 0, shopAt: 0 };
  function btnText(t) {   // a band's place: the shown button whose words start with t
    return function () { return Array.prototype.find.call(document.querySelectorAll('button'), function (b) { return !!b.offsetParent && b.textContent.indexOf(t) === 0; }) || null; };
  }
  // the first spin's bands (round 1, or the tutorial board's practice): pick a die, put it down, spin
  function tutFirst(n) {
    if (selId) TUT('done', 'T03');
    if (!selId && n === 0) TUT('want', 'T03', '#shop .dieCard');
    if (selId && n === 0) TUT('want', 'T04');
    if (n > 0 && tv.placed === 0) {   // the first die put down
      const p = I3.placed(S)[0];
      TUT('done', 'T03'); TUT('done', 'T04');
      TUT('want', 'T05', p && p.sq >= 0 ? p.sq : undefined);
    }
    if (n > 0) TUT('want', 'T08', '#spinBtn');
  }
  // v0.87.62 (T-1211-29) the rest of the bands. The bag window by what it is open for: done as it shuts
  const BK_DONE = { view: ['B02', 'B03'], take: ['S03', 'S04'], face: ['S05'], 'shop-up': ['P03'], 'shop-face': ['P04'],
    'shop-rmDie': ['P05'], 'shop-rmCell': ['P06'] };
  // a band wanted here (tw) is the one let go when its screen shuts (tutDrop): one never wanted stays to be seen later
  function tw(id, at) { tv.w = tv.w || {}; if (TUT('want', id, at)) tv.w[id] = 1; }
  function tutDrop(ids) { ids.forEach(function (id) { if (tv.w && tv.w[id]) { delete tv.w[id]; TUT('done', id); } }); }
  function tutMore(ph, n) {
    const play = ph === 'place' || ph === 'play';
    // the wheel: a cell more (S01, the new last one), the special cells' first time (T12 gold, S07 coin, S08 다시, S09 작은
    // 잭팟), two dice on one cell (T11, before the spin), a die not plain in the tray (B04; the 잭팟 주사위 B06 too)
    if (play) {
      if (tv.N && S.N > tv.N) tw('S01', S.N - 1);
      tv.N = S.N;
      const sp = { gold: 'T12', coin: 'S07', re: 'S08', sj: 'S09' };
      Object.keys(sp).forEach(function (k) { const q = S.cells.indexOf(k); if (q >= 0) tw(sp[k], q); });
      if (ph === 'place' && n >= 2) {
        const cov = I3.coverMap(S);
        for (let q = 0; q < cov.length; q++) if (cov[q].length >= 2) { tw('T11', q); break; }
      }
      S.bag.forEach(function (p) {
        if (p.k === 'base' || p.sq >= 0) return;
        const at = '#shop .dieCard[data-zoom="p:' + p.id + '"]';
        tw('B04', at);
        if (p.k === 'jack') tw('B06', at);
      });
      tutIdle(ph, n);
    }
    // the service's cards: a special cell card under the mouse (S06), a lasting card shown (S10)
    if (ph === 'pick' && isSettled() && !bagUI) {
      const hc = document.querySelector('#ovBox .augc.sk-cell:hover'), bc = document.querySelector('#ovBox .augc.sk-board');
      if (hc) tw('S06', hc);
      if (bc) tw('S10', bc);
    }
    // the shop: 주사위 강화 under the mouse (P03)
    if (ph === 'shop' && !bagUI) { const hu = document.querySelector('#ovBox .sh-up:hover'); if (hu) tw('P03', hu); }
    // the bag window: B02 · B03 (looked into), S03 / S04 (a die card: an empty place or full), S05 (a face card), P03 ~ P05
    // (the shop's goods); 칸 없애기's bar: P06 on a plain cell
    const bk = bagUI ? (bagUI.mode === 'view' ? 'view' : bagUI.shop ? 'shop-' + bagUI.shop : bagUI.take ? 'take' : bagUI.face ? 'face' : 'x') :
      shopUI && shopUI.cell ? 'shop-rmCell' : '';
    if (tv.bk && tv.bk !== bk) tutDrop(BK_DONE[tv.bk] || []);
    tv.bk = bk;
    const row = '#bagWin .bwRow';
    if (bk === 'view') {
      tw('B02', '#bagWin .bwS.out');
      if (document.querySelector('#bagWin .bwS.empty')) tw('B03', '#bagWin .bwS.empty');
    } else if (bk === 'take') tw(bagUI.add ? 'S03' : 'S04', row);
    else if (bk === 'face') tw('S05', row);
    else if (bk === 'shop-up') tw('P03', row);
    else if (bk === 'shop-face') tw('P04', row);
    else if (bk === 'shop-rmDie') tw('P05', row);
    else if (bk === 'shop-rmCell') {
      const q = S.cells.findIndex(function (c, i) { return !c && i !== S.jack; });
      tw('P06', q >= 0 ? q : undefined);
    }
  }
  // 8 s without a touch while dice are being put down: a light on the next thing to do (dev 2's idle; before Odel's idle line)
  let tutIn = Date.now();
  ['pointerdown', 'keydown'].forEach(function (t) { document.addEventListener(t, function () { tutIn = Date.now(); tv.idled = false; }, true); });
  function tutIdle(ph, n) {
    if (ph !== 'place' || busy || bagUI || tv.idled || Date.now() - tutIn < 8000) return;
    if (TUT('idle', n ? '#spinBtn' : '#shop .dieCard') === true) tv.idled = true;   // (a band up: later)
  }
  function tutSee() {
    if (!window.I3TUT) return;
    if (scr === 'select') {
      TUT('want', 'T01'); TUT('want', 'T02');
      if (tv.sel >= 0 && selI !== tv.sel) TUT('done', 'T01');   // a face looked at
      tv.sel = selI;
      return;
    }
    if (scr !== 'game' || !S || picking) return;
    if (tv.sel >= 0) { TUT('done', 'T01'); TUT('done', 'T02'); tv.sel = -1; }   // 출발 was pressed
    if (S.seed !== tv.seed) { tv.seed = S.seed; tv.r = 0; tv.placed = 0; tv.ph = ''; tv.N = 0; tv.bk = ''; }
    const ph = S.phase, n = I3.placed(S).length;
    if (tb) {   // v0.87.61 the tutorial: its own steps show the bands (tbGo, I3TUT.step), no round
      tv.placed = n; tv.r = 0;
      return;
    }
    if (S.round !== tv.r) { tv.r = S.round; TUT('round', S.round); }
    if (ph === 'place' || ph === 'play') {
      if (S.round === 1 && S.spin === 0) tutFirst(n);
      if (S.spin >= 1) TUT('done', 'T08');
      if (S.spin === 1) TUT('want', 'T09', '#spinBtn');
      if (S.spin >= 2) TUT('done', 'T09');
      if (S.spin === 2) TUT('want', 'T10', '#spinBtn');
      if (S.spin === 0 && !rrDiceWhy()) TUT('want', 'T13', '#shop .rrDice'); else if (S.spin >= 1) TUT('done', 'T13');
      if (S.round === 2) { if (S.spin === 0 && !bagUI) TUT('want', 'B01'); else TUT('done', 'B01'); }
      if (S.round === 3) { if (S.spin === 0) TUT('want', 'P01'); else TUT('done', 'P01'); }
    } else { TUT('done', 'T09'); TUT('done', 'T10'); }   // the round is over
    tutMore(ph, n);
    tv.placed = n;
    if (ph === 'pick') {
      if (!isSettled()) TUT('want', 'T15', '#ovBox .eqT.after');
      else {
        TUT('done', 'T15'); TUT('want', 'S02');
        if (document.querySelector('#ovBox .rrCard:not([disabled])')) TUT('want', 'T17', '#ovBox .rrCard');
        TUT('want', 'S11', '#ovBox .svGift');
      }
    } else if (tv.ph === 'pick') tutDrop(['S06', 'S10']), ['T15', 'S02', 'T17', 'S11'].forEach(function (id) { TUT('done', id); });   // a card or 용돈 taken
    if (ph === 'shop') {
      if (tv.ph !== 'shop') { tv.money = S.money; tv.shopAt = Date.now(); }
      TUT('want', 'P02');
      if (S.money < tv.money) TUT('done', 'P02');   // something bought
      if (S.money < tv.money || Date.now() - tv.shopAt > 10000) TUT('want', 'P07', btnText('나가기'));
    } else if (tv.ph === 'shop') { TUT('done', 'P02'); TUT('done', 'P07'); tutDrop(['P03', 'P04', 'P05', 'P06']); }
    if (ph === 'over') TUT('want', 'T18', '.againBtn');
    else if (tv.ph === 'over') TUT('done', 'T18');
    tv.ph = ph;
  }
  setInterval(tutSee, 400);

  window.I3UI = {
    // v0.87.61 for checks: the tutorial board's step ('' when off), its 다 걸기 and 건너뛰기
    tutBoard: function () { return tb ? tb.step : ''; }, tutAllIn: tbAllIn, tutSkip: tbSkip,
    tutCells: function () { return tb ? { c1: tb.c1, c6: tb.c6, jack: S && S.jack } : null; },   // v0.87.71 for checks: where the scenes point
    state: function () { return S; }, start: start, spin: doSpin, cell: onCell,
    memo: function () { return Object.assign({}, memo); },   // v0.23.3 what Odel remembers between runs (a copy)
    // v0.44 put one given line in a bubble ('npc' | 'me', for the character in play) to check that it fits
    say: function (who, line, key) { return speak(who, key || 'test', null, 9, line, true); },   // v0.87.30 key: its mood
    // v0.28 pick a die (tray or wheel), then cell(sq) puts it down (it covers that cell and the ones left and right of it)
    select: function (id) { pickPiece(id); return selId; },
    // v0.87.7 the cell-reading draft (?cellv=3 only): the frames' colour (col 'one' | 'each') and the hub's words' place (hub
    // 'top' | 'ring'); the die hovered (tray index, -1 none), the cell under the mouse (null none) and the die in hand (sel),
    // as the mouse sets them; false without the draft
    cv3: function (o) {
      if (!CV3) return false;
      o = o || {};
      if (o.col) cv3Opt.col = o.col;
      if (o.hub && !CV5) cv3Opt.hub = o.hub;   // (v0.87.16 the new wheel's hub has its own place, 'front')
      if (o.dir === 'in' || o.dir === 'out') cv3Opt.dir = o.dir;   // v0.87.20 (cv5 2판) the painted words: (가) 'in', (나) 'out'
      // v0.87.10 (?cellv=4 only) the range draft: 'chip' | 'pip' | 'frame'; changing it (or replay) spreads the pips again
      if (CV4 && (o.range || o.replay)) {
        if (o.range) cv3Opt.range = o.range;
        Object.keys(cv4Born).forEach(function (k) { delete cv4Born[k]; });
      }
      if (o.hoverBag !== undefined) hoverBag = o.hoverBag;
      if (o.hoverSq !== undefined) hoverSq = o.hoverSq;
      if (o.sel !== undefined) selId = o.sel;   // the die in hand (id, null none)
      renderBoard();
      renderShop();
      return true;
    },
    remove: doRemove, clear: doClear, flip: doFlip,
    pickCard: pickCardUI, reroll: rerollUI, next: newRun,
    takeCard: takeCard, skip: skipUI,   // v0.76 a service card with its choice (no bag window: { add } | { swap: uid } | { uid, fi }), 용돈
    // v0.77 the shop: a good as pressed (opens the bag window / waits for a cell), bought with its choice at once, 나가기
    shopPick: shopPick, shopBuy: shopBuy, shopLeave: shopLeave,
    toCards: toPick,   // v0.27.1 close the settlement box and open the card pick (Enter / Space)
    // v0.28 kinds: money | win | miss | stack | jack | jackTop, and spin | end (best: Shift — win: the cell that pays most)
    cheat: function (kind, best) {
      const more = { spin: cheatSpinPlus, end: function () { cheatEnd(); }, jack: function () { cheatJack(false); }, jackTop: function () { cheatJack(true); } };
      if (kind === 'money') cheatMoney();
      else if (more[kind]) more[kind]();
      else cheatSpin(kind, best);
    },
    cheatTarget: cheatTarget, cheatMore: function (on) { setMore(on === undefined ? !moreOpen : on); return moreOpen; },
    showing: function () { return !!show; }, skipShow: function () { endShow(true); },
    moneyShown: function () { return moneyShown; }, tierOf: tierOf,
    pickChar: pickChar, picking: function () { return picking; },
    // v0.86.0 the screens: which one ('title' | 'select' | 'game'), a change playing, the face shown; open them, look, 출발
    scr: function () { return scr; }, moving: function () { return scrMove; }, selShown: function () { return selI; },
    openTitle: function () { openTitle(scr === 'game' ? 'game' : 'select'); }, openSelect: function () { openSelect(scr === 'game' ? 'end' : 'title'); },
    look: function (i) { if (scr === 'select' && !scrMove) selLook(i); return selI; }, go: goSel, toTitle: toTitleBtn,
    // v0.75.1 the bag window: openBag({ mode: 'view' }) or the pick options (see openBag), closeBag(cancel)
    openBag: openBag, closeBag: closeBag, bagUI: function () { return bagUI; }
  };
})();
