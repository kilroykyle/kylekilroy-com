'use strict';
/* The drawing kit. Materials are worked out pixel by pixel once, kept, and reused, so wood has rings that bend
   round its knots, steel is brushed, gloves are leather and walls have roller stipple. Light comes from the upper left.
   The shapes on top stay a little too chunky on purpose. */

/* ---------- colour ---------- */
const J = [...Array(64)].map((_, i) => (Math.sin(i * 127.1 + 4) * 43758.5453) % 1);
const jit = i => J[((Math.round(i) * 7) % 64 + 64) % 64];
const memo = new Map(), once = (k, f) => { let v = memo.get(k); if (v === undefined) memo.set(k, v = f()); return v; };
const rgb = c => { const n = parseInt(c.length === 4 ? c.slice(1).replace(/./g, '$&$&') : c.slice(1), 16); return [n >> 16, n >> 8 & 255, n & 255]; };
function hsl(c) { const [r, q, b] = rgb(c).map(v => v / 255), M = Math.max(r, q, b), m = Math.min(r, q, b), d = M - m, l = (M + m) / 2; return [d ? (M === r ? ((q - b) / d + 6) % 6 : M === q ? (b - r) / d + 2 : (r - q) / d + 4) * 60 : 0, d ? d / (1 - Math.abs(2 * l - 1)) : 0, l]; }
/* a > 0 toward white, a < 0 toward a warm black */
const tint = (c, a = 0) => c[0] !== '#' || !a ? c : once(a + c, () => { const t = a > 0 ? [255, 252, 240] : [24, 15, 18]; return `rgb(${rgb(c).map((v, i) => Math.round(mix(v, t[i], Math.abs(a)))).join()})`; });

/* ---------- noise and textures ---------- */
const LAT = (() => { let s = 7; const a = new Float32Array(65536); for (let i = 0; i < a.length; i++) { s = (s * 16807) % 2147483647; a[i] = s / 2147483647; } return a; })();
const lat = (x, y, px, py) => LAT[((((x % px) + px) % px) * 157 + (((y % py) + py) % py) * 311) & 65535];
function vn(x, y, px = 256, py = 256) { const i = Math.floor(x), j = Math.floor(y), u = x - i, v = y - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v); return mix(mix(lat(i, j, px, py), lat(i + 1, j, px, py), a), mix(lat(i, j + 1, px, py), lat(i + 1, j + 1, px, py), a), b); }
const fbm = (x, y, px = 256, py = 256) => vn(x, y, px, py) * .5 + vn(x * 2, y * 2, px * 2, py * 2) * .27 + vn(x * 4, y * 4, px * 4, py * 4) * .15 + vn(x * 8, y * 8, px * 8, py * 8) * .08;
function pixels(w, h, f) { const c = document.createElement('canvas'); c.width = w; c.height = h; const q = c.getContext('2d', { willReadFrequently: true }), d = q.createImageData(w, h), a = d.data; let i = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++, i += 4) f(x, y, a, i); q.putImageData(d, 0, 0); return c; }
const relief = (v, k, a, i) => { a[i] = a[i + 1] = a[i + 2] = v > 0 ? 255 : 18; a[i + 3] = Math.min(255, Math.abs(v) * k); };
const TEX = {
  /* v > 0 lightens, v < 0 darkens whatever is under it. All of them tile at 256 */
  plastic: () => pixels(256, 256, (x, y, a, i) => relief(vn(x / 2, y / 2, 128, 128) - .5 + (fbm(x / 32, y / 32, 8, 8) - .5) * .8, 15, a, i)),
  steel: () => pixels(256, 256, (x, y, a, i) => relief((vn(x / 64, y, 4, 256) - .5) * .8 + (vn(x / 16, y, 16, 256) - .5) * .5 + (fbm(x / 64, y / 64, 4, 4) - .5) * 1.4, 74, a, i)),
  wood: () => pixels(256, 256, (x, y, a, i) => { const f = (y / 13 + fbm(x / 128, y / 32, 2, 8) * 5) % 1; relief((f < .82 ? .15 - f * .3 : -.45) + (vn(x / 32, y * 1, 8, 256) - .5) * .5, 105, a, i); }),
  conc: () => pixels(256, 256, (x, y, a, i) => { const p = vn(x / 3, y / 3, 85, 85); relief((fbm(x / 64, y / 64, 4, 4) - .5) * 2.2 + (LAT[(y * 256 + x) & 65535] - .5) * .5 - (p > .93 ? .9 : 0), 78, a, i); }),
  wall: () => pixels(256, 256, (x, y, a, i) => { const n = (q, r) => fbm(q / 7, r / 7, 37, 37); relief((n(x, y) - n(x + 1.5, y + 1.5)) * .9 + (fbm(x / 128, y / 128, 2, 2) - .5) * .5, 60, a, i); }),
  leather: () => pixels(256, 256, (x, y, a, i) => { const n = (q, r) => { let m = 9; const u = Math.floor(q / 8), v = Math.floor(r / 8); for (let s = -1; s < 2; s++) for (let t = -1; t < 2; t++) { const cx = (u + s + lat(u + s, v + t, 32, 32)) * 8, cy = (v + t + lat(u + s + 9, v + t + 5, 32, 32)) * 8; m = Math.min(m, hyp(q - cx, r - cy)); } return m; }; relief((.55 - n(x, y) / 9) * .9 + (fbm(x / 64, y / 64, 4, 4) - .5) * 1.5, 62, a, i); }),
  dirt: () => pixels(256, 256, (x, y, a, i) => relief((fbm(x / 26, y / 26, 10, 10) - .5) * 3 + (LAT[(y * 256 + x * 3) & 65535] - .5) * .7, 90, a, i)),
};
const pat = k => once('p' + k, () => g.createPattern(once('t' + k, TEX[k]), 'repeat'));
/* a pattern can die when the phone takes its graphics memory back, and a dead one silently stops everything drawn after it.
   So they are made again at every task, and everything stamped is dropped when the graphics come back */
