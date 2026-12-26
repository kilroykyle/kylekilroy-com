'use strict';
/* Shared by every job: the stage, the thumb, the sound, and the drawing kit.
   Clean ink outlines, light from the left, a hard shadow down to the right, and materials that look like themselves:
   wood has grain, jackets have print, copper shines.
   The stage is always 390 units wide. H is however tall the phone allows (540 or more). */
const $ = i => document.getElementById(i), T = Math.PI * 2, W = 390;
const INK = '#16181a', PAPER = '#f6f3ea', DIM = '#c9c7bb', TEAL = '#4b948d', RUST = '#c2694a', OCHRE = '#d8a63c',
  SLATE = '#4f7fb8', PLUM = '#7b6694', MOSS = '#4c9a52', AMB = '#f7bd2e', RED = '#e0402c', HOT = '#ff5a1f', SKIN = '#c9a184';
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
const rnd = (a, b) => a + Math.random() * (b - a), int = (a, b) => Math.floor(rnd(a, b + 1)), pick = a => a[Math.floor(Math.random() * a.length)];
const clamp = (v, a, b) => Math.max(a, Math.min(b, v)), hyp = Math.hypot, mix = (a, b, t) => a + (b - a) * t;
const shuffle = a => { for (let i = a.length - 1; i > 0; i--) { const j = int(0, i); [a[i], a[j]] = [a[j], a[i]]; } return a; };

const cv = $('c');
const NAME = 'Little Big Jobs'; /* the game's name on screen. The page title in index.html is the only other place */
let g = cv.getContext('2d'), S = 1, H = 600, OX = 0, time = 0;
function fit() {
  const r = cv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2.5);
  if (!r.width || !r.height) return;
  cv.width = Math.round(r.width * d); cv.height = Math.round(r.height * d);
  S = Math.min(r.width / W, r.height / 540); H = r.height / S; OX = (r.width / S - W) / 2;
  cv.k = S * d; cv.left = r.left; cv.top = r.top;
}

