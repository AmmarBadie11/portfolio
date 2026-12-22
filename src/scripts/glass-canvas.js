// The same bending glass as in Chrome, for iPhone / Safari / Firefox.
// The piece of page behind the glass is painted on a small canvas (page-paint.js) and every pixel
// near the rim is moved with exactly the lens maths of the Chrome version (liquid-glass.js).
import { page, tick, scrolling, SOFT } from './page-paint.js';

const all = new Set(); let raf = 0;

// iPhone moves the page ahead of the scripts: what we draw is seen a moment later, when the page has
// already gone further. So the glass draws the page where it is about to be, from the scroll's speed.
const touch = typeof navigator !== 'undefined' && (/iPhone|iPad|iPod/.test(navigator.userAgent) || (/Mac/.test(navigator.userAgent) && navigator.maxTouchPoints > 1));
let lead = 0, still = 0; const seen = [];
const speed = now => {
  const y = scrollY, p = seen[seen.length - 1];
  still = p && p.y === y ? still + 1 : 0;
  seen.push({ y, t: now }); if (seen.length > 4) seen.shift();
  if (!touch || still > 1 || seen.length < 3 || now - seen[0].t > 200) { lead = 0; return; }
  const v = (y - seen[0].y) / (now - seen[0].t || 1);             // px per millisecond
  const to = Math.min(document.documentElement.scrollHeight - innerHeight, Math.max(0, y + Math.max(-90, Math.min(90, v * 20))));
  lead = y < 0 || y > document.documentElement.scrollHeight - innerHeight ? 0 : y - to;   // none while it bounces at the ends
};

// The clients' logos: the row and its picture in the glass are moved by the same clock, in the same frame
let row = null;
function rowOf(track) { track.style.animation = 'none'; row = { track, x: 0, last: 0, on: true }; }
const moveRow = now => {
  if (!row) return;
  const dt = Math.min(50, now - row.last); row.last = now; if (!row.on) return;
  const full = row.track.offsetWidth / 3; if (!full) return;
  row.x = (row.x + full * dt / 40000) % full; row.track.style.transform = `translate3d(${-row.x.toFixed(2)}px,0,0)`;
};

const loop = now => { tick(); speed(now); moveRow(now); let any = false; for (const f of all) any = f() || any; raf = any ? requestAnimationFrame(loop) : 0; };
const wake = () => { if (!raf) raf = requestAnimationFrame(loop); };

/** node: the glass. o: {bezel, depth, sat, zoom, dir}. pick(item): which parts of the page lie under it.
    over(ctx, x, y, w, h, k): anything extra to draw on top. */