const freshen = all => { for (const k of [...memo.keys()]) if (memo.get(k) instanceof CanvasPattern || all) memo.delete(k); if (all) { for (const c of stills.values()) c.width = 0; stills.clear(); stillPx = 0; } };
const MADE = {}; /* which colour is made of what. props.js fills it in */
/* a picture drawn once at screen sharpness and then stamped. Oldest ones are let go */
const stills = new Map(); let stillPx = 0;
function still(key, x, y, w, h, draw) {
  const m = g.getTransform(), k = clamp(hyp(m.a, m.b) * (typeof LENS !== 'undefined' && LENS.in ? 1.2 / LENS.in : 1), .4, 3), id = key + '|' + k.toFixed(2) + '|' + Math.round(w) + '|' + Math.round(h); let c = stills.get(id);
  if (!c) { c = document.createElement('canvas'); c.width = Math.ceil(w * k); c.height = Math.ceil(h * k); const keep = g; g = c.getContext('2d'); g.setTransform(k, 0, 0, k, -x * k, -y * k); try { draw(k); } finally { g = keep; } stillPx += c.width * c.height; while (stillPx > 14e6 && stills.size) { const [q, o] = stills.entries().next().value; stillPx -= o.width * o.height; stills.delete(q); o.width = 0; } } else stills.delete(id);
  stills.set(id, c); g.drawImage(c, x, y, w, h);
}

