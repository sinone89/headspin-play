/* I-0003 game A: dice roulette. Dice faces, rule cards, starting characters, the dealer and default settings.
   Works in the browser (window.I3DATA) and in Node (require). All numbers are temporary.
   v0.28 (admin plan "베팅 시스템 변경", 2026-12-05; docs/dice-bet.md, tools/dice-sim.js): the chess pieces are gone.
   Each round dice are rolled; a die covers as many cells in a row as its pips, lower pips pay more, overlapping dice
   multiply the cell. Odel's jackpot cell holds a growing pot. Character abilities are off for now (v0.30: on again, one each).
   Kept from v0.27: debt payback, the growing wheel, the card after each paid round (+N칸), gold cells.
   v0.29 (admin, 2026-12-05): a die covers the cells left and right of it (its own in the middle), high faces are rolled less
   often (CFG.faceW), and two face cards raise one face's chance (단골 눈) or its pay (귀한 눈).
   v0.31 (admin "잭팟도 더 간단한 규칙으로", 2026-12-07): the jackpot is this round's debt (CFG.jackMul), paid as it is.
   v0.75 (admin "①단계 시작", 2026-12-09; docs/deckbuild-plan.md 3rd edition, step 1): a dice bag. Each character owns six
   dice (CHARS deck) of the kinds in DICE; a round draws CFG.draw of them at random and each rolls one of its own six faces,
   every face as often as the others (the hidden face weights faceW are gone). The abilities are off (CFG.abil 0); the rule
   cards, 눈 강화 and the rerolls stay. tools/bag-sim.js step=1 plays the same rule.
v0.76 (step 2, T-1209-08): the wheel is a cell deck (CELLS: 금 칸 · 동전 칸 · 다시 칸 · 작은 잭팟, fixed on the board), Odel
adds a cell a round, and her service (SVC: dice, face cards, 귀한 눈, special cells, the board cards in RULES) takes the rule
cards' place. tools/bag-sim.js step=2 plays the same rule.
v0.77 (step 3, T-1209-10, admin decision A): the shop (SHOP, after the service of rounds CFG.shopAt) and a ★ per die (CFG.starMax);
귀한 눈 · 눈 강화 are gone, ★ 하나 takes 귀한 눈's service place. tools/bag-sim.js step=3 plays the same rule. */
(function (root) {
  'use strict';

  // die faces 1..6: the text glyph (logs, tooltips). The screen draws pips (ui.js dieHtml).
  const FACES = ['', '⚀', '⚁', '⚂', '⚃', '⚄', '⚅'];

  // v0.76 (step 2, docs/deckbuild-plan.md 7 · 9) the rule cards left: the three board cards of Odel's service (tier 3, at most
  // max each; 주사위 하나 더 not once every die is drawn). 덤 · 두둑한 판 · 위로금 · 단골 눈 · 용돈 (now the service's skip) and the
  // random 금 칸 are gone (the gold cell is a cell of the wheel now, CELLS). icon = the text-only stand-in (art/e/icon/card_<id>).
  // v0.77 귀한 눈 is gone too (decision A: no number upgrades; the service's ★ 하나 is in its place, SVC)
  const RULES = [
    { id: 'slot',  name: '베팅 하나 더',   tier: 3, max: 2, board: true, icon: '➕', text: '베팅 +1 · 꺼내기 +1' },   // v0.75 꺼내기 = dice drawn from the bag
    { id: 'spin',  name: '한 번 더',       tier: 3, max: 2, board: true, icon: '🔁', text: '라운드마다 스핀 +1' },
    { id: 'roll',  name: '주사위 하나 더', tier: 3, max: 2, board: true, icon: '🎲', text: '꺼내기 +1' }
  ];
  const RULE = {};
  RULES.forEach(function (r) { RULE[r.id] = r; });

  // v0.76 special cells (docs/deckbuild-plan.md 5): fixed on the wheel, each from a service card of its tier, at most max on the
  // board. A new cell goes in at the top seam (after the last number). The looks are drawn in code till the art comes.
  //   gold  the dice money on it x CFG.goldMul       coin  CFG.coinCell x this debt when it comes up, covered or not
  //   re    the spin is given back (CFG.reN a round)  sj    covered: CFG.sjMul x this debt, once a round (x jackDie under a 잭팟 주사위)
  const CELLS = [
    { id: 'gold', name: '금 칸',      tier: 1, max: 4, icon: '✨', color: '#ffd23a', text: '베팅한 주사위 칩 ×2' },
    { id: 'coin', name: '동전 칸',   tier: 1, max: 3, icon: '🪙', color: '#7fe0c8', text: '나오면 베팅 안 해도 받기' },
    { id: 're',   name: '다시 칸',   tier: 2, max: 2, icon: '🔄', color: '#7fb2ff', text: '나오면 스핀 돌려받기' },
    { id: 'sj',   name: '작은 잭팟 칸', tier: 3, max: 2, icon: '♦', color: '#ff6f9a', text: '베팅하고 나오면 한 번' }
  ];
  const CELL = {};
  CELLS.forEach(function (c) { CELL[c.id] = c; });

  // v0.76 Odel's service (docs/deckbuild-plan.md 7): the die-side cards by tier (tools/bag-sim.js DIE_OFFERS, the stake die on
  // hold): a die (fixed: its number drawn from n), a face card (one face of one bag die becomes a number drawn from n) and,
  // v0.77, ★ 하나 (one bag die below ★★ gets a ★; not offered once every die is ★★). Each card is die-side with chance
  // CFG.svcDie, else a special cell of its tier; a side with nothing left gives the other, then a lower tier. The tier-3 card
  // is a board card with chance CFG.pBoard.
  // v0.87.31 (T-1211-11, the head's rule): the even die (2 4 6) is tier 1 as the big die, the odd die (1 3 5) tier 2 as the
  // small one; the jackpot die moves up to tier 3 in the twin die's place (tools/bag-sim.js oe=1)
  const SVC = [
    { kind: 'die', k: 'high', tier: 1 }, { kind: 'die', k: 'fixed', n: [4, 5, 6], tier: 1 }, { kind: 'face', n: [4, 5, 6], tier: 1 },
    { kind: 'die', k: 'even', tier: 1 },
    { kind: 'die', k: 'low', tier: 2 }, { kind: 'die', k: 'coin', tier: 2 }, { kind: 'die', k: 'fixed', n: [1, 2, 3], tier: 2 },
    { kind: 'die', k: 'odd', tier: 2 }, { kind: 'face', n: [1, 2, 3], tier: 2 }, { kind: 'star', tier: 2 },
    { kind: 'die', k: 'jack', tier: 3 }
  ];
  // v0.77 the shop (docs/deckbuild-plan.md 8; tools/bag-sim.js p_*): four goods, always the same, p x the next round's debt
  // (주사위 강화 x (the die's ★ + 1)), bought as often as the money allows. icon = the stand-in drawn in code (ui.js shopIc,
  // skin.css .shI-<id>) till the art comes
  const SHOP = [
    { id: 'up',     name: '주사위 강화', p: 0.25, icon: '★', text: '주사위 하나 ★ · 당첨 ×2 → ×3' },
    { id: 'face',   name: '면 바꾸기',   p: 0.15, icon: '⚂', text: '면 하나를 고른 눈으로' },
    { id: 'rmDie',  name: '주사위 버리기', p: 0.2,  icon: '−', text: '가방에서 하나 버리기' },
    { id: 'rmCell', name: '칸 없애기',     p: 0.5,  icon: '✂', text: '보통 칸 하나 없애기' }
  ];

  // v0.75 dice kinds (docs/deckbuild-plan.md 3): a die differs from another only by its six faces and its look; the cover
  // (its pips) and the pay table are the same for all. One does a little more: jack (the jackpot cell it covers pays
  // x CFG.jackDie). v0.87.31 (T-1211-11, admin "홀·짝 주사위로") odd and even take the twin die's place: a day die rolling
  // only 1 3 5 and a night die only 2 4 6 (their looks: docs/art-dice-1211.md 3, till its pictures). fixed shows one number on all six
  // faces (core deckOf 'fixed:3'); no start bag holds one (step 2, Odel's service). The looks are temporary, drawn in code
  // (ui.js, style.css .dk-*) until the art lead's dice come: color = the body, pip = the pips, mark = a small sign.
  // v0.76.1 (admin: "주사위 이름과 효과가 짧은 텍스트로 … 기본주사위, 1~6의 눈 등장") text = the one short effect line the zoom,
  // the bag window and the service card show under the name ({n} = a fixed die's number). No face grid anywhere any more.
  const DICE = [
    { id: 'base',  name: '기본 주사위',   faces: [1, 2, 3, 4, 5, 6], text: '1~6 눈 등장',   color: '#f4ecd8', pip: '#1d1b22', mark: '' },
    { id: 'low',   name: '작은 주사위',   faces: [1, 1, 2, 2, 3, 3], text: '1~3 눈만',      color: '#7fb2ff', pip: '#0f2450', mark: '▾' },
    { id: 'high',  name: '큰 주사위',     faces: [4, 4, 5, 5, 6, 6], text: '4~6 눈만',      color: '#86d49a', pip: '#123a1e', mark: '▴' },
    { id: 'coin',  name: '동전 주사위',   faces: [1, 1, 1, 6, 6, 6], text: '1 아니면 6',    color: '#cfd6de', pip: '#2b3038', mark: '◐' },
    { id: 'fixed', name: '고정 주사위',   faces: null,               text: '늘 {n}눈',      color: '#3a3940', pip: '#f4ecd8', mark: '■' },
    { id: 'odd',   name: '홀수 주사위',   faces: [1, 3, 5, 1, 3, 5], text: '1 · 3 · 5만',   color: '#e9845a', pip: '#3b1a12', mark: '☀' },
    { id: 'even',  name: '짝수 주사위',   faces: [2, 4, 6, 2, 4, 6], text: '2 · 4 · 6만',   color: '#a49ef2', pip: '#f2dc8a', mark: '☾' },   // color: the name and band tint (its body #2c2a5e is too dark to read on the window)
    { id: 'jack',  name: '잭팟 주사위',   faces: [1, 2, 3, 4, 5, 6], text: '잭팟 칸 ×1.3',  color: '#ff8a8a', pip: '#4a0a12', mark: '♦' }
  ];
  const DIE = {};
  DICE.forEach(function (d) { DIE[d.id] = d; });

  // v0.29 settings = tools/dice-sim.js DEF with the debt below (2000 games: the smart bot clears about 40%). Numbers are temporary.
  const CFG = {
    N0: 12,                       // cells at the start (numbered 1..N, no 0)
    capN: 36,                     // the wheel stops growing here (a special cell then takes a plain cell's place)
    autoN: 1,                     // v0.76 cells Odel adds after every paid round (a special cell card makes it that cell)
    rounds: 10,                   // paying the last round's debt wins the run
    spins: 5,                     // free spins a round (한 번 더: +1)
    // v0.75 the dice bag (docs/deckbuild-plan.md 2): the character's six dice; draw of them come out a round (at most all)
    draw: 4,                      // dice drawn from the bag at the round start (주사위 하나 더 · 베팅 하나 더: +1); was roll 5
    bagMax: 7,                    // dice the bag can hold (step 1 adds none: the bag window shows the empty place)
    bagMin: 4,                    // dice it keeps at least (the shop's 주사위 버리기, step 3)
    cellMin: 10,                  // v0.77 cells the wheel keeps at least (the shop's 칸 없애기)
    shopAt: [3, 6, 9],            // v0.77 the shop opens after the service of these rounds
    starMax: 2,                   // v0.77 ★ a die can carry: it pays x (1 + ★), ★ x2 · ★★ x3 (shop 주사위 강화 · service ★ 하나)
    jackDie: 1.3,                 // a jackpot cell covered by a 잭팟 주사위 pays its jackpot x this (once, however many)
    slots: 3,                     // dice you may put on the wheel (베팅 하나 더: +1)
    start: 0,                     // money at the start
    debt: [45, 65, 85, 105, 130, 165, 210, 280, 370, 480],   // the debt of round r (sum 1935; v0.28 50..520 sum 2090)
    pay: [90, 40, 24, 16, 12, 10],   // money a die pays by its pips (1..6); it covers that many cells, centred on its own
    // v0.75 no faceW: each of a die's six faces weighs 1 (v0.29 weighed the numbers 24/21/18/15/12/10, high ones rarer)
    // v0.77 no valueAdd · faceMax: 귀한 눈 · 눈 강화 are gone (starMax above)
    stack: 0.25,                  // a cell covered by n dice pays (sum of their pays) x (1 + stack x (n - 1))
    jack: 1,                      // Odel's jackpot cell on (0 = off)
    jackMul: 1,                   // v0.31 the jackpot = jackMul x this round's debt, paid as it is (no growth, no carry-over, no overlap x)
    // v0.76 special cells (CELLS): what each pays or does
    goldMul: 2,                   // 금 칸: the dice money on it x this
    coinCell: 0.3,                // 동전 칸: x this round's debt when it comes up, covered or not
    reN: 3,                       // 다시 칸: spins given back at most this many times a round (all 다시 칸 together)
    sjMul: 0.75,                  // 작은 잭팟: x this round's debt, covered, once a round per cell
    // v0.76 Odel's service (SVC): free after every paid round, one card per tier, or the skip
    svcDie: 0.67,                 // a card is die-side (a die, a face card, 귀한 눈) this often, else a special cell
    pBoard: 0.15,                 // the tier-3 card is a board card (베팅 하나 더 · 한 번 더 · 주사위 하나 더) this often
    skipGift: 0.1,                // 용돈 (the skip): money now = this x the next round's debt (Odel still adds her cell; plan 0.2
                                  // won 48-54% in tools/bag-sim.js step=2, the bot skipping 1.7 cards a run: 0.1 47-50%)
    // v0.54 ways to spend money (core.js; 0 turns one off). Prices are shares of a debt, so they stay dear as the debts grow
    rrDice: 0.1,                  // 주사위 다시 굴리기: the first x this round's debt, each more in the round x2
    rrCard: 0.1,                  // v0.76 서비스 다시 뽑기 (was 카드): the first x the next round's debt, each more in the pick x2
                                  // v0.77 no upFace (눈 강화 is gone: the shop's 주사위 강화, SHOP)
    // v0.30 character abilities (docs/dice-bet.md 14; the sim plays them with abil=): 1 = on, 0 = every character plays plain.
    // v0.75 off: the start bag is the character now (CHARS deck). The code stays for a test, not in the settings
    abil: 0,
    flipN: 1,                     // 리라 동전 뒤집기: dice flipped a round (f -> 7 - f)
    quinnJack: 1.5,               // 퀴니 판 키우기: the jackpot x this (v0.31; v0.30 the pot grew x2)
    ellaAdd: 1.25,                // 엘라 출구 세기: + this weight to the faces 5 and 6 (v0.75 on weights of 1; v0.30 +25 on 12 / 10)
    twinsMul: 1.2,                // 루체 & 노테 낮과 밤: odd rounds light cells, even rounds dark cells, dice money x this
    rokaMul: 1.5                  // 로카 끝까지 지키기: the round's last spin, dice money x this
  };

  // starting characters (v0.12). v0.28: no start pieces; they differ by look and lines. v0.30: one ability each again.
  //   text     one short line on the pick card
  //   deck     v0.75 the six dice the character starts with (DICE ids; core.js deckOf), shown on the pick card
  //   ability  { id, name, text, more }: the one ability (core.js reads the character id; cfg.abil = 0 turns them off,
  //            as v0.75 does); more = an extra line for its tooltip
  // name, role, alias, colours, persona, art and lines are presentation only.
  // v0.44 lines v6 (admin "대사와 말투가 너무 유치하지 않게 전면 수정"; docs/char-personality.md 9절): no exclamation marks,
  // no yawns or swearing, the "……" / "…" openers one line in three at most, the twins talk as the grown women they are
  // (bodies of ten, 26 inside), each sin shown through a thing (coin, porch light, safety line, lighter, tea, screen), never
  // said outright. The unused keys (relic, boss, round) are gone.
  // Every line is an answer to what Odel just said (NPC below lists which of her keys each one answers), so none of them
  // opens a new subject:
  //   lines   pick (her greeting), aim (her jackpot bait), place (a die put down), win, miss, big (a big hit or a streak),
  //           jackpot, danger (last spin, still short), idle (a long pause), paid (the settle box), lose (game over),
  //           goal (run won), spite (her jab after a retry, or a fourth-wall line).
  //           Each is a list; one is picked at random (UI dice, the game RNG is untouched). '\n' = two voices.
  //   roundBy {round: line}: the answer to NPC.roundAt[r] when the next round opens after round r was paid (1..9).
  //           1-3 the surface, 4-7 it cracks, 8-9 the truth leaks (char-personality 3-9).
  const CHARS = [
    { id: 'wanderer', name: '리라', role: '대리기사', alias: '마지막 한 닢', glyph: '✦',
      color: '#a874ff', color2: '#3d2370', art: 'art/stand/lira.webp',
      persona: '밤마다 가로등 아래서 콜을 기다리던 대리기사 · 정할 땐 동전을 던진다',
      text: '밤길은 동전이 고른다',   // v0.87.49 (T-1211-28a, docs/story-e.md 5) the night driver
      deck: ['coin', 'coin', 'coin', 'coin', 'coin', 'coin'],   // v0.75 동전 6
      ability: { id: 'flip', name: '동전 뒤집기', text: '라운드마다 주사위 하나 뒤집기', more: '1↔6 · 2↔5 · 3↔4' },
      lines: {
        "pick": ["알았어, 사장님. 출발하자. 길은 동전이 고를 거야.","열 번? 콜 열 개 뛰는 셈 치지 뭐.","누가 좀 일어나야 해서. 그것만 되면 돼."],
        "aim": ["미끼인 거 알아. 그래도 동전이 걸래.","안 나오면? 그건 동전한테 물어봐.","단골 코스네. 다들 여기부터 가자고 하더라.","동전 던질 것도 없네. 앞면이든 뒷면이든 걸 거야."],
        "place": ["내가 고른 거 아니야. 동전이 앞면이었어.","사장님, 운전은 내가 해. 길은 동전이 고르고.","여기서 내려 줄게. 목적지 맞지?"],
        "win": ["콜비치곤 괜찮네.","껌값이라도 받는 거지. 팁은 원래 그래.","웃는 건 공짜잖아. 이 일 하면 그것부터 배워.","오늘은 길이 잘 뚫리네."],
        "miss": ["뒷면이네. 그럼 할 수 없지.","내가 그런 거 아니야. 공이 그리 간 거지.","괜찮아. 길 잘못 들면 돌아가면 돼.","꽝 나왔다고 차 세울 순 없잖아. 계속 가."],
        "big": ["사장님 머리, 방금 멈췄지? 그런 건 처음 봐.","오늘 콜 운이 좋네. 이런 날은 꼭 뭐가 터지던데.","이거면 한동안 콜 안 받아도 되겠다."],
        "jackpot": ["가게 미끼를 통째로 삼켰네. 맛은 괜찮은데.","이름은 적지 마. 난 원래 기록에 안 남는 사람이야."],
        "danger": ["아직 한 번 남았잖아. 동전도 아직 안 던졌고.","괜찮아. 이럴 때 웃는 법쯤은 알아."],
        "idle": ["신호 기다리는 중이야. 재촉하지 마, 사장님.","급한 손님치고 팁 주는 사람 못 봤어."],
        "paid": ["도착. 오늘 콜은 여기까지.","도장 말고 영수증으로 줘.","하나 더 찍었네. 요금은 정확히 받았지?"],
        "lose": ["동전이 정한 거야. 난 운전만 했어.","백미러는 안 봐. 지나간 건 지나간 거야."],
        "goal": ["깨어난대. 됐어, 이제 됐어.","깨어나서 아무것도 기억 못 하면 좋겠다. 동전한테 물어볼까."],
        "spite": ["다시 출발해. 길은 아니까.","웃어 둬, 사장님. 이 판 끝나고도 웃나 보자."]
      },
      roundBy: {
        "1": "계산? 그건 뒷자리 손님들 몫이야. 난 운전만 해.",
        "2": "추워서 그래. 밤새 길에 서 있던 손이라.",
        "3": "끝나긴. 막차 끊기고부터가 내 시간이야.",
        "4": "…와이퍼 소리. 비 오는 밤엔 그게 계속 들려.",
        "5": "사장님, 이거 설마 그 골목 거야? …아니면 됐고.",
        "6": "내 줄? 그날 콜 기록은 다 지웠는데.",
        "7": "그 골목도 조용했어. 비만 왔지.",
        "8": "얼굴값? 뒷자리 사장님이 두툼하게 쳐 주던데.",
        "9": "동전을 던졌어. 뒷면이었고, 그냥 갔어. 계산은 그게 다야."
      } },
    { id: 'drill',    name: '퀴니', role: '쇼 진행자', alias: '토요일 밤의 얼굴', glyph: '★',
      color: '#ff7a3d', color2: '#7a2410', art: 'art/stand/queenie.webp',
      persona: '토요일 밤 쇼를 내기로 끝낸 진행자 · 박수를 위해서라면 누구든 무대에 올린다',
      text: '박수가 나올 때까지 판을 키운다',
      deck: ['jack', 'jack', 'low', 'low', 'low', 'low'],   // v0.75 잭팟 2 + 작은 4
      ability: { id: 'pot', name: '판 키우기', text: '잭팟 ×1.5' },
      lines: {
        "pick": ["얼굴값은 내가 매겨. 그게 내 일이었으니까.","좋아, 큐 줘. 카메라 없어도 할 수 있어.","맡긴 머리? 토요일 밤엔 다들 이 화면만 봤어."],
        "aim": ["미끼면 어때. 그림만 나오면 되지.","큰 그림은 원래 위험한 데서 나오는 거야.","카메라 이쪽으로. 여기서 한 방 터진다.","잭팟 칸? 좋아, 오늘 오프닝은 거기서 간다."],
        "place": ["탓할 사람은 편집실에 널렸어.","내가 고른 그림이야. 끝까지 간다.","자리 잡았어. 조명만 여기로 줘."],
        "win": ["운이든 뭐든 화면엔 다 실력으로 나가.","작은 그림도 그림이지. 다음 컷.","웃는 게 내 직업이야. 참견하지 마.","좋아, 이 컷 살려. 박수 소리 좀 키워."],
        "miss": ["편집해. 아무도 못 봤어.","표정 관리는 내가 알아서 해. 프로잖아.","큐가 늦었잖아. 내 탓 아니야.","NG야. 처음부터 다시 가."],
        "big": ["이거지. 이게 토요일 밤이지.","방금 네 머리 멈춘 거, 다시 보기로 한 번 더 틀어 줘.","봤지? 이게 내가 키운 판이야."],
        "jackpot": ["이 장면은 백 번은 돌려 볼 거야. 네 손 떨리는 것까지.","잘 기억해 둬. 오늘 주인공이 누구였는지."],
        "danger": ["광고 나갑니다. …마이크 꺼. 당장.","조용히 해. 마지막 꼭지가 제일 센 법이야."],
        "idle": ["이 정적도 연출이야. 끼어들지 마.","셋 세고 들어갈게. 큐는 내가 줘."],
        "paid": ["오늘 회차 끝. 시청률은 내가 챙겼어.","우연도 매주 오면 그게 편성이야.","이번 주도 막은 안 내렸어. 다음 주 예고 틀어."],
        "lose": ["…방송 끝났어. 불 꺼.","이번 회는 재방송도 없겠네."],
        "goal": ["엔딩이야. 박수는 크게, 길게. …아무도 안 치네.","무대는 돌려받았어. 이번 신인은 누구로 할까."],
        "spite": ["돌려. 쇼는 지금부터야.","다음 회 기대해. 판을 뒤집어 줄 테니까."]
      },
      roundBy: {
        "1": "계산은 PD가 해. 난 웃기만 하면 돼.",
        "2": "떠는 게 아니라 리듬 타는 거야. 관객이 하나뿐이라도.",
        "3": "끝? 엔딩은 내가 정해.",
        "4": "카메라 불은 꺼지는데, 이건 안 꺼지네.",
        "5": "치러야지. 신인들도 날 믿었어. 엄마라고 부르면서.",
        "6": "줄 얘기는 꺼내지 마. 줄이 보이면 그림 망쳐.",
        "7": "박수 끝나고 조용해지는 거, 지금 같은 거. 그게 제일 싫어.",
        "8": "값은 시청률로 매기는 거야. 그 애도 그랬어. 줄 위에서 웃던 날.",
        "9": "마지막 회가 시청률이 제일 잘 나와. 추모 방송도 그랬고."
      } },
    { id: 'rider',    name: '엘라', role: '구조대원', alias: '출구 앞의 사람', glyph: '✚',
      color: '#2ec4b6', color2: '#0f4a52', art: 'art/stand/ella.webp',
      persona: '불 속에 먼저 들어가던 구조대원 · 무거운 건 내려놓고 나온다',
      text: '출구부터 세고 들어간다',
      // v0.76 기본 2 + 큰 4 again (the plan's deck): with Odel's service a die can go, 49 / 50% (tools/bag-sim.js step=2).
      // v0.75 had 기본 4 + 큰 2: in step 1 no die could leave the bag and 기본 2 + 큰 4 won 60%
      deck: ['base', 'base', 'high', 'high', 'high', 'high'],
      ability: { id: 'exit', name: '출구 세기', text: '5눈 · 6눈 더 자주' },
      lines: {
        "pick": ["출구부터 확인. 얘기는 그다음.","열 번이면 짧네. 금방 끝내고 나간다.","데려와야 할 사람이 하나 있어. 늦었지만."],
        "aim": ["미끼인 거 알아. 알고 들어가는 게 일이야.","……들어갈 길, 나올 길. 둘 다 봤어.","미끼든 뭐든 들어간다. 나올 때 챙기면 돼.","걸어. 망설이면 연기만 마셔."],
        "place": ["여기로 간다. 확인.","참견 마. 판단은 내가 해.","여기가 출구 쪽이야. 여기 베팅한다."],
        "win": ["하나 건졌네. 다음.","운이면 어때. 나왔으면 됐어.","잔돈도 챙긴다. 빈손으론 안 나가.","세 걸음 앞을 본 거야. 운 아니야."],
        "miss": ["빗나갔어. 다시 센다.","……시끄러워. 다음.","다 데리고 나올 순 없어. 원래 그래.","길을 잘못 들었어. 돌아 나오면 돼."],
        "big": ["길 열렸어. 느린 건 두고 간다.","멈췄네, 네 머리. 처음 보는 신호야.","이 정도면 둘도 업고 나오겠네."],
        "jackpot": ["축하는 됐어. 그런 말 들으려고 한 거 아니야.","적어 둬. 표창장엔 안 적힌 것까지."],
        "danger": ["연기 짙어. 무거운 것부터 내려놔.","……남은 건 하나. 하나면 충분해."],
        "idle": ["서두르는 쪽이 먼저 갇혀.","셋 세고 간다. 하나, 둘."],
        "paid": ["치렀어. 다음.","넘겼네. 확인.","한 층 내려왔어. 계단은 아직 많다."],
        "lose": ["……출구를 잘못 셌어.","처음으로 늦었네. 이번엔 내가 남는 쪽이야."],
        "goal": ["돌아온대. 이번엔 내가 기다릴 차례야.","돌아오면 한마디만 해 주면 돼. 잘했다고."],
        "spite": ["한 번 더. 이번엔 안 서둘러.","……출구는 내가 정해."]
      },
      roundBy: {
        "1": "들어오기 전에 다 세 놨어. 사람 수도, 출구도.",
        "2": "안 떨려. 불 앞에서도 안 떨었어.",
        "3": "끝나는 건 늦는 쪽이야. 난 안 늦어.",
        "4": "……무전 소리. 여긴 잡음도 없네.",
        "5": "이 불, 꺼지지도 않네. 확인.",
        "6": "표창 얘기는 빼. 액자째 뒤집어 놨으니까.",
        "7": "조용하면 무전기를 보게 돼. 그날도 갑자기 조용해졌거든.",
        "8": "여섯이랑 하나. 셈은 맞았어. 다들 그렇게 말하더라.",
        "9": "4층에서 부르는 소리, 들었어. 대답은 안 했어. 이상."
      } },
    { id: 'prelate',  name: '루체 & 노테', role: '시계방 주인', alias: '생일이 다른 쌍둥이', glyph: '◐',
      color: '#efe6cf', color2: '#26346e', art: 'art/stand/twins.webp',
      voices: { 루체: '#f5d98b', 노테: '#a9baff' },   // v0.42 each twin's name chip in the speech (day gold, night blue)
      persona: '자정을 사이에 두고 태어난 시계방 쌍둥이 · 세월을 맡기고 열 살 몸이 됐다',
      text: '낮에 하나, 밤에 하나',
      deck: ['base', 'base', 'odd', 'odd', 'even', 'even'],   // v0.87.31 기본 2 + 홀 2 + 짝 2 (T-1211-11)
      ability: { id: 'daynight', name: '낮과 밤', text: '홀수 라운드 ☀칸 · 짝수 라운드 ☾칸 ×1.2' },
      lines: {
        "pick": ["루체: 잘 부탁드려요. 셈은 제가 할게요.\n노테: 언니가 세면 늦는데.","루체: 열 번이면 열흘이네요.\n노테: 열흘이면 팔고도 남지.","루체: 우리 가게를 찾으러 왔어요.\n노테: 아빠 가게겠지."],
        "aim": ["루체: 알고 있어요.\n노테: 몰랐어도 걸었을걸.","노테: 미끼래.\n루체: 그럼 조금만 물어요.","노테: 저 칸 내가 걸래.\n루체: 노테, 남의 몫엔 손대는 거 아니에요.","루체: 정각이 되면 나올 거예요.\n노테: 언니 시계로 정각?"],
        "place": ["루체: 제가 센 칸이에요.\n노테: 민 건 나고.","노테: 탓은 언니가 해. 늘 하던 대로.","루체: 홀수는 제가 베팅할게요.\n노테: 짝수는 내 거."],
        "win": ["루체: 정각에 맞췄을 뿐이에요.","노테: 부품값은 나왔네.","루체: 노테, 웃는 건 속으로만 해요.","루체: 오늘 매상치곤 괜찮네요.\n노테: 언니 장부에선 늘 괜찮지."],
        "miss": ["루체: 노테가 서둘렀어요.\n노테: 언니가 늦게 센 거잖아.","루체: 시계는 안 틀려요. 틀리는 건 사람이죠.","노테: 고장 난 건 버리면 돼. 칸이든 뭐든.","루체: 괜찮아요. 시계는 다시 감으면 돼요.\n노테: 태엽 감는 건 늘 나잖아."],
        "big": ["루체: 노테, 빤히 보지 마요. 실례예요.\n노테: 저쪽이 먼저 멈췄는데.","루체: 운이 아니에요. 정각에 맞춘 거죠.\n노테: 언니는 늘 정각이지."],
        "jackpot": ["노테: 이 정도면 가게값은 되겠다.\n루체: 가게는 파는 게 아니에요.","루체: 이름은 제 걸로 적어 주세요.\n노테: 언제부터 언니 거였는데."],
        "danger": ["노테: 언니, 초침이 빨라.\n루체: 제 소매 잡아요. 손 떨지 말고.","루체: 아직 한 번 남았어요. 셈은 제가 해요.\n노테: 이번엔 내가 밀게."],
        "idle": ["루체: 정각까지 기다려요.\n노테: 언니 정각은 늘 늦어.","노테: 재촉하지 마. 언니가 세는 중이야."],
        "paid": ["루체: 딱 맞췄어요.\n노테: 언니는 늘 딱 맞지.","루체: 영수증은 제가 받을게요.\n노테: 그래, 언니가 다 챙겨.","노테: 도장은 내가 찍을게.\n루체: …그건 제가 해요, 노테."],
        "lose": ["루체: 시계가 멈췄어요.\n노테: …언니 시계가 먼저 멈췄어.","노테: 머리 두 개를 싸게도 받아 가네.\n루체: 노테, 그만해요."],
        "goal": ["노테: 다 치렀어.\n루체: 같은 시각에요. 처음이네요.","루체: 이제 우리 가게는 제가 지켜요.\n노테: 내일 보러 올 사람 있어."],
        "spite": ["노테: 한 판 더.\n루체: 이번엔 제가 셀게요.","루체: 웃지 마세요. 노테가 다 기억해요."]
      },
      roundBy: {
        "1": "루체: 계산은 제가 해 뒀어요.\n노테: 언니 계산은 틀린 적이 없지.",
        "2": "노테: 떨리는 건 이 몸이야. 열 살짜리.\n루체: 속은 하나도 안 떨려요.",
        "3": "루체: 저흰 둘이라 쉽게 안 끝나요.\n노테: 하나가 먼저 끝나면?",
        "4": "노테: 언니, 또 재개발 생각했지.\n루체: …우리 가게는 안 팔아요.",
        "5": "루체: 아버지 시계를 어디서 구하셨는지는 안 여쭐게요.\n노테: 뜯어서 팔면 부품값은 나오겠네.",
        "6": "노테: 장부는 천천히 넘겨. 도장 찍힌 장은 특히.\n루체: …노테?",
        "7": "루체: 아버지 서랍도 이렇게 조용했어요.\n노테: 서랍? 무슨 서랍.",
        "8": "루체: 사채 서류에 제 이름이 있더라고요. 전 쓴 적 없는데.\n노테: …그래?",
        "9": "노테: 아빠 서랍, 언니가 잠갔지.\n루체: …정각이네요."
      } },
    { id: 'warden',   name: '로카', role: '야간 경비원', alias: '조는 카메라', glyph: '◉',
      color: '#8fae84', color2: '#2c3a2e', art: 'art/stand/roka.webp',
      persona: '밤새 화면을 지키던 경비원 · 봐야 할 때 눈을 감았다',
      text: '복도를 끝까지 지킨다',
      deck: ['base', 'base', 'base', 'base', 'base', 'base'],   // v0.75 기본 6 (the first-timer's deck)
      ability: { id: 'last', name: '끝까지 지키기', text: '라운드 마지막 스핀 ×1.5' },
      lines: {
        "pick": ["…응. 다 보고 있어. 눈만 좀 감았던 거야.","괜찮아. 열 번이면 금방이야. 야간 열 번.","식구들 들어갈 집이 있어야 해. 방 세 개면 돼."],
        "aim": ["미끼래도 괜찮아. 우리 막내 방값이면.","…못 본 걸로 할게. 그게 편해.","그 칸이면 안주머니가 좀 무거워지겠네.","괜찮아. 한 번쯤은 나도 물어 볼래."],
        "place": ["응, 거기. 남 탓 안 해.","거기로 할게. 내가 지켜볼게.","여기 베팅할게. 문 앞에 서 있는 거랑 비슷해."],
        "win": ["괜찮네. 집사람한테 말하면 좋아하겠다.","잔돈이라도 좋아. 집에 가져갈 거야.","응, 운이었어. 괜찮아.","이 정도면 보리차 한 통은 사겠다."],
        "miss": ["…괜찮아. 화면엔 안 남으니까.","응, 틀렸네. 기록엔 안 남길게.","괜찮아. 다음엔 눈 뜨고 있을게.","괜찮아. 원래 밤엔 잘 안 보여."],
        "big": ["잠 다 깼어. 네 머리 돌아가는 것도 멈췄네.","…괜찮아. 크게 안 웃을게. 속으로만.","이건 화면에 남겨 둘래. 몇 번이고 다시 볼 거야."],
        "jackpot": ["잭팟이네. 이 화면은 남겨 둬도 되겠다.","…내 이름은 어디 적지 마. 부탁할게."],
        "danger": ["졸 때가 아니네. 괜찮아, 안 졸아.","열쇠 세어 볼게. 하나, 둘… 괜찮아."],
        "idle": ["안 졸았어. 생각한 거야.","괜찮아. 천천히 할게. 밤은 길어."],
        "paid": ["넘겼네. 괜찮아, 괜찮아.","이걸로 방 한 칸은 되겠다.","도장 하나. 열 개 다 모으면 집에 갈 수 있어."],
        "lose": ["또 졸았나 봐. 괜찮아, 아무도 몰라.","…화면 끌게. 이제 됐어."],
        "goal": ["집이야. 우리 막내 방엔 창을 크게 낼 거야.","문은 두 개 달 거야. 아무도 못 두드리게. …괜찮아."],
        "spite": ["…이번엔 안 졸게.","그 웃음, 기억해 둘게."]
      },
      roundBy: {
        "1": "계산? …괜찮아. 넘겼잖아.",
        "2": "떠는 거 아니야. 추워서 그래. 보리차 마실래?",
        "3": "끝나면 안 돼. 집사람이 기다려. 처가에서.",
        "4": "…전세 계약서. 도장 찍을 땐 다들 괜찮다고 했거든.",
        "5": "…다 보고 있어. 눈만 좀 감았어.",
        "6": "내 줄엔 별거 없지? 그 주엔 근무 일지도 비어 있어.",
        "7": "그날 밤도 조용했어. 빗소리랑, 끼익 하는 소리 하나.",
        "8": "봉투가 두툼했어. 얼굴값치곤 괜찮았지.",
        "9": "지운 거야. 졸았던 게 아니라. …계산은 그걸로 끝났어."
      } }
  ];
  // v0.44 every key is an answer to Odel (see NPC); spite answers her retrySame / retryOther or a fourth-wall line
  // v0.75 the pick screen opens with 로카, six base dice: the first-timer's deck (docs/deckbuild-plan.md 13-1, the admin's
  // "①단계 시작"). The others keep their order.
  CHARS.unshift(CHARS.splice(CHARS.findIndex(function (c) { return c.id === 'warden'; }), 1)[0]);
  const CHAR_LINES = ['pick', 'aim', 'place', 'win', 'miss', 'big', 'jackpot', 'danger', 'idle', 'paid', 'lose', 'goal', 'spite'];
  const CHAR = {};
  CHARS.forEach(function (c) { CHAR[c.id] = c; });

  // the dealer NPC (v0.13). Presentation only. She runs the wheel, keeps the jackpot cell and offers the cards.
  // Placeholders filled by the UI (kept off Korean particles):
  //   {name} the player character   {n} an amount   {sq} the number that came up   {r} the round
  //   {debt} this round's payment   {die} a die name   {short} how much is missing
  // v0.28: glyph ♦ (no chess). v0.23.3: the UI keeps a small record between runs in this browser (ui.js memo).
  // v0.44 a conversation, not two monologues (admin "오델과 캐릭터가 서로 대화하는 느낌으로"; char-personality 9절):
  // Odel always speaks first and the character answers her about 1.3 s later (ui.js exchange). So every line of one
  // Odel key takes the same stance, and the character's reply key (the CHARS lines) answers any of them:
  //   start / startBy -> pick   retrySame / retryOther / wall -> spite   jackHint / jackAim -> aim   place -> place
  //   win -> win   miss / missStreak -> miss   big / hotStreak / jackpot -> big / jackpot   danger -> danger
  //   idle -> idle   roundClear / comeback / bestRun -> paid   roundAt[r] -> roundBy[r]   lose family -> lose
  //   goal / winAfterLosses -> goal.   pick, retry and augOffer get no answer (no one picked yet / a card to choose).
  // The unused keys (boss, buyPiece, buyRelic, sell, reroll, merge, level, stop, sellFresh, rerollMany, augPick) are gone.
  const NPC = {
    id: 'dealer', name: '오델', role: '딜러', alias: '전당포 감정사', glyph: '♦',
    color: '#c23b5a', color2: '#1a0f1e', art: 'art/stand/odel.webp',
    // v0.87.49 the shop has no name (docs/terms.md 4: '흑판' is the scoreboard only)
    persona: '골목 끝 전당포의 감정사 겸 딜러 · 거짓말은 안 한다. 붙잡지 않고, 더 빌려 줄지만 묻는다',
    lines: {
      "pick": ["어서 오세요. 소원이 있어서 오셨죠?","들어오세요. 비 오는 밤엔 다들 여기로 오시더라고요.","앉으세요. 손님 같은 소원들, 저기 진열판에 많이 걸려 있어요."],
      "start": ["{name} 님이시군요. 머리는 뒷방에 잘 모셔 뒀어요.","{name} 님, 열 라운드예요. 다 치르시면 소원은 손님 거예요.","{name} 님, 그 머리 값만큼 주사위 드렸어요. 아껴 쓰세요."],
      "roundStart": ["라운드 {r}, 소원값 {debt}칩. 계산은 해 보셨어요?","라운드 {r}, 소원값 {debt}칩. 손이 좀 떨리시네요?","라운드 {r}. 손님 같은 분들은 보통 이쯤에서 끝나시던데요."],
      "place": ["{die} 주사위를 거기 베팅하셨네요. 나중에 딴말 마세요.","거기다 베팅하시게요? 뭐, 손님 마음이죠.","그 칸이요? 잘 기억해 둘게요. 틀려도 손님 탓이에요.","그 칸, 전에 오신 손님도 좋아하셨어요. 소원은 못 가져가셨지만요.","그 칸이요? 공이 거기 서 줄지는 모르겠네요."],
      "win": ["{sq}번, {n}칩 따셨네요. 그 정도로 웃으시면 곤란한데요.","{sq}번이네요. 맞히신 게 아니라 운 좋게 걸리신 거예요.","{n}칩 따셨네요. 장부에는 운이라고 적어 둘게요.","{sq}번이요? 손님 실력이 아니라 주사위 덕이죠.","{n}칩 따셨어요? 소원값에 비하면 껌값이에요.","기분 좋으시죠? 다들 그 맛에 못 일어나세요."],
      "miss": ["{sq}번, 꽝이네요. 고른 건 손님이에요.","꽝이에요. 그 칸, 다시 생각해 보시지 그랬어요.","{sq}번이요. 빈손이시네요. 고마워요, 손님.","꽝이네요. 주사위는 손님이 베팅하셨어요.","{sq}번. 장부에 한 줄 적어 둘게요.","꽝이에요. 표정 관리하세요. 머리는 아직 저한테 있잖아요."],
      "big": ["{sq}번에 {n}칩… 운은 오래 안 가요. 실력은 어떠신지 볼까요.","{n}칩… 웃지 마세요. 저기 걸린 분들도 다 그렇게 웃으셨어요.","{sq}번, {n}칩. …손 치워. 아니, 손 좀 치워 주세요.","{n}칩… 이번엔 꼼꼼히 적어 둘게요."],
      "jackpot": ["{n}칩… 손님 성함, 장부에 따로 적어 둘게요.","{n}칩… 이 판, 기억해 둘 거야. 아니, 기억해 둘게요.","…{n}칩. 축하는 안 드려요. 다음 라운드에서 뵙죠."],
      "augOffer": ["서비스예요. 셋 중에 하나 고르세요. 책임은 손님 몫이에요.","고르세요. 이번에 틀리셔도 서비스 탓은 하지 마세요.","하나만 고르세요. 다들 여기서 제일 오래 고민하시더라고요.","공짜예요. 세상에 공짜는 없다지만요.","서비스예요. 마음에 안 드시면 용돈으로 받으셔도 돼요."],
      "roundClear": ["소원값 {debt}칩, 다 받았어요. …이번엔 치르셨네요.","라운드 끝이에요. 오늘은 살아남으셨네요.","소원값 {debt}칩, 받았어요. …운 좋았네? 아니, 운이 좋으셨네요.","소원값 {debt}칩, 받았어요. 계약서에 도장 하나 찍어 드릴게요.","소원값 {debt}칩, 받았어요. 아깝네요. 거의 잡을 뻔했는데."],
      "danger": ["{short}칩 모자라요. 어디서 틀렸는지 모르지? 난 아는데.","{short}칩 남았네요. 손님 번호표는 벌써 닦아 놨어요.","{short}칩 모자라시네요. 다들 꼭 여기서 손이 멈추더라고요.","한 번 남았어요. 모자란 건 {short}칩. 기도라도 해 보세요."],
      "lose": ["끝났네요, {name} 님. 생각보다 헐값에 넘어오셨어요.","여기까지예요. 다 손님이 고른 칸이었어요. …거봐, 내가 뭐랬어.","다시 앉으실 거죠? 다들 그러시더라고요.","소원은 진열판에 그대로 걸어 둘게요. 찾으러 오실 거잖아요."],
      "goal": ["…열 번 다 치르셨네요. 소원은 이뤄 드릴게요. 머리도 돌려드리고요. 빌려드린 건 두고 가세요.","…다 치렀네. 웃지 마. …실례했어요, {name} 님.","…축하는 안 드려요. 자국은 좀 남겠지만, 기념이라 치세요. 나가실 때 유리나 한번 보시고요."],
      "retry": ["또 오셨네요. {n}번째시죠? 세는 건 제가 할게요.","또 왔네. {n}번째야. …어서 오세요, 손님."],
      "retrySame": ["또 {name} 님이세요? 지난번 일은 기억 못 하시죠? 저는 다 기억해요.","또 {name} 님이네요. 이번에도 같은 손으로 지실 건가요?"],
      "retryOther": ["{name} 님은 처음 뵙네요. 앞 손님 소원은 아직 저기 걸려 있어요.","처음이시죠? 그 자리, 방금 전 손님이 앉았던 데예요."],
      "missStreak": ["{n}번 연속 꽝이에요. 손님 손이 다 읽혀요.","{n}번째 꽝인데 아직도 기대돼? …아니, 기대되세요?","칸을 바꿔도 소용없네요. {n}번 연속이에요."],
      "nearMiss": ["딱 {short}칩 모자랐네요. 어디서 흘리셨을까요.","한 칸만 달랐어도 됐는데. …아깝지? 난 하나도 안 아까워."],
      "worseThanBest": ["지난번엔 라운드 {r}까지 가셨는데, 오늘은 거기도 못 가셨네요.","최고 기록은 라운드 {r}. 오늘은 한참 모자라시네요."],
      "earlyLose": ["라운드 {r}에서요? 몸도 안 푸셨잖아요.","벌써요? 번호표 잉크도 아직 안 말랐는데요."],
      "bestRun": ["다음은 라운드 {r}. …여기까지 오신 건 처음이네요.","라운드 {r}까지… 여기까지 왔네? 아니, 오셨네요."],
      "comeback": ["…넘기셨네요. 꺼내 놨던 번호표, 도로 넣어 둘게요.","아까 그 표정, 연기였어? …연기셨어요? 재미없네요."],
      "hotStreak": ["…{n}번 연속이네. 손 좀 보자. …손 좀 보여 주세요.","{n}번 연속이요? 룰렛 좀 닦아야겠네요.","…또 맞히셨어요? 다들 이쯤에서 욕심을 내시던데, 손님은요?","{n}번 연속이라니. 오늘 운을 다 끌어다 쓰시네요.","…또요? 룰렛이 손님 편을 드네요. 오래는 안 들 거예요."],
      "idle": ["손이 멈추셨네요. 계산 중이세요? 저는 벌써 끝냈는데요.","천천히 하세요. 오래 고민한다고 덜 지는 건 아니지만요.","룰렛은 기다려 드려요. 소원값은 안 기다리지만요."],
      "winAfterLosses": ["…{n}번이나 지고 나서요. 축하는 안 드려요.","…{n}번 지고서야 치렀네. …치르셨네요. 손님, 기억해 둘게요."],
      "jackHint": ["{sq}번 칸에 빨간 보석 보이시죠? 주사위로 베팅하고 거기 나오면 {n}칩 얹어 드려요.","잭팟은 {sq}번에 올려 뒀어요. 베팅해 두고 거기 나와야 {n}칩 가져가세요."],
      "jackAim": ["잭팟 칸에 베팅하셨네요. 나오면 {n}칩 얹어 드리죠.","{sq}번에 거셨어요? 미끼는 원래 달콤하거든요. 나오면 덤으로 {n}칩.","가게 몫에 손대셨네요. 나오면 덤으로 {n}칩. 안 나오면요?","{sq}번에 손이 가셨네요. 다들 거기부터 거세요.","잭팟 칸이 그렇게 좋으세요? 나오기만 하면 덤으로 {n}칩."],
      "byeHead": ["머리는 제가 가져갈게요. 그건 그냥 쓰세요. 그렇게 잘 어울리는데 떼면 아깝잖아요."]
    },
    // v0.44 the round opens: one line for each round paid (1..9), so each character's roundBy[r] answers it.
    // 1-3 the surface, 4-7 she reads their faces, 8-9 the bill. {r} the round that opens, {debt} its debt.
    roundAt: {
      "1": "라운드 {r}, 소원값 {debt}칩. 계산은 해 보셨어요?",
      "2": "라운드 {r}, 소원값 {debt}칩. 손이 좀 떨리시네요?",
      "3": "라운드 {r}, 소원값 {debt}칩. 손님 같은 분들은 보통 이쯤에서 끝나요.",
      "4": "라운드 {r}, 소원값 {debt}칩. …방금 무슨 생각 하셨어요? 다 티 나요.",
      "5": "라운드 {r}, 소원값 {debt}칩. 치르실 거죠? 다들 그렇게 말씀하셨어요.",
      "6": "라운드 {r}, 소원값 {debt}칩. 장부에 손님 줄이 아직 남아 있네요.",
      "7": "라운드 {r}, 소원값 {debt}칩. 조용하시네요. 걸린 분들도 마지막엔 다 조용하셨어요.",
      "8": "라운드 {r}, 소원값 {debt}칩. 이제 손님 얼굴값이 보이네요.",
      "9": "마지막 라운드예요. 소원값 {debt}칩. 계산은 다 끝나셨어요?"
    },
    // v0.54 (admin memo 1 "왜 돌리는지", idea 6 첫 대사): the first three sits in this browser open with the deal in one line,
    // tied to the contract bar at the top (ten boxes, a stamp a payday). The character answers it as a start line (pick)
    // v0.55 (admin "뺏긴 머리를 보여주는 안을 다시 반영하자"): the line names what the contract buys back, the face under the
    // glass in front of the contract (ui.js renderFaceJar; v0.87.64: what is left with Odel is the 머리, the display now hangs wish vouchers)
    deal: ["{name} 님, 도장 칸이 열 개예요. 다 채우시면 소원은 손님 거예요.","한 번에 안 되던 소원, 열 번에 나눠 치르시면 돼요, {name} 님."],
    // v0.44 the first sit of a run now and then greets the character by name (char-personality 4-5), and after a game
    // over Odel adds a farewell once the character has answered (both by character id)
    startBy: {
      "warden": "로카 님, 그 밤엔 푹 주무셨다면서요? 여기선 눈 뜨고 계세요.",
      "wanderer": "리라 님, 동전은 챙겨 오셨죠? 오늘도 그게 정해 주겠네요.",
      "drill": "무대예요. 관객은 저 하나뿐이고요. 오늘은 아무도 안 떨어지니 걱정 마세요.",
      "rider": "출구는 저쪽이에요. 이번엔 누구부터 데리고 나가실 거예요?",
      "prelate": "두 분 머리 하나씩, 세월은 열여섯 해씩. 잘 맡아 두고 있어요."
    },
    byeBy: {
      "warden": "64번, 맨 끝자리예요. 화면은 계속 켜 둘게요.",
      "wanderer": "진열판 2번이에요. 동전은 뒷면이 보이게 같이 걸어 드릴게요.",
      "drill": "12번에 걸어 드릴게요. 조명도 달아 드리죠. 줄은 빼고요.",
      "rider": "23번이에요. 무전기는 켜 둘게요. 누가 부를지 모르잖아요.",
      "prelate": "36번, 37번. 나란히 걸어 드릴게요. 이제 누구도 혼자 못 팔아요."
    },
    // v0.23.3 the fourth wall (4-3): casual speech to the hand at the screen. From the 3rd game over in all, once a run,
    // about one time in three in place of the line of its trigger. late: also in the retry pool from 23:00 to 4:59
    // (only the device hour is read).
    wall: {
      "retry": ["또 누를 거잖아. 알아. 손가락이 먼저 가지.","화면 앞의 너. 그래, 너 말이야. 또 왔네."],
      "late": ["꽤 늦었네. 거긴 지금 몇 시야?"],
      "over": ["{name} 탓하지 마. 룰렛 돌린 손은 너잖아.","꺼도 돼. 장부는 안 꺼지니까.","네가 질 때마다 내 빚이 한 줄씩 줄어. 고마워."],
      "idle": ["지금 화면 보고 있지? 나도 너 보고 있어."],
      "danger": ["지금 이 악물었지? 다 보여."]
    },
    // v0.87.49 (T-1211-28a, docs/lines-e.md 1-8) scenes that had no words. Odel alone, no answer (as augOffer):
    //   shop the shop opens (after rounds 3 · 6 · 9)   buy once a shop, after a buy   redraw the service redraw, once a window
    //   reroll the dice reroll (R), once a round, half the time   reCell · coinCell a re / coin cell came up, in place of the
    //   win / miss line (45%). {n} in coinCell = the money. Mood: shop plain, buy · redraw · reroll smirk, reCell · coinCell sour
    scene: {
      "shop": ["상점이에요. 남은 칩은 여기서 쓰고 가세요.","주사위 손볼 때가 됐죠? 값은 다음 소원값에 맞춰 매겨 뒀어요.","구경만 하셔도 돼요. 결국 다들 하나씩 사 가세요."],
      "buy": ["좋은 걸로 고르셨네요. 쓸 데가 있어야 할 텐데요.","그 칩이면 소원값 걱정을 조금 덜 하셨을 텐데요.","물건은 좋아요. 문제는 쓰는 손이죠."],
      "redraw": ["새로 뽑아 드렸어요. 이번엔 마음에 드세요?","칩 내고 다시 뽑으시네요. 서비스가 제일 비싸다니까요."],
      "reroll": ["다시 굴려 드릴게요. 눈이 마음에 안 드셨어요?","칩 내고 운을 사시네요. 그것도 손님 마음이죠.","다시 던져도 고르는 손은 같아요."],
      "reCell": ["다시 칸이네요. 한 번 더 돌리세요. 덤이에요.","공짜 스핀이에요. 여기서 공짜가 제일 비싼 건 아시죠?"],
      "coinCell": ["동전 칸이네요. 안 거셨어도 드려요. 이번만이에요.","{n}칩, 그냥 드릴게요. 동전 칸은 원래 그래요."]
    },
    // v0.87.64 (T-1216-02, lines-e 1-9) the hidden end: the guest keeps the borrowed head, by character id (the twins together).
    // Nothing plays it yet (the end's own build is separate). tools/sync-lines.js keeps it as the doc
    end: {
      "letGoKeep": {"warden":"이건 내가 가져갈게.","wanderer":"이건 내가 가져갈게.","drill":"이건 내가 가져갈게.","rider":"이건 내가 가져갈게.","prelate":"루체 · 노테: 이건 내가 가져갈게."}
    },
    // v0.87.57 (T-1211-29a, docs/lines-e.md 1-7, story-e.md 2 · 6, tutorial-plan.md 10-3) the tutorial board and the offer,
    // once on the first run: tutIntro -> (the bands) -> tutWish ① ② (in that order, not a pick) -> tutLose -> the character's
    // oneMore -> offer (the twins offerBy) -> the character's accept -> (the lights) -> appraiseBy -> deal. Odel's are lists
    // like lines, the rest one line by character id ('\n' between the twins). tools/sync-lines.js keeps them as the doc
    tut: {
      "tutIntro": ["어서 오세요.\n소문을 듣고 오셨나요?","룰렛 게임에서 이기시면\n소문대로 소원을 이뤄 드린답니다.","베팅은 칩 대신 주사위로 해요.\n가져오신 돈은 주사위로 바꿔 드릴게요."],
      "tutPick": ["주사위를 하나 골라 보시죠.\n눈 하나짜리가 좋겠어요."],
      "tutPlace": ["저 빛나는 칸에 올려서\n베팅해 주세요."],
      "tutCover": ["주사위 눈만큼\n여러 칸에 베팅할 수 있답니다.","눈이 6이니 베팅하는 칸도 6칸!\n대신 넓게 걸수록 칩은 적어요."],
      "tutSpin": ["No More Bets!\n이제 룰렛을 돌려 주세요."],
      "tutWin": ["공이 베팅한 칸에 멈추면 당첨!\n칸에 적힌 숫자만큼 칩을 드려요."],
      "tutJack": ["빨간 보석이 박힌 칸은\n잭팟 칸이에요!","여기서 당첨되면\n보너스 칩을 두둑이 드리죠."],
      "tutWish": ["번 칩은 주사위로\n바꿔 드렸어요.","모자란 칩을 채우시려면\n잭팟을 노리실 수밖에 없겠네요.","이기시면 가게가 소원을 이뤄 드릴 거랍니다.\n과연~?"],
      "tutLose": ["안타까운 패배네요~\n더 거실 게 없으면 이만 돌아가 주세요."],
      "tutGuest": ["한 번만 더…","…넘길게."],
      "offer": ["그럼 돈 대신 머리를 받아 둘게요.\n다시 한번 해 보시겠어요?"],
      "tutTake": ["확인했습니다.\n머리는 받아 둘게요.","대신 쓸 만한 걸 달아 드릴 테니 걱정 마시고요~\n정신 차리시면 다시 도전해 보세요.","…뭘 달아 드릴지는\n앉으실 때부터 정해 뒀거든요."],
      "appraiseBy": {"warden":["카메라로 했어요. 보는 건 잘하시잖아요. 눈 감는 것도요.","평범한 머리네요. 기본 주사위면 충분해요."],"wanderer":["가로등으로 했어요. 밤새 그 밑에 서 계셨잖아요. 이제 손님이 밤길을 비추세요.","늘 둘 중 하나시죠? 1 아니면 6, 동전 주사위예요."],"drill":["화면으로 했어요. 꺼지면 못 견디시잖아요. 이제 평생 켜져 계세요.","큰 그림만 보시는 머리네요. 잭팟 주사위 드릴게요."],"rider":["유도등이에요. 출구부터 세시는 분이라. 이제 남들이 손님 보고 나가요.","늘 큰 쪽을 고르시는 손이네요. 큰 눈 주사위예요."],"prelate":["시계 두 개요. 한 분은 낮, 한 분은 밤. 같은 시각은 이제 영영 안 오겠네요.","낮에 하나, 밤에 하나. 홀수는 언니분, 짝수는 동생분 거예요."]},
      "oneMore": {"warden":"한 번만 더. 애들이 처가 눈치 보는 거, 더는 못 보겠어.","wanderer":"한 번만 더 하자, 사장님. 그 사람, 아직 안 깨어났단 말이야.","drill":"큐 한 번만 더 줘. 무대 불 꺼지기 전에.","rider":"……한 번 더. 그 사람, 아직 4층에 있어.","prelate":"루체: 한 번만 더 할게요. 우리 가게예요.\n노테: 아빠 가게라니까."},
      "accept": {"warden":"…괜찮아. 넘길게.","wanderer":"넘길게. 이번엔 동전한테 안 물어봐도 돼.","drill":"좋아. 큐 줘.","rider":"확인. 넘긴다.","prelate":"루체: 제가 먼저 넘길게요.\n노테: 언니가 먼저면 나도."}
    }
  };
  const NPC_LINES = ['pick', 'start', 'roundStart', 'place', 'win', 'miss', 'big', 'jackpot', 'augOffer', 'roundClear', 'danger',
    'lose', 'goal', 'retry', 'retrySame', 'retryOther', 'missStreak', 'nearMiss', 'worseThanBest', 'earlyLose', 'bestRun',
    'comeback', 'hotStreak', 'idle', 'winAfterLosses', 'jackHint', 'jackAim'];

  // v0.86.0 (T-1210-08, docs/title-select-plan.md 2 and 3) the title and the character select screen: their words and their
  // pictures in one place (ui.js renderTitle · renderSelect). The characters' own words are CHARS name · role · text above
  const SCREEN = {
    name: 'HEADSPIN',   // v0.87.25 (T-1211-05, admin 12-11) the game's name, Headspin; the tab's title in index.html
    menu: ['시작', '설정', '기록', '도움말'],
    // the title's 기록: Odel's memo, three numbers (ui.js memo: sits · best · overs)
    rec: { head: '기록', sits: '앉은 횟수', best: '가장 멀리 간 라운드', overs: '게임 오버' },
    // the setting's one line (docs/story-e.md: it stays with the select screen), over the info panel
    lore: '머리는 가게에 두고, 오델이 골라 준 것을 달고 앉았다.',   // v0.87.64 (story-e 1, admin 12-16; the first was 더 잡힐 것이 없는 사람들이 마지막으로 얼굴을 맡겼다.)
    rand: { name: '?', text: '출발하면 다섯 중 한 사람' },
    tabs: { back: '뒤로', go: '출발' },
    toTitle: ['타이틀로', '한 번 더 누르면 판을 접어요'],
    // the title's layers, back to front: bg, Odel (a stand over the bg: { x, y, h } of his base picture in 1280 x 720, or null
    // when he is not there or drawn into the art), table, front (clicks go through), then the logo, the name and the menu.
    // docs/art-e-handoff.md 9-1: the art will be redone with Odel at a table (v0.86.x): change only these lines then.
    // v0.86.1 where things stand on the art, in 1280 x 720: head (the logo and the name) and menu by their middle x and top y,
    // rec the 기록 window's left top, beam the lamp the light cone hangs from (null: no cone, no dust), say Odel's bubble
    // (NPC.lines pick on the first title, retry back from a game over or a goal): its left x, top y, widest w, the side its
    // tail comes out of (l r t b) and how far along that side the tail sits (px). r in place of x: its right edge
    // v0.87.8 spin (handoff 9-1 '도는 층', or null): the wheel's spokes turn. still = bg with the spokes taken out, spokes the
    // spokes alone seen from above, hub the hub over them (title.css puts them; less motion keeps bg alone)
    title: { bg: 'art/e/title/bg.webp', odel: null, table: '', front: '', logo: 'art/e/icon/logo.webp',
      spin: { still: 'art/e/title/bg_still.webp', spokes: 'art/e/title/spin.webp', hub: 'art/e/title/hub.webp' },
      head: [235, 40], menu: [235, 288], rec: [410, 356], beam: null,
      say: { x: 980, y: 20, w: 223, tail: 'l', at: 26 } },
    // the select screen (docs/art-e-handoff.md 9-2 ~ 9-4), by each character's art name (art/stand/<name>.webp):
    // bg the backdrop, hd the big picture (1024 x 1536, shown 744 x 1116 with its left top at at[name]), face the portrait.
    // noHd · noFace: not in yet (the 683 picture in the same box; a crop of it in the portrait).
    // v0.86.1 say: the bubble by the big picture with the face's own pick line (CHARS lines.pick; Odel says nothing here),
    // as title.say; sayBy: a character's own spot (art name)
    sel: { bg: 'art/e/select/bg_{n}.webp', hd: 'art/stand/hd/{n}.webp', face: 'art/e/select/face_{n}.webp',
      at: { roka: [484, -41], lira: [461, 27], queenie: [462, 31], ella: [490, 39], twins: [459, -300] },
      noHd: [], noFace: [], rand: 'art/e/mask/mask_hook.webp', blank: 'art/e/dice/base_blank.webp',
      say: { x: 1000, y: 96, w: 250, tail: 'l', at: 34 },
      sayBy: { queenie: { x: 1062, y: 58, w: 210, tail: 'l', at: 30 }, ella: { x: 1046, y: 64, w: 222, tail: 'l', at: 30 },
        twins: { r: 556, y: 34, w: 270, tail: 'r', at: 44 } } },
    // v0.87.52 the opening comic (src/comic.js; docs/comic-e.md, its art and lights docs/art-comic-1211.md): four panels, one
    // at a time, on a 1280 x 720 box. pic the panel, off panel 2 with the lamp out (swapped at its end), text the strip under
    // it (docs/lines-e.md 7-1 comic1 ~ comic3, 2 and 3 the admin's own of 12-11; quote: in quotes, a whisper; 2 and 3 are
    // the guest's own thoughts, no quotes), rain slanted rain over it, glow the lights laid
    // over the art's own (v0.87.54 the second art's places, docs/art-comic-1211.md 2 of 87cf241: no cigarettes in panel 1,
    // its bar door's windows, a window on the left and a street lamp instead; the neon moved right)
    // (1280 px: middle x y, size w h, colour, how it moves: alt / alt2 two embers in turn, flicker a neon
    // now and then, sway a wet street, breathe a lamp, breathe2 the same half a beat on, still lit and steady, blink a bulb
    // that cuts out twice now and then, drop a drop that glints now and then). Panel 4 is the title's room again (bg, still · spokes · hub as SCREEN.title), guest the guest's
    // back over it and rim its red edge (both 100% 100%), the neon by the game at neon (its middle x, top y, letter size).
    // skip the button, label the screen's name, again the settings' replay
    comic: {
      skip: '건너뛰기', label: '처음 이야기', again: '처음 이야기 다시 보기',
      panels: [
        { pic: 'art/e/comic/panel1.webp', text: '저 구석 골목길 끝 가게에서 내기에 이기면, 원하는 건 뭐든지 이뤄 준대.', quote: true, rain: true,
          glow: [{ x: 240, y: 290, w: 117, h: 179, c: '#ffb86a', m: 'breathe' }, { x: 35, y: 262, w: 70, h: 155, c: '#ffb86a', m: 'breathe2' },
            { x: 95, y: 40, w: 104, h: 90, c: '#ffd9a0', m: 'still' },
            { x: 658, y: 265, w: 56, h: 330, c: '#ff3a4e', m: 'flicker' }, { x: 656, y: 508, w: 110, h: 40, c: '#ff3a4e', m: 'sway' }] },
        { pic: 'art/e/comic/panel2.webp', off: 'art/e/comic/panel2_off.webp', text: '비상금까지 탈탈 털었다. 소원은 단 하나…',
          glow: [{ x: 291, y: 288, w: 200, h: 46, c: '#ffc878', m: 'breathe' }, { x: 293, y: 404, w: 350, h: 90, c: '#ffc878', m: 'breathe' }] },
        { pic: 'art/e/comic/panel3.webp', text: '여기가 소문의 가게구나. 들어가자…', rain: true,
          glow: [{ x: 431, y: 133, w: 48, h: 48, c: '#d8ecff', m: 'blink' }, { x: 660, y: 480, w: 132, h: 94, c: '#ffb45a', m: 'breathe' },
            { x: 659, y: 464, w: 354, h: 213, c: '#ff2a3a', m: 'breathe' }, { x: 478, y: 515, w: 12, h: 12, c: '#e6f2ff', m: 'drop' }] },
        { room: { bg: 'art/e/title/bg.webp', still: 'art/e/title/bg_still.webp', spokes: 'art/e/title/spin.webp', hub: 'art/e/title/hub.webp' },
          guest: 'art/e/comic/guest_back.webp', rim: 'art/e/comic/guest_back_rim.webp', neon: { text: 'HEADSPIN', x: 235, y: 150, size: 60 } }
      ] }
  };

  // v0.87.57 (T-1211-29a, docs/tutorial-plan.md 3 · 5 · 6 · 10-6, its 3절 words of aaeef76) the hint bands (src/tutorial.js):
  // one short line by the thing to do, the first time it can be done; gone once it is done, never again. bands in the order
  // they wait in (5절: by the list), each: say its line, c 1 a light round the target too (A + C), end 'act' up until the
  // game says it was done (or the band is pressed), 'time' 4 s; scr the screen it shows on (game unless said). T14 · T16 · B05
  // (gone, 12-11) are not bands. v0.87.66 (T-1216-02, tutorial-plan 11-6): T07 is a band again (the jackpot cell's tag, board
  // step 7), and every band that points at one small thing carries the breathing ring (c). old: the ones a player who has sat 3 times knows (6절),
  // board: the ones the tutorial board's steps teach (11-6: T03 ~ T08 and W01, 'seen' when it is played through). ui: the settings' lines (6절, 10-1) and the board's
  // two buttons (10-6)
  const TUT = {
    bands: {
      T01: { say: '처음이면 로카가 쉬워', c: 1, end: 'act', scr: 'select' },
      T02: { say: '캐릭터마다 주사위가 달라', c: 1, end: 'act', scr: 'select' },
      T03: { say: '이 주사위를 집어', c: 1, end: 'act' },
      T04: { say: '빛나는 칸을 눌러', c: 1, end: 'act' },
      T05: { say: '다음 주사위를 집어', c: 1, end: 'time' },
      T07: { say: '베팅하고 나오면 잭팟!', c: 1, end: 'act' },
      T08: { say: '돌리기를 눌러', c: 1, end: 'act' },
      W01: { say: '올인을 눌러', c: 1, end: 'act' },
      T09: { say: '한 라운드에 5번', c: 1, end: 'act' },
      T10: { say: '5번 뒤 소원값을 치러', c: 1, end: 'act' },
      T11: { say: '겹치면 더 많이 줘', c: 1, end: 'time' },
      T12: { say: '금 칸은 ×2', c: 1, end: 'time' },
      T13: { say: '베팅 안 한 것만 다시 굴려', c: 1, end: 'act' },
      T15: { say: '남은 칩은 다음으로', c: 1, end: 'act' },
      T17: { say: '칩 내고 새 카드 셋', c: 1, end: 'act' },
      T18: { say: '같은 판 다시도 돼', c: 1, end: 'act' },
      S01: { say: '룰렛이 1칸 커졌어', c: 1, end: 'time' },   // v0.87.64 before B01, as 4절 (round 1's end, then round 2)
      B01: { say: '가방에서 4개씩 꺼내', c: 1, end: 'act' },
      B02: { say: '밝은 건 이번에 꺼낸 것', c: 1, end: 'act' },
      B03: { say: '빈 자리엔 더 넣을 수 있어', end: 'act' },
      B04: { say: '옆면에 나올 눈이 보여', c: 1, end: 'time' },
      B06: { say: '잭팟 칸에 베팅하면 ×1.3', c: 1, end: 'time' },
      S02: { say: '셋 중 하나는 공짜', end: 'act' },
      S03: { say: '빈 자리에 넣거나 바꿔', c: 1, end: 'act' },
      S04: { say: '가득 찼어 · 하나 내줘', c: 1, end: 'act' },
      S05: { say: '바꿀 면을 눌러', c: 1, end: 'act' },
      S06: { say: '새로 붙는 칸이 이걸로 돼', c: 1, end: 'act' },
      S07: { say: '베팅 안 해도 받는 칸', c: 1, end: 'time' },
      S08: { say: '나오면 스핀을 돌려받아', c: 1, end: 'time' },
      S09: { say: '베팅하고 나오면 작은 잭팟', c: 1, end: 'time' },
      S10: { say: '드문 카드 · 효과가 계속돼', c: 1, end: 'act' },
      S11: { say: '카드 대신 용돈도 돼', c: 1, end: 'act' },
      P01: { say: '이 라운드 뒤 상점', c: 1, end: 'act' },
      P02: { say: '칩으로 주사위를 고쳐', end: 'act' },
      P03: { say: '★ 하나면 당첨 ×2', end: 'act' },
      P04: { say: '원하는 눈으로 바꿔', end: 'act' },
      P05: { say: '버린 주사위는 안 돌아와', end: 'act' },
      P06: { say: '없앤 칸은 안 돌아와', c: 1, end: 'act' },
      P07: { say: '다 샀으면 나가기', c: 1, end: 'act' }
    },
    old: ['T03', 'T04', 'T05', 'T08', 'T09', 'T10', 'T11', 'T12', 'T13', 'T15', 'T17'],
    board: ['T03', 'T04', 'T05', 'T07', 'T08', 'W01'],
    ui: { again: '안내 다시 보기', off: '안내 끄기', redo: '튜토리얼 다시 하기', allIn: '올인', skip: '건너뛰기' }
  };

  function mulberry32(a) {
    return function () {
      a = (a + 0x6D2B79F5) | 0;
      let t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  const api = { FACES, RULES, RULE, CELLS, CELL, SVC, SHOP, DICE, DIE, CFG, CHARS, CHAR, CHAR_LINES, NPC, NPC_LINES, SCREEN, TUT, mulberry32 };
  root.I3DATA = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
