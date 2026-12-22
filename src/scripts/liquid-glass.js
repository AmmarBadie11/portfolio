// Liquid Glass for the web.
// Any element with [data-glass] gets a glass surface that refracts what is
// behind it: the edges bend the background like a thick lens (with a little
// rainbow split), the middle stays clear and lightly frosted.
// Real refraction needs SVG filters inside backdrop-filter, which Chrome/Edge
// support. iPhone / Safari / Firefox: the contact card and the clients' capsule bend a painted copy
// of what is behind them (glass-canvas.js); everything else gets a clear, bright-rimmed glass.
//
// Options per element (data attributes):
//   data-glass="nav" | "button" | "lens" | "pill"   preset
//   data-glass-bezel   width of the bending rim in px
//   data-glass-depth   how strongly the rim bends the background (px)
//   data-glass-blur    frost amount

import { bend, contactScene, logosScene } from './glass-canvas.js';

const NS = 'http://www.w3.org/2000/svg';
// bezel / depth are shares of the element's height (like the iPhone: the
// rim bends about a third of the height and pulls the background a long way)
const PRESETS = {
  nav:    { bezel: 0.42, depth: 0.8, blur: 0.4, sat: 1.25, chroma: 0.06 },
  button: { bezel: 0.4, depth: 0.75, blur: 0.3, sat: 1.25, chroma: 0.06 },
  pill:   { bezel: 0.4, depth: 0.7, blur: 0.3, sat: 1.25, chroma: 0.05 },
  lens:   { bezel: 0.36, depth: 0.6, blur: 0, sat: 1.2, chroma: 0.05, zoom: 0.5 },
  panel:  { bezel: 0.12, depth: 0.22, blur: 1.5, sat: 1.25, chroma: 0.05 },
  ring:   { bezel: 0.34, depth: 0.42, blur: 0, sat: 1.25, chroma: 0.05, zoom: 0.06 },
  capsule:{ bezel: 0.35, depth: 0.58, blur: 0, sat: 1.2, chroma: 0.05 },
  test:   { bezel: 0.35, depth: 0.58, blur: 0, sat: 1.25, chroma: 0.05 },
};

const ua = typeof navigator !== 'undefined' ? navigator.userAgent : '';
export const canRefract = /(Chrome|Chromium)\/\d+/.test(ua) && !/Firefox|FxiOS|CriOS/.test(ua);

let defs = null;
let count = 0;

function ensureDefs() {
  if (defs) return defs;
  const svg = document.createElementNS(NS, 'svg');
  svg.setAttribute('width', '0');
  svg.setAttribute('height', '0');
  svg.setAttribute('aria-hidden', 'true');
  svg.style.cssText = 'position:absolute;width:0;height:0;overflow:hidden;pointer-events:none';
  defs = document.createElementNS(NS, 'defs');
  svg.appendChild(defs);
  document.body.prepend(svg);
  return defs;
}

// Displacement map for a rounded rectangle: red/green say how far to look
// sideways for the background. Near the rim it looks inward (the background
// seems stretched over a curved edge); the centre does not move.
function makeMap(w, h, r, bezel, zoom, dir = -1) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  const d = img.data;
  const cx = w / 2, cy = h / 2;
  const hx = w / 2 - r, hy = h / 2 - r;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const px = x + 0.5 - cx, py = y + 0.5 - cy;
      const qx = Math.abs(px) - hx, qy = Math.abs(py) - hy;
      let nx, ny, dist;
      if (qx > 0 && qy > 0) {
        const L = Math.hypot(qx, qy) || 1;
        dist = r - L;
        nx = (qx / L) * Math.sign(px); ny = (qy / L) * Math.sign(py);
      } else if (qx > qy) {
        dist = r - qx; nx = Math.sign(px); ny = 0;
      } else {
        dist = r - qy; nx = 0; ny = Math.sign(py);
      }
      let m = 0;
      if (dist < bezel) {
        const t = Math.max(0, dist) / bezel;           // 0 at the rim, 1 where the flat part starts
        m = 1 - Math.sqrt(1 - (1 - t) * (1 - t));      // circular bevel: steep at the rim
      }
      let dx = dir * nx * m, dy = dir * ny * m;        // -1 look inward, +1 look outward
      if (zoom) {                                      // lens: also magnify toward the centre
        dx -= (px / cx) * 0.25 * zoom;
        dy -= (py / cy) * 0.25 * zoom;
      }
      const i = (y * w + x) * 4;
      d[i] = 128 + Math.max(-1, Math.min(1, dx)) * 127;
      d[i + 1] = 128 + Math.max(-1, Math.min(1, dy)) * 127;
      d[i + 2] = 128;
      d[i + 3] = 255;
    }
  }
  g.putImageData(img, 0, 0);
  return c.toDataURL('image/png');
}

function el(name, attrs, parent) {
  const n = document.createElementNS(NS, name);
  for (const k in attrs) n.setAttribute(k, attrs[k]);
  if (parent) parent.appendChild(n);
  return n;
}

