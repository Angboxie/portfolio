/* ==========================================================================
   GENESIS, printed.

   Eleven chapters in the order Genesis tells them, each on its own ground.
   Scrolling never moves a page: it plays the join between two chapters, and
   every join is a different one, taken from the day it leads into (the waters
   divide, the land rises, a star opens, the eye opens, heaven opens...).

   ?s=<chapter>&p=<0..1> holds one frame still, for review.
   ========================================================================== */
(() => {
  const root = document.documentElement, qs = new URLSearchParams(location.search);
  const REDUCED = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const FIX = qs.has('s') ? (+qs.get('s') || 0) + (+qs.get('p') || 0) : null;
  const INK = { bone: '#ece3cd', ink: '#0b0908', red: '#e23a26' };
  const LITE = matchMedia('(pointer: coarse), (max-width: 860px)').matches;   // phones: no drifting scale, no gradient masks
  const D = LITE ? 0 : 1;
  const ZOOM = 48;                                // how much smaller each ground is drawn inside the last

  const levels = [...document.querySelectorAll('.level')].map((el, i) => ({ el, i, world: el.querySelector('.world'), ground: el.dataset.ground }));
  const sts = [];
  levels.forEach(L => L.el.querySelectorAll('.st').forEach(el => sts.push({ el, L, i: sts.length, ref: el.dataset.ref, name: el.dataset.name })));
  const N = sts.length;
  const spacer = document.getElementById('spacer'), nav = document.querySelector('.nav'), rail = document.querySelector('.rail');
  const theme = document.querySelector('meta[name="theme-color"]');
  const cl = (x) => Math.min(1, Math.max(0, x));
  const mix = (a, b, t) => a + (b - a) * t;
  const smooth = (t) => t * t * t * (t * (t * 6 - 15) + 10);
  const nums = (s) => (s || '0,0,0').split(',').map(Number);

  /* ---------- the history rail ---------- */
  sts.forEach(s => {
    const a = document.createElement('a'); a.href = '#' + s.el.id; a.dataset.go = s.i;
    a.setAttribute('aria-label', `${s.ref}: ${s.name}`);
    a.innerHTML = `<span>${s.ref} &middot; ${s.name}</span>`; rail.append(a); s.mark = a;
  });
  const navLinks = [...document.querySelectorAll('.nav-links a')];
  const section = (i) => i >= 10 ? 10 : i >= 8 ? 8 : i >= 7 ? 7 : i >= 2 ? 2 : -1;

  /* ---------- measure: lay the artboards out, and work out how the camera frames one ---------- */
  let vw = 1, vh = 1, tall = false, W = 1600, H = 900, fit = 1, cx = 0, cy = 0, step = 700, reach = 20;
  function layout() {
    vw = innerWidth; vh = innerHeight;
    tall = vw / vh < .95; root.classList.toggle('tall', tall);
    W = tall ? 800 : 1600; H = tall ? 1600 : 900;
    const top = tall ? 54 : 58, bot = tall ? 12 : 16;
    fit = Math.min(vw / W, (vh - top - bot) / H);
    cx = vw / 2; cy = top + (vh - top - bot) / 2;
    reach = Math.hypot(Math.max(cx, vw - cx), Math.max(cy, vh - cy)) * 1.05 / ZOOM;   // the hole's radius at rest
    sts.forEach(s => {
      [s.x, s.y, s.r] = nums(tall ? s.el.dataset.tpos : s.el.dataset.pos);
      const hole = tall ? s.el.dataset.tportal : s.el.dataset.portal;
      s.hole = hole ? nums(hole) : null;
      s.el.style.left = (s.x - W / 2) + 'px'; s.el.style.top = (s.y - H / 2) + 'px'; s.el.style.rotate = s.r + 'deg';
    });
    step = Math.max(460, Math.min(900, vh * .82));
    spacer.style.height = ((N - 1) * step + vh) + 'px';
  }
  const frame = (p) => `translate(${cx}px,${cy}px) rotate(${-p.r}deg) scale(${p.s}) translate(${-p.x}px,${-p.y}px)`;

  /* ==========================================================================
     draw the world as seen from q, where q runs 0 .. N-1 along the chapters
     ========================================================================== */
  let cur = -1, shown = new Set(), base = '';
  /* one way through for each join, each taken from the day it leads into */
  const WAYS = ['zoom', 'divide', 'rise', 'star', 'sheet', 'rings', 'image', 'push', 'lid', 'down'];
  const ridge = Array.from({ length: 25 }, (_, n) => .5 + .5 * Math.sin(n * 1.7 + .4) * Math.sin(n * .63 + 1.1) + .25 * Math.sin(n * 3.1));
  const at = (k) => 'translate(' + cx + 'px,' + cy + 'px) scale(' + (fit * k) + ')';
  /* the outline of the man in the portrait, in fractions of its frame */
  const MAN = [[0.414,0.389],[0.343,0.343],[0.286,0.274],[0.264,0.183],[0.307,0.103],[0.414,0.069],[0.514,0.074],[0.586,0.126],[0.6,0.217],[0.586,0.297],[0.571,0.377],[0.6,0.411],[0.743,0.446],[0.871,0.514],[0.914,0.64],[0.914,0.8],[0.857,1],[0.157,1],[0.107,0.8],[0.114,0.686],[0.186,0.514],[0.286,0.44]];
  function rest(L) {
    const s = L.el.style;
    s.clipPath = ''; s.maskImage = s.webkitMaskImage = ''; s.maskSize = s.webkitMaskSize = ''; s.maskPosition = s.webkitMaskPosition = '';
    s.transform = ''; s.transformOrigin = ''; s.boxShadow = ''; s.opacity = ''; s.perspective = ''; s.perspectiveOrigin = ''; s.removeProperty('--fade');
    L.world.style.transform = base; L.world.style.opacity = '';
  }
  const mask = (s, img, size, pos) => { s.maskImage = s.webkitMaskImage = img; s.maskSize = s.webkitMaskSize = size || ''; s.maskPosition = s.webkitMaskPosition = pos || ''; };
  function draw(q) {
    q = Math.min(N - 1, Math.max(0, q));
    const i = Math.min(N - 2, Math.floor(q)), t = q - i, A = sts[i], B = sts[i + 1];
    const on = new Set();
    base = at(1);
    if (t < .001) { rest(A.L); on.add(A.L); }
    else if (t > .999) { rest(B.L); on.add(B.L); }
    else {
      rest(A.L); rest(B.L); on.add(A.L); on.add(B.L);
      const e = smooth(t), a = A.L.el.style, b = B.L.el.style, way = WAYS[i];
      if (way === 'zoom') {
        /* into the detail: both grounds grow together, the inner one inside its hole */
        const k = Math.pow(ZOOM, e), px = cx + fit * (A.hole[0] - W / 2), py = cy + fit * (A.hole[1] - H / 2);
        const ox = mix(px, cx, e), oy = mix(py, cy, e);
        A.L.world.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + k + ') translate(' + -px + 'px,' + -py + 'px) ' + base;
        B.L.world.style.transform = 'translate(' + ox + 'px,' + oy + 'px) scale(' + (k / ZOOM) + ') translate(' + -cx + 'px,' + -cy + 'px) ' + base;
        b.clipPath = 'circle(' + reach * k + 'px at ' + ox + 'px ' + oy + 'px)';
        B.L.world.style.opacity = cl(t * 9).toFixed(3);
      } else if (way === 'divide') {
        /* the waters divided: the ground parts along the horizon */
        b.clipPath = 'inset(' + (50 - e * 50) + '% 0)';
        A.L.world.style.transform = at(1 + .14 * e * D); B.L.world.style.transform = at(1 + .16 * (1 - e) * D);
      } else if (way === 'rise') {
        /* the dry land appears: a ridge comes up from the foot of the window */
        const y0 = 118 - e * 140, pts = ridge.map((r, n) => (n / 24 * 100).toFixed(2) + '% ' + (y0 - r * 18).toFixed(2) + '%');
        b.clipPath = 'polygon(' + pts.join(',') + ',100% 100%,0 100%)';
        A.L.world.style.transform = 'translate(0,' + (-e * vh * .08) + 'px) ' + base;
        B.L.world.style.transform = 'translate(0,' + ((1 - e) * vh * .12) + 'px) ' + base;
      } else if (way === 'star') {
        /* lights in the firmament: a star opens and turns */
        const far = Math.hypot(vw, vh) / 2, R = far / .4 * (Math.pow(40, e) - 1) / 39, rot = -Math.PI / 2 + (1 - e) * 1.1, pts = [];
        for (let n = 0; n < 10; n++) { const r = n % 2 ? R * .42 : R, an = rot + n * Math.PI / 5; pts.push((vw / 2 + r * Math.cos(an)).toFixed(1) + 'px ' + (vh / 2 + r * Math.sin(an)).toFixed(1) + 'px'); }
        b.clipPath = 'polygon(' + pts.join(',') + ')';
        B.L.world.style.transform = at(1 + .3 * (1 - e) * D);
      } else if (way === 'sheet') {
        /* a fresh sheet swings in across the last, as a wing would */
        b.transformOrigin = '0% 100%';
        b.transform = 'translate(' + ((1 - e) * vw * 1.08) + 'px,0) rotate(' + ((1 - e) * 16) + 'deg)';
        b.boxShadow = '-18px 0 0 rgba(11,9,8,.28)';
        A.L.world.style.transform = at(1 - .07 * e * D);
      } else if (way === 'dots') {
        /* a halftone screen fills in until it prints solid */
        const P = Math.max(34, vw / 30), r = e * P * .53;
        const g = 'radial-gradient(circle, #000 ' + r.toFixed(2) + 'px, transparent ' + (r + 1).toFixed(2) + 'px)';
        mask(b, g + ',' + g, P + 'px ' + P + 'px', '0 0,' + P / 2 + 'px ' + P / 2 + 'px');
        B.L.world.style.transform = at(1.1 - .1 * e);
      } else if (way === 'rings') {
        /* his own image: the rings of the portrait spread from the face */
        const f = nums((tall ? B.el.dataset.tfocus : B.el.dataset.focus) || (W / 2) + ',' + (H / 2)), fx = cx + fit * (f[0] - W / 2), fy = cy + fit * (f[1] - H / 2);
        const P = Math.max(22, vw / 46), w = e * (P + 1);
        if (LITE) b.clipPath = 'circle(' + (e * Math.hypot(vw, vh)).toFixed(1) + 'px at ' + fx.toFixed(1) + 'px ' + fy.toFixed(1) + 'px)';
        else mask(b, 'repeating-radial-gradient(circle at ' + fx.toFixed(1) + 'px ' + fy.toFixed(1) + 'px, #000 0 ' + w.toFixed(2) + 'px, transparent ' + w.toFixed(2) + 'px ' + P + 'px)');
        A.L.world.style.transform = at(1 + .06 * e * D);
      } else if (way === 'image') {
        /* in his own image: the new sheet first shows only in the shape of the man, exactly where he stands,
           and then the shape grows until it is the whole sheet */
        const g = nums(tall ? B.el.dataset.timg : B.el.dataset.img), pw = g[2] * fit, ph = pw * 1.25;
        const px = cx + fit * (g[0] - W / 2), py = cy + fit * (g[1] - H / 2), ox = px + pw * .5, oy = py + ph * .62;
        const S = Math.hypot(vw, vh) / (pw * .3), s = t < .34 ? smooth(t / .34) : Math.pow(S, smooth((t - .34) / .66));
        b.clipPath = 'polygon(' + MAN.map(([u, v]) => (ox + (px + u * pw - ox) * s).toFixed(1) + 'px ' + (oy + (py + v * ph - oy) * s).toFixed(1) + 'px').join(',') + ')';
        A.L.world.style.transform = at(1 + .05 * e * D);
      } else if (way === 'dust') {
        /* formed of the dust of the ground: grains gather, fine first, until the sheet is whole */
        const G = [[7, 9, 0], [13, 11, .1], [19, 23, .22], [31, 29, .36], [43, 47, .5]], img = [], size = [], pos = [];
        G.forEach(([px, py, d], n) => {
          const r = Math.hypot(px, py) * .52 * smooth(cl((t - d) / (1 - d)));
          img.push('radial-gradient(circle, #000 ' + r.toFixed(2) + 'px, transparent ' + (r + .8).toFixed(2) + 'px)');
          size.push(px + 'px ' + py + 'px'); pos.push((n * 5) + 'px ' + (n * 3) + 'px');
        });
        mask(b, img.join(','), size.join(','), pos.join(','));
        B.L.world.style.transform = 'translate(0,' + ((1 - e) * vh * .05) + 'px) ' + at(1.06 - .06 * e);
      } else if (way === 'push') {
        /* the seventh day: the work is simply set down, one sheet under the next */
        b.transform = 'translate(0,' + ((1 - e) * vh) + 'px)'; a.transform = 'translate(0,' + (-e * vh * .4) + 'px)';
      } else if (way === 'down') {
        /* the picture stands in front of you. The eye pitches down and travels the length of the cross, so
           it falls away below in perspective; it levels out again exactly on the foot of it, where the
           serpent lies, and the last sheet is laid over that same spot */
        const k2 = nums(tall ? A.el.dataset.tfoot : A.el.dataset.foot), END = .8;
        const w = smooth(cl(t / END)), z = Math.exp(Math.log(k2[2]) * w), mx = mix(W / 2, k2[0], w), my = mix(H / 2, k2[1], w);
        const P = Math.max(vw, vh) * 1.05, lean = Math.sin(Math.PI * cl(t / END)), pitch = 52 * lean * lean;
        a.perspective = P + 'px'; a.perspectiveOrigin = cx + 'px ' + cy + 'px'; a.setProperty('--fade', (1 - cl(t * 6)).toFixed(3));
        A.L.world.style.transform = 'translate(' + cx + 'px,' + cy + 'px) rotateX(' + -pitch + 'deg) scale(' + (fit * z) + ') translate(' + (W / 2 - mx) + 'px,' + (H / 2 - my) + 'px)';
        b.opacity = smooth(cl((t - END) / (1 - END))).toFixed(3);
      } else if (way === 'lid') {
        /* the eyes opened */
        b.clipPath = 'ellipse(' + (70 + e * 50) + '% ' + (e * 78) + '% at 50% 50%)';
        B.L.world.style.transform = at(1 + .22 * (1 - e) * D); A.L.world.style.transform = at(1 + .05 * e * D);
      }
    }
    levels.forEach(L => { if (on.has(L) !== shown.has(L)) L.el.classList.toggle('on', on.has(L)); });
    /* keep the neighbours painted and waiting underneath */
    const mid = Math.round(q), near = new Set([sts[mid - 1], sts[mid + 1], sts[mid]].filter(Boolean).map(s => s.L).filter(L => !on.has(L)));
    levels.forEach(L => { const w = near.has(L); if (w !== !!L.warm) { L.warm = w; if (w) rest(L); L.el.classList.toggle('warm', w); } });
    shown = on;

    const now = Math.round(q);
    if (now !== cur) {
      cur = now; const at = now;
      const g = sts[at].L.ground, ink = g === 'ink' ? 'bone' : 'ink';
      for (const el of [nav, rail]) { el.dataset.ink = ink; el.dataset.ground = g; }
      sts.forEach(s => { s.mark.classList.toggle('cur', s.i === at); s.el.classList.toggle('here', s.i === at); });
      navLinks.forEach(a => a.classList.toggle('cur', +a.dataset.go === section(at)));
      theme.content = INK[g];
    }
  }

  /* ==========================================================================
     the camera follows the scroll, but never jerks: it eases after it
     ========================================================================== */
  let q = 0, want = 0, running = false, then = 0, auto = null, touching = false, idle = 0, dir = 1, lastY = 0;
  function loop(now) {
    const dt = Math.min(.05, (now - then) / 1000); then = now;
    const d = want - q;
    if (REDUCED || Math.abs(d) < .0006) { q = want; draw(q); running = false; return; }
    q += d * (1 - Math.exp(-dt * (LITE ? 22 : 7.5)));
    draw(q); requestAnimationFrame(loop);
  }
  function wake() {
    if (running) return; running = true; then = performance.now();
    requestAnimationFrame(loop);
  }
  /* move the scroll itself, gently; the camera follows as it always does */
  function glide(i, ms) {
    i = Math.min(N - 1, Math.max(0, i));
    const y0 = scrollY, y1 = i * step, t0 = performance.now(), dur = ms || 500 + 800 * Math.min(1.5, Math.abs(y1 - y0) / step);
    if (REDUCED || Math.abs(y1 - y0) < 2) { scrollTo(0, y1); return; }
    const id = auto = {};
    const run = (now) => {
      if (auto !== id) return;
      const k = cl((now - t0) / dur), e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
      scrollTo(0, y0 + (y1 - y0) * e);
      if (k < 1) requestAnimationFrame(run); else auto = null;
    };
    requestAnimationFrame(run);
  }
  /* a jump across several chapters: stand next door first, then travel once */
  function go(i) {
    i = Math.min(N - 1, Math.max(0, i));
    const here = Math.round(q);
    if (Math.abs(i - here) > 1) { const next = i > here ? i - 1 : i + 1; scrollTo(0, next * step); q = want = next; draw(q); }
    glide(i, Math.abs(i - here) ? 1500 : 500);
  }
  /* nobody wants to rest half way through a hole: when the hand stops, carry on to the chapter it was heading for */
  function settle() {
    if (auto || touching) return;
    const p = scrollY / step, f = p - Math.floor(p);
    if (f < .004 || f > .996) return;
    glide(dir > 0 ? (f > .12 ? Math.ceil(p) : Math.floor(p)) : (f < .88 ? Math.floor(p) : Math.ceil(p)));
  }

  if (FIX === null) {
    addEventListener('scroll', () => {
      const y = scrollY; if (y !== lastY) dir = y > lastY ? 1 : -1; lastY = y;
      want = y / step; wake();
      clearTimeout(idle); idle = setTimeout(settle, 150);
    }, { passive: true });
    addEventListener('wheel', () => { auto = null; }, { passive: true });
    addEventListener('touchstart', () => { touching = true; auto = null; }, { passive: true });
    addEventListener('touchend', () => { touching = false; clearTimeout(idle); idle = setTimeout(settle, 150); }, { passive: true });
    addEventListener('keydown', (e) => {
      if (e.altKey || e.ctrlKey || e.metaKey || /^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) return;
      const k = e.key, at = Math.round(auto ? want : q);
      const to = k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown' || (k === ' ' && !e.shiftKey) ? at + 1 : k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp' || (k === ' ' && e.shiftKey) ? at - 1 : k === 'Home' ? 0 : k === 'End' ? N - 1 : null;
      if (to === null || (k === ' ' && e.target.closest('a, button'))) return;
      e.preventDefault(); go(to);
    });
    document.addEventListener('click', (e) => {
      const a = e.target.closest('[data-go]'); if (!a) return;
      e.preventDefault(); go(+a.dataset.go); history.replaceState(null, '', a.getAttribute('href'));
    });
  }
  let sizedW = innerWidth, sizedH = innerHeight;
  addEventListener('resize', () => {
    if (LITE && innerWidth === sizedW && Math.abs(innerHeight - sizedH) < 200) return;
    sizedW = innerWidth; sizedH = innerHeight;
    const at = Math.round(q); layout(); levels.forEach(L => { L.warm = false; L.el.classList.remove('warm'); }); if (FIX === null) { scrollTo(0, at * step); q = want = at; } draw(FIX ?? q); });

  /* ---------- begin ---------- */
  layout();
  if (FIX !== null) { q = want = FIX; root.classList.add('still'); }
  else {
    history.scrollRestoration = 'manual';
    const hash = sts.find(s => '#' + s.el.id === location.hash);
    if (hash) { scrollTo(0, hash.i * step); q = want = hash.i; } else scrollTo(0, 0);
  }
  draw(q);

  /* ---------- Melbourne time ---------- */
  const clocks = document.querySelectorAll('[data-clock]');
  const time = () => { const s = new Intl.DateTimeFormat('en-AU', { timeZone: 'Australia/Melbourne', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date()); clocks.forEach(c => c.textContent = s); };
  time(); setInterval(time, 20000);
})();
