/* I-0003 game A presentation layer (v0.9): synthesized sounds, one full-screen canvas for sparks, rings,
   floating text, beams, coin/orb flights and win banners, and screen shake. It never reads or changes the
   game rules; ui.js decides what to show and when. Settings (sound, shake, rich) are kept in localStorage
   under 'i3a.fx' when the browser allows it. Exposes window.I3FX.
   v0.14: scale(k) grows every size given in px (sparks, rings, text, beams, coins, banners) with the board,
   and four new layers: flash (screen or spot light, or a coloured edge), rays (turning light behind a
   banner), confetti (cannons or rain) and pillar (a column of light over a square).
   v0.81.0 (style E batch 3, docs/art-e-handoff.md 6): two solid pictures thrown with physics, their light drawn here: leaf
   (art/e/fx/flip/leaf, a flake of gold leaf turning, 8 frames of 60 ms; a lens glint and a faint gold rim when it faces us)
   and shards (art/e/wheel/gem_stone cut into ten pieces, tumbling, a red glint when one faces us). None with reduced motion.
   v0.82.0 (T-1210-05, noir light: proto/d3/fx/flipbook/plan.md 1-3 and its preview's pieces) the win's light in code: glint (L1 a
   lens streak + L2 a thin ring on the wheel's tilt), sparks (L3 hairlines whose heads are hot and cool as they fly: steel, gold,
   red), motes (L5 gold dust that twinkles), slivers (L9 glass that glints only when it faces us), room (L4 the room dark round the
   wheel, the flat board's; the 3D table darkens press.js #prsRoom), spot (L4 a spotlight from the upper left), sweep (L7 a sheen
   across the wheel), rim (L6 light running round the rim), crackle (L8 fine red electricity) and cracks (L10 on the gem). No
   star-shaped sparks any more, the banner is gold letters on an ink edge lit by its glow (no rainbow, no wobble), a flying coin
   pulls a thin gold tail (L11). Reduced motion: no sparks, dust, slivers, sheen, rim light or electricity; the room, the spotlight
   and a still streak stay.
   v0.87.53 (T-1211-27, docs/sfx-plan.md 3-6) the sounds are code, not recordings: the draft tools/sfx-check.html moved in whole
   (ZzFX 1.3.0's sample builder, MIT, its presets and little sequences, the ball's roll, the rain and the neon) at the draft's
   levels; play(name, a, b) keeps the old names and adds the map's new ones (sfx-plan 1: A to G), loop('rain' | 'neon', on). */
