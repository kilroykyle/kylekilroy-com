'use strict';
/* The hand motions. Every step of every job is one of these, dressed in its own picture.
   Each V.name(options) returns make(s, lv). The step's own draw(s) paints everything from s.p (0 to 1) and friends.
   miss('why') ends the step badly and tells you what the inspector saw. */
const V = {};
const miss = m => { if (cur && !cur.end) { cur.why = m; lose(); } };
const fy = v => typeof v === 'function' ? v() : v;
const nudge = (m, x = P.x, y = P.y - 50) => { if (!cur.nt || time - cur.nt > .5) { cur.nt = time; snd.thud(.6); say(m, x, Math.max(110, y), RED); } };
const verb = (name, f) => { V[name] = (o = {}) => (s, lv) => { s.verb = name; s.o = o; s.p = 0; s.up = s.move = s.down = s.trail = null; f(s, o, lv); if (o.init) o.init(s, lv); s.draw = () => { o.draw(s, s.p); if (s.trail && !o.own) s.trail(); if (!s.hot && !s.end && s.cue) s.cue(); }; }; };

/* press and hold. lo/hi: let go inside the window. No hi: just get it done */
verb('hold', (s, o, lv) => {
  s.on = false; s.x = fy(o.x) ?? 195; s.y = fy(o.y) ?? H * .55; let k = 0;
  s.down = (x, y) => { if (!o.r || hyp(x - s.x, y - s.y) < o.r) s.on = true; };
  s.up = () => { if (!s.on) return; s.on = false; if (!o.hi) return; if (s.p >= o.lo) { s.p = Math.min(s.p, o.hi); snd.click(); win(); } else nudge(o.short || 'More'); };
  s.tick = dt => { if (s.end) return; if (s.on) { s.p += dt / (o.sec || 1.6) * (1 + lv * .12); k += dt; if (k > .07) { k = 0; (o.snd || (() => snd.scrape(400 + s.p * 900, .14)))(s.p); if (o.chips) dust(s.x, s.y, 2, o.chips, 90); }
      if (o.hi && s.p > o.hi) return miss(o.over || 'Too much'); if (!o.hi && s.p >= 1) { s.p = 1; snd.thud(); kick(4); win(); } } else if (o.drain) s.p = Math.max(0, s.p - dt * o.drain); };
  s.cue = () => ring(s.x, s.y, 34);
});

/* tap the marks. ordered: in the given order. bad: marks that end it. hits: blows each */
verb('taps', (s, o, lv) => {
  s.pts = fy(o.pts).map(q => ({ hits: o.hits || 1, n: 0, ...q })); s.bad = fy(o.bad) || []; s.last = null; s.k = 0; const r = o.r || 46;
  s.next = () => o.ordered ? s.pts.find(q => q.n < q.hits) : null;
  s.down = (x, y) => { let b = null, d = r; for (const q of [...s.pts.filter(q => q.n < q.hits || o.ordered), ...s.bad]) { const e = hyp(q.x - x, q.y - y); if (e < d) { d = e; b = q; } } if (!b) return;
    if (s.bad.includes(b)) return miss(b.why || o.wrong); const nx = s.next(); if (nx && b !== nx) { if (b.n >= b.hits && b.x === s.last?.x && b.y === s.last?.y) return; return miss(o.wrong || 'Out of order'); }
    b.n++; s.last = b; (o.hit || (() => { snd.thud(); kick(3); }))(b, s); if (b.n >= b.hits) { s.k++; dust(b.x, b.y, 7); } s.p = s.pts.reduce((a, q) => a + q.n, 0) / s.pts.reduce((a, q) => a + q.hits, 0); if (s.pts.every(q => q.n >= q.hits)) win(); };
  s.cue = () => { const q = s.next() || s.pts[0]; if (!o.blind) ring(q.x, q.y, 32); };
});

