// Paints a piece of the live page on a canvas (for iPhone / Safari / Firefox, where the browser
// does not let a glass element bend what is behind it). The page is read once into a flat list of
// boxes, pictures and words with their positions; each frame only the few that sit under a glass
// are drawn, at the place they are at that moment.

const num = v => parseFloat(v) || 0;
const alpha0 = c => !c || c === 'transparent' || /,\s*0\)$/.test(c) || /\/\s*0\)$/.test(c);
const split = s => { const o = []; let d = 0, b = ''; for (const c of s) { if (c === '(') d++; if (c === ')') d--; if (c === ',' && !d) { o.push(b.trim()); b = ''; } else b += c; } o.push(b.trim()); return o; };
const rgba = c => { const m = (c.match(/[\d.]+/g) || []).map(Number); return m.length >= 3 ? [m[0], m[1], m[2], m[3] ?? 1] : [0, 0, 0, 0]; };
const len = (v, full) => (v == null ? 0 : v.endsWith('%') ? num(v) / 100 * full : num(v));

function rr(g, x, y, w, h, r) {
  r = Math.max(0, Math.min(r, w / 2, h / 2)); g.beginPath();
  if (!r) return g.rect(x, y, w, h);
  g.moveTo(x + r, y); g.arcTo(x + w, y, x + w, y + h, r); g.arcTo(x + w, y + h, x, y + h, r); g.arcTo(x, y + h, x, y, r); g.arcTo(x, y, x + w, y, r); g.closePath();
}