/* ---------- solid things ---------- */
let DX = 0, DY = 1; /* which way is down on the screen, in the units being drawn in */
function down() { const m = g.getTransform(), u = -m.c, v = m.a, d = hyp(u, v) || 1, s = m.a * m.d - m.b * m.c < 0 ? -1 : 1; DX = u / d * s; DY = v / d * s; }
const SH = 'rgba(12,9,18,.2)';
/* paint the current path as a solid thing. b: its box, in drawing units */
function solid(path, f, lw, halo, x, y, w, h, mat) {
  if (!lw && !halo && !mat || f[0] !== '#') { path(); g.fillStyle = f; g.fill(); return; }
  const z = Math.min(w, h), lift = halo ? clamp(z * .1, 1.5, 7) : 0; down(); const rx = DY, ry = -DX, lx = (DX + rx) * .7, ly = (DY + ry) * .7;
  if (halo) { path(lx * lift * 1.5, ly * lift * 1.5); g.fillStyle = 'rgba(12,9,18,.17)'; g.fill(); g.lineJoin = 'round'; for (const [q, a] of [[1.1, .08], [2.4, .05]]) { g.lineWidth = lift * q; g.strokeStyle = `rgba(12,9,18,${a})`; g.stroke(); } path(lx * 1.6, ly * 1.6); g.fillStyle = 'rgba(12,9,18,.26)'; g.fill(); }
  const c = Math.abs(rx) * w / 2 + Math.abs(ry) * h / 2, d = Math.abs(DX) * w / 2 + Math.abs(DY) * h / 2, mx = x + w / 2, my = y + h / 2, k = clamp(100 / Math.max(w, 1), .4, 1), q = z > 9, G = g.createLinearGradient(mx - rx * c - DX * d * .5, my - ry * c - DY * d * .5, mx + rx * c + DX * d * .5, my + ry * c + DY * d * .5);
  G.addColorStop(0, tint(f, .3 * k)); G.addColorStop(.4, f); G.addColorStop(1, tint(f, -.3 * k)); path(); g.fillStyle = G; g.fill();
  if (q) { g.fillStyle = pat(mat || MADE[f] || 'plastic'); g.fill(); g.save(); g.clip(); const b = clamp(z * .035, .8, 2.4); g.lineJoin = 'round'; g.lineWidth = b * 2; path(-lx * b, -ly * b); g.strokeStyle = 'rgba(12,8,14,.26)'; g.stroke(); path(lx * b * 1.1, ly * b * 1.1); g.strokeStyle = f === INK ? 'rgba(255,255,255,.2)' : 'rgba(255,253,244,.5)'; g.stroke(); g.restore(); path(); }
  if (lw) { g.lineJoin = 'round'; g.strokeStyle = tint(f, -.8); g.lineWidth = Math.min(1.7, lw * .48); g.stroke(); }
}
function pg(p, f, lw = 3.5, halo = 1, mat) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const [x, y] of p) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const n = p.length, k = lw ? .2 : .08; solid((dx = 0, dy = 0) => { g.beginPath(); for (let i = 0; i < n; i++) { const a = p[(i + n - 1) % n], b = p[i], c = p[(i + 1) % n], d1 = hyp(a[0] - b[0], a[1] - b[1]) || 1, d2 = hyp(c[0] - b[0], c[1] - b[1]) || 1, r = Math.min(d1 * k, d2 * k, 9), sx = b[0] + (a[0] - b[0]) / d1 * r + dx, sy = b[1] + (a[1] - b[1]) / d1 * r + dy; i ? g.lineTo(sx, sy) : g.moveTo(sx, sy); g.quadraticCurveTo(b[0] + dx, b[1] + dy, b[0] + (c[0] - b[0]) / d2 * r + dx, b[1] + (c[1] - b[1]) / d2 * r + dy); } g.closePath(); }, f, lw, halo, x0, y0, x1 - x0, y1 - y0, mat);
}
/* a flowing outline: [x, y] is a corner, [cx, cy, x, y] bends to it */
function form(p, f, lw = 3.5, halo = 1, mat) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const q of p) { const x = q[q.length - 2], y = q[q.length - 1]; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  solid((dx = 0, dy = 0) => { g.beginPath(); p.forEach((q, i) => !i ? g.moveTo(q[0] + dx, q[1] + dy) : q.length === 4 ? g.quadraticCurveTo(q[0] + dx, q[1] + dy, q[2] + dx, q[3] + dy) : g.lineTo(q[0] + dx, q[1] + dy)); g.closePath(); }, f, lw, halo, x0, y0, x1 - x0, y1 - y0, mat);
}
function rr(x, y, w, h, r) { if (w < 0) { x += w; w = -w; } if (h < 0) { y += h; h = -h; } r = Math.min(r, w / 2, h / 2); g.beginPath(); g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath(); }
const box = (x, y, w, h, f, lw = 3.5, halo = 1, mat) => { const r = clamp(Math.min(Math.abs(w), Math.abs(h)) * .13, 1, 8); solid((dx = 0, dy = 0) => rr(x + dx, y + dy, w, h, r), f, lw, halo, x, y, w, h, mat); };
function ell(x, y, rx, ry, f, lw = 3.5, halo = 1, rot = 0) {
  rx = Math.abs(rx); ry = Math.abs(ry); solid((dx = 0, dy = 0) => { g.beginPath(); g.ellipse(x + dx, y + dy, rx, ry, rot, 0, T); }, f, lw, halo, x - rx, y - ry, rx * 2, ry * 2);
  if (rx > 5 && MADE[f] === 'steel' && g.createConicGradient) { const G = g.createConicGradient(.6, x, y); [0, .14, .27, .4, .52, .66, .8, 1].forEach((q, i) => G.addColorStop(q, i % 2 ? 'rgba(10,8,14,.2)' : 'rgba(255,255,250,.42)')); g.fillStyle = G; g.beginPath(); g.ellipse(x, y, rx * .94, ry * .94, rot, 0, T); g.fill(); } /* turned metal */
}
const disc = (x, y, r, f, lw = 3.5, halo = 1) => ell(x, y, r, r, f, lw, halo);
function soft(p) {
  g.beginPath(); g.moveTo(p[0][0], p[0][1]);
  for (let i = 1; i < p.length - 1; i++) g.quadraticCurveTo(p[i][0], p[i][1], (p[i][0] + p[i + 1][0]) / 2, (p[i][1] + p[i + 1][1]) / 2);
  const e = p[p.length - 1]; g.lineTo(e[0], e[1]);
}
/* wire, cable, pipe: a round thing, turned from dark to light in thin passes, with a run of light along the top */
function tube(p, w, f, halo = 1) {
  g.lineCap = g.lineJoin = 'round'; if (f[0] !== '#') { soft(p); g.lineWidth = w; g.strokeStyle = f; g.stroke(); return; }
  down(); const lay = (d, lw, c) => { g.save(); g.translate(-(DX + DY) * d, -(DY - DX) * d); soft(p); g.lineWidth = lw; g.strokeStyle = c; g.stroke(); g.restore(); }, dark = f === INK, l = once('l' + f, () => hsl(f)[2]), metal = f === CU || MADE[f] === 'steel';
  if (halo) for (const [o, q, a] of [[.16, 1.35, .09], [.13, 1.12, .12], [.07, 1.05, .16]]) { g.save(); g.translate((DX + DY) * (w * o + 1.4), (DY - DX) * (w * o + 1.4)); soft(p); g.lineWidth = w * q; g.strokeStyle = `rgba(12,9,18,${a})`; g.stroke(); g.restore(); }
  lay(0, w + 1.4, dark ? '#040506' : tint(f, l > .8 ? -.6 : -.76)); lay(0, w - .4, dark ? '#121517' : tint(f, -.42));
  if (w > 4) { const n = w > 9 ? 5 : 2; for (let i = 1; i <= n; i++) { const u = i / n; lay(w * .13 * u, w * (.92 - .55 * u), dark ? tint('#181b1e', u * .2) : tint(f, mix(-.3, .16, u))); } }
  if (w > 6) { lay(w * .17, w * .2, dark ? 'rgba(255,255,255,.17)' : `rgba(255,253,240,${metal ? .6 : .3})`); lay(w * .185, w * .075, dark ? 'rgba(255,255,255,.55)' : 'rgba(255,255,250,.9)'); }
}
function line(x0, y0, x1, y1, w = 3, c = INK) { g.lineCap = 'round'; g.lineWidth = c === INK && w <= 4 ? w * .6 : w; g.strokeStyle = c; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke(); }
const cuts = () => {};
const FONT = '"Barlow Semi Condensed","Arial Narrow",sans-serif';
function txt(s, x, y, z, c = INK, al = 'center') { g.font = `700 ${z}px ${FONT}`; g.textAlign = al; g.textBaseline = 'middle'; g.fillStyle = c; g.fillText(s, x, y); }
/* big letters with a heavy ink edge */
function shout(s, x, y, z, c = AMB) { g.font = `700 ${z}px ${FONT}`; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.lineWidth = z * .2; g.strokeStyle = 'rgba(12,9,18,.28)'; g.strokeText(s, x + z * .04, y + z * .08); g.strokeStyle = INK; g.strokeText(s, x, y); const G = g.createLinearGradient(0, y - z * .4, 0, y + z * .4); G.addColorStop(0, tint(c, .35)); G.addColorStop(.62, c); G.addColorStop(1, tint(c, -.12)); g.fillStyle = G; g.fillText(s, x, y); }
/* light that really blooms */
function glow(x, y, r, c = AMB) {
  const [a, b, d] = rgb(c), q = r * (3.8 + Math.sin(time * 2.4) * .16), G = g.createRadialGradient(x, y, r * .3, x, y, q), k = v => `rgba(${a},${b},${d},${v})`; g.save(); g.globalCompositeOperation = 'lighter'; G.addColorStop(0, k(.6)); G.addColorStop(.3, k(.24)); G.addColorStop(1, k(0)); g.fillStyle = G; g.beginPath(); g.arc(x, y, q, 0, T); g.fill(); g.restore();
  const C = g.createRadialGradient(x, y, 0, x, y, r); C.addColorStop(0, '#fffef4'); C.addColorStop(.6, tint(c, .55)); C.addColorStop(1, c); g.fillStyle = C; g.beginPath(); g.arc(x, y, r, 0, T); g.fill();
}
const at = (x, y, r, k, f) => { g.save(); g.translate(x, y); if (r) g.rotate(r); if (k !== 1) g.scale(k, k); f(); g.restore(); };