(function () {
  'use strict';
  const KEY = 'i3a.fx';
  const TAU = Math.PI * 2;

  // ---------- settings
  let reduce = false;
  try { reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { /* old browser */ }
  const opt = { sound: true, volume: 1, shake: !reduce, rich: true };
  try {
    const o = JSON.parse(localStorage.getItem(KEY) || 'null');
    if (o) ['sound', 'shake', 'rich'].forEach(function (k) { if (typeof o[k] === 'boolean') opt[k] = o[k]; });
    if (o && Number.isFinite(o.volume)) opt.volume = Math.max(0, Math.min(1, o.volume));
  } catch (e) { /* storage blocked: defaults */ }

  // ---------- audio (made on the first key or pointer press: browsers keep sound off until then)
  // v0.87.53 (T-1211-27, docs/sfx-plan.md 3-0 · 3-6; admin 12-11 "잘 들리네, 이대로 적용하자"): the sounds are the code draft's
  // (tools/sfx-check.html): short ZzFX sounds (its sample builder below), the ball's roll, the rain and the neon in plain Web
  // Audio. The draft's levels: ZzFX volume .5 and a compressor at -10 dB / 4:1, so the effect slider at 100% is the draft's 100
  // (the old master 0.3 and the small per-sound volumes are gone: they sat 5 to 20 dB under the music). The synthesised melodies
  // (note, burst, stamp: a major scale against the songs) and the sounds nothing played (steal, catch, step, cutin, march, shut)
  // are gone. The old names stay and play the new sound of their most common moment; new names split the rest (3-6's table)
  let ac = null, master = null, amb = null, noiseB = null;
  const want = {};   // loops asked for (on) before the first press made the sound: they start then
  function unlock() {
    if (!ac) {
      const C = window.AudioContext || window.webkitAudioContext;
      if (!C) return;
      try {
        ac = new C();
        const comp = ac.createDynamicsCompressor();
        comp.threshold.value = -10; comp.ratio.value = 4; comp.attack.value = 0.003; comp.release.value = 0.15;
        master = ac.createGain();
        master.gain.value = opt.sound ? opt.volume : 0;
        master.connect(comp); comp.connect(ac.destination);
        amb = ac.createGain();   // the rain and the neon: halved while money is counted (3-4 one sound leads)
        amb.connect(master);
      } catch (e) { ac = null; return; }
    }
    if (ac.state === 'suspended' && ac.resume) { const p = ac.resume(); if (p && p.catch) p.catch(function () {}); }
    Object.keys(want).forEach(function (k) { if (want[k] && !loops[k]) ambient(k, true); });
  }
  window.addEventListener('pointerdown', unlock, true);
  window.addEventListener('keydown', unlock, true);

  // false when the same sound played less than ms ago (a flood of ticks or coins stays a rattle, not a roar)
  // v0.87.50 (T-1211-27) named gap: from v0.82.0 the light room(x, y, ...) below had the same name and won, so every sound
  // that asked room() first (tick, bounce, beam, note, coin, steal, fan) never played
  const lastAt = {};
  function gap(name, ms) {
    const t = performance.now();
    if (lastAt[name] !== undefined && t - lastAt[name] < ms) return false;
    lastAt[name] = t;
    return true;
  }

  // <sfx> test/sfx.test.js runs this part on its own (from here to </sfx>): nothing in it may touch the page when it is read
  /* ZzFX - Zuper Zmall Zound Zynth v1.3.0 by Frank Force, https://github.com/KilledByAPixel/ZzFX (copy: tools/zzfx/)
     Only its sample builder (buildSamples) is kept, its lines as they were; its own AudioContext and play() are not used.

     ZzFX MIT License

     Copyright (c) 2019 - Frank Force

     Permission is hereby granted, free of charge, to any person obtaining a copy
     of this software and associated documentation files (the "Software"), to deal
     in the Software without restriction, including without limitation the rights
     to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
     copies of the Software, and to permit persons to whom the Software is
     furnished to do so, subject to the following conditions:

     The above copyright notice and this permission notice shall be included in all
     copies or substantial portions of the Software.

     THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
     IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
     FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
     AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
     LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
     OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
     SOFTWARE. */
  const ZZ = { volume: 0.5, sampleRate: 44100 };   // the draft's ZZFX.volume (hits peak near -8 dBFS, small clicks near -16)
  function zzBuild(
    volume = 1, randomness = .05, frequency = 220, attack = 0, sustain = 0, release = .1, shape = 0, shapeCurve = 1,
    slide = 0, deltaSlide = 0, pitchJump = 0, pitchJumpTime = 0, repeatTime = 0, noise = 0, modulation = 0, bitCrush = 0,
    delay = 0, sustainVolume = 1, decay = 0, tremolo = 0, filter = 0
  ) {
    // init parameters
    let PI2 = Math.PI * 2, sign = v => v < 0 ? -1 : 1, sampleRate = ZZ.sampleRate,
      startSlide = slide *= 500 * PI2 / sampleRate / sampleRate,
      startFrequency = frequency *=
        (1 + randomness * 2 * Math.random() - randomness) * PI2 / sampleRate,
      b = [], t = 0, tm = 0, i = 0, j = 1, r = 0, c = 0, s = 0, f, length,

      // biquad LP/HP filter
      quality = 2, w = PI2 * Math.abs(filter) * 2 / sampleRate,
      cos = Math.cos(w), alpha = Math.sin(w) / 2 / quality,
      a0 = 1 + alpha, a1 = -2 * cos / a0, a2 = (1 - alpha) / a0,
      b0 = (1 + sign(filter) * cos) / 2 / a0,
      b1 = -(sign(filter) + cos) / a0, b2 = b0,
      x2 = 0, x1 = 0, y2 = 0, y1 = 0;

    // scale by sample rate
    attack = attack * sampleRate + 9; // minimum attack to prevent pop
    decay *= sampleRate;
    sustain *= sampleRate;
    release *= sampleRate;
    delay *= sampleRate;
    deltaSlide *= 500 * PI2 / sampleRate ** 3;
    modulation *= PI2 / sampleRate;
    pitchJump *= PI2 / sampleRate;
    pitchJumpTime *= sampleRate;
    repeatTime = repeatTime * sampleRate | 0;
    volume *= ZZ.volume;

    // generate waveform
    for (length = attack + decay + sustain + release + delay | 0;
      i < length; b[i++] = s * volume)               // sample
    {
      if (!(++c % (bitCrush * 100 | 0)))             // bit crush
      {
        s = shape ? shape > 1 ? shape > 2 ? shape > 3 ? // wave shape
          Math.sin(t * t) :                          // 4 noise
          Math.max(Math.min(Math.tan(t), 1), -1) :   // 3 tan
          1 - (2 * t / PI2 % 2 + 2) % 2 :            // 2 saw
          1 - 4 * Math.abs(Math.round(t / PI2) - t / PI2) : // 1 triangle
          Math.sin(t);                               // 0 sin

        s = (repeatTime ?
          1 - tremolo + tremolo * Math.sin(PI2 * i / repeatTime) // tremolo
          : 1) *
          sign(s) * (Math.abs(s) ** shapeCurve) *    // curve
          (i < attack ? i / attack :                 // attack
            i < attack + decay ?                     // decay
              1 - ((i - attack) / decay) * (1 - sustainVolume) : // decay falloff
              i < attack + decay + sustain ?         // sustain
                sustainVolume :                      // sustain volume
                i < length - delay ?                 // release
                  (length - i - delay) / release *   // release falloff
                  sustainVolume :                    // release volume
                  0);                                // post release

        s = delay ? s / 2 + (delay > i ? 0 :         // delay
          (i < length - delay ? 1 : (length - i) / delay) * // release delay
          b[i - delay | 0] / 2 / volume) : s;        // sample delay

        if (filter)                                  // apply filter
          s = y1 = b2 * x2 + b1 * (x2 = x1) + b0 * (x1 = s) - a2 * y2 - a1 * (y2 = y1);
      }

      f = (frequency += slide += deltaSlide) *       // frequency
        Math.cos(modulation * tm++);                 // modulation
      t += f + f * noise * Math.sin(i ** 5);         // noise

      if (j && ++j > pitchJumpTime)                  // pitch jump
      {
        frequency += pitchJump;                      // apply pitch jump
        startFrequency += pitchJump;                 // also apply to start
        j = 0;                                       // stop pitch jump time
      }

      if (repeatTime && !(++r % repeatTime))         // repeat
      {
        frequency = startFrequency;                  // reset frequency
        slide = startSlide;                          // reset slide
        j = j || 1;                                  // reset pitch jump time
      }
    }

    return b;
  }

  // the draft's presets (tools/sfx-check.html P, as the admin heard them): [volume, randomness, frequency, attack, sustain,
  // release, shape, shapeCurve, slide, deltaSlide, pitchJump, pitchJumpTime, repeatTime, noise, modulation, bitCrush, delay,
  // sustainVolume, decay, tremolo, filter]; shape 0 sin, 1 triangle, 2 saw, 3 tan, 4 noise; filter > 0 high-pass, < 0 low-pass.
  // The low ones sit at 70 Hz and up on triangles, so laptop speakers still give their overtones
  const P = {
    click:     [.5, .05, 1400,,, .025, 1,,,,,,, 4,,,,,,, 1200],     // a chip set on wood
    diceHit:   [.45, .15, 1000,,, .03, 1,,,,,,, 4,,,,,,, 500],      // a die on felt and wood
    chip:      [.4, .12, 3400,,, .035,,,,,,,, 2.5,,,,,,, 2000],     // clay chips touching
    chipLow:   [.35, .1, 1600,,, .03, 1,,,,,,, 3,,,,,,, 900],       // a chip pile set down
    tick:      [.3, .15, 3200,,, .008, 1,,,,,,, 3,,,,,,, 1500],     // the ball over a fret
    bounce:    [.5, .08, 1500,,, .05, 1,, -15,,,,, 3,,,,,,, 700],   // the ball hits a fret and jumps
    thock:     [.6, .05, 380,,, .07,,, -3,,,,, 1,,,,,,, -3000],     // low wood
    knock:     [.7, .05, 170,,, .11, 1,, -.9,,,,, 1.5,,,,,,, -1400], // a dull knock (miss)
    thud:      [.9, .02, 100,, .03, .28, 1,, -.2,,,,, .8,,,,,,, -900], // the table struck
    heart:     [.9, .02, 70, .005, .02, .12, 1,, -.25,,,,,,,,,,,, -500],
    stamp:     [.8, .05, 150,, .01, .09, 1,, -.8,,,,, 3,,,,,,, -1800],
    slap:      [.4, .2, 2200,,, .035, 4,,,,,,,,,,,,,, -4500],        // paper, a card laid down
    swoosh:    [.3, .1, 900, .03, .06, .12, 4,, 25,,,,,,,,, .7,,, -3000],
    swooshDn:  [.3, .1, 1600, .02, .05, .12, 4,, -25,,,,,,,,, .7,,, -2500],
    page:      [.3, .2, 1800, .01, .03, .12, 4,, -10,,,,,,,,,,,, -5000],
    latch:     [.5, .05, 1900,,, .015, 3,,,,,,, 5,,,,,,, 1500],
    switchBig: [.6, .05, 200,,, .06, 3,, -2,,,,, 4,,,,,,, -2500],
    bulb:      [.3, .1, 2400,,, .01, 1,,,,,,, 6,,,,,,, 1800],
    ting:      [.35,, 2900,, .01, .12],                                // glass, short
    bell:      [.35,, 220, .002, .05, .9, 1, 2,,,,,,,,,, .5, .15],    // one low bell
    crack:     [.6, .1, 3000,,, .02, 3,,,,,,, 9,, .15,,,,, 2500],
    shatter:   [.4, .3, 2500,, .05, .35, 4,,,,,,, 9,,,, .4, .05,, 3000],
    chalk:     [.3, .3, 3200, .01, .1, .05, 4,,,,,, .012, 9,,,,,, .6, 2500],
    step:      [.6, .15, 130,,, .09, 1,, -.67,,,,, 2,,,,,,, -900],
    metal:     [.35, .05, 4200,,, .06,,,,,,,, 1,,,,,,, 3000],
    rise:      [.3, .05, 200, .4,, .05, 4,, 8,,,,,,,,,,,, -3000],
    // speech: one sound from each head object, when the bubble opens
    ratchet:   [.4, .08, 2200,,, .012, 1,,,,,,, 5,,,,,,, 1500],
    ping:      [.45,, 2600,, .01, .22,,,,, 500, .04],                // the draft's coin (Lira's coin flicked)
    static:    [.25, .3, 3000,, .08, .06, 4,,,,,,, 9,, .08,,,,, 2500],
    squelch:   [.28, .1, 1400,, .07, .07, 4,,,,,,, 9,, .05,,,,, 1200],
    clock:     [.35, .05, 3600,,, .012, 1,,,,,,, 4,,,,,,, 2500],
    chime:     [.4,, 330, .002, .02, .5, 1,,,,,,,,,,, .6, .08],
    servo:     [.3, .02, 240, .03, .14, .06, 2,, 1.5,,,, .02,,,,,,, .4, -1800],
    catchHand: [.4, .1, 600,,, .03,,,,,,,, 3,,,,,,, -2500],
    neonOff:   [.35, .05, 110,, .25, .2, 2,, -.2,,,, .03,,, .2,,,, .7, -2500],
    neonOn:    [.3, .05, 110, .02, .35, .1, 2,,,,,, .025,,, .2,,,, .8, -2500],
    drop:      [.06, .3, 3600,,, .006, 1,,,,,,, 3,,,,,,, 2000]       // a raindrop (the draft: 2500 to 5000 Hz)
  };

  // each preset built at most four times (its own randomness makes them differ), then reused, never the same twice running
  const bank = {};
  function bufOf(name) {
    const v = bank[name] || (bank[name] = { list: [], last: -1 });
    let i;
    if (v.list.length < 4) {
      const s = zzBuild.apply(null, P[name]);
      if (!s.length) return null;
      const b = ac.createBuffer(1, s.length, ZZ.sampleRate);
      b.getChannelData(0).set(s);
      v.list.push(b);
      i = v.list.length - 1;
    } else {
      i = Math.floor(Math.random() * 3);
      if (i >= v.last) i++;
    }
    v.last = i;
    return v.list[i];
  }
  // one play() is one voice: its sounds share a gain, and past MAXV voices of one name the oldest fades (3-4); every voice
  // is a little faster or slower (±4%)
  const MAXV = { tick: 4, bounce: 3, coin: 3, note: 3, bulb: 3, chip: 2, talk: 1, burst: 1, crack: 1, goal: 1, over: 1, spin: 1, level: 1 };
  const voices = {};
  let cur = null;
  function voice(name, bus) {
    const now = ac.currentTime, list = voices[name] || (voices[name] = []);
    for (let i = list.length - 1; i >= 0; i--) if (list[i].end < now) { list[i].g.disconnect(); list.splice(i, 1); }
    while (list.length >= (MAXV[name] || 2)) {
      const o = list.shift();
      o.g.gain.setTargetAtTime(0, now, 0.015);
      setTimeout(function () { o.g.disconnect(); }, 200);
    }
    const g = ac.createGain();
    g.connect(bus || master);
    const v = { g: g, end: now + 0.05, rate: 1 + (Math.random() - 0.5) * 0.08 };
    list.push(v);
    return v;
  }
  // z(preset, at s, gain, rate): one ZzFX sound into the voice being made (the draft's z)
  function z(name, at, gain, rate) {
    const v = cur, b = v && bufOf(name);
    if (!b) return;
    const s = ac.createBufferSource(), g = ac.createGain(), r = (rate || 1) * v.rate, t = ac.currentTime + (at || 0);
    s.buffer = b; s.playbackRate.value = r;
    g.gain.value = gain === undefined ? 1 : gain;
    s.connect(g); g.connect(v.g);
    s.start(t);
    v.end = Math.max(v.end, t + b.duration / r);
  }
  // (rnd(a, b): the canvas part's, below)

  // ---------- the draft's little sequences
  function chips(n, at, gp, k) {   // chips set down one after another
    const g0 = gp ? gp[0] : 0.04, g1 = gp ? gp[1] : 0.08, gk = k === undefined ? 1 : k;
    let t = at || 0;
    for (let i = 0; i < n; i++) { z(Math.random() < 0.3 ? 'chipLow' : 'chip', t, gk * rnd(0.6, 1), rnd(0.9, 1.1)); t += rnd(g0, g1); }
    return t;
  }
  function cascade(n, at, dur, k) {   // a pile of chips poured out
    const gk = k === undefined ? 1 : k;
    for (let i = 0; i < n; i++) {
      const u = i / n;
      z(Math.random() < 0.4 ? 'chipLow' : 'chip', at + dur * u * u * rnd(0.8, 1.2), gk * rnd(0.4, 1), rnd(0.85, 1.15));
    }
    z('swooshDn', at, 0.5 * gk, 0.6);
  }
  function settle() {   // C5 the ball drops into its pocket and lies still
    z('bounce', 0, 0.9); z('bounce', 0.16, 0.6, 1.12); z('tick', 0.27, 0.8); z('bounce', 0.34, 0.35, 1.25);
    z('thock', 0.42, 0.55, 1.6);
  }
  function push() {   // C1 the dealer pushes the wheel: a low push, the ratchet ticks speeding up then fading
    z('thock', 0, 0.7, 0.8); z('swoosh', 0.05, 0.7, 0.5);
    let t = 0.1, g = 0.13;
    for (let i = 0; i < 12; i++) { z('ratchet', t, i < 8 ? 0.9 : 0.9 - (i - 7) * 0.15, rnd(0.95, 1.05)); t += g; g = Math.max(0.045, g * 0.84); }
  }
  function tier(k) {   // D6 the win's tier: 0 to 1 chips stacked, 2 a pile poured, 3 that and one low bell
    if (k <= 0) chips(3, 0);
    else if (k === 1) chips(6, 0, [0.035, 0.06]);
    else if (k === 2) cascade(18, 0, 0.6);
    else { cascade(28, 0, 0.8); z('bell', 0.05, 0.8); }
  }
  // speech (F1 to F6): one sound from the speaker's head when the bubble opens; k halves it while money is counted
  function talk(id, line, k) {
    if (id === 'npc' || id === 'dealer') { for (let i = 0; i < 3; i++) z('ratchet', i * 0.045, k * (1 - i * 0.2)); }   // Odel: the wheel's ratchet
    else if (id === 'wanderer') z('ping', 0, k);                                                    // Lira: a coin flicked
    else if (id === 'drill') { z('bulb', 0, 0.8 * k, 0.7); z('static', 0.02, k); }                 // Quinnie: a tube warming
    else if (id === 'rider') z('squelch', 0, k);                                                    // Ella: the radio
    else if (id === 'prelate') {                                                                    // the twins: Luce ticks, Notte a low bell
      if (/^\s*노테\s*:/.test(String(line || ''))) z('chime', 0, k);
      else { z('clock', 0, k); z('clock', 0.16, 0.8 * k, 0.8); }
    } else if (id === 'warden') z('servo', 0, k);                                                   // Roka: the camera's motor
  }

  // ---------- the sounds by name (docs/sfx-plan.md 1 map: A to G). play(name, a, b)
  const SND = {
    // A. the title, the pick, the comic
    click: function () { z('click'); },                                          // A1 a menu button
    slide: function () { z('swoosh', 0, 0.6, 1.6); z('slap', 0.07, 0.5); },      // A2 the next one in the pick
    open: function () { z('thock', 0, 0.6); z('slap', 0.02, 0.35); },            // A3 a window opens
    close: function () { z('slap', 0, 0.35); z('thock', 0.03, 0.5, 0.8); },      //    and shuts
    page: function () { z('page'); },                                            // A4 a comic panel turns
    lamp: function () { z('latch'); z('latch', 0.045, 0.6, 0.8); },              // A5 the desk lamp goes off
    stair: function () { for (let i = 0; i < 4; i++) { z('step', i * 0.45, rnd(0.7, 1)); z('slap', i * 0.45 + 0.02, 0.15, 0.5); } },   // A6
    neon: function () { z('bulb', 0, 0.6, 0.7); z('neonOn', 0.05); },            // the comic's sign hums on
    ratchet: function () { z('ratchet'); },                                      // one click of the wheel's ratchet
    // B. getting the round ready
    throw: function () { let t = 0; for (let i = 0; i < 6; i++) { z('diceHit', t, 1 - i * 0.13, rnd(0.9, 1.15)); t += rnd(0.06, 0.13); } },   // B1
    land: function () { z('diceHit', 0, 1, 0.8); z('diceHit', 0.06, 0.35, 0.9); },   // B2 a die settles in the tray
    place: function () { z('diceHit', 0, 1.1, 1.1); z('thock', 0, 0.4, 1.3); },     // B3 a die set on a cell
    unplace: function () { z('diceHit', 0, 0.5, 1.4); },                             // B4 picked up again
    flip: function () { z('diceHit'); z('diceHit', 0.07, 0.7); z('diceHit', 0.13, 0.4); },   // B5 turned to another face
    jack: function () { chips(3, 0, [0.02, 0.035]); z('chipLow', 0.1, 0.8, 0.8); },  // B6 the jackpot aimed at
    shop: function () { z('latch'); z('latch', 0.07, 0.8, 0.8); },                   // B7 the counter opens
    buy: function () { z('swooshDn', 0, 0.6, 0.5); chips(3, 0.1); },                // B8 chips pushed across
    coin: function () { chips(4); },                                                 // B9 chips come in
    level: function () { z('chip'); },                                              // G4 the effect slider, at its level
    // C. the wheel
    spin: function () { push(); rollStart(0.1); },                                   // C1, and C2 the roll begins
    tick: function () { z('tick'); },                                                // C3 over a fret
    bounce: function () { z('bounce'); },                                            // C4 off a fret
    drop: function () { rollStop(0.15); settle(); },                                 // C5 it lies still
    result: function () { rollStop(0.15); z('thock'); z('bulb', 0.02, 0.6); },       // C6 the cell lights
    clack: function (a) { if (a === 1) SND.flip(); else SND.result(); },             // (old name: the result; 1 the flip)
    heart: function () { z('heart'); z('heart', 0.18, 0.7); },                       // C7
    bulb: function (k) { z('bulb', 0, k > 0 ? k : 1, rnd(0.95, 1.05)); },            // C8 one bulb of the marquee (k: softer)
    switch: function () { z('switchBig'); },                                        //    the big switch
    fan: function () { z('swoosh'); z('slap', 0.13, 0.45, 0.7); },                  // C9 the fan opens
    fanBig: function () { z('swoosh'); z('slap', 0.13, 0.45, 0.7); },
    fold: function () { z('swooshDn'); z('slap', 0.1, 0.35, 0.6); },                //    and folds
    // D. the settlement
    beam: function () { z('ting'); },                                               // D1
    thud: function () { z('knock'); },                                              // D2 a miss
    note: function () { z('chip', 0, rnd(0.7, 1), rnd(0.95, 1.05)); },              // D3 one step of the count, one chip
    chip: function (i) { chips(4 + Math.min(3, i | 0), 0, [0.02, 0.04]); z('thock', 0.02, 0.4, 1.4); },   // D4 a multiplier
    rise: function () { z('rise'); },                                               // D5
    burst: function (k) { if (k >= 4) SND.shatter(); else tier(k | 0); },           // D6 (4: D7's break)
    crack: function () { z('crack'); z('crack', 0.35, 0.8, 0.9); },                 // D7 the gem cracks
    shatter: function () {                                                          //    and breaks, the chips pour out
      z('shatter'); for (let i = 0; i < 6; i++) z('ting', 0.02 + rnd(0, 0.4), rnd(0.3, 0.7), rnd(1.1, 2));
      cascade(36, 0.1, 1); z('bell', 0.15, 0.8);
    },
    stamp: function () { chips(5); z('bell', 0.05, 0.5, 1.5); },                    // D8 a small jackpot
    down: function () { z('swooshDn', 0, 0.7, 0.5); chips(3, 0.08); z('chalk', 0.5); },   // D9 the wish paid
    unpaid: function () { z('thud'); z('knock', 0.02, 0.6); },                      // D10 not paid
    pop: function () { z('chipLow', 0, 0.7); z('chip', 0.03, 0.5); },              // the money pops out of its band
    // E. the round's end
    clear: function () { z('stamp'); z('slap', 0.01, 0.5, 0.6); },                  // E1 the contract stamped
    card: function () { z('swoosh', 0, 0.3, 1.8); z('slap', 0.06, 0.8); },           // E2 one reward card laid down
    swoosh: function () { z('swoosh', 0, 0.6, 1.6); },                               //    the picked card flies off (A2's)
    over: function () { z('switchBig'); z('neonOff', 0.05); z('thud', 0.4, 0.8); },  // E3 the lights go out
    goal: function () {                                                              // E4 the goal reached
      cascade(44, 0, 1.2); z('bell', 0.1);
      for (let i = 0; i < 5; i++) z('ting', 0.2 + i * 0.18, 0.4, rnd(1, 1.6));
    },
    hook: function () { z('metal'); z('slap', 0.03, 0.4, 0.9); },                   // E5 the voucher hung on the board
    lights: function () { z('switchBig'); z('neonOn', 0.12); },                     // E6 the tutorial's lights come on
    // E7 ~ E10 (T-1216-02, tutorial-plan 11-1) the guest's head is swapped in the dark, sounds only, in this order over about
    // 2 s: the hat on the table, Odel's shoes going away to the storeroom and coming back (0.7 s), a fit, a bulb warming up (names and times are dev 1's: tbHat 0.2 · tbSteps 0.7 · tbClick 1.4 · tbHum 1.8 s)
    tbHat: function () { z('slap', 0, 0.8, 0.5); z('thud', 0.02, 0.7, 1.5); z('thock', 0.13, 0.4, 1.7); z('slap', 0.19, 0.2, 0.6); },
    tbSteps: function () {
      [0, 0.1, 0.2, 0.36, 0.47, 0.58].forEach(function (t, i) {   // three away, the turn at the shelf, three back
        const v = [0.9, 0.6, 0.3, 0.3, 0.6, 0.9][i];
        z('step', t + rnd(-0.01, 0.01), v, rnd(0.9, 1.1)); z('slap', t + 0.02, v * 0.15, 0.5);
      });
    },
    tbClick: function () { z('latch', 0, 1, 0.8); z('metal', 0.02, 0.3, 1.2); z('thock', 0.04, 0.5, 1.8); },
    tbHum: function () { z('bulb', 0, 0.8, 0.4); z('neonOn', 0.04, 0.8, 1.4); },
    // F. the characters
    talk: function (id, line) { talk(id, line, ac.currentTime - setAt < 1.5 ? 0.5 : 1); },   // F1 to F6
    toss: function () { z('ping', 0, 0.9); z('catchHand', 0.55); },                // F7 Lira flicks her coin and catches it
    // G.
    chalk: function () { z('chalk'); }                                              // G3 a figure on the slate
  };
  // </sfx>

  // the settlement leads (3-4): while money is counted the rain, the neon and the speech are halved
  const SETTLE = { beam: 1, thud: 1, note: 1, chip: 1, rise: 1, burst: 1, crack: 1, shatter: 1, stamp: 1, down: 1, unpaid: 1, pop: 1 };
  let setAt = -9;
  function settling() {
    const t = ac.currentTime;
    setAt = t;
    amb.gain.cancelScheduledValues(t);
    amb.gain.setTargetAtTime(0.5, t, 0.05);
    amb.gain.setTargetAtTime(1, t + 1.5, 0.3);
  }
  // the least time between two of a name (ms); speech: 0.6 s per speaker (3-4)
  const GAP = { tick: 28, bounce: 70, coin: 30, beam: 45, note: 30, fan: 90, fanBig: 90, bulb: 25, click: 40, land: 40, place: 40, unplace: 40, level: 90 };
  function play(name, a, b) {
    if (!ac || !opt.sound || ac.state !== 'running' || !SND[name]) return;
    if (GAP[name] && !gap(name, GAP[name])) return;
    if (name === 'talk' && !gap('talk:' + a, 600)) return;
    try {
      if (SETTLE[name]) settling();
      cur = voice(name);
      SND[name](a, b);
    } catch (e) { /* sound is optional */ }
    cur = null;
  }

  // C2 the ball rolling round the track, from the push till it lies still (drop or result end it in .15 s): band-passed
  // noise, a grain that slows down, the pitch falls (the draft's roll; its frets are the ball's own ticks). One at a time
  function noise() {
    if (!noiseB) {
      noiseB = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
      const d = noiseB.getChannelData(0);
      for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    return noiseB;
  }
  let rollOn = null;
  function rollStart(at) {
    rollStop(0.05);
    const t0 = ac.currentTime + (at || 0), end = t0 + 15;   // never longer than a spin
    const src = ac.createBufferSource(); src.buffer = noise(); src.loop = true;
    const bp = ac.createBiquadFilter(); bp.type = 'bandpass'; bp.Q.value = 1.1;
    bp.frequency.setValueAtTime(1300, t0); bp.frequency.setTargetAtTime(420, t0, 1.6);
    const am = ac.createGain(); am.gain.value = 0.55;
    const lfo = ac.createOscillator(), lg = ac.createGain();
    lfo.frequency.setValueAtTime(26, t0); lfo.frequency.setTargetAtTime(7, t0, 1.6); lg.gain.value = 0.45;
    lfo.connect(lg); lg.connect(am.gain);
    const g = ac.createGain();
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(0.55, t0 + 0.1);
    g.gain.setTargetAtTime(0.3, t0 + 2.5, 2);   // quieter as it slows
    src.connect(bp); bp.connect(am); am.connect(g); g.connect(master);
    src.start(t0); lfo.start(t0); src.stop(end); lfo.stop(end);
    rollOn = { g: g, src: src, lfo: lfo, end: end };
  }
  function rollStop(sec) {
    const r = rollOn;
    if (!r) return;
    rollOn = null;
    const t = ac.currentTime;
    if (t >= r.end) return;
    r.g.gain.cancelScheduledValues(t);
    r.g.gain.setTargetAtTime(0, t, sec / 3);
    try { r.src.stop(t + sec + 0.1); r.lfo.stop(t + sec + 0.1); } catch (e) { /* already stopped */ }
  }

  // ---------- loops: G1 the rain (the title, the comic, the pick), G2 the neon hum (the round, very low). loop(name, on);
  // asked before the first press, they start with it. On the ambient bus, under the effect slider
  const loops = {};
  const LOOP = {
    rain: function () {
      const src = ac.createBufferSource(); src.buffer = noise(); src.loop = true;
      const lp = ac.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 3200;
      const hp = ac.createBiquadFilter(); hp.type = 'highpass'; hp.frequency.value = 500;
      const g = ac.createGain(); g.gain.value = 0.07;
      src.connect(lp); lp.connect(hp); hp.connect(g); g.connect(amb); src.start();
      const dv = { g: ac.createGain(), end: 0, rate: 1 };   // the drops' own voice
      dv.g.connect(amb);
      const iv = setInterval(function () {
        if (ac.state !== 'running') return;
        cur = dv; z('drop', 0, rnd(0.3, 1), rnd(0.75, 1.3)); cur = null;
      }, 70);
      return { stop: function () {
        const t = ac.currentTime;
        clearInterval(iv);
        g.gain.setTargetAtTime(0, t, 0.2); dv.g.gain.setTargetAtTime(0, t, 0.2);
        src.stop(t + 1);
        setTimeout(function () { dv.g.disconnect(); }, 1200);
      } };
    },
    neon: function () {
      const o1 = ac.createOscillator(), o2 = ac.createOscillator(), lp = ac.createBiquadFilter(), g = ac.createGain();
      o1.type = 'sawtooth'; o1.frequency.value = 100; o2.type = 'square'; o2.frequency.value = 200.6;
      // the draft's .035 measured -28 dB RMS in the game, as loud as the music's own -27 for the whole round: .011 (-10 dB)
      // puts it with the rain near -38, "아주 작게" (sfx-plan 3-3: the ambience about a quarter of the effects)
      lp.type = 'lowpass'; lp.frequency.value = 1100; g.gain.value = 0.011;
      o1.connect(lp); o2.connect(lp); lp.connect(g); g.connect(amb); o1.start(); o2.start();
      return { stop: function () {
        const t = ac.currentTime;
        g.gain.setTargetAtTime(0, t, 0.1); o1.stop(t + 0.6); o2.stop(t + 0.6);
      } };
    }
  };
  // (not named loop: the canvas's frame loop below has that name, and the later of two same-named functions wins)
  function ambient(name, on) {
    if (!LOOP[name]) return false;
    want[name] = !!on;
    if (!ac || ac.state === 'closed') return false;
    if (!on) { if (loops[name]) { try { loops[name].stop(); } catch (e) { /* gone */ } delete loops[name]; } return false; }
    if (!loops[name]) { try { loops[name] = LOOP[name](); } catch (e) { return false; } }
    return true;
  }

  // ---------- canvas
  // v0.84.0 the one game font (style.css @font-face "I3 Signboard"); ask for it now so the first show does not draw
  // in the fallback (a canvas does not wait for a web font)
  const FONT = '"I3 Signboard", "Malgun Gothic", "Apple SD Gothic Neo", system-ui, sans-serif';
  if (document.fonts && document.fonts.load) document.fonts.load('40px "I3 Signboard"', '잭팟').catch(function () {});
  const MAX = 1600;
  let cv = null, cx = null, W = 0, H = 0, raf = 0, lastT = 0, inLoop = false, gen = 0;
  let K = 1;   // v0.14 size scale (1 on a phone or a small board, up to 2.2 on a big screen); set by ui.js
  // the same colour with alpha 0 (a gradient fading to plain transparent black would darken on the way)
  function fade(c) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c || '');
    return m ? 'rgba(' + parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) + ',0)' : 'rgba(255,255,255,0)';
  }
  const items = [], pend = [];
  function fit() {
    if (!cv) return;
    const d = Math.min(2, window.devicePixelRatio || 1);
    W = window.innerWidth; H = window.innerHeight;
    cv.width = Math.round(W * d); cv.height = Math.round(H * d);
    cx.setTransform(d, 0, 0, d, 0, 0);
  }
  function ensure() {
    if (cv) return true;
    const c = document.createElement('canvas');
    const g = c.getContext && c.getContext('2d');
    if (!g) return false;
    cv = c; cx = g;
    cv.id = 'fxLayer';
    cv.setAttribute('aria-hidden', 'true');
    document.body.appendChild(cv);
    fit();
    window.addEventListener('resize', fit);
    return true;
  }
  function add(it) {
    if (!ensure()) return it;
    it.t = 0;
    if (inLoop) pend.push(it);
    else {
      if (items.length >= MAX) {   // drop the oldest spark, never a flight (its arrival may carry money)
        for (let i = 0; i < items.length; i++) if (items[i].k === 'spark') { items.splice(i, 1); break; }
      }
      items.push(it);
    }
    kick();
    return it;
  }
  function kick() {
    if (!ensure() || raf) return;
    lastT = performance.now();
    raf = requestAnimationFrame(loop);
  }

  // ---------- shake: #main and #top move together; jitter() is a shake that grows (a wind-up)
  // v0.21.2 while ui.js lifts the wheel to the middle (#wheelWrap.wfLift, position fixed but still inside #main) a transform on
  // #main makes #main the wheel's containing block: on every shaking frame the wheel jumped by #main's offset and sank under the
  // dim, so it looked as if it grew and shrank. Then #main stays still and the lifted wheel shakes itself, with its own translate
  // (the transform ui.js moves it with is left alone).
  let shk = 0, jit = null, shaking = false;
  function applyShake(x, y) {
    const on = !!(x || y), tr = on ? 'translate(' + x.toFixed(1) + 'px,' + y.toFixed(1) + 'px)' : '';
    const w = document.getElementById('wheelWrap'), lift = !!(w && w.classList.contains('wfLift'));
    // v0.34 the same for ui.js's close-up (#boardWrap.cam rises over the stage's fans and blackout): a transform on #main
    // would shut it inside #main's layer and the fans would flash over it, so the close-up shakes itself instead
    const bw = document.getElementById('boardWrap'), cam = !!(bw && bw.classList.contains('cam'));
    const m = document.getElementById('main'), t = document.getElementById('top');
    if (t) t.style.transform = tr;
    if (m) m.style.transform = lift || cam ? '' : tr;
    if (w) w.style.translate = lift && on ? x.toFixed(1) + 'px ' + y.toFixed(1) + 'px' : '';
    if (bw) bw.style.translate = cam && on ? x.toFixed(1) + 'px ' + y.toFixed(1) + 'px' : '';
  }
  function shk1() { return Math.min(1.4, K); }   // a shake grows a little with the screen, never past 1.4 times
  function shake(a) { if (!opt.shake) return; shk = Math.min(20, Math.max(shk, a * shk1())); kick(); }
  function jitter(dur, a0, a1) { if (!opt.shake) return; jit = { t: 0, dur: dur, a0: a0 * shk1(), a1: a1 * shk1() }; kick(); }
  function stopShake() { shk = 0; jit = null; shaking = false; applyShake(0, 0); }

  const ease = {
    outCubic: function (u) { return 1 - Math.pow(1 - u, 3); },
    inOutCubic: function (u) { return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; },
    outBack: function (u) { const c = 1.70158; return 1 + (c + 1) * Math.pow(u - 1, 3) + c * Math.pow(u - 1, 2); },
    outElastic: function (u) { return u <= 0 ? 0 : u >= 1 ? 1 : Math.pow(2, -10 * u) * Math.sin((u * 10 - 0.75) * (TAU / 3)) + 1; }
  };

  function loop(now) {
    raf = 0;
    const dt = Math.min(0.05, Math.max(0, (now - lastT) / 1000));
    lastT = now;
    cx.clearRect(0, 0, W, H);
    inLoop = true;
    const g0 = gen;
    let keep = 0;
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      it.t += dt;
      let alive = false;
      try { alive = step(it, dt) !== false; } catch (e) { alive = false; }
      cx.globalAlpha = 1;
      cx.globalCompositeOperation = 'source-over';
      cx.shadowBlur = 0;
      if (gen !== g0) break;   // clear() ran inside a callback
      if (alive) items[keep++] = it;
    }
    if (gen === g0) items.length = keep;
    inLoop = false;
    while (pend.length) items.push(pend.shift());
    // shake
    let a = shk;
    if (jit) {
      jit.t += dt;
      a = Math.max(a, jit.a0 + (jit.a1 - jit.a0) * Math.min(1, jit.t / jit.dur));
      if (jit.t >= jit.dur) jit = null;
    }
    if (a > 0.3) { applyShake((Math.random() * 2 - 1) * a, (Math.random() * 2 - 1) * a); shaking = true; }
    else if (shaking) { applyShake(0, 0); shaking = false; }
    shk *= Math.pow(0.0009, dt);   // about a tenth left after a third of a second
    if (shk < 0.3) shk = 0;
    if (items.length || shk || jit || shaking) raf = requestAnimationFrame(loop);
  }

  // ---------- drawing (v0.82.0 the four-pointed star sparks are gone: flipbook plan 0, no stars)
  function dot(x, y, r) { cx.beginPath(); cx.arc(x, y, r, 0, TAU); cx.fill(); }
  function orb(x, y, r, c) {
    const g = cx.createRadialGradient(x, y, 0, x, y, r * 2.6);
    g.addColorStop(0, '#ffffff'); g.addColorStop(0.28, c); g.addColorStop(1, 'rgba(0,0,0,0)');
    cx.fillStyle = g;
    dot(x, y, r * 2.6);
  }
  function coin(x, y, r, spin, face, rim) {
    const w = Math.max(0.18, Math.abs(Math.cos(spin)));
    cx.save();
    cx.translate(x, y); cx.scale(w, 1);
    cx.fillStyle = rim; dot(0, 0, r);
    cx.fillStyle = face; dot(0, 0, r * 0.76);
    cx.fillStyle = 'rgba(255,244,214,.8)'; dot(-r * 0.25, -r * 0.3, r * 0.26);
    cx.restore();
  }
  function outlined(txt, x, y, size, fill, weight, glow) {
    cx.font = size + 'px ' + FONT;   // v0.84.0 no weight: the game font has one (weight stays in the call for old callers)
    cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
    cx.lineWidth = Math.max(3, size / 5); cx.strokeStyle = 'rgba(0,0,0,.85)';
    cx.strokeText(txt, x, y);
    if (glow) { cx.shadowColor = glow; cx.shadowBlur = size * 0.6; }
    cx.fillStyle = fill;
    cx.fillText(txt, x, y);
    cx.shadowBlur = 0;
  }
  function step(it, dt) {
    switch (it.k) {
      case 'spark': {
        if (it.t >= it.life) return false;
        const d = Math.pow(it.drag, dt * 60);
        it.vx *= d; it.vy = it.vy * d + it.g * dt;
        it.x += it.vx * dt; it.y += it.vy * dt; it.rot += it.vr * dt;
        const u = it.t / it.life;
        cx.globalCompositeOperation = 'lighter';
        cx.globalAlpha = 1 - u * u;
        cx.fillStyle = it.c;
        dot(it.x, it.y, it.size * (1 - 0.5 * u));
        return true;
      }
      case 'ring': {
        const u = it.t / it.life;
        if (u >= 1) return false;
        cx.globalCompositeOperation = 'lighter';
        cx.globalAlpha = (1 - u) * 0.9;
        cx.strokeStyle = it.c;
        cx.lineWidth = it.w * (1 - u * 0.6);
        cx.beginPath(); cx.arc(it.x, it.y, it.r0 + (it.r1 - it.r0) * ease.outCubic(u), 0, TAU); cx.stroke();
        return true;
      }
      case 'text': {
        const u = it.t / it.life;
        if (u >= 1) return false;
        const pop = it.t < 0.25 ? Math.max(0.01, ease.outBack(it.t / 0.25)) : 1;
        cx.globalAlpha = u < 0.7 ? 1 : 1 - (u - 0.7) / 0.3;
        cx.save();
        cx.translate(it.x, it.y - it.rise * ease.outCubic(u));
        cx.scale(pop, pop);
        outlined(it.txt, 0, 0, it.size, it.c, it.weight, it.glow);
        cx.restore();
        return true;
      }
      case 'beam': {
        const u = it.t / it.life;
        if (u >= 1) return false;
        const h = ease.outCubic(Math.min(1, u / 0.4)), tl = ease.outCubic(Math.max(0, (u - 0.3) / 0.7));
        const hx = it.x0 + (it.x1 - it.x0) * h, hy = it.y0 + (it.y1 - it.y0) * h;
        const tx = it.x0 + (it.x1 - it.x0) * tl, ty = it.y0 + (it.y1 - it.y0) * tl;
        cx.globalCompositeOperation = 'lighter';
        cx.lineCap = 'round';
        cx.strokeStyle = it.c;
        cx.globalAlpha = 0.35 * (1 - u);
        cx.lineWidth = it.w * 3;
        cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(hx, hy); cx.stroke();
        cx.globalAlpha = 1 - u * u;
        cx.lineWidth = it.w;
        cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(hx, hy); cx.stroke();
        orb(hx, hy, it.w * 1.2, it.c);
        return true;
      }
      case 'fly': {
        if (it.to) { const p = it.to(); if (p) { it.x1 = p.x; it.y1 = p.y; } }
        const u = Math.min(1, it.t / it.dur), e = ease.inOutCubic(u);
        const mx = (it.x0 + it.x1) / 2 + it.side, my = Math.min(it.y0, it.y1) - it.arc;
        const a = 1 - e;
        const x = a * a * it.x0 + 2 * a * e * mx + e * e * it.x1;
        const y = a * a * it.y0 + 2 * a * e * my + e * e * it.y1;
        it.tr.push(x, y);
        if (it.tr.length > 12) it.tr.splice(0, 2);
        if (it.kind === 'orb') {
          cx.globalCompositeOperation = 'lighter';
          for (let i = 0; i < it.tr.length - 2; i += 2) {
            cx.globalAlpha = 0.15 + 0.6 * i / it.tr.length;
            orb(it.tr[i], it.tr[i + 1], it.size * (0.4 + 0.6 * i / it.tr.length), it.c);
          }
          cx.globalAlpha = 1;
          orb(x, y, it.size, it.c);
        } else {
          if (it.tail) {   // v0.82.0 L11 a thin gold tail behind the coin, thinning back (none with 화려한 당첨 연출 off)
            cx.globalCompositeOperation = 'lighter';
            cx.lineCap = 'round';
            for (let i = 2; i < it.tr.length; i += 2) {
              const f = i / it.tr.length;
              cx.beginPath(); cx.moveTo(it.tr[i - 2], it.tr[i - 1]); cx.lineTo(it.tr[i], it.tr[i + 1]);
              cx.lineWidth = (1 + f * 2.6) * Math.min(1.5, K); cx.strokeStyle = 'rgba(242,190,100,' + (f * 0.5) + ')'; cx.stroke();
            }
            cx.globalCompositeOperation = 'source-over';
          }
          cx.globalAlpha = 1;
          coin(x, y, it.size, it.t * it.spin, it.face, it.rim);
        }
        if (u >= 1) {
          if (it.done) { const f = it.done; it.done = null; f(x, y); }
          return false;
        }
        return true;
      }
      case 'banner': {
        if (it.t >= it.life) return false;
        const out = it.t > it.life - 0.35 ? (it.t - (it.life - 0.35)) / 0.35 : 0;
        // v0.14 slam: drops in and settles with a small bounce (else the old elastic pop). v0.82.0 style E: from 1.6 times its size
        // (was 2.6), no wobble, no rainbow and no white edge: gold letters (cream for a small one) on a thick ink edge, lit by the
        // glow colour (gold; the red neon of tier 4 and the jackpot), a lens streak through it as it lands
        const sc = (it.slam
          ? it.t < 0.16 ? 1.6 - 0.7 * ease.outCubic(it.t / 0.16) : 0.9 + 0.1 * ease.outBack(Math.min(1, (it.t - 0.16) / 0.22))
          : Math.max(0.01, ease.outElastic(Math.min(1, it.t / 0.6)))) * (1 + out * 0.15);
        cx.globalAlpha = (it.slam ? Math.min(1, it.t / 0.08) : 1) * (1 - out);
        cx.save();
        cx.translate(it.x, it.y);
        cx.scale(sc, sc);
        cx.font = it.size + 'px ' + FONT;
        if (it.fit === undefined) it.fit = Math.min(1, W * 0.92 / (cx.measureText(it.txt).width + it.size * 0.34));   // v0.14 never wider than the screen
        if (it.fit < 1) cx.scale(it.fit, it.fit);
        cx.textAlign = 'center'; cx.textBaseline = 'middle'; cx.lineJoin = 'round';
        cx.lineWidth = it.size * 0.26; cx.strokeStyle = '#140a0e';
        cx.strokeText(it.txt, 0, 0);
        const g = cx.createLinearGradient(0, -it.size * 0.5, 0, it.size * 0.5);
        if (it.cream) { g.addColorStop(0, '#fffaf0'); g.addColorStop(1, '#f2d79a'); }
        else { g.addColorStop(0, '#fff4d6'); g.addColorStop(0.5, '#f2d79a'); g.addColorStop(1, '#c08a36'); }
        cx.fillStyle = g;
        cx.shadowColor = it.c; cx.shadowBlur = it.size * 0.45;
        cx.fillText(it.txt, 0, 0);
        cx.shadowBlur = 0;
        if (it.sub) outlined(it.sub, 0, it.size * 0.82, Math.round(it.size * 0.52), '#f6e8c4', '900', it.c);
        cx.restore();
        if (it.t < 0.6 && !reduce) {
          cx.globalAlpha = 1; cx.globalCompositeOperation = 'lighter';
          streak(it.x, it.y + it.size * 0.05, it.size * 3.2 * (0.7 + it.t), (1 - it.t / 0.6) * 0.75, rgbOf(it.c), true);
        }
        return true;
      }
      case 'emit': {
        if (it.t >= it.life) return false;
        it.fn(dt, it.t);
        return true;
      }
      case 'flash': {
        const u = it.t / it.life;
        if (u >= 1) return false;
        cx.globalAlpha = it.a * (u < 0.08 ? u / 0.08 : Math.pow(1 - (u - 0.08) / 0.92, 1.6));
        if (it.edge) {   // a coloured frame round the screen, clear in the middle
          const r = Math.hypot(W, H) / 2, g = cx.createRadialGradient(W / 2, H / 2, r * 0.42, W / 2, H / 2, r);
          g.addColorStop(0, fade(it.c)); g.addColorStop(1, it.c);
          cx.fillStyle = g;
        } else if (it.x !== undefined) {   // a spot of light round a point
          const r = Math.max(W, H) * it.r, g = cx.createRadialGradient(it.x, it.y, 0, it.x, it.y, r);
          g.addColorStop(0, it.c); g.addColorStop(0.35, it.c); g.addColorStop(1, fade(it.c));
          cx.fillStyle = g;
        } else cx.fillStyle = it.c;
        cx.fillRect(0, 0, W, H);
        return true;
      }
      case 'rays': {
        const u = it.t / it.life;
        if (u >= 1) return false;
        const a = u < 0.15 ? u / 0.15 : u > 0.6 ? 1 - (u - 0.6) / 0.4 : 1;
        const r = it.r * (0.55 + 0.45 * ease.outCubic(Math.min(1, u / 0.3)));
        const g = cx.createRadialGradient(it.x, it.y, 0, it.x, it.y, r);
        g.addColorStop(0, it.c); g.addColorStop(0.3, it.c); g.addColorStop(1, fade(it.c));
        cx.globalCompositeOperation = 'lighter';
        cx.globalAlpha = a * it.a;
        cx.fillStyle = g;
        const rot = it.rot + it.t * it.spin, half = Math.PI / it.n * it.w;
        cx.beginPath();
        for (let i = 0; i < it.n; i++) {
          const c = rot + i * TAU / it.n;
          cx.moveTo(it.x, it.y);
          cx.arc(it.x, it.y, r, c - half, c + half);
          cx.closePath();
        }
        cx.fill();
        return true;
      }
      case 'conf': {
        if (it.t >= it.life || it.y > H + 40) return false;
        const d = Math.pow(it.drag, dt * 60);
        it.vx *= d; it.vy = it.vy * d + it.g * dt;
        if (it.vy > it.vmax) it.vy = it.vmax;
        it.x += (it.vx + Math.sin(it.t * it.fs + it.ph) * it.sway) * dt;
        it.y += it.vy * dt;
        it.rot += it.vr * dt;
        const u = it.t / it.life;
        cx.globalAlpha = u > 0.8 ? (1 - u) / 0.2 : 1;
        cx.save();
        cx.translate(it.x, it.y); cx.rotate(it.rot); cx.scale(1, Math.cos(it.t * it.flip + it.ph));
        cx.fillStyle = it.c;
        cx.fillRect(-it.w / 2, -it.h / 2, it.w, it.h);
        cx.restore();
        return true;
      }
      case 'leaf':
      case 'shard': {
        const tt = it.t - it.d;
        if (tt < 0) return true;   // still waiting (stagger)
        if (tt >= it.life || it.y > H + 60) return false;
        const dr = Math.pow(it.drag, dt);   // what is left of the speed after a second
        it.vx *= dr; it.vy = it.vy * dr + it.g * dt;
        it.x += (it.vx + (it.sway ? Math.sin(tt * 2.2 + it.ph) * it.sway : 0)) * dt;
        it.y += it.vy * dt;
        it.rot += it.vr * dt;
        const q = tt / it.life, a = q > 0.8 ? Math.ceil((1 - q) / 0.2 * 3) / 3 : 1;   // it goes in three steps at the end
        if (it.k === 'leaf') {
          const P = PIC.leaf;
          if (!P.ok) return true;
          const f = Math.floor(tt * 1000 / LEAF_MS * it.sp + it.f0) % LEAF_N;
          // the gold rim: light round the flake, strong when it faces us (frame 0)
          cx.globalCompositeOperation = 'lighter';
          const face = f === 0 ? 1 : f === 1 || f === LEAF_N - 1 ? 0.35 : 0.12;
          const gr = cx.createRadialGradient(it.x, it.y, 0, it.x, it.y, it.sz * 0.85);
          gr.addColorStop(0, 'rgba(255,214,140,' + (0.32 * face * a) + ')'); gr.addColorStop(1, 'rgba(255,190,90,0)');
          cx.fillStyle = gr; cx.beginPath(); cx.arc(it.x, it.y, it.sz * 0.85, 0, TAU); cx.fill();
          cx.globalCompositeOperation = 'source-over';
          cx.globalAlpha = a;
          cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot);
          cx.drawImage(P.img, f * 64, 0, 64, 64, -it.sz / 2, -it.sz / 2, it.sz, it.sz);
          cx.restore();
          if (f === 0 && !reduce) { cx.globalCompositeOperation = 'lighter'; streak(it.x, it.y, 12 + it.sz * 0.9, 0.8 * a, '255,232,170'); }
        } else {
          const pc = GEM.pieces[it.i % GEM.pieces.length];
          if (!pc) return true;
          const turn = Math.abs(Math.cos(it.rot * 1.3 + it.ph));
          cx.globalAlpha = a;
          cx.save(); cx.translate(it.x, it.y); cx.rotate(it.rot); cx.scale(Math.max(0.25, turn), 1);
          cx.drawImage(pc, -it.sz / 2, -it.sz / 2, it.sz, it.sz);
          cx.restore();
          if (turn > 0.97) { cx.globalCompositeOperation = 'lighter'; streak(it.x, it.y, 10 + it.sz * 0.7, 0.7 * a, '255,150,160'); }
        }
        return true;
      }
      // ---------- v0.82.0 noir light (flipbook plan 1: L1 .. L10), all added ('lighter') but the room, which darkens
      case 'glint': {   // L1 + L2: a lens streak (still with reduced motion) and a thin ring opening on the wheel's tilt
        const u = it.t / it.life;
        if (u >= 1) return false;
        cx.globalCompositeOperation = 'lighter';
        streak(it.x, it.y, it.L * (reduce ? 1 : 1 + u * 0.3), reduce ? 0.8 * (1 - u) : (1 - u) * (1 - u), it.rgb, true);
        if (!reduce && it.rx > 0) {
          const k = 0.15 + 0.85 * Math.sqrt(u);
          cx.beginPath(); cx.ellipse(it.x, it.y, it.rx * k, it.ry * k, 0, 0, TAU);
          cx.strokeStyle = 'rgba(' + it.rgb + ',' + ((1 - u) * 0.8) + ')'; cx.lineWidth = 1.6 * (1 - u) + 0.4; cx.stroke();
        }
        return true;
      }
      case 'hot':      // L3 sparks: a hairline as long as its speed, its head hot, cooling as it goes (inv: brightening as it arrives)
      case 'mote':     // L5 gold dust: a speck that twinkles and now and then catches the light
      case 'sliver': { // L9 glass: hardly there until it faces us and glints
        let any = false;
        cx.globalCompositeOperation = 'lighter';
        cx.lineCap = 'round';
        const dr = Math.pow(it.drag, dt);
        for (let i = 0; i < it.P.length; i++) {
          const p = it.P[i], tt = it.t - p.d;
          if (tt < 0) { any = true; continue; }
          if (tt > p.life) continue;
          any = true;
          p.vx *= dr; p.vy = p.vy * dr + it.g * dt;
          p.x += (p.vx + (it.sway ? Math.sin(tt * 2.2 + p.ph) * it.sway : 0)) * dt; p.y += p.vy * dt; p.rot += p.vr * dt;
          const q = tt / p.life;
          if (it.k === 'hot') {
            const col = heatC(it.pal, it.inv ? 0.9 - q * 0.8 : q * 1.1), s = it.st * (0.6 + p.ph / TAU * 0.8);
            const al = it.inv ? 0.3 + 0.7 * q : 1 - q * q, tx = p.x - p.vx * s, ty = p.y - p.vy * s;
            const gr = cx.createLinearGradient(tx, ty, p.x, p.y);
            gr.addColorStop(0, 'rgba(' + col + ',0)'); gr.addColorStop(1, 'rgba(' + col + ',' + al + ')');
            cx.beginPath(); cx.moveTo(tx, ty); cx.lineTo(p.x, p.y); cx.strokeStyle = gr; cx.lineWidth = it.w * (1 - q * 0.5); cx.stroke();
            cx.fillStyle = 'rgba(255,255,255,' + (al * (1 - q)) + ')'; cx.fillRect(p.x - 0.8, p.y - 0.8, 1.6, 1.6);
          } else if (it.k === 'mote') {
            const tw = Math.abs(Math.sin(tt * 7 + p.ph)), al = (1 - q) * (0.35 + 0.65 * tw);
            cx.fillStyle = 'rgba(' + heatC(it.pal, 0.2 + q * 0.5) + ',' + al + ')'; cx.fillRect(p.x - p.sz / 2, p.y - p.sz / 2, p.sz, p.sz);
            if (tw > 0.985 && p.sz > 1.8 * K) streak(p.x, p.y, 10 + p.sz * 3, al * 0.8, '255,236,190');
          } else {
            const face = Math.pow(Math.abs(Math.cos(p.rot)), 10), aa = (1 - q) * (0.18 + 0.82 * face);
            cx.save(); cx.translate(p.x, p.y); cx.rotate(p.rot * 0.6 + p.ph);
            cx.beginPath(); cx.moveTo(0, -p.sz); cx.lineTo(p.sz * 0.09, 0); cx.lineTo(0, p.sz * 0.5); cx.lineTo(-p.sz * 0.07, 0); cx.closePath();
            cx.fillStyle = 'rgba(225,232,245,' + aa + ')'; cx.fill(); cx.restore();
            if (face > 0.9) streak(p.x, p.y, 16 + p.sz, (1 - q) * 0.7, '235,240,255');
          }
        }
        return any;
      }
      case 'room': {   // L4 (the flat board) the room goes dark round a pool on the wheel in 3 steps, and comes back in 4
        if (it.t >= it.life) return false;
        const k = it.t < 0.19 ? stepUp(it.t / 0.19, 3) : it.life - it.t < 0.96 ? stepUp((it.life - it.t) / 0.96, 4) : 1, a = it.a * k;
        if (a <= 0) return true;
        cx.save(); cx.translate(it.x, it.y); cx.scale(1, 0.62);
        const g = cx.createRadialGradient(0, 0, it.rx * 0.85, 0, 0, it.rx * 1.75);
        g.addColorStop(0, 'rgba(3,2,5,0)'); g.addColorStop(1, 'rgba(3,2,5,' + a + ')');
        cx.fillStyle = g; cx.fillRect(-it.x - 10, -it.y / 0.62 - 10, W + 20, H / 0.62 + 20);
        cx.restore();
        return true;
      }
      case 'spot': {   // L4 a spotlight from the upper left onto a pool (a hard-edged cone, a soft pool), on and off in steps
        const u = it.t / it.life;
        if (u >= 1) return false;
        const a = u < 0.06 ? stepUp(u / 0.06, 2) : u > 0.65 ? stepUp((1 - u) / 0.35, 4) : 1;
        if (a <= 0) return true;
        const x = it.x, y = it.y, rx = it.rx, sx = x - W * 0.234, sy = -80;
        cx.globalCompositeOperation = 'lighter';
        const g = cx.createLinearGradient(sx, sy, x, y);
        g.addColorStop(0, 'rgba(255,240,214,' + a * 0.03 + ')'); g.addColorStop(0.6, 'rgba(255,240,214,' + a * 0.13 + ')'); g.addColorStop(1, 'rgba(255,240,214,' + a * 0.2 + ')');
        cx.fillStyle = g;
        cx.beginPath(); cx.moveTo(sx - rx * 0.08, sy); cx.lineTo(sx + rx * 0.08, sy); cx.lineTo(x + rx * 0.92, y); cx.lineTo(x - rx * 0.92, y); cx.closePath(); cx.fill();
        cx.save(); cx.translate(x, y); cx.scale(1, 0.5);
        const p = cx.createRadialGradient(0, 0, 0, 0, 0, rx);
        p.addColorStop(0, 'rgba(255,240,214,' + a * 0.3 + ')'); p.addColorStop(0.8, 'rgba(255,240,214,' + a * 0.16 + ')'); p.addColorStop(1, 'rgba(255,240,214,0)');
        cx.fillStyle = p; cx.beginPath(); cx.arc(0, 0, rx, 0, TAU); cx.fill();
        cx.restore();
        return true;
      }
      case 'sweep': {   // L7 a band of light sliding once across the wheel, as on polished metal (inside the rim's ellipse)
        const u = it.t / it.life;
        if (u >= 1) return false;
        const E = it.E, a = it.a * (1 - u * it.fade), bw = E.rx * 0.3, bx = E.x - E.rx * 1.4 + E.rx * 2.8 * u;
        cx.globalCompositeOperation = 'lighter';
        cx.save();
        cx.beginPath(); cx.ellipse(E.x, E.y, E.rx, E.ry, 0, 0, TAU); cx.clip();
        const g = cx.createLinearGradient(bx - bw, 0, bx + bw, 0);
        g.addColorStop(0, 'rgba(255,240,214,0)'); g.addColorStop(0.42, 'rgba(255,240,214,' + a * 0.5 + ')'); g.addColorStop(0.5, 'rgba(255,248,232,' + a + ')');
        g.addColorStop(0.58, 'rgba(255,240,214,' + a * 0.5 + ')'); g.addColorStop(1, 'rgba(255,240,214,0)');
        cx.translate(bx, E.y); cx.transform(1, 0, -0.55, 1, 0, 0); cx.translate(-bx, -E.y);
        cx.fillStyle = g; cx.fillRect(bx - bw, E.y - E.ry - 10, 2 * bw, E.ry * 2 + 20);
        cx.restore();
        return true;
      }
      case 'rim': {   // L6 light running round the wheel's rim: a fading tail and a lens streak at its head
        const u = it.t / it.life;
        if (u >= 1) return false;
        const E = it.E, th = it.th0 + u * TAU * it.laps, a = 1 - u * 0.5;
        cx.globalCompositeOperation = 'lighter';
        for (let s = 0; s < 22; s++) {
          const t1 = th - s * 0.07, k = Math.pow(1 - s / 22, 1.5);
          cx.beginPath(); cx.ellipse(E.x, E.y, E.rx, E.ry, 0, t1 - 0.075, t1);
          cx.strokeStyle = 'rgba(' + it.rgb + ',' + (a * k * 0.22) + ')'; cx.lineWidth = it.w * 4; cx.stroke();
          cx.strokeStyle = 'rgba(' + it.rgb + ',' + (a * k) + ')'; cx.lineWidth = it.w * (1 - s / 30); cx.stroke();
        }
        streak(E.x + Math.cos(th) * E.rx, E.y + Math.sin(th) * E.ry, 70 * Math.min(1.5, K), a, it.rgb, true);
        return true;
      }
      case 'crackle': {   // L8 fine red electricity, a new shape every 0.05 s, going out in three steps
        const u = it.t / it.life;
        if (u >= 1) return false;
        const st = Math.floor(it.t / 0.05);
        if (st !== it.st) { it.st = st; it.paths = it.make(rng(it.seed + st)); }
        const a = stepUp(1 - u, 3);
        cx.globalCompositeOperation = 'lighter';
        cx.lineJoin = 'miter';
        for (let i = 0; i < it.paths.length; i++) {
          const P = it.paths[i].p, pa = a * it.paths[i].a;
          for (let j = 0; j < 3; j++) {
            cx.beginPath(); cx.moveTo(P[0][0], P[0][1]);
            for (let m = 1; m < P.length; m++) cx.lineTo(P[m][0], P[m][1]);
            cx.lineWidth = CRK[j][0]; cx.strokeStyle = 'rgba(' + CRK[j][1] + ',' + (pa * CRK[j][2]) + ')'; cx.stroke();
          }
        }
        return true;
      }
      case 'cracks': {   // L10 hairline cracks spreading over the gem with white light in them, a small streak at 0.12 s
        if (it.t >= it.life) return false;
        const u = Math.min(1, it.t / (it.life * 0.9)), r = rng(23), gr = it.r;
        cx.globalCompositeOperation = 'lighter';
        cx.lineWidth = 1.1; cx.strokeStyle = 'rgba(255,235,238,' + (0.5 + 0.5 * u) + ')';
        for (let k = 0; k < 7; k++) {
          let a = r() * TAU, px = it.x + (r() - 0.5) * gr * 0.4, py = it.y + (r() - 0.5) * gr * 0.4;
          const len = gr * (0.4 + r() * 0.7) * u;
          cx.beginPath(); cx.moveTo(px, py);
          for (let s = 1; s <= 4; s++) { a += (r() - 0.5) * 0.9; px += Math.cos(a) * len / 4; py += Math.sin(a) * len / 4; cx.lineTo(px, py); }
          cx.stroke();
        }
        if (it.t > 0.12 && it.t < 0.2) streak(it.x - gr * 0.3, it.y - gr * 0.2, 50, 0.8, '255,225,230', true);
        return true;
      }
      case 'pillar': {
        const u = it.t / it.life;
        if (u >= 1) return false;
        const a = u < 0.12 ? u / 0.12 : Math.pow(1 - (u - 0.12) / 0.88, 1.3);
        const w = it.w * (u < 0.12 ? 0.5 + 0.5 * u / 0.12 : 1 - 0.45 * (u - 0.12) / 0.88);
        const top = it.y - it.h * (u < 0.2 ? ease.outCubic(u / 0.2) : 1), foot = it.y + it.w * 0.35;
        cx.globalCompositeOperation = 'lighter';
        [[w, it.c, 0.55], [w * 0.34, '#fff4dc', 0.9]].forEach(function (L) {   // v0.82.0 a cream core (was white)
          const g = cx.createLinearGradient(0, foot, 0, top);
          g.addColorStop(0, fade(L[1])); g.addColorStop(0.15, L[1]); g.addColorStop(1, fade(L[1]));
          cx.globalAlpha = a * L[2];
          cx.fillStyle = g;
          cx.fillRect(it.x - L[0] / 2, top, L[0], foot - top);
        });
        return true;
      }
    }
    return false;
  }

  // ---------- public makers (screen coordinates, as getBoundingClientRect gives them)
  function n(k) { return opt.rich ? k : Math.max(1, Math.round(k * 0.4)); }
  function rnd(a, b) { return a + Math.random() * (b - a); }
  // o: n, colors, speed, life, size, g (gravity px/s2), drag, up (extra upward push), star (share),
  //    dir/spread (radians: a cone instead of a full circle)
  // every size, speed and gravity below is in px at scale 1 and grows with K (positions never do)
  function burst(x, y, o) {
    o = o || {};
    const cnt = n(o.n || 14), cols = o.colors || ['#ffffff'], sp = (o.speed || 200) * K;
    for (let i = 0; i < cnt; i++) {
      const a = o.dir !== undefined ? o.dir + rnd(-1, 1) * (o.spread || 0.5) : Math.random() * TAU;
      const v = sp * rnd(0.35, 1.1);
      add({ k: 'spark', x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - (o.up || 0) * K,
        g: (o.g === undefined ? 380 : o.g) * K, drag: o.drag || 0.94, life: (o.life || 0.7) * rnd(0.6, 1.2),
        size: (o.size || 2.8) * K * rnd(0.6, 1.4), c: cols[i % cols.length], rot: Math.random() * TAU, vr: rnd(-5, 5) });   // (o.star: no longer drawn)
    }
  }
  function ring(x, y, o) {
    o = o || {};
    add({ k: 'ring', x: x, y: y, r0: (o.r0 || 4) * K, r1: (o.r1 || 40) * K, life: o.dur || 0.5, c: o.color || '#ffffff', w: (o.w || 3) * K });
  }
  // o: color, size, dur, rise, glow (a colour: a soft light round the letters), weight
  function text(x, y, txt, o) {
    o = o || {};
    add({ k: 'text', x: x, y: y, txt: String(txt), c: o.color || '#ffffff', size: (o.size || 18) * K, life: o.dur || 0.9,
      rise: (o.rise === undefined ? 34 : o.rise) * K, glow: o.glow || '', weight: o.weight || '' });
  }
  function beam(x0, y0, x1, y1, o) {
    o = o || {};
    add({ k: 'beam', x0: x0, y0: y0, x1: x1, y1: y1, c: o.color || '#ffffff', life: o.dur || 0.45, w: (o.w || 3) * K });
  }
  // v0.14 o: color, alpha (0.35), dur (0.4 s); x/y and r (share of the screen) for a spot; edge for a frame.
  // With reduced motion a flash is a third as bright (it is never a strobe: ui.js fires one per moment).
  function flash(o) {
    o = o || {};
    add({ k: 'flash', c: o.color || '#ffffff', a: (o.alpha === undefined ? 0.35 : o.alpha) * (reduce ? 0.35 : 1), life: o.dur || 0.4,
      x: o.x, y: o.y, r: o.r || 0.6, edge: !!o.edge });
  }
  // v0.14 turning light behind a banner. r is in screen px (not scaled); o: color, n (rays), r, dur, spin, alpha, w (ray width share)
  function rays(x, y, o) {
    o = o || {};
    add({ k: 'rays', x: x, y: y, c: o.color || '#fff3b0', n: o.n || 12, r: o.r || 220, life: o.dur || 1.6,
      spin: o.spin === undefined ? 0.5 : o.spin, a: o.alpha === undefined ? 0.5 : o.alpha, w: o.w || 0.42, rot: Math.random() * TAU });
  }
  // v0.14 paper confetti. o: n, colors, size; a cannon from x/y (dir, spread, speed) or rain: true (falls across the screen)
  function confetti(o) {
    o = o || {};
    if (!ensure()) return;
    const cnt = n(o.n || 40), cols = o.colors || ['#ffd23a', '#ff6bd5', '#7af0ff', '#8dff8a', '#ffffff', '#ff7a59'];
    for (let i = 0; i < cnt; i++) {
      let x, y, vx, vy;
      if (o.rain) { x = Math.random() * W; y = -rnd(10, H * 0.45); vx = rnd(-40, 40) * K; vy = rnd(140, 260) * K; }
      else {
        const a = (o.dir === undefined ? -Math.PI / 2 : o.dir) + rnd(-1, 1) * (o.spread || 0.5), v = (o.speed || 760) * K * rnd(0.5, 1.1);
        x = o.x; y = o.y; vx = Math.cos(a) * v; vy = Math.sin(a) * v;
      }
      const s = (o.size || 7) * K * rnd(0.75, 1.3);
      add({ k: 'conf', x: x, y: y, vx: vx, vy: vy, g: (o.rain ? 60 : 620) * K, drag: o.rain ? 0.99 : 0.955, vmax: rnd(150, 260) * K,
        sway: rnd(14, 34) * K, fs: rnd(2.5, 5), ph: Math.random() * TAU, flip: rnd(6, 13), rot: Math.random() * TAU, vr: rnd(-6, 6),
        w: s, h: s * rnd(0.45, 0.7), c: cols[i % cols.length], life: o.life || rnd(3, 4.6) });
    }
  }
  // v0.14 a column of light standing on a point (a square). o: color, w, h (px at scale 1), dur
  function pillar(x, y, o) {
    o = o || {};
    add({ k: 'pillar', x: x, y: y, c: o.color || '#ffffff', w: (o.w || 34) * K, h: (o.h || 160) * K, life: o.dur || 0.7 });
  }
  // to: {x, y} or a function giving the target each frame (null keeps the last one)
  // o: kind 'coin'|'orb', size, dur (s), arc (px above the higher end), side (px sideways bend), color, face, rim, done(x, y)
  function fly(x0, y0, to, o) {
    o = o || {};
    const p = typeof to === 'function' ? to() : to;
    add({ k: 'fly', x0: x0, y0: y0, x1: p ? p.x : x0, y1: p ? p.y : y0, to: typeof to === 'function' ? to : null,
      kind: o.kind || 'coin', size: (o.size || 7) * K, dur: o.dur || 0.6, arc: (o.arc === undefined ? 90 : o.arc) * K,
      side: (o.side === undefined ? rnd(-50, 50) : o.side) * K, c: o.color || '#ffffff',
      face: o.face || '#d9ad55', rim: o.rim || '#86621f', spin: rnd(9, 14), done: o.done || null, tr: [],
      tail: o.tail === undefined ? opt.rich && !reduce : !!o.tail });   // v0.82.0 E gold, the L11 tail
  }
  function banner(x, y, txt, o) {
    o = o || {};
    add({ k: 'banner', x: x, y: y, txt: String(txt), sub: o.sub || '', c: o.color || '#e0a040', cream: !!o.cream,
      size: (o.size || 44) * K, life: o.dur || 1.6, slam: !!o.slam });   // v0.82.0 color: the glow; cream: a small one's letters
  }
  // v0.81.0 the pictures: the leaf strip (8 x 64) and the gem cut into ten pieces (3 to 5 sides, its picture shifted in each, a
  // pale edge on one cut and the ink outline round it), made once when it has loaded
  const LEAF_N = 8, LEAF_MS = 60;
  const PIC = {};
  function pic(name, src, done) {
    const im = new Image(), P = PIC[name] = { img: im, ok: false };
    im.onload = function () { P.ok = true; if (done) done(im); };
    im.src = window.I3ART ? I3ART.url(src) : src;   // v0.87.42 with its hash (src/artv.js)
  }
  const GEM = { pieces: [] };
  pic('leaf', 'art/e/fx/flip/leaf.webp');
  pic('gem', 'art/e/wheel/gem_stone.webp', function (im) {
    let s = 21;
    const r = function () { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; };
    for (let i = 0; i < 10; i++) {
      const c = document.createElement('canvas'), w = 96, R = w * 0.4, a0 = r() * TAU, k = 3 + Math.floor(r() * 3), P = [];
      c.width = c.height = w;
      const g = c.getContext('2d');
      if (!g) return;
      for (let q = 0; q < k; q++) { const a = a0 + q / k * TAU + (r() - 0.5) * 0.6, d = R * (0.35 + r() * 0.65); P.push(w / 2 + Math.cos(a) * d, w / 2 + Math.sin(a) * d); }
      const path = function () { g.beginPath(); g.moveTo(P[0], P[1]); for (let j = 2; j < P.length; j += 2) g.lineTo(P[j], P[j + 1]); g.closePath(); };
      g.save(); path(); g.clip(); g.drawImage(im, (r() - 0.5) * 30 - w * 0.1, (r() - 0.5) * 30 - w * 0.1, w * 1.2, w * 1.2); g.restore();
      g.beginPath(); g.moveTo(P[0], P[1]); g.lineTo(P[2], P[3]); g.strokeStyle = 'rgba(255,210,216,.9)'; g.lineWidth = 2; g.stroke();
      path(); g.strokeStyle = '#140a0e'; g.lineWidth = 2.2; g.lineJoin = 'miter'; g.stroke();
      GEM.pieces.push(c);
    }
  });
  // a lens streak (light, added): a long thin line, a short upright one and a small core (wide: a faint band round the line too)
  function streak(x, y, L, a, rgb, wide) {
    if (a <= 0) return;
    const g = cx.createLinearGradient(x - L, 0, x + L, 0);
    g.addColorStop(0, 'rgba(' + rgb + ',0)'); g.addColorStop(0.5, 'rgba(' + rgb + ',' + a + ')'); g.addColorStop(1, 'rgba(' + rgb + ',0)');
    cx.fillStyle = g; cx.fillRect(x - L, y - 0.75, 2 * L, 1.5);
    if (wide) { cx.globalAlpha = 0.3; cx.fillRect(x - L * 0.6, y - 3.5, L * 1.2, 7); cx.globalAlpha = 1; }
    const v = cx.createLinearGradient(0, y - L * 0.16, 0, y + L * 0.16);
    v.addColorStop(0, 'rgba(' + rgb + ',0)'); v.addColorStop(0.5, 'rgba(' + rgb + ',' + a * 0.8 + ')'); v.addColorStop(1, 'rgba(' + rgb + ',0)');
    cx.fillStyle = v; cx.fillRect(x - 0.6, y - L * 0.16, 1.2, L * 0.32);
    const c = cx.createRadialGradient(x, y, 0, x, y, Math.max(3, L * 0.09));
    c.addColorStop(0, 'rgba(' + rgb + ',' + a + ')'); c.addColorStop(1, 'rgba(' + rgb + ',0)');
    cx.fillStyle = c; cx.beginPath(); cx.arc(x, y, Math.max(3, L * 0.09), 0, TAU); cx.fill();
  }
  // o: x, y (or area {w, h} round them), n, ang, spread, v0, v1 (px/s), g (px/s2), drag (speed left after 1 s), life0, life1,
  // sz0, sz1 (px at scale 1), spin, sway (px/s), stagger (s): leaf flakes or gem shards. Sizes and speeds grow with K
  function throwPics(kind, o) {
    if (reduce || !ensure()) return;
    const cnt = n(o.n || 10);
    for (let i = 0; i < cnt; i++) {
      const a = (o.ang === undefined ? -Math.PI / 2 : o.ang) + (Math.random() - 0.5) * (o.spread || 1), v = rnd(o.v0 || 100, o.v1 || 300) * K;
      add({ k: kind, i: i, x: o.x + (o.area ? (Math.random() - 0.5) * o.area.w : 0), y: o.y + (o.area ? (Math.random() - 0.5) * o.area.h : 0),
        vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: (o.g || 0) * K, drag: o.drag === undefined ? 0.5 : o.drag,
        life: rnd(o.life0 || 1, o.life1 || 1.6), d: Math.random() * (o.stagger || 0), sz: rnd(o.sz0 || 20, o.sz1 || 28) * K,
        rot: Math.random() * TAU, vr: (Math.random() - 0.5) * (o.spin || 6), ph: Math.random() * TAU, sway: (o.sway || 0) * K,
        f0: Math.floor(Math.random() * LEAF_N), sp: rnd(0.8, 1.2) });
    }
  }
  function leaf(o) { throwPics('leaf', o || {}); }
  function shards(x, y, o) { o = o || {}; o.x = x; o.y = y; throwPics('shard', o); }

  // ---------- v0.82.0 the noir light's makers (flipbook plan 1; preview.html's values). Sizes and speeds in px at scale 1 grow with K
  // (abs: sizes as given, for something as big as the wheel); positions never do. E = an ellipse { x, y, rx, ry } on screen
  function rng(seed) { let s = seed >>> 0; return function () { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; }; }
  function stepUp(v, k) { return Math.max(0, Math.ceil(v * k) / k); }   // a fade in k steps
  // hot things cool down: white, the effect's colour, dark
  const HEAT = {
    steel: [[255, 255, 255], [214, 224, 240], [138, 148, 168], [50, 54, 64]],
    gold: [[255, 252, 238], [255, 226, 152], [217, 173, 85], [96, 70, 26]],
    red: [[255, 238, 242], [255, 118, 132], [255, 43, 61], [110, 8, 18]]
  };
  function heatC(pal, k) {
    const P = HEAT[pal] || HEAT.gold, f = Math.min(0.999, Math.max(0, k)) * (P.length - 1), i = Math.floor(f), u = f - i, a = P[i], b = P[i + 1];
    return Math.round(a[0] + (b[0] - a[0]) * u) + ',' + Math.round(a[1] + (b[1] - a[1]) * u) + ',' + Math.round(a[2] + (b[2] - a[2]) * u);
  }
  function rgbOf(c) {
    const m = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(c || '');
    return m ? parseInt(m[1], 16) + ',' + parseInt(m[2], 16) + ',' + parseInt(m[3], 16) : '255,240,214';
  }
  // the electricity's three strokes: width, colour, alpha share
  const CRK = [[5, '255,30,50', 0.22], [2, '255,60,80', 0.8], [0.9, '255,228,232', 1]];
  function crackPath(x0, y0, x1, y1, r) {   // many small kinks between two points
    let P = [[x0, y0], [x1, y1]];
    for (let l = 0; l < 6; l++) {
      const Q = [P[0]];
      for (let i = 1; i < P.length; i++) {
        const a = P[i - 1], b = P[i], dx = b[0] - a[0], dy = b[1] - a[1], len = Math.sqrt(dx * dx + dy * dy) || 1, o = (r() - 0.5) * len * 0.34;
        Q.push([(a[0] + b[0]) / 2 - dy / len * o, (a[1] + b[1]) / 2 + dx / len * o], b);
      }
      P = Q;
    }
    return P;
  }
  // o: L (streak half-length), rx, ry (the ring; 0 none), life, rgb, abs
  function glint(x, y, o) {
    o = o || {};
    const k = o.abs ? 1 : K;
    add({ k: 'glint', x: x, y: y, L: (o.L || 80) * k, rx: (o.rx || 0) * k, ry: (o.ry || 0) * k, life: o.life || 0.45, rgb: o.rgb || '255,240,214' });
  }
  // o: n (thinned with 화려한 당첨 연출 off unless exact), ang, spread, v0, v1, g, drag (speed left after 1 s), life0, life1, stagger, sway,
  // spin, sz0, sz1, area { w, h } (spawn box), ring { rx, ry } (on an ellipse, thrown out), from (r px: in from a ring round x, y,
  // reaching it at the end of its life), pal ('steel' | 'gold' | 'red'), w (line), st (streak: seconds of speed), inv
  function group(kind, x, y, o) {
    if (reduce || !ensure()) return;
    const cnt = o.exact ? o.n : n(o.n || 10), P = [], r = Math.random;
    for (let i = 0; i < cnt; i++) {
      let a = (o.ang === undefined ? -Math.PI / 2 : o.ang) + (r() - 0.5) * (o.spread || 1), v = rnd(o.v0 || 100, o.v1 || 300) * K, px = x, py = y;
      const life = rnd(o.life0 || 0.5, o.life1 || o.life0 || 0.9);
      if (o.area) { px += (r() - 0.5) * o.area.w; py += (r() - 0.5) * o.area.h; }
      if (o.ring) { const b = r() * TAU; px = x + Math.cos(b) * o.ring.rx; py = y + Math.sin(b) * o.ring.ry; a = Math.atan2(Math.sin(b) * o.ring.ry, Math.cos(b) * o.ring.rx) + (r() - 0.5) * (o.spread || 0.6) - 0.5; }
      if (o.from) { const b = r() * TAU, d = o.from * (0.8 + r() * 0.4); px = x + Math.cos(b) * d; py = y + Math.sin(b) * d; a = b + Math.PI; v = d / life; }
      P.push({ x: px, y: py, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: life, d: r() * (o.stagger || 0), ph: r() * TAU, rot: r() * TAU,
        vr: (r() - 0.5) * (o.spin || 0), sz: rnd(o.sz0 || 2, o.sz1 || o.sz0 || 2) * K });
    }
    add({ k: kind, P: P, g: (o.g || 0) * K, drag: o.drag === undefined ? 0.4 : o.drag, sway: (o.sway || 0) * K, pal: o.pal || 'gold',
      w: (o.w || 1.4) * Math.min(1.5, K), st: o.st || 0.026, inv: !!o.inv });
  }
  function sparks(x, y, o) { group('hot', x, y, o || {}); }
  function motes(x, y, o) { group('mote', x, y, o || {}); }
  function slivers(x, y, o) { group('sliver', x, y, o || {}); }
  // the room dark round (x, y, rx) for life s, a: how dark. One at a time: a second one carries the first on (the darker, the longer)
  function room(x, y, rx, life, a) {
    if (!ensure()) return;
    const all = items.concat(pend);
    for (let i = 0; i < all.length; i++) {
      const it = all[i];
      if (it.k === 'room' && it.t < it.life) { it.x = x; it.y = y; it.rx = rx; it.a = Math.max(it.a, a); it.life = Math.max(it.life, it.t + life); return; }
    }
    add({ k: 'room', x: x, y: y, rx: rx, life: life, a: a });
  }
  function spot(x, y, rx, life) { add({ k: 'spot', x: x, y: y, rx: rx, life: life || 1.3 }); }
  // a: brightness, fade: how much of it goes by the end
  function sweep(E, life, a, fade) { if (reduce || !E) return; add({ k: 'sweep', E: E, life: life || 0.7, a: a || 0.4, fade: fade === undefined ? 0.5 : fade }); }
  // o: life, laps, th0 (where it starts, radians on the ellipse), rgb, w
  function rim(E, o) {
    if (reduce || !E) return;
    o = o || {};
    add({ k: 'rim', E: E, life: o.life || 1.2, laps: o.laps || 1, th0: o.th0 === undefined ? -Math.PI / 2 : o.th0, rgb: o.rgb || '255,222,150', w: o.w || 3.5 });
  }
  // on the rim: three short runs at random; o.gem { x, y }: from the gem straight out to the rim beside it, then a short run along it
  function crackle(E, o) {
    if (reduce || !E) return;
    o = o || {};
    const gem = o.gem, jb = gem ? Math.atan2((gem.y - E.y) / E.ry, (gem.x - E.x) / E.rx) : 0;
    const at = function (b) { return [E.x + Math.cos(b) * E.rx, E.y + Math.sin(b) * E.ry]; };
    const make = function (r) {
      const out = [];
      if (gem) {
        for (let k = 0; k < 2; k++) { const p = at(jb + (k ? 0.22 : -0.22) + (r() - 0.5) * 0.1); out.push({ p: crackPath(gem.x, gem.y, p[0], p[1], r), a: 1 }); }
        for (let k = 0; k < 2; k++) {
          const a0 = jb + (k ? 0.2 : -0.2), a1 = a0 + (k ? 1 : -1) * (0.35 + r() * 0.25), p0 = at(a0), p1 = at(a1);
          out.push({ p: crackPath(p0[0], p0[1], p1[0], p1[1], r), a: 0.8 });
        }
      } else {
        for (let k = 0; k < 3; k++) { const a0 = r() * TAU, a1 = a0 + 0.25 + r() * 0.35, p0 = at(a0), p1 = at(a1); out.push({ p: crackPath(p0[0], p0[1], p1[0], p1[1], r), a: 1 }); }
      }
      return out;
    };
    add({ k: 'crackle', life: o.life || 0.6, seed: gem ? 70 : 40, make: make, st: -1, paths: [] });
  }
  function cracks(x, y, r, life) { if (reduce) return; add({ k: 'cracks', x: x, y: y, r: r, life: life || 0.56 }); }
  // v0.14 the size scale: k > 0 sets it (kept between 1 and 2.2), no argument reads it
  function scale(k) { if (k > 0) K = Math.max(1, Math.min(2.2, k)); return K; }
  // fn(dt, t) every frame for dur seconds
  function emit(dur, fn) { add({ k: 'emit', life: dur, fn: fn }); }
  function clear() {
    gen++;
    items.length = 0; pend.length = 0;
    stopShake();
    if (cx) cx.clearRect(0, 0, W, H);
  }
  // v0.87.9 (T-1210-14) ui.js's settlement close-up scales the whole page, this canvas with it (translate x y, then scale s,
  // from the page's top left): a box on screen is turned back into the page's own px, where the canvas draws
  let V = { s: 1, x: 0, y: 0 };
  function view(s, x, y) { V = { s: s > 0 ? s : 1, x: x || 0, y: y || 0 }; }
  function center(el) {
    if (!el || !el.getBoundingClientRect) return null;
    const r = el.getBoundingClientRect(), k = V.s;
    return { x: (r.left + r.width / 2 - V.x) / k, y: (r.top + r.height / 2 - V.y) / k, w: r.width / k, h: r.height / k };
  }
  function set(k, v) {
    if (k === 'volume') { if (!Number.isFinite(v)) return; opt.volume = Math.max(0, Math.min(1, v)); }
    else opt[k] = !!v;
    try { localStorage.setItem(KEY, JSON.stringify(opt)); } catch (e) { /* not kept */ }
    if ((k === 'sound' || k === 'volume') && master) master.gain.setTargetAtTime(opt.sound ? opt.volume : 0, ac.currentTime, 0.02);
    if (k === 'volume') play('level');   // v0.87.53 G4 the slider plays one chip at its new level
    if (k === 'shake' && !opt.shake) stopShake();
  }

  // v0.87.53 loop(name, on): 'rain' · 'neon'; has(name): a sound of that name exists
  window.I3FX = {
    opt: opt, set: set, play: play, loop: ambient, has: function (k) { return !!SND[k]; }, n: n, ease: ease,
    burst: burst, ring: ring, text: text, beam: beam, fly: fly, banner: banner, emit: emit,
    flash: flash, rays: rays, confetti: confetti, pillar: pillar, scale: scale, leaf: leaf, shards: shards,
    glint: glint, sparks: sparks, motes: motes, slivers: slivers, room: room, spot: spot, sweep: sweep, rim: rim, crackle: crackle, cracks: cracks,
    reduced: function () { return reduce; },
    shake: shake, jitter: jitter, clear: clear, center: center, view: view,
    count: function () { return items.length + pend.length; }
  };
})();
