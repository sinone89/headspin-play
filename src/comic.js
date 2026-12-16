'use strict';
/* v0.87.52 the opening comic (docs/comic-e.md; its art and lights docs/art-comic-1211.md; its words and places data.js
   SCREEN.comic; the look comic.css). Four panels, one at a time, full on a 1280 x 720 box scaled to the page (--sk, as the
   title). Each comes in from the dark and pushes in very slowly (x 1.00 -> 1.04); its words come 0.3 s later and 2.5 s
   after that the next panel comes (0.4 s through the dark). Panel 2's lamp clicks out before it goes. Panel 4 is the
   title's room: dark, the neon flickers on, the light comes down from the top, the wheel's spokes start turning, the
   guest's shoulders get their red edge; then it all goes dark and the caller goes on. A click (or Enter, Space, ->) is the
   next panel now, Esc or '건너뛰기' skips. Less motion (the device, 화면 흔들림 off, or 움직임 off): no push, no dark
   between panels, no rain, the lights stand still.
   Light only, no shapes. Sounds by name through I3FX.play (fx.js v0.87.53 has them all): page (a panel turns), lamp (panel
   2's lamp), stair (down to panel 4), neon (its neon), ratchet (the spokes), and loop('rain'). The music hears the comic on
   document 'i3comic' events, detail.step: 'start' (the title music a little lower: no muffling filter, admin 12-11),
   'clear' (panel 4's neon: back up), 'end'.
   Seen once: data in localStorage 'i3a.tut' { comic: 1 } (seen through or skipped), and not for one who has sat before
   ('i3a.odel' sits >= 1).
   window.I3COMIC: due() whether it plays on 시작; play({ onDone, replay }) plays it (onDone when it is all dark at its
   end or after a skip: put the next screen's own dark up in it, the comic leaves on the next frame; replay: from the
   settings, it is not marked again; for checks: from the panel to start at, hold no panel goes by itself); stop() takes
   it away at once (no onDone); playing(); dueOf(odelRaw, tutRaw) the pure rule (test/comic.test.js). */
