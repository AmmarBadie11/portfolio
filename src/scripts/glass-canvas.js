// The same bending glass as in Chrome, for iPhone / Safari / Firefox.
// The piece of page behind the glass is painted on a small canvas (page-paint.js) and every pixel
// near the rim is moved with exactly the lens maths of the Chrome version (liquid-glass.js).
import { page, tick } from './page-paint.js';

const all = new Set(); let raf = 0;
const loop = () => { tick(); let any = false; for (const f of all) any = f() || any; raf = any ? requestAnimationFrame(loop) : 0; };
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
  const menu = node.matches('.sheet');
  let w = 0, h = 0, k = 1, on = false, to, x0, wx, wy, img, dst, last = '', live = true, mine = null, mv = -1;

  const size = () => {
    const nw = node.offsetWidth, nh = node.offsetHeight;
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh; last = '';
    // full sharpness, a little less on big glass; frosted glass (the contact card) is soft anyway:
    // one dot per pixel, enlarged smoothly, gives that softness and is much lighter
    k = o.blur > 1 ? 1 : Math.min(devicePixelRatio || 1, 2, Math.sqrt(360000 / (w * h)));
    const W = Math.round(w * k), H = Math.round(h * k);
    cv.width = src.width = W; cv.height = src.height = H;
    const px = v => (v < 2 ? v * Math.min(w, h) : v);
    const r = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, w / 2, h / 2);
    skin.style.clipPath = `inset(0 round ${r}px)`;
    const bez = Math.min(px(o.bezel), r || px(o.bezel), h / 2), dep = px(o.depth), dir = o.dir ?? -1;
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
    img = out.createImageData(W, H); dst = img.data;
  };

  const draw = () => {
    if (!on || !cv.offsetWidth) return on;
    if (menu && (getComputedStyle(node).visibility === 'hidden' || +getComputedStyle(node).opacity === 0)) { last = ''; return true; }   // closed menu: no work
    size(); if (!w) return true;
    if (mv !== P.v) { mv = P.v; mine = pick ? P.list.filter(pick) : P.list; last = ''; }
    const b = node.getBoundingClientRect(), cx = b.left + b.width / 2, cy = b.top + b.height / 2;
    const t = getComputedStyle(node).transform, m = t !== 'none' ? new DOMMatrix(t) : null, th = m ? Math.atan2(m.b, m.a) : 0;
    const o0 = P.origin(), key = `${cx.toFixed(1)},${cy.toFixed(1)},${o0.top.toFixed(1)},${th.toFixed(4)}`;
    if (!live && key === last) return true;                      // nothing moved: keep the picture
    last = key;
    const R = th ? Math.abs(Math.sin(th)) * Math.max(w, h) : 0;
    const x = cx - w / 2 - R, y = cy - h / 2 - R, ww = w + 2 * R, hh = h + 2 * R;
    if (y > innerHeight || y + hh < 0) return true;
    g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = '#0b0b0d'; g.fillRect(0, 0, src.width, src.height);
    g.setTransform(k, 0, 0, k, 0, 0); g.translate(w / 2, h / 2); if (th) g.rotate(-th); g.translate(-cx, -cy);
    live = P.paint(g, x, y, ww, hh, k, mine);
    if (over) live = over(g, x, y, ww, hh, k, src) || live;
    const W = src.width, s = g.getImageData(0, 0, W, src.height).data;
    dst.set(s);
    for (let i = 0, n = to.length; i < n; i++) {                 // the bend: each rim pixel takes its colour from a little further in
      const p = to[i] * 4, q = x0[i] * 4, u = wx[i], v = wy[i], q2 = q + W * 4;
      const a = (256 - u) * (256 - v), c = u * (256 - v), d = (256 - u) * v, e = u * v;
      dst[p] = (s[q] * a + s[q + 4] * c + s[q2] * d + s[q2 + 4] * e) >> 16;
      dst[p + 1] = (s[q + 1] * a + s[q + 5] * c + s[q2 + 1] * d + s[q2 + 5] * e) >> 16;
      dst[p + 2] = (s[q + 2] * a + s[q + 6] * c + s[q2 + 2] * d + s[q2 + 6] * e) >> 16;
    }
    const S = o.sat || 1;
    if (S !== 1) for (let p = 0, n = dst.length; p < n; p += 4) {
      const A = dst[p], B = dst[p + 1], C = dst[p + 2]; if (A === B && B === C) continue;
      const l = (.213 * A + .715 * B + .072 * C) * (1 - S); dst[p] = l + A * S; dst[p + 1] = l + B * S; dst[p + 2] = l + C * S;
    }
    out.putImageData(img, 0, 0);
    return true;
  };
  size();
  new ResizeObserver(size).observe(node);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; last = ''; if (on) wake(); }, { rootMargin: '60px' }).observe(node);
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
