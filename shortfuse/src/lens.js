'use strict';
/* The camera for every flat task. It pushes in on the work, goes to whatever comes next before you do, rolls with a
   turning wrist and leans into a pull. The wall behind slides slower than the parts, so the picture has depth.
   The 3D games (wall, rooms, bench) carry their own camera and skip this. A new kind of task only needs a line in AIM. */
const LENS = (() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)'), v = { x: 195, y: 300, z: 1, r: 0 }, sv = { x: 0, y: 0, z: 0, r: 0 }; let of = null, turn1 = 1, sx = 0, sy = 0, live = false;
  const near = (a, q) => q ? a.slice().sort((m, n) => hyp(m.x - q.x, m.y - q.y) - hyp(n.x - q.x, n.y - q.y))[0] : a[0];
  /* frame these points: as close as z, but never cropping one */
  const fit = (a, z, pad = 62) => { if (!a.length) return { z: 1.04 }; const xs = a.map(p => p.x), ys = a.map(p => p.y), x0 = Math.min(...xs) - pad, x1 = Math.max(...xs) + pad, y0 = Math.min(...ys) - pad, y1 = Math.max(...ys) + pad; return { x: (x0 + x1) / 2, y: (y0 + y1) / 2, z: clamp(Math.min(z, W / (x1 - x0), (H - 70) / (y1 - y0)), 1, z) }; };
  const AIM = {
    hold: s => ({ x: s.x, y: s.y, z: 1.08 + .16 * Math.min(1, s.p) }),
    taps: s => { const left = s.pts.filter(q => q.n < q.hits), q = s.next() || near(left, s.last); return !q ? null : s.bad.length || s.o.blind ? fit([...left, ...s.bad], 1.12) : { x: q.x, y: q.y, z: left.length > 1 ? 1.14 : 1.26 }; },
    twist: s => ({ x: s.x, y: s.y, z: 1.1 + .16 * s.p, r: (s.o.ccw ? -1 : 1) * (s.p - .3) * .07 }),
    torque: s => ({ x: s.x, y: s.y + 30, z: 1.07 + .03 * s.p, r: (s.p - .4) * .05 }),
    pull: s => ({ x: 195 + s.D[0] * 70 * s.p, y: H * .5 + s.D[1] * 70 * s.p, z: 1.1 + .1 * s.p, r: s.D[0] * .02 }),
    path: s => { const a = s.pp[Math.min(s.pp.length - 1, s.i + 14)], b = s.pp[Math.min(s.pp.length - 1, s.i + 20)], t = s.tip(); return { x: (t[0] + a[0]) / 2, y: (t[1] + a[1]) / 2, z: 1.3, r: clamp((b[0] - t[0]) * .0004, -.04, .04) }; },
    land: s => s.h ? fit(s.terms, 1.2) : { ...fit([...s.items.filter(q => !q.on), ...s.terms.filter(q => !q.full)], 1.2), r: .012 * (s.items.filter(q => q.on).length % 2 ? 1 : -1) },
    pick: s => s.sel ? { x: s.sel.x, y: s.sel.y - 30, z: 1.3 } : { x: 195, y: H * .5 + Math.sin(s.age * .9) * 10, z: 1.03 },
    spot: s => s.sel ? { x: s.sel.x, y: s.sel.y, z: 1.45 } : { x: 195 + Math.sin(s.age * 1.1) * 60, y: H * .47, z: 1.06 },
    order: s => { const q = s.it.find(q => q.n === s.k && s.k); return { x: 195, y: q ? mix(H * .5, q.y, .3) : H * .5, z: 1.02 + .012 * s.k }; },
    dial: s => { const k = s.p - .5, y = s.o.axis !== 'x', g1 = s.o.flip ? -1 : 1; return { x: 195 + (y ? 0 : k * 60), y: H * .5 - (y ? k * 70 * g1 : 0), z: 1.07, r: k * .02 }; },
    bend: s => ({ x: 195, y: H * .5, z: 1.06 + .08 * Math.min(1, s.p), r: -.05 * Math.min(1, s.p) }),
    cut: s => { const q = near(s.pts.filter(q => !q.n), P); return q && (s.bad.length ? fit([q, ...s.bad], 1.22) : fit(s.pts.filter(q => !q.n), 1.16)); },
    rub: s => ({ ...fit([{ x: s.A.x, y: s.A.y }, { x: s.A.x + s.A.w, y: s.A.y + s.A.h }], 1.16, 26), r: Math.sin(s.age * 1.4) * .014 }),
    steady: s => ({ x: 195 + (s.o.axis === 'y' ? 0 : s.v * 26), y: H * .48 + (s.o.axis === 'y' ? s.v * 26 : 0), z: 1.08 + .1 * s.p, r: s.v * .035 }),
    timing: s => ({ x: 195, y: H * .48, z: 1.05 + .05 * s.p + .02 * Math.sin(s.a * T) }),
    lever: s => ({ x: s.x + s.D0[0] * s.L0 * s.p, y: s.y + s.D0[1] * s.L0 * s.p, z: 1.1 + .1 * s.p, r: .03 * (s.p - .5) }),
    space: s => { const a = s.on.length ? s.X(Math.min(s.o.len, Math.max(...s.on) + s.o.max * .5)) : s.X(s.o.first); return { x: mix(195, a[0], .5), y: mix(H * .5, a[1], .5), z: 1.06 }; },
    tension: s => ({ x: 195, y: H * .5, z: 1.03 + .13 * s.f, r: Math.sin(time * 21) * .008 * s.f }),
    prove: s => { const q = s.want(); return { ...fit([s.src, s.dead, { x: 195, y: H - 90 }], 1.14), x: mix(195, q.x, .4), r: (q.x - 195) * .00012 }; },
    wait: s => ({ x: 195, y: H * .5, z: 1.02 + .16 * s.p }),
  };
  const cover = r => 1.004 + Math.abs(r) * H / (W + OX * 2) * 1.02;
  function hold(q) { const w = W + OX * 2; q.z = Math.max(q.z, cover(q.r)); const c = Math.cos(q.r), s = Math.abs(Math.sin(q.r)), hx = (w / 2 * c + H / 2 * s) / q.z, hy = (H / 2 * c + w / 2 * s) / q.z; q.x = hx * 2 >= w ? 195 : clamp(q.x, -OX + hx, W + OX - hx); q.y = hy * 2 >= H ? H / 2 : clamp(q.y, hy, H - hy); return q; }
  function tick(dt, s) {
    live = !s.v3 && !still.matches && !!AIM[s.verb]; if (!live) return; dt = Math.min(dt, 1 / 30);
    if (of !== s) { of = s; turn1 = -turn1; if (s.verb === 'lever') { s.D0 = { down: [0, 1], up: [0, -1], left: [-1, 0], right: [1, 0] }[s.o.dir || 'up']; s.L0 = s.o.len || 200; } Object.assign(v, { x: 195 + turn1 * 70, y: H * .56, z: 1.42, r: turn1 * .05 }); Object.assign(sv, { x: 0, y: 0, z: 0, r: 0 }); }
    let q = { x: 195, y: H / 2, z: 1.03, r: 0 }; try { q = { ...q, ...(AIM[s.verb](s) || {}) }; } catch (_) { /* a task with nothing left to aim at */ }
    if (s.end === 'win') { q.z *= 1.07; q.r = 0; } else if (s.end === 'lose') q.r = .035 * turn1; hold(q); if (![q.x, q.y, q.z, q.r].every(Number.isFinite)) q = { x: 195, y: H / 2, z: 1.03, r: 0 };
    /* a sprung arm: quick to go, one small settle. Never hurries while a finger is on the glass, unless the task is to follow */
    const k = s.age < .5 ? 90 : P.down && s.verb !== 'path' ? 46 : 74, c = 2 * Math.sqrt(k) * .82; for (const a of ['x', 'y', 'z', 'r']) { sv[a] += ((q[a] - v[a]) * k - sv[a] * c) * dt; v[a] += sv[a] * dt; } hold(v);
  }
  /* where a point on the glass is in the picture */
  const inv = (x, y) => { if (!live) return [x, y]; const a = x - 195, b = y - H / 2, c = Math.cos(v.r), s = Math.sin(v.r); return [(a * c + b * s) / v.z + v.x, (-a * s + b * c) / v.z + v.y]; };
  const on = f => { if (!live) return f(); g.save(); g.translate(195, H / 2); g.rotate(v.r); g.scale(v.z, v.z); g.translate(-v.x, -v.y); LENS.in = v.z; try { f(); } finally { LENS.in = 0; g.restore(); } };
  /* the far wall moves less */
  const far = f => { const was = LENS.in; if (!was) return f(); const d = .5, b = hold({ x: mix(195, v.x, d), y: mix(H / 2, v.y, d), z: 1 + (v.z - 1) * d, r: v.r }), k = b.z / v.z; g.save(); g.translate(v.x, v.y); g.scale(k, k); g.translate(-b.x, -b.y); LENS.in = b.z; f(); LENS.in = was; g.restore(); };
  /* the thumb, in picture terms. When the camera slides under a resting finger, the finger has not moved */
  const base = () => { if (live && P.down) [P.x, P.y] = inv(sx, sy); };
  return { in: 0, AIM, tick, on, far, inv, v,
    down(x, y) { sx = x; sy = y; thumb.down(...inv(x, y)); }, move(x, y) { base(); sx = x; sy = y; thumb.move(...inv(x, y)); }, ride() { if (!live || !P.down) return; base(); if (cur && cur.verb === 'land' && !cur.end && cur.move) cur.move(P.x, P.y); } };
})();
