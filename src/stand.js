/* I-0003 game A v0.48.0: the character stands come alive (admin 2026-12-07 "이제 애니메이션도 넣어줄 수 있을까?";
   docs/art-plan.md 2.7: no frame-by-frame animation; breathing, a small hop with a line, trembling when tense and a
   cross-fade when the mood changes, all in code).
   A stand is four boxes (stand.css): .pArt (the place: whole on desktop, cropped to the head on tablets and phones)
   > .pBody (breathing) > .pMove (the mood's pose and its one-off move) > .pImg (the picture; two while they cross-fade).
   ui.js tells this file which line a speaker just said (said) and when a bubble is hushed (calm). The line's key picks the
   mood (docs/STATUS.md "그림 2차"): the player cheer (win · big · jackpot · goal), slump (miss · lose), nervous (danger),
   spite (spite); Odel shock (the guest's big win, jackpot, goal), smirk (the guest's miss), serious (the guest in danger),
   bye (game over). Any other key is the base picture with a small hop. A mood relaxes back to base after a few seconds or
   when its bubble is hushed, except the game's last moods (lose, goal, Odel's farewell), which stay until the next game.
   Pictures: art/stand/<name>.webp and <name>_<mood>.webp (683 x 1024, from proto/stand/).
   v0.54.0 (admin "게임에 넣어줘" after the sprite-gen trials, docs/STATUS.md "게임 A v0.54.0 그림 몫"): frames drawn with sprite-gen
   and Codex. (1) BREATH: the base picture of five characters breathes by frames (chest and shoulders rise, the head stays),
   art/stand/breath/<name>_00..13.webp from rest to the top of the in-breath, played up and back down; their ports skip
   stand.css's whole-picture breathing and their mood pictures stand still (they have their own moves). (2) TWEEN: Lira's
   cheer comes from the base picture through two in-betweens, cut frame to frame with no fade (a cross-fade between two
   poses shows both), into the cheer picture split in two: its body (cut in) and its symbols (fading in on their own);
   back to base the same way. <name>_<mood>_t1.webp, _t2.webp, _body.webp, _fx.webp.
   v0.54.0 art, second pass (admin "모든 캐릭터들 다 진행해줘"): every character as Lira — the twins breathe too, and Queenie's,
   Ella's, the twins' and Roka's cheer and Odel's shock come through in-betweens.
   v0.54.0 art, third pass (admin "모든기분 다 진행해주고"): the other moods too (the five players' slump, nervous, spite;
   Odel's smirk, serious, bye), the same way.
   v0.80.0 (admin "숨쉬기 이외에는 다른 동작이 없어 너무 심심해", art A-1209-01, docs/art-gen-log.md): two idle moves a
   character (IDLE), cut frame to frame over the breathing base picture: <name>_idle1|2.webp (the key) and its in-betweens
   _t0 _t1 _tm _t2 _t3 (inb). Now and then, one stand at a time, never twice the same in a row, never over a mood, a spin or
   the other stand's move (idleTick).
   v0.82.0 (T-1210-05, noir light: no stars or bursts) the cheers', Odel's shock's and his farewell's symbols (yellow
   four-pointed stars, burst lines) are not shown: those moods show their body picture (NO_FX, shown).
   v0.86.0 (T-1210-08, docs/title-select-plan.md 6) a third stand 'sel': the big picture on the character select screen
   (ui.js renderSelect). ui.js hands it the character with its art path in art/stand/hd/ (1024 x 1536, the 683 pictures x 1.5
   pixel for pixel, docs/art-e-handoff.md 9-3), or the 683 one where no hd set is in yet. It has the cheer (its body picture,
   cross-faded: the hd set has no in-betweens) and the idle moves; no breathing frames at that size (stand.css breathing);
   only its own pictures load. While the select screen is up only it idles; on the title nobody does.
   Exposes window.I3STAND. */