/* ---------- lumber ---------- rings bend round the knots; seed gives each stick its own */
const STICK = [[226, 190, 138], [178, 128, 72], [88, 54, 26]];
function plank(w, h, seed, k, o = {}) { /* w across the grain, h along it, k pixels a unit */
  const W0 = Math.ceil(w * k), H0 = Math.ceil(h * k), r0 = clamp(w * .11, 2, 13), n = o.clear ? 0 : Math.max(1, Math.round(h / Math.max(130, w * 2.6))), kn = [...Array(n)].map((_, i) => [w * (.5 + jit(seed + i * 5) * .3), h * ((i + .5) / n + jit(seed * 3 + i) * .28 / n), r0 * (.65 + Math.abs(jit(seed + i * 11)) * .7)]), per = clamp(w * .13, 3, 15), [a0, a1, a2] = o.c || STICK, wob = 5 + w * .05;
  return pixels(W0, H0, (px, py, d, i) => {
    const x = px / k, y = py / k; let f = x + (fbm(x / 40 + seed, y / 170 + seed) - .5) * wob * 2.6, dark = 0, near = 0;
    for (const [kx, ky, r] of kn) { const dx = x - kx, dy = (y - ky) * .5, D = Math.sqrt(dx * dx + dy * dy); if (D < r * 5) { const q = Math.exp(-(D * D) / (r * r * 3.6)); f = mix(f, kx + D * 1.05, q); near = Math.max(near, q); if (D < r) dark = Math.max(dark, 1 - (D / r) ** 3); } }
    const p = ((f / per) % 1 + 1) % 1, ring = p < .74 ? p * .45 : .33 + (p - .74) * 2.3 * (1 - p) * 7, fib = vn(x * 1.9, y / 22 + seed * 3) - .5, big = fbm(x / 60 + 9, y / 110 + seed) - .5; let t = clamp(ring * .72 + fib * .34 + big * .6 + near * .12, 0, 1);
    for (let c = 0; c < 3; c++) { let v = mix(a0[c], a1[c], t); if (dark) v = mix(v, mix(a2[c], a1[c], ring * .5), dark * .85); d[i + c] = v; } d[i + 3] = 255;
  });
}
function edge(x, y, w, h, flat) { const G = flat ? g.createLinearGradient(0, y, 0, y + h) : g.createLinearGradient(x, 0, x + w, 0), z = flat ? h : w, e = Math.min(.12, 3 / z); G.addColorStop(0, 'rgba(255,240,205,.55)'); G.addColorStop(e, 'rgba(255,240,205,.08)'); G.addColorStop(1 - e * 2.2, 'rgba(40,20,5,.12)'); G.addColorStop(1, 'rgba(40,20,5,.55)'); g.fillStyle = G; g.fillRect(x, y, w, h); }
/* flat: lying on its side, h is then how deep it is and w how long */
function lumber(x, y, h, w = 34, flat) {
  if (flat) { const X = x - w / 2; g.fillStyle = 'rgba(10,6,4,.2)'; g.fillRect(X, y + h, w, 11); g.fillStyle = 'rgba(10,6,4,.35)'; g.fillRect(X, y + h, w, 4); still('fl' + Math.round(y), X, y, w, h, k => { g.save(); g.translate(X, y + h); g.rotate(-Math.PI / 2); g.drawImage(plank(h, w, Math.round(y) % 40, k), 0, 0, h, w); g.restore(); edge(X, y, w, h, 1); for (const q of [60, 195, 330]) for (const s of [-7, 7]) { const nx = q + s, ny = y + h * (s < 0 ? .32 : .66); g.fillStyle = 'rgba(30,14,4,.45)'; g.beginPath(); g.arc(nx + .6, ny + .8, 3, 0, T); g.fill(); g.fillStyle = '#8b8d8c'; g.beginPath(); g.arc(nx, ny, 2.2, 0, T); g.fill(); g.fillStyle = '#d9dcda'; g.beginPath(); g.arc(nx - .6, ny - .6, .9, 0, T); g.fill(); } }); return; }
  const X = x - w / 2, sd = clamp(w * .18, 5, 20); for (const [d, a] of [[sd + 12, .12], [sd + 5, .2]]) { g.fillStyle = `rgba(10,6,4,${a})`; g.fillRect(X + w, y, d, h); }
  still('st' + Math.round(x) + ',' + Math.round(w), X, y, w + sd, h, k => {
    g.drawImage(plank(w, h, Math.abs(Math.round(x)) % 53, k), X, y, w, h); edge(X, y, w, h); g.drawImage(plank(sd, h, 3, k, { clear: 1 }), X + w, y, sd, h); const G = g.createLinearGradient(X + w, 0, X + w + sd, 0); G.addColorStop(0, 'rgba(46,24,8,.5)'); G.addColorStop(1, 'rgba(30,14,4,.72)'); g.fillStyle = G; g.fillRect(X + w, y, sd, h);
    if (h > 300 && Math.round(x) % 2) at(X + w * .52, y + h * .4, -Math.PI / 2, 1, () => { txt('KD-HT  S-P-F  STUD', 0, 0, Math.min(w * .3, 11), "rgba(30,40,70,.42)"); });
  });
}
/* the back of the wall between the studs: old lath, or new sheathing */
function lath(sheath) {
  const x0 = -OX - 6, w = W + OX * 2 + 12; still('lath' + !!sheath, x0, 0, w, H, k => {
    if (sheath) { g.fillStyle = '#a5804f'; g.fillRect(x0, 0, w, H); for (let i = 0; i < w * H / 95; i++) { const a = LAT[i * 3 & 65535], b = LAT[i * 7 + 5 & 65535], c = LAT[i * 11 + 9 & 65535], q = LAT[i * 13 + 2 & 65535]; at(x0 + a * w, b * H, c * 3.1, 1, () => { g.fillStyle = `rgba(${150 + q * 80 | 0},${108 + q * 66 | 0},${58 + q * 48 | 0},.8)`; g.beginPath(); g.moveTo(-14 - q * 12, -2); g.lineTo(12, -4 - c * 3); g.lineTo(15 + q * 9, 2); g.lineTo(-9, 4 + a * 3); g.fill(); g.strokeStyle = 'rgba(60,34,10,.28)'; g.lineWidth = .7; g.stroke(); }); } }
    else { g.fillStyle = '#17120e'; g.fillRect(x0, 0, w, H); const c = [[134, 112, 84], [92, 73, 52], [48, 34, 22]]; for (let y = -4, i = 0; y < H; y += 20, i++) { const cut = x0 + ((i * 137) % 390); for (const [a, b] of [[x0, cut - 2], [cut + 2, x0 + w]]) if (b - a > 4) { g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(a, y + 15, b - a, 3); g.save(); g.translate(a, y + 15); g.rotate(-Math.PI / 2); g.drawImage(plank(15, b - a, i * 3 % 50, Math.min(k, 1.6), { c }), 0, 0, 15, b - a); g.restore(); edge(a, y, b - a, 15, 1); } } }
    const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, 'rgba(10,6,14,.62)'); G.addColorStop(.3, 'rgba(10,6,14,.3)'); G.addColorStop(1, 'rgba(10,6,14,.5)'); g.fillStyle = G; g.fillRect(x0, 0, w, H);
  });
}