/* turn round and round. ccw: the other way */
verb('twist', (s, o, lv) => {
  s.x = fy(o.x) ?? 195; s.y = fy(o.y) ?? H * .52; s.a = 0; const need = T * (o.turns || 2.4) * (1 + lv * .1), d1 = o.ccw ? -1 : 1; let k = 0, done = 0; /* s.a is what you see: it goes the way the finger goes */
  s.move = () => { if (!P.down || hyp(P.x - s.x, P.y - s.y) < 16) return; const d = clamp(spin(s.x, s.y), -.8, .8) * d1; if (d < -.05 && s.p > .1) nudge(o.ccw ? 'Lefty loosey' : 'Righty tighty'); done = clamp(done + d, 0, need); s.a = done * d1; s.p = done / need; k += Math.abs(d); if (k > .5) { k = 0; (o.snd || snd.tick)(.6 + s.p); } if (s.p >= 1) { snd.click(); kick(4); win(); } };
  s.cue = () => { g.save(); if (o.ccw) { g.translate(s.x * 2, 0); g.scale(-1, 1); } turn(s.x, s.y, o.r || 92); g.restore(); };
});

/* torque: turn until the number is in the window, then let go */
verb('torque', (s, o, lv) => {
  s.x = 195; s.y = fy(o.y) ?? H * .5; s.a = 0; s.v = 0; const max = o.max || o.hi * 1.5, per = o.turns || 1.7; let k = 0;
  s.move = () => { if (!P.down || hyp(P.x - s.x, P.y - s.y) < 16) return; const d = clamp(spin(s.x, s.y), -.8, .8); if (d < 0) return; s.a += d; s.v = s.a / (T * per) * max; s.p = Math.min(1, s.v / o.lo); k += d; if (k > .32) { k = 0; snd.tick(.5 + s.p); }
    if (s.v >= o.lo && !s.ck) { s.ck = 1; snd.click(.7); snd.click(1.1); kick(5); say('Click', s.x, s.y - 130, INK); } if (s.v > o.hi) miss(o.over || 'Over-torqued. Stripped it.'); };
  s.up = () => { if (s.v >= o.lo) win(); else if (s.v > 0) nudge('Not there yet'); };
  s.cue = () => turn(s.x, s.y, o.r || 100);
});
/* the torque read-out, for steps that use it */
function gauge(s, o, y = H - 92) { const v = s.v, x0 = 50, x1 = 340, m = o.max || o.hi * 1.5, X = q => mix(x0, x1, clamp(q / m, 0, 1)); box(x0 - 16, y - 26, x1 - x0 + 32, 52, PAPER, 3.5); g.fillStyle = MOSS; g.fillRect(X(o.lo), y - 4, X(o.hi) - X(o.lo), 18); line(x0, y + 5, x1, y + 5, 2.5); pg([[X(v) - 8, y - 18], [X(v) + 8, y - 18], [X(v), y + 4]], RED, 2, 0); tag(Math.round(v) + ' ' + o.unit, 195, y - 50, 26); }

/* haul in one direction, hand over hand. snags: fractions where it sticks until you wiggle */
verb('pull', (s, o, lv) => {
  const D = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[o.dir || 'down'], need = (o.need || 900) * (1 + lv * .12); s.got = 0; s.D = D; let k = 0;
  s.down = () => { s.g = 1; }; s.up = () => { s.g = 0; };
  s.move = () => { if (!P.down) return; let d = P.dx * D[0] + P.dy * D[1]; if (o.both) d = Math.abs(d); if (d <= 0) return; s.got += d; s.p = Math.min(1, s.got / need); k += d; if (k > 26) { k = 0; (o.snd || (p => snd.scrape(500 + p * 900, .13)))(s.p); } if (o.on) o.on(s); if (s.p >= 1) { snd.pop(); kick(5); win(); } };
  s.cue = () => arrow(fy(o.x) ?? 195, fy(o.y) ?? H * .5, Math.atan2(D[1], D[0]), 1.3);
});

