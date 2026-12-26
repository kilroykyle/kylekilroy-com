'use strict';
/* The stud wall, done in one moving shot. The tool is already in your hand and the camera carries you to the next stud.
   drill: it drifts, you press on the mark and hold it through. Off center gets a steel plate slapped on, then you move on.
   pull: haul the cable through the same holes you just drilled, down to the box, and staple it. Inches: x along the wall,
   y up from the line of holes, z out toward the room. */
const WALL = (() => {
  const GAP = 16, NS = 5, DR = 4, FACE = 1.75, BIT = .4, BOX = -17, m = {}; let kit = null, holes = [0, 0, 0, 0], plates = [0, 0, 0, 0];
  const U = .055, sc = p => p.map(q => q.map(v => v * U)), cut = () => { if (m.ok) return; m.ok = 1; const M = (n, d, r) => m[n] = MINI.extrude(sc(CUTS[n]), d, r); M('body', 2.7, .5); M('cap', 2.74, .4); M('handle', 1.5, .5); M('trig', .8, .2); M('foot', 2.9, .25); M('batt', 2.9, .3); };
  /* same tool as the flat one, nose along +x, bit tip at 0,0 */
  function gun(p, spin, on) {
    const L = 4.3, k = 44 * U; p.rod(-L / 2, 0, 0, .14, L, '#8b9296', 'metal', { rz: Math.PI / 2 }); p.rod(-.1, 0, 0, .1, .3, '#c9ced1', 'metal', { rz: Math.PI / 2 }); for (let i = 0; i < 26; i++) { const a = i * .62 + spin, x = -.18 - i * .1; p.box(x, Math.cos(a) * .24 - .08, Math.sin(a) * .24, .12, .16, .3, '#aeb5b9', 'metal', { rx: -a, b: .02 }); }
    p.push(-L + k, 0, 0, { ry: Math.PI }); const R = (a, b, r, c, mt = 'plain', o = {}) => p.rod((a + b) / 2 * U, 0, 0, r * U, (b - a) * U, c, mt, { rz: Math.PI / 2, b: .06, ...o });
    R(44, 57, 11, '#30333a', 'plain', { b: .14 }); R(56, 86, 14.5, '#33363b', 'plain', { b: .12, g: .4 }); for (const q of [60, 64]) R(q - 1, q + 1, 14.8, TRED); R(85, 112, 18, '#7a7f82', 'metal', { b: .1 });
    p.mesh(m.body, 0, 0, 0, 1, TRED, 'plain', { g: .55 }); p.mesh(m.cap, 0, 0, 0, 1, BLK); p.mesh(m.handle, 0, 0, 0, 1, BLK, 'plain', { g: .25 }); p.mesh(m.trig, 0, 0, 0, 1, TRED, 'plain', { g: .5 }); p.mesh(m.foot, 0, 0, 0, 1, TRED, 'plain', { g: .5 }); p.mesh(m.batt, 0, 0, 0, 1, BLK, 'plain', { g: .3 });
    p.pop(); p.push(-L + k - 137 * U, 4 * U, 1.36, {}); gun.m = p.m; p.pop(); if (on) p.lamp(-3.4, -1.3, .6, .5, [1, .95, .8]); }
  /* shared by every run: x goes into the wood, y back up the cable, 0,0 on the wood */
  function staple(p, y, h, w = .3) { p.box(-.2 - h, y - .13, 0, .1, .26, w * 2 + .12, "#f3f1ea", "plain", { b: .04, g: .5 }); for (const u of [-w, w]) p.run([-.2 - h, y, u], [.7 - h, y, u], .035, "#c3c9cc", "metal"); }
  function hammer(p, y, h, k) { const back = 1 - Math.sin(k * Math.PI); p.push(-.3 - h - back * 2.2, y, .2, { rz: back * .5, k: .66 }); p.rod(-.55, 0, 0, .48, 1.1, "#aeb5b9", "metal", { rz: Math.PI / 2, b: .08 }); p.box(-1.6, -.35, 0, 1.2, .7, .6, "#8d959a", "metal", { b: .1 }); p.run([-1.5, 0, 0], [-1.9, -.5, 9], .32, TRED, "plain"); p.run([-1.68, -.23, 4], [-1.92, -.52, 9.4], .42, BLK, "plain"); p.pop(); }
  let logo = null, logoAge; const mark1 = () => { if (logo && logoAge === MINI.age) return logo; logoAge = MINI.age; /* a phone that took the graphics back took this too */ const c = document.createElement("canvas"); c.width = 352; c.height = 96; const q = c.getContext("2d"); q.fillStyle = TRED; q.fillRect(0, 0, 352, 96); q.fillStyle = "#fff"; q.textAlign = "center"; q.font = "700 58px " + FONT; q.fillText(BRAND.power, 176, 60, 330); q.fillRect(24, 74, 304, 7); return logo = MINI.tex(c); };
  const V3m = (a, b, t) => a.map((v, i) => mix(v, b[i], t));

  function make(s, o, lv = 0) {
    const S = s, pull = o.kind === 'pull'; if (MINI.ok) { cut(); kit = kit || new MINI.Kit(); } if (!pull) { holes = [0, 0, 0, 0]; plates = [0, 0, 0, 0]; }
    S.verb = 'wall'; S.v3 = 1; S.p = 0; S.i = 0; S.on = 0; S.go = 0; S.spin = 0; S.dep = 0; S.sw = rnd(0, 6); S.st = pull ? 'pull' : 'aim'; S.wait = pull ? .3 : .62; S.gun = -9; S.len = pull ? 6 : 0; S.vel = 0; S.sag = 1.5; S.stp = 0; S.hits = 0; S.up = () => { S.on = 0; }; S.fly = [0, 0, 0, 0]; S.swing = 0; S.chips = [];
    S.cam = { t: [GAP * 1.6, -4, 0], d: 150, yaw: -.08, pitch: .06 };
    const X = i => i * GAP, aimZ = () => Math.sin(S.sw) * 1.25;
    /* ---------- the cable: how far along each point is ---------- */
    const wallX = X(4) - .75 - .16, A0 = -22, RUN = wallX - 3 - A0, ARC = 3 * Math.PI / 2, END = RUN + ARC + (-3 - (BOX + .9));
    const zAt = x => { const q = x / GAP, i = clamp(Math.floor(q), 0, 3), h = j => j < 0 ? holes[0] : j > 3 ? 0 : holes[j]; return q < 0 ? h(0) : mix(h(i), h(i + 1), clamp(q - i, 0, 1)); };
    function at1(l, tip) { if (l <= RUN) { const x = A0 + l, q = ((x / GAP) % 1 + 1) % 1, past = Math.floor(tip / GAP), y = x < past * GAP || S.st !== 'pull' ? -S.sag * 4 * q * (1 - q) : -((x - Math.max(past, -2) * GAP) ** 2) * .008; return [x, y, zAt(x)]; } const a = (l - RUN) / 3; if (l <= RUN + ARC) return [wallX - 3 + Math.sin(a) * 3, -3 + Math.cos(a) * 3, zAt(X(4) - 3) * (1 - a / 1.6)]; return [wallX, -3 - (l - RUN - ARC), 0]; }
    S.eye = { ready: () => S.wait <= 0, z: aimZ, st: () => S.st, y: () => stapleY() };
    const stapleY = () => S.st === 'staple' && !S.set ? BOX + 7 + Math.sin(S.sw) * 5 : S.set || BOX + 6, goal = BOX + 2.4 + 8; /* the last inch the first staple can be at: 8 in above the box */
    /* ---------- thumb ---------- */
    S.down = (x, y) => { if (S.end || S.wait > 0) { S.on = S.st === 'aim' ? 1 : 0; return; }
      if (S.st === 'aim') plant(); else if (S.st === 'bore') S.on = 1;
      else if (S.st === 'plate') { S.fly[S.i] = 1; plates[S.i] = 1; snd.clang(); snd.thud(1); kick(8); buzz(20); puff(X(S.i), 0, FACE, 8, '#dfe5e7'); say('Plated', 195, H * .3, AMB); S.st = 'next'; S.wait = .3; }
      else if (S.st === 'staple') { S.swing = 1; if (!S.set) { const q = stapleY(); if (q > goal) { snd.thud(.4); kick(3); say('Too far from the box', 195, H * .3, RED); return; } S.set = q; snd.click(); buzz(8); return; } S.hits++; snd.thud(.9); snd.click(.6 + S.hits * .3); kick(5); buzz(16); puff(wallX, S.set, .5, 5, '#d9b27a'); if (S.hits >= 2) { S.st = 'done'; S.wait = .5; S.p = 1; } } };
    S.move = () => { if (S.st !== 'pull' || S.wait > 0) return; const d = Math.min(46, S.turn ? P.dy : P.dx); if (d > .6 * Math.min(46, hyp(P.dx, P.dy))) { S.vel = Math.min(420, Math.max(S.vel, d * 9)); advance(d * .1); } };
    function plant() { let z = aimZ(); S.z = Math.abs(z) < .42 ? 0 : z; S.st = 'bore'; S.on = 1; S.dep = 0; snd.tick(); buzz(8); }
    function advance(d) { const was = S.len; S.len = Math.min(END, S.len + d); const f = l => Math.floor((A0 + l) / GAP); if (S.len < RUN && f(S.len) !== f(was) && f(S.len) >= 0) { snd.pop(.8 + f(S.len) * .12); buzz(14); kick(2); puff(X(f(S.len)), 0, 0, 5, '#d9b27a'); } if (Math.floor(was / 2.2) !== Math.floor(S.len / 2.2)) { snd.scrape(900 + S.len * 6, .1); buzz(3); }
      if (!S.turn && S.len > RUN - 2) { S.turn = 1; snd.whoosh(); } if (S.len >= END && S.st === 'pull') { S.st = 'staple'; S.wait = .28; S.vel = 0; S.sw = 1.2; S.tight = 1; snd.thud(1); snd.pop(.7); kick(6); say('Tight', 195, H * .3, AMB); } }
    const puff = (x, y, z, n, c) => { for (let i = 0; i < n; i++) S.chips.push({ p: [x, y, z], v: [rnd(-26, 6), rnd(4, 30), rnd(-2, 22)], a: rnd(0, 6), c, t: 0 }); if (S.chips.length > 90) S.chips.splice(0, S.chips.length - 90); };
    /* ---------- time ---------- */
    S.tick = dt => {
      const was = S.wait; S.wait = Math.max(0, S.wait - dt); if (S.st === 'aim' || S.st === 'staple' && !S.set) S.sw += dt * (S.st === 'aim' ? 3.3 + lv * .7 : 3.6 + lv * .7); S.swing = Math.max(0, S.swing - dt * 6);
      if (S.st === 'aim' && was > 0 && !S.wait && S.on) plant();
      if (S.st === 'bore') { if (S.on && P.down) { const q = S.dep; S.dep += dt * 2.7; S.spin -= dt * 46; if (Math.floor(q * 60) !== Math.floor(S.dep * 60)) puff(X(S.i) - .8, 0, S.z, 2, pick(['#e0bb82', '#cfa468', '#f0d3a0'])); shake = Math.max(shake, 1.7); if (Math.floor(q * 9) !== Math.floor(S.dep * 9)) { tone(118 + S.dep * 40, .1, .2, 'sawtooth', 100 + S.dep * 50); burst(1500 + S.dep * 900, 1.2, .1, .3); buzz(9); } if (S.dep >= 1.55) { const i = S.i; holes[i] = S.z; S.st = 'out'; S.wait = .13; snd.pop(1.4); snd.thud(.5); kick(6); puff(X(i) + .9, 0, S.z, 12, '#e0bb82'); if (S.z) { say('Close to the edge', 195, H * .3, RED); } else say(pick(['Dead center', 'Clean', 'Right through']), 195, H * .3, AMB); S.done = i + 1; } } }
      else if (S.st === 'out' && !S.wait) { if (S.z) { S.st = 'plate'; S.wait = .22; snd.whoosh(); } else nextStud(); } else if (S.st === 'next' && !S.wait) nextStud();
      else if (S.st === 'pull') { if (S.vel > 1) { advance(S.vel * dt * .11); S.vel *= Math.exp(-dt * 5); } } else if (S.st === 'done' && !S.wait && !S.end) win();
      function nextStud() { if (S.i >= DR - 1) { S.st = 'done'; S.wait = .55; snd.whoosh(); S.p = 1; return; } S.i++; S.st = 'aim'; S.dep = 0; S.wait = .34; S.sw = rnd(-1.4, -.6) + Math.PI * (Math.random() < .5 ? 1 : 0); snd.whoosh(); }
      S.sag += ((S.tight ? .06 : 1.5 - Math.min(1.1, S.vel * .004)) - S.sag) * (1 - Math.exp(-dt * 12));
      S.p = S.st === 'done' ? 1 : pull ? S.len / END * .8 + (S.hits || 0) * .1 : (S.i + clamp(S.dep / 1.55, 0, 1)) / DR;
      const gx = S.st === 'bore' ? S.dep : S.st === 'aim' ? -.35 : -2.5; S.gun += (gx - S.gun) * (1 - Math.exp(-dt * 16)); for (const c of S.chips) { c.t += dt; c.v[1] -= 150 * dt; c.a += dt * 15; for (let j = 0; j < 3; j++) c.p[j] += c.v[j] * dt; } S.chips = S.chips.filter(c => c.t < .9 && c.p[1] > -26);
      const f = view(), e = 1 - Math.exp(-dt * (S.age < .7 ? 5.5 : 7.5)); S.cam.t = V3m(S.cam.t, f.t, e); S.cam.d = mix(S.cam.d, f.d, e); S.cam.yaw = mix(S.cam.yaw, f.yaw, e); S.cam.pitch = mix(S.cam.pitch, f.pitch, e);
      if (S.age > s.d.t && !S.end) { s.why = pull ? 'Still pulling. The boarders are here.' : 'Still drilling. The boarders are here.'; lose(); }
    };
    /* where the camera wants to be */
    function view() { if (S.end || S.st === 'done') return pull ? { t: [X(3) - 4, -6, 0], d: 105, yaw: -.42, pitch: .1 } : { t: [X(1.6), -2, 0], d: 128, yaw: -.5, pitch: .12 }; if (S.age < .12) return S.cam;
      if (pull) { if (S.st === 'staple') return { t: [wallX - .4, BOX + 5.5, .3], d: 56, yaw: -.78, pitch: .1 }; const q = at1(S.len, A0 + S.len); return { t: [q[0] - 1 + (S.turn ? 0 : 3), q[1] - (S.turn ? 1.5 : 1), 0], d: 66, yaw: S.turn ? -.72 : -.6, pitch: .13 }; }
      if (S.st === 'plate') return { t: [X(S.i), 0, 1], d: 40, yaw: -.32, pitch: .07 }; return { t: [X(S.i) - 1.5, -.4, .1], d: S.st === 'bore' ? 41 : 45, yaw: -1.02, pitch: .2 }; }
    /* ---------- the picture ---------- */
    function build(p) {
      p.reset(); const far = clamp(Math.round((S.cam.t[0]) / GAP), 0, 4); p.box(X(2), -40, -2.4, 150, 112, .5, '#8d7f68', 'osb', { b: .01 }); p.box(X(2), -27.5, 0, 150, 1.5, 3.5, '#c9a068', 'wood', { b: .05 }); p.box(X(2), -28.6, 20, 170, 1, 60, '#a2937a', 'osb', { b: .01 }); for (const y of [68, 69.6]) p.box(X(2), y, 0, 150, 1.5, 3.5, '#c9a068', 'wood', { b: .05 });
      for (let i = -3; i < 8; i++) { p.box(X(i), -26, 0, 1.5, 94, 3.5, i % 2 ? '#cda36b' : '#c59a60', 'wood', { b: .07 }); if (i < 0 || i >= DR) { if (i < 0 || i > 4) p.rod(X(i), 0, 0, BIT, 1.53, '#140d07', 'plain', { rz: Math.PI / 2 }); continue; }
        if (S.bare) continue; const cutD = pull || i < (S.done || 0) ? 2 : i === S.i && S.st === 'bore' ? S.dep : 0, z = cutD === 2 ? holes[i] : S.z || 0; if (cutD > .06) { p.rod(X(i), 0, z, BIT + .07, 1.508, '#b98a50', 'wood', { rz: Math.PI / 2 }); if (cutD > 1.5) p.rod(X(i), 0, z, BIT, 1.53, '#120b06', 'plain', { rz: Math.PI / 2 }); else p.rod(X(i) - .4, 0, z, BIT, .73, '#1c120a', 'plain', { rz: Math.PI / 2 }); }
        if (!pull && cutD < 2) { p.box(X(i) - .755, -1.1, 0, .012, 2.2, .07, '#3b3f49'); p.box(X(i) - .755, -.035, 0, .012, .07, 1.1, '#3b3f49'); }
        if (plates[i] || i === S.i && S.st === 'plate') { const k = plates[i] ? 1 : 0, zz = FACE + .04 + (1 - k) * (3.2 + Math.sin(time * 6) * .3); p.box(X(i), -1.6, zz, 1.5, 3.2, .07, '#cfd5d7', 'metal', { b: .02 }); for (const y of [-1.25, 1.25]) p.box(X(i), y - .1, zz + .04, .5, .2, .03, '#8d959a', 'metal'); } }
      if (!pull && S.st !== 'done' && S.st !== 'plate' && S.st !== 'next' && !S.end) { const z = S.st === 'aim' ? aimZ() : S.z || 0; p.push(X(S.i) - .75 + S.gun, S.st === 'aim' ? Math.cos(S.sw * 1.7) * .1 : 0, z, { rx: S.st === 'aim' ? Math.sin(S.sw) * .05 : 0 }); gun(p, S.spin, S.st === 'bore' && S.on); p.pop(); }
      if (pull) { const bx = X(4) - .75 - 1.12, c = '#2c66c4'; p.box(bx, BOX - 1.8, -.6, 2.2, 3.7, .12, c, 'plain', { g: .5 }); for (const u of [-1.05, 1.05]) p.box(bx + u, BOX - 1.8, .75, .12, 3.7, 2.7, c, 'plain', { g: .5, b: .03 }); p.box(bx, BOX - 1.8, .75, 2.2, .12, 2.7, c, 'plain', { g: .5, b: .03 }); p.box(bx - .3, BOX + 1.8, .75, 1.5, .12, 2.7, c, 'plain', { g: .5, b: .03 }); for (const y of [BOX + 2, BOX - 1.95]) p.run([bx - 1.4, y, 1], [X(4) - .7, y, 1], .07, '#b9bfc2', 'metal');
        const L = Math.min(END, S.len), tip = A0 + L, st = .8; let a = at1(0, tip); for (let l = st; L && l < L + st; l += st) { const b = at1(Math.min(l, L), tip); for (const u of [-.09, .09]) p.run([a[0], a[1], a[2] + u], [b[0], b[1], b[2] + u], .125, '#f0bd1d', 'plain'); a = b; } if (L && S.st === 'pull') { const b = at1(Math.max(0, L - .6), tip), d = [0, 1, 2].map(j => (a[j] - b[j]) * 1.1); for (const [u, q] of [[-.12, '#1d1f22'], [0, '#d97a3e'], [.12, '#f1efe8']]) p.run([a[0], a[1], a[2] + u], [a[0] + d[0], a[1] + d[1], a[2] + d[2] + u * 1.6], .05, q, u ? 'plain' : 'metal'); }
        if (S.st === 'staple' || S.st === 'done') { const y = stapleY(), h = S.set ? .55 - S.hits * .27 : 1.2; if (!S.set) { p.box(X(4) - .757, goal, 0, .012, .09, 3.1, '#d2372c'); p.box(X(4) - .757, BOX + 2.4, 1.45, .012, 8, .09, '#d2372c'); } p.push(wallX + .16, 0, 0); staple(p, y, h); if (S.st === "staple") hammer(p, y, h, S.swing); p.pop(); } }
      for (const c of S.chips) p.box(c.p[0], c.p[1], c.p[2], .26, .05, .16, c.c, c.c === '#dfe5e7' ? 'metal' : 'plain', { rx: c.a, rz: c.a * .7 });
    }
    S.draw = () => {
      if (!MINI.ok) { bg('#b98f5c'); txt('This one needs a newer browser', 195, H / 2, 22); return; } kit.pile.reset(); gun.m = null; build(kit.pile); kit.load(); const main = g.canvas === cv, c = MINI.cv; if (!main) { c.width = g.canvas.width * 1.5; c.height = c.width * H / (W + OX * 2); }
      MINI.render({ cam: S.cam, sun: -.75, sunUp: .72, items: [{ kit }], pics: gun.m ? [{ m: gun.m, x: 0, y: 0, w: 2.42, h: .66, z: 0, a: mark1(), b: mark1(), cx: .5, cy: .5, r: 9, lit: .85, fe: 0 }] : [], R: clamp(S.cam.d * .42, 14, 60), mid: S.cam.t, tex: .3, ao: [.12, .34], deep: 40, blur: .006, focus: S.cam.d, back: ['#cfd8dc', '#aeb9bd'] });
      if (main) g.clearRect(-OX - 9, -9, W + OX * 2 + 18, H + 18); else g.drawImage(c, -OX, 0, W + OX * 2, H); if (S.end || S.wait > 0) return;
      if (S.st === 'aim' && S.i < 2 || S.st === 'bore' && !S.on) { const q = MINI.spot(X(S.i) - .75, 0, 0); ring(q[0], q[1], S.st === 'aim' ? 30 : 22 + 8 * Math.sin(time * 9)); } else if (S.st === 'plate') { const q = MINI.spot(X(S.i), 0, FACE); ring(q[0], q[1], 44); } else if (S.st === 'pull' && S.vel < 40) { const u = (time * 1.3) % 1; g.globalAlpha = 1 - u; if (S.turn) arrow(250, H * .62 + u * 90, Math.PI / 2, 1.3); else arrow(120 + u * 150, H * .72, 0, 1.3); g.globalAlpha = 1; }
    };
    S.say = () => ({ aim: 'Press on the mark. Hold it through', bore: 'Keep holding', out: '', next: '', plate: 'Tap a plate over it', pull: S.turn ? 'Down to the box' : 'Swipe to pull', staple: S.set ? 'Drive it' : 'Tap it in, close to the box', done: '' })[S.st];
    S.todo = () => ({ k: S.st });
  }
  /* the same wall as a picture, for the room in the dollhouse: k is how many steps of the job are done */
  function still(k) { const s = { d: { t: 99 }, age: 0 }, h = holes, q = plates; if (k < 9) make(s, { kind: 'pull' }); else { make(s, { kind: 'pull' }); s.len = 1e3; s.st = 'done'; s.hits = 2; s.set = BOX + 6; s.tight = 1; s.sag = .06; } s.bare = k < 5; if (k < 9) s.len = 0; s.cam = { t: [40, -2, 0], d: 115, yaw: -.42, pitch: .1 }; s.end = 'still'; s.draw(); MINI.size(); holes = h; plates = q; }
  return { make, staple, hammer, still };
})();
V.wall = kind => (s, lv) => WALL.make(s, { kind }, lv);