export function bend(node, o, pick, over) {
  const P = page();
  const cv = document.createElement('canvas'), out = cv.getContext('2d');
  const src = document.createElement('canvas'), g = src.getContext('2d', { willReadFrequently: true });
  if (!out || !g) return false;
  const skin = document.createElement('span');                  // the glass's own tint and light, laid over the picture
  cv.className = 'lg-canvas'; skin.className = 'lg-skin'; cv.setAttribute('aria-hidden', 'true'); skin.setAttribute('aria-hidden', 'true');
  node.prepend(cv, skin);
  const menu = node.matches('.sheet, .hov .pbtn'), fixed = node.matches('.gnav, .wa'), logos = node.matches('.capsule');
  // big clear glass: only the bending rim is painted; the middle is really see-through, so it can never lag
  const hollow = logos || node.matches('.contact .card');
  if (hollow) node.classList.add('lg-hollow');
  if (logos && !matchMedia('(prefers-reduced-motion: reduce)').matches) rowOf(node.parentElement.querySelector('.track'));
  let S = null, soon = 0, beat = false;
  let core = 0, w = 0, h = 0, k = 1, on = false, to, x0, wx, wy, img, dst, last = '', live = true, mine = null, mv = -1;

  const size = () => {
    const nw = node.offsetWidth, nh = node.offsetHeight;
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh; last = '';
    // full sharpness, a little less on big glass; frosted glass (the contact card) is soft anyway:
    // fewer dots, enlarged smoothly, gives that softness and is much lighter
    k = o.blur > 1 ? SOFT : Math.min(devicePixelRatio || 1, 2, Math.sqrt((hollow ? 200000 : 360000) / (w * h)));
    const W = Math.round(w * k), H = Math.round(h * k);
    cv.width = src.width = W; cv.height = src.height = H;
    const px = v => (v < 2 ? v * Math.min(w, h) : v);
    const r = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, w / 2, h / 2);
    skin.style.clipPath = `inset(0 round ${r}px)`;
    const bez = Math.min(px(o.bezel), r || px(o.bezel), h / 2), dep = px(o.depth), dir = o.dir ?? -1;
    core = hollow ? Math.ceil(Math.max(bez + 2, dep * .5 + 2)) : 0;                                 // how far in the rim still looks
    const hx = w / 2 - r, hy = h / 2 - r, a = [], b = [], fx = [], fy = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + .5) / k - w / 2, y = (j + .5) / k - h / 2;
      const qx = Math.abs(x) - hx, qy = Math.abs(y) - hy;
      let nx = 0, ny = 0, d;
      if (qx > 0 && qy > 0) { const L = Math.hypot(qx, qy) || 1; d = r - L; nx = qx / L * Math.sign(x); ny = qy / L * Math.sign(y); }
      else if (qx > qy) { d = r - qx; nx = Math.sign(x); }
      else { d = r - qy; ny = Math.sign(y); }
      let m = 0;
      if (d < bez) { const t = Math.max(0, d) / bez; m = 1 - Math.sqrt(1 - (1 - t) * (1 - t)); }
      let dx = dir * nx * m, dy = dir * ny * m;
      if (o.zoom) { dx -= x / (w / 2) * .25 * o.zoom; dy -= y / (h / 2) * .25 * o.zoom; }
      if (!dx && !dy) continue;
      const sx = Math.min(W - 1.001, Math.max(0, i + dx * dep * .5 * k)), sy = Math.min(H - 1.001, Math.max(0, j + dy * dep * .5 * k));
      const I = Math.floor(sx), J = Math.floor(sy);
      a.push(j * W + i); b.push(J * W + I); fx.push(Math.round((sx - I) * 256)); fy.push(Math.round((sy - J) * 256));
    }
    to = Uint32Array.from(a); x0 = Uint32Array.from(b); wx = Uint16Array.from(fx); wy = Uint16Array.from(fy);
    img = out.createImageData(W, H); dst = new Uint32Array(img.data.buffer);
  };

  // while the page rests, the strips above and below get ready, one at a time
  const prepare = () => { soon = 0; if (!S || !on) return; if (scrolling()) { soon = setTimeout(prepare, 120); return; } if (P.ahead(S, node.getBoundingClientRect().top)) soon = setTimeout(prepare, 24); };
  const carousel = document.querySelector('.stage canvas');

  const draw = () => {
    if (!on || !cv.offsetWidth) return on;
    if (menu && (getComputedStyle(node).visibility === 'hidden' || +getComputedStyle(node).opacity === 0)) { last = ''; return true; }   // closed menu: no work
    size(); if (!w) return true;
    if (mv !== P.v) { mv = P.v; S = null; mine = pick ? P.list.filter(pick) : P.list; last = ''; }
    const b = node.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const t = getComputedStyle(node).transform, m = t !== 'none' ? new DOMMatrix(t) : null, th = m ? Math.atan2(m.b, m.a) : 0;
    const o0 = P.origin();
    P.shift = 0;
    if (fixed && !th) { const at = (h / 2 - cy + o0.top + lead) * k; P.shift = Math.round(at) / k - (h / 2 - cy + o0.top); }   // whole dots: sharp, no seams
    // only the place of the glass over the page counts: glass that scrolls with the page is not redrawn
    const key = `${(cx - o0.left).toFixed(1)},${(cy - o0.top - P.shift).toFixed(1)},${th.toFixed(4)},${P.fv},${carousel?.__v}`;
    // at rest, slow drifts under the glass are drawn every other frame (saves battery)
    if (key === last && !logos && !menu && (beat = !beat)) { P.shift = 0; return true; }
    if (!live && key === last) { P.shift = 0; return true; }                     // nothing moved: keep the picture
    last = key;
    const R = th ? Math.abs(Math.sin(th)) * Math.max(w, h) : 0;
    const x = cx - w / 2 - R, y = cy - h / 2 - R, ww = w + 2 * R, hh = h + 2 * R;
    if (y > innerHeight || y + hh < 0) { last = ''; P.shift = 0; return true; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, src.width, src.height);
    g.setTransform(k, 0, 0, k, 0, 0); g.translate(w / 2, h / 2); if (th) g.rotate(-th); g.translate(-cx, -cy);
    if (core && w > 2 * core && h > 2 * core) {                     // clear glass: nothing is painted where nothing is shown
      g.save(); g.setTransform(k, 0, 0, k, 0, 0); g.beginPath(); g.rect(0, 0, w, h); g.rect(core, core, w - 2 * core, h - 2 * core); g.restore(); g.save(); g.clip('evenodd');
    } else g.save();
    if (fixed && !th) {
      const left = Math.floor(x - o0.left);
      if (!S || left < S.x || left + ww + 1 > S.x + S.w || S.k !== k) S = P.strips(mine, left - 8, Math.ceil(ww) + 18, k);
      live = P.slide(g, S, x, y, ww, hh);
      if (!soon) soon = setTimeout(prepare, 60);
    } else live = P.paint(g, x, y, ww, hh, k, mine);
    g.restore();
    P.shift = 0;
    if (over) live = over(g, x, y, ww, hh, k, src) || live;
    // four neighbours mixed at once, two colours per number: the same result, much less work
    const W = src.width, s = new Uint32Array(g.getImageData(0, 0, W, src.height).data.buffer), M = 0xff00ff, mul = Math.imul;
    if (!hollow) dst.set(s);
    for (let i = 0, n = to.length; i < n; i++) {                 // the bend: each rim pixel takes its colour from a little further in
      const q = x0[i], A = s[q], B = s[q + 1], C = s[q + W], D = s[q + W + 1];
      if (A === B && A === C && A === D) { dst[to[i]] = A; continue; }
      const u = wx[i], v = wy[i], d = (u * v) >> 8, b = u - d, c = v - d, a = 256 - b - c - d;
      dst[to[i]] = (((mul(A & M, a) + mul(B & M, b) + mul(C & M, c) + mul(D & M, d)) >>> 8) & M)
        | ((mul((A >>> 8) & M, a) + mul((B >>> 8) & M, b) + mul((C >>> 8) & M, c) + mul((D >>> 8) & M, d)) & ~M);
    }
    const sat = o.sat || 1;
    if (sat !== 1) for (let p = 0, n = dst.length; p < n; p++) {
      const V = dst[p], A = V & 255, B = (V >>> 8) & 255, C = (V >>> 16) & 255; if (A === B && B === C) continue;
      const l = (.213 * A + .715 * B + .072 * C) * (1 - sat), f = t => (t < 0 ? 0 : t > 255 ? 255 : t | 0);
      dst[p] = f(l + A * sat) | (f(l + B * sat) << 8) | (f(l + C * sat) << 16) | 0xff000000;
    }
    out.putImageData(img, 0, 0);
    return true;
  };
  size();
  new ResizeObserver(size).observe(node);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; last = ''; if (logos && row) row.on = on; if (on) wake(); }, { rootMargin: '60px' }).observe(node);
  all.add(draw);
  return true;
}