// ---- CSS gradients -> canvas gradients ----
const gradCache = new Map();
function parseGrad(str) {
  if (gradCache.has(str)) return gradCache.get(str);
  const m = str.match(/^(repeating-)?(linear|radial)-gradient\((.*)\)$/s); let out = null;
  if (m) {
    const a = split(m[3]); let head = ''; if (!/^(rgb|#|color|transparent|hsl)/.test(a[0])) head = a.shift();
    const st = a.map(s => { const k = s.match(/^((?:rgba?|color|hsla?)\([^)]*\)|#\w+|\w+)\s*(.*)$/); return { c: rgba(k[1]), p: k[2].split(/\s+/)[0] || null, p2: k[2].split(/\s+/)[1] || null }; });
    const stops = []; for (const s of st) { stops.push({ c: s.c, p: s.p }); if (s.p2) stops.push({ c: s.c, p: s.p2 }); }
    // see-through stops take their neighbour's colour (CSS fades that way, canvas does not)
    stops.forEach((s, i) => { if (!s.c[3]) { const n = [stops[i - 1], stops[i + 1]].find(q => q && q.c[3]); if (n) s.c = [n.c[0], n.c[1], n.c[2], 0]; } });
    out = { kind: m[2], head, stops };
  }
  gradCache.set(str, out); return out;
}
function fillGrad(g, str, x, y, w, h) {
  const G = parseGrad(str); if (!G) return;
  const put = (gr, L) => {
    const p = G.stops.map(s => (s.p == null ? null : len(s.p, L) / L)); if (p[0] == null) p[0] = 0; if (p[p.length - 1] == null) p[p.length - 1] = 1;
    for (let i = 1; i < p.length; i++) if (p[i] == null) { let j = i; while (p[j] == null) j++; for (let q = i; q < j; q++) p[q] = p[i - 1] + (p[j] - p[i - 1]) * (q - i + 1) / (j - i + 1); }
    let last = 0; p.forEach((v, i) => { last = Math.max(last, Math.min(1, Math.max(0, v))); gr.addColorStop(last, `rgba(${G.stops[i].c.join(',')})`); });
    return gr;
  };
  if (G.kind === 'linear') {
    let a = Math.PI; const t = G.head;
    if (/deg/.test(t)) a = num(t) * Math.PI / 180; else if (/to /.test(t)) a = { 'to top': 0, 'to right': .5, 'to bottom': 1, 'to left': 1.5 }[t] * Math.PI;
    const L = Math.abs(w * Math.sin(a)) + Math.abs(h * Math.cos(a)), cx = x + w / 2, cy = y + h / 2, dx = Math.sin(a) * L / 2, dy = -Math.cos(a) * L / 2;
    g.fillStyle = put(g.createLinearGradient(cx - dx, cy - dy, cx + dx, cy + dy), L); g.fillRect(x, y, w, h); return;
  }
  const [shape, at] = G.head.split(/\bat\b/), pos = (at || '50% 50%').trim().split(/\s+/), kw = { center: '50%', left: '0%', top: '0%', right: '100%', bottom: '100%' };
  const cx = len(kw[pos[0]] || pos[0], w), cy = len(kw[pos[1]] || pos[1] || '50%', h);
  const sz = (shape.match(/-?[\d.]+(px|%)/g) || []); let rx, ry;
  const fx = Math.max(cx, w - cx), fy = Math.max(cy, h - cy);
  if (sz.length) { rx = len(sz[0], w); ry = len(sz[1] || sz[0], h); }
  else if (/closest-side/.test(shape)) { rx = Math.min(cx, w - cx); ry = Math.min(cy, h - cy); if (/circle/.test(shape)) rx = ry = Math.min(rx, ry); }
  else if (/circle/.test(shape)) rx = ry = Math.hypot(fx, fy);
  else { rx = fx * Math.SQRT2; ry = fy * Math.SQRT2; }
  rx = Math.max(rx, .01); ry = Math.max(ry, .01);
  g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); g.translate(x + cx, y + cy); g.scale(1, ry / rx);
  g.fillStyle = put(g.createRadialGradient(0, 0, 0, 0, 0, rx), rx);
  g.fillRect(-cx, -cy * rx / ry, w, h * rx / ry); g.restore();
}

const pics = new Map();
const pic = src => { let i = pics.get(src); if (!i) { i = new Image(); i.src = src; pics.set(src, i); } return i; };
const ok = i => i && i.complete && i.naturalWidth > 0;
const tiles = new Map();
function tile(layer, tw, th, k) {
  const key = layer + tw + th + k; let t = tiles.get(key); if (t) return t;
  t = document.createElement('canvas'); t.width = Math.round(tw * k); t.height = Math.round(th * k);
  const g = t.getContext('2d'); g.scale(k, k);
  const u = layer.match(/^url\("?(.*?)"?\)$/s);
  if (u) { const i = pic(u[1]); if (!ok(i)) return null; g.drawImage(i, 0, 0, tw, th); } else fillGrad(g, layer, 0, 0, tw, th);
  tiles.set(key, t); return t;
}

// ---- reading the page ----
const SKIP = '.visually-hidden, script, style, noscript, template, :not(.lg-hollow) > .lg-skin, .cords, .shield, .hov, .float, .tapme, .lbx, [hidden]';
const RISE = '[data-reveal]';                                     // fades up once: read at its final place
const MOVES = '.status, .card[data-glass], .note';               // moved or turned by scripts: measured straight
const LIVE = '.flow .bg, .pill img, .track img';                // pictures that never stay still

function read(rootEl, origin, win, scaleOf) {
  const list = [], doc = rootEl.ownerDocument;
  const range = doc.createRange();
  const undo = []; rootEl.querySelectorAll(`${MOVES}, ${RISE}`).forEach(e => { undo.push([e, e.style.transform, e.style.transition]); e.style.transition = 'none'; e.style.transform = 'none'; });
  const at = r => ({ x: r.left - origin.left, y: r.top - origin.top, w: r.width, h: r.height });
  const bg = (cs, box, base) => {
    const layers = cs.backgroundImage !== 'none' ? split(cs.backgroundImage) : [], sizes = split(cs.backgroundSize), bw = num(cs.borderTopWidth), inset = [];
    for (const m of cs.boxShadow.matchAll(/(rgba?\([^)]*\)) 0px 0px 0px ([\d.]+)px inset/g)) if (!alpha0(m[1])) inset.push([m[1], +m[2]]);
    if (alpha0(cs.backgroundColor) && !layers.length && !(bw && !alpha0(cs.borderTopColor)) && !inset.length) return;
    list.push({ ...base, t: 'box', ...box, r: cs.borderTopLeftRadius, color: alpha0(cs.backgroundColor) ? null : cs.backgroundColor, layers, sizes, inset, bw, bc: cs.borderTopColor, sides: [cs.borderTopWidth, cs.borderRightWidth, cs.borderBottomWidth, cs.borderLeftWidth].map(num) });
  };
  const pseudo = (el, which, box, base, back) => {
    const cs = win.getComputedStyle(el, which); if ((num(cs.zIndex) < 0) !== back) return;   // behind or in front of the content
    if (!cs.content || cs.content === 'none' || cs.content === 'normal' || cs.position !== 'absolute' || cs.display === 'none') return;
    if (el.classList.contains('lg')) return;                     // the glass rim: not worth painting
    const w = num(cs.width), h = num(cs.height); if (!w || !h) return;
    const m = cs.transform !== 'none' ? new DOMMatrix(cs.transform) : null, pb = win.getComputedStyle(el);
    const b = { x: box.x + num(pb.borderLeftWidth) + num(cs.left) + (m ? m.e : 0), y: box.y + num(pb.borderTopWidth) + num(cs.top) + (m ? m.f : 0), w, h };
    bg(cs, b, { ...base, op: base.op * num(cs.opacity) });
  };
  const words = (n, cs, base) => {
    const s = n.data; if (!/\S/.test(s)) return;
    const font = `${cs.fontStyle === 'italic' ? 'italic ' : ''}${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`, ls = cs.letterSpacing === 'normal' ? 0 : num(cs.letterSpacing);
    const parts = ls && !/[\u0600-\u06ff]/.test(s) ? /\S/g : /\S+/g;   // spaced letters are placed one by one
    let m; while ((m = parts.exec(s))) {
      range.setStart(n, m.index); range.setEnd(n, m.index + m[0].length);
      const r = range.getClientRects()[0]; if (!r || !r.width) continue;
      const str = cs.textTransform === 'uppercase' ? m[0].toUpperCase() : m[0];
      list.push({ ...base, t: 'txt', s: str, ...at(r), font, color: cs.color, rtl: cs.direction === 'rtl', el: n.parentElement, node: m[0] === s.trim() && !ls ? n : null, up: cs.textTransform === 'uppercase' });
    }
  };
  const walk = (el, base) => {
    if (el.nodeType !== 1 || el.matches(SKIP) || el.matches('.scr[class*="leave-"]')) return;   // an app screen on its way out
    const cs = win.getComputedStyle(el); if (cs.display === 'none' || cs.visibility === 'hidden') return;
    const box = at(el.getBoundingClientRect());
    base = { ...base, el, op: base.op * (el.hasAttribute('data-reveal') || el.classList.contains('scr') ? 1 : num(cs.opacity)) };
    if (!base.op) return;
    if (el.matches(MOVES)) base.grp = { el, cx: box.x + box.w / 2, cy: box.y + box.h / 2 };
    const mask = cs.webkitMaskImage || cs.maskImage;
    if (mask && mask !== 'none' && /^(radial|linear)-/.test(mask) && !el.classList.contains('lg')) base.mask = { g: split(mask)[0], ...box };
    if (el.tagName === 'IMG') { list.push({ ...base, t: 'img', ...box, i: el, fit: cs.objectFit, r: cs.borderTopLeftRadius, live: el.matches(LIVE) }); return; }
    if (el.tagName === 'CANVAS') { list.push({ ...base, t: 'canvas', ...box, r: cs.borderTopLeftRadius }); return; }
    if (el.tagName === 'IFRAME') { list.push({ ...base, t: 'frame', ...box }); return; }
    if (el.tagName === 'svg') {
      if (!box.w || !box.h) return;
      const c = el.cloneNode(true); c.setAttribute('width', el.clientWidth || box.w); c.setAttribute('height', el.clientHeight || box.h); c.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c.setAttribute('style', `color:${cs.color}`);
      const m = cs.transform !== 'none' ? new DOMMatrix(cs.transform) : null;
      const up = win.getComputedStyle(el.parentElement).scale;
      list.push({ ...base, t: 'svg', ...box, i: pic('data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c))), flip: (m && m.a < 0) !== /^-1/.test(up || '') });
      return;
    }
    bg(cs, box, base);
    if (cs.overflowX !== 'visible') base.clip = { ...box, r: num(cs.borderTopLeftRadius), up: base.clip, grp: base.grp };
    for (const back of [true, false]) { pseudo(el, '::before', box, base, back); if (back) pseudo(el, '::after', box, base, back); }
    const kids = [...el.childNodes].map((n, i) => ({ n, i, z: n.nodeType === 1 ? num(win.getComputedStyle(n).zIndex) : 0 }));
    kids.sort((a, b) => a.z - b.z || a.i - b.i);
    for (const { n } of kids) n.nodeType === 3 ? words(n, cs, base) : walk(n, base);
    pseudo(el, '::after', box, base, false);
  };
  try { walk(rootEl, { op: 1 }); } finally { undo.forEach(([e, t, q]) => { e.style.transform = t; void e.offsetWidth; e.style.transition = q; }); }
  return list;
}

// ---- drawing ----
let frame = 0;
export const tick = () => { frame++; };
const metrics = new Map();
const mctx = document.createElement('canvas').getContext('2d');
function base(font) {
  let m = metrics.get(font); if (m) return m;
  mctx.font = font; const t = mctx.measureText('x'); m = { a: t.fontBoundingBoxAscent, d: t.fontBoundingBoxDescent }; metrics.set(font, m); return m;
}
const spare = document.createElement('canvas');
export const SOFT = .75;                                         // sharpness of frosted glass
const sheetOf = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; };
// the page is read again only while it stands still, never in the middle of a scroll
let lastScroll = -1e4;
addEventListener('scroll', () => { lastScroll = performance.now(); }, { passive: true });
export const scrolling = () => performance.now() - lastScroll < 200;

export class Page {
  shift = 0;                                                     // how far ahead the scroll is drawn (see glass-canvas.js)
  constructor(root, win = window) { this.root = root; this.win = win; this.list = []; this.v = 0; this.frames = new Map(); }
  origin() { return this.win === window ? this.root.getBoundingClientRect() : { left: 0, top: 0 }; }
  refresh() { this.list = read(this.root, this.origin(), this.win); this.v++; metrics.clear(); }

  /** g is already set to viewport coordinates; (x, y, w, h) is the piece wanted, k its pixel scale.
      Returns true when something in it is moving (so it must be drawn again next frame). */
  paint(g, x, y, w, h, k, items = this.list) {
    const O = this.origin(), X = x - O.left, Y = y - O.top - this.shift; let live = false;
    g.save(); g.translate(O.left, O.top + this.shift);
    const move = grp => {
      if (grp.f !== frame) {
        grp.f = frame; const r = grp.el.getBoundingClientRect(), t = this.win.getComputedStyle(grp.el).transform;
        const m = t !== 'none' ? new DOMMatrix(t) : null;
        grp.dx = r.left + r.width / 2 - O.left; grp.dy = r.top + r.height / 2 - O.top; grp.th = m ? Math.atan2(m.b, m.a) : 0;
      }
      g.translate(grp.dx, grp.dy); if (grp.th) g.rotate(grp.th); g.translate(-grp.cx, -grp.cy);
    };
    const near = (i, m) => i.x < X + w + m && i.x + i.w > X - m && i.y < Y + h + m && i.y + i.h > Y - m;
    for (let n = 0; n < items.length; n++) {
      const it = items[n];
      if (it.live) { const r = it.i.getBoundingClientRect(); it.x = r.left - O.left; it.y = r.top - O.top; it.w = r.width; it.h = r.height; }
      if (!near(it, it.grp ? 260 : 2)) continue;
      if (it.live || it.grp) live = true;
      let c = g;
      if (it.mask) {                                             // soft-edged parts: drawn aside, faded, then laid down
        c = spare.getContext('2d'); spare.width = g.canvas.width; spare.height = g.canvas.height; c.setTransform(g.getTransform());
      }
      c.save();
      if (it.grp && c === g) move(it.grp);
      for (let q = it.clip; q; q = q.up) if ((q.r || it.x < q.x || it.y < q.y || it.x + it.w > q.x + q.w + .5 || it.y + it.h > q.y + q.h + .5) && q.grp === it.grp) { rr(c, q.x, q.y, q.w, q.h, q.r); c.clip(); }
      c.globalAlpha = it.op;
      if (this.one(c, it, X, Y, w, h, k)) live = true;
      c.restore();
      if (it.mask) {
        c.globalCompositeOperation = 'destination-in'; fillGrad(c, it.mask.g, it.mask.x, it.mask.y, it.mask.w, it.mask.h); c.globalCompositeOperation = 'source-over';
        g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(spare, 0, 0); g.restore();
      }
    }
    g.restore(); return live;
  }

  // ---- ready-made strips, for the glass that stays put while the page scrolls under it ----
  // Everything that does not move is painted once in strips of 256px; scrolling then only slides them.
  strips(items, x, w, k) {
    const runs = [];
    for (const it of items) {
      const dyn = !!(it.live || it.grp || it.t === 'canvas' || it.t === 'frame' || (it.t === 'txt' && it.el.classList.contains('w')));
      if (!runs.length || runs[runs.length - 1].dyn !== dyn) runs.push({ dyn, items: [], strips: new Map() });
      runs[runs.length - 1].items.push(it);
    }
    return { runs, x, w, k };
  }
  strip(S, run, n) {
    let s = run.strips.get(n); if (s !== undefined && !(s && s.again)) return s;
    const y = n * 256, inside = run.items.filter(i => i.x < S.x + S.w + 2 && i.x + i.w > S.x - 2 && i.y < y + 258 && i.y + i.h > y - 2);
    s = null;
    if (inside.length) {
      s = sheetOf(Math.ceil(S.w * S.k), 256 * S.k); const g = s.getContext('2d', { willReadFrequently: true }), O = this.origin(), keep = this.shift;
      g.setTransform(S.k, 0, 0, S.k, -(S.x + O.left) * S.k, -(y + O.top) * S.k); this.shift = 0; this.miss = false;
      this.paint(g, S.x + O.left, y + O.top, S.w, 256, S.k, inside); this.shift = keep; s.again = this.miss;
    }
    run.strips.set(n, s); return s;
  }
  slide(g, S, x, y, w, h) {
    const O = this.origin(), top = y - O.top - this.shift, a = Math.floor(top / 256), b = Math.floor((top + h) / 256); let live = false;
    for (const run of S.runs) {
      if (run.dyn) { if (this.paint(g, x, y, w, h, S.k, run.items)) live = true; continue; }
      for (let n = a; n <= b; n++) { const s = this.strip(S, run, n); if (s) { g.drawImage(s, S.x + O.left, n * 256 + O.top + this.shift, s.width / S.k, 256); if (s.again) live = true; } }
    }
    return live;
  }
  /** paints one strip that will soon be needed; false when all are ready */
  ahead(S, y) {
    // the app's screen and the big photo are the heaviest: ready them first (both sharpnesses in use)
    S.warm ||= S.runs.flatMap(r => r.items).filter(i => i.t === 'frame' || (i.live && i.w > 300)).flatMap(i => [[i, S.k], ...(i.live ? [[i, SOFT]] : [])]);
    if (S.warm.length) { const [i, k] = S.warm.shift(), g = sheetOf(1, 1).getContext('2d'); if (i.t === 'frame' || ok(i.i)) this.one(g, i, i.x, i.y, 1, 1, k); return true; }
    const c = Math.floor((y - this.origin().top) / 256), last = Math.floor(this.root.offsetHeight / 256);
    for (const run of S.runs) if (!run.dyn) for (const n of run.strips.keys()) if (Math.abs(n - c) > 18) run.strips.delete(n);
    for (let d = 0; d <= 14; d++) for (const n of [c + d, c - d]) if (n >= 0 && n <= last)
      for (const run of S.runs) if (!run.dyn && !run.strips.has(n)) { this.strip(S, run, n); return true; }
    return false;
  }

  one(g, it, X, Y, w, h, k) {
    if (it.t === 'txt') {
      const m = base(it.font); g.font = it.font; g.textBaseline = 'alphabetic'; g.textAlign = 'left'; g.direction = it.rtl ? 'rtl' : 'ltr';
      const lit = it.el.classList.contains('w') || it.el.closest('.tabs');   // words whose colour changes
      g.fillStyle = lit ? getComputedStyle(it.el).color : it.color;
      const s = it.node ? (it.up ? it.node.data.trim().toUpperCase() : it.node.data.trim()) : it.s;
      g.fillText(s, it.x, it.y + (it.h - m.a - m.d) / 2 + m.a); return false;
    }
    const r = it.r ? (String(it.r).endsWith('%') ? num(it.r) / 100 * Math.min(it.w, it.h) : num(it.r)) : 0;
    if (it.t === 'box') {
      if (r || it.layers.length) { rr(g, it.x, it.y, it.w, it.h, r); }
      if (it.color) { g.fillStyle = it.color; r ? g.fill() : g.fillRect(it.x, it.y, it.w, it.h); }
      if (it.layers.length) {
        g.save(); if (r) g.clip();
        for (let i = it.layers.length - 1; i >= 0; i--) {
          const L = it.layers[i], sz = (it.sizes[i % it.sizes.length] || 'auto').split(' ');
          const u = L.match(/^url\("?(.*?)"?\)$/s);
          let tw = it.w, th = it.h, rep = false;
          if (/px/.test(sz[0])) { tw = num(sz[0]); th = num(sz[1] || sz[0]); rep = true; }
          else if (u) { const im = pic(u[1]); if (!ok(im)) { this.miss = true; continue; } if (sz[0] === 'cover' || sz[0] === 'contain') { const s = Math[sz[0] === 'cover' ? 'max' : 'min'](it.w / im.naturalWidth, it.h / im.naturalHeight); const dw = im.naturalWidth * s, dh = im.naturalHeight * s; g.save(); g.beginPath(); g.rect(it.x, it.y, it.w, it.h); g.clip(); g.drawImage(im, it.x + (it.w - dw) / 2, it.y + (it.h - dh) / 2, dw, dh); g.restore(); continue; } tw = im.naturalWidth; th = im.naturalHeight; rep = true; }
          if (!rep) { fillGrad(g, L, it.x, it.y, it.w, it.h); continue; }
          const t = tile(L, tw, th, k); if (!t) { this.miss = true; continue; }
          const x0 = Math.max(it.x, X), x1 = Math.min(it.x + it.w, X + w), y0 = Math.max(it.y, Y), y1 = Math.min(it.y + it.h, Y + h);
          g.save(); g.beginPath(); g.rect(x0, y0, x1 - x0, y1 - y0); g.clip();
          for (let a = it.x + Math.floor((x0 - it.x) / tw) * tw; a < x1; a += tw) for (let b = it.y + Math.floor((y0 - it.y) / th) * th; b < y1; b += th) g.drawImage(t, a, b, tw, th);
          g.restore();
        }
        g.restore();
      }
      for (const [c, q] of it.inset) { g.strokeStyle = c; g.lineWidth = q; rr(g, it.x + q / 2, it.y + q / 2, it.w - q, it.h - q, r - q / 2); g.stroke(); }
      if (it.sides.some(Boolean) && !alpha0(it.bc)) {
        if (it.sides.every(s => s === it.bw)) { g.strokeStyle = it.bc; g.lineWidth = it.bw; rr(g, it.x + it.bw / 2, it.y + it.bw / 2, it.w - it.bw, it.h - it.bw, r - it.bw / 2); g.stroke(); }
        else { g.fillStyle = it.bc; const [t, R, b, l] = it.sides; if (t) g.fillRect(it.x, it.y, it.w, t); if (b) g.fillRect(it.x, it.y + it.h - b, it.w, b); if (l) g.fillRect(it.x, it.y, l, it.h); if (R) g.fillRect(it.x + it.w - R, it.y, R, it.h); }
      }
      return false;
    }
    if (r) { rr(g, it.x, it.y, it.w, it.h, r); g.clip(); }
    if (it.t === 'img') {
      if (!ok(it.i)) { this.miss = true; return true; }
      const iw = it.i.naturalWidth, ih = it.i.naturalHeight; let dw = it.w, dh = it.h;
      if (it.fit === 'cover' || it.fit === 'contain') { const s = Math[it.fit === 'cover' ? 'max' : 'min'](it.w / iw, it.h / ih); dw = iw * s; dh = ih * s; if (!r) { g.beginPath(); g.rect(it.x, it.y, it.w, it.h); g.clip(); } }
      if (it.live && dw > 300) {                                 // the big drifting photo: resized once, then only slid
        const all = it.i.__fit ||= new Map(); let c = all.get(k);  // one copy for each sharpness in use
        if (!c || Math.abs(c.width / (dw * k) - 1) > .15) { c = sheetOf(Math.round(dw * k), Math.round(dh * k)); c.getContext('2d', { willReadFrequently: true }).drawImage(it.i, 0, 0, c.width, c.height); all.set(k, c); }
        // only the part under the glass, moved by whole dots: a plain copy, no resizing
        const ox = it.x + (it.w - dw) / 2, oy = it.y + (it.h - dh) / 2, fx = c.width / dw, fy = c.height / dh;
        const x0 = Math.max(ox, X - 2), y0 = Math.max(oy, Y - 2), x1 = Math.min(ox + dw, X + w + 2), y1 = Math.min(oy + dh, Y + h + 2);
        if (x1 > x0 && y1 > y0) { g.imageSmoothingQuality = 'low'; g.drawImage(c, (x0 - ox) * fx, (y0 - oy) * fy, (x1 - x0) * fx, (y1 - y0) * fy, x0, y0, x1 - x0, y1 - y0); }
        return false;
      }
      g.drawImage(it.i, it.x + (it.w - dw) / 2, it.y + (it.h - dh) / 2, dw, dh); return false;
    }
    if (it.t === 'svg') { if (!ok(it.i)) { this.miss = true; return true; } if (it.flip) { g.translate(it.x * 2 + it.w, 0); g.scale(-1, 1); } g.drawImage(it.i, it.x, it.y, it.w, it.h); return false; }
    if (it.t === 'canvas') {
      const c = it.el; if (!c.width) return false; let from = c;
      if (c.__v != null) {                                       // the projects carousel: copied only when it has moved
        if (!c.__copy) { c.__copy = document.createElement('canvas'); c.__ctx = c.__copy.getContext('2d', { willReadFrequently: true }); }
        if (c.__cv !== c.__v) { c.__cv = c.__v; const q = Math.min(1, 1.5 * it.w / c.width); c.__copy.width = c.width * q; c.__copy.height = c.height * q; c.__ctx.drawImage(c, 0, 0, c.__copy.width, c.__copy.height); }
        from = c.__copy;
      }
      g.drawImage(from, it.x, it.y, it.w, it.h); return c.__v == null;
    }
    if (it.t === 'frame') {                                      // the app inside the phone: the same reading, scaled
      let d; try { d = it.el.contentDocument; } catch { return false; } if (!d || !d.body) return false;
      let p = this.frames.get(it.el);
      if (!p || p.doc !== d) {
        p = new Page(d.body, it.el.contentWindow); p.doc = d; p.refresh(); this.frames.set(it.el, p);
        let to = 0, since = 0;
        const again = () => {                                    // the app changed: take its picture again, soon even if it keeps changing
          const now = performance.now(); since ||= now; clearTimeout(to);
          to = setTimeout(() => {
            const r = it.el.getBoundingClientRect(); if (r.bottom < -400 || r.top > innerHeight + 400) { since = 0; to = setTimeout(again, 700); return; }   // far away: later
            since = 0; p.refresh(); this.fv = (this.fv || 0) + 1;
          }, now - since > 300 ? 0 : 60);
        };
        for (const e of ['animationend', 'transitionend']) d.addEventListener(e, again, true);
        new MutationObserver(again).observe(d.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class', 'hidden'] });
        d.addEventListener('scroll', again, { passive: true, capture: true }); d.fonts?.ready.then(again); setTimeout(again, 1500);
      }
      // the whole phone screen is painted once and kept until something in the app changes
      const s = it.w / it.el.offsetWidth, key = `${p.v},${s},${k}`;
      if (p.key !== key || p.miss) {
        p.key = key; p.miss = false; p.shot ||= sheetOf(1, 1);
        const c = p.shot; c.width = Math.round(it.w * k); c.height = Math.round(it.h * k);
        const q = c.getContext('2d', { willReadFrequently: true }); q.scale(s * k, s * k); p.paint(q, 0, 0, it.w / s, it.h / s, k);
      }
      g.drawImage(p.shot, it.x, it.y, it.w, it.h); return !!p.miss;
    }
    return false;
  }
}

let shared = null;
/** the page of this window, kept up to date by itself */
export function page() {
  if (shared) return shared;
  const main = document.querySelector('main') || document.body, p = shared = new Page(main);
  let to = 0; const again = (ms = 120) => { clearTimeout(to); to = setTimeout(() => (scrolling() ? again() : p.refresh()), ms); };
  p.refresh();
  document.fonts?.ready.then(() => again(0)); addEventListener('load', () => again(60)); let W = innerWidth; addEventListener('resize', () => { if (innerWidth !== W) { W = innerWidth; again(); } });
  let H = 0; new ResizeObserver(() => { const h = main.offsetHeight; if (h !== H) { H = h; again(); } }).observe(main);
  new MutationObserver(m => { // the counting numbers change many times a second, and their final value is already known: no new reading for them
    if (m.some(x => x.type !== 'childList' || !x.target.closest?.('[data-count]') && [...x.addedNodes, ...x.removedNodes].some(n => !n.classList?.contains('lg-canvas') && !n.classList?.contains('lg-skin')))) again(); })
    .observe(main, { childList: true, subtree: true, attributes: true, attributeFilter: ['hidden', 'aria-selected'] });
  return p;
}
