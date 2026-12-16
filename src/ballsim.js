/* I-0003 game A v0.70.0 - the ball's run on the wheel as a small physics simulation (공 물리).
   Admin 2026-12-08: "룰렛위에서의 공이 더 자연스럽게 움직였으면 좋겠어 현재 인위적으로 튕기는거같아보이는게 크기에 실제
   물리적으로 자연스럽게 움직에게보였으면 좋겠어". Till v0.69 the ball followed made-up curves (each hop a fixed share as high as
   the one before, the deflectors' kicks as bumps on a line). Here it is simulated in fixed steps: it rolls round the outer wall
   while it is fast, slows by rolling friction and drag, leaves the wall and spirals down the apron keeping its angular momentum
   (so it speeds up as it comes in), strikes the diamonds (thrown up, out or in, losing speed), falls over the ledge into the
   turning pockets, rattles off the frets (some of the knock goes up: it hops, and may clear a fret into the next pocket),
   bounces on the floors and is dragged round with the head until it lies still. The cell is still core's draw: plan() throws
   the ball again and again with fresh random numbers till one run comes to rest in the drawn pocket at the right moment, and
   ui.js rollBall plays that run back. Looks only. No DOM: node can load it for tuning (module.exports).
   v0.71.0 (admin "물리가 너무쎈거같은데 공이좀 통통튕기는맛이있어야하는데 현재는 너무 무겁게 툭하고 떨어지고 있어"): a lighter,
   livelier ball. Weaker gravity (hops hang longer), springier floors, frets and track (a run of shrinking hops before it lies
   still, not one thud), frets that knock it up more, a floor that grips it less, and a gentler pull in from the lip.
   v0.72.0 (admin "좀더 고무나 플라스틱처럼 통통튕기는 느낌이면 좋겠어"): a rubber ball. The floors, track and fret tops give
   back most of the fall (floors 0.76-0.86), so it bounces on and on, each hop lower and quicker (통 통 통통통), and the frets
   send it back hard (it rattles between them); gravity a little snappier for the quickening beat. Each landing squashes it
   for a moment (S.sq: flat, then a little tall, then round; board3d.js drawBall), the rubber look.
   v0.73.0 (admin "중력이 올라가서 너무 빨리끝나는 감이있어 아슬아슬한 맛이있게 더 많이 튕기다가 천천히 멈췄으면"): gravity down
   again, floors a touch springier, a floor that grips less (it keeps wandering from pocket to pocket), a longer calm and glide
   at the end; with the 6.2 s spin (ui.js) it comes down earlier (0.46-0.62) and hops for about two seconds. plan() picks a
   run that goes over a fret into another pocket late in its hops (it nearly settles elsewhere).
   v0.74.0 (admin "조금만더 자연스럽게"): it swept back and forth over most of the head like a pinball (over about 18 frets,
   turning back 5 times). Three things that no real ball does are gone: a fret's top threw it straight up wherever it came
   down (now the round top throws it to its own side, the further off the middle the more sideways: it rolls off), the pull
   in to the band by the hub spun it up in the air (it sped up sideways mid-flight), and a fret sent it back at most of its
   speed (now a fifth at most; a fret's top rubs too, so it cannot skip from top to top). A landing now grips by how hard it
   comes down (a big drop catches the head's turn, a small hop barely), and the floors dish a little to each pocket's middle
   (it rocks there, so the glide at the end is short). It comes in over 4 or 5 pockets, then hops on in one, sometimes over
   a fret again, still for about two seconds; plan() skips a run over more than MAXC frets and also counts a late landing
   on a fret's top. The glide at the end kept the wrapped pocket, so the angle turned whole turns between two steps (a
   frame there showed the ball anywhere for a moment): it keeps its own count now. */