(function () {
  'use strict';
  // where the head is in each picture (% of its width and height, read off the pictures by eye): the tablet and phone
  // crops centre on it (stand.css)
  const FACE = {
    odel: [52, 18], odel_shock: [53, 20], odel_sour: [55, 19], odel_smirk: [62, 22], odel_serious: [60, 22], odel_bye: [69, 23],
    lira: [52, 18], lira_cheer: [53, 22], lira_slump: [32, 33], lira_nervous: [48, 23], lira_spite: [50, 22],
    queenie: [45, 18], queenie_cheer: [44, 23], queenie_slump: [30, 28], queenie_nervous: [39, 20], queenie_spite: [47, 27],
    ella: [50, 16], ella_cheer: [56, 17], ella_slump: [31, 28], ella_nervous: [43, 18], ella_spite: [47, 22],
    twins: [50, 43], twins_cheer: [49, 47], twins_slump: [45, 50], twins_nervous: [50, 43], twins_spite: [50, 40],
    roka: [50, 15], roka_cheer: [39, 15], roka_slump: [26, 27], roka_nervous: [53, 17], roka_spite: [55, 15]
  };
  // v0.54.0 frame breathing: seconds a breath; the in-breath takes IN of it (the frames' own curve), the out-breath the rest
  // (the twins: two children split apart, each breathing, joined again; children breathe faster)
  const BREATH = { lira: 3.6, odel: 4.2, queenie: 3.8, ella: 3.5, roka: 4.0, twins: 3.0 }, BREATH_N = 14, IN = 0.4, NPC_LAG = 1300;
  // v0.54.0 in-betweens: <name>_<mood> -> how many; ms a picture going in, coming back; the symbols' fade
  // (the in-betweens are cropped like their mood picture: FACE of <name>_<mood>)
  // (third pass: every other mood too, so every mood change on both sides goes through two in-betweens)
  const TWEEN = { lira_cheer: 2, queenie_cheer: 2, ella_cheer: 2, twins_cheer: 2, roka_cheer: 2, odel_shock: 2,
      lira_slump: 2, lira_nervous: 2, lira_spite: 2, queenie_slump: 2, queenie_nervous: 2, queenie_spite: 2,
      ella_slump: 2, ella_nervous: 2, ella_spite: 2, twins_slump: 2, twins_nervous: 2, twins_spite: 2,
      roka_slump: 2, roka_nervous: 2, roka_spite: 2, odel_smirk: 2, odel_serious: 2, odel_bye: 2, odel_sour: 2 },
    STEP_GO = 110, STEP_BACK = 120, FX_MS = 120;
  const reduce = window.matchMedia ? window.matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
  const ZOOM = { twins: 0.72 };   // two heads side by side: the crop takes in more of the picture
  // v0.86.2 (admin "그림과 동작 모두 고치는 방향으로", the head's call) Odel looked glad when the player won: a win had no mood, so
  // his line came with a small hop (mTalk) on the base picture. sour (못마땅): a win, a round paid, a comeback, the best run;
  // a small turn away, no hop (stand.css). v0.86.3: the approved shock and sour art is ready (9e7560c).
  const NPC_MOODS = ['shock', 'smirk', 'serious', 'bye', 'sour'], ME_MOODS = ['cheer', 'slump', 'nervous', 'spite'];
  const MOOD = {
    npc: { win: 'sour', roundClear: 'sour', comeback: 'sour', bestRun: 'sour',
      big: 'shock', hotStreak: 'shock', jackpot: 'shock', goal: 'shock', winAfterLosses: 'shock',
      miss: 'smirk', missStreak: 'smirk', danger: 'serious',
      nearMiss: 'bye', worseThanBest: 'bye', earlyLose: 'bye', lose: 'bye', bye: 'bye',
      // v0.87.56 (T-1211-28b, docs/lines-e.md 1-8) the scene lines (ui.js sceneSay): money paid for luck, a smirk; a free
      // spin or free coins, sour; the shop's opening, his base face
      scene_buy: 'smirk', scene_redraw: 'smirk', scene_reroll: 'smirk', scene_reCell: 'sour', scene_coinCell: 'sour',
      // v0.87.61 (T-1211-29b) the tutorial board: the wish and the loss, a smirk; the offer, serious; the appraisal, a smirk
      tutWish: 'smirk', tutLose: 'smirk', offer: 'smirk', tutTake: 'smirk', appraiseBy: 'smirk' },
    me: { win: 'cheer', big: 'cheer', jackpot: 'cheer', goal: 'cheer', miss: 'slump', lose: 'slump', danger: 'nervous', spite: 'spite' },
    sel: { win: 'cheer' }   // v0.86.0 the select screen: the cheer as the face goes
  };
  // two hops (v0.86.2 Odel: a longer flinch)
  const STRONG = { npc: ['jackpot', 'goal', 'winAfterLosses'], me: ['big', 'jackpot', 'goal'], sel: [] };
  const LAST = { npc: ['nearMiss', 'worseThanBest', 'earlyLose', 'lose', 'bye', 'goal', 'winAfterLosses'], me: ['lose', 'goal'], sel: [] };
  const HOLD = { nervous: 7000, serious: 7000 }, HOLD_MS = 5200;   // how long a mood lasts (ms)
  const FADE_MS = 380;   // the old picture leaves after the cross-fade (stand.css .pImg: .16 s in, then .16 s out)
  // v0.80.0 the idle moves (docs/art-gen-log.md A-1209-01): [idle1, idle2], each [picture, ms it holds], in turn; key the move's
  // own picture, base the base picture, t0 t1 tm t2 t3 the in-betweens. After the last one the breath starts again from rest
  const IDLE = {
    lira: [   // flips a coin and catches it (twice; v0.87.29 the top held 190 ms, was 140); looks over the shoulder
      [['t1', 100], ['t2', 60], ['key', 190], ['t2', 60], ['t1', 110], ['base', 120], ['t1', 100], ['t2', 60], ['key', 190], ['t2', 60], ['t1', 110]],
      [['t1', 90], ['t2', 90], ['key', 1100], ['t2', 100], ['t1', 100]]],
    queenie: [   // taps the microphone; sets the antenna straight
      [['t1', 90], ['t2', 80], ['key', 110], ['t2', 80], ['key', 110], ['t2', 80], ['key', 110], ['t2', 80], ['t1', 100]],
      [['t0', 90], ['t1', 90], ['tm', 80], ['key', 900], ['tm', 90], ['t1', 100], ['t0', 100]]],
    ella: [   // listens to the radio; hitches up the rope
      [['t0', 90], ['t1', 90], ['tm', 80], ['t2', 90], ['key', 1300], ['t2', 100], ['tm', 90], ['t1', 100], ['t0', 100]],
      [['t1', 90], ['t2', 90], ['key', 300], ['t2', 100], ['t1', 100]]],
    twins: [   // winds the key; Note's key spins
      [['t1', 100], ['tm', 80], ['t2', 90], ['key', 300], ['t2', 200], ['key', 300], ['t2', 200], ['tm', 90], ['t1', 100]],
      [['t1', 100], ['t2', 80], ['key', 80], ['t2', 80], ['key', 80], ['t2', 80], ['key', 80], ['t2', 80], ['key', 80], ['t1', 100]]],
    roka: [   // dozes off and wakes (v0.87.29 nods twice: sinks, bobs up, sinks again; was t1 400, key 1200, t3 150); looks round
      [['t1', 450], ['key', 1000], ['t1', 200], ['key', 1700], ['t3', 420]],
      [['t1', 120], ['key', 900], ['t1', 110], ['base', 300], ['t3', 700]]],
    odel: [   // rolls a chip; straightens the bow tie
      [['t1', 100], ['t2', 120], ['key', 120], ['t2', 120], ['key', 120], ['t1', 100]],
      [['t1', 90], ['t2', 90], ['key', 700], ['t2', 100], ['t1', 100]]]
  };
  // one move about every IDLE_GAP (a random time in it) on one of the two stands (the one that moved longer ago); a stand that
  // cannot move then (a mood, a spin, a picture not decoded yet) is asked again IDLE_RETRY later; the pictures load IDLE_LOAD
  // after the stand is built (after the first screen)
  const sil = {};   // v0.87.61 who stands as the tutorial's silhouette (I3STAND.sil)
  const IDLE_GAP = [6000, 11000], IDLE_RETRY = 2500, IDLE_LOAD = 2500;
  // v0.87.29 (T-1211-10, admin 12-11 "pass, put it in"; docs/art-idle-fx-1211.md, draft proto/art-lead/idle-fx) light on the
  // moves that did not read, no new pictures. Per move a function of the frame (i its index, f its name) giving cues:
  // { at: ms after the frame starts, kind, x y: % of the picture, sizes in px at 1280 x 720 }. Roka nods off with ink Zs
  // drifting off his head and wakes with the REC lamp flaring; Queenie's screen flares on each tap; Lira's coin glints at the
  // top; Ella's antenna tip blinks and the EXIT sign flickers while she listens; Odel's chip rim glints as it turns
  const IDLE_FX = {
    roka: [function (i, f) {
      if (f === 'key') {
        const c = [];
        for (let k = 0; k < (i === 1 ? 2 : 3); k++) c.push({ at: 220 + k * 520, kind: 'z', x: 52, y: 12, s: 24 + k * 6 });
        return c;
      }
      if (f === 't3') return [{ at: 0, kind: 'jolt' }, { at: 0, kind: 'zOff' }, { at: 0, kind: 'bloom', x: 43.2, y: 15.6, r: 30, col: '255,70,50', ms: 420 },
        { at: 0, kind: 'streak', x: 43.2, y: 15.6, w: 90, col: '255,90,70', ms: 420 }];
      return [];
    }, null],
    queenie: [function (i, f) { return f === 'key' ? [{ at: 0, kind: 'tube', x: 23.4, y: 14.6, w: 27.1, h: 13.2 }] : []; }, null],
    lira: [function (i, f) {
      return f === 'key' ? [{ at: 20, kind: 'bloom', x: 19.6, y: 24.0, r: 15, col: '255,226,150', ms: 240 },
        { at: 20, kind: 'streak', x: 19.6, y: 24.0, w: 46, col: '255,236,180', ms: 240 }] : [];
    }, null],
    ella: [function (i, f) {
      if (f !== 'key') return [];
      return [120, 520, 920].map(function (t) { return { at: t, kind: 'bloom', x: 82.6, y: 6.8, r: 9, col: '190,255,215', ms: 220 }; })
        .concat([{ at: 160, kind: 'glow', x: 51.2, y: 4.9, w: 23.4, h: 15.6, col: '120,255,200', ms: 520 }]);
    }, null],
    odel: [function (i, f) {
      return f === 'key' ? [{ at: 10, kind: 'bloom', x: 16.8, y: 27.4, r: 11, col: '255,200,200', ms: 200 },
        { at: 10, kind: 'streak', x: 16.8, y: 27.4, w: 34, col: '255,215,215', ms: 200 }] : [];
    }, null]
  };
  const PIC_W = 683, PIC_H = 1024;   // the stand pictures' size (the select stand's hd ones the same shape)

  // { el: the port, c: the character, mood, last, t: relax timer,
  //   br: breathing frame urls or null, b0: when the breath started (ms), bk: the frame shown,
  //   seq: a running in-between's timers, tw: the mood reached by in-betweens ('' if by a cross-fade) }
  const st = { npc: null, me: null, sel: null };
  const cache = {};                      // picture url -> Image (loaded ahead so a swap never shows an empty frame)
  let still = false;                     // 설정 "회전·당첨 연출" off: no motion, the pictures still change

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (ch) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[ch]; });
  }
  function url(c, mood) { return mood ? c.art.replace(/\.webp$/, '_' + mood + '.webp') : c.art; }
  function key(u) { return u.replace(/^.*\//, '').replace(/\.webp$/, ''); }
  // v0.82.0 (T-1210-05; flipbook plan 0: no stars, no bursts) these moods' symbols are yellow four-pointed stars and burst lines
  // (the cheers; Odel's shock, his farewell at game over): left out, the mood shows its body picture alone (<name>_<mood>_body)
  const NO_FX = { cheer: true, shock: true, bye: true };
  // v0.87.77 (T-1216-01) the tutorial board shows Odel's other moods the same way, with no stars and marks (I3STAND.plain)
  const NO_FX_PLAIN = { smirk: true, serious: true, sour: true };
  let plain = false;
  function noFx(c, mood) { return !!(mood && (NO_FX[mood] || (plain && NO_FX_PLAIN[mood])) && TWEEN[key(url(c, mood))]); }
  // the picture a mood shows (its symbols in it, or its body alone). v0.83.1 odel_shock's body has plain studs now (art
  // cdc4f3e), so v0.82.0's hold on its t2 in-between is gone
  function shown(c, mood) {
    if (!noFx(c, mood)) return url(c, mood);
    return url(c, mood).replace(/\.webp$/, '_body.webp');
  }
  // load and decode ahead: a picture shown before it is decoded is blank for a moment
  // v0.87.42 (T-1211-21) a picture's address with its hash (src/artv.js); the cache keeps the plain one as its key
  function au(u) { return window.I3ART ? I3ART.url(u) : u; }
  function load(u) {
    if (!cache[u]) {
      // v0.88.0 asked for after the title (src/later.js): the record is there at once, its picture (and ready) follow
      const rec = { im: null, ok: false };
      rec.ready = new Promise(function (res) {
        const go = function () {
          const im = rec.im = new Image();
          im.src = au(u);
          (im.decode ? im.decode() : Promise.resolve()).then(function () { rec.ok = true; }, function () {}).then(res);
        };
        if (window.I3LATER) I3LATER.run(go); else go();
      });
      cache[u] = rec;
    }
    return cache[u];
  }
  function ok(u) { return !!(cache[u] && cache[u].ok); }
  function setArt(img, u) { img.style.setProperty('--art', 'url("' + au(u).replace(/["\\]/g, '\\$&') + '")'); }
  // an in-between's picture: <name>_<mood>_<t>.webp (t: t1 t2 for a mood; v0.80.0 an idle move's also t0 tm t3, and key its
  // own picture <name>_idle<N>.webp, base the base picture)
  function inb(c, mood, t) {
    if (t === 'base') return c.art;
    return c.art.replace(/\.webp$/, '_' + mood + (t === 'key' ? '' : '_' + t) + '.webp');
  }
  // the in-between pictures of a mood: [t1, ..., body], and its symbols (fx)
  function tweenPics(c, mood) {
    const n = TWEEN[key(c.art) + '_' + mood] || 0, b = c.art.replace(/\.webp$/, '_' + mood);
    const pics = [];
    for (let i = 1; i <= n; i++) pics.push(inb(c, mood, 't' + i));
    return { pics: pics.concat([b + '_body.webp']), fx: b + '_fx.webp', n: n };
  }
  // v0.80.0 an idle move's pictures in turn: [[url, ms], ...] (i 0 or 1)
  function idlePics(c, i) {
    const m = IDLE[key(c.art)];
    return m && m[i] ? m[i].map(function (f) { return [inb(c, 'idle' + (i + 1), f[0]), f[1]]; }) : null;
  }
  function imgHtml(c, mood, on) {
    const u = url(c, mood), f = FACE[key(u)] || [50, 18];
    return '<span class="pImg' + (mood ? '' : ' pBase') + (on ? ' on' : '') + '" style="--art:url(&quot;' + esc(au(shown(c, mood))) + '&quot;);--fx:' + f[0] + ';--fy:' + f[1] +
      ';--fz:' + (ZOOM[key(c.art)] || 1) + '"></span>';
  }
  // the inside of .pArt for a character with art (ui.js portHtml)
  function html(c) { return '<span class="pBody"><span class="pMove">' + imgHtml(c, '', true) + '</span></span>'; }
  // ui.js renderStage built a port: remember it, start at the base picture, load the moods ahead
  function mount(who, el, c) {
    const s = st[who];
    if (s) { clearTimeout(s.t); clearSeq(s); bare(s.el); s.el.classList.remove('fBreath'); }   // the port element stays; only its inside is new
    if (el) bare(el);
    if (!el || !c || !c.art) { st[who] = null; return; }
    const sel = who === 'sel', moods = who === 'npc' ? NPC_MOODS : sel ? ['cheer'] : ME_MOODS, name = key(c.art);
    let br = null;
    if (BREATH[name] && !sel) {   // (v0.86.0 the select stand: no breathing frames at the hd size)
      br = [];
      for (let i = 0; i < BREATH_N; i++) br.push(c.art.replace(/[^/]*$/, 'breath/' + name + '_' + (i < 10 ? '0' : '') + i + '.webp'));
    }
    // v0.80.0 idle: the move playing (0 none, 1 or 2), the last one played, when this stand last moved
    st[who] = { el: el, c: c, mood: '', last: false, t: 0, br: br, b0: performance.now() - (who === 'npc' ? NPC_LAG : 0), bk: 0,
      seq: [], tw: '', idle: 0, lastIdle: 0, idleAt: performance.now() - (who === 'npc' ? 0 : 3000) };
    el.classList.toggle('fBreath', !!br);
    moods.concat(['']).forEach(function (m) { load(shown(c, m)); });
    if (!sel) moods.forEach(function (m) {   // (the hd set has no in-betweens: none asked for)
      const tp = tweenPics(c, m);
      if (tp.n) tp.pics.concat(noFx(c, m) ? [] : [tp.fx]).forEach(load);
    });
    if (br) br.forEach(load);
    setTimeout(function () {
      if (st[who] && st[who].c === c) [0, 1].forEach(function (i) { (idlePics(c, i) || []).forEach(function (f) { load(f[0]); }); });
    }, IDLE_LOAD);
  }
  function clearSeq(s) {
    s.seq.forEach(clearTimeout); s.seq = []; s.idle = 0;
    if (s.fxL) s.fxL.textContent = '';   // (v0.87.29 a mood or a new stand: the idle light goes too)
    if (s.el) s.el.classList.remove('idJolt');
  }
  // the base picture shown (not a mood's picture still on screen, not one fading out)
  function mainImg(s) {
    const ims = s.el.querySelectorAll('.pMove .pImg.pBase.on');
    return ims.length ? ims[ims.length - 1] : null;
  }
  // in-betweens from the base picture into a mood (or back, if the mood was reached that way); all decoded, or a cross-fade
  function tweenable(s, from, mood) {
    if (still || reduce.matches) return false;
    const m = mood || from;
    const tp = tweenPics(s.c, m);
    if (!tp.n || !tp.pics.concat(noFx(s.c, m) ? [s.c.art] : [tp.fx, s.c.art]).every(ok)) return false;
    return mood ? from === '' : s.tw === from;
  }
  function tween(s, mv, from, mood) {
    const m = mood || from, tp = tweenPics(s.c, m), f = FACE[key(url(s.c, m))] || [50, 18];
    const olds = Array.prototype.slice.call(mv.querySelectorAll('.pImg'));
    const box = document.createElement('span');
    box.innerHTML = imgHtml(s.c, m, true);
    const img = box.firstChild;
    img.classList.add('pCut');
    img.style.setProperty('--fx', f[0]); img.style.setProperty('--fy', f[1]);
    const later = function (ms, fn) { s.seq.push(setTimeout(fn, ms)); };
    if (mood) {
      // in: t1 at once (the old pictures go at once, no two poses at the same time), ..., the body, then the symbols fade in
      olds.forEach(function (o) { o.remove(); });
      setArt(img, tp.pics[0]);
      mv.appendChild(img);
      tp.pics.slice(1).forEach(function (u, i) { later(STEP_GO * (i + 1), function () { setArt(img, u); }); });
      if (!noFx(s.c, m)) later(STEP_GO * tp.n, function () {   // (v0.82.0 not for the moods whose symbols are stars and bursts)
        box.innerHTML = '<span class="pImg pFx"></span>';
        const fx = box.firstChild;
        fx.style.cssText = img.style.cssText;
        setArt(fx, tp.fx);
        mv.appendChild(fx);
        void fx.offsetWidth;
        fx.classList.add('on');
      });
      s.tw = mood;
    } else {
      // back: the symbols fade out on their own; the body cuts to the last in-between, ..., the base picture
      olds.forEach(function (o) {
        if (o.classList.contains('pFx')) { o.classList.remove('on'); setTimeout(function () { o.remove(); }, FX_MS + 40); } else o.remove();
      });
      const back = tp.pics.slice(0, tp.n).reverse();
      setArt(img, back[0]);
      mv.insertBefore(img, mv.firstChild);   // under the symbols fading out
      back.slice(1).forEach(function (u, i) { later(STEP_BACK * (i + 1), function () { setArt(img, u); }); });
      later(STEP_BACK * tp.n, function () {
        const b = FACE[key(s.c.art)] || [50, 18];
        setArt(img, s.c.art);
        img.style.setProperty('--fx', b[0]); img.style.setProperty('--fy', b[1]);
        img.classList.add('pBase');
        s.seq = [];
        s.b0 = performance.now(); s.bk = 0;   // the breath starts again from rest
      });
      s.tw = '';
    }
  }
  function swap(s, mood) {
    const mv = s.el.querySelector('.pMove');
    if (!mv) return;
    if (mood && url(s.c, mood) === s.c.art) mood = '';   // (v0.86.2 its picture is to come: back to the base one, as such)
    clearSeq(s);
    if (!mood) { s.b0 = performance.now(); s.bk = 0; }   // back at base: the breath starts again from rest
    if (tweenable(s, s.mood, mood)) { tween(s, mv, s.mood, mood); return; }
    s.tw = '';
    const olds = Array.prototype.slice.call(mv.querySelectorAll('.pImg'));
    const box = document.createElement('span');
    box.innerHTML = imgHtml(s.c, mood, false);
    const img = box.firstChild;
    mv.appendChild(img);
    let done = false;
    const cut = still;   // no fade (no motion, or reset: at once)
    const go = function () {
      if (done || !img.parentNode) return;
      done = true;
      if (cut) { olds.forEach(function (o) { o.remove(); }); img.classList.add('on'); return; }
      void img.offsetWidth;   // start from opacity 0
      img.classList.add('on');   // the new one fades in over the old, then the old fades out under it (stand.css)
      // (an in-between's picture fades like the others here; pFx keeps its own shorter fade)
      olds.forEach(function (o) { o.classList.remove('pCut', 'on'); setTimeout(function () { o.remove(); }, FADE_MS); });
    };
    load(shown(s.c, mood)).ready.then(go);
    setTimeout(go, 700);   // a picture that does not come: change anyway
  }
  function restart(el, cls) { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); }
  // the port without a mood's pose or move
  function bare(el) {
    NPC_MOODS.concat(ME_MOODS).forEach(function (m) { el.classList.remove('m-' + m); });
    el.classList.remove('mStrong', 'mGo', 'mTalk');
  }
  function setMood(who, mood, strong, last) {
    const s = st[who];
    if (!s || !s.el.isConnected) return;
    clearTimeout(s.t);
    if (s.last && !last) return;   // a game-over pose stays until the next game
    // (v0.86.2 a mood whose picture is to come shows the base one: no swap, the base keeps breathing; only the pose moves)
    if (mood !== s.mood && url(s.c, mood) !== url(s.c, s.mood)) swap(s, mood);
    s.mood = mood; s.last = !!last;
    bare(s.el);
    if (!mood) return;
    s.el.classList.add('m-' + mood);
    if (strong) s.el.classList.add('mStrong');
    restart(s.el, 'mGo');
    if (!last) s.t = setTimeout(function () { setMood(who, '', false, false); }, HOLD[mood] || HOLD_MS);
  }
  // a line was said: its key picks the mood; a line with no mood is a small hop on the base picture
  function said(who, k) {
    const s = st[who];
    if (!s) return;
    const mood = MOOD[who][k] || '', last = LAST[who].indexOf(k) >= 0;
    if (s.last && !last) return;   // after the game: the last pose holds (a hop would jump out of it)
    if (sil[who]) { restart(s.el, 'mTalk'); return; }   // v0.87.61 a silhouette: the hop only (a mood picture's head sits elsewhere)
    setMood(who, mood, STRONG[who].indexOf(k) >= 0, last);
    if (!mood) restart(s.el, 'mTalk');
  }
  // the bubble was hushed (a spin, or Odel speaking over the player): the pose relaxes, unless the game is over
  function calm(who) {
    const s = st[who];
    if (s && s.mood && !s.last) setMood(who, '', false, false);
  }
  // a new game or the picker: both stand at the base picture at once
  function reset() {
    ['npc', 'me'].forEach(function (who) {
      const s = st[who];
      if (!s) return;
      clearTimeout(s.t);
      s.last = false;
      if (s.mood) {
        const keep = still;
        still = true; setMood(who, '', false, false); still = keep;
      } else if (s.idle) {   // v0.80.0 an idle move stops at once, on the base picture
        clearSeq(s);
        const img = mainImg(s);
        if (img) setArt(img, s.br ? s.br[0] : s.c.art);
        s.b0 = performance.now(); s.bk = 0;
      }
      bare(s.el);
    });
  }
  function motion(on) {
    still = !on;
    document.body.classList.toggle('stStill', still);
  }
  // v0.80.0 an idle move: its pictures cut one to the next on the base picture (the breath waits: seq is not empty), then the
  // base picture again and the breath from rest. A mood (swap: clearSeq) or a new stand (mount) stops it where it is
  function canIdle(s, i) {
    if (!s || still || reduce.matches || s.mood || s.last || s.seq.length || !s.el.isConnected || !s.el.offsetWidth) return false;
    if (s === st.me && sil.me) return false;   // v0.87.61 the tutorial's silhouette breathes only
    const f = idlePics(s.c, i);
    return !!(f && f.every(function (p) { return ok(p[0]); }) && ok(s.c.art) && mainImg(s));
  }
  // v0.87.29 the light layer on the picture: in .pMove (it moves with the picture), over the picture itself (contain,
  // bottom-centred in .pMove; the select stand's fills it); font-size so 1em is a draft px against the picture's height (the
  // draft showed the player's picture 520.2 px tall, Odel's 542.7: sizes keep their share of the picture)
  const DRAFT_H = { me: 520.2, npc: 542.7, sel: 520.2 };
  function fxLayer(s, who) {
    const mv = s.el.querySelector('.pMove');
    if (!mv) return null;
    let L = mv.querySelector('.pIdleFx');
    if (!L) { L = document.createElement('span'); L.className = 'pIdleFx'; mv.appendChild(L); }
    const W = mv.offsetWidth, H = mv.offsetHeight, sel = who === 'sel';
    const w = sel ? W : Math.min(W, H * PIC_W / PIC_H), h = sel ? H : w * PIC_H / PIC_W;
    L.style.left = (W - w) / 2 + 'px'; L.style.top = (H - h) + 'px'; L.style.width = w + 'px'; L.style.height = h + 'px';
    L.style.fontSize = h / DRAFT_H[who] + 'px';
    return L;
  }
  // the ink Z's shape, once in the page (style E: thick ink line, two flat cream tones)
  function zDefs() {
    if (document.getElementById('i3zGlyph')) return;
    const d = document.createElement('div');
    d.innerHTML = '<svg width="0" height="0" style="position:absolute" aria-hidden="true"><defs>' +
      '<linearGradient id="i3zTone" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#f4ecd9"/><stop offset=".6" stop-color="#f4ecd9"/>' +
      '<stop offset=".6" stop-color="#cdb995"/><stop offset="1" stop-color="#cdb995"/></linearGradient>' +
      '<symbol id="i3zGlyph" viewBox="0 0 100 100"><path d="M11 17 L83 8 L90 25 L42 73 L88 69 L92 90 L15 96 L8 80 L57 33 L15 35 Z" ' +
      'fill="url(#i3zTone)" stroke="#1b1216" stroke-width="24" stroke-linejoin="round" paint-order="stroke"/></symbol></defs></svg>';
    document.body.appendChild(d.firstChild);
  }
  function idleCue(s, c) {
    if (c.kind === 'jolt') { restart(s.el, 'idJolt'); return; }
    const L = s.fxL;
    if (!L) return;
    if (c.kind === 'zOff') {   // waking: the Zs still in the air go at once
      Array.prototype.forEach.call(L.querySelectorAll('.ifZ'), function (z) {
        if (z.animate) z.animate([{ opacity: getComputedStyle(z).opacity }, { opacity: 0 }], { duration: 150, fill: 'forwards' });
        else z.remove();
      });
      return;
    }
    const el = document.createElement('span');
    el.className = 'if' + c.kind.charAt(0).toUpperCase() + c.kind.slice(1);
    el.style.left = c.x + '%'; el.style.top = c.y + '%';
    if (c.kind === 'z') {
      el.style.width = el.style.height = c.s + 'em'; el.style.margin = (-c.s / 2) + 'em 0 0 ' + (-c.s / 2) + 'em';
      el.innerHTML = '<svg viewBox="0 0 100 100"><use href="#i3zGlyph"/></svg>';
    } else if (c.kind === 'bloom') {
      el.style.width = el.style.height = (c.r * 2) + 'em';
      el.style.background = 'radial-gradient(circle, rgba(' + c.col + ',1) 0%, rgba(' + c.col + ',.55) 30%, rgba(' + c.col + ',0) 70%)';
    } else if (c.kind === 'streak') {
      el.style.width = c.w + 'em';
      el.style.background = 'linear-gradient(90deg, rgba(' + c.col + ',0), rgba(' + c.col + ',1) 50%, rgba(' + c.col + ',0))';
    } else {   // tube, glow: a box from (x, y), w x h % of the picture
      el.style.width = c.w + '%'; el.style.height = c.h + '%';
      if (c.col) el.style.background = 'radial-gradient(ellipse, rgba(' + c.col + ',.55), rgba(' + c.col + ',0) 72%)';
    }
    if (c.ms) el.style.setProperty('--ms', c.ms + 'ms');
    L.appendChild(el);
    setTimeout(function () { el.remove(); }, 2200);
  }
  function playIdle(who, i) {
    const s = st[who];
    if (!canIdle(s, i)) return false;
    const img = mainImg(s), f = idlePics(s.c, i), fx = (IDLE_FX[key(s.c.art)] || [])[i], names = IDLE[key(s.c.art)][i];
    let t = 0;
    s.idle = i + 1; s.lastIdle = i + 1; s.idleAt = performance.now();
    if (fx) { zDefs(); s.fxL = fxLayer(s, who); }
    f.forEach(function (p, k) {
      s.seq.push(setTimeout(function () { setArt(img, p[0]); }, t));
      if (fx) fx(k, names[k][0]).forEach(function (c) { const t0 = t + c.at; s.seq.push(setTimeout(function () { idleCue(s, c); }, t0)); });
      t += p[1];
    });
    // v0.87.69 (T-1216, sfx-plan F7) Lira's coin: a flick and the catch (FX 'toss', 0.6 s) at each of her two flips
    if (key(s.c.art) === 'lira' && i === 0 && window.I3FX) [20, 600].forEach(function (ms) { s.seq.push(setTimeout(function () { window.I3FX.play('toss'); }, ms)); });
    s.seq.push(setTimeout(function () {
      setArt(img, s.br ? s.br[0] : s.c.art);
      s.el.classList.remove('idJolt');
      s.seq = []; s.idle = 0;
      s.b0 = performance.now(); s.bk = 0;   // the breath starts again from rest
      s.idleAt = performance.now();
    }, t));
    return true;
  }
  // now and then: the stand that moved longer ago, the move it did not do last; none while the wheel spins (ui.js body.busy),
  // the page is hidden, the other stand is moving or the dealer's hands are (a54.css #dealer.act*)
  function idleTick() {
    let wait = IDLE_RETRY;
    // v0.86.0 the select screen (ui.js body.scrSelect): its big stand alone; the title (scrTitle): nobody
    const cl = document.body.classList, who0 = cl.contains('scrSelect') ? ['sel'] : cl.contains('scrTitle') ? [] : ['npc', 'me'];
    const ss = who0.filter(function (w) { return st[w]; }).sort(function (a, b) { return st[a].idleAt - st[b].idleAt; });
    const busy = document.hidden || document.body.classList.contains('busy') || ss.some(function (w) { return st[w].idle; }) ||
      !!document.querySelector('#dealer[class*="act"]');
    if (!busy && ss.length) {
      const who = ss[0], s = st[who], i = s.lastIdle === 1 ? 1 : s.lastIdle === 2 ? 0 : Math.floor(Math.random() * 2);
      if (playIdle(who, i)) wait = IDLE_GAP[0] + Math.random() * (IDLE_GAP[1] - IDLE_GAP[0]);
    }
    setTimeout(idleTick, wait);
  }
  setTimeout(idleTick, IDLE_GAP[0]);
  // frame breathing: on the base picture only, between in-betweens; still (or less motion): the rest frame
  function breathe(now) {
    ['npc', 'me'].forEach(function (who) {
      const s = st[who];
      if (!s || !s.br || s.mood || s.seq.length || !s.el.isConnected) return;
      let k = 0;
      if (!still && !reduce.matches) {
        const T = BREATH[key(s.c.art)] * 1000, ph = (((now - s.b0) % T) + T) % T / T;
        k = Math.round((ph < IN ? ph / IN : 1 - (ph - IN) / (1 - IN)) * (BREATH_N - 1));
      }
      if (k === s.bk || !ok(s.br[k])) return;   // a frame not decoded yet: keep the one shown
      const img = mainImg(s);
      if (!img) return;
      setArt(img, s.br[k]);
      s.bk = k;
    });
    requestAnimationFrame(breathe);
  }
  requestAnimationFrame(breathe);

  window.I3STAND = { html: html, mount: mount, said: said, calm: calm, reset: reset, motion: motion,
    // v0.87.61 (T-1211-29b, docs/art-tutorial-1211.md 1-2) the tutorial board's silhouette: no mood pictures, no idle moves
    sil: function (who, on) { sil[who] = !!on; if (on) reset(); },
    plain: function (on) { plain = !!on; },
    mood: function (who) { return st[who] ? st[who].mood : null; },
    face: FACE,   // v0.87.30 the heads, for the bubbles' tails (src/bubble.js)
    // v0.80.0 for checks: play idle move n (1 or 2) on 'npc' or 'me' now (false if it cannot: a mood, a picture not in yet);
    // which move is playing
    idle: function (who, n) { return playIdle(who, n - 1); },
    idling: function (who) { return st[who] ? st[who].idle : 0; } };
})();
