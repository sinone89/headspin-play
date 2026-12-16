/* I-0003 game A: dice roulette rules, v0.31 (debt payback + dice + character abilities + a flat jackpot). Pure logic, no DOM.
   Works in the browser (window.I3) and in Node. The rule is docs/dice-bet.md, tuned in tools/dice-sim.js;
   this file plays the same rule as that sim (the sim's bot choices are the player's here).

   v0.28 (admin plan "베팅 시스템 변경", 2026-12-05; jackpot and settings agreed the same day):
   - A run is cfg.rounds rounds (10). Round r has a debt (cfg.debt). Money carries over; it starts at cfg.start (0).
   - The wheel has N numbered cells (1..N; inside this file cells are 0..N-1, number = cell + 1). It starts at cfg.N0 (12)
     and grows with every card (+1 / +2 / +3 by tier) up to cfg.capN (36). Light cells are the odd numbers.
   - Round start: S.roll six-sided dice are rolled into S.bag (5), each face by the weights S.faceW (v0.29: high faces are
     rarer, cfg.faceW 24/21/18/15/12/10). Odel's jackpot cell is drawn; the pot is jackMul x this round's debt (v0.31).
     Gold cells are drawn (2 per 금 칸 card).
   - The player puts up to S.slots dice (3) on cells. A die showing f covers f cells with its own in the middle (v0.29):
     (f - 1) / 2 on each side, an even face has the extra cell on the right (the next number). Dice may share cells;
     unplaced dice are not used. Placing, moving and taking off are free until the first spin.
   - S.spins spins (5). The drawn cell pays the dice covering it: (sum of their pays) x (1 + cfg.stack x (n - 1)),
     x2 on a gold cell, rounded. A die pays cfg.pay[f - 1] x (1 + valueAdd x 귀한 눈 cards on f) x 두둑한 판 (rounded) + 덤.
     - The jackpot cell drawn and covered: the pot is paid too, as it is (v0.31: no overlap multiplier, no gold, no growth,
       no carry-over; v0.28 it started at 0.5 x debt, grew 0.1 x debt a spin and was multiplied by the overlap).
       The jackpot cell then leaves for the rest of the round; the next round draws a new one.
     - Nothing covers the drawn cell: a miss (위로금 pays cfg.miss).
   - Round end: money >= debt pays the debt (the rest carries over), else the run is lost. Paying the last round wins.
     After a paid round Odel offers 3 rule cards (tiers 1-3, a lower tier fills an empty one); one must be taken.
     v0.29 face cards carry a face drawn when offered (card.f): 단골 눈 adds cfg.oddsAdd to that face's weight, 귀한 눈 adds
     cfg.valueAdd to its pay; each at most cfg.faceMax per face, offered cfg.faceOffer times as often as another card.
   v0.30 character abilities (admin "초안대로 넣기", docs/dice-bet.md 14; cfg.abil 0 turns them off):
   - 리라 (wanderer) 동전 뒤집기: cfg.flipN times a round, before the first spin, one die turns to its opposite face
     (f -> 7 - f). Flipping the same die again undoes it.
   - 퀴니 (drill) 판 키우기: the jackpot x cfg.quinnJack (v0.31; v0.30 the pot grew x2).
   - 엘라 (rider) 출구 세기: faces 5 and 6 weigh + cfg.ellaAdd from the start.
   - 루체 & 노테 (prelate) 낮과 밤: odd rounds light cells (odd numbers), even rounds dark cells pay dice money x cfg.twinsMul.
   - 로카 (warden) 끝까지 지키기: the round's last spin pays dice money x cfg.rokaMul (not the jackpot, not 위로금).
   Reroll stays for a later ability and needs S.coin.
   v0.54 (admin "소모처 추가하자 총 세군데로": money had no use but the debt, so a round often began already paid) three ways
   to spend money, each priced off a debt so it stays dear as the debts grow:
   - 주사위 다시 굴리기 (place phase): the dice not on the wheel are rolled again. The first costs cfg.rrDice x this round's
     debt, each more in the same round twice the one before. A flipped die that is rolled again gives its flip back.
   - 카드 다시 뽑기 (pick phase): three new cards. cfg.rrCard x the next round's debt, doubling in the same pick (a coin,
     if one is held, is used first and costs no money).
   - 눈 강화 (place phase): one face pays x (1 + valueAdd) more, as a 귀한 눈 card (it shares that card's faceMax per face).
     cfg.upFace x this round's debt x (the face's level + 1).
   v0.75 (admin "①단계 시작", 2026-12-09; docs/deckbuild-plan.md 3rd edition, step 1; tools/bag-sim.js step=1):
   - S.own is the dice bag: the character's dice (data.js CHARS deck, DICE kinds), each { uid, k, faces[6] }. A round draws
     S.draw of them (cfg.draw 4, at most all) at random; each rolls one of its own six faces, every face as often as the others
     (단골 눈 still adds cfg.oddsAdd to the weight of the faces showing its number: S.faceW, all 1 at the start).
     S.bag keeps its old name: the dice drawn this round (the tray), each piece { id, f, fi (the face index), sq, at, die (the
     bag die's uid), k (its kind) }. All dice go back to the bag at round end; nothing is thrown away (no discard pile).
   - A 잭팟 주사위 covering the jackpot cell makes it pay x cfg.jackDie (once, however many cover it).
   - 주사위 다시 굴리기 rolls the drawn dice that are off the wheel.
   - v0.87.31 (T-1211-11) no twin die: the odd and even dice are plain kinds (their faces). A 'twin' in a bag reads as base.
   - Cards as before; 주사위 하나 더 = draw +1 (not offered once every die is drawn), 베팅 하나 더 = place +1 and draw +1.
   - The abilities are off (cfg.abil 0). Their code stays, for a test.
   v0.76 (head task T-1209-08; docs/deckbuild-plan.md 3rd edition, step 2; tools/bag-sim.js step=2 plays the same rule):
   - The wheel is a cell deck: S.cells[c] is '' (plain) or a special cell (data.js CELLS), fixed where it stands.
     금 칸 the dice money x goldMul · 동전 칸 coinCell x this debt when it comes up, covered or not · 다시 칸 the spin is given
     back (reN a round, all together) · 작은 잭팟 covered, sjMul x this debt once a round per cell (x jackDie under a 잭팟 주사위).
     Odel's jackpot cell stays as it was. A new cell goes in after the last one (the top seam); at capN a special cell takes
     the last plain cell's place.
   - After a paid round Odel adds autoN (1) cell and her service shows three cards, one per tier (makeService, data.js SVC):
     a die (taken in for a bag die, or added while the bag has room: pickCard opt.swap / opt.add), a face card (one face of
     one bag die becomes its number: opt.uid, opt.fi), 귀한 눈 (till the shop), a special cell (that round's new cell is it)
     or, at pBoard in the tier-3 place, a board card (베팅 하나 더 · 한 번 더 · 주사위 하나 더). Or 용돈 (skipService):
     skipGift x the next debt. 서비스 다시 뽑기 = the old 카드 다시 뽑기 (rrCard).
   - The rule cards 덤 · 두둑한 판 · 위로금 · 단골 눈 · 용돈 and the random 금 칸 are gone. 눈 강화 stays (in the round).
   v0.77 (head task T-1209-10, admin decision A; docs/deckbuild-plan.md 3rd edition, step 3; tools/bag-sim.js step=3):
   - No number upgrades: 귀한 눈 and 눈 강화 are gone (S.faceUp too). An upgrade is a ★ on one bag die (d.st 0..cfg.starMax 2):
     that die pays cfg.pay[f - 1] x (1 + st) — ★ x2, ★★ x3 (payOf, piecePay).
   - The tier-2 die-side service card in 귀한 눈's place is ★ 하나 (kind 'star'): free, pickCard opt.uid = a bag die below ★★;
     not offered once every die is ★★.
   - The shop (phase 'shop') opens after the service of the rounds in cfg.shopAt (3 / 6 / 9). Four goods (data.js SHOP), each
     priced p x the next round's debt, bought as often as the money allows: 주사위 강화 (one die's ★, p x (its level + 1)),
     면 바꾸기 (one face of one die to a number picked), 주사위 버리기 (down to cfg.bagMin), 칸 없애기 (a plain cell, down to
     cfg.cellMin). leaveShop starts the next round. The tray is put away while the shop is open (no dice on the wheel).
   Phases: place, play, pick, shop, over, cleared. */

