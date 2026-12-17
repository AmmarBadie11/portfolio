// Rolling hero — on each side, 3 columns that face the viewer, each one a
// continuous band of images turning upward over a gentle drum.
// Every column has its own size and depth: outer = nearest and biggest,
// middle = smaller, inner (next to the text) = farthest and thinnest.
// The mouse moves every column separately: outer the most, inner the least.
// Columns sit at different depths and run a little under the column in
// front of them, so they never flicker or open gaps when they slide.
// Works with any three.js version (pass THREE in).

export function createRollingHero(THREE, opts) {
  const { canvas, root, items } = opts;
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // phones: an opaque canvas with no multisampling is far cheaper for the GPU to
  // draw and to blend into the page every frame (this is what keeps scrolling smooth)
  const phone = matchMedia('(pointer: coarse)').matches;
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: !phone, alpha: !phone, powerPreference: 'high-performance' });
  if (phone) renderer.setClearColor(0x0b0b0d, 1);
  renderer.setPixelRatio(Math.min(devicePixelRatio || 1, phone ? 1.25 : 2));
  if ('outputColorSpace' in renderer) renderer.outputColorSpace = THREE.SRGBColorSpace;
  else renderer.outputEncoding = THREE.sRGBEncoding;
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(50, 1, 0.05, 100);

  function draw() { renderer.render(scene, camera); }


  // c = 0 outer, 1 middle, 2 inner
  const DEPTH = [1.5, 2.2, 3.0];         // distance from the camera
  const SHIFT = [0.18, 0.105, 0.02];     // how far each column follows the mouse (share of half the screen)
  // where each column sits across the screen (0 = centre, 1 = screen edge)
  const SPAN = {
    wide:     [[0.86, 1.14], [0.70, 0.86], [0.635, 0.70]],   // outer column ends near the screen edge, so its works show whole
    portrait: [[0.93, 1.25], [0.71, 0.93], [0.66, 0.71]],
  };
  const UNDER = [0, 0.12, 0.12];         // extra width hidden under the column in front
  const CURVE = [1.4, 1.2, 1.0];     // drum radius per column, as a multiple of depth (bigger = flatter)

  // ---- one tall texture per column: images stacked with no gaps ---------
  let seed = 7;
  const rand = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  // The works are shuffled once and split into two groups. Columns that sit
  // side by side always take different groups (outer A, middle B, inner A on
  // the left; the mirror on the right), so the same work can never appear next
  // to itself, whatever the columns' speeds. Inside a column each work comes
  // once before the group repeats.
  const order = items.map((_, i) => i);
  for (let i = order.length - 1; i > 0; i--) { const j = Math.floor(rand() * (i + 1)); [order[i], order[j]] = [order[j], order[i]]; }
  const half = Math.ceil(order.length / 2);
  const groups = order.length > 3 ? [order.slice(0, half), order.slice(half)] : [order, order];
  // A column's strip must stay under 4096 px tall: many phone GPUs cannot hold a
  // taller texture, and three.js would then shrink it on the CPU (slow, blurry).
  // So: work out how many rounds of the group are needed to fill the column,
  // then pick the strip width that keeps the whole strip within the limit.
  const NEED = 3400 / 384;                    // strip height ÷ width needed to fill a column
  const MAX_H = 4096, MAX_W = phone ? 320 : 384;
  function bandTexture(group) {
    const list = groups[group];
    const ratios = list.map(k => { const im = items[k].canvas; return (im.naturalHeight || im.height) / (im.naturalWidth || im.width); });
    const round = ratios.reduce((a, r) => a + r, 0);          // one round, in widths
    const rounds = Math.max(1, Math.ceil(NEED / round));
    const W = Math.min(MAX_W, Math.floor(MAX_H / (round * rounds)));
    const tiles = [];
    let total = 0;
    for (let n = 0; n < rounds; n++) for (let i = 0; i < list.length; i++) {
      const h = Math.round(W * ratios[i]);
      tiles.push({ img: items[list[i]].canvas, h });
      total += h;
    }
    const c = document.createElement('canvas');
    c.width = W; c.height = total;
    const g = c.getContext('2d');
    let y = 0;
    for (const t of tiles) {
      g.drawImage(t.img, 0, y, W, t.h);   // the whole image, scaled to the column width
      y += t.h;
    }
    const tex = new THREE.CanvasTexture(c);
    // every column draws its pixels as they are (the shader handles colour)
    tex.wrapT = THREE.RepeatWrapping;
    tex.wrapS = THREE.RepeatWrapping;
    tex.anisotropy = phone ? Math.min(4, maxAniso) : maxAniso;   // phones: lighter filtering
    return { tex, aspect: total / W };
  }

  // The inner column melts away toward the text: it gets softer (blurred)
  // and more see-through the closer it is to the text.
  function blurMaterial(tex, aspect) {
    return new THREE.ShaderMaterial({
      transparent: true,
      depthWrite: false,
      uniforms: {
        map: { value: tex },
        uOffset: { value: 0 },
        uOpacity: { value: 1 },
        uAspect: { value: aspect },
        uAA: { value: 1 },
      },
      vertexShader: `
        attribute float fade;
        attribute vec2 rect;
        varying vec2 vUv;
        varying vec2 vRect;
        varying float vFade;
        void main() {
          vUv = uv;
          vRect = rect;
          vFade = fade;
          gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
        }`,
      fragmentShader: `
        uniform sampler2D map;
        uniform float uOffset;
        uniform float uOpacity;
        uniform float uAspect;
        uniform float uAA;
        varying vec2 vRect;
        // soft 1–2 pixel edge all round the band: smooth outlines without
        // the cost of multisampling (phones draw the canvas without it)
        float edgeAA() {
          vec2 w = fwidth(vRect) * 1.25;
          vec2 a = smoothstep(vec2(0.0), w, vRect) * smoothstep(vec2(0.0), w, 1.0 - vRect);
          return a.x * a.y;
        }
        varying vec2 vUv;
        varying float vFade;
        void main() {
          vec2 uv = vec2(vUv.x, vUv.y + uOffset);
          float soft = 1.0 - vFade;                 // 1 next to the text, 0 on the clear side
          float e = uAA > 0.5 ? edgeAA() : 1.0;
          if (soft < 0.01) { gl_FragColor = vec4(texture2D(map, uv).rgb, uOpacity * e); return; }   // clear part: one sample
          vec2 r = vec2(0.07, 0.07 / uAspect) * soft * soft;
          vec4 c = texture2D(map, uv) * 0.2;
          c += texture2D(map, uv + vec2( r.x, 0.0)) * 0.1;
          c += texture2D(map, uv + vec2(-r.x, 0.0)) * 0.1;
          c += texture2D(map, uv + vec2(0.0,  r.y)) * 0.1;
          c += texture2D(map, uv + vec2(0.0, -r.y)) * 0.1;
          c += texture2D(map, uv + r * 0.7) * 0.1;
          c += texture2D(map, uv - r * 0.7) * 0.1;
          c += texture2D(map, uv + vec2(r.x, -r.y) * 0.7) * 0.1;
          c += texture2D(map, uv + vec2(-r.x, r.y) * 0.7) * 0.1;
          float a = smoothstep(0.0, 1.0, vFade);
          gl_FragColor = vec4(c.rgb, a * uOpacity * e);
        }`,
    });
  }

  const cols = [];
  for (const side of [-1, 1]) {
    for (let c = 0; c < 3; c++) {
      const { tex, aspect } = bandTexture((c + (side > 0 ? 1 : 0)) % 2);
      const mat = blurMaterial(tex, aspect);
      const mesh = new THREE.Mesh(new THREE.BufferGeometry(), mat);
      mesh.renderOrder = 3 - c;            // far columns first, near ones on top
      scene.add(mesh);
      cols.push({ side, c, tex, aspect, mat, mesh, texH: 1, offset: rand(), Z: DEPTH[c], R: 1 });
    }
  }

  // ---- geometry: a band facing the viewer, curling back at top/bottom ---
  const SEG_U = 10, SEG_V = 96, PHI = 1.2;
  let T = 1, VT = 1;
  // which column carries the soft fade next to the text, and over how much of it
  let fadeCol = 2, fadeLen = 0.9;
  // phones: the columns lean in a little toward the text at the top and bottom
  // (the middle stays put), so the empty space reads as a soft lens
  let LEAN = 0, LEAN_B = 0;

  function bandGeometry(col, x0, x1) {
    const { Z, R } = col;
    const pos = [], uv = [], idx = [], rgb = [], rect = [];
    for (let j = 0; j <= SEG_V; j++) {
      const phi = -PHI + (2 * PHI * j) / SEG_V;
      const y = R * Math.sin(phi);
      const z = -(Z + R * (1 - Math.cos(phi)));
      const v = (R * phi) / col.texH;
      const yy = y / (VT * -z);                  // -1 bottom … 1 top of the screen
      const lean = -col.side * (yy > 0 ? LEAN : LEAN_B) * T * -z * yy * yy;   // softer at the bottom
      for (let i = 0; i <= SEG_U; i++) {
        const f = i / SEG_U;
        pos.push(x0 + (x1 - x0) * f + lean, y, z);
        uv.push(f * col.uMax, v);
        rect.push(f, j / SEG_V);
        // inner column: 0 at the edge next to the text, 1 toward the middle column
        let k = 1;
        if (col.c === fadeCol) {
          const fromText = col.side < 0 ? (1 - f) * col.uMax : f * col.uMax;
          k = Math.min(1, fromText / fadeLen);
        }
        rgb.push(k);
      }
    }
    for (let j = 0; j < SEG_V; j++) {
      for (let i = 0; i < SEG_U; i++) {
        const a = j * (SEG_U + 1) + i, b = a + SEG_U + 1;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
    geo.setAttribute('uv', new THREE.Float32BufferAttribute(uv, 2));
    geo.setAttribute('fade', new THREE.Float32BufferAttribute(rgb, 1));
    geo.setAttribute('rect', new THREE.Float32BufferAttribute(rect, 2));
    geo.setIndex(idx);
    return geo;
  }

  function resize() {
    const w = root.clientWidth, h = root.clientHeight;
    renderer.setSize(w, h, false);
    const portrait = w / h < 0.9;
    camera.fov = portrait ? 70 : 50;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    VT = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2));
    T = VT * camera.aspect;
    const span = portrait ? SPAN.portrait : SPAN.wide;
    // phones: the thin inner column is hidden and the middle one fades instead
    fadeCol = portrait ? 1 : 2;
    fadeLen = portrait ? 0.55 : 0.9;
    LEAN = portrait ? 0.11 : 0;
    LEAN_B = portrait ? 0.03 : 0;
    for (const col of cols) {
      col.R = col.Z * CURVE[col.c] * (portrait ? 1.8 : 1);
      const [a, b0] = span[col.c];
      const b = b0 + UNDER[col.c];
      const xa = a * T * col.Z, xb = b * T * col.Z;
      // one image across the visible width; the hidden extra repeats
      col.tileW = (b0 - a) * T * col.Z;
      col.uMax = (b - a) / (b0 - a);
      col.texH = col.tileW * col.aspect;
      const [x0, x1] = col.side < 0 ? [-xb, -xa] : [xa, xb];
      col.mesh.geometry.dispose();
      col.mesh.geometry = bandGeometry(col, x0, x1);
      col.mesh.visible = !(portrait && col.c === 2);
    }
    root.dataset.layout = portrait ? 'portrait' : 'wide';
  }

  // ---- motion -----------------------------------------------------------
  const ease = t => 1 - Math.pow(1 - Math.min(Math.max(t, 0), 1), 3);
  const mouse = { x: 0, tx: 0, y: 0, ty: 0 };
  const start = performance.now();
  let running = true, last = start, travel = 0;
  const SPEED = 0.05;

  function place(now) {
    const t = (now - start) / 1000;
    for (const col of cols) {
      const e = reduce ? 1 : ease((t - 0.15 - col.c * 0.07) / 1.1);
      col.mesh.position.y = -(1 - e) * col.Z * VT * 2.4;
      const op = Math.min(1, e * 1.4);
      // roll upward, same speed on screen for every column
      const off = col.offset - (travel * col.Z) / col.texH;
      if (col.mat.uniforms) { col.mat.uniforms.uOpacity.value = op; col.mat.uniforms.uOffset.value = off; }
      else { col.mat.opacity = op; col.tex.offset.y = off; }
      // each column follows the mouse by its own amount
      col.mesh.position.x = mouse.x * SHIFT[col.c] * col.Z * T;
    }
  }

  // ---- phones: a glass ring sliding on a table of thick oil -------------
  // Tilt = the table leans and the ring slides the other way; it can be
  // grabbed and thrown, bounces softly off the edges, and the walls of
  // images move with it exactly like they follow the mouse on a computer.
  // No motion sensor (blocked, or no permission yet)? it drifts on its own.
  const R = matchMedia('(pointer: coarse)').matches ? 38 : 52;   // glass radius in px
  const rb = { x: 0, y: 0, vx: 0, vy: 0, ax: 0, ay: 0, drag: null, sensor: false, calmUntil: 0, placed: false };
  const OIL = 2.4;                                    // how thick the oil is (higher = stops sooner)
  const TILT_G = 1600;                                // px/s² at a full tilt
  function bounds() {
    const w = root.clientWidth, h = root.clientHeight;
    return { mx: w / 2 - R - 6, top: -h / 2 + R + 86, bottom: h / 2 - R - 10 };
  }
  let ringOff = false, frozen = false;
  function stepRing(dt, now) {
    if (!ring || ringOff) return;
    const B = bounds();
    if (!rb.placed) { rb.y = Math.min(B.bottom, root.clientHeight * 0.27); rb.placed = true; }
    if (!rb.drag) {
      let fx = rb.ax * TILT_G, fy = rb.ay * TILT_G;
      // no sensor: wander slowly after a figure-of-eight, unless just thrown
      if (!rb.sensor && now > rb.calmUntil) {
        const t = now / 1000;
        const tx = Math.sin(t * 0.33) * B.mx * 0.8;
        const ty = root.clientHeight * 0.2 + Math.sin(t * 0.21 + 1) * root.clientHeight * 0.16;
        fx += (tx - rb.x) * 2.2; fy += (ty - rb.y) * 2.2;
      }
      rb.vx += fx * dt; rb.vy += fy * dt;
      const k = Math.exp(-OIL * dt);                  // the oil slows it down
      rb.vx *= k; rb.vy *= k;
      rb.x += rb.vx * dt; rb.y += rb.vy * dt;
      // soft bounces off the edges
      if (rb.x > B.mx) { rb.x = B.mx; rb.vx = -Math.abs(rb.vx) * 0.5; }
      if (rb.x < -B.mx) { rb.x = -B.mx; rb.vx = Math.abs(rb.vx) * 0.5; }
      if (rb.y > B.bottom) { rb.y = B.bottom; rb.vy = -Math.abs(rb.vy) * 0.5; }
      if (rb.y < B.top) { rb.y = B.top; rb.vy = Math.abs(rb.vy) * 0.5; }
    }
    // phones: the walls follow the ring (on a computer they follow the mouse)
    if (touch) mouse.tx = Math.max(-1, Math.min(1, rb.x / B.mx));
    placeRing();
  }
  // ---- phones, second style: "sparks" -----------------------------------
  // Instead of the rolling walls, the works pop out of the ring as it moves:
  // each one appears as a tiny dot, grows a little, and is gone a moment later.
  let sparkMode = false, sparkLayer = null, sparkPool = [], sparkIdx = 0, sparkImg = 0;
  let lastSpark = 0, sparkDist = 0, prevX = 0, prevY = 0;
  const sparkSrcs = items.map(it => it.canvas.currentSrc || it.canvas.src).filter(Boolean);
  function makeSparkLayer() {
    sparkLayer = document.createElement('div');
    sparkLayer.className = 'sparks';
    sparkLayer.setAttribute('aria-hidden', 'true');
    sparkLayer.style.cssText = 'position:absolute;left:50%;top:50%;width:0;height:0;z-index:-1;pointer-events:none';
    const fade = root.querySelector('.hero-fade');
    if (fade) fade.after(sparkLayer); else root.prepend(sparkLayer);
    for (let i = 0; i < 14; i++) {
      const im = document.createElement('img');
      im.alt = ''; im.decoding = 'async';
      im.style.cssText = 'position:absolute;left:0;top:0;width:110px;height:auto;border-radius:12px;opacity:0;will-change:transform,opacity;box-shadow:0 10px 30px -8px rgba(0,0,0,.6)';
      sparkLayer.append(im); sparkPool.push(im);
    }
  }
  function spark(x, y, vx, vy) {
    if (!sparkSrcs.length) return;
    const im = sparkPool[sparkIdx++ % sparkPool.length];
    im.getAnimations().forEach(a => a.cancel());
    im.src = sparkSrcs[sparkImg++ % sparkSrcs.length];
    const w = 84 + Math.random() * 44, rot = (Math.random() - 0.5) * 18;
    im.style.width = w + 'px';
    // pop out a little to the side of the ring, then drift away from it
    const ang = Math.random() * Math.PI * 2, out = R * (0.4 + Math.random() * 0.5);
    const x0 = x + Math.cos(ang) * out - w / 2, y0 = y + Math.sin(ang) * out - w * 0.4;
    const dx = Math.cos(ang) * 26 - vx * 0.08, dy = Math.sin(ang) * 26 - vy * 0.08;
    const T = (a, sc, r) => `translate3d(${(x0 + dx * a).toFixed(1)}px, ${(y0 + dy * a).toFixed(1)}px, 0) rotate(${r}deg) scale(${sc})`;
    im.animate([
      { transform: T(0, 0.08, rot * 0.3), opacity: 0 },
      { transform: T(0.35, 1, rot), opacity: 1, offset: 0.28 },
      { transform: T(0.7, 1.06, rot), opacity: 1, offset: 0.6 },
      { transform: T(1, 1.14, rot * 1.2), opacity: 0 },
    ], { duration: 640, easing: 'cubic-bezier(.2,.8,.3,1)', fill: 'forwards' });
  }
  function stepSparks(now) {
    const mx = rb.x - prevX, my = rb.y - prevY;
    prevX = rb.x; prevY = rb.y;
    sparkDist += Math.hypot(mx, my);
    // fast moves = more sparks; a resting ring still lets one out now and then
    if ((sparkDist > 34 && now - lastSpark > 70) || now - lastSpark > 520) {
      spark(rb.x, rb.y, rb.vx, rb.vy);
      lastSpark = now; sparkDist = 0;
    }
  }
  function setMode(mode) {
    sparkMode = mode === 'spark';
    if (sparkMode && !sparkLayer) makeSparkLayer();
    if (sparkLayer) sparkLayer.style.display = sparkMode ? '' : 'none';
    canvas.style.visibility = sparkMode ? 'hidden' : '';
    root.dataset.heroMode = sparkMode ? 'spark' : 'roll';
    if (!sparkMode) { place(performance.now()); draw(); }
  }

  function placeRing() {
    if (ring) ring.style.transform = `translate3d(${rb.x.toFixed(1)}px, ${rb.y.toFixed(1)}px, 0)`;
  }
  function frame(now) {
    if (!running) return;
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (frozen) { requestAnimationFrame(frame); return; }   // debug: hero drawing switched off
    stepRing(dt, now);
    if (sparkMode) { stepSparks(now); frame.prev = now; requestAnimationFrame(frame); return; }
    mouse.x += (mouse.tx - mouse.x) * Math.min(1, dt * 2.2);
    // the roll follows the real clock, so a dropped frame (e.g. when a scroll
    // starts) never shows as a stop-then-go
    if (!reduce) travel += SPEED * Math.min((now - (frame.prev || now)) / 1000, 0.5);
    frame.prev = now;
    place(now);
    draw();
    requestAnimationFrame(frame);
  }

  // computer: the mouse moves the columns
  root.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse') return;
    const r = root.getBoundingClientRect();
    mouse.tx = Math.max(-1, Math.min(1, ((e.clientX - r.left) / r.width) * 2 - 1));
  });
  root.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') mouse.tx = 0; });

  // phone: tilting the phone left/right moves the columns the same way
  const touch = matchMedia('(pointer: coarse)').matches;
  const ring = root.querySelector('.ring-hit');
  if (touch && 'DeviceOrientationEvent' in window) {
    let base = null, baseB = null;
    const clamp = v => Math.max(-1, Math.min(1, v));
    const onTilt = e => {
      if (e.gamma == null) return;
      if (base == null) { base = e.gamma; baseB = e.beta || 0; }   // the way the phone is held at first = centre
      base += (e.gamma - base) * 0.002;            // slowly follow a new resting angle
      baseB += ((e.beta || 0) - baseB) * 0.002;
      // the ring slides the opposite way to the tilt (left/right and up/down)
      rb.sensor = true;
      rb.ax = clamp(-(e.gamma - base) / 18);
      rb.ay = clamp(-((e.beta || 0) - baseB) / 18);
    };
    const start = () => window.addEventListener('deviceorientation', onTilt);
    const DOE = window.DeviceOrientationEvent;
    if (typeof DOE.requestPermission === 'function') {
      // iPhone asks once; the first tap on the page shows the request
      const ask = () => {
        DOE.requestPermission().then(r => { if (r === 'granted') start(); }).catch(() => {});
      };
      window.addEventListener('touchend', ask, { once: true });
    } else start();
  }


  // grab and throw the glass (finger or mouse)
  if (ring) {
    ring.addEventListener('pointerdown', e => {
      ring.setPointerCapture(e.pointerId);
      rb.drag = { ox: e.clientX - rb.x, oy: e.clientY - rb.y, lx: e.clientX, ly: e.clientY, lt: performance.now() };
      rb.vx = rb.vy = 0;
      ring.classList.add('held');
    });
    ring.addEventListener('pointermove', e => {
      const d = rb.drag; if (!d) return;
      const now = performance.now(), dt = Math.max(1, now - d.lt) / 1000;
      const B = bounds();
      const nx = Math.max(-B.mx, Math.min(B.mx, e.clientX - d.ox));
      const ny = Math.max(B.top, Math.min(B.bottom, e.clientY - d.oy));
      // finger speed (smoothed) becomes the throw
      rb.vx = rb.vx * 0.3 + ((nx - rb.x) / dt) * 0.7;
      rb.vy = rb.vy * 0.3 + ((ny - rb.y) / dt) * 0.7;
      rb.x = nx; rb.y = ny; d.lt = now;
    });
    const drop = () => {
      if (!rb.drag) return;
      if (performance.now() - rb.drag.lt > 90) rb.vx = rb.vy = 0;   // held still before letting go
      const sp = Math.hypot(rb.vx, rb.vy), MAX = 4200;
      if (sp > MAX) { rb.vx *= MAX / sp; rb.vy *= MAX / sp; }
      rb.drag = null; rb.calmUntil = performance.now() + 4000;
      ring.classList.remove('held');
    };
    ring.addEventListener('pointerup', drop);
    ring.addEventListener('pointercancel', drop);
  }

  const ro = new ResizeObserver(resize);
  ro.observe(root);
  resize();

  const resume = () => { if (!running) { running = true; last = frame.prev = performance.now(); requestAnimationFrame(frame); } };
  const io = new IntersectionObserver(([en]) => { if (en.isIntersecting && !document.hidden) resume(); else running = false; }, { rootMargin: '40% 0px 40% 0px' });   // wake up a little before it comes back into view
  io.observe(root);
  document.addEventListener('visibilitychange', () => { if (document.hidden) running = false; else resume(); });

  requestAnimationFrame(frame);

  return {
    setMode,
    // temporary switches for finding what slows a phone down
    debug: {
      aa(on) { for (const c of cols) if (c.mat.uniforms) c.mat.uniforms.uAA.value = on ? 1 : 0; },
      ring(on) { ringOff = !on; if (ring) ring.style.display = on ? '' : 'none'; },
      motion(on) { frozen = !on; },
    },
    renderAt(ms, dist = 0, mx = 0, my = 0) { running = false; travel = dist; mouse.x = mx; if (ring) { const B = bounds(); rb.x = mx * B.mx; rb.y = root.clientHeight * 0.27 + my * root.clientHeight * 0.14; placeRing(); } place(start + ms); draw(); },
    destroy() { running = false; ro.disconnect(); io.disconnect(); renderer.dispose(); },
  };
}