/* follow a line. w: how far off you may be. off: what happens if you leave it (else you just slip back) */
verb('path', (s, o, lv) => {
  const q = fy(o.pts), w = (o.w || 34) - lv * 3; s.pp = []; for (let i = 0; i < q.length - 1; i++) { const [a, b] = [q[i], q[i + 1]], n = Math.max(1, Math.round(hyp(b[0] - a[0], b[1] - a[1]) / 6)); for (let j = 0; j < n; j++) s.pp.push([mix(a[0], b[0], j / n), mix(a[1], b[1], j / n)]); } s.pp.push(q[q.length - 1]);
  /* curve: round the corners off, so the line runs like wire. The part still to go shows as dashes */
  if (o.curve) for (let n = 0; n < 40; n++) for (let i = 1; i < s.pp.length - 1; i++) s.pp[i] = [(s.pp[i - 1][0] + s.pp[i][0] * 2 + s.pp[i + 1][0]) / 4, (s.pp[i - 1][1] + s.pp[i][1] * 2 + s.pp[i + 1][1]) / 4];
  s.trail = () => { if (s.end || s.pp.length - s.i < 3) return; g.save(); g.beginPath(); s.pp.slice(s.i).forEach(a => g.lineTo(a[0], a[1])); g.setLineDash([3, 13]); g.lineCap = 'round'; for (const [w1, c] of [[10, INK], [6, AMB]]) { g.lineWidth = w1; g.strokeStyle = c; g.stroke(); } g.restore(); const e = s.pp[s.pp.length - 1]; ring(e[0], e[1], 20); };
  s.i = 0; s.tip = () => s.pp[s.i]; let k = 0, on = false;
  s.down = (x, y) => { const t = s.tip(); on = hyp(x - t[0], y - t[1]) < w + 26; };
  s.move = (x, y) => { if (!on) return; let best = 1e9, j = s.i; for (let i = s.i; i < Math.min(s.pp.length, s.i + 14); i++) { const d = hyp(s.pp[i][0] - x, s.pp[i][1] - y); if (d <= best) { best = d; j = i; } } for (let i = Math.max(0, s.i - 6); i < s.i; i++) best = Math.min(best, hyp(s.pp[i][0] - x, s.pp[i][1] - y));
    if (best > w) { if (o.off) return miss(o.off); on = false; nudge(o.slip || 'Off the line'); s.i = Math.max(0, s.i - 8); } else { k += (j - s.i) * 6; s.i = j; if (k > 26) { k = 0; (o.snd || (p => snd.scrape(900 + p * 900, .1)))(s.p); } } s.p = s.i / (s.pp.length - 1); if (s.i >= s.pp.length - 3) { s.i = s.pp.length - 1; s.p = 1; snd.click(); win(); } };
  s.up = () => { on = false; }; s.cue = () => { const t = s.pp[0], u = s.pp[Math.min(8, s.pp.length - 1)]; arrow(t[0], t[1], Math.atan2(u[1] - t[1], u[0] - t[0])); };
});

/* drag things to where they belong. k must match. Let go on the wrong one and it is a miss */
verb('land', (s, o, lv) => {
  s.terms = fy(o.terms).map(q => ({ ...q, full: 0 })); s.items = fy(o.items).map(q => ({ ...q, hx: q.x, hy: q.y, on: 0 })); s.h = null; const lift = o.lift ?? 26;
  s.down = (x, y) => { let d = 54; for (const w of s.items) if (!w.on && hyp(w.x - x, w.y - y) < d) { d = hyp(w.x - x, w.y - y); s.h = w; } };
  s.move = (x, y) => { if (s.h) { s.h.x = x; s.h.y = y - lift; } };
  s.up = () => { const w = s.h; s.h = null; if (!w) return; let q = null, d = o.r || 44; for (const t of s.terms) { const e = hyp(t.x - w.x, t.y - w.y); if (e < d && !(t.full && !o.stack)) { d = e; q = t; } } if (q && q.k !== w.k) return miss(q.no || w.no || o.wrong || 'Wrong terminal');
    if (q) { q.full++; w.on = 1; w.x = q.x; w.y = q.y; w.t = q; snd.click(); snd.note(s.items.filter(i => i.on).length); dust(q.x, q.y, 7, AMB); s.p = s.items.filter(i => i.on).length / s.items.length; if (s.p === 1) win(); } else { w.x = w.hx; w.y = w.hy; } };
  s.cue = () => ring(s.items[0].x, s.items[0].y, 34);
});