/* ---------- walls ---------- a plain grey one is the steel bench: two bands and four slotted screws */
const wallTone = c => once('w' + c, () => { const [h, s, l] = hsl(c); return s < .2 ? l > .86 ? '#dcdedb' : l < .27 ? '#474e52' : '#a3adb2' : `#${rgb(c).map(v => Math.round(mix(v, l * 255, .22)).toString(16).padStart(2, '0')).join('')}`; });
function slot(x, y, r = 10) { ell(x, y, r, r, GRY, 3, 1); g.lineCap = 'butt'; g.strokeStyle = 'rgba(12,14,16,.75)'; g.lineWidth = r * .26; const a = x * .7 + y; at(x, y, a, 1, () => { g.beginPath(); g.moveTo(-r * .8, 0); g.lineTo(r * .8, 0); g.stroke(); }); }
/* the key light: brighter up and left, falling off into the corners */
function falloff(x0, w, a = 1) { let G = g.createRadialGradient(x0 + w * .34, H * .24, 20, x0 + w * .42, H * .4, hyp(w, H) * .74); G.addColorStop(0, `rgba(255,246,222,${.26 * a})`); G.addColorStop(.42, 'rgba(255,246,222,0)'); G.addColorStop(.6, 'rgba(14,8,22,0)'); G.addColorStop(1, `rgba(14,8,22,${.42 * a})`); g.fillStyle = G; g.fillRect(x0, -6, w, H + 12); }
const bg = (c, kind) => typeof LENS === 'undefined' ? bg0(c, kind) : LENS.far(() => bg0(c, kind));
function bg0(c, kind) {
  const x0 = -OX - 6, w = W + OX * 2 + 12; still('bg' + c + kind, x0, -6, w, H + 12, () => {
    const b = kind === 'raw' ? c : wallTone(c), steel = !kind && hsl(c)[1] < .2, sky = c === SKY || c === NIGHT, lo = tint(b, -.3), hi = tint(b, .2); g.fillStyle = b; g.fillRect(x0, -6, w, H + 12);
    if (sky) { const G = g.createLinearGradient(0, 0, 0, H); G.addColorStop(0, tint(c, -.12)); G.addColorStop(.7, tint(c, c === SKY ? .5 : .16)); g.fillStyle = G; g.fillRect(x0, -6, w, H + 12); if (c === SKY) for (let i = 0; i < 26; i++) { const x = x0 + Math.abs(jit(i)) * w, y = 60 + Math.abs(jit(i + 7)) * H * .4, r = 24 + Math.abs(jit(i + 3)) * 44, q = g.createRadialGradient(x, y, 2, x, y, r); q.addColorStop(0, 'rgba(255,255,255,.3)'); q.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); } else for (let i = 0; i < 40; i++) { g.fillStyle = `rgba(255,250,230,${.3 + Math.abs(jit(i + 9)) * .5})`; g.fillRect(x0 + Math.abs(jit(i * 3)) * w, Math.abs(jit(i * 5 + 2)) * H * .7, 1.5, 1.5); } return; }
    if (kind === 'brick') { g.fillStyle = tint(b, -.42); g.fillRect(x0, 0, w, H); g.fillStyle = pat('conc'); g.fillRect(x0, 0, w, H); for (let y = -4, r = 0; y < H; y += 40, r++) for (let x = Math.floor(x0 / 92) * 92 - (r % 2 ? 46 : 0); x < x0 + w; x += 92) { const f = tint(b, jit(x / 46 + r * 5) * .2); rr(x + 2, y + 2, 87, 35, 2.5); g.fillStyle = f; g.fill(); g.fillStyle = pat('conc'); g.fill(); g.fillStyle = 'rgba(255,248,230,.22)'; g.fillRect(x + 3, y + 2, 85, 1.6); g.fillStyle = 'rgba(10,6,14,.28)'; g.fillRect(x + 3, y + 35, 85, 2); } }
    else if (kind === 'tile') { g.fillStyle = tint(b, -.34); g.fillRect(x0, 0, w, H); for (let y = 0, r = 0; y < H; y += 58, r++) for (let x = Math.floor(x0 / 58) * 58; x < x0 + w; x += 58) { rr(x + 1.5, y + 1.5, 55, 55, 3); const G = g.createLinearGradient(x, y, x + 58, y + 58), q = jit(x / 58 + r * 9) * .08; G.addColorStop(0, tint(b, .4 + q)); G.addColorStop(.35, tint(b, .06 + q)); G.addColorStop(1, tint(b, -.1 + q)); g.fillStyle = G; g.fill(); } }
    else if (kind === 'board') { const wood = hsl(c)[1] > .12 && hsl(c)[0] < 50; for (let x = Math.floor(x0 / 65) * 65, i = 0; x < x0 + w; x += 65, i++) { g.fillStyle = tint(b, jit(i) * .07); g.fillRect(x, 0, 65, H); if (!wood) { g.save(); g.translate(x, 0); g.rotate(Math.PI / 2); g.fillStyle = pat('wood'); g.globalAlpha = .4; g.fillRect(0, -65, H, 65); g.restore(); } else g.drawImage(once('bp' + i % 4, () => plank(65, H, i % 4 * 9 + 2, 1.4, { c: [[96, 78, 58], [62, 47, 33], [30, 20, 12]] })), x, 0, 65, H); g.fillStyle = 'rgba(8,4,10,.5)'; g.fillRect(x, 0, 2, H); g.fillStyle = 'rgba(8,4,10,.16)'; g.fillRect(x - 5, 0, 5, H); g.fillStyle = 'rgba(255,248,230,.2)'; g.fillRect(x + 2, 0, 1.5, H); } }
    else if (kind === 'paper') { g.fillStyle = pat('wall'); g.fillRect(x0, 0, w, H); for (let x = Math.floor(x0 / 65) * 65, i = 0; x < x0 + w; x += 65, i++) { g.fillStyle = lo; g.globalAlpha = .6; g.fillRect(x, 0, 3, H); g.fillRect(x + 7, 0, 1.2, H); for (let y = 30 + (i % 2) * 33; y < H; y += 66) { g.beginPath(); for (let q = 0; q < 6; q++) g.ellipse(x + 36 + Math.cos(q * 1.047) * 5, y + Math.sin(q * 1.047) * 5, 4, 2, q * 1.047, 0, T); g.fill(); } g.globalAlpha = 1; } }
    else { g.fillStyle = pat(steel ? 'steel' : kind === 'raw' ? 'plastic' : 'wall'); g.fillRect(x0, 0, w, H); }
    if (steel) { for (const [y, h] of [[0, 60], [H - 58, 64]]) { g.fillStyle = 'rgba(14,16,20,.18)'; g.fillRect(x0, y, w, h); } g.fillStyle = 'rgba(255,255,255,.4)'; g.fillRect(x0, 60, w, 1.4); g.fillStyle = 'rgba(10,8,14,.4)'; g.fillRect(x0, 58, w, 2); g.fillRect(x0, H - 60, w, 1.6); for (const x of [30, W - 30]) for (const y of [84, H - 84]) slot(x, y); }
    falloff(x0, w);
  });
}
function floor(y, c = '#7a5f3e') {
  const x0 = -OX - 6, w = W + OX * 2 + 12, b = c === INK ? '#7a5f3e' : c, wood = b === '#7a5f3e'; still('fl' + b, x0, y - 12, w, H - y + 18, () => {
    g.fillStyle = b; g.fillRect(x0, y, w, H - y + 6); if (wood) for (let x = x0 - 40, i = 0; x < x0 + w; x += 74, i++) { g.save(); g.beginPath(); g.moveTo(195 + (x - 195) * .82, y); g.lineTo(195 + (x + 74 - 195) * .82, y); g.lineTo(195 + (x + 74 - 195) * 1.2, H + 6); g.lineTo(195 + (x - 195) * 1.2, H + 6); g.clip(); g.drawImage(once('fp' + i % 3, () => plank(110, 100, i % 3 * 7 + 1, 1.2, { clear: 1, c: [[150, 118, 78], [104, 74, 44], [60, 40, 22]] })), 195 + (x - 195) * 1.2 - 20, y, 150, H - y + 6); g.restore(); line(195 + (x - 195) * .82, y, 195 + (x - 195) * 1.2, H + 6, 1.6, 'rgba(20,10,4,.55)'); } else { g.fillStyle = pat('conc'); g.fillRect(x0, y, w, H - y + 6); }
    let G = g.createLinearGradient(0, y, 0, H); G.addColorStop(0, 'rgba(12,8,16,.4)'); G.addColorStop(.35, 'rgba(12,8,16,.05)'); G.addColorStop(1, 'rgba(12,8,16,.34)'); g.fillStyle = G; g.fillRect(x0, y, w, H - y + 6); G = g.createLinearGradient(0, y - 12, 0, y); G.addColorStop(0, 'rgba(12,8,16,0)'); G.addColorStop(1, 'rgba(12,8,16,.34)'); g.fillStyle = G; g.fillRect(x0, y - 12, w, 12);
  });
}