/** which glass gets the painted bend, and what lies under each one */
export function under(node) {
  const inside = it => node.contains(it.el);
  if (node.matches('.gnav, .wa')) return { pick: null };
  if (node.matches('.sheet')) {
    // the open menu: the page behind it is softly blurred in the middle (the "veil" in the CSS)
    const s = document.createElement('canvas'), t = document.createElement('canvas'), sg = s.getContext('2d'), tg = t.getContext('2d');
    return { pick: null, over(g, x, y, w, h, k, src) {
      const W = src.width, H = src.height; s.width = Math.ceil(W / (4 * k)); s.height = Math.ceil(H / (4 * k)); t.width = W; t.height = H;
      sg.imageSmoothingQuality = tg.imageSmoothingQuality = 'high'; sg.drawImage(src, 0, 0, s.width, s.height); tg.drawImage(s, 0, 0, W, H);
      tg.globalCompositeOperation = 'destination-in'; tg.save(); tg.translate(W / 2, H * .52); tg.scale(W * .54, H * .52);
      const r = tg.createRadialGradient(0, 0, 0, 0, 0, 1); r.addColorStop(.3, '#000'); r.addColorStop(1, 'rgba(0,0,0,0)'); tg.fillStyle = r; tg.fillRect(-1, -1, 2, 2); tg.restore();
      g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(t, 0, 0); g.restore(); return false;
    } };
  }
  if (node.matches('.hero .status')) return { pick: it => it.el.closest('.hero') && !it.el.closest('.hang, .hero-app') };
  if (node.matches('.contact .card')) return { pick: it => it.el.closest('.contact') && !inside(it) };
  if (node.matches('.logos .capsule')) return { pick: it => it.el.closest('.logos') && !inside(it) };
  // the lens over the chosen tab: magnifies and bends the bar and its words (they also change colour under it)
  if (node.matches('.pill-on')) return { pick: it => it.el.closest('.works') && !inside(it) && !it.el.closest('.item'), over: () => true };
  if (node.matches('.tabs')) return { pick: it => it.el.closest('.works') && !inside(it) && !it.el.closest('.grid:not(.spot .grid)') };
  if (node.matches('.hov .pbtn')) {
    const hov = node.closest('.hov');
    return { pick: it => it.t === 'canvas' && it.el.closest('.stage'), over(g) {
      const b = hov.getBoundingClientRect(), f = g.createLinearGradient(0, b.bottom, 0, b.top);
      f.addColorStop(0, 'rgba(8,8,12,.5)'); f.addColorStop(.38, 'rgba(8,8,12,.12)'); f.addColorStop(.6, 'rgba(8,8,12,0)');
      g.globalAlpha = +getComputedStyle(hov, '::before').opacity || 0; g.fillStyle = f; g.fillRect(b.left, b.top, b.width, b.height); g.globalAlpha = 1; return true;
    } };
  }
  return null;                                                   // on plain ground there is nothing to bend
}
