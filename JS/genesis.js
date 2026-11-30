/* ==========================================================================
   GENESIS
   One field of 70,000 points is remade as you scroll, following Genesis 1-2
   in order. Everything but the portrait is generated.
     -  1:1   the heaven and the earth: turning rings of light over
              a dark sea, shafts falling from them                  (name)
     0  1:2   the deep; the Spirit moving over the waters as a veil (who)
   (the numbers below are each one higher in the code)
     1  1:3   light                                                (what I do)
     2  1:6   the firmament divides the waters                     (work I)
     3  1:9   dry land appears                                     (work II)
     4  1:16  the greater light, the lesser light, the stars       (work III)
     5  1:20  life in the waters and the air                       (work IV)
     6  1:26  maker and made, hands posed as in the fresco         (work V)
     7  1:27  man in his image, formed of dust: a portrait         (about)
     8  2:9   the tree in the midst of the garden                  (record)
     9  2:15  the LORD God took the man: the touch                 (contact)
   Drag to turn the scene. Verses are from the King James Version.
   ========================================================================== */
import * as THREE from 'three';

const root = document.documentElement;
const qs = new URLSearchParams(location.search);
const SHOT = qs.has('shot'), SY = +qs.get('shot') || 0;        // ?shot=<scrollY> : static frame for review
if (SHOT) root.classList.add('still');
const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
const COARSE = matchMedia('(pointer: coarse)').matches;
const N = 70000, GAP = .055, TR = 1.15;

/* camera per stage: target, distance, turn, tilt, roll, lens, and which side the words sit on.
   No two stages are seen the same way: from below, skimming, down a corridor, from straight above,
   tilted, from inside, from under the tree. tilt = how the words lie in space [x, y, z degrees]. */
const STOPS = [
  { t: [0, .2],    d: 4.7, az: 0,    el: .03,  roll: 0,    fov: 50, side: 0,  tilt: [9, 0, 0] },       // the heavens, from low over the water
  { t: [0, -.3],   d: 3.1, az: -.55, el: .04,  roll: -.05, fov: 56, side: -1, tilt: [3, 26, -2] },     // skimming the deep
  { t: [0, 0],     d: 3.9, az: .12,  el: .03,  roll: 0,    fov: 40, side: 0,  tilt: [0, 0, 0] },       // the light, head on
  { t: [0, 0],     d: 3.5, az: 1.25, el: 0,    roll: .1,   fov: 78, side: -1, tilt: [-4, 28, 3] },     // down the corridor between the waters
  { t: [0, -.25],  d: 3.4, az: .7,   el: .17,  roll: -.04, fov: 52, side: 1,  tilt: [8, -26, -4] },    // the land, from the side and low, peaks against the dark
  { t: [-.2, .05], d: 2.7, az: -.95, el: -.1,  roll: .3,   fov: 56, side: -1, tilt: [-5, 24, 4] },     // past the sun, horizon tipped
  { t: [0, 0],     d: 1.7, az: .4,   el: .5,   roll: -.16, fov: 72, side: 1,  tilt: [5, -24, -3] },    // inside the swarm
  { t: [.1, -.04], d: 2.5, az: -.1,  el: .02,  roll: 0,    fov: 40, side: -1, tilt: [2, 18, -1] },     // the hands, head on
  { t: [0, -.05],  d: 3.6, az: .14,  el: .02,  roll: 0,    fov: 40, side: 1,  tilt: [-3, -22, 2] },    // the portrait
  { t: [0, .35],   d: 2.7, az: -.3,  el: -.36, roll: .1,   fov: 62, side: 1,  tilt: [6, -26, -3] },    // under the tree, looking up
  { t: [0, -.13],  d: 1.7, az: 0,    el: 0,    roll: 0,    fov: 40, side: 0,  tilt: [12, 0, 0] },      // the touch
];

const panels = [...document.querySelectorAll('.panel')].map((el, i) => ({ el, hold: +el.dataset.hold || .8, s: STOPS[i] }));
const spacer = document.getElementById('spacer'), chapEl = document.getElementById('chap'), verseEl = document.getElementById('verse');
const cv = document.getElementById('gl');
let vw = 1, vh = 1, sh = 0, total = 0;
function layout() {
  const w = innerWidth, h = innerHeight, same = COARSE && w === vw && sh && Math.abs(h - sh) < 180;
  vw = w; vh = h;
  if (same) return;                       // a phone's address bar sliding away must not move the story
  sh = h;
  let y = 0;
  panels.forEach((p, i) => { p.y0 = y; y += p.hold * sh; p.y1 = y; if (i < panels.length - 1) y += TR * sh; });
  total = y; spacer.style.height = (total + sh) + 'px';
}
const cl = (x) => Math.min(1, Math.max(0, x));
const lerp = (a, b, t) => a + (b - a) * t;
const eio = (t) => { t = cl(t); return t * t * t * (t * (t * 6 - 15) + 10); };