/* pick the right one. opts: { l, d(x, y), ok, no } */
verb('pick', (s, o, lv) => {
  const list = o.keep ? o.opts : shuffle(o.opts.slice()), n = list.length, wide = n > 2 && !o.row, cw = wide ? 160 : n === 2 ? 164 : 112, ch = o.ch || (wide ? 132 : 190), top = fy(o.y) ?? H - 70 - (wide ? Math.ceil(n / 2) * (ch + 14) : ch);
  s.opts = list.map((q, i) => { const c = wide ? 2 : n, r = Math.floor(i / c), last = wide && n % 2 && i === n - 1; return { ...q, x: last ? 195 : 195 + (i % c - (c - 1) / 2) * (cw + 12), y: top + ch / 2 + r * (ch + 14) }; }); s.sel = null;
  s.down = (x, y) => { const q = s.opts.find(q => Math.abs(q.x - x) < cw / 2 + 4 && Math.abs(q.y - y) < ch / 2 + 6); if (!q || s.sel) return; s.sel = q; if (q.ok) { snd.click(); kick(3); s.p = 1; win(); } else miss(q.no || o.wrong || 'Wrong one'); };
  s.cards = () => { for (const q of s.opts) { box(q.x - cw / 2, q.y - ch / 2, cw, ch, s.sel === q ? (q.ok ? AMB : RED) : s.end === 'lose' && q.ok ? AMB : PAPER, 4); if (q.d) { g.save(); q.d(q.x, q.y - (q.l ? 14 : 0)); g.restore(); } const two = (q.l || '').split('|'); two.forEach((l, i) => txt(l, q.x, q.d ? q.y + ch / 2 - 18 - (two.length - 1 - i) * 20 : q.y + (i - (two.length - 1) / 2) * 27, q.d ? 21 : 28)); } };
  s.cue = () => {};
});

/* slide something to a measurement and let go */
verb('dial', (s, o, lv) => {
  s.v = o.start ?? o.min; const y = o.axis !== 'x', len = o.len || 300, sg = o.flip ? -1 : 1; s.grab = false; let k = 0;
  s.down = () => { s.grab = true; }; s.move = () => { const d = (y ? -P.dy : P.dx) * sg / len * (o.max - o.min); s.v = clamp(s.v + d, o.min, o.max); const c = Math.round(s.v / (o.tick || 1)); if (c !== k) { k = c; snd.tick(.8 + .5 * (s.v - o.min) / (o.max - o.min)); } s.p = (s.v - o.min) / (o.max - o.min); };
  s.up = () => { if (!s.grab) return; s.grab = false; if (s.v >= o.lo && s.v <= o.hi) { snd.click(); win(); } else if (s.v !== (o.start ?? o.min)) { if (o.strict) return miss(s.v > o.hi ? o.high || 'Too much' : o.low || 'Too little'); nudge(s.v > o.hi ? o.high || 'Too much' : o.low || 'Too little', 195, H * .32); } };
  s.p = (s.v - o.min) / (o.max - o.min); s.cue = () => arrow(fy(o.x) ?? 195, fy(o.y) ?? H * .6, y ? -Math.PI / 2 * sg : sg > 0 ? 0 : Math.PI, 1.2);
});

/* bend to an angle and let go. Over it is scrap */
verb('bend', (s, o, lv) => {
  s.a = 0; let on = false, k = 0; s.down = () => { on = true; };
  s.move = () => { if (!on) return; s.a = clamp(s.a + (o.dir === 'x' ? -P.dx : P.dy) * (o.rate || .3), 0, 130); s.p = s.a / o.hi; const c = Math.floor(s.a / 5); if (c !== k) { k = c; snd.tick(.6); tone(100 + s.a, .06, .15, 'sawtooth', 80); } if (s.a > o.hi + 7) miss(o.over || 'Overbent. That stick is scrap.'); };
  s.up = () => { on = false; if (s.a >= o.lo && s.a <= o.hi) { snd.clang(); win(); } else if (s.a > o.hi) miss(o.over || 'Overbent. That stick is scrap.'); else if (s.a > 3) nudge('Keep going', 195, H * .3); };
  s.cue = () => arrow(fy(o.x) ?? 300, fy(o.y) ?? H * .4, o.dir === 'x' ? Math.PI : Math.PI / 2, 1.2);
});

/* swipe across each mark */
verb('cut', (s, o, lv) => {
  s.pts = fy(o.pts).map(q => ({ ...q, n: 0 })); s.bad = fy(o.bad) || []; let run = 0; s.down = () => { run = 0; };
  s.move = () => { if (!P.down) return; run += hyp(P.dx, P.dy); if (run < 24) return; const b = s.bad.find(q => crossed(q.x, q.y, q.r || 18)); if (b) return miss(b.why || o.wrong); const q = s.pts.find(q => !q.n && crossed(q.x, q.y, q.r || 30)); if (!q) return; q.n = 1; (o.snd || snd.snip)(); kick(4); dust(q.x, q.y, 9); s.p = s.pts.filter(q => q.n).length / s.pts.length; if (o.on) o.on(q, s); if (s.p === 1) win(); };
  s.cue = () => { const q = s.pts[0]; arrow(q.x - 60, q.y - (q.v ? 0 : 0), 0); };
});