/* ---------- sound: all of it is synthesised. Round and close, like good switches ---------- */
let ac = null, out, vol, room, noise, quiet = false;
function wake() {
  if (!ac) try {
    ac = new (window.AudioContext || window.webkitAudioContext)();
    out = ac.createDynamicsCompressor(); vol = ac.createGain(); vol.gain.value = quiet ? 0 : 1; out.connect(vol).connect(ac.destination);
    const n = ac.sampleRate; noise = ac.createBuffer(1, n, n); const d = noise.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    const ir = ac.createBuffer(2, n * .7, n); for (let c = 0; c < 2; c++) { const q = ir.getChannelData(c); for (let i = 0; i < q.length; i++) q[i] = (Math.random() * 2 - 1) * (1 - i / q.length) ** 4; } /* a small warm room */
    const cv0 = ac.createConvolver(); cv0.buffer = ir; room = ac.createGain(); room.gain.value = .16; room.connect(cv0).connect(vol);
  } catch (e) { ac = null; }
  if (ac && ac.state !== 'running') ac.resume().catch(() => {});
}
/* not everybody talks at once: small sounds wait their turn, big ones get through, and nothing goes past ten voices */
let voices = [], ration = 4, rationT = 0;
function admit(v, dur, at) {
  if (!ac || ac.state !== 'running') return false;
  const t = ac.currentTime; ration = Math.min(4, ration + Math.max(0, t - rationT) * 9); rationT = t; voices = voices.filter(e => e > t);
  if (voices.length >= (at ? 10 : 8) || v < .3 && !at && (voices.length >= 4 || ration < 1)) return false;
  if (!at) ration = Math.max(0, ration - 1); voices.push(t + at + dur); return true;
}
function burst(f, q, dur, v, type = 'bandpass', at = 0) {
  if (!admit(v, dur, at)) return;
  const t = ac.currentTime + at, s = ac.createBufferSource(), b = ac.createBiquadFilter(), a = ac.createGain();
  s.buffer = noise; b.type = type; b.frequency.value = f; b.Q.value = q;
  a.gain.setValueAtTime(v * .7, t); a.gain.exponentialRampToValueAtTime(.0008, t + dur);
  s.connect(b).connect(a); a.connect(out); a.connect(room); s.start(t, Math.random() * .5); s.stop(t + dur); s.onended = () => a.disconnect();
}
function tone(f, dur, v, type = 'sine', to = 0, at = 0) {
  if (!admit(v, dur, at)) return;
  const t = ac.currentTime + at, o = ac.createOscillator(), a = ac.createGain();
  o.type = type; o.frequency.setValueAtTime(f, t); if (to) o.frequency.exponentialRampToValueAtTime(to, t + dur);
  a.gain.setValueAtTime(.0001, t); a.gain.linearRampToValueAtTime(v, t + .003); a.gain.exponentialRampToValueAtTime(.0008, t + dur);
  o.connect(a); a.connect(out); a.connect(room); o.start(t); o.stop(t + dur); o.onended = () => a.disconnect();
}
const mallet = (f, v = .3, at = 0) => { tone(f, .42, v, 'sine', 0, at); tone(f * 4, .09, v * .3, 'sine', 0, at); }; /* a soft marimba bar */
/* phones without vibrate: iPhones give a small tick when a switch control flips, so flip a hidden one */
let tapSwitch = null, tapT = 0;
const buzz = n => { try { if (navigator.vibrate) return navigator.vibrate(n); if (!('ontouchstart' in window) || performance.now() - tapT < 45) return; tapT = performance.now(); if (!tapSwitch) { tapSwitch = document.createElement('label'); tapSwitch.setAttribute('aria-hidden', 'true'); tapSwitch.style.cssText = 'position:fixed;left:-99px;top:0;opacity:0;pointer-events:none'; tapSwitch.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(tapSwitch); } tapSwitch.click(); } catch (e) {} };
const snd = {
  pop(p = 1) { tone(280 * p, .09, .5, 'sine', 760 * p); burst(2400 * p, 1.5, .02, .25); buzz(9); },
  click(p = 1) { tone(520 * p, .045, .5, 'sine', 190 * p); burst(3000 * p, 2.5, .016, .7); tone(1900 * p, .02, .12); buzz(8); },
  tick(p = 1) { tone(980 * p, .028, .17, 'sine', 620 * p); burst(4200 * p, 3, .008, .22); },
  snip() { burst(5200, 2, .025, .7); tone(720, .05, .35, 'sine', 260); burst(3400, 4, .03, .6, 'bandpass', .05); tone(980, .05, .25, 'sine', 420, .05); buzz(14); },
  thud(v = 1) { tone(150, .13, .75 * v, 'sine', 58); burst(420, 1, .05, .5 * v, 'lowpass'); buzz(12); },
  scrape(p = 1200, v = .1) { burst(p * .8, 1.1, .08, v * .8); },
  whoosh() { burst(700, .7, .25, .3); },
  clang() { [523, 784, 1318].forEach((f, i) => tone(f, .5 - i * .08, .13)); tone(140, .1, .5, 'sine', 70); },
  splash() { burst(900, .6, .3, .3); tone(420, .15, .2, 'sine', 160); },
  bell() { mallet(1175, .16); mallet(1568, .14, .06); },
  note(i) { mallet(392 * 2 ** ([0, 2, 4, 7, 9, 12][i % 6] / 12), .34); },
  zap() { for (let i = 0; i < 4; i++) burst(rnd(1500, 4000), 2, .03, .35, 'bandpass', i * .04); tone(130, .28, .4, 'triangle', 55); buzz([30, 20, 50]); },
  win() { [523, 659, 784, 1047].forEach((f, i) => mallet(f, .26, .005 + i * .06)); mallet(1568, .12, .26); buzz([10, 30, 20]); },
  lose() { [330, 262].forEach((f, i) => tone(f, .3, .26, 'triangle', f * .96, i * .15)); },
};
/* a light pulse under the work. It speeds up with you in a storm */
const BASS = [0, 0, 7, 0, 4, 0, 9, 7, 0, 0, 7, 0, 12, 9, 7, 4];
let beatT = 0, beatN = 0;
function groove(dt, sp) {
  beatT -= dt * sp; if (beatT > 0) return; beatT += .23; if (beatT < 0) beatT = 0;
  const n = beatN++ % 16; if (n % 8 === 0) tone(95, .12, .22, 'sine', 48); if (n % 4 === 2) burst(7000, 1.5, .018, .06);
  if (n % 2 === 0) tone(98 * 2 ** (BASS[n] / 12), .2, .09);
}

/* ---------- thumb, particles ---------- */
const P = { x: 195, y: 400, dx: 0, dy: 0, sx: 0, sy: 0, down: false, t: 0 };
let bits = [], words = [], rings = [], shake = 0;
const kick = v => { if (!calm) shake = Math.max(shake, v * .6); };
const near = (x, y, r) => hyp(P.x - x, P.y - y) < r;
const back = t => { t = clamp(t, 0, 1) - 1; return 1 + 2.7 * t * t * t + 1.7 * t * t; }; /* comes in, goes a hair past, settles */
function say(text, x = 195, y = H * .3, col = INK) { words.push({ text, x: clamp(x, 70, 320), y, col, t: 0 }); if (words.length > 4) words.shift(); }
function dust(x, y, n, col = PAPER, v = 130) {
  for (let i = 0; i < n; i++) { const a = rnd(0, T), s = rnd(.2, 1) * v; bits.push({ x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 50, r: rnd(2.5, 6), col, t: 0, life: rnd(.4, .85) }); }
  if (bits.length > 140) bits.splice(0, bits.length - 140);
}
function wave1(x, y, r = 90, col = PAPER) { rings.push({ x, y, r, col, t: 0 }); if (rings.length > 6) rings.shift(); }
/* how far the thumb turned round a point on this move, in radians, clockwise positive */
function spin(cx, cy) {
  const a = Math.atan2(P.y - cy, P.x - cx) - Math.atan2(P.y - P.dy - cy, P.x - P.dx - cx);
  return a > Math.PI ? a - T : a < -Math.PI ? a + T : a;
}
/* does the last thumb move pass within r of a point */
function crossed(x, y, r) {
  const ax = P.x - P.dx, ay = P.y - P.dy, l = P.dx * P.dx + P.dy * P.dy, t = l ? clamp(((x - ax) * P.dx + (y - ay) * P.dy) / l, 0, 1) : 0;
  return hyp(ax + P.dx * t - x, ay + P.dy * t - y) < r;
}