(function () {
  const ODEL_KEY = 'i3a.odel', TUT_KEY = 'i3a.tut';
  // ms (comic-e.md 3, about 14 s in all): the first panel in from the dark, then 0.4 s of dark between panels (out, in),
  // words after, read, the lamp before panel 2 goes, panel 4's light (neon at, its flicker, the spokes start, all on and
  // held: 4 s), the dark at the end, a skip's dark, clicks too soon after a panel came
  const T = { FIRST: 400, IN: 200, TEXT: 300, READ: 2500, OUT: 200, LAMP: 450, NEON: 450, FLICK: 700, SPIN: 1600,
    LIT: 2800, HOLD: 1200, END: 600, SKIP: 300, CALM: 250 };

  // the pure rule: who has not sat yet and has not seen it (bad or missing data counts as none)
  function dueOf(odelRaw, tutRaw) {
    let sits = 0, seen = false;
    try { const o = JSON.parse(odelRaw || 'null'); if (o && Number.isFinite(o.sits)) sits = o.sits; } catch (e) { /* none */ }
    try { const t = JSON.parse(tutRaw || 'null'); seen = !!(t && t.comic); } catch (e) { /* none */ }
    return sits < 1 && !seen;
  }
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    if (typeof module !== 'undefined' && module.exports) module.exports = { dueOf: dueOf };
    return;
  }

  const D = window.I3DATA, C = D && D.SCREEN && D.SCREEN.comic;
  function AU(p) { return window.I3ART ? window.I3ART.url(p) : p; }
  function FX() { return window.I3FX || null; }
  function sound(name) { const f = FX(); if (f) f.play(name); }
  function rainSound(on) { const f = FX(); if (f && f.loop) { try { f.loop('rain', on); } catch (e) { /* optional */ } } }
  function tell(step, i) {
    try { document.dispatchEvent(new CustomEvent('i3comic', { detail: { step: step, i: i } })); } catch (e) { /* old browser */ }
  }
  function read(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function due() { return !!C && dueOf(read(ODEL_KEY), read(TUT_KEY)); }
  function markSeen() {
    let t = null;
    try { t = JSON.parse(read(TUT_KEY) || 'null'); } catch (e) { t = null; }
    if (!t || typeof t !== 'object' || Array.isArray(t)) t = {};
    t.comic = 1;
    try { localStorage.setItem(TUT_KEY, JSON.stringify(t)); } catch (e) { /* not kept: it plays again next time */ }
  }
  function calm() {
    const f = FX();
    const reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
    return !!(reduce || (f && f.reduced && f.reduced()) || (f && f.opt && f.opt.shake === false) ||
      document.body.classList.contains('stStill'));
  }
  function esc(s) { return String(s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function bg(p) { return 'background-image:url(&quot;' + esc(AU(p)) + '&quot;)'; }

  let el = null, box = null, stage = null, text = null, dark = null, rain = null;
  let on = false, still = false, first = true, cur = -1, phase = '', shownAt = 0, lampOff = false, opts = {};
  let seq = [], raf = 0, drops = [], spin = null;

  function later(ms, fn) { seq.push(setTimeout(fn, ms)); }
  function clearSeq() { seq.forEach(clearTimeout); seq = []; }
  function build() {
    if (el) return;
    el = document.createElement('div');
    el.id = 'comic';
    el.hidden = true;
    el.tabIndex = -1;
    el.setAttribute('role', 'dialog');
    el.setAttribute('aria-label', C.label);
    el.innerHTML = '<div class="cmBox"><div class="cmStage"></div><canvas class="cmRain" width="1280" height="720" aria-hidden="true"></canvas>' +
      '<p class="cmText" aria-live="polite"></p><i class="cmDark" aria-hidden="true"></i>' +
      '<button type="button" class="cmSkip">' + esc(C.skip) + '</button></div>';
    document.body.appendChild(el);
    box = el.querySelector('.cmBox'); stage = el.querySelector('.cmStage'); text = el.querySelector('.cmText');
    dark = el.querySelector('.cmDark'); rain = el.querySelector('.cmRain');
    el.querySelector('.cmSkip').addEventListener('click', function (e) { e.stopPropagation(); skip(); });
    el.addEventListener('click', function () { next(); });
  }
  // the dark over the box: to opacity o over ms (0: at once)
  function darkTo(o, ms) {
    dark.style.transitionDuration = '0ms';
    void dark.offsetWidth;
    dark.style.transitionDuration = (ms || 0) + 'ms';
    dark.style.opacity = String(o);
  }
  function preload() {
    const P = [];
    C.panels.forEach(function (p) {
      ['pic', 'off', 'guest', 'rim'].forEach(function (k) { if (p[k]) P.push(p[k]); });
      if (p.room) ['bg', 'still', 'spokes', 'hub'].forEach(function (k) { if (p.room[k]) P.push(p.room[k]); });
    });
    return P.map(function (p) { const im = new Image(); im.decoding = 'async'; im.src = AU(p); return im; });
  }
  function glowHtml(g) {
    return '<i class="cmGlow" data-m="' + esc(g.m) + '" aria-hidden="true" style="left:' + (g.x - g.w / 2) + 'px;top:' + (g.y - g.h / 2) +
      'px;width:' + g.w + 'px;height:' + g.h + 'px;--c:' + esc(g.c) + '"></i>';
  }
  // panel i on the stage (the room for panel 4), its words in the strip (shown later)
  function put(i) {
    const p = C.panels[i];
    let h = '';
    if (p.room) {
      const R = p.room, N = p.neon;
      h = still ? '<i class="cmPic" style="' + bg(R.bg) + '"></i>'
        : '<i class="cmPic" style="' + bg(R.still) + '"></i><span class="cmSpokes" aria-hidden="true"><i style="' + bg(R.spokes) + '"></i></span>' +
          '<i class="cmHub" style="' + bg(R.hub) + '"></i>';
      h += '<i class="cmShade" aria-hidden="true"></i>' +
        (p.guest ? '<i class="cmGuest" style="' + bg(p.guest) + '"></i>' : '') +
        (p.rim ? '<i class="cmRim" style="' + bg(p.rim) + '"></i>' : '') +
        (N ? '<i class="cmWash" aria-hidden="true" style="left:' + (N.x - 330) + 'px;top:' + (N.y - 150) + 'px"></i>' +
          '<span class="cmNeon" style="left:' + (N.x - 400) + 'px;top:' + N.y + 'px;font-size:' + N.size + 'px">' + esc(N.text) + '</span>' : '');
      stage.className = 'cmStage cmRoom';
    } else {
      h = '<i class="cmPic" style="' + bg(p.pic) + '"></i>' + (p.off ? '<i class="cmOff" style="' + bg(p.off) + '"></i>' : '') +
        '<span class="cmLights">' + (p.glow || []).map(glowHtml).join('') + '</span>';
      stage.className = 'cmStage';
    }
    stage.innerHTML = h;
    stage.style.transition = 'none';
    stage.style.transform = 'none';
    text.classList.remove('on');
    text.textContent = p.text ? (p.quote ? '“' + p.text + '”' : p.text) : '';
    rainOn(!!p.rain && !still);
  }
  // panel i comes: from the dark (or at once), its push, its words, then the next by itself
  function show(i) {
    clearSeq();
    cur = i; phase = 'in'; lampOff = false;
    put(i);
    const p = C.panels[i], inMs = still ? 0 : first ? T.FIRST : T.IN;
    if (!first) sound('page');
    first = false;
    darkTo(0, inMs);
    if (!still && !p.room) {
      void stage.offsetWidth;
      stage.style.transition = 'transform ' + (inMs + T.TEXT + T.READ + T.OUT + (p.off ? T.LAMP : 0)) + 'ms linear';
      stage.style.transform = 'scale(1.04)';
    }
    later(inMs, function () { phase = 'show'; shownAt = Date.now(); });
    if (p.room) { room(inMs); return; }
    later(inMs + T.TEXT, function () { text.classList.add('on'); });
    if (!opts.hold) later(inMs + T.TEXT + T.READ, next);
  }
  // panel 4: the neon flickers on (and the music comes back up), the light comes down, the spokes turn, then the end
  function room(t0) {
    const neon = stage.querySelector('.cmNeon'), wash = stage.querySelector('.cmWash');
    const shade = stage.querySelector('.cmShade'), rim = stage.querySelector('.cmRim');
    if (still) {
      [neon, wash, rim].forEach(function (n) { if (n) n.classList.add('on'); });
      if (shade) shade.classList.add('gone', 'now');
      tell('clear', cur);
      if (!opts.hold) later(t0 + T.LIT + T.HOLD, finish);
      return;
    }
    // the flicker: on, off, on, off, on (ms from its start)
    [[0, 1], [80, 0], [200, 1], [260, 0], [480, 1]].forEach(function (s, k) {
      later(t0 + T.NEON + s[0], function () {
        if (neon) neon.classList.toggle('on', !!s[1]);
        if (wash) wash.classList.toggle('on', !!s[1]);
        if (k === 0) { sound('neon'); tell('clear', cur); }
      });
    });
    later(t0 + T.NEON + T.FLICK, function () {
      if (rim) rim.classList.add('on');
      if (shade) shade.classList.add('gone');
    });
    later(t0 + T.SPIN, function () { spinStart(); sound('ratchet'); });
    later(t0 + T.SPIN + 900, function () { sound('ratchet'); });
    if (!opts.hold) later(t0 + T.LIT + T.HOLD, finish);
  }
  // the spokes as the title turns them (a turn in 30 s), getting there over 1.5 s
  function spinStart() {
    const s = stage.querySelector('.cmSpokes > i');
    if (!s) return;
    spin = { el: s, a: 0, t0: performance.now(), last: performance.now() };
    loop();
  }
  function rainOn(yes) {
    drops = [];
    const ctx = rain.getContext('2d');
    ctx.clearRect(0, 0, 1280, 720);
    rain.classList.toggle('on', yes);
    if (!yes) return;
    for (let k = 0; k < 90; k++) drops.push(newDrop(true));
    loop();
  }
  // a short white streak of cartoon rain (comic-e.md 0-1: light, not a real downpour) falling down and to the left,
  // 25 degrees off the upright as the art draws it
  function newDrop(anyY) {
    const v = 1000 + Math.random() * 500;   // UI only
    return { x: Math.random() * 1500, y: anyY ? Math.random() * 720 : -40 - Math.random() * 200, v: v,
      l: 10 + Math.random() * 12, a: 0.18 + Math.random() * 0.27, w: Math.random() < 0.3 ? 2 : 1.4 };
  }
  const SIN = Math.sin(25 * Math.PI / 180), COS = Math.cos(25 * Math.PI / 180);
  let lastT = 0;
  function loop() {
    if (raf) return;
    lastT = performance.now();
    const step = function (now) {
      raf = 0;
      if (!on) return;
      const dt = Math.min(0.05, (now - lastT) / 1000);
      lastT = now;
      let more = false;
      if (drops.length) {
        more = true;
        const ctx = rain.getContext('2d');
        ctx.clearRect(0, 0, 1280, 720);
        ctx.lineCap = 'round';
        drops.forEach(function (d, k) {
          d.x -= SIN * d.v * dt; d.y += COS * d.v * dt;
          if (d.y > 760 || d.x < -60) { drops[k] = newDrop(false); return; }
          ctx.strokeStyle = 'rgba(240, 244, 255, ' + d.a + ')';
          ctx.lineWidth = d.w;
          ctx.beginPath(); ctx.moveTo(d.x, d.y); ctx.lineTo(d.x + SIN * d.l, d.y - COS * d.l); ctx.stroke();
        });
      }
      if (spin && spin.el.isConnected) {
        more = true;
        const k = Math.min(1, (now - spin.t0) / 1500);
        spin.a = (spin.a + 12 * k * k * dt) % 360;   // 12 degrees a second at full: the title's turn in 30 s
        spin.el.style.transform = 'scaleY(.5672) rotate(' + spin.a.toFixed(2) + 'deg)';
      } else spin = null;
      if (more) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
  }
  // the next panel (a click, a key, or by itself): panel 2 puts its lamp out first; after panel 4, the end
  function next() {
    if (!on || phase !== 'show') return;
    if (Date.now() - shownAt < T.CALM) return;   // a double click does not jump two panels
    const p = C.panels[cur];
    if (p.room) { finish(); return; }
    if (p.off && !lampOff) {
      lampOff = true;
      clearSeq();
      const off = stage.querySelector('.cmOff'), lights = stage.querySelector('.cmLights');
      if (off) off.classList.add('on');
      if (lights) lights.classList.add('off');
      sound('lamp');
      later(still ? T.LAMP / 2 : T.LAMP, out);
      return;
    }
    out();
  }
  function out() {
    clearSeq();
    phase = 'out';
    const i = cur + 1;
    if (!C.panels[i]) { finish(); return; }
    if (C.panels[i].room) { sound('stair'); rainSound(false); }
    if (still) { show(i); return; }
    darkTo(1, T.OUT);
    later(T.OUT, function () { show(i); });
  }
  // the end (seen through) or a skip: all dark, then the caller
  function finish() { close(still ? 0 : T.END); }
  function skip() { if (on && phase !== 'end') close(still ? 0 : T.SKIP); }
  function close(ms) {
    clearSeq();
    phase = 'end';
    text.classList.remove('on');
    darkTo(1, ms);
    later(ms, function () {
      const done = opts.onDone;
      tell('end', cur);
      if (done) { try { done(); } catch (e) { setTimeout(function () { throw e; }); } }
      requestAnimationFrame(function () { requestAnimationFrame(stop); });
    });
  }
  function stop() {
    if (!el) return;
    clearSeq();
    if (raf) cancelAnimationFrame(raf);
    raf = 0; drops = []; spin = null;
    on = false; phase = ''; cur = -1;
    el.hidden = true;
    stage.innerHTML = '';
    document.body.classList.remove('cmOn');
    window.removeEventListener('keydown', key, true);
    rainSound(false);
  }
  // keys while it plays: Enter, Space, -> the next panel, Esc skips; M (sound) goes on; nothing else reaches the page
  function key(e) {
    if (!on) return;
    if (e.ctrlKey || e.metaKey || e.altKey || e.code === 'KeyM' || /^F\d+$/.test(e.key)) return;
    e.stopImmediatePropagation();
    if (e.key === 'Tab') return;
    e.preventDefault();
    if (e.repeat) return;
    if (e.key === 'Escape') skip();
    else if (e.key === 'Enter' || e.key === ' ' || e.key === 'Spacebar' || e.key === 'ArrowRight') next();
  }
  function play(o) {
    if (!C || on) return false;
    build();
    opts = o || {};
    if (!opts.replay) markSeen();
    on = true; still = calm(); first = true;
    el.classList.toggle('cmStill', still);
    el.hidden = false;
    document.body.classList.add('cmOn');
    window.addEventListener('keydown', key, true);
    darkTo(1, 0);
    tell('start', 0);
    rainSound(true);
    const ims = preload(), im0 = ims[0];
    let go = false;
    const from = Math.max(0, Math.min(C.panels.length - 1, Math.floor(+opts.from || 0)));
    const begin = function () { if (go || !on) return; go = true; show(from); };
    if (im0 && im0.decode) im0.decode().then(begin, begin);
    else if (im0) im0.onload = begin;
    later(1200, begin);   // a slow picture does not hold the comic
    el.focus({ preventScroll: true });   // (keys stay here: the title's focused button does not take them)
    return true;
  }

  window.I3COMIC = { due: due, play: play, stop: stop, playing: function () { return on; }, dueOf: dueOf };
})();