/* rub an area. dir: only strokes that way count, and going back drags dirt with you */
verb('rub', (s, o, lv) => {
  const A = fy(o.area), n = o.nx || 7, m = o.ny || 6, r = o.r || 34; s.A = A; s.c = [...Array(n * m)].map((_, i) => ({ x: A.x + (i % n + .5) * A.w / n, y: A.y + (Math.floor(i / n) + .5) * A.h / m, on: 1 })); let k = 0;
  s.move = () => { if (!P.down) return; const d = o.dir === 'right' ? P.dx : o.dir === 'left' ? -P.dx : o.dir === 'down' ? P.dy : 0; if (o.dir && d <= 0) { if (d < -9 && s.c.some(c => crossed(c.x, c.y, r)) && (s.back = (s.back || 0) - d) > 70) { s.back = 0; nudge(o.backward || 'One way only'); } return; } let h = 0; for (const c of s.c) if (c.on && crossed(c.x, c.y, r)) { c.on = 0; h = 1; } if (h && (k += 1) % 2) (o.snd || (() => snd.scrape(1800, .1)))(); s.p = 1 - s.c.filter(c => c.on).length / s.c.length; if (s.p > .93) { s.p = 1; s.c.forEach(c => c.on = 0); win(); } };
  s.dirt = (col = INK, z = 1) => { for (const [i, c] of s.c.entries()) if (c.on) ell(c.x + jit(i) * 6, c.y + jit(i + 5) * 6, A.w / n * .62 * z, A.h / m * .62 * z, col, 0, 0, 0, 8); };
  s.cue = () => arrow(A.x + A.w * .3, A.y + A.h / 2, o.dir === 'down' ? Math.PI / 2 : o.dir === 'left' ? Math.PI : 0);
});

/* keep it in the middle while it wanders. s.v is -1 to 1 */
verb('steady', (s, o, lv) => {
  s.v = o.start ?? .35 * (Math.random() < .5 ? -1 : 1); s.u = 0; const sec = o.sec || 3, f = (o.push || 1.1) * (1 + lv * .18), z = o.zone || .42; let w = pick([-1, 1]), wt = 0; s.z = z; s.on = false;
  s.down = () => { s.on = true; }; s.up = () => { s.on = false; }; s.move = () => { if (P.down) s.v = clamp(s.v + (o.axis === 'y' ? P.dy : P.dx) / (o.len || 150), -1.05, 1.05); };
  s.tick = dt => { if (s.end) return; if (!s.on && s.age < .9) return; wt -= dt; if (wt < 0) { wt = rnd(.5, 1.1); w = rnd(.5, 1) * (Math.random() < .65 ? Math.sign(s.v || 1) : -Math.sign(s.v || 1)); } s.v += w * f * dt * .8; if (Math.abs(s.v) < z && s.on) s.u += dt; /* only counts while you are holding it */ if (Math.abs(s.v) >= 1) return miss(o.out || 'Lost it'); s.p = Math.min(1, s.u / sec); if (s.p >= 1) win(); };
  s.cue = () => { arrow(130, fy(o.y) ?? H * .72, o.axis === 'y' ? -Math.PI / 2 : Math.PI); arrow(260, fy(o.y) ?? H * .72, o.axis === 'y' ? Math.PI / 2 : 0); };
});

/* tap at the right moment. s.a goes round (0 to 1), or back and forth with swing */
verb('timing', (s, o, lv) => {
  s.a = o.start || 0; s.n = 0; const need = o.hits || 1, sp = (o.speed || .45) * (1 + lv * .12); s.sp = sp; let w = .2;
  s.at0 = () => o.swing ? .5 - .5 * Math.cos(s.a * T) : ((s.a % 1) + 1) % 1; s.tick = dt => { if (!s.end) s.a += dt * sp; if (w > 0) w -= dt; };
  s.down = () => { if (w > 0) return; const v = s.at0(), ok = o.lo < o.hi ? v >= o.lo && v <= o.hi : v >= o.lo || v <= o.hi; if (!ok) return miss((o.lo < o.hi ? v < o.lo : v > .5) ? o.early || 'Too early' : o.late || 'Too late'); s.n++; w = .25; s.p = s.n / need; (o.hit || (() => { snd.thud(1.2); kick(5); }))(s); if (s.n >= need) win(); };
  s.cue = () => {};
});

