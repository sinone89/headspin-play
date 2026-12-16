/* v0.87.1: six sampled loops. Audio time owns bar changes, fades and loops;
   UI time only cleans up silent sources. No rule or ball-simulation access. */
(function (root) {
  'use strict';
  function barDelay(m, p, sr) {
    const len = m.loopEndSec - m.loopStartSec, bar = 240 / m.bpm;
    const marks = m.bars.map(function (b) { return m.loopStartSec + b / sr; });
    if (p < m.loopStartSec) {
      // Extend the first known downbeat backwards through a title's one-off intro.
      const next = m.downbeatSec + Math.ceil((p - m.downbeatSec + 0.02) / bar) * bar;
      if (next < m.loopStartSec) return Math.max(0.02, next - p);
    } else p = m.loopStartSec + (p - m.loopStartSec) % len;
    const next = marks.find(function (x) { return x > p + 0.02; });
    return next === undefined ? m.loopEndSec - p + marks[0] - m.loopStartSec : next - p;
  }
  // v0.87.17 (T-1210-22) where a track's position p (s) is in its bars: { bar, beat 0..<4, len (this bar's s) }. Bars count
  // from the loop's first marked downbeat (0) on, round every pass (bar n·k in pass k); before it (a title's intro, the lead
  // into the first mark) by the bpm, negative. The marks are the manifest's own bar lines, so a drifting tempo stays on them.
  function barAt(m, p, sr) {
    const len = m.loopEndSec - m.loopStartSec, n = m.bars.length, bar = 240 / m.bpm, m0 = m.loopStartSec + m.bars[0] / sr;
    if (p < m0) { const k = Math.floor((p - m0) / bar); return { bar: k, beat: 4 * (p - m0 - k * bar) / bar, len: bar }; }
    const pass = Math.floor((p - m.loopStartSec) / len), q = p - pass * len;
    let i = -1;
    for (let j = 0; j < n; j++) if (m.loopStartSec + m.bars[j] / sr <= q) i = j;
    const s = i < 0 ? m.loopStartSec + m.bars[n - 1] / sr - len : m.loopStartSec + m.bars[i] / sr;
    const e = i < 0 ? m0 : i + 1 < n ? m.loopStartSec + m.bars[i + 1] / sr : m0 + len;
    return { bar: pass * n + i, beat: Math.min(3.9999, 4 * (q - s) / (e - s)), len: e - s };
  }
  // v0.87.19 (T-1211-02, admin 12-11: "라운드마다 변경하는 건 어떨까? 1~3라운드는 1단계, 4~6라운드는 2단계") the round's
  // track, not the pressure's: a track keeps playing through its rounds (and through game over), so it is heard long
  // enough. The one table to change; the last row holds for every round after it (a run has 10, data.js rounds).
  const ROUND_TRACKS = [{ upTo: 3, id: 'stage1' }, { upTo: 6, id: 'stage2' }, { upTo: 9, id: 'stage3' }, { upTo: Infinity, id: 'stage4' }];
  function roundTrack(round) {
    const r = Math.max(1, Math.floor(round) || 1);
    for (let i = 0; i < ROUND_TRACKS.length; i++) if (r <= ROUND_TRACKS[i].upTo) return ROUND_TRACKS[i].id;
    return ROUND_TRACKS[ROUND_TRACKS.length - 1].id;
  }
  // the track for a screen: the title's; in a round (dice down, spinning, or its game over) the round's; else idle (the
  // select screen, the goal). The new round's track so starts with that round, on the bar (track() changes on the
  // outgoing bar line); the pressure stage itself (press.js) is not asked.
  // v0.87.22 (T-1211-04, admin 12-11) the card and shop boxes between rounds ('pick', 'shop': S.round is still the round
  // just played) keep that round's track, no longer idle: 3 → shop → 4 plays ② ② ③, and 1 → 2 runs on without a break
  const ROUND_PHASES = ['place', 'play', 'over', 'pick', 'shop'];
  function pickTrack(scr, round, phase) {
    if (scr === 'title') return 'title';
    if (scr === 'game' && ROUND_PHASES.indexOf(phase) >= 0) return roundTrack(round);
    return 'idle';
  }
  function create(host) {
    const KEY = 'i3a.music', FADE = 0.35, cache = new Map(), records = new Set();
    let volume = 0.35, muted = false, ducked = false, unlocked = false;
    let ac = null, bus = null, duck = null, manifest = null, listing = null;
    let desired = 'title', current = null, pending = null, rev = 0, loading = '', error = '', timer = 0;
    try { const o = JSON.parse(host.localStorage.getItem(KEY) || 'null'); if (o && Number.isFinite(o.volume)) volume = Math.max(0, Math.min(1, o.volume)); } catch (e) { /* defaults */ }
    function save() { try { host.localStorage.setItem(KEY, JSON.stringify({ volume: volume })); } catch (e) { /* optional */ } }
    function ramp(param, value, seconds) {
      const now = ac.currentTime;
      if (param.cancelAndHoldAtTime) param.cancelAndHoldAtTime(now);
      else { const v = param.value; param.cancelScheduledValues(now); param.setValueAtTime(v, now); }
      param.linearRampToValueAtTime(value, now + seconds);
    }
    function release(r) {
      if (!r) return;
      try { r.source.stop(); } catch (e) { /* already stopped */ }
      r.source.disconnect(); r.gain.disconnect(); records.delete(r);
    }
    function tick() {
      timer = 0;
      if (!ac) return;
      if (pending && ac.currentTime >= pending.when) { current = pending.next; pending = null; }
      records.forEach(function (r) { if (r.until && ac.currentTime >= r.until) release(r); });
      if (records.size) timer = host.setTimeout(tick, 250);
    }
    function cancelPending() {
      if (!pending) return;
      if (ac.currentTime >= pending.when) { current = pending.next; pending = null; return; }
      release(pending.next);
      const old = pending.old;
      old.until = 0; old.gain.gain.cancelScheduledValues(ac.currentTime);
      old.gain.gain.setValueAtTime(old.level, ac.currentTime);
      current = old; pending = null;
    }
    function list() {
      if (!listing) listing = host.fetch('audio/music/loops.json?v=0.87.1').then(function (r) {
        if (!r.ok) throw Error('music manifest HTTP ' + r.status);
        return r.json();
      }).then(function (m) { manifest = m; return m; }).catch(function (e) { listing = null; throw e; });
      return listing;
    }
    function buffer(id, m) {
      if (!cache.has(id)) cache.set(id, host.fetch('audio/music/' + m.file).then(function (r) {
        if (!r.ok) throw Error('music ' + id + ' HTTP ' + r.status);
        return r.arrayBuffer();
      }).then(function (a) { return ac.decodeAudioData(a); }).catch(function (e) { cache.delete(id); throw e; }));
      return cache.get(id);
    }
    async function sync() {
      if (!unlocked || !ac || muted || volume === 0 || !desired) return;
      if (pending && ac.currentTime < pending.when && pending.next.id === desired) return;
      cancelPending();
      if (current && current.id === desired) return;
      const id = desired, stamp = ++rev; loading = id;
      try {
        const all = await list(), m = all.tracks[id];
        if (!m) throw Error('unknown music track ' + id);
        const decoded = await buffer(id, m);
        if (stamp !== rev || desired !== id || muted || volume === 0) return;
        cancelPending();
        const now = ac.currentTime, old = current;
        const p = old ? old.offset + now - old.started : 0;
        const when = now + (old ? Math.max(0.04, barDelay(old.meta, p, all.sampleRate)) : 0.04);
        const offset = old ? m.downbeatSec : 0;
        const source = ac.createBufferSource(), gain = ac.createGain(), level = Math.pow(10, (m.gainDb || 0) / 20);
        source.buffer = decoded; source.loop = true; source.loopStart = m.loopStartSec; source.loopEnd = m.loopEndSec;
        source.connect(gain); gain.connect(bus);
        gain.gain.setValueAtTime(0, now); gain.gain.setValueAtTime(0, when); gain.gain.linearRampToValueAtTime(level, when + FADE);
        const r = { id: id, source: source, gain: gain, level: level, meta: m, started: when, offset: offset, until: 0 };
        records.add(r); source.start(when, offset);
        if (old) {
          old.gain.gain.cancelScheduledValues(when); old.gain.gain.setValueAtTime(old.level, when); old.gain.gain.linearRampToValueAtTime(0, when + FADE);
          old.until = when + FADE; pending = { old: old, next: r, when: when };
        } else current = r;
        error = '';
        if (!timer) timer = host.setTimeout(tick, 250);
      } catch (e) { if (stamp === rev) error = String(e.message || e); }
      finally { if (stamp === rev) loading = ''; }
    }
    function unlock() {
      if (!ac) {
        const C = host.AudioContext || host.webkitAudioContext;
        if (!C) return;
        try {
          ac = new C(); bus = ac.createGain(); duck = ac.createGain();
          bus.gain.value = muted ? 0 : volume; duck.gain.value = ducked ? 0.65 : 1;
          bus.connect(duck); duck.connect(ac.destination);
        } catch (e) { error = String(e.message || e); return; }
      }
      unlocked = true;
      if (ac.state === 'suspended') Promise.resolve(ac.resume()).catch(function () {});
      if (!loading) void sync();
    }
    host.addEventListener('pointerdown', unlock, true); host.addEventListener('keydown', unlock, true);
    if (host.document) host.document.addEventListener('visibilitychange', function () {
      if (!ac || !unlocked) return;
      const job = host.document.hidden ? ac.suspend() : ac.resume();
      Promise.resolve(job).catch(function () {});
    });
    return {
      track: function (id) { if (desired === id && (loading || pending || current && current.id === id)) return Promise.resolve(); desired = id; rev++; cancelPending(); return sync(); },
      mute: function (on) { muted = !!on; rev++; loading = ''; if (ac) ramp(bus.gain, muted ? 0 : volume, 0.08); if (!muted) return sync(); },
      volume: function (v) { if (!Number.isFinite(v)) return volume; volume = Math.max(0, Math.min(1, v)); save(); if (ac) ramp(bus.gain, muted ? 0 : volume, 0.08); if (volume > 0) void sync(); return volume; },
      duck: function (on) { if (ducked === !!on) return; ducked = !!on; if (ac) ramp(duck.gain, ducked ? 0.65 : 1, ducked ? 0.12 : 0.35); },
      state: function () { if (pending && ac && ac.currentTime >= pending.when) { current = pending.next; pending = null; } return { desired: desired, current: current && current.id, pending: pending && pending.next.id, switchAt: pending && pending.when, volume: volume, muted: muted, ducked: ducked, unlocked: unlocked, context: ac && ac.state, loading: loading, error: error, sources: records.size }; },
      sync: sync,
      pickTrack: pickTrack, roundTrack: roundTrack,   // v0.87.19 (T-1211-02) which track a screen plays
      // v0.87.17 (T-1210-22, docs/art-beat-props.md 8-1 · 2-6 3) the beat of what is heard now, for the beat props: { id, bpm,
      // bar, beat (0..<4), len (this bar, s), t (s since this track began), pos (s into its file, before the loop folds it) },
      // late by the output's latency so eye and ear agree.
      // null with no sound: no context or not running, muted, volume 0, before the first gesture, nothing started yet
      clock: function () {
        if (!ac || !unlocked || muted || volume === 0 || ac.state !== 'running' || !manifest) return null;
        const t = ac.currentTime - (ac.outputLatency || ac.baseLatency || 0);
        const r = pending ? (t >= pending.when ? pending.next : pending.old) : current;
        if (!r || t < r.started) return null;
        const pos = r.offset + t - r.started, b = barAt(r.meta, pos, manifest.sampleRate);
        return { id: r.id, bpm: r.meta.bpm, bar: b.bar, beat: b.beat, len: b.len, t: t - r.started, pos: pos };
      }
    };
  }
  if (typeof module === 'object' && module.exports) module.exports = { create: create, barDelay: barDelay, barAt: barAt, roundTrack: roundTrack, pickTrack: pickTrack, ROUND_TRACKS: ROUND_TRACKS };
  else root.I3MUSIC = create(root);
})(typeof window === 'undefined' ? null : window);