/* ---------- the words arrive too: each word (or letter, for the name and the address) settles out of a blur ---------- */
panels.forEach(p => {
  let n = 0;
  p.el.querySelectorAll('.t, .scr, .disc li, .line, .mail, .mono, .btn').forEach(el => {
    const chars = el.matches('.hero .t, .mail');
    const walk = (node) => [...node.childNodes].forEach(c => {
      if (c.nodeType === 1) return walk(c);
      if (c.nodeType !== 3 || !c.textContent.trim()) return;
      const f = document.createDocumentFragment();
      c.textContent.split(chars ? /(?=[\s\S])/ : /(\s+)/).forEach(tok => {
        if (!tok.trim()) return f.append(tok);
        const w = document.createElement('span'); w.className = 'w'; w.textContent = tok; w.style.setProperty('--n', n); n += chars ? .6 : 1; f.append(w);
      });
      c.replaceWith(f);
    });
    walk(el);
  });
});

const ACCENT = ['#f2bf5e', '#f2bf5e', '#f2bf5e', '#7ea6ff', '#8fd08a', '#f2bf5e', '#5fd8cc', '#ff4a1f', '#ff4a1f', '#8fd08a', '#ff4a1f'];
panels.forEach(p => ['--rx', '--ry', '--rz'].forEach((k, n) => p.el.style.setProperty(k, p.s.tilt[n] + 'deg')));
let shown = -2, verseAt = -1;
function show(i) {
  if (i === shown) return; shown = i;
  panels.forEach((p, k) => p.el.classList.toggle('on', k === i));
  if (i >= 0) {
    let sec = ''; for (let k = i; k >= 0 && !sec; k--) sec = panels[k].el.id;
    if (/^w\d$/.test(sec)) sec = 'work';
    document.querySelectorAll('.nav a[href^="#"]').forEach(a => a.classList.toggle('cur', a.getAttribute('href') === '#' + sec));
  }
}
function verse(i) {
  if (i === verseAt) return; verseAt = i;
  const d = panels[i].el.dataset, box = verseEl.parentNode;
  chapEl.textContent = d.ref; verseEl.textContent = '';
  root.style.setProperty('--ember', ACCENT[i] || ACCENT[0]);
  d.verse.split(' ').forEach((tok, k) => { const w = document.createElement('i'); w.textContent = tok + ' '; w.style.animationDelay = (k * 45) + 'ms'; verseEl.append(w); });
  box.classList.remove('in'); void box.offsetWidth; box.classList.add('in');
}
document.addEventListener('click', e => {
  const a = e.target.closest('a[href^="#"]'); if (!a) return;
  const p = panels.find(k => k.el.id === a.getAttribute('href').slice(1)); if (!p) return;
  e.preventDefault(); scrollTo({ top: p.y0 + 2, behavior: 'smooth' });
});

let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas: cv, antialias: false, alpha: false, powerPreference: 'high-performance' }); } catch (e) { renderer = null; }
if (!renderer) { root.classList.add('no-gl'); layout(); } else start();

