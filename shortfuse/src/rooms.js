'use strict';
/* Whole rooms, built once and used by any job that needs one, and the cable runs that cross them.
   A run is a line through the room: up one wall, over the joists, down the next. You swipe the way the cable is going
   and the camera swings to face whatever it is running on. Inches. Floor is y 0, the back wall faces you at z 0,
   the left wall is x 0. Studs sit behind those faces. */
const ROOMS = (() => {
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], sub = (a, b) => add(a, b, -1), len = a => hyp(a[0], a[1], a[2]), uni = a => { const l = len(a) || 1; return a.map(v => v / l); }, mix3 = (a, b, t) => a.map((v, i) => mix(v, b[i], t));
  const PINE = ['#cda36b', '#c59a60', '#d2ab74'], w = (p, i, ...a) => p.box(...a, PINE[(i * 7 + 3) % 3], 'wood', { b: .07 });

  /* ---------- the rooms ---------- */
  /* open framing: two walls in a corner and the joists overhead. skip(x) leaves out the studs where a window goes */
  function framing(p, W, D, o = {}) {
    if (!o.low) p.box(W / 2, -1, D / 2, W + 60, 1, D + 60, '#a2937a', 'osb', { b: .01 }); p.box(W / 2, 0, -4, W + 60, 97, .5, '#8d7f68', 'osb', { b: .01 }); p.box(-4, 0, D / 2, .5, 97, D + 60, '#8d7f68', 'osb', { b: .01 }); p.box(W / 2, 105.5, D / 2, W + 60, .8, D + 60, '#b5a587', 'osb', { b: .01 });
    for (const y of [0, 93, 94.5]) { p.box(W / 2, y, -1.75, W + 10, 1.5, 3.5, PINE[0], 'wood', { b: .05 }); p.box(-1.75, y, D / 2 + 3, 3.5, 1.5, D + 10, PINE[1], 'wood', { b: .05 }); }
    for (let i = 0; i * 16 <= W + 16; i++) { const x = i * 16; if (!(o.win && x > o.win[0] && x < o.win[1])) w(p, i, x, 1.5, -1.75, 1.5, 91.5, 3.5); p.box(x, 96, D / 2, 1.5, 9.25, D + 30, PINE[i % 3], 'wood', { b: .06 }); }
    for (let i = 1; i * 16 <= D + 16; i++) w(p, i + 1, -1.75, 1.5, i * 16, 3.5, 91.5, 1.5);
    if (o.win) { const [a, b] = o.win, m = (a + b) / 2, l = b - a; for (const x of [a, b]) { w(p, 2, x, 1.5, -1.75, 1.5, 91.5, 3.5); } p.box(m, 80, -1.75, l, 9.25, 3.4, PINE[2], 'wood', { b: .06 }); p.box(m, 40, -1.75, l, 1.5, 3.5, PINE[0], 'wood', { b: .05 }); p.box(m, 42, -3.2, l - 1, 37.5, .9, '#cfe6f2', 'lamp', { e: .55 }); p.box(m, 42, -2.4, 1.4, 37.5, 1, '#f1eee4'); p.box(m, 60, -2.4, l - 1, 1.6, 1, '#f1eee4'); for (let x = a + 16; x < b - 4; x += 16) w(p, 1, x, 1.5, -1.75, 1.5, 38.5, 3.5); }
  }
  const pvc = (p, a, b, r = 1.1) => p.run(a, b, r, '#ecebe4', 'plain'), bucket = (p, x, z) => { p.rod(x, 0, z, 5.6, 14, '#e8792c', 'plain', { g: .4, b: .3 }); p.rod(x, 13.6, z, 5, .6, '#3a2b1b', 'dirt'); };
  const spool = (p, x, z, c) => { p.push(x, 5.2, z, { rz: Math.PI / 2, ry: .5 }); p.rod(0, -4, 0, 6.6, .5, '#c9b48a', 'wood'); p.rod(0, 4, 0, 6.6, .5, '#c9b48a', 'wood'); for (let i = 0; i < 9; i++) p.rod(0, -3.3 + i * .8, 0, 5 + (i % 2) * .16, .78, c, 'plain', { b: .3 }); p.pop(); };
  const SETS = {
    kitchen(p, low) { framing(p, 128, 96, { win: [30, 66], low }); pvc(p, [48, 14, -1.75], [48, 24, -1.75], 1); pvc(p, [48, 14, -1.75], [48, 0, -1.75], 1); for (const x of [44, 52]) p.run([x, 20, 1.5], [x, 0, -1.75], .4, x < 50 ? '#c8352b' : '#2f66bd', 'plain'); /* where the stove goes */ for (const [x, z, a, b] of [[80, 13, .8, 26], [110, 13, .8, 26], [95, 26, 30, .8]]) p.box(x, .02, z, a, .05, b, '#2f6fd0', 'plain'); bucket(p, 116, 60); spool(p, 14, 74, '#1b1c1f'); },
    laundry(p) { framing(p, 112, 88); p.box(72, 40, -1, 11, 8, 2.6, '#f1efe8', 'plain', { b: .2 }); p.box(72, 41, .5, 9, 6, .3, '#c7ccca'); for (const x of [69.5, 74.5]) p.rod(x, 42, .9, .8, 2.4, x < 72 ? '#c8352b' : '#2f66bd', 'metal'); pvc(p, [72, 40, -1.75], [72, 0, -1.75], 1); p.push(100, 7, -1.4, { rx: Math.PI / 2 }).rod(0, 0, 0, 2.4, 3, '#c3c9cc', 'metal').pop(); bucket(p, 24, 60); spool(p, 20, 40, '#e2792a'); },
    cellar(p) {
      const W = 128, D = 96; p.box(W / 2, -1, D / 2, W + 60, 1, D + 60, '#8e8f8b', 'conc', { b: .01 }); p.box(W / 2, 0, -4, W + 60, 84, 8, '#a9aaa4', 'conc', { b: .01 }); p.box(-4, 0, D / 2, 8, 84, D + 60, '#a2a39d', 'conc', { b: .01 }); for (let y = 8; y < 84; y += 8) { p.box(W / 2, y - .15, .02, W + 40, .3, .06, '#7f807b'); p.box(.02, y - .15, D / 2, .06, .3, D + 40, '#7f807b'); for (let x = (y / 8 % 2) * 8; x < W; x += 16) p.box(x, y - 8, .02, .3, 8, .06, '#7f807b'); for (let z = (y / 8 % 2) * 8; z < D; z += 16) p.box(.02, y - 8, z, .06, 8, .3, '#7f807b'); }
      p.box(W / 2, 84, -3, W + 40, 1.5, 5.5, '#7f9a6c', 'wood', { b: .05 }); p.box(-3, 84, D / 2, 5.5, 1.5, D + 40, '#7f9a6c', 'wood', { b: .05 }); p.box(W / 2, 94.8, D / 2, W + 60, .8, D + 60, '#b5a587', 'osb', { b: .01 }); for (let i = 0; i * 16 <= W + 16; i++) p.box(i * 16, 85.5, D / 2, 1.5, 9.25, D + 30, PINE[i % 3], 'wood', { b: .06 });
      p.box(.9, 30, 60, 1.4, 46, 24, '#b99a6a', 'osb'); p.box(3.2, 36, 60, 3.6, 30, 14.4, '#9aa0a3', 'metal', { b: .15 }); p.box(5.1, 37, 60, .3, 28, 12.6, '#aab0b3', 'metal', { b: .1 });
      p.rod(104, 2, 16, 10, 50, '#e6e8e4', 'plain', { b: 1.2, g: .5 }); p.rod(104, 0, 16, 10.4, 2, '#5a5f60', 'metal'); for (const x of [100, 108]) p.run([x, 52, 16], [x, 84, 16], .5, '#c67a3e', 'metal'); p.box(104, 34, 26, 5, 8, .4, '#c9ced0', 'metal', { b: .1 }); p.box(104, 12, 26, 5, 8, .4, '#c9ced0', 'metal', { b: .1 }); bucket(p, 40, 40);
    },
  };
  /* two floors at once, cut open: the cellar with the kitchen sitting on it */
  const UP = 95.6; SETS.both = p => { SETS.cellar(p); p.push(0, UP, 0); SETS.kitchen(p, 1); p.pop(); };
  /* ---------- the runs ---------- n: which way the surface under each leg faces. from: a nudge to where the camera stands.
     end: turn of the last foot of cable, so the staple knows which way the wood is */
  const RUNS = {
    range: { set: 'both', pts: [[3, 64, 60], [3, 89.5, 60], [94.9, 89.5, 60], [94.9, 89.5, -1.75], [94.9, UP + 9, -1.75]], n: [[1, 0, 0], [0, -1, 0], [0, -1, 0], [0, 0, 1]], from: [0, 0, [-.8, 0, .1], [-.7, .35, 0]], r: .36, c: '#1b1c1f', clamp: 1, under: 1, max: 12, say: ['Out of the panel', 'Through the joists', 'Along the joist', 'Up through the floor'], hole: .62, pic: { t: [60, UP + 46, 0], yaw: .3, pitch: .12, d: 250 }, fin: { t: [58, 88, 10], yaw: .3, pitch: .1, d: 560 } },
    dryer: { set: 'laundry', pts: [[-1.75, -6, 31], [-1.75, 100.5, 31], [46.9, 100.5, 31], [46.9, 100.5, -1.75], [46.9, 36, -1.75]], n: [[1, 0, 0], [0, -1, 0], [0, -1, 0], [0, 0, 1]], from: [0, 0, 0, [-.75, .5, 0]], r: .29, c: '#e2792a', wood: 1, box: 'metal', max: 12, say: ['Up the wall', 'Over the joists', 'Out to the wall', 'Down to the box'], hole: .5, start: 24, pic: { t: [54, 48, 0], yaw: .36, pitch: .12, d: 250 }, fin: { t: [52, 50, 10], yaw: .42, pitch: .16, d: 330 } },
    tank: { set: 'cellar', pts: [[3, 64, 60], [3, 89.5, 60], [94.95, 89.5, 60], [94.95, 89.5, 27]], n: [[1, 0, 0], [0, -1, 0], [0, -1, 0]], from: [0, 0, [-.8, 0, .1]], r: .24, c: '#e2792a', wood: 1, box: 'metal', rx: 1, max: 12, say: ['Out of the panel', 'Through the joists', 'Along the joist'], hole: .45, pic: { t: [62, 48, 0], yaw: .3, pitch: -.02, d: 250 }, fin: { t: [62, 44, 10], yaw: .3, pitch: -.02, d: 330 } },
  };
  /* turn corners into bends and mark off the length */
  function trace(o) {
    const P1 = o.pts, R = 5, out = [], put = (q, i) => { const a = out[out.length - 1]; out.push({ p: q, l: a ? a.l + len(sub(q, a.p)) : 0, i }); };
    for (let i = 0; i < P1.length - 1; i++) { const a = P1[i], b = P1[i + 1], d = uni(sub(b, a)), L = len(sub(b, a)), s = i ? R : 0, e = i < P1.length - 2 ? L - R : L; for (let l = s; l < e; l += 1.5) put(add(a, d, l), i); put(add(a, d, e), i); if (i < P1.length - 2) { const f = uni(sub(P1[i + 2], b)), A = add(b, d, -R), B = add(b, f, R); for (let k = 1; k < 7; k++) { const t = k / 7, u = 1 - t; put([0, 1, 2].map(j => u * u * A[j] + 2 * u * t * b[j] + t * t * B[j]), t < .5 ? i : i + 1); } } }
    return out;
  }
  let kit = null;
  function make(s, o0, lv = 0) {
    const S = s, o = RUNS[o0.run], way = o.way || (o.way = trace(o)), END = way[way.length - 1].l, GAIN = END / 1700; if (MINI.ok) kit = kit || new MINI.Kit();
    S.verb = 'run'; S.v3 = 1; S.p = 0; S.len = o.start || 7; S.vel = 0; S.st = 'pull'; S.wait = .3; S.leg = 0; S.sw = 1.2; S.hits = 0; S.swing = 0; S.sag = 1; S.pins = []; S.up = () => { };
    const at = l => { l = clamp(l, 0, END); let a = 0, b = way.length - 1; while (b - a > 1) { const m = a + b >> 1; if (way[m].l <= l) a = m; else b = m; } const A = way[a], B = way[b], t = (l - A.l) / ((B.l - A.l) || 1); return { p: mix3(A.p, B.p, clamp(t, 0, 1)), i: t < .5 ? A.i : B.i, d: uni(sub(B.p, A.p)) }; };
    /* where the camera stands for a spot on the line: off the surface, a little behind the pull */
    const stand = l => { const q = at(l); let v = [0, 0, 0]; for (const k of [-6, 0, 7, 14]) { const e = at(l + k), f = o.from[e.i] || [0, 0, 0]; v = add(add(add(v, o.n[e.i]), e.d, -.5), f, .9); } v = uni(v); return { t: add(q.p, q.d, 3), yaw: Math.atan2(v[0], v[2]), pitch: Math.asin(clamp(v[1], -.96, .96)), d: S.st === 'staple' ? 50 : 82 }; };
    const E1 = at(END), goal = o.max - 1, stY = () => S.set || goal - 2 + Math.sin(S.sw) * 5.4; const f0 = stand(S.len); S.cam = { ...f0, d: 130, pitch: f0.pitch * .3 + .06 };
    S.eye = { ready: () => S.wait <= 0, st: () => S.st, y: stY, goal, way: () => S.dir || [0, -1] };
    S.down = () => { if (S.end || S.wait > 0 || S.st !== 'staple') return; S.swing = 1; if (!S.set) { const q = stY(); if (q > goal) { snd.thud(.4); kick(3); say('Too far from the box', 195, H * .3, RED); return; } S.set = Math.max(2.6, q); snd.click(); buzz(8); return; } S.hits++; snd.thud(.9); snd.click(.6 + S.hits * .3); kick(5); buzz(16); if (S.hits >= 2) { S.st = 'done'; S.wait = .55; S.p = 1; snd.pop(1.2); } };
    /* any swipe that goes the way the cable is headed on the glass */
    S.move = () => { if (S.st !== 'pull' || S.wait > 0 || !S.dir) return; const d = Math.min(46, P.dx * S.dir[0] + P.dy * S.dir[1]); if (d > .6 * Math.min(46, hyp(P.dx, P.dy))) { S.vel = Math.min(420, Math.max(S.vel, d * 9)); go1(d * GAIN); } };
    function go1(d) { const was = S.len, a = at(was); S.len = Math.min(END, was + d); const b = at(S.len); if (Math.floor(was / 4) !== Math.floor(S.len / 4)) { snd.scrape(800 + S.len * 2.4, .1); buzz(3); }
      if (b.i !== a.i) { S.leg = b.i; snd.whoosh(); snd.pop(.9 + b.i * .15); buzz(14); } const q = u => Math.floor((u[0] + .1) / 16); if (Math.abs(a.d[0]) > .8 && q(a.p) !== q(b.p)) { snd.pop(1 + q(b.p) * .05); buzz(9); kick(1.5); }
      else if (Math.abs(b.d[0]) < .5 && Math.floor(was / 38) !== Math.floor(S.len / 38) && END - S.len > 26 && S.len > 22) { S.pins.push(S.len - 4); snd.thud(.5); snd.click(1.3); buzz(10); kick(2); }
      if (S.len >= END && S.st === 'pull') { S.st = o.clamp ? 'done' : 'staple'; S.wait = o.clamp ? .6 : .3; if (o.clamp) { S.p = 1; snd.clang(); } S.vel = 0; snd.thud(1); snd.pop(.7); kick(6); say('In the box', 195, H * .3, AMB); } }
    S.tick = dt => {
      S.wait = Math.max(0, S.wait - dt); S.swing = Math.max(0, S.swing - dt * 6); if (S.st === 'staple' && !S.set) S.sw += dt * (3.6 + lv * .7); if (S.st === 'pull' && S.vel > 1) { go1(S.vel * dt * GAIN); S.vel *= Math.exp(-dt * 4.5); } if (S.st === 'done' && !S.wait && !S.end) win();
      S.sag += ((S.st === 'pull' ? 1 : .1) - S.sag) * (1 - Math.exp(-dt * 9)); S.p = S.st === 'done' ? 1 : S.len / END * .85 + S.hits * .07;
      const f = S.end || S.st === 'done' ? S.wait > .25 ? { ...stand(END - 2), d: 60 } : o.fin : S.st === 'staple' ? { ...stand(END - 5), t: add(E1.p, E1.d, -6) } : stand(S.len), e = 1 - Math.exp(-dt * 5.2), dy = ((f.yaw - S.cam.yaw + Math.PI) % T + T) % T - Math.PI; if (S.age > .1) { S.cam.t = mix3(S.cam.t, f.t, 1 - Math.exp(-dt * 8)); S.cam.yaw += dy * e; S.cam.pitch = mix(S.cam.pitch, f.pitch, e); S.cam.d = mix(S.cam.d, f.d, e); const far = clamp((S.cam.d - 130) / 90, 0, 1); S.cam.n = mix(S.cam.d - 34, S.cam.d - 170, far); S.cam.f = S.cam.d + mix(90, 220, far); }
      if (S.age > s.d.t && !S.end) { s.why = 'Still pulling. The boarders are here.'; lose(); }
    };
    function build(p) {
      p.reset(); SETS[o.set](p); const L = Math.min(END, S.len), near = S.st === 'done' ? 0 : Math.max(0, L - 260); /* holes it goes through */
      for (let k = 0; k < o.pts.length - 1; k++) { const a = o.pts[k], b = o.pts[k + 1], d = uni(sub(b, a)); if (d[0] > .9) for (let x = Math.ceil(a[0] / 16) * 16; x < b[0]; x += 16) p.rod(x, a[1], a[2], o.hole, 1.54, '#140d07', 'plain', { rz: Math.PI / 2 }); else if (Math.abs(d[1]) > .9 && o.set !== 'cellar') { p.rod(a[0], 93.75, a[2], o.hole, 4.7, '#140d07', 'plain'); if (d[1] > 0) p.rod(a[0], -.2, a[2], o.hole, 1.74, '#140d07', 'plain'); } }
      const pt = l => { const q = at(l), x = q.p; if (Math.abs(q.d[0]) > .9) { const u = ((x[0] / 16) % 1 + 1) % 1; return [x[0], x[1] - S.sag * 4 * u * (1 - u), x[2]]; } return x; }; let a = pt(near); for (let l = near + 2; !S.none && l < L + 2; l += 2) { const b = pt(Math.min(l, L)); p.run(a, b, o.r, o.c, 'plain'); p.ball(...b, o.r, o.c, 'plain'); a = b; }
      if (S.st === 'pull') { const q = at(L); for (const [i, c] of ['#1d1f22', '#c8291f', '#f1efe8', '#d97a3e'].entries()) { const h = i * T / 4, sd = [Math.cos(h) * .15, Math.sin(h) * .15, Math.sin(h + 1) * .15]; p.run(add(a, sd), add(add(a, sd, 2), q.d, 1.8), .09, c, i === 3 ? 'metal' : 'plain'); } }
      for (const l of S.pins) { const q = at(l), v = Math.abs(q.d[1]) > .7; p.box(q.p[0], q.p[1] - (v ? .15 : .5), q.p[2], v ? 1.3 : .9, v ? .3 : 1, .5, '#f3f1ea', 'plain', { b: .06 }); }
      p.push(...E1.p, { rx: o.rx ? Math.PI / 2 : 0, rz: o.under ? Math.PI : 0 }); { const c = '#a7adb0'; p.box(-1.5, -4.2, .3, 4.4, 4.4, .12, c, 'metal'); for (const u of [-3.7, .7]) p.box(u, -4.2, 1.4, .12, 4.4, 2.2, c, 'metal', { b: .03 }); for (const y of [-4.2, .1]) p.box(-1.5, y, 1.4, 4.4, .12, 2.2, c, 'metal', { b: .03 }); p.rod(0, .1, .4, o.r + .3, .5, '#8d959a', 'metal'); }
      if (S.st === 'staple' || S.st === 'done' && !o.clamp && !S.none) { const y = stY(), h = S.set ? .7 - S.hits * .34 : 1.4; p.push(o.r, 0, 0); if (!S.set) p.box(-.02, goal, 0, .05, .14, 3.3, '#d2372c'); WALL.staple(p, y, h + o.r, o.r + .14); if (S.st === 'staple') WALL.hammer(p, y, h + o.r * 1.4, S.swing); p.pop(); } p.pop();
      p.lamp(60, 70, 60, 46, [1, .93, .82]);
    }
    S.draw = () => {
      if (!MINI.ok) { bg('#c59a60'); txt('This one needs a newer browser', 195, H / 2, 22); return; } kit.pile.reset(); build(kit.pile); kit.load(); const main = g.canvas === cv, c = MINI.cv; if (!main) { c.width = g.canvas.width * 1.5; c.height = c.width * H / (W + OX * 2); }
      MINI.render({ cam: S.cam, sun: .5, sunUp: .5, items: [{ kit }], R: 90, mid: [60, 48, 40], tex: .3, ao: [.12, .34], deep: 120, blur: .005, focus: S.cam.d, back: ['#cfd8dc', '#aeb9bd'], shadow: 0 });
      const q = at(S.len), a = MINI.spot(...q.p), b = MINI.spot(...add(q.p, q.d, 6)), l = hyp(b[0] - a[0], b[1] - a[1]); if (l > 6) { const u = [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; S.dir = S.dir ? (v => { const z = hyp(...v) || 1; return [v[0] / z, v[1] / z]; })([mix(S.dir[0], u[0], .3), mix(S.dir[1], u[1], .3)]) : u; }
      if (main) g.clearRect(-OX - 9, -9, W + OX * 2 + 18, H + 18); else g.drawImage(c, -OX, 0, W + OX * 2, H); if (S.end || S.wait > 0) return;
      if (S.st === 'pull' && S.vel < 60 && S.dir) { const u = (time * 1.3) % 1, x = 195 + S.dir[0] * (u * 130 - 65), y = H * .66 + S.dir[1] * (u * 130 - 65); g.globalAlpha = 1 - u; arrow(x, y, Math.atan2(S.dir[1], S.dir[0]), 1.3); g.globalAlpha = 1; }
    };
    S.say = () => S.st === 'pull' ? o.say[S.leg] : S.st === 'staple' ? S.set ? 'Drive it' : `Staple it within ${o.max} inches` : ''; S.todo = () => ({ k: S.st + (S.st === 'pull' ? S.leg : '') });
  }
  /* the room as a picture for the dollhouse. f: how much of the cable is in */
  function still(run, f) { const s = { d: { t: 99 }, age: 0 }; make(s, { run }); const o = RUNS[run]; s.len = f > 0 ? 1e4 : 0; s.none = !(f > 0); s.st = 'done'; s.hits = 2; s.set = 6; s.sag = .1; s.end = 'still'; s.cam = { ...o.pic, n: o.pic.d - 120, f: o.pic.d + 220 }; s.draw(); MINI.size(); }
  return { make, still, SETS, RUNS };
})();
V.run3 = run => (s, lv) => ROOMS.make(s, { run }, lv);