/* cues are always the same orange, so your eye finds them */
const chev = (r = 1) => { for (const [lw, c, d] of [[13 * r, SH, 3], [9 * r, HOT, 0]]) { g.lineCap = g.lineJoin = 'round'; g.lineWidth = lw; g.strokeStyle = c; g.beginPath(); g.moveTo(-9 * r + d, -18 * r + d); g.lineTo(9 * r + d, d); g.lineTo(-9 * r + d, 18 * r + d); g.stroke(); } };
function arrow(x, y, a = Math.PI / 2, z = 1) { const b = Math.sin(time * 6) * 7; at(x + Math.cos(a) * b, y + Math.sin(a) * b, a, z, () => chev()); }
function ring(x, y, r = 30) { const q = (time * 1.3) % 1; g.strokeStyle = `rgba(255,90,31,${(1 - q) * .5})`; g.lineWidth = 4; g.beginPath(); g.arc(x, y, r * (.9 + q * .7), 0, T); g.stroke(); g.strokeStyle = HOT; g.lineWidth = 5; g.beginPath(); g.arc(x, y, r + Math.sin(time * 7) * 3, 0, T); g.stroke(); }
function turn(x, y, r = 70) { const a = time * 4; g.lineCap = 'round'; for (const [w, c, d] of [[11, SH, 3], [8, HOT, 0]]) { g.strokeStyle = c; g.lineWidth = w; g.beginPath(); g.arc(x + d, y + d, r, a, a + 4.2); g.stroke(); } at(x + Math.cos(a + 4.25) * r, y + Math.sin(a + 4.25) * r, a + 4.25 + Math.PI / 2, 1, () => chev(.9)); }