(function (root) {
  'use strict';
  const D = (typeof module !== 'undefined' && module.exports) ? require('./data.js') : root.I3DATA;
  const RULES = D.RULES, RULE = D.RULE;

  function mergeCfg(over) {
    const c = JSON.parse(JSON.stringify(D.CFG));
    if (over) Object.keys(over).forEach(function (k) { if (over[k] !== undefined && over[k] !== null) c[k] = over[k]; });
    return c;
  }
  function shuffle(S, arr) {
    for (let i = arr.length - 1; i > 0; i--) { const j = Math.floor(S.rng() * (i + 1)); const t = arr[i]; arr[i] = arr[j]; arr[j] = t; }
    return arr;
  }
  function pickOf(S, arr) { return arr[Math.floor(S.rng() * arr.length)]; }

  // ---- small reads ----
  function debtOf(S, r) { const t = S.cfg.debt; return t[Math.min(r || S.round, t.length) - 1]; }
  function nOf(S) { return S.N; }
  function numOf(sq) { return sq + 1; }
  function darkAt(S, sq) { return sq % 2 === 1; }            // number even = dark
  function abil(S) { return S.cfg.abil ? S.char : ''; }
  function charOf(S) { return S && S.char ? D.CHAR[S.char] : null; }
  // a die's pay by its face: the pay table x (1 + its ★: v0.77 st 0..starMax, ★ x2 · ★★ x3). v0.76 no 덤 · 두둑한 판;
  // v0.77 no 귀한 눈 · 눈 강화 (decision A)
  function payOf(S, f, st) { return Math.round(S.cfg.pay[f - 1] * (1 + (st || 0))); }
  // v0.29 the chance (0..1) that a rolled die shows f, and what it would be with the weights w.
  // v0.75 of a die with the faces given (default: a base die 1..6): each face weighs w of its number (all 1 = even)
  function chanceOf(S, f, w, faces) {
    w = w || S.faceW; faces = faces || BASE;
    let t = 0, k = 0;
    for (let i = 0; i < 6; i++) { t += w[faces[i] - 1]; if (faces[i] === f) k += w[f - 1]; }
    return t > 0 ? k / t : 0;
  }
  // v0.75 the face index (0..5) a die rolls: its six faces, each weighing S.faceW of its number
  function rollIdx(S, faces) {
    let t = 0; for (let i = 0; i < 6; i++) t += S.faceW[faces[i] - 1];
    let x = S.rng() * t;
    for (let i = 0; i < 6; i++) { x -= S.faceW[faces[i] - 1]; if (x < 0) return i; }
    return 5;
  }
  // ---- v0.75 the dice bag ----
  const BASE = [1, 2, 3, 4, 5, 6];
  // a bag die from a kind id ('fixed:3' = always 3), or a copy of { k, faces }
  function dieOfKind(S, x) {
    let k = x, faces = null;
    if (x && typeof x === 'object') { k = x.k; faces = x.faces; }
    const m = /^fixed:([1-6])$/.exec(k);
    if (m) { k = 'fixed'; faces = [1, 2, 3, 4, 5, 6].map(function () { return Number(m[1]); }); }
    const kd = D.DIE[k] || D.DIE.base;
    return { uid: S.nextUid++, k: kd.id, faces: (faces || kd.faces || BASE).slice(), st: (x && x.st) || 0 };
  }
  // the start bag: opt.deck (tests), the character's deck, or six base dice (no character yet)
  function deckOf(S, deck) {
    const ch = charOf(S);
    const list = deck || (ch && ch.deck) || ['base', 'base', 'base', 'base', 'base', 'base'];
    return list.map(function (x) { return dieOfKind(S, x); });
  }
  function ownOf(S, uid) { for (let i = 0; i < S.own.length; i++) if (S.own[i].uid === uid) return S.own[i]; return null; }
  function kindOf(k) { return D.DIE[k] || D.DIE.base; }
  // the six faces of a tray piece's die
  function facesOf(S, p) { const d = p ? ownOf(S, p.die) : null; return d ? d.faces : BASE; }
  // v0.77 a tray piece's ★ (its bag die's st, 0 when none)
  function starOf(S, p) { const d = p ? ownOf(S, p.die) : null; return d ? d.st || 0 : 0; }
  // how many dice a round draws now (S.draw, at most the whole bag)
  function drawN(S) { return Math.min(S.draw, S.own.length); }
  // a jackpot covered by these piece ids pays x jackDie when one of them is a 잭팟 주사위
  function jackBy(S, ids) { return ids.some(function (id) { const p = pieceOf(S, id); return p && p.k === 'jack'; }) ? S.cfg.jackDie : 1; }
  function multOf(S, n) { return n > 1 ? 1 + S.cfg.stack * (n - 1) : 1; }
  // v0.30 루체 & 노테: the day / night multiplier of cell c this round (S.dn = 0 light cells, 1 dark cells, -1 none)
  function dnOf(S, c) { return S.dn >= 0 && c % 2 === S.dn ? S.cfg.twinsMul : 1; }
  // v0.30 로카: the spin about to be played is the round's last
  function lastSpin(S) { return S.spin === S.spins - 1; }
  // v0.31 the jackpot of this round: jackMul x the debt (퀴니 x quinnJack); 0 with the jackpot off
  function jackOf(S) {
    if (!S.cfg.jack) return 0;
    return Math.round(S.cfg.jackMul * debtOf(S) * (abil(S) === 'drill' ? S.cfg.quinnJack : 1));
  }
  function pieceOf(S, id) { for (let i = 0; i < S.bag.length; i++) if (S.bag[i].id === id) return S.bag[i]; return null; }
  // the top die standing on cell sq (the last one put there), or null
  function pieceAt(S, sq) {
    let top = null;
    S.bag.forEach(function (p) { if (p.sq === sq && (!top || p.at > top.at)) top = p; });
    return top;
  }
  function diceAt(S, sq) { return S.bag.filter(function (p) { return p.sq === sq; }).sort(function (a, b) { return a.at - b.at; }); }
  function placed(S) { return S.bag.filter(function (p) { return p.sq >= 0; }); }
  function canEdit(S) { return S.phase === 'place'; }
  // a tray piece: face f (index fi of the bag die d's faces), off the wheel. v0.75 die = d's uid, k = its kind
  function newDie(S, f, d, fi) { return { id: S.nextId++, f: f, fi: fi === undefined ? -1 : fi, sq: -1, at: 0, die: d ? d.uid : 0, k: d ? d.k : 'base' }; }
  // v0.76 the cell deck: cell sq's kind ('' plain, else a data.js CELLS id), how many of a kind stand on the wheel
  function cellKind(S, sq) { return S.cells[sq] || ''; }
  function isGold(S, sq) { return S.cells[sq] === 'gold'; }
  function cellCount(S, id) { let k = 0; for (let i = 0; i < S.cells.length; i++) if (S.cells[i] === id) k++; return k; }
  // Odel's new cell (id = a special cell, '' plain) after the last one; at the cap a special cell takes the last plain cell's place
  function capOf(S) { return S.cfg.capN > 0 ? Math.max(S.cfg.capN, S.N) : Infinity; }
  function addCell(S, id) {
    if (S.cells.length < capOf(S)) S.cells.push(id || '');
    else if (id) { const i = S.cells.lastIndexOf(''); if (i >= 0) S.cells[i] = id; }
    S.N = S.cells.length;
  }
  // the cells taking a service card (or the skip) adds: Odel's autoN, none at the cap
  function svcAdd(S) { return Math.max(0, Math.min(S.cfg.autoN || 0, capOf(S) - S.N)); }

  // ---- cover ----
  // v0.29 cells covered by a die showing f on cell a of an N ring, left to right (clockwise): a - lo .. a + hi with
  // lo = floor((f - 1) / 2), hi = f - 1 - lo (1: a · 2: a, a+1 · 3: a-1..a+1 · 4: a-1..a+2 · 5: a-2..a+2 · 6: a-2..a+3)
  function coverOf(f, a, N) {
    const out = [], lo = Math.floor((f - 1) / 2), n = Math.min(f, N);
    for (let i = 0; i < n; i++) out.push(((a - lo + i) % N + N) % N);
    return out;
  }
  function aimOf(S, p) { return p && p.sq >= 0 ? coverOf(p.f, p.sq, S.N) : []; }
  // cov[c] = ids of the placed dice that cover cell c
  function coverMap(S) {
    const cov = [];
    for (let i = 0; i < S.N; i++) cov.push([]);
    S.bag.forEach(function (p) { if (p.sq >= 0) aimOf(S, p).forEach(function (c) { cov[c].push(p.id); }); });
    return cov;
  }
  // the board as if die id stood on sq (sq = -1: off the wheel)
  function coverWith(S, id, sq) {
    const p = pieceOf(S, id); if (!p) return coverMap(S);
    const was = p.sq;
    p.sq = sq;
    const cov = coverMap(S);
    p.sq = was;
    return cov;
  }
  // what cell c pays when it comes up with this cover:
  // { n, mult, kind, gold, dn, sum, amt, jack, sj, coin, re, total, dice: [{ id, f, pay, amt }] }
  // amt = the dice money (the dice shares add up to it), jack = the jackpot part (0 unless c is the covered jackpot cell)
  // dn = the 낮과 밤 multiplier (1 = none); it raises the dice money, not the jackpot
  // v0.76 kind = the cell's kind; sj = a covered 작은 잭팟 not taken yet this round, coin = a 동전 칸 (covered or not),
  // re = a 다시 칸 that still gives the spin back this round. total = all the money it pays
  function cellOf(S, cov, c) {
    const ids = cov[c] || [], n = ids.length, mult = multOf(S, n), kind = cellKind(S, c), gold = kind === 'gold', dn = dnOf(S, c);
    const g = (gold ? S.cfg.goldMul : 1) * dn;
    let sum = 0;
    const dice = ids.map(function (id) { const p = pieceOf(S, id), pay = piecePay(S, p); sum += pay; return { id: id, f: p.f, pay: pay, amt: Math.round(pay * mult * g) }; });
    const amt = n ? Math.round(sum * mult * g) : 0;
    if (dice.length) {   // shares add up exactly to amt: the biggest share takes the rounding
      const diff = amt - dice.reduce(function (s, d) { return s + d.amt; }, 0);
      let big = dice[0]; dice.forEach(function (d) { if (d.amt > big.amt) big = d; });
      big.amt += diff;
    }
    const jb = n ? jackBy(S, ids) : 1;
    const jack = n && c === S.jack ? Math.round(S.pot * jb) : 0;   // v0.31 the jackpot as it is (v0.75 x1.3 under a 잭팟 주사위)
    const sj = n && kind === 'sj' && !S.sjUsed[c] ? Math.round(S.cfg.sjMul * debtOf(S) * jb) : 0;
    const coin = kind === 'coin' ? Math.round(S.cfg.coinCell * debtOf(S)) : 0;
    const re = kind === 're' && S.reUsed < S.cfg.reN;
    return { n: n, mult: mult, kind: kind, gold: gold, dn: dn, sum: sum, amt: amt, jack: jack, sj: sj, coin: coin, re: re,
      total: amt + jack + sj + coin, dice: dice };
  }
  function payAt(S, c) { return cellOf(S, coverMap(S), c); }
  function piecePay(S, p) { return payOf(S, p.f, starOf(S, p)); }

  // ---- game ----
  function newGame(opt) {
    opt = opt || {};
    const cfg = mergeCfg(opt.cfg);
    const seed = (opt.seed === undefined || opt.seed === null) ? Math.floor(Math.random() * 1e9) : (opt.seed >>> 0);
    const char = opt.char && D.CHAR[opt.char] ? opt.char : '';
    const S = {
      v: 77, cfg: cfg, seed: seed, rng: D.mulberry32(seed), char: char,
      round: 1, spin: 0, phase: 'place', money: cfg.start, paid: 0, N: cfg.N0,
      slots: cfg.slots, spins: cfg.spins, draw: cfg.draw, held: {},
      // the weight of each number (v0.75 all 1; only the off 엘라 ability changes it). v0.77 no faceUp (decision A)
      faceW: [1, 1, 1, 1, 1, 1],
      own: [], nextUid: 1, drawn: [],   // v0.75 the dice bag and the uids drawn this round
      cells: [], reUsed: 0, sjUsed: {},   // v0.76 the cell deck, 다시 칸 spins given back and 작은 잭팟 cells taken this round
      bag: [], nextId: 1, placeSeq: 0, jack: -1, pot: 0,
      offer: null, coin: 0, last: null, lastEnd: null, log: [], picks: [], rolled: [],
      flips: 0, dn: -1,   // v0.30 리라's flips left this round, 루체 & 노테's day / night cells (dnOf)
      rrN: 0, crN: 0,     // v0.54 dice rolled again this round, service cards rolled again in this pick (each doubles the price)
      stats: { spins: 0, hits: 0, misses: 0, stacked: 0, jacks: 0, jackGot: 0, earned: 0, best: 0, rerolls: 0, maxN: 0,
        flips: 0, dnGot: 0, rokaGot: 0, diceRr: 0, spent: 0, gifts: 0, coinGot: 0, sjGot: 0, sjs: 0, res: 0,
        buys: { up: 0, face: 0, rmDie: 0, rmCell: 0 }, shopSpent: 0 }   // v0.77 the shop
    };
    for (let i = 0; i < cfg.N0; i++) S.cells.push('');
    if (abil(S) === 'rider') { S.faceW[4] += cfg.ellaAdd; S.faceW[5] += cfg.ellaAdd; }   // 엘라 출구 세기
    S.own = deckOf(S, opt.deck);
    startRound(S, opt.dice);
    return S;
  }
  // v0.75 draw: drawN(S) bag dice at random (a partial shuffle of the bag with the game RNG), each rolled on its own faces.
  // faces (tests): the tray is exactly these faces, piece i from bag die i.
  function drawDice(S, faces) {
    S.bag = []; S.drawn = [];
    if (faces) {
      faces.forEach(function (f, i) {
        const d = S.own[i % S.own.length];
        S.bag.push(newDie(S, f, d, d.faces.indexOf(f)));
        if (S.drawn.indexOf(d.uid) < 0) S.drawn.push(d.uid);
      });
      return;
    }
    const idx = S.own.map(function (_, i) { return i; }), n = drawN(S);
    for (let i = 0; i < n; i++) { const j = i + Math.floor(S.rng() * (idx.length - i)); const t = idx[i]; idx[i] = idx[j]; idx[j] = t; }
    idx.slice(0, n).forEach(function (i) {
      const d = S.own[i], fi = rollIdx(S, d.faces), p = newDie(S, d.faces[fi], d, fi);
      S.bag.push(p); S.drawn.push(d.uid);
    });
  }
  // a new round: dice drawn from the bag (opt dice = fixed faces for tests), the jackpot cell. v0.76 the special cells stay
  // where they are (no random gold cells); the 다시 칸 and 작은 잭팟 counts start again
  function startRound(S, faces) {
    drawDice(S, faces);
    S.rolled = S.bag.map(function (p) { return p.f; });
    S.N = S.cells.length;
    S.jack = S.cfg.jack ? Math.floor(S.rng() * S.N) : -1;
    S.pot = jackOf(S);
    S.spin = 0; S.phase = 'place'; S.offer = null; S.coin = 0;
    S.roundGot = 0; S.roundHits = 0; S.rrN = 0; S.crN = 0; S.reUsed = 0; S.sjUsed = {};
    S.flips = abil(S) === 'wanderer' ? S.cfg.flipN : 0;
    S.dn = abil(S) === 'prelate' ? (S.round % 2 === 1 ? 0 : 1) : -1;
  }

  // v0.30 리라 동전 뒤집기: turn die id to its opposite face (1-6, 2-5, 3-4) before the round's first spin.
  // The same die again turns it back and gives the flip back.
  function canFlip(S, id) {
    const p = pieceOf(S, id);
    if (abil(S) !== 'wanderer') return { ok: false, why: '리라만 주사위를 뒤집을 수 있어' };
    if (!canEdit(S)) return { ok: false, why: '첫 스핀 뒤엔 못 바꿔' };
    if (!p) return { ok: false, why: '없는 주사위' };
    if (!p.flip && S.flips <= 0) return { ok: false, why: '이번 라운드는 이미 뒤집었어' };
    return { ok: true, back: !!p.flip };
  }
  function flip(S, id) {
    const c = canFlip(S, id); if (!c.ok) return c;
    const p = pieceOf(S, id), from = p.f;
    p.f = 7 - p.f; p.fi = facesOf(S, p).indexOf(p.f);
    if (p.flip) { p.flip = false; S.flips++; S.stats.flips--; }
    else { p.flip = true; S.flips--; S.stats.flips++; }
    return { ok: true, id: id, from: from, to: p.f, back: c.back };
  }

  // ---- v0.54 ways to spend money ----
  function priceOf(share, debt, k) { return Math.max(1, Math.round(share * debt * k)); }
  // 주사위 다시 굴리기: the dice not on the wheel, before the round's first spin
  function rerollable(S) { return S.bag.filter(function (p) { return p.sq < 0; }); }
  function diceRerollCost(S) { return priceOf(S.cfg.rrDice || 0, debtOf(S), Math.pow(2, S.rrN || 0)); }
  function canRerollDice(S) {
    if (!(S.cfg.rrDice > 0)) return { ok: false, why: '다시 굴리기가 꺼져 있어' };
    if (!canEdit(S)) return { ok: false, why: '첫 스핀 뒤엔 못 바꿔' };
    if (!rerollable(S).length) return { ok: false, why: '꺼낸 주사위를 모두 베팅했어' };
    const cost = diceRerollCost(S);
    if (S.money < cost) return { ok: false, why: '칩이 ' + (cost - S.money) + ' 모자라', cost: cost };
    return { ok: true, cost: cost };
  }
  function rerollDice(S) {
    const c = canRerollDice(S); if (!c.ok) return c;
    const ids = [];
    S.money -= c.cost; S.rrN = (S.rrN || 0) + 1;
    S.stats.diceRr++; S.stats.spent += c.cost;
    S.bag.forEach(function (p) {
      if (p.sq >= 0) return;
      if (p.flip) { p.flip = false; S.flips++; S.stats.flips--; }   // a flipped die rolled again gives its flip back
      const faces = facesOf(S, p), fi = rollIdx(S, faces);
      p.f = faces[fi]; p.fi = fi; ids.push(p.id);
    });
    return { ok: true, cost: c.cost, ids: ids };
  }
  // 카드 다시 뽑기 (pick phase): a coin first, else money
  function cardRerollCost(S) { return priceOf(S.cfg.rrCard || 0, debtOf(S, S.round + 1), Math.pow(2, S.crN || 0)); }
  function canRerollCards(S) {
    if (S.phase !== 'pick') return { ok: false, why: '지금은 카드를 고를 때가 아니야' };
    if (S.coin > 0) return { ok: true, cost: 0, coin: true };
    if (!(S.cfg.rrCard > 0)) return { ok: false, why: '카드 다시 뽑기가 꺼져 있어' };
    const cost = cardRerollCost(S);
    if (S.money < cost) return { ok: false, why: '칩이 ' + (cost - S.money) + ' 모자라', cost: cost };
    return { ok: true, cost: cost };
  }
  // v0.77 눈 강화 is gone (decision A): an upgrade is a die's ★, from the shop or the service's ★ 하나

  // put die id on cell sq (only before the round's first spin). Several dice may share a cell.
  function canPlace(S, id, sq) {
    const p = pieceOf(S, id);
    if (!canEdit(S)) return { ok: false, why: '첫 스핀 뒤엔 못 바꿔' };
    if (!p) return { ok: false, why: '없는 주사위' };
    if (!(sq >= 0 && sq < S.N)) return { ok: false, why: '없는 칸' };
    if (p.sq === sq) return { ok: false, why: '이미 그 칸에 있어' };
    if (p.sq < 0 && placed(S).length >= S.slots) return { ok: false, why: '주사위는 ' + S.slots + '개까지 베팅할 수 있어' };
    return { ok: true };
  }
  function place(S, id, sq) {
    const c = canPlace(S, id, sq); if (!c.ok) return c;
    const p = pieceOf(S, id);
    p.sq = sq; p.at = ++S.placeSeq;
    return { ok: true };
  }
  function unplace(S, id) {
    const p = pieceOf(S, id);
    if (!canEdit(S)) return { ok: false, why: '첫 스핀 뒤엔 못 바꿔' };
    if (!p || p.sq < 0) return { ok: false, why: '베팅하지 않은 주사위' };
    p.sq = -1; p.at = 0;
    return { ok: true };
  }
  function clearBoard(S) {
    if (!canEdit(S)) return { ok: false, why: '첫 스핀 뒤엔 못 바꿔' };
    S.bag.forEach(function (p) { p.sq = -1; p.at = 0; });
    return { ok: true };
  }

  // one spin. forced = a cell (cheats and tests); otherwise drawn from the game RNG.
  function spin(S, forced) {
    if (S.phase === 'place') {
      if (!placed(S).length) return { ok: false, why: '주사위를 하나 이상 베팅해야 돌릴 수 있어' };
      S.phase = 'play';
    }
    if (S.phase !== 'play') return { ok: false, why: '지금은 돌릴 수 없어' };
    const N = S.N;
    const c = (Number.isInteger(forced) && forced >= 0 && forced < N) ? forced : Math.floor(S.rng() * N);
    const roka = abil(S) === 'warden' && lastSpin(S) ? S.cfg.rokaMul : 1;
    const cov = coverMap(S), cell = cellOf(S, cov, c);
    // v0.76 a 다시 칸 gives the spin back (reN a round): it is played, paid, and not counted
    if (cell.re) { S.reUsed++; S.stats.res++; } else S.spin++;
    S.stats.spins++;
    // v0.30 로카: the last spin's dice money x rokaMul (the shares again add up to it)
    if (roka !== 1 && cell.n) {
      const amt = Math.round(cell.amt * roka);
      cell.dice.forEach(function (d) { d.amt = Math.round(d.amt * roka); });
      const diff = amt - cell.dice.reduce(function (s, d) { return s + d.amt; }, 0);
      let big = cell.dice[0]; cell.dice.forEach(function (d) { if (d.amt > big.amt) big = d; });
      big.amt += diff;
      S.stats.rokaGot += amt - cell.amt;
      cell.amt = amt;
    }
    const e = { r: S.round, k: S.spin + (cell.re ? 1 : 0), sq: c, num: c + 1, dark: darkAt(S, c), gold: cell.gold, n: cell.n, mult: cell.mult,
      dn: cell.n ? cell.dn : 1, roka: cell.n ? roka : 1, kind: cell.kind, re: cell.re, coin: 0, sj: 0,
      hits: [], got: 0, miss: false, jackCell: c === S.jack, jack: false, pot: 0, potWas: S.pot, end: null };
    if (cell.n && cell.dn !== 1) S.stats.dnGot += cell.amt - Math.round(cell.amt / cell.dn);
    if (cell.coin) { S.money += cell.coin; e.got += cell.coin; e.coin = cell.coin; S.stats.coinGot += cell.coin; }   // v0.76 동전 칸
    if (cell.sj) { S.money += cell.sj; e.got += cell.sj; e.sj = cell.sj; S.sjUsed[c] = 1; S.stats.sjs++; S.stats.sjGot += cell.sj; }   // 작은 잭팟
    if (!cell.n) {
      e.miss = true; S.stats.misses++;   // no die on it (a 동전 칸 still paid its coins)
    } else {
      S.stats.hits++; S.roundHits++;
      if (cell.n >= 2) S.stats.stacked++;
      if (cell.n > S.stats.maxN) S.stats.maxN = cell.n;
      cell.dice.forEach(function (d) { e.hits.push({ id: d.id, f: d.f, amt: d.amt }); });
      S.money += cell.amt; e.got += cell.amt;
    }
    if (cell.jack > 0) {
      S.money += cell.jack; e.got += cell.jack; e.jack = true; e.pot = cell.jack;
      S.stats.jacks++; S.stats.jackGot += cell.jack;
      S.jack = -1;   // v0.31 the pot stays (the chip shows it greyed until the next round)
    }
    e.potNow = S.pot;
    S.stats.earned += e.got; S.roundGot += e.got;
    if (e.got > S.stats.best) S.stats.best = e.got;
    S.last = e; S.log.push(e);
    if (S.spin >= S.spins) endRound(S, e);
    return { ok: true, entry: e };
  }
  function endRound(S, e) {
    const end = { r: S.round, debt: debtOf(S), had: S.money, paid: false, short: 0, left: 0, last: S.round >= S.cfg.rounds };
    if (S.money < end.debt) {
      end.short = end.debt - S.money; S.phase = 'over';
    } else {
      S.money -= end.debt; S.paid += end.debt; end.paid = true; end.left = S.money;
      if (end.last) S.phase = 'cleared';
      else { S.phase = 'pick'; S.coin = 0; makeService(S); }
    }
    S.lastEnd = end;
    if (e) e.end = end;
    return end;
  }

  // ---- cards ----
  // the board cards left (v0.77 no face card: 귀한 눈 is gone)
  function canRule(S, id) {
    if (id === 'roll' && S.draw >= S.own.length) return false;   // v0.75 every die is drawn already
    const m = RULE[id].max; return !m || (S.held[id] || 0) < m;
  }
  // v0.77 a bag die can take one more ★ (below cfg.starMax), and whether any can (★ 하나 is offered, 주사위 강화 is open)
  function starOk(S, d) { return !!d && (d.st || 0) < S.cfg.starMax; }
  function starOpen(S) { return S.own.some(function (d) { return starOk(S, d); }); }
  // ---- v0.76 Odel's service (docs/deckbuild-plan.md 7; tools/bag-sim.js makeService) ----
  function cellOpen(S, id) { return cellCount(S, id) < D.CELL[id].max; }
  function diePool(S, t) { return D.SVC.filter(function (o) { return o.tier === t && (o.kind !== 'star' || starOpen(S)); }); }
  function cellPool(S, t) {
    return D.CELLS.filter(function (c) { return c.tier === t && cellOpen(S, c.id); }).map(function (c) { return { kind: 'cell', id: c.id, tier: c.tier }; });
  }
  function boardPool(S) {
    return RULES.filter(function (r) { return r.board && canRule(S, r.id); }).map(function (r) { return { kind: 'board', id: r.id, tier: 3 }; });
  }
  // a card from a pool entry, its number drawn now. tier = the place it is shown in (1..3)
  // { kind: 'die', k, n (fixed: its number) } · { kind: 'face', n } · { kind: 'star' } (v0.77) · { kind: 'cell', id } · { kind: 'board', id }
  function cardOf(S, o, t) {
    if (o.kind === 'die') return { kind: 'die', k: o.k, n: o.n ? pickOf(S, o.n) : 0, tier: t };
    if (o.kind === 'face') return { kind: 'face', n: pickOf(S, o.n), tier: t };
    if (o.kind === 'star') return { kind: 'star', id: 'star', tier: t };
    return { kind: o.kind, id: o.id, tier: t };
  }
  // three cards, one per tier: the tier-3 place is a board card with chance pBoard; else die-side (svcDie) or a special cell,
  // the other side when one has nothing left, then a lower tier. A place with nothing at all stays empty
  function makeService(S) {
    const out = [];
    for (let t = 1; t <= 3; t++) {
      if (t === 3 && S.cfg.pBoard > 0 && S.rng() < S.cfg.pBoard) {
        const bp = boardPool(S);
        if (bp.length) { out.push(cardOf(S, pickOf(S, bp), t)); continue; }
      }
      const wantDie = S.rng() < S.cfg.svcDie;
      let pool = wantDie ? diePool(S, t) : cellPool(S, t);
      if (!pool.length) pool = wantDie ? cellPool(S, t) : diePool(S, t);
      for (let u = t - 1; !pool.length && u >= 1; u--) pool = diePool(S, u).concat(cellPool(S, u));
      if (pool.length) out.push(cardOf(S, pickOf(S, pool), t));
    }
    S.offer = out;
    return out;
  }
  // three new cards: a coin (no character gives one) or money (서비스 다시 뽑기, canRerollCards)
  function reroll(S) {
    const c = canRerollCards(S); if (!c.ok) return c;
    if (c.coin) S.coin--;
    else { S.money -= c.cost; S.crN = (S.crN || 0) + 1; S.stats.spent += c.cost; }
    S.stats.rerolls++;
    return { ok: true, cost: c.cost, cards: makeService(S) };
  }
  function applyRule(S, id) {
    S.held[id] = (S.held[id] || 0) + 1;
    if (id === 'slot') { S.slots++; S.draw++; }   // v0.75 draw (was roll)
    else if (id === 'spin') S.spins++;
    else if (id === 'roll') S.draw++;
  }
  // can card i be taken with opt: a die card { add: true } (room in the bag) or { swap: uid } (that bag die goes; a full bag
  // must), a face card { uid, fi } (that die's face fi becomes the card's number), v0.77 ★ 하나 { uid } (a die below ★★).
  // Other cards need nothing.
  // A refusal says what is missing: need 'die' (pick a bag die, full = no room), 'face' (pick one of its faces)
  function canTake(S, i, opt) {
    if (S.phase !== 'pick' || !S.offer || !S.offer[i]) return { ok: false, why: '고를 카드가 없다' };
    const c = S.offer[i];
    opt = opt || {};
    if (c.kind === 'die') {
      if (opt.swap) return ownOf(S, opt.swap) ? { ok: true } : { ok: false, why: '없는 주사위', need: 'die' };
      if (S.own.length >= S.cfg.bagMax) return { ok: false, why: '가방이 가득 · 내줄 주사위를 골라', need: 'die', full: true };
      return opt.add ? { ok: true } : { ok: false, why: '넣을 자리를 골라', need: 'die' };
    }
    if (c.kind === 'face') {
      const d = ownOf(S, opt.uid);
      if (!d) return { ok: false, why: '면을 바꿀 주사위를 골라', need: 'die' };
      if (!(opt.fi >= 0 && opt.fi < 6)) return { ok: false, why: '바꿀 면을 골라', need: 'face' };
      if (d.faces[opt.fi] === c.n) return { ok: false, why: '이미 ' + c.n + '눈이야', need: 'face' };
    }
    if (c.kind === 'star') {
      const d = ownOf(S, opt.uid);
      if (!d) return { ok: false, why: '★ 를 달 주사위를 골라', need: 'die' };
      if (!starOk(S, d)) return { ok: false, why: '이미 ★★ 야', need: 'die' };
    }
    return { ok: true };
  }
  // take card i (canTake); Odel's new cell comes with it (the card's special cell when it is a cell card), then the next round
  // (v0.77 or the shop: afterService). res.out = the bag die that went (a swap)
  function pickCard(S, i, opt) {
    const ck = canTake(S, i, opt); if (!ck.ok) return ck;
    const c = S.offer[i];
    opt = opt || {};
    let out = null;
    if (c.kind === 'die') {
      if (opt.swap) { out = ownOf(S, opt.swap); S.own.splice(S.own.indexOf(out), 1); }
      S.own.push(dieOfKind(S, c.k === 'fixed' ? 'fixed:' + c.n : c.k));
    } else if (c.kind === 'face') {
      const d = ownOf(S, opt.uid);
      d.faces[opt.fi] = c.n;
    } else if (c.kind === 'star') {
      const d = ownOf(S, opt.uid);
      d.st = (d.st || 0) + 1;
    } else if (c.kind === 'board') applyRule(S, c.id);
    const add = svcAdd(S);
    for (let k = 0; k < add; k++) addCell(S, k === 0 && c.kind === 'cell' ? c.id : '');
    if (!add && c.kind === 'cell') addCell(S, c.id);   // at the cap: it takes a plain cell's place
    S.picks.push({ r: S.round, kind: c.kind, id: c.id || c.k, n: c.n || 0, out: out ? out.k : '' });
    S.offer = null;
    afterService(S);
    return { ok: true, card: c, out: out, gift: 0, shop: S.phase === 'shop' };
  }
  // 용돈: no card, skipGift x the next debt now (Odel still adds her cell)
  function giftOf(S) { return Math.round(S.cfg.skipGift * debtOf(S, S.round + 1)); }
  function skipService(S) {
    if (S.phase !== 'pick') return { ok: false, why: '지금은 카드를 고를 때가 아니야' };
    const gift = giftOf(S);
    S.money += gift; S.stats.gifts += gift;
    const add = svcAdd(S);
    for (let k = 0; k < add; k++) addCell(S, '');
    S.picks.push({ r: S.round, kind: 'skip', id: 'skip', n: 0, out: '' });
    S.offer = null;
    afterService(S);
    return { ok: true, gift: gift, shop: S.phase === 'shop' };
  }
  function nextRound(S) { S.round++; startRound(S); }

  // ---- v0.77 the shop (docs/deckbuild-plan.md 8; tools/bag-sim.js shopVisit) ----
  // after the service of a round in cfg.shopAt the shop opens (phase 'shop'), else the next round starts. The tray is put
  // away (no dice on the wheel, no jackpot cell) so the wheel's cells can be picked for 칸 없애기
  function shopAfter(S, r) { return (S.cfg.shopAt || []).indexOf(r || S.round) >= 0 && (r || S.round) < S.cfg.rounds; }
  function afterService(S) {
    if (!shopAfter(S)) { nextRound(S); return; }
    S.phase = 'shop'; S.bag = []; S.jack = -1; S.shopBuys = [];
  }
  function shopOf(id) { for (let i = 0; i < D.SHOP.length; i++) if (D.SHOP[i].id === id) return D.SHOP[i]; return null; }
  // the price of good id: share x the next round's debt (주사위 강화 x (the die's ★ + 1): uid, or st = the level it goes from)
  function shopPrice(S, id, uid, st) {
    const g = shopOf(id); if (!g) return 0;
    const d = uid ? ownOf(S, uid) : null;
    const lv = id === 'up' ? (d ? d.st || 0 : st || 0) + 1 : 1;
    return priceOf(g.p, debtOf(S, S.round + 1), lv);
  }
  // can good id be bought at all now (the shop tile): something to buy it for. The money is checked per pick (canBuy)
  function shopOpen(S, id) {
    if (S.phase !== 'shop') return { ok: false, why: '상점이 열려 있지 않아' };
    if (id === 'up' && !starOpen(S)) return { ok: false, why: '모든 주사위가 ★★' };
    if (id === 'rmDie' && S.own.length <= S.cfg.bagMin) return { ok: false, why: '주사위는 적어도 ' + S.cfg.bagMin + '개 남겨야 해' };
    if (id === 'rmCell' && (S.N <= S.cfg.cellMin || cellCount(S, '') < 1)) return { ok: false, why: '칸은 적어도 ' + S.cfg.cellMin + '칸 남겨야 해' };
    if (!shopOf(id)) return { ok: false, why: '없는 상품' };
    return { ok: true };
  }
  // can good id be bought with opt: up { uid } · face { uid, fi, n } · rmDie { uid } · rmCell { sq } (a plain cell).
  // A refusal says what is missing: need 'die' · 'face' · 'num' · 'cell'
  function canBuy(S, id, opt) {
    const o = shopOpen(S, id); if (!o.ok) return o;
    opt = opt || {};
    if (id === 'rmCell') {
      if (!(opt.sq >= 0 && opt.sq < S.N)) return { ok: false, why: '없앨 칸을 골라', need: 'cell' };
      if (S.cells[opt.sq]) return { ok: false, why: '보통 칸만 없앨 수 있어', need: 'cell' };
    } else {
      const d = ownOf(S, opt.uid);
      if (!d) return { ok: false, why: '주사위를 골라', need: 'die' };
      if (id === 'up' && !starOk(S, d)) return { ok: false, why: '이미 ★★ 야', need: 'die' };
      if (id === 'face') {
        if (!(opt.fi >= 0 && opt.fi < 6)) return { ok: false, why: '바꿀 면을 골라', need: 'face' };
        if (!(opt.n >= 1 && opt.n <= 6)) return { ok: false, why: '새 눈을 골라', need: 'num' };
        if (d.faces[opt.fi] === opt.n) return { ok: false, why: '이미 ' + opt.n + '눈이야', need: 'num' };
      }
    }
    const cost = shopPrice(S, id, opt.uid);
    if (S.money < cost) return { ok: false, why: '칩이 ' + (cost - S.money) + ' 모자라', cost: cost };
    return { ok: true, cost: cost };
  }
  // buy good id (canBuy). res.die = the bag die changed or taken out, res.sq = the cell taken out
  function buy(S, id, opt) {
    const c = canBuy(S, id, opt); if (!c.ok) return c;
    opt = opt || {};
    const d = opt.uid ? ownOf(S, opt.uid) : null;
    if (id === 'up') d.st = (d.st || 0) + 1;
    else if (id === 'face') d.faces[opt.fi] = opt.n;
    else if (id === 'rmDie') S.own.splice(S.own.indexOf(d), 1);
    else if (id === 'rmCell') { S.cells.splice(opt.sq, 1); S.N = S.cells.length; }
    S.money -= c.cost; S.stats.spent += c.cost; S.stats.shopSpent += c.cost; S.stats.buys[id]++;
    S.shopBuys.push({ id: id, cost: c.cost, k: d ? d.k : '', st: d ? d.st || 0 : 0 });
    return { ok: true, id: id, cost: c.cost, die: d, sq: id === 'rmCell' ? opt.sq : -1 };
  }
  function leaveShop(S) {
    if (S.phase !== 'shop') return { ok: false, why: '상점이 열려 있지 않아' };
    nextRound(S);
    return { ok: true };
  }

  // ---- reads for the screen ----
  // the whole wheel now: cov, cells[c] (cellOf), how many cells are covered, the chance and money a spin is worth
  function analysis(S) {
    const cov = coverMap(S), N = S.N, cells = [];
    let covered = 0, ev = 0, maxN = 0;
    for (let c = 0; c < N; c++) {
      const x = cellOf(S, cov, c); cells.push(x);
      ev += x.total;   // v0.76 a 동전 칸 pays covered or not
      if (!x.n) continue;
      covered++; if (x.n > maxN) maxN = x.n;
    }
    const jackAim = S.jack >= 0 && cov[S.jack].length > 0;
    return { cov: cov, cells: cells, covered: covered, chance: N ? covered / N : 0, ev: N ? ev / N : 0, maxN: maxN,
      jackAim: jackAim, jackPay: jackAim ? cells[S.jack].jack : 0 };
  }

  // ---- cheats (testing only; they use Math.random, never the game RNG) ----
  function anyOf(arr) { return arr.length ? arr[Math.floor(Math.random() * arr.length)] : -1; }
  // a cell for a forced spin: hit, miss, stack, best, or v0.76 a special cell's id (gold, coin, re, sj: a covered one first)
  function cheatCell(S, kind) {
    const cov = coverMap(S), N = S.N, out = [], sp = [];
    for (let c = 0; c < N; c++) {
      const n = cov[c].length;
      if (kind === 'hit' && n && c !== S.jack) out.push(c);
      else if (kind === 'miss' && !n) out.push(c);
      else if (kind === 'stack' && n >= 2 && c !== S.jack) out.push(c);
      else if (D.CELL[kind] && S.cells[c] === kind) (n ? out : sp).push(c);
    }
    if (D.CELL[kind] && !out.length) return anyOf(sp);
    if (kind === 'best') {
      let best = -1, bv = -1;
      for (let c = 0; c < N; c++) { const v = cellOf(S, cov, c).amt; if (c !== S.jack && v > bv) { bv = v; best = c; } }
      return bv > 0 ? best : -1;
    }
    return anyOf(out);
  }
  // move the jackpot cell onto a covered cell (the most overlapped one when top) and return it, or -1
  function cheatJack(S, top) {
    if (!S.cfg.jack) return -1;
    const cov = coverMap(S), ok = [];
    let maxN = 0;
    for (let c = 0; c < S.N; c++) if (cov[c].length > maxN) maxN = cov[c].length;
    for (let c = 0; c < S.N; c++) if (cov[c].length && (!top || cov[c].length === maxN)) ok.push(c);
    const c = anyOf(ok);
    if (c >= 0) S.jack = c;
    return c;
  }
  // v0.76 turn a cell into special cell id (the plain cell a die covers first, else any plain cell); returns it, or -1
  function cheatPutCell(S, id) {
    if (!D.CELL[id]) return -1;
    const cov = coverMap(S), plain = [], hit = [];
    for (let c = 0; c < S.N; c++) if (!S.cells[c] && c !== S.jack) (cov[c].length ? hit : plain).push(c);
    const c = hit.length ? anyOf(hit) : anyOf(plain);
    if (c >= 0) S.cells[c] = id;
    return c;
  }
  function cheatMoney(S, n) { S.money += n; return S.money; }
  function cheatSpin(S) { if (S.spin > 0 && (S.phase === 'play' || S.phase === 'place')) { S.spin--; return true; } return false; }
  // v0.87.61 (T-1211-29b, docs/tutorial-plan.md 10-3 · 3) the tutorial board's wish: the chips won turn into one more tray die
  // (the bag's first die, rolled with the UI dice) and the board is set again for a fresh first spin, any number of dice on it
  function tutWish(S) {
    const d = S.own[0], fi = Math.floor(Math.random() * d.faces.length);
    S.bag.forEach(function (p) { p.sq = -1; p.at = 0; });
    S.bag.push(newDie(S, d.faces[fi], d, fi));
    S.money = 0; S.spin = 0; S.phase = 'place'; S.slots = S.bag.length;
  }
  // ... every die goes on so that the jackpot cell is its first (counter-clockwise end) cell: the cell before it stays bare
  function tutAllIn(S) {
    S.bag.forEach(function (p) { p.sq = ((S.jack + Math.floor((p.f - 1) / 2)) % S.N + S.N) % S.N; p.at = ++S.placeSeq; });
    return ((S.jack - 1) % S.N + S.N) % S.N;   // the cell the wish spin stops on
  }
  // end the round now with enough money to pay it
  function cheatRound(S) {
    if (S.phase !== 'place' && S.phase !== 'play') return null;
    S.money = Math.max(S.money, debtOf(S));
    S.phase = 'play'; S.spin = S.spins;
    return endRound(S, null);
  }

  const api = {
    D: D, mergeCfg: mergeCfg, newGame: newGame, debtOf: debtOf, nOf: nOf, numOf: numOf, darkAt: darkAt, abil: abil, charOf: charOf,
    payOf: payOf, chanceOf: chanceOf, multOf: multOf, pieceOf: pieceOf, pieceAt: pieceAt, diceAt: diceAt, placed: placed, canEdit: canEdit,
    isGold: isGold, coverOf: coverOf, aimOf: aimOf, coverMap: coverMap, coverWith: coverWith, cellOf: cellOf, payAt: payAt,
    piecePay: piecePay, canPlace: canPlace, place: place, unplace: unplace, clearBoard: clearBoard, spin: spin,
    dnOf: dnOf, lastSpin: lastSpin, jackOf: jackOf, canFlip: canFlip, flip: flip, reroll: reroll, pickCard: pickCard, analysis: analysis,
    diceRerollCost: diceRerollCost, canRerollDice: canRerollDice, rerollDice: rerollDice, cardRerollCost: cardRerollCost,
    canRerollCards: canRerollCards,
    deckOf: deckOf, ownOf: ownOf, kindOf: kindOf, facesOf: facesOf, drawN: drawN, jackBy: jackBy, rerollable: rerollable,
    cellKind: cellKind, cellCount: cellCount, addCell: addCell, svcAdd: svcAdd, makeService: makeService, canTake: canTake,
    giftOf: giftOf, skipService: skipService, canRule: canRule, tutWish: tutWish, tutAllIn: tutAllIn,
    starOf: starOf, starOk: starOk, starOpen: starOpen,   // v0.77 a die's ★
    shopAfter: shopAfter, shopOf: shopOf, shopPrice: shopPrice, shopOpen: shopOpen, canBuy: canBuy, buy: buy, leaveShop: leaveShop,
    cheatCell: cheatCell, cheatJack: cheatJack, cheatMoney: cheatMoney, cheatSpin: cheatSpin, cheatRound: cheatRound, cheatPutCell: cheatPutCell
  };
  root.I3 = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
