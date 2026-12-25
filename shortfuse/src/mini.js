'use strict';
/* The model shop: a small WebGL2 renderer for the buildings. Everything is made of rounded boxes, rods, balls and
   gables, thousands at a time, with worked-out materials, soft sun shadows, room lamps, dark corners and the shallow
   focus of a photo of a miniature. Units are about a meter. y is up, x across the front, z toward you. */
const MINI = (() => {
  const vcv = document.createElement('canvas'); vcv.id = 'v'; let gl = null; try { gl = vcv.getContext('webgl2', { antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { gl = null; }
  /* materials */
  const M = { plain: 0, wood: 1, metal: 2, conc: 3, brick: 4, clap: 5, grass: 6, glass: 7, wall: 8, roof: 9, dirt: 10, lamp: 11, tile: 12, rib: 13, osb: 14, asph: 15 };
  const NF = 24;
  const shape = [[], [], [], []];
  /* a pile of parts. push/pop move, turn and scale what follows */
  class Pile {
    constructor() { this.a = []; this.reset(); }
    reset() { this.n = shape.map(() => 0); this.s = [[1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0]]; this.lamps = []; this.busy = 0; return this; }
    get m() { return this.s[this.s.length - 1]; }
    push(x, y, z, o = {}) { this.s.push(mul(this.m, xf(x, y, z, o))); return this; }
    pop() { this.s.pop(); return this; }
    put(k, x, y, z, hx, hy, hz, c, mat, o) {
      if (hx <= 0 || hy <= 0 || hz <= 0) return; let a = this.a[k] || (this.a[k] = new Float32Array(NF * 64)); this.n[k] = this.n[k] || 0; const i = this.n[k]++ * NF; if (i + NF > a.length) { const b = new Float32Array(a.length * 2); b.set(a); this.a[k] = a = b; }
      const m = o.rx || o.ry || o.rz ? mul(this.m, xf(x, y, z, o)) : null, q = m || this.m; for (let j = 0; j < 12; j++) a[i + j] = q[j]; if (!m) for (let r = 0; r < 3; r++) a[i + r * 4 + 3] = q[r * 4] * x + q[r * 4 + 1] * y + q[r * 4 + 2] * z + q[r * 4 + 3];
      const C = lin3(c); a[i + 12] = hx; a[i + 13] = hy; a[i + 14] = hz; a[i + 15] = o.b ?? .03; a[i + 16] = C[0]; a[i + 17] = C[1]; a[i + 18] = C[2]; a[i + 19] = M[mat] || 0; a[i + 20] = o.e || 0; a[i + 21] = o.s ?? (x * 3.7 + z * 1.3 + y) % 7; a[i + 22] = o.g ?? -1; a[i + 23] = 0;
    }
    /* y is the bottom of the thing */
    box(x, y, z, w, h, d, c, mat = 'plain', o = {}) { this.put(0, x, y + h / 2, z, w / 2, h / 2, d / 2, c, mat, o); return this; }
    rod(x, y, z, r, h, c, mat = 'plain', o = {}) { this.put(1, x, y + (o.rx || o.rz ? 0 : h / 2), z, r, h / 2, o.r2 || r, c, mat, o); return this; }
    ball(x, y, z, r, c, mat = 'plain', o = {}) { this.put(2, x, y, z, r, o.h || r, o.d || r, c, mat, o); return this; }
    gable(x, y, z, w, h, d, c, mat = 'plain', o = {}) { this.put(3, x, y + h / 2, z, w / 2, h / 2, d / 2, c, mat, o); return this; } /* ridge runs along z */
    mesh(k, x, y, z, s, c, mat = 'plain', o = {}) { this.put(k, x, y, z, s, s, s, c, mat, o); return this; }
    /* a straight round run between two points */
    run(a, b, r, c, mat = 'plain') { const d = [b[0] - a[0], b[1] - a[1], b[2] - a[2]], L = hyp(...d) || 1e-6, ry = Math.atan2(d[0], d[2]), rx = Math.acos(clamp(d[1] / L, -1, 1)); this.push((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, (a[2] + b[2]) / 2, { ry }); this.put(1, 0, 0, 0, r, L / 2, r, c, mat, { rx, b: .001 }); this.pop(); return this; }
    wire(pts, r, c, sag = 0, mat) { for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], b = pts[i]; if (!sag) this.run(a, b, r, c, mat); else { let p = a; for (let k = 1; k <= 8; k++) { const t = k / 8, q = [0, 1, 2].map(j => mix(a[j], b[j], t)); q[1] -= sag * 4 * t * (1 - t); this.run(p, q, r, c, mat); p = q; } } } return this; }
    lamp(x, y, z, k = 1, c = [1, .72, .38]) { const m = this.m; this.lamps.push([m[0] * x + m[1] * y + m[2] * z + m[3], m[4] * x + m[5] * y + m[6] * z + m[7], m[8] * x + m[9] * y + m[10] * z + m[11], k, ...c]); return this; }
  }
  const xf = (x, y, z, o) => { const [a, b] = [Math.cos(o.ry || 0), Math.sin(o.ry || 0)], [c, d] = [Math.cos(o.rx || 0), Math.sin(o.rx || 0)], [e, f] = [Math.cos(o.rz || 0), Math.sin(o.rz || 0)], k = o.k ?? 1; /* turn z, then x, then y */
    return [(a * e + b * d * f) * k, (-a * f + b * d * e) * k, b * c * k, x, c * f * k, c * e * k, -d * k, y, (-b * e + a * d * f) * k, (b * f + a * d * e) * k, a * c * k, z]; };
  const mul = (p, q) => { const r = new Array(12); for (let i = 0; i < 3; i++) for (let j = 0; j < 4; j++) r[i * 4 + j] = p[i * 4] * q[j] + p[i * 4 + 1] * q[4 + j] + p[i * 4 + 2] * q[8 + j] + (j === 3 ? p[i * 4 + 3] : 0); return r; };
  const cc = new Map(), lin3 = c => { let v = cc.get(c); if (!v) cc.set(c, v = rgb(c).map(q => (q / 255) ** 2.2)); return v; };
  if (!gl) return { ok: false, cv: vcv, Pile, extrude: () => 0, lathe: () => 0 };

  /* ---------- shapes ---------- S is which corner, N which way it faces; the shader rounds the edges */
  { const e = [[-1, -1], [-1, 0], [1, 0], [1, 1]]; for (let ax = 0; ax < 3; ax++) for (const s of [-1, 1]) for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) { const q = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j], [i + 1, j + 1], [i, j + 1]]; if (s < 0) q.reverse(); for (const [u, v] of q) { const S = [0, 0, 0], N = [0, 0, 0], a1 = (ax + 1) % 3, a2 = (ax + 2) % 3; S[ax] = s; N[ax] = s; S[a1] = e[u][0]; N[a1] = e[u][1]; S[a2] = e[v][0]; N[a2] = e[v][1]; shape[0].push(...S, ...N); } } }
  { const n = 18, prof = [[0, 1, 0, 1], [1, 1, 0, 1], [1, 1, 1, 1], [1, 1, 1, 0], [1, -1, 1, 0], [1, -1, 1, -1], [1, -1, 0, -1], [0, -1, 0, -1]]; for (let i = 0; i < n; i++) for (let j = 0; j < 7; j++) { const P1 = (k, r) => { const t = (i + k) / n * T, c = Math.cos(t), s = Math.sin(t), [a, y, b, m] = prof[j + r]; return [c * a, y, s * a, c * b, m, s * b]; }; shape[1].push(...P1(0, 0), ...P1(1, 0), ...P1(1, 1), ...P1(0, 0), ...P1(1, 1), ...P1(0, 1)); } }
  { const n = 14, m = 9; for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const q = (a, b) => { const t = (i + a) / n * T, f = (j + b) / m * Math.PI; const v = [Math.cos(t) * Math.sin(f), Math.cos(f), Math.sin(t) * Math.sin(f)]; return [0, 0, 0, ...v]; }; shape[2].push(...q(0, 0), ...q(1, 0), ...q(1, 1), ...q(0, 0), ...q(1, 1), ...q(0, 1)); } }
  { const A = [-1, -1], B = [1, -1], C = [0, 1], tri = (p, N) => p.forEach(q => shape[3].push(...q, ...N)); tri([[...A, 1], [...B, 1], [...C, 1]], [0, 0, 1]); tri([[...B, -1], [...A, -1], [...C, -1]], [0, 0, -1]); const quad = (a, b, N) => tri([[...a, 1], [...a, -1], [...b, -1], [...a, 1], [...b, -1], [...b, 1]].reverse(), N); quad(A, B, [0, -1, 0]); quad(B, C, [2, 1, 0]); quad(C, A, [-2, 1, 0]); }

  /* cut a shape from its outline. path is like form(): [x, y] is a corner, [cx, cy, x, y] bends. y runs down in the drawing, up in the model. round: how fat the edge is */
  const flat = path => { const p = []; path.forEach((q, i) => { if (q.length === 2) p.push([q[0], -q[1]]); else { const a = path[(i + path.length - 1) % path.length], x0 = a[a.length - 2], y0 = a[a.length - 1]; for (let k = 1; k <= 6; k++) { const t = k / 6, u = 1 - t; p.push([u * u * x0 + 2 * u * t * q[0] + t * t * q[2], -(u * u * y0 + 2 * u * t * q[1] + t * t * q[3])]); } } }); const o = p.filter((q, i) => hyp(q[0] - p[(i + 1) % p.length][0], q[1] - p[(i + 1) % p.length][1]) > .02); let A = 0; o.forEach((q, i) => { const r = o[(i + 1) % o.length]; A += q[0] * r[1] - r[0] * q[1]; }); return A < 0 ? o.reverse() : o; };
  function ears(p) { const ix = p.map((_, i) => i), out = [], cr = (a, b, c) => (b[0] - a[0]) * (c[1] - a[1]) - (b[1] - a[1]) * (c[0] - a[0]); let guard = 4000; while (ix.length > 3 && guard--) { let cut = 0; for (let i = 0; i < ix.length; i++) { const a = p[ix[(i + ix.length - 1) % ix.length]], b = p[ix[i]], c = p[ix[(i + 1) % ix.length]]; if (cr(a, b, c) <= 1e-9) continue; if (ix.some(j => { const q = p[j]; return q !== a && q !== b && q !== c && cr(a, b, q) >= 0 && cr(b, c, q) >= 0 && cr(c, a, q) >= 0; })) continue; out.push([ix[(i + ix.length - 1) % ix.length], ix[i], ix[(i + 1) % ix.length]]); ix.splice(i, 1); cut = 1; break; } if (!cut) { ix.splice(0, 1); } } if (ix.length === 3) out.push(ix.slice()); return out; }
  function extrude(path, deep, round = 1) {
    const p = flat(path), n = p.length, nm = p.map((q, i) => { const a = p[(i + n - 1) % n], b = p[(i + 1) % n], u = [q[0] - a[0], q[1] - a[1]], v = [b[0] - q[0], b[1] - q[1]], lu = hyp(...u) || 1, lv = hyp(...v) || 1, x = u[1] / lu + v[1] / lv, y = -u[0] / lu - v[0] / lv, l = hyp(x, y) || 1; return [x / l, y / l]; }), N = 4, k = shape.length, s = [], d = deep / 2, ring = [];
    for (const sd of [1, -1]) for (let j = 0; j <= N; j++) { const a = (sd > 0 ? 1 - j / N : j / N) * Math.PI / 2, c = Math.cos(a), z = Math.sin(a); ring.push(p.map((q, i) => [q[0] - nm[i][0] * round * (1 - c), q[1] - nm[i][1] * round * (1 - c), sd * (d - round * (1 - z)), nm[i][0] * c, nm[i][1] * c, sd * z])); }
    for (let r = 0; r < ring.length - 1; r++) for (let i = 0; i < n; i++) { const a = ring[r][i], b = ring[r][(i + 1) % n], c = ring[r + 1][(i + 1) % n], e = ring[r + 1][i]; s.push(...a, ...e, ...c, ...a, ...c, ...b); }
    const t = ears(p); for (const [a, b, c] of t) { for (const i of [a, b, c]) s.push(...ring[0][i].slice(0, 3), 0, 0, 1); for (const i of [c, b, a]) s.push(...ring[ring.length - 1][i].slice(0, 3), 0, 0, -1); } shape.push(s); return k;
  }

  /* turned on a lathe: [radius, height, flute depth] from the inside lip, round the skirt, up to the tip. flutes: how many grooves */
  function lathe(prof, flutes = 0, n = 56) {
    const pt = (j, i) => { const [r, y, d = 0] = prof[j], t = i / n * T, q = r * (1 + d * Math.cos(t * flutes)); return [Math.sin(t) * q, y, Math.cos(t) * q]; }, L = prof.length, sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]];
    const nm = (j, i) => { const a = sub(pt(j, i + .5), pt(j, i - .5)), b = sub(pt(Math.min(L - 1, j + 1), i), pt(Math.max(0, j - 1), i)), t = i / n * T, c = hyp(...a) < 1e-6 ? [0, 1, 0] : [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], l = hyp(...c) || 1; return c.map(v => v / l); };
    const s = [], k = shape.length; for (let j = 0; j < L - 1; j++) for (let i = 0; i < n; i++) for (const [a, b] of [[0, 0], [0, 1], [1, 1], [0, 0], [1, 1], [1, 0]]) s.push(...pt(j + a, i + b), ...nm(j + a, i + b)); shape.push(s); return k;
  }

  /* ---------- shaders ---------- */
  const NOISE = `float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
float fbm(vec2 p){return vn(p)*.5+vn(p*2.1+7.)*.28+vn(p*4.3+3.)*.15+vn(p*9.1)*.07;}`;
  const VERT = `#version 300 es
precision highp float;layout(location=0) in vec3 aS;layout(location=1) in vec3 aN;layout(location=2) in vec4 r0;layout(location=3) in vec4 r1;layout(location=4) in vec4 r2;layout(location=5) in vec4 hb;layout(location=6) in vec4 cm;layout(location=7) in vec4 ex;
uniform int uK;uniform float uTx;uniform mat4 uVP,uM,uLP;out vec3 vW,vN,vL,vF;flat out vec4 vC,vE;flat out vec3 vH;out vec4 vS;
void main(){vec3 h=hb.xyz,n,p;float b=min(hb.w,min(h.x,min(h.y,h.z))*.9);
if(uK<2){n=normalize(aN);p=aS*(h-b)+n*b;}else if(uK==2){p=aN*h;n=normalize(aN/h);}else if(uK==4){p=aS*h;n=normalize(aN);}else{n=normalize(aN/h);p=aS*h;}
vec4 q=vec4(p,1);vec3 w=vec3(dot(r0,q),dot(r1,q),dot(r2,q)),m=vec3(dot(r0.xyz,n),dot(r1.xyz,n),dot(r2.xyz,n));vec4 W=uM*vec4(w,1);vW=W.xyz;vN=mat3(uM)*m;vL=p*uTx;vF=n;vC=cm;vE=ex;vH=h*uTx;vS=uLP*W;gl_Position=uVP*W;}`;
  const FRAG = `#version 300 es
precision highp float;precision highp sampler2DShadow;in vec3 vW,vN,vL,vF;flat in vec4 vC,vE;flat in vec3 vH;in vec4 vS;out vec4 o;
uniform vec3 uSun,uEye;uniform float uNight,uTime;uniform sampler2DShadow uSh;uniform int uNL;uniform vec4 uLa[16];uniform vec3 uLc[16];
${NOISE}
void main(){vec3 n=normalize(vN),a=abs(vF),al=vC.rgb;vec2 u=a.y>a.x&&a.y>a.z?vL.xz:a.x>a.z?vL.zy:vL.xy;float sd=vE.y;int m=int(vC.a+.5);float gl=.25,sp=.25,bump=0.;vec3 em=vec3(0);
if(m==1){float L=vH.x>vH.y&&vH.x>vH.z?vL.x:vH.y>vH.z?vL.y:vL.z;vec2 c=vH.x>vH.y&&vH.x>vH.z?vL.yz:vH.y>vH.z?vL.xz:vL.xy;float f=fract((c.x+c.y*.7)*7.+fbm(vec2(L*.9+sd,(c.x+c.y)*3.))*4.);al*=mix(1.12,.72,smoothstep(.1,.9,f)*smoothstep(1.,.86,f));al*=.9+.2*vn(vec2(L*4.,(c.x+c.y)*70.));}
else if(m==2){al*=.82+.3*vn(vec2(u.x*3.,u.y*60.));gl=.75;sp=.9;}
else if(m==3){float f=fbm(u*2.2+sd);al*=.8+.4*f;al*=.93+.12*h1(floor(u*60.));gl=.1;sp=.08;bump=.15;}
else if(m==4){vec2 b=u/vec2(.42,.15);b.x+=step(1.,mod(b.y,2.))*.5;vec2 f=fract(b),id=floor(b);float e=min(min(f.x,1.-f.x)*.42,min(f.y,1.-f.y)*.15);float k=smoothstep(.008,.02,e);al=mix(vec3(.42,.39,.35)*.8,al*(.72+.56*h1(id+sd*0.))*(.85+.3*vn(u*24.)),k);n=normalize(n+vec3(0,(smoothstep(.0,.25,f.y)-smoothstep(.75,1.,f.y)-1.)*-.12*k,0));gl=.08;sp=.08;}
else if(m==5){float f=fract(u.y/.17);al*=mix(.5,1.,smoothstep(0.,.13,f))*(1.04-.12*f)*(.94+.1*vn(vec2(u.x*1.5,floor(u.y/.17)*7.)));n=normalize(n+vec3(0,-.16,0));}
else if(m==6){float f=fbm(u*1.3+4.),k=vn(u*26.);al*=mix(vec3(.62,.72,.5),vec3(1.22,1.12,.9),f)*(.62+.72*k);gl=.05;sp=.03;bump=.5;}
else if(m==7){float on=vE.x;gl=.96;sp=1.;em=vec3(1.,.68,.3)*on*(1.5+.4*vn(vL.xy*3.+sd*9.))*mix(.75,1.15,smoothstep(-.6,.6,vL.y/vH.y));al*=1.-on*.5;}
else if(m==8){al*=.96+.07*fbm(u*3.+sd);gl=.05;sp=.05;}
else if(m==9){float r=floor(u.y/.2);vec2 b=vec2(u.x/.3+h1(vec2(r,3.))*3.,u.y/.2),f=fract(b);al*=(.62+.62*h1(floor(b)))*mix(.45,1.,smoothstep(.02,.16,f.y))*mix(.6,1.,smoothstep(0.,.05,f.x));al*=.85+.3*h1(floor(u*70.));gl=.08;sp=.06;}
else if(m==10){float f=fbm(u*2.6+sd);al*=.55+.85*f;al*=.8+.4*vn(u*34.);gl=.04;sp=.03;bump=.6;}
else if(m==11){em=al*vE.x*3.2;}
else if(m==12){vec2 b=u/.42,f=fract(b);float k=smoothstep(.0,.03,min(min(f.x,1.-f.x),min(f.y,1.-f.y)));al*=mix(.55,1.,k)*(.93+.12*h1(floor(b)));gl=.62;sp=.4;}
else if(m==13){float f=sin(u.x*24.);n=normalize(n+vec3(f*.35,0,0));al*=.86+.14*f;gl=.5;sp=.5;}
else if(m==14){vec2 b=u*7.;float q=vn(b*vec2(1.,3.)+sd)+vn(b.yx*vec2(1.2,3.1)+3.);al*=.62+.42*q;gl=.08;sp=.06;}
else if(m==15){al*=.8+.4*fbm(u*3.);al*=.86+.28*h1(floor(u*44.));gl=.1;sp=.1;}
else{al*=.97+.05*vn(u*16.);gl=.45;sp=.35;}
if(vE.z>=0.)gl=vE.z;if(bump>0.)n=normalize(n+bump*(vec3(vn(u*19.+1.),vn(u*19.+9.),vn(u*19.+5.))-.5));
vec3 V=normalize(uEye-vW),Hv=normalize(uSun+V);float nl=max(dot(n,uSun),0.);vec3 s=vS.xyz/vS.w*.5+.5;float sh=0.,an=fract(52.98*fract(dot(gl_FragCoord.xy,vec2(.0671,.00584))))*6.28;if(nl>0.){for(int i=0;i<8;i++){float r=sqrt((float(i)+.5)/8.)*.0021,t=an+float(i)*2.4;sh+=texture(uSh,vec3(s.xy+r*vec2(cos(t),sin(t)),s.z-.0012-.0016*(1.-nl)));}sh/=8.;}
float up=n.y*.5+.5,fr=pow(1.-max(dot(n,V),0.),4.);vec3 sun=mix(vec3(2.15,1.86,1.48),vec3(.16,.24,.46),uNight),sky=mix(vec3(.4,.47,.58),vec3(.035,.055,.13),uNight),gr=mix(vec3(.27,.225,.18),vec3(.02,.022,.04),uNight);
vec3 lit=mix(gr,sky,up)+sun*nl*sh;for(int i=0;i<uNL;i++){vec3 d=uLa[i].xyz-vW;float r2=dot(d,d);vec3 l=d*inversesqrt(r2);lit+=uLc[i]*uLa[i].w*(.35+.65*max(dot(n,l),0.))/(1.+r2*.55+r2*r2*.03);}
float ex=exp2(gl*9.);vec3 c=al*lit*(m==2?.42:1.)+em;c+=sun*sh*nl*sp*pow(max(dot(n,Hv),0.),ex)*(ex+8.)*.02;vec3 R=reflect(-V,n);float bn=smoothstep(.0,.1,R.x*.6+R.y-.35)*smoothstep(.75,.6,R.x*.6+R.y-.35);vec3 ev=mix(gr*.35,mix(sky*.75,vec3(1.35),bn*(1.-uNight*.9)),smoothstep(-.25,.2,R.y+R.x*.3));c+=ev*(sp*(.05+.95*fr)*gl+(m==2?.72*sp:0.))*(m==2?al*1.6+.1:vec3(1));
o=vec4(c/(1.+c*.32),1);}`;
  const DEPTH = `#version 300 es
precision mediump float;void main(){}`;
  const QV = `#version 300 es
precision highp float;uniform mat4 uVP,uM;uniform vec4 uQ;uniform float uZ;out vec2 vU;void main(){vec2 p=vec2(gl_VertexID&1,gl_VertexID>>1);vU=vec2(p.x,1.-p.y);gl_Position=uVP*uM*vec4(uQ.x+(p.x-.5)*uQ.z,uQ.y+p.y*uQ.w,uZ,1);}`;
  const QF = `#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uA,uB;uniform vec3 uC;uniform float uL,uFe;
void main(){float d=distance(vU*vec2(1.,1.385),uC.xy*vec2(1.,1.385)),k=smoothstep(uC.z,uC.z-.05,d);vec3 c=mix(texture(uA,vU).rgb,texture(uB,vU).rgb,k);c=pow(c,vec3(2.2));c+=vec3(1.,.62,.2)*smoothstep(.07,0.,abs(d-uC.z))*step(.001,uC.z)*step(uC.z,1.6)*1.1;c*=uL;vec2 e=min(vU,1.-vU);float a=mix(1.,smoothstep(0.,.05,e.x)*smoothstep(0.,.03,e.y),uFe);c=c/(1.-min(c,vec3(.98))*.32);o=vec4(c/(1.+c*.32),a);}`;
  const PV = `#version 300 es
precision highp float;out vec2 vU;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);vU=p;gl_Position=vec4(p*2.-1.,0,1);}`;
  const PF = `#version 300 es
precision highp float;in vec2 vU;out vec4 o;uniform sampler2D uT,uD;uniform vec2 uR,uNF;uniform vec4 uF;uniform vec3 uB0,uB1;uniform vec3 uGd;uniform float uNight,uFade;uniform vec4 uShd;
float iz(vec2 u){float d=texture(uD,u).r;return (uNF.y-d*(uNF.y-uNF.x))/(uNF.x*uNF.y);}
vec3 back(vec2 u){vec3 c=mix(uB1,uB0,smoothstep(0.,1.,u.y+.12*(u.x-.5)));vec2 q=(u-uShd.xy)/uShd.zw;c*=1.-.5*exp(-dot(q,q)*1.8)*step(.001,uShd.z);return c;}
vec3 px(vec2 u){float d=texture(uD,u).r;vec3 c=texture(uT,u).rgb;return d>=.99999?mix(back(u),c,0.):c;}
void main(){float z0=iz(vU),z=1./z0;bool bgd=texture(uD,vU).r>=.99999;float n=fract(52.9829*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
float ao=0.;if(!bgd){for(int i=0;i<7;i++){float t=(float(i)+n)*2.3999,r=sqrt((float(i)+.6)/7.)*uGd.x*z0*uR.y;r=clamp(r,2.,60.);vec2 d=vec2(cos(t),sin(t))*r/uR;float a=1./iz(vU+d),b=1./iz(vU-d);float s=(z-a)+(z-b);float w=smoothstep(uGd.y*3.,uGd.y*.5,max(z-a,z-b));ao+=clamp(s/uGd.y,0.,1.)*w;}ao=clamp(ao/7.*1.9,0.,.82);}
float co=clamp(abs(z-uF.x)/uF.y-uF.w,0.,1.);if(bgd)co=0.;float R=co*uF.z*uR.y;vec3 c=px(vU);if(R>.7){float w=1.;for(int i=0;i<14;i++){float t=(float(i)+n)*2.3999,r=sqrt((float(i)+.5)/14.)*R;vec2 q=vU+vec2(cos(t),sin(t))*r/uR;vec3 s=px(q);float k=1.+dot(s,vec3(.6));c+=s*k;w+=k;}c/=w;}
c*=1.-ao*vec3(.92,.96,.88);
c=c/(1.-min(c,vec3(.98))*.32);c=(c*(2.51*c+.03))/(c*(2.43*c+.59)+.14);c=pow(clamp(c,0.,1.),vec3(1./2.2));vec2 v=vU-.5;c*=1.-dot(v,v)*.55;c=mix(c,c*c*(3.-2.*c),.35);c+=(n-.5)/140.;o=vec4(c*uFade,1);}`;
  const prog = (v, f) => { const p = gl.createProgram(); for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) { const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h); if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h)); gl.attachShader(p, h); } gl.linkProgram(p); if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p)); const u = {}; return { p, u: n => n in u ? u[n] : u[n] = gl.getUniformLocation(p, n) }; };
  let main, shad, quad, post, vb, sfb, stx, ms = null, api;
  const SHN = 2048;
  function setup() {
    main = prog(VERT, FRAG); shad = prog(VERT, DEPTH); quad = prog(QV, QF); post = prog(PV, PF);
    vb = shape.map(fill);
    stx = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, stx); gl.texImage2D(gl.TEXTURE_2D, 0, gl.DEPTH_COMPONENT24, SHN, SHN, 0, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, null); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    sfb = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, stx, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); ms = null; empty = gl.createVertexArray();
  }
  let empty;
  const fill = s => { const b = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, b); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(s), gl.STATIC_DRAW); return b; };
  /* one model on the card */
  class Kit {
    constructor() { this.pile = new Pile(); this.ib = []; this.va = []; this.n = []; this.age = age; }
    vao(k) { if (this.va[k]) return this.va[k]; if (!vb[k]) vb[k] = fill(shape[k]); const a = this.va[k] = gl.createVertexArray(); this.ib[k] = gl.createBuffer(); gl.bindVertexArray(a); gl.bindBuffer(gl.ARRAY_BUFFER, vb[k]); for (const i of [0, 1]) { gl.enableVertexAttribArray(i); gl.vertexAttribPointer(i, 3, gl.FLOAT, false, 24, i * 12); } gl.bindBuffer(gl.ARRAY_BUFFER, this.ib[k]); for (let i = 0; i < 6; i++) { gl.enableVertexAttribArray(2 + i); gl.vertexAttribPointer(2 + i, 4, gl.FLOAT, false, NF * 4, i * 16); gl.vertexAttribDivisor(2 + i, 1); } gl.bindVertexArray(null); return a; }
    load() { if (this.age !== age) { this.va = []; this.ib = []; this.age = age; } this.n = this.pile.n.slice(); this.n.forEach((n, k) => { if (!n) return; this.vao(k); gl.bindBuffer(gl.ARRAY_BUFFER, this.ib[k]); gl.bufferData(gl.ARRAY_BUFFER, this.pile.a[k].subarray(0, n * NF), gl.DYNAMIC_DRAW); }); return this; }
    draw(pr) { this.n.forEach((n, k) => { if (!n) return; gl.uniform1i(pr.u('uK'), Math.min(k, 4)); gl.bindVertexArray(this.va[k]); gl.drawArraysInstanced(gl.TRIANGLES, 0, shape[k].length / 6, n); }); }
  }
  let age = 1; vcv.addEventListener('webglcontextlost', e => { e.preventDefault(); api.ok = false; api.lost = 1; }); vcv.addEventListener('webglcontextrestored', () => { age++; setup(); api.age = age; api.ok = true; api.lost = 0; if (api.back) api.back(); });
  const m4 = (a, b) => { const r = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) for (let k = 0; k < 4; k++) r[j * 4 + i] += a[k * 4 + i] * b[j * 4 + k]; return r; };
  const cross = (a, b) => [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]], unit = a => { const l = hyp(...a); return a.map(v => v / l); }, dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2];
  const look = (e, t, up = [0, 1, 0]) => { const f = unit([e[0] - t[0], e[1] - t[1], e[2] - t[2]]), r = unit(cross(up, f)), u = cross(f, r); return new Float32Array([r[0], u[0], f[0], 0, r[1], u[1], f[1], 0, r[2], u[2], f[2], 0, -dot(r, e), -dot(u, e), -dot(f, e), 1]); };
  function targets(w, h) {
    if (ms && ms.w === w && ms.h === h) return; if (ms) { gl.deleteFramebuffer(ms.f); gl.deleteFramebuffer(ms.r); gl.deleteRenderbuffer(ms.c); gl.deleteRenderbuffer(ms.d); gl.deleteTexture(ms.ct); gl.deleteTexture(ms.dt); }
    ms = { w, h, f: gl.createFramebuffer(), r: gl.createFramebuffer(), c: gl.createRenderbuffer(), d: gl.createRenderbuffer(), ct: gl.createTexture(), dt: gl.createTexture() }; const n = Math.min(4, gl.getParameter(gl.MAX_SAMPLES));
    gl.bindRenderbuffer(gl.RENDERBUFFER, ms.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.RGBA8, w, h); gl.bindRenderbuffer(gl.RENDERBUFFER, ms.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, ms.c); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, ms.d);
    for (const [t, a, b, c, f] of [[ms.ct, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, gl.LINEAR], [ms.dt, gl.DEPTH_COMPONENT24, gl.DEPTH_COMPONENT, gl.UNSIGNED_INT, gl.NEAREST]]) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, a, w, h, 0, b, c, null); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.r); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, ms.ct, 0); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, ms.dt, 0);
  }
  const place = (x, y, z, ry, k) => { const c = Math.cos(ry) * k, s = Math.sin(ry) * k; return new Float32Array([c, 0, -s, 0, 0, k, 0, 0, s, 0, c, 0, x, y, z, 1]); };
  const FOV = .42; /* a long lens, up and down */
  /* s: { cam: { t: [x,y,z], yaw, pitch, d }, sun: yaw, night, items: [{ kit, x, y, z, ry, k }], pic, back: [top, bottom], focus, blur, float, R } */
  function render(s) {
    if (!api.ok) return; const w = vcv.width, h = vcv.height; if (!w || !h) return; targets(w, h); const c = s.cam, cp = Math.cos(c.pitch), eye = [c.t[0] + Math.sin(c.yaw) * cp * c.d, c.t[1] + Math.sin(c.pitch) * c.d, c.t[2] + Math.cos(c.yaw) * cp * c.d], n = c.n || Math.max(.3, c.d - 34), f = c.f || c.d + 90, fy = 1 / Math.tan(FOV / 2), asp = w / h, off = s.shift || 0;
    const VP = m4(new Float32Array([fy / asp, 0, 0, 0, 0, fy, 0, 0, 0, -off, (f + n) / (n - f), -1, 0, 0, 2 * f * n / (n - f), 0]), look(eye, c.t));
    const sy = s.sun ?? -.7, sp = s.sunUp ?? .82, sun = [Math.sin(sy) * Math.cos(sp), Math.sin(sp), Math.cos(sy) * Math.cos(sp)], R = s.R || 14, sc = s.mid || [0, 3, 0], LP = m4(new Float32Array([1 / R, 0, 0, 0, 0, 1 / R, 0, 0, 0, 0, -1 / (R * 2.5), 0, 0, 0, 0, 1]), look([sc[0] + sun[0] * R, sc[1] + sun[1] * R, sc[2] + sun[2] * R], sc)); LP[14] = LP[14];
    const Ms = s.items.map(i => place(i.x || 0, i.y || 0, i.z || 0, i.ry || 0, i.k ?? 1)); gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.depthMask(true);
    gl.bindFramebuffer(gl.FRAMEBUFFER, sfb); gl.viewport(0, 0, SHN, SHN); gl.clear(gl.DEPTH_BUFFER_BIT); gl.useProgram(shad.p); gl.uniformMatrix4fv(shad.u('uVP'), false, LP); gl.uniformMatrix4fv(shad.u('uLP'), false, LP); gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2); s.items.forEach((i, k) => { if (i.far) return; gl.uniformMatrix4fv(shad.u('uM'), false, Ms[k]); i.kit.draw(shad); }); gl.disable(gl.POLYGON_OFFSET_FILL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, ms.f); gl.viewport(0, 0, w, h); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); gl.useProgram(main.p); gl.uniformMatrix4fv(main.u('uVP'), false, VP); gl.uniformMatrix4fv(main.u('uLP'), false, LP); gl.uniform3fv(main.u('uSun'), sun); gl.uniform3fv(main.u('uEye'), eye); gl.uniform1f(main.u('uNight'), s.night || 0); gl.uniform1f(main.u('uTx'), s.tex || 1); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, stx); gl.uniform1i(main.u('uSh'), 0);
    s.items.forEach((i, k) => { const m = Ms[k], L = i.kit.pile.lamps.slice(0, 16), a = new Float32Array(64), b = new Float32Array(48); L.forEach((l, j) => { for (let r = 0; r < 3; r++) a[j * 4 + r] = m[r] * l[0] + m[4 + r] * l[1] + m[8 + r] * l[2] + m[12 + r]; a[j * 4 + 3] = l[3] * (.5 + 1.5 * (s.night || 0)); b.set(l.slice(4), j * 3); }); gl.uniform1i(main.u('uNL'), L.length); gl.uniform4fv(main.u('uLa'), a); gl.uniform3fv(main.u('uLc'), b); gl.uniformMatrix4fv(main.u('uM'), false, m); i.kit.draw(main); });
    for (const q of s.pics || []) { const pm = q.m ? new Float32Array([q.m[0], q.m[4], q.m[8], 0, q.m[1], q.m[5], q.m[9], 0, q.m[2], q.m[6], q.m[10], 0, q.m[3], q.m[7], q.m[11], 1]) : null; gl.useProgram(quad.p); gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA); gl.bindVertexArray(empty); gl.uniformMatrix4fv(quad.u('uVP'), false, VP); gl.uniformMatrix4fv(quad.u('uM'), false, pm ? m4(Ms[q.on || 0], pm) : Ms[q.on || 0]); gl.uniform4f(quad.u('uQ'), q.x, q.y, q.w, q.h); gl.uniform1f(quad.u('uZ'), q.z); gl.uniform1i(quad.u('uA'), 0); gl.uniform1i(quad.u('uB'), 1); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, q.b.t); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, q.a.t); gl.uniform3f(quad.u('uC'), q.cx, q.cy, q.r); gl.uniform1f(quad.u('uL'), q.lit ?? 1); gl.uniform1f(quad.u('uFe'), q.fe ?? 1); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4); gl.disable(gl.BLEND); }
    gl.bindVertexArray(null); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, ms.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, ms.r); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.blitFramebuffer(0, 0, w, h, 0, 0, w, h, gl.DEPTH_BUFFER_BIT, gl.NEAREST);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.disable(gl.DEPTH_TEST); gl.useProgram(post.p); gl.bindVertexArray(empty); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, ms.ct); gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, ms.dt); gl.uniform1i(post.u('uT'), 0); gl.uniform1i(post.u('uD'), 1); gl.uniform2f(post.u('uR'), w, h); gl.uniform2f(post.u('uNF'), n, f); gl.uniform4f(post.u('uF'), s.focus ?? c.d, s.deep ?? 14, s.blur ?? .012, .18); const B = s.back || ['#b9c4c8', '#7f8c92'], q = B.map(x => lin3(x).map(v => v / (1 + v * .32) * .8)); gl.uniform3fv(post.u('uB0'), q[0]); gl.uniform3fv(post.u('uB1'), q[1]); gl.uniform3f(post.u('uGd'), (s.ao || [.34, .5])[0] * fy, (s.ao || [.34, .5])[1], 0); gl.uniform1f(post.u('uFade'), s.fade ?? 1); gl.uniform4f(post.u('uShd'), ...(s.shd || [.5, -9, 1, 1])); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.bindVertexArray(null);
    api.vp = VP; const F = unit([c.t[0] - eye[0], c.t[1] - eye[1], c.t[2] - eye[2]]), Rt = unit(cross(F, [0, 1, 0])), U = cross(Rt, F); api.cam = { eye, F, R: Rt, U, fy, asp, off };
  }
  const lose1 = o => gl.deleteTexture(o.t);
  function tex(c, t) { const o = t || { t: gl.createTexture() }; gl.bindTexture(gl.TEXTURE_2D, o.t); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, c); for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v); return o; }
  /* where a point of the first model lands on the 2D stage */
  const spot = (x, y, z) => { const m = api.vp, w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [((m[0] * x + m[4] * y + m[8] * z + m[12]) / w * .5 + .5) * (W + OX * 2) - OX, (.5 - (m[1] * x + m[5] * y + m[9] * z + m[13]) / w * .5) * H]; };
  /* the way back: a stage point, at a depth in front of the lens */
  const reach = (x, y, dep) => { const c = api.cam, u = ((x + OX) / (W + OX * 2) * 2 - 1) * c.asp / c.fy * dep, v = ((1 - y / H * 2) - c.off) / c.fy * dep; return [0, 1, 2].map(i => c.eye[i] + c.F[i] * dep + c.R[i] * u + c.U[i] * v); };
  const depth = p => { const c = api.cam; return (p[0] - c.eye[0]) * c.F[0] + (p[1] - c.eye[1]) * c.F[1] + (p[2] - c.eye[2]) * c.F[2]; };
  function size() { const r = vcv.getBoundingClientRect(), d = Math.min(window.devicePixelRatio || 1, 2); const w = Math.round(r.width * d * api.q), h = Math.round(r.height * d * api.q); if (w && (vcv.width !== w || vcv.height !== h)) { vcv.width = w; vcv.height = h; } }
  api = { ok: true, cv: vcv, Pile, Kit, render, tex, lose1, size, spot, reach, depth, extrude, lathe, xf, mul, q: 1, FOV, vp: null }; try { setup(); } catch (e) { console.error(e); api.ok = false; } return api;
})();