function start() {
  root.classList.add('gl');
  renderer.setClearColor(0x070506, 1);
  const scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(40, 1, .05, 80);

  /* ---------- seeded randomness and noise ---------- */
  let seed = 12345;
  const R = () => (seed = (seed * 16807) % 2147483647) / 2147483647;
  const G = () => (R() + R() + R() + R() - 2) * .87;             // roughly gaussian
  const h2 = (x, y) => { const n = Math.sin(x * 127.1 + y * 311.7) * 43758.5453; return n - Math.floor(n); };
  const vn = (x, y) => { const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi, u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf); return lerp(lerp(h2(xi, yi), h2(xi + 1, yi), u), lerp(h2(xi, yi + 1), h2(xi + 1, yi + 1), u), v); };
  const fbm = (x, y) => { let a = .5, t = 0; for (let i = 0; i < 5; i++) { t += a * vn(x, y); x = x * 2.03 + 17; y = y * 2.03 + 9; a *= .5; } return t; };
  const dir = () => { const a = R() * 6.283, z = R() * 2 - 1, r = Math.sqrt(1 - z * z); return [r * Math.cos(a), r * Math.sin(a), z]; };
  const BONE = [.93, .88, .76], EMBER = [1, .3, .1], GOLD = [1, .74, .32], SKY = [.42, .62, 1], DEEP = [.16, .3, .75], LEAF = [.4, .82, .42], TEAL = [.25, .85, .8], WHITE = [1, .97, .9];
  const tint = (c, k) => [c[0] * k, c[1] * k, c[2] * k];

  /* ---------- the two hands, posed as in the fresco ----------
     Each is a set of tapered capsules with the index fingertip at the origin.
     The made hand (left) is limp: the forearm rises to a bent wrist and the hand hangs from it,
     index finger barely lifted. The maker's (right) is firm: the arm comes in level from the
     upper right and the index finger is held out straight, the other fingers folded back. */
  const seg = (a, b, ra, rb) => ({ a, b, ra, rb });
  const chain = (pts, r0, r1) => pts.slice(1).map((q, i) => seg(pts[i], q, lerp(r0, r1, i / (pts.length - 1)), lerp(r0, r1, (i + 1) / (pts.length - 1))));
  const hand = (arm, wrist, fingers, thumb) => [
    seg(arm[0], arm[1], .2, .12),
    ...fingers.map((f, k) => seg(wrist[k], f[0], .082, .066)),
    ...fingers.map((f, k) => chain(f, [.056, .056, .052, .045][k], [.039, .041, .039, .033][k])).flat(),
    ...chain(thumb, .072, .048),
  ];
  const ADAM = hand(
    [[-2.5, -.42, -.05], [-.66, .2, 0]],
    [[-.64, .23, 0], [-.64, .18, .03], [-.65, .13, .06], [-.65, .09, .09]],
    [ [[-.3, .1, 0], [-.18, .075, 0], [-.08, .04, 0], [0, 0, 0]],                       // index: barely lifted
      [[-.31, .04, .03], [-.21, -.03, .04], [-.14, -.1, .05], [-.11, -.17, .05]],       // the rest hang
      [[-.33, -.01, .06], [-.25, -.09, .07], [-.2, -.16, .08], [-.19, -.22, .08]],
      [[-.36, -.05, .09], [-.31, -.13, .1], [-.28, -.19, .11], [-.28, -.24, .11]] ],
    [[-.56, .11, -.05], [-.43, .01, -.08], [-.34, -.06, -.08], [-.28, -.11, -.07]]);
  const GOD = hand(
    [[2.6, .4, -.05], [.76, .09, 0]],
    [[.74, .11, 0], [.74, .06, .03], [.75, .01, .06], [.75, -.04, .09]],
    [ [[.34, .05, 0], [.22, .035, 0], [.1, .018, 0], [0, 0, 0]],                        // index: held out straight
      [[.35, -.01, .04], [.25, -.07, .05], [.21, -.15, .06], [.27, -.2, .06]],          // the rest folded back
      [[.37, -.06, .07], [.29, -.13, .08], [.28, -.21, .09], [.35, -.24, .09]],
      [[.4, -.1, .1], [.34, -.17, .11], [.34, -.24, .12], [.4, -.26, .12]] ],
    [[.63, .14, -.03], [.51, .24, -.05], [.41, .285, -.05], [.32, .275, -.04]]);
  const sdSeg = (q, B) => {
    const ax = B.b[0] - B.a[0], ay = B.b[1] - B.a[1], az = B.b[2] - B.a[2], l2 = ax * ax + ay * ay + az * az;
    const t = cl(((q[0] - B.a[0]) * ax + (q[1] - B.a[1]) * ay + (q[2] - B.a[2]) * az) / l2);
    return Math.hypot(q[0] - B.a[0] - ax * t, q[1] - B.a[1] - ay * t, q[2] - B.a[2] - az * t) - lerp(B.ra, B.rb, t);
  };
  function handPoints(BONES, ordered, pitch) {
    const out = [], inside = (q, self) => { for (const B of BONES) if (B !== self && sdSeg(q, B) < -.004) return true; return false; };
    for (const B of BONES) {
      const ax = [B.b[0] - B.a[0], B.b[1] - B.a[1], B.b[2] - B.a[2]], len = Math.hypot(...ax), u = ax.map(v => v / len);
      const h = Math.abs(u[2]) < .9 ? [0, 0, 1] : [1, 0, 0];
      const n1 = [u[1] * h[2] - u[2] * h[1], u[2] * h[0] - u[0] * h[2], u[0] * h[1] - u[1] * h[0]], l1 = Math.hypot(...n1); n1.forEach((v, i) => n1[i] = v / l1);
      const n2 = [u[1] * n1[2] - u[2] * n1[1], u[2] * n1[0] - u[0] * n1[2], u[0] * n1[1] - u[1] * n1[0]];
      const put = (t, ang, rs) => {
        const r = lerp(B.ra, B.rb, cl(t)) * rs, c = Math.cos(ang) * r, sn = Math.sin(ang) * r;
        const q = [B.a[0] + ax[0] * t + n1[0] * c + n2[0] * sn, B.a[1] + ax[1] * t + n1[1] * c + n2[1] * sn, B.a[2] + ax[2] * t + n1[2] * c + n2[2] * sn];
        if (!inside(q, B)) out.push(q);
      };
      const rings = Math.max(2, Math.round(len / pitch));
      if (ordered) {
        /* the maker's hand is a drawn cage: clean hoops and long lines, nothing between them */
        const hoops = Math.max(2, Math.round(len / (pitch * 3.4)));
        for (let k = 0; k <= hoops; k++) { const t = k / hoops, m = Math.max(20, Math.round(6.283 * lerp(B.ra, B.rb, t) / (pitch * .3))); for (let j = 0; j < m; j++) put(t, j / m * 6.283, 1); }
        const n = Math.max(8, Math.round(len / (pitch * .3)));
        for (let l = 0; l < 8; l++) for (let j = 0; j <= n; j++) put(j / n, l / 8 * 6.283, 1);
      } else
      for (let k = 0; k <= rings; k++) { const t = k / rings, m = Math.max(8, Math.round(6.283 * lerp(B.ra, B.rb, t) / pitch)); for (let j = 0; j < m; j++) put(R(), R() * 6.283, 1); }
      for (let k = 1; k <= 4; k++) { const f = k / 5, m = Math.max(4, Math.round(6.283 * B.rb * Math.cos(f * 1.57) / pitch)); for (let j = 0; j < m; j++) put(1 + B.rb * Math.sin(f * 1.57) / len, (ordered ? j / m : R()) * 6.283, Math.cos(f * 1.57)); }
    }
    return out;
  }
  const MAKER = handPoints(GOD, true, .0125), MADE = handPoints(ADAM, false, .0105), HALF = N / 2;
  const hands = (i, gap) => {
    if (i < HALF) { const q = MAKER[i % MAKER.length], k = .3 + .25 * cl(-q[2] * 3 + .6); return [[q[0] + gap, q[1] + .012, q[2]], tint([.86, .92, 1], k)]; }
    /* the made hand is dust: soft, uneven, with grains still falling off it */
    const q = MADE[i % MADE.length], loose = R() < .07, j = loose ? .07 : .011;
    return [[q[0] - gap + G() * j, q[1] + G() * j - (loose ? Math.abs(G()) * .12 : 0), q[2] + G() * j], tint(R() < .2 ? GOLD : EMBER, loose ? .5 : .14 + .34 * R())];
  };

  /* ---------- the garden's tree ---------- */
  const TREE = [], TIPS = []; let treeW = 0;
  (function grow(p, d, len, r, depth) {
    const e = [p[0] + d[0] * len, p[1] + d[1] * len, p[2] + d[2] * len];
    treeW += len * r; TREE.push({ a: p, b: e, r, w: treeW });
    if (!depth) { TIPS.push(e); return; }
    for (let k = 0, n = depth > 4 ? 2 : 3; k < n; k++) { const q = dir(), nd = [d[0] + q[0] * .8, d[1] + q[1] * .5 + .18, d[2] + q[2] * .8], l = Math.hypot(...nd); grow(e, nd.map(v => v / l), len * .74, r * .68, depth - 1); }
  })([0, -1.25, 0], [0, 1, 0], .7, .085, 6);

  /* ---------- the eleven shapes ---------- */
  const HVN = [0, 1.2, -1.3];                                            // where the heavens are centred
  const SHAPES = [
    /* the heaven and the earth. Each part is stored about its own centre and tagged by a
       height offset of 20 per part; the shader reads the tag, sets the part turning, and
       puts it in place. Parts: 0 sea, 1 the great wheel, 2 three tumbling rings, 3 the
       source, 4 shafts of light, 5 stars. */
    (i) => {
      const tag = (g) => 20 * g;
      if (i < N * .4) { const w = 280, gx = i % w, gz = Math.floor(i / w), d = Math.floor(N * .4 / w); const x = (gx / (w - 1) - .5) * 8.4, z = (gz / (d - 1) - .5) * 5.4 - .4; return [[x, -.62, z], tint(DEEP, .12 + .16 * vn(x * 1.3, z * 1.3))]; }
      if (i < N * .7) {
        const r = .22 + 2.8 * Math.pow(R(), 1.4), a = R() < .7 ? Math.floor(R() * 3) * 2.0944 + r * 1.7 + G() * .2 : R() * 6.283, f = cl(r / 3);
        return [[r * Math.cos(a), tag(1) + G() * .015, r * Math.sin(a)], tint(f < .22 ? WHITE : f < .58 ? GOLD : SKY, (.85 - .5 * f) * (.45 + .55 * R()))];
      }
      if (i < N * .83) { const id = i % 3, r = [1, 1.32, 1.66][id], a = R() * 6.283; return [[r * Math.cos(a) + G() * .006, tag(2) + G() * .006, r * Math.sin(a) + G() * .006], tint(id === 1 ? WHITE : GOLD, .5)]; }
      if (i < N * .87) return [[G() * .07, tag(3) + G() * .07, G() * .07], tint(WHITE, .85)];
      if (i < N * .95) { const k = i % 14, a = k / 14 * 6.283, t = Math.pow(R(), .8) * 2.3, j = .012 * (1 + t); return [[Math.cos(a) * .38 * t + G() * j, tag(4) - t, Math.sin(a) * .38 * t + G() * j], tint(GOLD, .5 * Math.pow(1 - t / 2.3, 2) + .04)]; }
      const q = dir(), r = 3.2 + R() * 3.5; return [[q[0] * r, tag(5) + q[1] * r * .6, q[2] * r], tint(R() < .3 ? SKY : WHITE, .12 + .3 * R())];
    },
    /* the deep, and what moves over it */
    (i) => {
      if (i < N * .86) { const w = 280, gx = i % w, gz = Math.floor(i / w), d = Math.floor(N * .86 / w); const x = (gx / (w - 1) - .5) * 8.4, z = (gz / (d - 1) - .5) * 5.4 - .4; return [[x, -.62, z], tint(DEEP, .14 + .16 * vn(x * 1.3, z * 1.3))]; }
      const u = R() * 2 - 1, v = R() * 2 - 1;                            // a veil, not a cloud
      return [[u * 1.8, .42 + .1 * Math.sin(u * 3) + G() * .012, v * .5 * (1 - u * u * .6)], tint(R() < .5 ? GOLD : WHITE, .14 + .45 * R() * (1 - Math.abs(v)))];
    },
    /* 1 light */
    (i) => {
      if (i < N * .5) { const q = dir(), r = .42 * (.93 + .07 * R()); return [[q[0] * r, q[1] * r, q[2] * r], tint(WHITE, .45)]; }
      const k = i % 44, y = 1 - (k + .5) / 22, rr = Math.sqrt(1 - y * y), a = k * 2.39996, r = .5 + Math.pow(R(), 1.6) * 2.5;
      return [[rr * Math.cos(a) * r + G() * .006, y * r + G() * .006, rr * Math.sin(a) * r + G() * .006], tint(r < 1 ? WHITE : k % 3 ? GOLD : EMBER, .5 - .13 * r)];
    },
    /* 2 the firmament: waters above, waters below */
    (i) => { const up = i % 2, j = i >> 1, w = 200, gx = j % w, gz = Math.floor(j / w), d = Math.floor(HALF / w); const x = (gx / (w - 1) - .5) * 7.2, z = (gz / (d - 1) - .5) * 4.6; return [[x, up ? .78 : -.78, z], tint(up ? SKY : DEEP, up ? .26 : .34)]; },
    /* 3 dry land */
    (i) => {
      const w = 290, gx = i % w, gz = Math.floor(i / w), d = Math.floor(N / w), x = (gx / (w - 1) - .5) * 6.4, z = (gz / (d - 1) - .5) * 4.6;
      const h = fbm(x * .8 + 3.2, z * .8 + 1.7) - .5 - .006 * (x * x + z * z);
      return [[x, -.62 + Math.max(0, h) * 2.6, z], Math.abs(h) < .012 ? tint(GOLD, .7) : h > .16 ? tint(BONE, .1 + h * 1.5) : h > 0 ? tint(LEAF, .16 + h * 1.4) : tint(DEEP, .2)];
    },
    /* 4 the two great lights, and the stars */
    (i) => {
      const q = dir();
      if (i < N * .42) { const r = .58, f = cl(q[0] * .6 + q[1] * .3 + q[2] * .5 + .5); return [[-1 + q[0] * r, .05 + q[1] * r, q[2] * r], [lerp(1, 1, f) * .5, lerp(.34, .9, f) * .5, lerp(.08, .6, f) * .5]]; }
      if (i < N * .56) { const r = .23, f = cl(-q[0] * 1.2 + .35); return [[1.3 + q[0] * r, .5 + q[1] * r, .2 + q[2] * r], tint(SKY, .08 + .6 * f)]; }
      const r = 2.7 + R() * 3; return [[q[0] * r, q[1] * r * .7, q[2] * r], tint(R() < .25 ? SKY : WHITE, R() < .06 ? .9 : .16 + .2 * R())];
    },
    /* 5 life in the waters and the air */
    (i) => { const c = i % 4, t = R() * 6.283, k = 2 + Math.cos(3 * t + c), s = .42; return [[k * Math.cos(2 * t + c * 1.3) * s + G() * .05, Math.sin(3 * t + c) * .8 * s * 2 + G() * .05, k * Math.sin(2 * t + c * 1.3) * s + G() * .05], tint(c === 0 ? TEAL : c === 1 ? SKY : c === 2 ? WHITE : GOLD, .22 + .25 * R())]; },
    /* 6 maker and made */
    (i) => hands(i, GAP),
    /* 7 formed of the dust of the ground */
    (i) => {
      if (i % 7 === 0) return [[G() * 1.3, -1.05 + Math.abs(G()) * .25, G() * .8], tint(EMBER, .12 + .2 * R())];
      const q = MADE[i % MADE.length]; return [[q[0] + 1.35 + G() * .006, q[1] + .22 + G() * .006, q[2] + G() * .006], tint(EMBER, .22 + .3 * R())];
    },
    /* 8 the garden */
    (i) => {
      if (i < N * .38) {
        const want = R() * treeW; let lo = 0, hi = TREE.length - 1; while (lo < hi) { const m = (lo + hi) >> 1; TREE[m].w < want ? lo = m + 1 : hi = m; }
        const S = TREE[lo], t = R(), q = dir(), r = S.r * (1 - .3 * t);
        return [[lerp(S.a[0], S.b[0], t) + q[0] * r, lerp(S.a[1], S.b[1], t) + q[1] * r, lerp(S.a[2], S.b[2], t) + q[2] * r], tint(GOLD, .16 + .12 * R())];
      }
      if (i < N * .93) { const T = TIPS[Math.floor(R() * TIPS.length)], fruit = R() < .035; return [[T[0] + G() * .15, T[1] + G() * .13, T[2] + G() * .15], fruit ? tint(EMBER, 1) : tint(LEAF, .12 + .2 * R())]; }
      const a = R() * 6.283, r = Math.sqrt(R()) * 2.2; return [[Math.cos(a) * r, -1.25 + G() * .02, Math.sin(a) * r], tint(LEAF, .12)];
    },
    /* 9 the touch */
    (i) => i % 40 === 0 ? [[G() * .035, G() * .035, G() * .035], tint(GOLD, 1)] : hands(i, .012),
  ];
  const shapes = SHAPES.map(fn => {
    const pos = new Float32Array(N * 3), col = new Float32Array(N * 3);
    for (let i = 0; i < N; i++) { const [p, c] = fn(i); pos.set(p, i * 3); col.set(c, i * 3); }
    return { pos: new THREE.BufferAttribute(pos, 3), col: new THREE.BufferAttribute(col, 3) };
  });
  /* 2:7, formed of dust: the portrait replaces the placeholder once the photo has loaded */
  const me = new Image();
  me.onload = () => {
    const w = 230, h = 304, c = document.createElement('canvas'); c.width = w; c.height = h;
    const g = c.getContext('2d', { willReadFrequently: true });
    g.drawImage(me, me.naturalWidth * .35, me.naturalHeight * .19, me.naturalWidth * .42, me.naturalHeight * .74, 0, 0, w, h);
    const d = g.getImageData(0, 0, w, h).data, P = shapes[8].pos.array, C = shapes[8].col.array;
    for (let i = 0; i < N; i++) {
      const x = i % w, y = Math.floor(i / w) % h, k = (y * w + x) * 4, r = d[k] / 255, gg = d[k + 1] / 255, b = d[k + 2] / 255, lum = .3 * r + .59 * gg + .11 * b;
      const wall = r - b > .18 && r - gg > .12 && lum < .47;                 // the brick wall recedes
      const t = cl((lum - .1) / .7), s = t * t * (3 - 2 * t);
      P[i * 3] = (x / (w - 1) - .5) * 1.9 + G() * .003; P[i * 3 + 1] = (.5 - y / (h - 1)) * 2.5 - .02 + G() * .003; P[i * 3 + 2] = (lum - .4) * .32 - (wall ? .12 : 0);
      /* the figure in bone, lit as in the photo; the wall behind in dim ember */
      const c = wall ? tint(EMBER, .05 + .3 * lum) : tint(BONE, .03 + .62 * s);
      C[i * 3] = c[0]; C[i * 3 + 1] = c[1]; C[i * 3 + 2] = c[2];
    }
    shapes[8].pos.needsUpdate = shapes[8].col.needsUpdate = true;
  };
  me.src = 'Assets/angbo-now.jpg';

  const rnd = new Float32Array(N * 4);
  for (let i = 0; i < N; i++) { const q = dir(); rnd.set([q[0], q[1], q[2], R()], i * 4); }

  const U = { uTime: { value: 0 }, uMix: { value: 0 }, uIntro: { value: SHOT ? 1 : 0 }, uSize: { value: .0115 }, uPx: { value: 1 }, uKA: { value: 0 }, uKB: { value: 1 },
    uA: { value: new THREE.Vector3() }, uB: { value: new THREE.Vector3() }, uStream: { value: 0 } };
  const geo = new THREE.BufferGeometry();
  geo.setAttribute('aRnd', new THREE.BufferAttribute(rnd, 4));
  const cloud = new THREE.Points(geo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aTo, aCol, aColTo; attribute vec4 aRnd;
      uniform float uTime, uMix, uIntro, uSize, uPx; uniform int uKA, uKB;
      varying vec3 vCol;
      vec2 rot(vec2 v, float a){ float c = cos(a), s = sin(a); return vec2(c * v.x - s * v.y, s * v.x + c * v.y); }
      /* each stage moves in its own way */
      vec3 anim(vec3 p, int k, float w){
        if (k == 0) {
          float g = floor((p.y + 10.) / 20.); p.y -= 20. * g;
          vec3 c = vec3(0., .95, -1.3);
          if (g < .5) {                                                       // the sea heaves outward from under the source
            float d = length(p.xz - c.xz);
            p.y += .06 * sin(p.x * 2.1 + uTime * .7) + .04 * sin(p.z * 3. - uTime * .9 + p.x) + .1 * sin(d * 3.2 - uTime * 1.6) * exp(-d * .35);
          } else if (g < 1.5) {                                               // the great wheel: faster at the heart, waves running out along it
            float r = length(p.xz);
            p.xz = rot(p.xz, uTime * .42 / (r + .45)); p.y += .05 * sin(r * 7. - uTime * 2.2);
            p.yz = rot(p.yz, .42 + .05 * sin(uTime * .31)); p.xy = rot(p.xy, .06 * sin(uTime * .23)); p += c;
          } else if (g < 2.5) {                                               // three rings tumbling, each on its own axis
            float r = length(p.xz), id = r < 1.15 ? 0. : r < 1.5 ? 1. : 2.;
            p.xz = rot(p.xz, uTime * .3); p.yz = rot(p.yz, 1.1 + id * 1.3 + uTime * (.23 + .09 * id)); p.xy = rot(p.xy, id * 2.1 + uTime * (.17 - .07 * id)); p += c;
          } else if (g < 3.5) { p = p * (1. + .3 * sin(uTime * 2.1)) + c; }    // the source beats
          else if (g < 4.5) { p.xz = rot(p.xz, uTime * .12); p += c; }        // the shafts sweep round
          else { p.xz = rot(p.xz, uTime * .03); p = p * (1. + .04 * sin(uTime * .4 + w * 6.)) + c; }
        }
        else if (k == 1) { if (p.y < 0.) p.y += .06 * sin(p.x * 2.1 + uTime * .7) + .04 * sin(p.z * 3. - uTime * .9 + p.x);
                      else { p.y += .13 * sin(p.x * 2. - uTime * 1.2 + p.z * 3.); p.z += .12 * sin(p.x * 1.5 + uTime * .7); p.x += .6 * sin(uTime * .2); } }
        else if (k == 2) { p *= 1. + .05 * sin(uTime * 1.5 - length(p) * 4.5); }
        else if (k == 3) { p.y += .05 * sin(p.x * 1.9 + uTime * .6 + sign(p.y) * 2.) + .03 * sin(p.z * 2.6 - uTime * .5); }
        else if (k == 5) { if (length(p) > 2.2) p.xz = rot(p.xz, uTime * .025); }
        else if (k == 6) { p.xz = rot(p.xz, uTime * (.1 + .22 * w)); p.y += .09 * sin(uTime * .8 + w * 20.); }
        else if (k == 8) { p.z += .025 * sin(uTime * .7 + p.y * 2.2 + p.x); }
        else if (k == 9) { p.x += .035 * max(p.y + 1., 0.) * sin(uTime * .55 + p.y * 1.4 + p.z); }
        return p + .004 * sin(uTime * 1.3 + w * 50. + p.yzx * 20.);
      }
      void main(){
        float w = aRnd.w, m = smoothstep(0., 1., clamp(uMix * 1.6 - w * .6, 0., 1.)), arc = sin(3.14159 * m);
        vec3 p = mix(anim(position, uKA, w), anim(aTo, uKB, w), m);
        p += aRnd.xyz * arc * .4 * (.25 + w);                                  // in flight between two forms
        p.xz = rot(p.xz, arc * .5 * (w - .5));
        p = mix(aRnd.xyz * 5. * (.4 + w), p, smoothstep(0., 1., clamp(uIntro * 1.5 - w * .5, 0., 1.)));
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.2, uSize * uPx / -mv.z);
        vCol = mix(aCol, aColTo, m) * min(1., uIntro * 3.);
      }`,
    fragmentShader: `
      varying vec3 vCol;
      void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vCol * smoothstep(.5, .18, d), 1.); }`,
  }));
  cloud.frustumCulled = false; scene.add(cloud);
  let segA = -1, segB = -1;
  function setSeg(a, b) {
    if (a === segA && b === segB) return; segA = a; segB = b;
    geo.setAttribute('position', shapes[a].pos); geo.setAttribute('aCol', shapes[a].col);
    geo.setAttribute('aTo', shapes[b].pos); geo.setAttribute('aColTo', shapes[b].col);
    U.uKA.value = a; U.uKB.value = b;
  }

  /* the sparks that cross the gap between the two fingertips */
  const M = 420, sT = new Float32Array(M * 3), sR = new Float32Array(M * 3);
  for (let i = 0; i < M; i++) { sT[i * 3] = R(); sR.set([R(), R(), R()], i * 3); }
  const sGeo = new THREE.BufferGeometry();
  sGeo.setAttribute('position', new THREE.BufferAttribute(sT, 3)); sGeo.setAttribute('aR', new THREE.BufferAttribute(sR, 3));
  const stream = new THREE.Points(sGeo, new THREE.ShaderMaterial({
    uniforms: U, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending,
    vertexShader: `
      attribute vec3 aR; uniform float uTime, uPx, uStream; uniform vec3 uA, uB; varying float vI;
      void main(){
        float t = fract(position.x + uTime * (.12 + aR.x * .3)), arc = sin(t * 3.14159);
        vec3 p = mix(uA, uB, t) + (aR - .5) * vec3(.006, .03, .03) * arc;
        vec4 mv = modelViewMatrix * vec4(p, 1.);
        gl_Position = projectionMatrix * mv;
        gl_PointSize = max(1.5, (.005 + .012 * aR.y * aR.y) * uPx / -mv.z);
        vI = (.35 + .65 * arc) * uStream;
      }`,
    fragmentShader: `varying float vI; void main(){ float d = length(gl_PointCoord - .5); if (d > .5) discard; gl_FragColor = vec4(vec3(1., .42, .2) * smoothstep(.5, 0., d) * vI * 1.4, 1.); }`,
  }));
  stream.frustumCulled = false; scene.add(stream);
  const gapOf = (k) => k === 10 ? .012 : GAP, hasHands = (k) => k === 7 || k === 10 ? 1 : 0;

  let PR = 1;
  function resize() {
    layout();
    const pr = PR = Math.min(devicePixelRatio || 1, COARSE ? 1.5 : 1.75);
    renderer.setPixelRatio(pr); renderer.setSize(vw, vh, false);
    cam.aspect = vw / vh; cam.updateProjectionMatrix();
    U.uPx.value = vh * pr / (2 * Math.tan(cam.fov * Math.PI / 360));
  }
  addEventListener('resize', resize); resize();

  /* drag to turn it */
  const look = { az: 0, el: 0, taz: 0, tel: 0, down: false, x: 0, y: 0 };
  addEventListener('pointerdown', e => { if (e.target.closest('a, button')) return; look.down = true; look.x = e.clientX; look.y = e.clientY; root.classList.add('drag'); });
  addEventListener('pointermove', e => {
    if (!look.down) return;
    look.taz = Math.max(-1.4, Math.min(1.4, look.taz - (e.clientX - look.x) * .005)); look.tel = Math.max(-.7, Math.min(.8, look.tel + (e.clientY - look.y) * .004));
    look.x = e.clientX; look.y = e.clientY;
  });
  const up = () => { look.down = false; root.classList.remove('drag'); };
  addEventListener('pointerup', up); addEventListener('pointercancel', up);

  let sm = SHOT ? SY : scrollY, tPrev = performance.now(), time = SHOT ? 4 : 0;
  const t0 = performance.now(), tgt = new THREE.Vector3();
  const stopAt = (s) => {
    /* tall screens: stand further back, face it more squarely, and lift it into the upper part of the screen */
    const portrait = vw < vh * .9, k = Math.max(1, 1.05 / (vw / vh));
    return { x: s.t[0], y: s.t[1], d: s.d * (s.d > 2 ? k : (portrait ? 1.5 : 1)), az: s.az * (portrait ? .55 : 1), el: s.el, side: portrait ? 0 : s.side, lift: portrait ? .13 : 0, roll: s.roll * (portrait ? .5 : 1), fov: s.fov };
  };
  function frame(now) {
    requestAnimationFrame(frame);
    const dt = Math.min(.05, (now - tPrev) / 1000); tPrev = now;
    time += dt * (REDUCED ? .2 : 1);
    sm = SHOT ? SY : sm + (scrollY - sm) * (1 - Math.exp(-dt * 6));
    const sy = Math.max(0, Math.min(total, sm));
    let i = panels.length - 1, t = 0;
    for (let k = 0; k < panels.length; k++) {
      const p = panels[k];
      if (sy <= p.y1 || k === panels.length - 1) { i = k; break; }
      if (sy < panels[k + 1].y0) { i = k; t = (sy - p.y1) / (panels[k + 1].y0 - p.y1); break; }
    }
    const j = Math.min(i + 1, panels.length - 1), e = eio(t), A = stopAt(panels[i].s), B = stopAt(panels[j].s), bump = Math.sin(Math.PI * e);
    show(t < .12 ? i : t > .88 ? j : -1); verse(t > .5 ? j : i);
    setSeg(i, j); U.uMix.value = e;

    if (!look.down) { look.taz *= Math.exp(-dt * 1.6); look.tel *= Math.exp(-dt * 1.6); }
    look.az += (look.taz - look.az) * (1 - Math.exp(-dt * 10)); look.el += (look.tel - look.el) * (1 - Math.exp(-dt * 10));
    const sway = REDUCED ? 0 : 1;
    const az = lerp(A.az, B.az, e) + look.az + Math.sin(time * .23) * .06 * sway, el = lerp(A.el, B.el, e) + look.el + Math.sin(time * .31) * .02 * sway;
    const fov = lerp(A.fov, B.fov, e), lens = Math.tan(fov * Math.PI / 360) / .364;
    if (Math.abs(fov - cam.fov) > .01) { cam.fov = fov; cam.updateProjectionMatrix(); U.uPx.value = vh * PR / (2 * Math.tan(fov * Math.PI / 360)); }
    const d = lerp(A.d, B.d, e) * (1 + .1 * bump), side = lerp(A.side, B.side, e) * lens;
    tgt.set(lerp(A.x, B.x, e) + Math.cos(az) * side * .28 * d, lerp(A.y, B.y, e) - A.lift * d, -Math.sin(az) * side * .28 * d);
    cam.position.set(tgt.x + d * Math.sin(az) * Math.cos(el), tgt.y + d * Math.sin(el), tgt.z + d * Math.cos(az) * Math.cos(el));
    cam.lookAt(tgt); cam.rotateZ(lerp(A.roll, B.roll, e) + .12 * Math.sin(2 * Math.PI * e));

    const gap = lerp(gapOf(i), gapOf(j), e);
    U.uTime.value = time; U.uIntro.value = SHOT ? 1 : cl((now - t0) / 3000);
    U.uA.value.set(-gap, 0, 0); U.uB.value.set(gap, .012, 0);
    U.uStream.value = lerp(hasHands(i), hasHands(j), e) * (1 - bump * .8);
    renderer.render(scene, cam);
  }
  requestAnimationFrame(frame);
}

const clocks = document.querySelectorAll('[data-clock]');
const tick = () => { const s = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); clocks.forEach(c => c.textContent = s); };
tick(); setInterval(tick, 20000);