/* under and around the thumb: a soft light where you touch, ripples, bits, words */
function effects(dt) {
  if (P.down) { const G = g.createRadialGradient(P.x, P.y, 4, P.x, P.y, 46); G.addColorStop(0, 'rgba(255,255,255,.42)'); G.addColorStop(1, 'rgba(255,255,255,0)'); g.fillStyle = G; g.beginPath(); g.arc(P.x, P.y, 46, 0, T); g.fill(); }
  for (const r of rings) { r.t += dt * 2.4; const q = 1 - (1 - Math.min(1, r.t)) ** 3; g.globalAlpha = Math.max(0, 1 - r.t) * .8; g.strokeStyle = tint(r.col); g.lineWidth = 10 * (1 - q) + 1; g.beginPath(); g.arc(r.x, r.y, 14 + r.r * q, 0, T); g.stroke(); g.globalAlpha = 1; } rings = rings.filter(r => r.t < 1);
  for (const b of bits) { b.t += dt; b.vy += 480 * dt; b.vx *= 1 - dt * 1.5; b.x += b.vx * dt; b.y += b.vy * dt; const r = Math.max(0, b.r * (1 - (b.t / b.life) ** 2)); g.fillStyle = b.col; g.beginPath(); g.arc(b.x, b.y, r, 0, T); g.fill(); } bits = bits.filter(b => b.t < b.life);
  for (const w of words) { w.t += dt; const k = back(w.t * 5), z = 25; g.font = `700 ${z}px ${FONT}`; const q = g.measureText(w.text).width; g.globalAlpha = clamp((.8 - w.t) * 5, 0, 1); at(w.x, w.y - w.t * 26, 0, Math.max(.01, k), () => shout(w.text, 0, 0, z + 3, w.col === RED ? HOT : w.col === INK ? PAPER : w.col)); g.globalAlpha = 1; } words = words.filter(w => w.t < .8);
}

/* ---------- the book of jobs ----------
   work(id, name, chapter, { who, look(k), end }, [ st(cmd, hint, seconds, make, ok), ... ])
   look(k) paints the whole installation with k steps finished. ok is the line you learn when the step is done right.
   make(s, lv) comes from verbs.js. Steps are kept in the order the work is really done. */
const JOBS = [];
const st = (cmd, hint, t, make, ok) => ({ cmd, hint, t, make, ok });
const work = (id, name, ch, o, steps) => JOBS.push({ id, name, ch, ...o, steps: steps.map((d, i) => Object.assign(d, { i, id: id + ':' + (i + 1) })) });
let cur = null, BARE = 0; /* BARE: this building has no wallboard yet, so a wall shows its studs */
function build(d, lv) { const s = { d, lv, end: '', et: 0, hot: false, age: 0 }; d.make(s, lv); return s; }
function win() { if (!cur || cur.end) return; cur.end = 'win'; snd.win(); wave1(P.x, P.y, 190, AMB); wave1(P.x, P.y, 120); for (const c of [AMB, RED, TEAL, SLATE, PAPER]) dust(P.x, P.y, 5, c, 260); }
function lose() { if (!cur || cur.end) return; cur.end = 'lose'; snd.zap(); snd.lose(); kick(9); }
const thumb = {
  down(x, y) { Object.assign(P, { x, y, sx: x, sy: y, dx: 0, dy: 0, down: true, t: time }); wave1(x, y, 34); if (cur && !cur.end) { cur.hot = true; cur.down && cur.down(x, y); } },
  move(x, y) { P.dx = x - P.x; P.dy = y - P.y; P.x = x; P.y = y; if (P.down && cur && !cur.end && cur.move) cur.move(x, y); },
  up() { if (!P.down) return; P.down = false; if (cur && !cur.end && cur.up) cur.up(P.x, P.y); },
};
function step(dt) { cur.age += dt; if (cur.end) cur.et += dt; if (cur.tick) cur.tick(dt); }