/* tap the cards in the order the job is really done */
verb('order', (s, o, lv) => {
  const n = o.seq.length, h = Math.min(62, (H - 210) / n - 8), top = H - 66 - n * (h + 8); s.it = shuffle(o.seq.map((l, i) => ({ l, i }))); if (s.it.every((q, i) => q.i === i)) s.it.reverse(); s.it.forEach((q, i) => { q.x = 195; q.y = top + h / 2 + i * (h + 8); q.n = 0; }); s.k = 0;
  s.down = (x, y) => { const q = s.it.find(q => Math.abs(q.y - y) < h / 2 + 4 && Math.abs(x - 195) < 172); if (!q || q.n) return; if (q.i !== s.k) { q.bad = 1; return miss(o.wrong || 'Not yet. ' + o.seq[s.k] + ' comes first.'); } q.n = ++s.k; snd.click(); snd.note(s.k); s.p = s.k / n; if (o.on) o.on(s); if (s.k === n) win(); };
  s.cards = () => { for (const q of s.it) { box(28, q.y - h / 2, 334, h, q.bad ? RED : q.n ? AMB : PAPER, 3.5); if (q.n || s.end === 'lose') disc(56, q.y, 15, INK, 0, 0), txt(q.i + 1, 56, q.y + 1, 21, PAPER); txt(q.l, q.n || s.end === 'lose' ? 208 : 195, q.y + 1, q.l.length > 26 ? 21 : 25, q.bad ? PAPER : INK); } }; s.cue = () => {};
});

/* shove a handle to the other end in one go */
verb('lever', (s, o, lv) => {
  const D = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[o.dir || 'up'], len = o.len || 200; s.x = fy(o.x) ?? 195; s.y = fy(o.y) ?? H * .6; let on = false;
  s.down = (x, y) => { on = hyp(x - s.x - D[0] * len * s.p, y - s.y - D[1] * len * s.p) < (o.r || 90); }; s.move = () => { if (!on) return; s.p = clamp(s.p + (P.dx * D[0] + P.dy * D[1]) / len, 0, 1); if (s.p >= 1) { on = false; snd.thud(1.3); snd.clang(); kick(6); win(); } }; s.up = () => { on = false; }; s.tick = dt => { if (!on && !s.end) s.p = Math.max(0, s.p - dt * 3); };
  s.cue = () => arrow(s.x + D[0] * 60, s.y + D[1] * 60, Math.atan2(D[1], D[0]), 1.2);
});

/* put supports along a run. first: farthest from the box. max: farthest apart. All in the run's own units */
verb('space', (s, o, lv) => {
  const [x0, y0, x1, y1] = fy(o.run); s.on = []; s.X = u => [mix(x0, x1, u / o.len), mix(y0, y1, u / o.len)]; const L2 = (x1 - x0) ** 2 + (y1 - y0) ** 2; s.marks = () => { const a = s.on.slice().sort((a, b) => a - b); return a; };
  s.bads = () => { const a = s.marks(), r = []; if (!a.length || a[0] > o.first) r.push([0, a[0] ?? o.len]); for (let i = 1; i < a.length; i++) if (a[i] - a[i - 1] > o.max) r.push([a[i - 1], a[i]]); if (a.length && o.len - a[a.length - 1] > (o.end ?? o.first)) r.push([a[a.length - 1], o.len]); return r; };
  s.down = (x, y) => { const u = ((x - x0) * (x1 - x0) + (y - y0) * (y1 - y0)) / L2; if (u < -.06 || u > 1.06) return; const v = clamp(u, 0, 1) * o.len; if (s.on.some(q => Math.abs(q - v) < o.len * .025)) return; s.on.push(v); (o.hit || (() => { snd.thud(); snd.click(); kick(3); }))(v); const [a, b] = s.X(v); dust(a, b, 6); if (!s.bads().length) { s.p = 1; return win(); } if (s.on.length >= o.n) miss(o.wrong || 'Too far apart'); s.p = Math.min(.95, s.on.length / o.n); };
  s.cue = () => { const [a, b] = s.X(o.first * .6); ring(a, b, 30); };
});