(function () {
  'use strict';
  const DT = 0.002;                    // s per step
  const GZ = 400;                     // board units / s^2 straight down (v0.70 620, v0.71 380, v0.72 520)
  // a landing's squash: how flat for its speed (at most SQ_MAX of the ball's height), how fast it fades and swings back
  const SQ_K = 1 / 220, SQ_MAX = 0.3, SQ_TAU = 0.05, SQ_PER = 0.14, SQ_END = 0.2;
  const EZ = [0.78, 0.1];              // the pocket floors give back this much of the fall, plus up to the second (v0.72 0.76 + 0.1)
  const STOP = 6;                      // a floor hop slower than this (units / s) is too small to see: it stops (v0.72 8)
  // the floor's grip: a landing takes off up to MU x the push it gets back up of the ball's speed past the head's turn (a
  // hard landing grips, a soft one slides; v0.73 kept 0.93 of it whatever the landing), rolling loses KR (per s, plus up
  // to the second) of it and KC rad / s^2 more, and the floor's dish pulls it to the pocket's middle (KD per s^2 per rad)
  const MU = 0.25, KR = [1.2, 0.8], KC = 0.4, KD = 30;
  // a fret: off its side the ball keeps FE of its speed past the head, back the other way (v0.73 0.5-0.75), and a fast one
  // is knocked up by FK of it (at most the third); off its round top it keeps FTE of its speed along the line between them
  const FE = [0.1, 0.25], FK = [0.18, 0.36, 55], FTE = 0.78;
  const CALM = 0.12, GLIDE = 0.4;      // s: still this long before it counts as at rest, then the glide to its pocket's middle
  const SMIN = 0.78;                   // a run at rest before this share of the spin is too soon
  const MAXC = 9;                      // a run over more frets than this is not shown
  const LATE = 0.45, EXTRA = 300;      // "late": over a fret after this share of its hops; more throws to look for one
  const SINK = 3, HOP = 3.2;           // as board3d.js: the pockets' floor under the lip, the ball's hop scale (ball radii)
  const FRET_H = 2.1, FRET_W = 0.55;   // as wheel3d.js: a fret's height over the floor and half width
  const DEF_W = 0.7, DEF_H = 0.75;     // as wheel3d.js deflector(): a diamond's half width across the track, its height
  const RAMP = 1.2;                    // as board3d.js drawFront: the ball's floor drops from the lip to the pockets over this
  // v0.71.0 the head's floors dish down to the band by the hub: a gentler pull there (was 400 / 24), and the ledge takes most
  // of its speed in as it drops over (VRIN): it comes in on its hops instead of slamming in from the lip
  const KP = 80, CP = 12, VRIN = 0.35;
  const TL = 0.16;                     // s: the throw from the pocket the ball lay in up onto the wall
  const BASE_MS = 6200;                // the spin's length the bowl's friction is set for (ui.js SPIN_MS; v0.72 5400)
  // shares of the spin: it comes down into the pockets between the first two, lies still by the third (and after SMIN), so
  // the stage's close-up and slow motion (ui.js, 0.6-0.93) catch its hops (v0.72 0.54, 0.72, 0.92)
  const LIM = [0.46, 0.62, 0.93];
  function sstep(a, b, x) { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function wrapPi(a) { a = (a + Math.PI) % (2 * Math.PI); if (a < 0) a += 2 * Math.PI; return a - Math.PI; }

  // one throw. o: the spin (plan); k: this throw's numbers; rnd: random 0..1; S: the sample arrays to fill.
  // Returns what happened, or null when it went wrong early (no time to rest, never reached the pockets)
  // the head's angle (rad) at every step and its speed (rad/s), worked out once per spin
  function rotorTable(o, N) {
    const RO = new Float64Array(N + 1), WR = new Float64Array(N + 1);
    for (let i = 0; i <= N; i++) RO[i] = o.rotor(i * DT * 1000) * Math.PI / 180;
    for (let i = 0; i <= N; i++) WR[i] = (RO[Math.min(N, i + 1)] - RO[Math.max(0, i - 1)]) / ((Math.min(N, i + 1) - Math.max(0, i - 1)) * DT);
    return { RO: RO, WR: WR };
  }
  function run(o, k, rnd, S, tab) {
    const T = o.ms / 1000, N = S.N, step = 2 * Math.PI / o.n, R = o.R, rb = R.ball;
    const U = function (a, b) { return a + (b - a) * rnd(); };
    tab = tab || rotorTable(o, N);
    const RO = tab.RO, WR = tab.WR;
    const floorZ = -SINK, fretTop = floorZ + FRET_H, CLR = 0.3;   // the ball clears a fret once its bottom is CLR under the top
    const vis = function (r) { return r >= R.lip ? 0 : r <= R.lip - RAMP ? floorZ : floorZ * (R.lip - r) / RAMP; };
    const ev = [], land = [];
    let lastTick = -99, impT = -1, impA = 0, lastC = -1;
    const chg = [], via = [], tops = [];   // when it went over a fret into another pocket; when it landed on a fret's top
    function sound(i, s) { if (s === 'tick') { if (i - lastTick < 16) return; lastTick = i; } ev.push([i, s]); }
    function impact(t, v) { const A = Math.min(SQ_MAX, Math.abs(v) * SQ_K); if (A > 0.03) { impT = t; impA = A; } }   // a landing at speed v
    // the throw (scripted): from rest it is flicked round and out onto the wall, leaving at speed w0
    const a0 = o.th0 * Math.PI / 180, NL = Math.round(TL / DT);
    for (let i = 0; i < NL && i < N; i++) {
      const q = i / NL;
      S.th[i] = a0 + k.w0 * TL * (q * q - q * q * q / 3);
      S.r[i] = o.r0 + (R.hi - o.r0) * (3 * q * q - 2 * q * q * q);
      S.lift[i] = 0.55 * Math.sin(Math.PI * q);
      S.sq[i] = 0;
    }
    let a = a0 + k.w0 * TL * 2 / 3, w = k.w0, r = R.hi, vr = 0, Z = 0, vz = 0;
    let zone = 0, tEnter = -1, tSettle = -1, calm = 0, defl = 0, pk = -1, cS = 0, dS = 0, rS = 0, frets = 0;
    const alpha = [];
    for (let d = 0; d < 8; d++) alpha.push((d + 0.5) * Math.PI / 4);
    for (let i = NL; i < N; i++) {
      const t = i * DT, ro = RO[i];
      if (tSettle < 0) {
        const wro = WR[i];
        if (zone === 0) {   // round the bowl: the wall, the track, the apron
          let ar, aw;
          if (Z > 0 || vz > 0) {   // in the air: straight on (no pull but its own swing out), falling
            vz -= GZ * DT; Z += vz * DT;
            if (Z <= 0) { if (vz < -22) sound(i, 'tick'); impact(t, vz); Z = 0; vz = -0.62 * vz; if (vz < 5) vz = 0; }   // skips on along the track (v0.71 0.42)
            ar = r * w * w; aw = -2 * vr * w / r;
          } else {   // rolling: friction and drag slow it; the bowl's slope pulls it in, steeper down the apron
            const vt = Math.abs(w) * r, pull = k.g * (1 + k.ap * sstep(R.lo, R.lo - 6, r));
            aw = -Math.sign(w) * (k.fa + k.fb * vt * vt) / r - 2 * vr * w / r;
            ar = r * w * w - pull - 5 * vr;
            if (rnd() < k.bump * DT) { vz = U(8, 18); sound(i, 'tick'); }   // a speck on the track: a tiny skip
          }
          vr += ar * DT; r += vr * DT;
          const w1 = w + aw * DT, ap = a;
          a += 0.5 * (w + w1) * DT; w = w1;
          if (r > R.hi) { r = R.hi; if (vr > 0) vr = -0.12 * vr; }
          if (Math.abs(r - R.dia) < rb + DEF_W && Z < DEF_H + 0.3) {
            for (let d = 0; d < 8; d++) {
              const p0 = wrapPi(ap - alpha[d]), p1 = wrapPi(a - alpha[d]);
              if (p0 * p1 > 0 || Math.abs(p0 - p1) > Math.PI) continue;
              const vt = Math.abs(w) * r;
              defl++;
              if (rnd() < 0.3) { w *= U(0.85, 0.95); vz = Math.max(vz, U(10, 26)); sound(i, 'tick'); }   // a glance
              else {
                w *= U(0.4, 0.75);
                vz = Math.max(vz, Math.min(64, U(0.14, 0.32) * vt));
                vr += U(-0.45, 0.6) * 0.12 * vt;
                sound(i, 'bounce');
              }
              break;
            }
          }
          if (r < R.lip - 0.6) {
            zone = 1; vr *= VRIN;
            if (tEnter < 0) { tEnter = t; if (k.lim && t < k.lim[0] * T) return null; }   // came down too soon: give up early
          }
          if (k.lim && tEnter < 0 && t > k.lim[1] * T) return null;   // still round the bowl too late
        } else {   // in the turning head: the pockets, their frets, the hub and the lip round them
          const air = Z > floorZ || vz > 0;
          let aw;
          const phi = a - ro, c = Math.round(phi / step), dlt = phi - c * step, dm = step / 2 - (rb + FRET_W) / r;
          const cc = ((c % o.n) + o.n) % o.n;
          if (cc !== lastC) { if (lastC >= 0) { chg.push(t); via.push(cc); } lastC = cc; }   // over a fret into the next pocket
          if (air) {
            vz -= GZ * DT;
            let Zn = Z + vz * DT;
            if (Z >= fretTop - CLR && Zn < fretTop - CLR && Math.abs(dlt) > dm) {   // down on a fret's top: up again, off to a side
              // the round top meets the round ball along the line between them: square on, it bounces up; off the middle,
              // it is thrown to its own side, more sideways and less up the further out (sn: sine of that line's lean)
              const sn = Math.min(1, Math.max(0, (step / 2 - Math.abs(dlt)) * r / (rb + FRET_W))), cs = Math.sqrt(1 - sn * sn);
              const nx = -Math.sign(dlt) * sn, vt = (w - wro) * r, vn = vt * nx + vz * cs;
              impact(t, vz); Zn = fretTop - CLR;
              if (vn < 0) {   // pushed back along that line; rubbing along the top takes off up to MU of that push
                const J = -(1 + FTE) * vn, vs = vt * cs - vz * nx, f = Math.sign(vs) * Math.min(Math.abs(vs), MU * J);
                w = wro + (vt + J * nx - f * cs) / r; vz = vz + J * cs + f * nx;
              }
              tops.push(t);
              sound(i, 'tick');
            }
            if (Zn <= floorZ) {   // on a pocket's floor: it bounces, the floor drags it toward the head's turn
              Zn = floorZ;
              if (vz < -20) sound(i, vz < -58 ? 'bounce' : 'tick');
              land.push([t, ((c % o.n) + o.n) % o.n]);
              impact(t, vz);
              const vin = -vz, dv = (w - wro) * r, cut = MU * (1 + k.ez) * vin;
              vz = -k.ez * vz; if (vz < STOP) vz = 0;   // rubber: hop after quicker, lower hop, till they are too small to see (v0.70 0.36-0.52 under 10, v0.71 0.56-0.70 under 5)
              w = wro + Math.sign(dv) * Math.max(0, Math.abs(dv) - cut) / r; vr *= 0.82;
            }
            Z = Zn;
            aw = 0;   // v0.74 straight on round the head (the pull in to the band is the floors' dish: no spin-up in the air)
          } else {   // rolling on the floor: dragged round with the head
            const dw = w - wro;
            aw = -k.kr * dw - (Math.abs(dw) > 0.05 ? KC * Math.sign(dw) : 0) - KD * dlt;
          }
          // across the head the floors dish down to the band by the hub where the ball lies (ui.js pocketR: clear of the cells'
          // numbers and dice), so it comes in from the lip as it falls, as the old drop did, and rattles in that band
          const ar = -KP * (r - R.rest(((c % o.n) + o.n) % o.n)) - CP * vr;
          vr += ar * DT; r += vr * DT;
          const w1 = w + aw * DT;
          a += 0.5 * (w + w1) * DT; w = w1;
          if (r < R.rim + rb) { r = R.rim + rb; if (vr < 0) vr = -0.4 * vr; }
          if (Z < -0.8 && r > R.lip - rb) { r -= 0.25 * (r - R.lip + rb); if (vr > 0) vr = -0.35 * vr; }   // the lip's wall, softly
          if (Z < fretTop - CLR) {   // a fret in the way
            const ph2 = a - ro, c2 = Math.round(ph2 / step), d2 = ph2 - c2 * step, dm2 = step / 2 - (rb + FRET_W) / r, wr = w - wro;
            if (Math.abs(d2) > dm2 && d2 * wr > 0) {
              const v = Math.abs(wr) * r;
              a = ro + c2 * step + Math.sign(d2) * dm2;
              w = wro - U(FE[0], FE[1]) * wr;   // springs back off the fret (v0.71 0.3-0.55)
              if (v > 25) vz = Math.max(vz, Math.min(FK[2], U(FK[0], FK[1]) * v));   // knocked up and over (v0.70 0.05-0.13 over 40, v0.71 at most 66)
              vr += (rnd() * 2 - 1) * 0.08 * v;
              frets++;
              sound(i, v > 150 ? 'bounce' : 'tick');
            }
          }
          if (Z <= floorZ + 1e-4 && vz === 0 && Math.abs(w - wro) < 0.25 && Math.abs(vr) < 4) {
            calm += DT;
            if (calm >= CALM) {
              tSettle = t;
              const ph3 = a - ro, c3 = Math.round(ph3 / step);
              pk = ((c3 % o.n) + o.n) % o.n; cS = c3; dS = ph3 - c3 * step; rS = r;
            }
          } else calm = 0;
        }
        if (tSettle < 0 && t > (k.lim ? k.lim[2] * T : T - 0.3)) return null;   // no time left to come to rest
      } else {   // at rest: it glides to the middle of its pocket and rides round with the head
        const q = Math.min(1, (t - tSettle) / GLIDE), e = 0.5 - 0.5 * Math.cos(Math.PI * q);
        a = ro + cS * step + dS * (1 - e);   // v0.74 its own count of pockets (pk wraps): no turn in the angle between two steps
        r = R.rest(pk) + (rS - R.rest(pk)) * (1 - e);
        Z = floorZ;
      }
      S.th[i] = a; S.r[i] = r;
      S.lift[i] = Math.max(0, Z - vis(r)) / (HOP * rb);
      const di = t - impT;   // the last landing's squash: flat, then a little tall, then round
      S.sq[i] = impT < 0 || di > SQ_END ? 0 : impA * Math.exp(-di / SQ_TAU) * Math.cos(2 * Math.PI * di / SQ_PER);
    }
    if (tSettle < 0) return null;
    return { tEnter: tEnter, tSettle: tSettle, pocket: pk, ev: ev, land: land, defl: defl, frets: frets, chg: chg, via: via, tops: tops };
  }

  // o: { n pockets, target (the drawn pocket), ms (the spin's length), rotor(t ms) -> the head's angle (deg, clockwise),
  //   th0, r0 (the ball's angle, deg, and radius now), R: { hi (the wall), lo (the track's foot), dia (the diamonds), lip,
  //   rim (the hub), ball (radius), rest(q) (where it lies in pocket q) }, hype, pays(q) (the cell pays) }, rnd optional.
  // Returns { at(t ms) -> { th (deg), r, lift, sq (squash: + flat, - tall) }, ev: [[t ms, 'bounce'|'tick']], tEnter,
  // tSettle (ms) } or null
  // the throw: its speed (sets when it comes down), the bowl's friction and slope, the floors' spring and grip, a little
  // different each time. A longer spin (ui.js: a bigger stage, a big win coming) is a slicker bowl: the ball keeps to the wall
  // longer and comes down at the same share of the spin; the hops and the rattle keep their own pace
  function throwK(ms, rnd) {
    const F = BASE_MS / ms;
    return { w0: -(27.5 + 9 * rnd()), g: 5600 * (0.94 + 0.12 * rnd()), fa: 30 * F * (0.8 + 0.4 * rnd()), fb: 5.6e-4 * F * (0.9 + 0.2 * rnd()),
      bump: 0.5 + 0.6 * rnd(), ez: EZ[0] + EZ[1] * rnd(), kr: KR[0] + KR[1] * rnd(), ap: 0.5 + 0.25 * rnd(), lim: LIM };
  }
  function plan(o, rnd) {
    rnd = rnd || Math.random;
    const T = o.ms / 1000, N = Math.ceil(T / DT) + 2;
    const mkS = function () { return { N: N, th: new Float64Array(N), r: new Float32Array(N), lift: new Float32Array(N), sq: new Float32Array(N) }; };
    let S = mkS(), keep = null;
    const want = o.hype && o.pays ? !!o.pays(o.target) : null, tab = rotorTable(o, N);
    // v0.73.0 (admin "아슬아슬한 맛이있게 더 많이 튕기다가 천천히 멈췄으면"): the best run goes over a fret into another pocket in
    // the later part of its hops (late: it nearly settles elsewhere, then hops on), and for a big win coming it also touches
    // down in a neighbour with the other outcome (near). v0.74.0: or it comes down on a fret's top late (it teeters, falls
    // back or over), and near counts hopping into such a neighbour after its first touchdown too. Score: over 2, a fret's
    // top 1, near 4; once one run fits, EXTRA more throws at most
    const top = want === null ? 2 : 6;
    let left = 900, best = -1;
    for (let tries = 0; tries < left; tries++) {
      const k = throwK(o.ms, rnd);
      const res = run(o, k, rnd, S, tab);
      if (!res || res.pocket !== o.target) continue;
      if (res.tSettle / T < SMIN || !res.defl) continue;
      if (res.chg.length > MAXC) continue;   // v0.74 a run round most of the head is a pinball, not a ball
      const lateT = res.tEnter + LATE * (res.tSettle - res.tEnter);
      const lateC = res.chg.some(function (c) { return c > lateT; }), lateTop = res.tops.some(function (c) { return c > lateT; });
      // a big win coming: a run that touches down in a neighbour with the other outcome on its way (so close / nearly got away)
      let near = false;
      const other = function (q) { const d = Math.min((q - o.target + o.n) % o.n, (o.target - q + o.n) % o.n); return q !== o.target && d <= 2 && !!o.pays(q) !== want; };
      if (want !== null) {
        const t1 = res.land.length ? res.land[0][0] : 1e9;
        res.land.forEach(function (l) { if (other(l[1])) near = true; });
        res.chg.forEach(function (c, j) { if (c > t1 && other(res.via[j])) near = true; });
      }
      const sc = (lateC ? 2 : lateTop ? 1 : 0) + (near ? 4 : 0);
      if (best < 0) left = Math.min(left, tries + EXTRA);   // the first good run
      if (sc > best) { best = sc; keep = { res: res, S: S, late: lateC || lateTop }; S = mkS(); }
      if (best >= top) break;
    }
    if (!keep) return null;
    const run1 = keep.res, Sx = keep.S, step = 360 / o.n, dtms = DT * 1000;
    // the unwrapped angle ends on the drawn pocket: o.rotor(ms) + target * step and whole turns; it is played back as is
    return {
      tEnter: run1.tEnter * 1000, tSettle: run1.tSettle * 1000, tHome: (run1.tSettle + GLIDE) * 1000, late: keep.late,
      ev: run1.ev.map(function (e) { return [e[0] * dtms, e[1]]; }),
      at: function (tms) {
        const x = Math.max(0, Math.min(N - 1.001, tms / dtms)), i = Math.floor(x), f = x - i;
        const th = (Sx.th[i] + (Sx.th[i + 1] - Sx.th[i]) * f) * 180 / Math.PI;
        return { th: th, r: Sx.r[i] + (Sx.r[i + 1] - Sx.r[i]) * f, lift: Sx.lift[i] + (Sx.lift[i + 1] - Sx.lift[i]) * f,
          sq: Sx.sq[i] + (Sx.sq[i + 1] - Sx.sq[i]) * f };
      },
      step: step
    };
  }
  const api = { plan: plan, run: run, throwK: throwK, DT: DT, RAMP: RAMP, LIM: LIM, SMIN: SMIN };
  if (typeof window !== 'undefined') window.I3BALL = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})();