/* ---------- living things ---------- small, and seen from behind. No faces */
function head(x, y, k, o = {}) { at(x, y, 0, k, () => { ell(0, 0, 19, 23, SKIN, 3); if (o.hair !== 'bald') form([[-21, 2], [-24, -20, -8, -27], [10, -31, 21, -16], [23, 0, 19, 6], [10, 16, 0, 16], [-14, 16, -21, 2]], '#3a2c22', 2.5, 0, 'leather'); }); }
function person(x, y, k, o = {}) {
  at(x, y, 0, k, () => { for (const q of [-12, 12]) { box(q - 10, -60, 20, 56, '#3c4b63', 3, 0, 'leather'); box(q - 12, -9, 24, 11, '#6b4526', 2.5, 0, 'leather'); }
    for (const q of [-1, 1]) tube([[q * 28, -104], [q * 40, -84], [q * 36, -58]], 15, o.coat || SLATE, 0); form([[-20, -116], [0, -122, 20, -116], [33, -112, 32, -94], [30, -50], [0, -44, -30, -50], [-32, -94], [-33, -112, -20, -116]], o.coat || SLATE, 3.5, 1, 'leather'); rect(-30, -82, 60, 9, '#d8e04a'); rect(-30, -79.5, 60, 4, '#f4f6f4'); });
  head(x, y - 136 * k, k, o);
}
function cat(x, y, k, o = {}) { at(x, y, 0, k, () => { tube([[18, -6], [40, -8], [42, -30 + Math.sin(time * 3) * 5]], 6, INK, 0); form([[-10, -48], [-30, -20, -24, 0], [0, 4, 24, 0], [30, -20, 10, -48]], INK, 2, 0, 'leather'); form([[-19, -70], [-19, -92], [-7, -81], [0, -84, 7, -81], [19, -92], [19, -70], [20, -46, 0, -46], [-20, -46, -19, -70]], INK, 2, 0, 'leather'); for (const q of [-7, 7]) ell(q, -66, 3.5, o.shut ? 1 : 3.5, AMB, 0, 0); }); }
function car(x, y, k, c = TEAL, dir = 1) { /* from the side; x,y is the middle of the ground line */
  at(x, y, 0, 1, () => { g.scale(dir * k, k); g.fillStyle = SH; g.beginPath(); g.ellipse(4, -1, 68, 6, 0, 0, T); g.fill();
    form([[-62, -14], [-60, -30], [-56, -37, -40, -38], [-26, -58, -10, -59], [14, -59], [28, -56, 38, -39], [58, -37, 62, -28], [62, -13]], c, 3.5, 0); form([[-32, -39], [-20, -53], [-1, -53], [-1, -39]], '#26323a', 2, 0); form([[4, -39], [4, -53], [14, -53], [29, -39]], '#26323a', 2, 0); line(1, -38, 1, -16, 2); line(-58, -24, 58, -24, 1.6, 'rgba(255,255,255,.4)'); box(55, -31, 7, 7, '#fff3c4', 1.5, 0); box(-62, -31, 5, 8, RED, 1.5, 0);
    for (const q of [-36, 37]) { disc(q, -11, 13, INK, 2, 0); disc(q, -11, 7.5, STEEL, 2, 0); disc(q, -11, 2, INK, 0, 0); } });
}
function bulb(x, y, r, on) {
  if (on) glow(x, y, r * 1.6); box(x - r * .38, y - r * 1.75, r * .76, r * .8, BRASS, 3); for (const q of [1.55, 1.35, 1.15]) line(x - r * .36, y - r * q, x + r * .36, y - r * q + 2, 2);
  const G = g.createRadialGradient(x - r * .3, y - r * .35, r * .1, x, y, r); if (on) { G.addColorStop(0, '#fffef2'); G.addColorStop(.7, '#ffe9a6'); G.addColorStop(1, '#f5b93c'); } else { G.addColorStop(0, 'rgba(255,255,255,.85)'); G.addColorStop(.4, 'rgba(214,226,226,.45)'); G.addColorStop(1, 'rgba(120,140,146,.75)'); } g.fillStyle = G; g.beginPath(); g.arc(x, y, r, 0, T); g.fill(); g.strokeStyle = 'rgba(20,24,30,.6)'; g.lineWidth = 1.4; g.stroke();
  g.strokeStyle = on ? '#c65a10' : '#4a4038'; g.lineWidth = 1.8; g.beginPath(); for (let i = 0; i < 7; i++) g.lineTo(x - r * .4 + i * r * .13, y + (i % 2 ? -r * .3 : r * .15)); g.stroke();
}
function knob(x, y, r, f = AMB) { disc(x, y, r, f, 4); disc(x, y, r * .55, f, 3, 0); }
/* the last thing over every picture: a breath of shade in the corners */
const finish = () => { const x0 = -OX - 6, w = W + OX * 2 + 12, G = g.createRadialGradient(195, H * .44, H * .38, 195, H * .46, hyp(w, H) * .62); G.addColorStop(0, 'rgba(14,8,22,0)'); G.addColorStop(1, 'rgba(14,8,22,.3)'); g.fillStyle = G; g.fillRect(x0, -6, w, H + 12); };
