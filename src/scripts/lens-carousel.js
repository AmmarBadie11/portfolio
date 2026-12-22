// Lens carousel (white) — the whole strip of project cards slides left every
// couple of seconds. Cards in the middle are seen flat; both sides are seen
// through a concave glass lens: the closer to the screen edge, the bigger and
// taller the picture, so the strip flares out at the edges, and the edge of
// the lens is gently curved.
// Cards are drawn on a 2D canvas, then bent by a small WebGL shader.

export function createLensCarousel(opts) {
  const { root, canvas, items, interval = 3200, move = 850, onChange, rtl = false } = opts;
  const FONT = rtl ? "Alyamama, 'Segoe UI', system-ui, sans-serif" : 'Outfit, ui-sans-serif, system-ui, sans-serif';
  let flatWide = opts.flat || 2;      // how many flat cards in the middle on wide screens
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  const src = document.createElement('canvas');
  const g = src.getContext('2d');
  const gl = canvas.getContext('webgl', { antialias: false, premultipliedAlpha: false, preserveDrawingBuffer: !/(Chrome|Chromium)\/\d+/.test(navigator.userAgent) });
  if (!gl) return null;

  const vs = `attribute vec2 p; varying vec2 vUv;
    void main(){ vUv = p * 0.5 + 0.5; vUv.y = 1.0 - vUv.y; gl_Position = vec4(p, 0.0, 1.0); }`;
  const fs = `
    #ifdef GL_FRAGMENT_PRECISION_HIGH
    precision highp float;
    #else
    precision mediump float;
    #endif
    uniform sampler2D uTex;
    uniform float uWc;     // canvas width (css px)
    uniform float uSW;     // strip width (css px) = cards x step
    uniform float uStep;   // card + gap (css px)
    uniform float uPx;     // how far the strip has scrolled (css px)
    uniform float uNear;   // distance over which titles fade
    uniform vec2 uTitle;   // title row, top/bottom (0..1)
    uniform float uW0;   // half-width of the flat middle (0..0.5 of the screen)
    uniform float uB;    // how much the lens edge bulges toward the middle
    uniform float uK;    // how much taller the picture gets at the screen edge
    uniform float uM;    // share of source shown across a side (smaller = more zoom)
    uniform float uA;    // mix between even and edge-heavy magnification
    uniform float uCh;   // colour fringe
    uniform vec3 uBg;
    varying vec2 vUv;
    vec2 warp(vec2 uv){
      float yy = (uv.y - 0.5) * 2.0;
      float seam = uW0 - uB * (1.0 - yy * yy);           // curved lens edge
      float d = uv.x - 0.5; float ad = abs(d);
      if (ad <= seam) return uv;
      float t = (ad - seam) / (0.5 - seam);              // 0 at the lens edge, 1 at the screen edge
      float gx = uA * t + (1.0 - uA) * (1.0 - (1.0 - t) * (1.0 - t));
      float x = 0.5 + sign(d) * (seam + (0.5 - seam) * uM * gx);
      float s = 1.0 + uK * (1.0 - sqrt(max(0.0, 1.0 - t * t)));   // concave round flare: flat near the middle, curls up/down at the screen edge
      float y = 0.5 + (uv.y - 0.5) / s;
      return vec2(x, y);
    }
    // screen point -> the same point on the strip (wraps round endlessly)
    vec3 pick(vec2 w){
      float S = w.x * uWc - uWc * 0.5 + uPx + uStep * 0.5;
      S -= uSW * floor(S / uSW);
      vec3 c = texture2D(uTex, vec2(S / uSW, w.y)).rgb;
      if (w.y > uTitle.x && w.y < uTitle.y) {           // the title under a card fades away from the middle
        float cx = w.x * uWc - (mod(S, uStep) - uStep * 0.5);
        float near = max(0.0, 1.0 - abs(cx - uWc * 0.5) / uNear);
        c = mix(uBg, c, 0.2 + 0.8 * near);
      }
      return c;
    }
    void main(){
      vec2 w = warp(vUv);
      float yy = (vUv.y - 0.5) * 2.0;
      float seam = uW0 - uB * (1.0 - yy * yy);
      float ad = abs(vUv.x - 0.5);
      float t = clamp((ad - seam) / (0.5 - seam), 0.0, 1.0);
      float on = step(seam, ad);
      vec2 off = vec2(uCh * on * t * sign(vUv.x - 0.5), 0.0);
      vec3 c = vec3(pick(warp(vUv + off)).r, pick(w).g, pick(warp(vUv - off)).b);
      gl_FragColor = vec4(c, 1.0);
    }`;
  const sh = (type, code) => { const s = gl.createShader(type); gl.shaderSource(s, code); gl.compileShader(s); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(prog);
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, 'p');
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const U = n => gl.getUniformLocation(prog, n);
  const u = { W0: U('uW0'), B: U('uB'), K: U('uK'), M: U('uM'), A: U('uA'), Ch: U('uCh'),
    Wc: U('uWc'), SW: U('uSW'), Step: U('uStep'), Px: U('uPx'), Near: U('uNear'), Title: U('uTitle'), Bg: U('uBg') };
  const maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE) || 4096;

  // ---- layout -------------------------------------------------------------
  const BG = '#efeff1', INK = '17,17,20';
  let W = 1, H = 1, dpr = 1, cardW = 1, cardH = 1, gap = 1, cy = 0, w0 = 0.25, flat = 1, lensM = 0.55;
  function resize() {
    dpr = Math.min(devicePixelRatio || 1, matchMedia('(pointer: coarse)').matches ? 1.25 : 1.75);
    W = root.clientWidth; H = root.clientHeight;
    canvas.width = Math.round(W * dpr);
    canvas.height = Math.round(H * dpr);
    gl.viewport(0, 0, canvas.width, canvas.height);
    cardH = H * 0.66;   // leaves room for the side cards, which the lens makes bigger
    cardW = cardH * 0.58;                         // tall cards, like the video
    // phones: the middle card takes most of the width, the sides stay slim
    if (cardW > W * 0.58) { cardW = W * 0.58; cardH = cardW / 0.58; }
    gap = Math.max(12, cardW * (W < 700 ? 0.12 : 0.1));
    flat = W >= 700 ? flatWide : 1;   // laptops and tablets like computers; phones: one card
    lensM = 0.55;
    // computers (2 flat cards): size everything from the width so every screen
    // looks the same — 2 big cards in the middle, and only ~40% of the next
    // card shows through the lens on each side (the rest is off screen).
    if (flat === 2) {
      cardW = Math.min(cardH * 0.58, W * 0.235);
      cardH = cardW / 0.58;
      gap = cardW * 0.16;
      const SHOW = 0.4, MINM = 0.42;
      const solveM = () => (0.45 * gap + SHOW * cardW) / (W / 2 - cardW - 1.05 * gap);
      lensM = solveM();
      // very wide screens (cards capped by height): widen the gaps a little
      // instead of zooming the sides too much
      if (lensM < MINM) { gap = (MINM * (W / 2 - cardW) - SHOW * cardW) / (0.45 + MINM * 1.05); lensM = MINM; }
      lensM = Math.min(0.6, lensM);
    }
    const step = cardW + gap;
    w0 = Math.min(0.42, (step * (flat - 1) / 2 + cardW / 2 + gap * 0.55) / W);
    cy = H * 0.5;    // room above for the project number, below for the title
  }

  function rr(x, y, w, h, r) { g.beginPath(); if (g.roundRect) g.roundRect(x, y, w, h, r); else g.rect(x, y, w, h); }
  function drawCover(img, x, y, w, h) {
    const iw = img.width, ih = img.height, want = w / h;
    let sw = iw, sh = ih, sx = 0, sy = 0;
    if (iw / ih > want) { sw = ih * want; sx = (iw - sw) / 2; } else { sh = iw / want; sy = (ih - sh) / 2; }
    g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
  }

  // ---- state -------------------------------------------------------------
  const n = items.length;
  let pos = 0, target = 0, from = 0, t0 = -1e9, dur = move;
  let drag = null, hover = false, visible = true, timer = 0;
  const ease = t => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const mod = i => ((i % n) + n) % n;
  const easeOut = t => 1 - Math.pow(1 - t, 3);
  let curve = ease;
  function goTo(i, ms = move, fn = ease) {
    from = pos; target = i; t0 = performance.now(); dur = ms; curve = fn;
    if (onChange) onChange(mod(Math.round(i)));
  }
  // jump to card k by the shortest way round
  function show(k) {
    const cur = Math.round(target), d = mod(k - cur + Math.floor(n / 2)) - Math.floor(n / 2);
    if (d) goTo(cur + d, move + Math.abs(d - Math.sign(d)) * 120);
  }
  const fwd = rtl ? -1 : 1;   // Arabic: the strip moves the other way
  const next = () => goTo(Math.round(target) + fwd);
  const prev = () => goTo(Math.round(target) - fwd);

  // All cards are drawn ONCE, side by side, into one long strip; moving the
  // carousel only changes a number the GPU uses to slide it. (Redrawing and
  // re-uploading every frame used to steal frames from the hero above.)
  let fsLabel = 10;
  // the "Featured" label in the card's top corner, on the side opposite the type of work above it: violet, so it stands out over any picture
  function badge(text, x, top) {
    const fs = Math.max(11.5, Math.min(16, cardW * 0.05)), h = fs * 2.3, star = fs * 0.68, m = Math.max(12, cardW * 0.055);
    g.save();
    g.font = `${rtl ? 700 : 600} ${fs * (rtl ? 1.06 : 1)}px ${FONT}`; g.textAlign = 'left'; g.textBaseline = 'middle';
    const tw = g.measureText(text).width, w = tw + star * 2 + fs * 2.05, bx = rtl ? x + m : x + cardW - m - w, by = top + m;
    const v = g.createLinearGradient(bx, by, bx + w, by + h); v.addColorStop(0, '#8f7dff'); v.addColorStop(1, '#5f3df5');
    g.shadowColor = 'rgba(30, 10, 90, .4)'; g.shadowBlur = fs * 1.3; g.shadowOffsetY = fs * 0.35;
    rr(bx, by, w, h, h / 2); g.fillStyle = v; g.fill();
    g.shadowColor = 'transparent'; g.lineWidth = 1; g.strokeStyle = 'rgba(255,255,255,.4)'; rr(bx + .5, by + .5, w - 1, h - 1, h / 2); g.stroke();
    // star, then the word (star on the reading side)
    const sx = rtl ? bx + w - fs * 0.8 - star : bx + fs * 0.8 + star, sy = by + h / 2;
    g.beginPath();
    // four-pointed sparkle: sharp tips, sides curving in
    const c = star * 0.2; g.moveTo(sx, sy - star);
    g.quadraticCurveTo(sx + c, sy - c, sx + star, sy); g.quadraticCurveTo(sx + c, sy + c, sx, sy + star);
    g.quadraticCurveTo(sx - c, sy + c, sx - star, sy); g.quadraticCurveTo(sx - c, sy - c, sx, sy - star);
    g.closePath(); g.fillStyle = '#fff'; g.fill();
    g.direction = rtl ? 'rtl' : 'ltr';
    g.fillText(text, rtl ? bx + fs * 0.8 : sx + star + fs * 0.42, sy + fs * (rtl ? 0.02 : 0.06));
    g.restore();
  }
  function buildStrip() {
    const step = cardW + gap, top = cy - cardH / 2;
    fsLabel = Math.max(W >= 700 ? 10.5 : 9, cardW * 0.036);
    const sd = Math.min(dpr, (maxTex - 2) / (n * step), (maxTex - 2) / H);   // keep inside the GPU's limit
    src.width = Math.round(n * step * sd); src.height = Math.round(H * sd);
    g.setTransform(sd, 0, 0, sd, 0, 0);
    g.fillStyle = BG; g.fillRect(0, 0, n * step, H);
    for (let k = 0; k < n; k++) {
      const it = items[k];
      const x = k * step + gap / 2;
      // thin divider line between cards, a little taller than the cards
      g.fillStyle = 'rgba(0,0,0,0.09)';
      g.fillRect(k * step + 1, top + cardH * 0.12, 1, cardH * 0.76);
      g.save(); rr(x, top, cardW, cardH, Math.max(12, cardW * 0.085)); g.clip();
      if (it.image && (it.image.complete !== false)) drawCover(it.image, x, top, cardW, cardH);
      g.restore();
      if (it.badge) badge(it.badge, x, top);
      // small number above (like "DAY 1"), name below
      // the type of work above each card (e.g. "UI UX Design"), clear and readable
      g.direction = rtl ? 'rtl' : 'ltr';
      g.font = `${rtl ? 600 : 500} ${fsLabel * (rtl ? 1.25 : 1.15)}px ${FONT}`;
      g.fillStyle = `rgba(${INK},0.62)`;
      g.textAlign = rtl ? 'right' : 'left';
      const inset = cardW * 0.075;   // lines up with the card's straight edge, past the round corner
      g.fillText(it.tag || ('Project ' + String(k + 1).padStart(2, '0')), rtl ? x + cardW - inset : x + inset, top - fsLabel * 0.9);
      g.textAlign = 'center';
      g.font = `${rtl ? 700 : 600} ${fsLabel * (rtl ? 1.45 : 1.3)}px ${FONT}`;   // project name, a bit bigger to read easily
      g.fillStyle = `rgb(${INK})`;
      g.fillText(it.title.toUpperCase(), x + cardW / 2, top + cardH + fsLabel * 2.7);
    }
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, src);
    drawn = NaN;
  }

  let drawn = NaN;
  function render(now, force) {
    if (!drag) pos = from + (target - from) * curve(Math.min(1, (now - t0) / dur));
    if (!force && pos === drawn) return;        // nothing moved: skip the heavy work
    drawn = pos;
    const phone = W < 700, step = cardW + gap, top = cy - cardH / 2;
    gl.uniform1f(u.Wc, W);
    gl.uniform1f(u.SW, n * step);
    gl.uniform1f(u.Step, step);
    gl.uniform1f(u.Px, (pos + (flat % 2 ? 0 : 0.5)) * step);
    gl.uniform1f(u.Near, step * Math.max(1, (flat + 1) / 2));
    gl.uniform2f(u.Title, (top + cardH + fsLabel * 1.2) / H, (top + cardH + fsLabel * 3.6) / H);
    gl.uniform3f(u.Bg, 0xef / 255, 0xef / 255, 0xf1 / 255);
    gl.uniform1f(u.W0, w0);
    gl.uniform1f(u.B, phone ? 0.022 : 0.016);
    gl.uniform1f(u.K, phone ? 0.42 : 0.36);
    gl.uniform1f(u.M, lensM);
    gl.uniform1f(u.A, 0.45);
    gl.uniform1f(u.Ch, 0.0);   // no rainbow split on the project cards
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    canvas.__v = (canvas.__v || 0) + 1;   // tells the painted glass (iPhone) that the picture changed
    notify();
  }
  // tells the page where the cards are now (for the button shown over a card)
  function notify() {
    if (!opts.onFrame) return;
    const step = cardW + gap;
    opts.onFrame({ pos, step, gap, cardW, cardH, top: cy - cardH / 2, W, H, n, flat, w0,
      radius: Math.max(12, cardW * 0.085), dragging: !!(drag && drag.axis === 'x'),
      settled: !drag && Math.abs(pos - target) < 0.002 });
  }

  let raf = 0;
  function loop(now) { render(now); raf = visible ? requestAnimationFrame(loop) : 0; }
  function schedule() {
    clearInterval(timer);
    if (reduce || !interval) return;                 // interval 0: the cards move only when the visitor moves them
    timer = setInterval(() => { if (!hover && !drag && visible && !document.hidden) next(); }, interval);
  }

  // ---- input: drag / swipe, arrow keys ------------------------------------
  root.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') hover = true; });
  root.addEventListener('pointerleave', () => { hover = false; });
  root.addEventListener('pointerdown', e => {
    drag = { x: e.clientX, y: e.clientY, pos, moved: 0, base: Math.round(pos), lastX: e.clientX, lastT: performance.now(), v: 0, axis: '' };
    if (e.pointerType === 'mouse') root.setPointerCapture(e.pointerId);
  });
  root.addEventListener('pointermove', e => {
    if (!drag) return;
    const dx = e.clientX - drag.x, dy = e.clientY - drag.y;
    // decide once: sideways = move the cards, up/down = let the page scroll
    if (!drag.axis && (Math.abs(dx) > 6 || Math.abs(dy) > 6)) {
      drag.axis = Math.abs(dx) > Math.abs(dy) ? 'x' : 'y';
      if (drag.axis === 'x' && e.pointerType !== 'mouse') root.setPointerCapture(e.pointerId);
    }
    if (drag.axis === 'y') { pos = drag.pos; drag = null; goTo(Math.round(pos), 300); schedule(); return; }
    if (drag.axis !== 'x') return;
    drag.moved = Math.max(drag.moved, Math.abs(dx));
    pos = drag.pos - dx / (cardW + gap);
    const now = performance.now();
    const v = (e.clientX - drag.lastX) / Math.max(1, now - drag.lastT);   // px per ms
    drag.v = drag.v * 0.4 + v * 0.6;                                       // smoothed
    drag.lastX = e.clientX; drag.lastT = now;
  });
  const end = e => {
    if (!drag) return;
    const d = drag; drag = null;
    notify();
    // the browser took the touch over (page scroll): just settle, never open a card
    if (e.type === 'pointercancel' || d.axis === 'y') { goTo(Math.round(pos), 300); schedule(); return; }
    if (d.moved >= 6) {
      // a light swipe is enough: a short drag or a quick flick changes the card
      const shift = pos - d.base;
      let to = d.base;
      if (shift > 0.08 || d.v < -0.35) to = d.base + 1;
      else if (shift < -0.08 || d.v > 0.35) to = d.base - 1;
      // carry on from the finger's own speed and glide to a stop (no pause on release)
      const v = performance.now() - d.lastT > 90 ? 0 : -d.v / (cardW + gap);   // cards per ms
      const dist = to - pos;
      let ms = 520;
      if (v && Math.sign(v) === Math.sign(dist)) ms = Math.min(700, Math.max(260, (3 * Math.abs(dist)) / Math.abs(v)));
      goTo(to, ms, easeOut);
    } else { const k = opts.cardAt ? opts.cardAt(e) : -1; const it = items[k >= 0 ? k : mod(Math.round(pos))]; if (it.href && it.href !== '#') location.href = it.href; }
    schedule();
  };
  root.addEventListener('pointerup', end);
  root.addEventListener('pointercancel', end);
  root.addEventListener('keydown', e => {
    if (e.key === (rtl ? 'ArrowLeft' : 'ArrowRight')) { next(); schedule(); }
    if (e.key === (rtl ? 'ArrowRight' : 'ArrowLeft')) { prev(); schedule(); }
  });

  new ResizeObserver(() => { resize(); buildStrip(); render(performance.now(), true); }).observe(root);
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible && !raf) raf = requestAnimationFrame(loop); }).observe(root);
  resize();
  if (rtl && flat === 2) pos = target = from = -1;   // two cards in the middle: the first project on the right
  buildStrip();
  document.fonts?.ready.then(() => { buildStrip(); render(performance.now(), true); });   // redraw labels once Outfit is in
  // real photos load later: redraw the strip when each one arrives
  items.forEach(it => { if (it.image && it.image.complete === false) it.image.addEventListener('load', () => { buildStrip(); render(performance.now(), true); }, { once: true }); });
  raf = requestAnimationFrame(loop);
  schedule();

  return { next: () => { next(); schedule(); }, prev: () => { prev(); schedule(); }, show: k => { show(k); schedule(); }, setFlat(k) { flatWide = k; resize(); buildStrip(); }, renderAt(p) { visible = false; pos = target = from = p; t0 = -1e9; render(performance.now(), true); } };
}