/* tap the one thing that is wrong in the picture */
verb('spot', (s, o, lv) => {
  s.pts = fy(o.pts); s.down = (x, y) => { const q = s.pts.slice().sort((a, b) => hyp(a.x - x, a.y - y) - hyp(b.x - x, b.y - y))[0]; if (hyp(q.x - x, q.y - y) > (q.r || 48)) return; s.sel = q; if (q.ok) { snd.click(); s.p = 1; win(); } else miss(q.no || o.wrong || 'That one is fine'); };
  s.cue = () => {}; s.show = () => { const q = s.pts.find(q => q.ok); if (s.end) ring(q.x, q.y, 36); };
});

/* pull with a machine: hold to pull, let off before the needle goes red */
verb('tension', (s, o, lv) => {
  s.f = 0; s.on = false; const sec = o.sec || 2.6; let k = 0, bump = 0, bt = 1; s.down = () => { s.on = true; }; s.up = () => { s.on = false; };
  s.tick = dt => { if (s.end) return; bt -= dt; if (bt < 0) { bt = rnd(.7, 1.5); bump = rnd(.1, .3 + lv * .05); } s.f = clamp(s.f + (s.on ? .62 + bump : -1.3) * dt, 0, 1); if (s.on) { s.p = Math.min(1, s.p + dt / sec); k += dt; if (k > .09) { k = 0; tone(70 + s.f * 160, .1, .16, 'sawtooth'); } } if (s.f >= 1) return miss(o.snap || 'Too much tension'); if (s.p >= 1) win(); };
  s.dial = (x = 318, y = 150, r = 46) => { disc(x, y, r, PAPER, 4); g.lineWidth = 9; for (const [a, b, c] of [[.75, 1.75, MOSS], [1.75, 2.02, AMB], [2.02, 2.25, RED]]) { g.strokeStyle = c; g.beginPath(); g.arc(x, y, r - 10, a * Math.PI, b * Math.PI); g.stroke(); } const a = (.75 + s.f * 1.5) * Math.PI; line(x, y, x + Math.cos(a) * (r - 8), y + Math.sin(a) * (r - 8), 5, RED); disc(x, y, 6, INK, 0, 0); };
  s.cue = () => ring(195, H * .72, 40);
});

/* live, dead, live. at: the thing you hope is dead. src: something you know is hot */
verb('prove', (s, o) => {
  s.src = fy(o.src) || { x: 82, y: H * .62 }; s.dead = fy(o.at) || { x: 270, y: H * .42 }; s.k = 0; s.tip = { x: 195, y: H * .8 }; s.want = () => s.k === 1 ? s.dead : s.src;
  s.down = (x, y) => { const a = hyp(x - s.src.x, y - s.src.y) < 62, b = hyp(x - s.dead.x, y - s.dead.y) < 74; if (!a && !b) return; if (b && s.k === 0) return miss('You never tried the tester on something live. A dead battery reads zero too.'); if (b && s.k === 2) return nudge('Now back to the live one'); if (a && s.k === 1) return nudge('It works. Now test the dead one'); s.tip = a ? s.src : s.dead; s.k++; a ? (snd.bell(), buzz(20)) : snd.tick(.5); s.p = s.k / 3; if (s.k === 3) win(); };
  s.cue = () => ring(s.src.x, s.src.y, 40);
  s.read = (x = 195, y = H - 130) => { const q = s.k === 0 ? '---' : s.tip === s.src ? (o.hot || '120') : '0'; line(s.tip.x, s.tip.y, x - 16, y + 48, 5, RED); probe(s.tip.x, s.tip.y, RED, .2); dmm(x, y, q, .9); tag('Known live', s.src.x, s.src.y + 62, 19); tag(o.name || 'The dead one', s.dead.x, s.dead.y + 78, 19); };
});

/* keep your hands off until the bar fills */
verb('wait', (s, o) => {
  const sec = o.sec || 3.2; s.down = () => { if (s.age > .35) miss(o.touch || 'Hands off'); };
  s.tick = dt => { if (s.end) return; s.p = Math.min(1, s.p + dt / sec); if (s.p >= 1) win(); }; s.cue = () => {};
});
