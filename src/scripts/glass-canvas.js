// True bending glass for iPhone / Safari / Firefox.
// Those browsers cannot bend the live page behind an element, so where we know exactly what
// is behind the glass (the contact photo, the clients' logos) we paint that piece ourselves on a
// small canvas inside the glass and bend it with the same lens maths as the Chrome version.

/** node: the glass element. o: {bezel, depth}. paint(ctx, x, y, w, h): draws the page behind the
    glass in screen coordinates (the context is already moved to the glass).
    Plain 2D canvas: for every pixel of the glass a table says which pixel to show instead
    (worked out once per size), so each frame is only a quick copy. */
export function bend(node, o, paint) {
  const cv = document.createElement('canvas'), out = cv.getContext('2d');
  const src = document.createElement('canvas'), g = src.getContext('2d', { willReadFrequently: true });
  if (!out || !g) return false;
  cv.className = 'lg-canvas'; cv.setAttribute('aria-hidden', 'true');
  node.prepend(cv);
  let w = 0, h = 0, k = 1, on = false, raf = 0, from = null, to = null, img = null, dst = null;

  const size = () => {
    const nw = node.offsetWidth, nh = node.offsetHeight;
    if (!nw || !nh || (nw === w && nh === h)) return;
    w = nw; h = nh;
    k = Math.min(devicePixelRatio || 1, w * h > 90000 ? 1.5 : 2);       // big glass: a little less detail
    const W = Math.round(w * k), H = Math.round(h * k);
    cv.width = src.width = W; cv.height = src.height = H;
    const px = v => (v < 2 ? v * Math.min(w, h) : v);
    const r = Math.min(parseFloat(getComputedStyle(node).borderTopLeftRadius) || 0, w / 2, h / 2);
    const bez = Math.min(px(o.bezel), r, h / 2), dep = px(o.depth);
    const hx = w / 2 - r, hy = h / 2 - r, a = [], b = [];
    for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) {
      const x = (i + .5) / k - w / 2, y = (j + .5) / k - h / 2;
      const qx = Math.abs(x) - hx, qy = Math.abs(y) - hy;
      let nx = 0, ny = 0, d;
      if (qx > 0 && qy > 0) { const L = Math.hypot(qx, qy) || 1; d = r - L; nx = qx / L * Math.sign(x); ny = qy / L * Math.sign(y); }
      else if (qx > qy) { d = r - qx; nx = Math.sign(x); }
      else { d = r - qy; ny = Math.sign(y); }
      if (d >= bez) continue;                                            // the flat middle stays as it is
      const t = 1 - Math.max(0, d) / bez, m = 1 - Math.sqrt(Math.max(0, 1 - t * t));
      const I = Math.min(W - 1, Math.max(0, Math.round(i - nx * m * dep * .5 * k)));
      const J = Math.min(H - 1, Math.max(0, Math.round(j - ny * m * dep * .5 * k)));
      const p = j * W + i, q = J * W + I;
      if (p !== q) { a.push(p); b.push(q); }
    }
    to = Uint32Array.from(a); from = Uint32Array.from(b);
    img = out.createImageData(W, H); dst = new Uint32Array(img.data.buffer);
  };
  const draw = () => {
    raf = on ? requestAnimationFrame(draw) : 0;
    if (!w) return;
    const b = node.getBoundingClientRect();
    const x = b.left + b.width / 2 - w / 2, y = b.top + b.height / 2 - h / 2;
    if (y > innerHeight || y + h < 0) return;
    g.setTransform(k, 0, 0, k, -x * k, -y * k);
    paint(g, x, y, w, h);
    const s = new Uint32Array(g.getImageData(0, 0, src.width, src.height).data.buffer);
    dst.set(s);
    for (let i = 0; i < to.length; i++) dst[to[i]] = s[from[i]];
    out.putImageData(img, 0, 0);
  };
  size();
  new ResizeObserver(size).observe(node);
  new IntersectionObserver(([e]) => { on = e.isIntersecting; if (on && !raf) raf = requestAnimationFrame(draw); }, { rootMargin: '80px' }).observe(node);
  return true;
}

// ---- what is behind each glass ----
const ready = i => i && i.complete && i.naturalWidth;

/** contact card: the silver photo (cropped like object-fit: cover) and the title above the card */
export function contactScene(card) {
  const sec = card.closest('.contact'), img = sec?.querySelector('.flow .bg'), title = sec?.querySelector('.title');
  if (!img) return null;
  return (g, x, y, w, h) => {
    g.fillStyle = '#060607'; g.fillRect(x, y, w, h);
    if (ready(img)) {
      const r = img.getBoundingClientRect(), iw = img.naturalWidth, ih = img.naturalHeight;
      const k = Math.max(r.width / iw, r.height / ih), dw = iw * k, dh = ih * k;
      g.drawImage(img, r.left + (r.width - dw) / 2, r.top + (r.height - dh) / 2, dw, dh);
    }
    if (title) {
      const r = title.getBoundingClientRect();
      if (r.bottom > y && r.top < y + h) {
        const c = getComputedStyle(title), lines = title.innerText.split('\n'), lh = r.height / lines.length;
        g.font = `${c.fontWeight} ${c.fontSize} ${c.fontFamily}`; g.direction = c.direction; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillStyle = '#fff';
        if ('letterSpacing' in g) g.letterSpacing = c.letterSpacing === 'normal' ? '0px' : c.letterSpacing;
        lines.forEach((t, i) => g.fillText(t, r.left + r.width / 2, r.top + lh * (i + .5)));
      }
    }
    g.fillStyle = 'rgba(10,10,14,.22)'; g.fillRect(x, y, w, h);
  };
}

/** clients' capsule: the fine grid and the logos sliding past */
export function logosScene(cap) {
  const belt = cap.closest('.belt'), imgs = [...(belt?.querySelectorAll('.track img') || [])];
  if (!imgs.length) return null;
  return (g, x, y, w, h) => {
    g.fillStyle = '#0b0b0d'; g.fillRect(x, y, w, h);
    const b = belt.getBoundingClientRect(), G = 44;
    g.fillStyle = 'rgba(255,255,255,.06)';
    for (let i = Math.floor((x - b.left) / G); b.left + i * G < x + w; i++) g.fillRect(b.left + i * G, y, 1, h);
    for (let i = Math.floor((y - b.top) / G); b.top + i * G < y + h; i++) g.fillRect(x, b.top + i * G, w, 1);
    g.globalAlpha = .92;
    for (const i of imgs) {
      if (!ready(i)) continue;
      const r = i.getBoundingClientRect();
      if (r.right > x && r.left < x + w) g.drawImage(i, r.left, r.top, r.width, r.height);
    }
    g.globalAlpha = 1;
  };
}
