'use strict';
/* Wire nuts, done the way hands do them. The nut turns about its own length, the copper inside turns with it, and the
   jackets below wrap round each other as it bites. Only like goes to like: one color to a nut.
   Stages: twist (lineman's on the tips, when o asks for it), snip, push it on, roll it tight, then one tug.
   The camera goes from splice to splice. Inches. Each splice has its own frame: y runs from the skirt to the closed end. */
const SPLICE = (() => {
  const RJ = .088, RC = .05, PITCH = .46, TOP = .66, m = {}; let kit = null;
  const cut = () => { if (m.ok) return; m.ok = 1; const nut = tip => MINI.lathe([[.2, .4], [.26, .05], [.3, 0], [.345, .03], [.352, .22], [.315, .27], [.305, .3, .05], [.275, .62, .07], [.235, .98, .07], [.2, 1.06], ...tip], 14); m.nut = nut([[.13, 1.1], [0, 1.1]]); m.open = nut([[.14, 1.1], [.09, 1.09], [.075, .9]]); m.wing = MINI.extrude([[.2, -.1], [.47, -.13], [.52, -.2, .5, -.34], [.42, -.62], [.3, -.86, .2, -.88]], .11, .05); };
  const add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], put = (M, x, y, z) => [M[0] * x + M[1] * y + M[2] * z + M[3], M[4] * x + M[5] * y + M[6] * z + M[7], M[8] * x + M[9] * y + M[10] * z + M[11]];
  /* the places. joints: at, down (closed end hangs down), lean toward you, nut color, pre: pliers first, turns, wires: [color, root, way it leaves the root, bare, thin] */
  const BL = '#1d1f22', WH = '#f1efe8', CU = '', GOLD = '#d9a441';
  const SETS = {
    box: { cam: { pitch: .3 }, joints: [
      { n: 'grounds', at: [-.62, 1.0, 2.5], lean: .42, nut: '#2f9e4d', tail: 1, turns: 2.6, wires: [[CU, [-.75, 1.1, -2.2], [0, -.2, 1]], [CU, [-.3, 1.1, -2.2], [0, -.2, 1]], [CU, [-.75, -1.2, -2.2], [0, .2, 1]]] },
      { n: 'whites', at: [.68, .75, 2.7], lean: .42, nut: '#d8322a', pre: 1, turns: 2.6, wires: [[WH, [.35, 1.1, -2.2], [0, -.2, 1]], [WH, [.8, 1.1, -2.2], [0, -.2, 1]], [WH, [.55, -1.2, -2.2], [0, .2, 1]]] }] },
    light: { cam: { pitch: -.16 }, joints: [
      { n: 'ground', at: [-1.45, .1, .9], down: 1, lean: .3, nut: '#2f9e4d', turns: 2.7, wires: [[CU, [-.7, 3.6, .45], [-.2, -1, .3]], [CU, [-.6, -2.9, 0], [-.3, 1, .2], 1]] },
      { n: 'white', at: [0, -.1, 1.2], down: 1, lean: .3, nut: '#efb61f', turns: 2.7, wires: [[WH, [-.1, 3.6, .45], [0, -1, .3]], [WH, [.35, -2.9, 0], [.3, 1, .2], 1]] },
      { n: 'black', at: [1.45, .1, .9], down: 1, lean: .3, nut: '#efb61f', turns: 2.7, wires: [[BL, [.6, 3.6, .45], [.2, -1, .3]], [BL, [.75, -2.9, 0], [.35, 1, .2], 1]] }] },
    heater: { cam: { pitch: .3 }, joints: [
      { n: 'first leg', at: [-.85, .3, 1.3], lean: .4, nut: '#efb61f', turns: 3, wires: [[BL, [-3.4, -.9, -.2], [1, -.1, .4]], [BL, [2.6, -1.3, -.2], [-1, .1, .5], 1]] },
      { n: 'second leg', at: [.75, .5, 1.5], lean: .4, nut: '#efb61f', turns: 3, wires: [[WH, [-3.4, -1.25, -.1], [1, 0, .5], 0, 'tape'], [BL, [2.6, -.8, -.2], [-1, 0, .5], 1]] }] },
  };
  function make(s, o) {
    const S = s, Q = SETS[o.set]; if (MINI.ok) { cut(); kit = kit || new MINI.Kit(); }
    S.verb = 'splice'; S.v3 = 1; S.p = 0; S.i = 0; S.bits = []; S.kickd = 0;
    S.J = Q.joints.map(j => ({ ...j, k: 0, a: 0, on: 0, tug: 0, snip: j.pre ? 0 : 1, y: 3.4, sg: j.down ? 1 : -1, M: MINI.xf ? MINI.xf(...j.at, { rx: j.down ? -j.lean : j.lean, rz: j.down ? Math.PI : 0 }) : null }));
    const J = () => S.J[Math.min(S.i, S.J.length - 1)]; S.st = J().pre ? 'twist' : 'push'; S.wait = .3; S.cam = { t: [J().at[0], J().at[1], 1], d: 30, yaw: -.35, pitch: Q.cam.pitch }; S.swing = 0; let tick = 0, wrong = 0;
    const perIn = () => H / (2 * S.cam.d * Math.tan(MINI.FOV / 2)); /* stage units to an inch, at the work */
    S.eye = { st: () => S.st, sg: () => J().sg, ready: () => S.wait <= 0 };
    const go = (st, w = .2) => { S.st = st; S.wait = w; wrong = 0; }, burr = (n, c) => { const q = put(J().M, 0, TOP, 0); for (let i = 0; i < n; i++) S.bits.push({ p: q.slice(), v: [rnd(-3, 3), rnd(1, 5), rnd(0, 4)], a: rnd(0, 6), c, t: 0, l: .06 }); };
    /* ---------- hands ---------- */
    /* rolling it: the near face goes where the finger goes. That is clockwise seen from the closed end, whichever way the nut points. Sliding back is just a new grip */
    function roll(d, r, max) { const j = J(), q = d * j.sg; if (q <= 0) { wrong -= q; if (wrong > 90) { wrong = 0; nudge('Other way. Clockwise', 195, H * .3); } return 0; } wrong = 0; const left = 1 - j.a / (T * max), grip = 1.5 * (.55 + .45 * Math.min(1, left * 2.4)), a = Math.min(T * max - j.a, q / perIn() / r * grip); j.a += a; tick += a; if (tick > .42) { tick = 0; const u = j.a / (T * max); snd.tick(1.1 - u * .5); burst(900 - u * 400, 2, .04, .1 + u * .22); buzz(3 + u * 7); } return a; }
    S.down = () => { if (S.end || S.wait > 0) return; if (S.st === 'snip') { S.swing = 1; S.wait = .1; S.st = 'cutting'; } };
    S.move = () => { if (!P.down || S.end || S.wait > 0) return; const j = J(), up = j.down ? 1 : -1, dx = clamp(P.dx, -60, 60), dy = clamp(P.dy, -60, 60);
      if (S.st === 'twist') { roll(dx, .62, 2); if (j.a >= T * 2 - .001) { j.pt = 2; j.a = 0; snd.click(.8); kick(3); buzz(14); go('snip', .3); } }
      else if (S.st === 'push') { const d = -dy * up; if (d <= 0) return; const was = j.on; j.on = Math.min(1, j.on + d / 105); if (Math.floor(was * 5) !== Math.floor(j.on * 5)) snd.scrape(700 + j.on * 500, .12); if (j.on >= 1) { snd.thud(.6); snd.click(.8); kick(2); buzz(10); go('roll', 0); } }
      else if (S.st === 'roll') { roll(dx, .4, j.turns); if (j.a >= T * j.turns - .001) { snd.thud(.9); snd.click(.6); kick(5); buzz(22); const q = MINI.vp ? MINI.spot(...put(j.M, 0, .3, 0)) : [195, H / 2]; wave1(q[0], q[1], 100, AMB); say(pick(['Tight', 'That is on there', 'Snug']), 195, H * .28, AMB); go('tug', .28); } }
      else if (S.st === 'tug') { const d = dy * up; if (d > 0) j.tug = Math.min(1, j.tug + d / 70); if (j.tug >= 1 && !j.ok) held1(); } };
    function held1() { const j = J(); j.ok = 1; S.kickd = 1; snd.thud(1); snd.pop(.7); kick(4); buzz(16); if (S.i >= S.J.length - 1) { S.st = 'done'; S.wait = .5; S.p = 1; } else { S.i++; snd.whoosh(); go(J().pre ? 'twist' : 'push', .34); } }
    S.up = () => { wrong = 0; };
    S.tick = dt => {
      S.wait = Math.max(0, S.wait - dt); S.swing = Math.max(0, S.swing - dt * 5); const j = J();
      if (S.st === 'cutting' && !S.wait) { j.snip = 1; snd.snip(); kick(4); burr(j.wires.length, '#d97a3e'); S.bits.push({ p: put(j.M, 0, TOP + .25, 0), v: [2.5, 5, 3], a: 0, c: '#d97a3e', t: 0, l: .42 }); go('push', .32); }
      for (const q of S.J) { const ty = q.on >= 1 ? mix(.4, 0, Math.min(1, q.a / T / 1.3)) : mix(q.tail ? 3 : 2.1, .4, q.on); q.y += ((q === j || q.on ? ty : 7) - q.y) * (1 - Math.exp(-dt * (q.on ? 24 : 9))); if (!(P.down && q === j) || q.ok) q.tug += (0 - q.tug) * (1 - Math.exp(-dt * 13)); }
      if (S.st === 'push' && !P.down && j.on < 1) j.on = Math.max(0, j.on - dt * 1.5);
      if (S.st === 'done' && !S.wait && !S.end) win();
      const part = q => (q.pre ? (q.pt ? .3 : q.a / T / 2 * .25) : 0) * (q === j || q.pt ? 1 : 0) + (q.pre ? .7 : 1) * (q.on * .2 + (q.on >= 1 ? q.a / T / q.turns * .7 : 0) + (q.ok ? .1 : 0)); if (S.st !== 'done') S.p = Math.min(.99, S.J.reduce((a, q) => a + part(q), 0) / S.J.length);
      const e = 1 - Math.exp(-dt * 6), f = view(j); S.cam.t = S.cam.t.map((v, i) => mix(v, f.t[i], e)); for (const k of ['d', 'yaw', 'pitch']) S.cam[k] = mix(S.cam[k], f[k], e);
      for (const b of S.bits) { b.t += dt; b.v[1] -= 22 * dt; b.p = add(b.p, b.v, dt); b.a += dt * 13; } S.bits = S.bits.filter(b => b.t < 1.2);
      if (S.age > s.d.t && !S.end) { s.why = S.st === 'tug' ? 'Nobody tugged on it.' : 'Loose splice. That is how fires start.'; lose(); }
    };
    function view(j) { const pt = Q.cam.pitch, c = [0, .15, .9]; if (S.end || S.st === 'done') return { t: c, d: 21, yaw: .3, pitch: pt }; const u = S.st === 'roll' ? j.a / (T * j.turns) : 0, y = j.down ? -1 : 1, p = S.st === 'twist' || S.st === 'snip' || S.st === 'cutting';
      return { t: [j.at[0] * .85, j.at[1] + (p ? 1.1 : S.st === 'push' ? .55 : .15) * y, j.at[2] * .8], d: p ? 18 : S.st === 'push' ? 15.5 : 12.4 - u * 1.4, yaw: j.at[0] * -.07 + (S.st === 'roll' ? (u - .5) * -.16 * j.sg : 0), pitch: pt }; }
    /* ---------- the copper ---------- */
    function strand(p, j, w, i, live) {
      const n = j.wires.length, [c, root, way, thin, mark] = w, rj = c === CU ? RC * 1.25 : thin ? .07 : RJ, rc = c === CU ? RC * 1.25 : RC, r0 = (n === 2 ? 1 : 1.155) * rj, r1 = (n === 2 ? 1 : 1.155) * rc, pt = j.pt || (S.st === 'twist' && live ? j.a / T : 0), rot = j.on >= 1 ? Math.max(0, j.a / T - (j.pre ? 1.4 : .5)) : 0, K = pt + rot, top = j.snip ? TOP : 1.15;
      const pull = j.tug * .16, hb = top - K * PITCH, hs = Math.min(hb, -.1), ph = i * T / n + (j.down ? .4 : .2), skin = c === CU ? -99 : .04, pts = [], hi = j.tail && !i ? 2.6 : top; let was = 0;
      const at = h => { const a = ph - Math.max(0, Math.min(h, top) - hb) / PITCH * T, b = c === CU ? 1 : clamp((h - skin + .1) / .2, 0, 1), loose = K > .2 ? 1 : 1.5 - K * 2.5, r = mix(r0, r1, b) * loose * (h > top ? Math.max(0, 1 - (h - top) * 2.4) : 1), bow = h > top ? (h - top) ** 2 * .06 : 0; return put(j.M, Math.sin(a) * r + bow, h + pull, Math.cos(a) * r); };
      const P0 = at(hs), P1 = put(j.M, Math.sin(ph) * r0 * 2.4, hs - 1.15, Math.cos(ph) * r0 * 2.4), L = Math.min(1.9, hyp(root[0] - P0[0], root[1] - P0[1], root[2] - P0[2]) * .5), P2 = add(root, way, L);
      for (let k = 0; k <= 18; k++) { const t = k / 18, u = 1 - t; pts.push([[0, 1, 2].map(z => u * u * u * root[z] + 3 * u * u * t * P2[z] + 3 * u * t * t * P1[z] + t * t * t * P0[z]), 0]); }
      const st = K > .05 ? .045 : .12; for (let h = hs + st; h < hi; h += st) pts.push([at(h), h > skin ? 1 : 0]); pts.push([at(hi), 1]);
      for (let k = 1; k < pts.length; k++) { const [q, b] = pts[k], a = pts[k - 1][0], bare = c === CU || b, R = bare ? rc : rj, tape = mark && !bare && k > 9, col = bare ? (thin && c !== CU ? '#dfa06a' : '#d97a3e') : tape ? BL : c, mt = bare ? 'metal' : 'plain'; p.run(a, q, tape ? R * 1.06 : R, col, mt); p.ball(...q, tape ? R * 1.06 : R, col, mt, { g: bare ? .75 : .7 }); }
    }
    function nutAt(p, j, live) { if (j.y > 6.5) return; const M = j.M, q = put(M, 0, j.y + j.tug * .16, 0); p.push(...q, { rx: j.down ? -j.lean : j.lean, rz: j.down ? Math.PI : 0 }).push(0, 0, 0, { ry: .5 - j.a * (j.on >= 1 ? 1 : 0) }); p.mesh(j.tail ? m.open : m.nut, 0, 0, 0, 1, j.nut, 'plain', { g: .5 }); for (const a of [0, Math.PI]) p.mesh(m.wing, 0, 0, 0, 1, j.nut, 'plain', { ry: a, g: .5 }); p.pop().pop(); }
    function pliersAt(p, j) { const tw = S.st === 'twist'; if (!tw && S.st !== 'snip' && S.st !== 'cutting') return; p.push(...j.at, { rx: j.lean }); if (tw) p.push(0, 3.42, 0, { ry: .5 - j.a }).push(0, 0, 0, { rz: Math.PI }); else p.push(1.15 + (S.wait > .1 && S.st === 'snip' ? S.wait * 5 : 0), TOP, 0, { ry: .25 }).push(0, 0, 0, { rz: Math.PI / 2, ry: 0 }); BENCH.plier(p, 'lines', tw ? .035 : S.st === 'cutting' ? .02 : .2 + Math.sin(time * 5) * .03); p.pop().pop().pop(); }
    function build(p) { p.reset(); PLACE[o.set](p, S); S.J.forEach((j, k) => { j.wires.forEach((w, i) => strand(p, j, w, i, k === S.i)); if (k <= S.i) nutAt(p, j, k === S.i && S.st === 'push' || j.on >= 1); }); if (!S.end) pliersAt(p, J()); for (const b of S.bits) p.push(...b.p, { rz: b.a, rx: b.a * .6 }).rod(0, 0, 0, RC, b.l, b.c, 'metal').pop(); }
    S.draw = () => {
      if (!MINI.ok) { bg('#cfd6d2'); txt('This one needs a newer browser', 195, H / 2, 22); return; }
      kit.pile.reset(); build(kit.pile); kit.load(); const main = g.canvas === cv, c = MINI.cv; if (!main) { c.width = g.canvas.width * 1.5; c.height = c.width * H / (W + OX * 2); }
      MINI.render({ cam: S.cam, sun: -.62, sunUp: o.set === 'light' ? .35 : .78, items: [{ kit }], R: 7, mid: [0, 0, 1], tex: .32, ao: [.07, .3], deep: 6, blur: .009, focus: S.cam.d - .8, back: ['#cfd6d2', '#aeb9bd'] });
      if (main) g.clearRect(-OX - 9, -9, W + OX * 2 + 18, H + 18); else g.drawImage(c, -OX, 0, W + OX * 2, H); if (!S.end && S.wait <= 0 && !P.down) cue();
    };
    function cue() { const j = J(), q = MINI.spot(...put(j.M, 0, S.st === 'twist' ? 2.2 : j.y + .5, 0)), u = (time * 1.1) % 1, up = j.down ? 1 : -1; g.globalAlpha = Math.min(1, (1 - u) * 2); if (S.st === 'twist' || S.st === 'roll') arrow(q[0] + j.sg * (u * 110 - 40), q[1] + 78, j.sg > 0 ? 0 : Math.PI, 1.2); else if (S.st === 'push') arrow(q[0] + 86, q[1] - up * (u * 90 - 30), -up * Math.PI / 2, 1.2); else if (S.st === 'tug') arrow(q[0] + 86, q[1] + up * (u * 70 - 10), up * Math.PI / 2, 1.2); g.globalAlpha = 1; if (S.st === 'snip') { const t = MINI.spot(...put(j.M, 0, TOP, 0)); ring(t[0], t[1], 34); } }
    S.say = () => { const j = J(); return { twist: 'Pliers on. Spin them clockwise', snip: 'Tap to snip them even', cutting: '', push: j.tail ? 'Tail through the hole, push it on' : `Push the nut on the ${j.n}`, roll: 'Roll it tight', tug: 'Tug it', done: '' }[S.st]; };
    S.todo = () => ({ k: S.st });
  }
  /* what is around the work */
  const PLACE = {
    box(p) { p.box(0, -14, -3.6, 40, 34, .4, '#8d7f68', 'osb', { b: .01 }); p.box(-3.1, -14, -1.6, 1.5, 34, 3.5, '#c9a068', 'wood', { b: .06 }); p.box(9.4, -14, -1.6, 1.5, 34, 3.5, '#c59a60', 'wood', { b: .06 }); const c = '#2a62c4'; for (const x of [-1.16, 1.16]) p.box(x, -1.95, -1, .1, 3.9, 3, c, 'plain', { b: .03 }); for (const y of [-1.98, 1.88]) p.box(0, y, -1, 2.42, .1, 3, c, 'plain', { b: .03 }); p.box(0, -1.95, -2.5, 2.3, 3.9, .1, '#1c4590', 'plain'); for (const y of [-1.7, 1.56]) p.box(0, y, .2, .5, .16, .5, c); p.box(-1.75, 1.1, .1, 1.2, .16, .1, '#b9bfc2', 'metal');
      for (const [x, y] of [[-.5, 1.98], [.58, 1.98], [0, -2]]) { const d = y > 0 ? 1 : -1; for (const u of [-.1, .1]) p.run([x + u, y, -1.9], [x + u * 1, y + d * 16, -1.9], .13, '#f0bd1d', 'plain'); }
      for (const [x, y, k] of [[-.05, 1, 1], [.15, .5, 1.1], [.05, -1, .9]]) { let a = [x, y, -2.3]; for (let i = 1; i <= 14; i++) { const t = i / 14, b = [x + Math.sin(t * 5) * .3 * k, y * (1 - t) - 1 * t, -2.3 + 2.1 * Math.sin(t * 2.2)]; p.run(a, b, RJ, BL, 'plain'); p.ball(...b, RJ, BL); a = b; } } },
    light(p) { p.box(0, 2.9, -5, 40, .5, 19, '#ece9df', 'wall', { b: .01 }); p.box(0, -20, -9, 40, 24, .4, '#b9c6c4', 'wall', { b: .01 }); p.rod(0, 2.84, -.4, 2, .1, '#15181a', 'plain'); p.rod(0, 2.8, -.4, 2.1, .06, '#9aa1a4', 'metal', { b: .02 }); p.rod(0, 2.83, -.4, 1.95, .06, '#24292c'); p.box(0, 2.68, -.5, 4.1, .1, .5, '#c3c9cc', 'metal', { b: .02 }); for (const x of [-1.6, 1.6]) p.rod(x, 2.0, -.4, .07, .7, '#c9942e', 'metal');
      /* the canopy hangs off the bar on its own hook, never on the wires */
      p.run([2.35, 2.7, -.4], [2.35, -2.2, -.2], .035, '#8d959a', 'metal'); p.run([2.35, -2.2, -.2], [2, -2.75, 0], .035, '#8d959a', 'metal'); p.rod(0, -3.05, 0, 2.5, .3, '#c9942e', 'metal', { b: .1 }); p.rod(0, -2.76, 0, 2.3, .04, '#6b4a14', 'metal', { b: .01 }); p.ball(0, -3.9, 0, 1.9, '#fff3d2', 'plain', { h: 1.2, g: .8 }); },
    heater(p) { p.box(0, -9, -2.6, 40, 40, .4, '#93897a', 'wall', { b: .01 }); p.box(0, -14, 0, 60, 7, 30, '#8a5a34', 'wood', { b: .02 }); const c = '#e9e6dc'; p.box(0, -1.9, -1.4, 9, 4.6, .12, c, 'plain', { g: .6 }); p.box(0, -1.95, .1, 9, .12, 3, c, 'plain', { b: .03, g: .6 }); p.box(0, 2.6, -.7, 9, .12, 1.5, c, 'plain', { b: .03, g: .6 }); p.box(-3.6, -1.9, 0, .12, 4.6, 2.8, c, 'plain', { b: .03, g: .6 }); p.box(2.7, -1.9, -.2, .1, 4.4, 2.2, '#cfd3d4', 'metal', { b: .02 }); for (let i = 0; i < 9; i++) p.box(3 + i * .34, -1.4, -.2, .04, 3.4, 1.9, '#c3c9cc', 'metal', { b: .005 }); p.rod(5, .2, -.2, .28, 6, '#a9b0b3', 'metal', { rz: Math.PI / 2 }); p.rod(-3.45, -1.05, -.2, .42, .24, '#b9bfc2', 'metal', { rz: Math.PI / 2 }); for (const u of [-.1, .1]) p.run([-3.5, -1.05 + u, -.2], [-9, -1.05 + u, -.2], .13, '#f0bd1d', 'plain'); p.rod(-2.2, -1.7, -.9, .14, .1, '#2e9a4a', 'metal'); p.run([-3.4, -1.05, -.3], [-2.2, -1.62, -.9], RC, '#d97a3e', 'metal'); },
  };
  return { make, SETS };
})();
V.splice = set => (s, lv) => SPLICE.make(s, { set }, lv);