function buildFilter(id, w, h, o, href) {
  const f = el('filter', {
    id, x: 0, y: 0, width: w, height: h,
    filterUnits: 'userSpaceOnUse', 'color-interpolation-filters': 'sRGB',
  });
  el('feImage', { href, x: 0, y: 0, width: w, height: h, preserveAspectRatio: 'none', result: 'map' }, f);
  // phones: the faint pre-blur is skipped (one step less for every frame)
  const src = o.single && o.blur <= 0.5 ? 'SourceGraphic' : 'soft';
  if (src === 'soft') el('feGaussianBlur', { in: 'SourceGraphic', stdDeviation: o.blur, result: 'soft' }, f);
  // three slightly different bends, one per colour = the rainbow fringe at the rim
  const ch = o.chroma * 0.3;          // only a faint hint of rainbow at the edges
  if (o.single) {
    // phones: one bend instead of three (no rainbow fringe) = a third of the work each frame
    el('feDisplacementMap', { in: src, in2: 'map', scale: o.depth, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' }, f);
    el('feColorMatrix', { in: 'd', type: 'saturate', values: o.sat }, f);
    return f;
  }
  const parts = [[1, '1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0', 'r'],
                 [1 + ch, '0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0', 'g'],
                 [1 + 2 * ch, '0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0', 'b']];
  for (const [k, m, name] of parts) {
    el('feDisplacementMap', { in: 'soft', in2: 'map', scale: o.depth * k, xChannelSelector: 'R', yChannelSelector: 'G', result: 'd' + name }, f);
    el('feColorMatrix', { in: 'd' + name, type: 'matrix', values: m, result: name }, f);
  }
  el('feBlend', { in: 'r', in2: 'g', mode: 'screen', result: 'rg' }, f);
  el('feBlend', { in: 'rg', in2: 'b', mode: 'screen', result: 'rgb' }, f);
  el('feColorMatrix', { in: 'rgb', type: 'saturate', values: o.sat }, f);
  return f;
}

function radiusOf(node, w, h) {
  const r = parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0;
  return Math.min(r, w / 2, h / 2);
}

const coarse = typeof matchMedia !== 'undefined' && matchMedia('(pointer: coarse)').matches;

export function glassify(node) {
  if (node.__glass) return;
  // phones: light glass (no live filter) for everything below the fold, to keep scrolling smooth
  // (in the hero only the moving glass keeps the live effect: the ring; the
  // buttons and the status pill sit on the plain dark middle, where it adds nothing;
  // the clients' glass keeps it too, so the logos bend as they pass)
  // solid white buttons: the white covers the glass completely, so no bending is computed
  // (it was invisible work, redone on every scroll frame)
  if (node.classList.contains('lg-light')) { node.classList.add('lg'); node.__glass = { solid: true }; return; }
  // the hero's buttons sit on the plain dark middle, where bending shows nothing: light glass everywhere
  if (node.matches('.hero [data-glass="button"], .hero [data-glass="pill"]') ||
      (coarse && !node.closest('.gnav-wrap, .hero, .wa, .logos, .contact, .hov, .tabs'))) {
    node.classList.add('lg', 'lg-lite');
    node.__glass = { lite: true };
    return;
  }
  const preset = PRESETS[node.dataset.glass] || PRESETS.button;
  const o = {
    ...preset,
    bezel: +node.dataset.glassBezel || preset.bezel,
    depth: +node.dataset.glassDepth || preset.depth,
    blur: node.dataset.glassBlur != null ? +node.dataset.glassBlur : preset.blur,
    chroma: node.dataset.glassChroma != null ? +node.dataset.glassChroma : preset.chroma,
    dir: node.dataset.glassDir != null ? +node.dataset.glassDir : (preset.dir ?? -1),
    single: true,   // one bend per glass (no rainbow split): a third of the work on every frame
  };
  const refract = canRefract;
  node.classList.add('lg', refract ? 'lg-refract' : 'lg-frost');
  const state = { filter: null, w: 0, h: 0 };
  node.__glass = state;

  if (!refract) {
    const scene = node.matches('.contact .card') ? contactScene(node) : node.matches('.logos .capsule') ? logosScene(node) : null;
    const layer = c => { const i = document.createElement('span'); i.className = c; i.setAttribute('aria-hidden', 'true'); return i; };
    // the light goes on top; under it either the bent picture, or two see-through layers:
    // a clear middle, and a rim that blurs and brightens what passes under it
    const shine = layer('lg-shine');
    node.prepend(shine);
    if (scene && bend(node, o, scene)) node.classList.add('lg-bent');
    else if (!node.matches('.sheet')) { node.prepend(layer('lg-mid'), layer('lg-rim')); node.classList.add('lg-layers'); }
  }

  if (refract) {
    const id = 'lg-' + (++count);
    const update = () => {
      const w = Math.round(node.offsetWidth), h = Math.round(node.offsetHeight);
      if (!w || !h || (w === state.w && h === state.h)) return;
      state.w = w; state.h = h;
      const r = radiusOf(node, w, h);
      const base = Math.min(w, h);
      // values under 2 are shares of the height, bigger values are pixels
      const bezel = o.bezel < 2 ? o.bezel * base : o.bezel;
      const depth = o.depth < 2 ? o.depth * base : o.depth;
      const href = makeMap(w, h, r, Math.min(bezel, r || bezel, h / 2), o.zoom, o.dir);
      const f = buildFilter(id, w, h, { ...o, depth }, href);
      if (state.filter) state.filter.replaceWith(f); else ensureDefs().appendChild(f);
      state.filter = f;
      node.style.backdropFilter = `url(#${id})`;
    };
    new ResizeObserver(update).observe(node);
    update();
  }

  // light that follows the pointer across the glass
  node.addEventListener('pointermove', e => {
    const b = node.getBoundingClientRect();
    node.style.setProperty('--mx', ((e.clientX - b.left) / b.width) * 100 + '%');
    node.style.setProperty('--my', ((e.clientY - b.top) / b.height) * 100 + '%');
  });
}

export function initLiquidGlass(root = document) {
  root.querySelectorAll('[data-glass]').forEach(glassify);
  document.documentElement.classList.add(canRefract ? 'lg-can-refract' : 'lg-no-refract');
}
