// Hanging glass sign ("Available for work").
// The sign is a small rigid board hung from one nail by two elastic cords.
// Real 2D physics: gravity, two springs that can only pull (a slack cord does
// nothing), damping, and rotation from the cords' pull on the corners.
// A soft random breeze keeps it swaying; it can be grabbed and pulled
// (mouse or finger), and when let go it swings back on the cords.

export function hangSign(box) {
  if (!box) return;
  const sign = box.querySelector('.status');
  const paths = box.querySelectorAll('.cords path');
  const l1 = sign.querySelector('.l1'), l2 = sign.querySelector('.l2');
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const hero = box.closest('.hero');

  // second line exactly as wide as the first
  function fitLines() {
    l2.style.fontSize = '';
    const w1 = l1.getBoundingClientRect().width, w2 = l2.getBoundingClientRect().width;
    if (w1 && w2) l2.style.fontSize = (parseFloat(getComputedStyle(l2).fontSize) * w1 / w2).toFixed(2) + 'px';
  }

  // iPhone: a calmer sway (about a third of the push and breeze)
  const SOFT = /(Chrome|Chromium)\/\d+/.test(navigator.userAgent) ? 1 : 0.35;
  const G = 2200;            // gravity, px/s²
  const K = 150;             // cord stiffness (per unit mass): elastic, a little stretchy
  const C = 4;             // damping inside the cords
  const AIR = 0.55, AIR_W = 1.4;   // air drag on movement / turning
  const KD = 320;            // the hand's pull while dragging
  const REACH = 240;         // how far the sign can be pulled from the nail

  let W = 0, w = 0, h = 0, top0 = 0, ax = 0, I = 1, L0 = 1;
  let nail = { x: 0, y: 4 }, rest = { x: 0, y: 0 };
  let x = 0, y = 0, vx = 0, vy = 0, th = 0, om = 0;
  let grab = null, last = 0, raf = 0, visible = true;
  let gust = 0, gustTo = 0, gustT = 0, t0 = -1;

  // phones (title centred): the sign starts where the first line of the title starts
  const first = box.parentElement?.querySelector('h1 span');
  function align() {
    const rtl = getComputedStyle(box).direction === 'rtl', side = rtl ? 'marginRight' : 'marginLeft';
    box.style[side] = '';
    if (!first || getComputedStyle(box).display !== 'block') return;
    const r = document.createRange(); r.selectNodeContents(first);
    const a = r.getBoundingClientRect(), b = box.getBoundingClientRect();
    const dx = rtl ? b.right - a.right : a.left - b.left;
    if (dx > 0) box.style[side] = dx.toFixed(1) + 'px';
  }
  function measure() {
    const old = rest;
    align();
    fitLines();
    W = box.offsetWidth; w = sign.offsetWidth; h = sign.offsetHeight;
    top0 = sign.offsetTop;
    nail = { x: W / 2, y: 4 };
    rest = { x: W / 2, y: top0 + h / 2 };
    ax = w * 0.36;                                   // where the cords hold the board
    I = (w * w + h * h) / 12;                        // a flat board turning about its centre
    const dx = ax, dy = top0 - nail.y, Lg = Math.hypot(dx, dy);
    // natural length chosen so the board rests exactly where the layout puts it
    const T = G / (2 * (dy / Lg));
    L0 = Lg - T / K;
    // the text got its real font (or the screen turned): move the sign along with its new place,
    // otherwise the cords would yank it there
    if (x) { x += rest.x - old.x; y += rest.y - old.y; }
    else {
      x = rest.x; y = rest.y;
      // on arrival the sign starts pushed to one side, so it swings like a swing and slowly settles
      if (!reduce) { x = rest.x + Math.min(46, W * 0.12) * SOFT; y = rest.y - 6 * SOFT; th = -0.2 * SOFT; }
    }
  }

  function step(dt, t) {
    let fx = 0, fy = G, tq = 0;
    if (!grab) {
      // breeze: a new random strength every 1.2–3 s, eased in
      if (t > gustT) { gustTo = (Math.random() * 2 - 1); gustT = t + 0.9 + Math.random() * 1.6; }
      gust += (gustTo - gust) * Math.min(1, dt * 1.8);
      // the breeze waits until the opening swing has calmed down, then fades in
      if (t0 < 0) t0 = t;
      const calm = Math.min(1, Math.max(0, (t - t0 - 3.5) / 2.5));
      fx += G * 0.1 * SOFT * gust * calm;                       // a livelier breeze (was 0.05)
      tq += I * 6 * SOFT * gust * Math.sin(t * 1.3) * calm;     // and a little twist, so it turns as well as sways
    }
    const c = Math.cos(th), s = Math.sin(th);
    for (const side of [-1, 1]) {
      const lx = side * ax, ly = -h / 2;
      const rx = lx * c - ly * s, ry = lx * s + ly * c;
      const px = x + rx, py = y + ry;
      const pvx = vx - om * ry, pvy = vy + om * rx;
      const dx = nail.x - px, dy = nail.y - py, L = Math.hypot(dx, dy) || 1;
      const ux = dx / L, uy = dy / L;
      if (L > L0) {
        const grow = -(pvx * ux + pvy * uy);               // how fast the cord is getting longer
        const f = Math.max(0, K * (L - L0) + C * grow);    // a cord can only pull
        fx += f * ux; fy += f * uy; tq += rx * f * uy - ry * f * ux;
      }
    }
    if (grab) {
      const rx = grab.lx * c - grab.ly * s, ry = grab.lx * s + grab.ly * c;
      const pvx = vx - om * ry, pvy = vy + om * rx;
      const cd = 2 * Math.sqrt(KD) * 0.8;
      const gx = KD * (grab.tx - (x + rx)) - cd * pvx, gy = KD * (grab.ty - (y + ry)) - cd * pvy;
      fx += gx; fy += gy; tq += rx * gy - ry * gx;
    }
    vx += fx * dt; vy += fy * dt; om += (tq / I) * dt;
    const a = Math.exp(-AIR * dt), b = Math.exp(-AIR_W * dt);
    vx *= a; vy *= a; om *= b;
    x += vx * dt; y += vy * dt; th += om * dt;
  }

  function draw() {
    sign.style.transform = `translate3d(${(x - rest.x).toFixed(2)}px, ${(y - rest.y).toFixed(2)}px, 0) rotate(${th.toFixed(4)}rad)`;
    const c = Math.cos(th), s = Math.sin(th);
    [-1, 1].forEach((side, i) => {
      const lx = side * ax, ly = -h / 2;
      const px = x + lx * c - ly * s, py = y + lx * s + ly * c;
      const L = Math.hypot(px - nail.x, py - nail.y);
      // slack cord: a soft sag; taut cord: straight
      const sag = L < L0 ? Math.sqrt(L0 * L0 - L * L) * 0.5 : 0;
      const mx = (px + nail.x) / 2, my = (py + nail.y) / 2 + sag;
      paths[i].setAttribute('d', `M${nail.x.toFixed(1)} ${nail.y.toFixed(1)} Q${mx.toFixed(1)} ${my.toFixed(1)} ${px.toFixed(1)} ${py.toFixed(1)}`);
    });
  }

  function loop(now) {
    raf = 0;
    const t = now / 1000;
    // while the page scrolls, the sign holds still (keeps scrolling smooth)
    if (!grab && hero?.classList.contains('scrolling')) { last = t; raf = requestAnimationFrame(loop); return; }
    let dt = Math.min(1 / 30, last ? t - last : 1 / 60); last = t;
    const n = 4; for (let i = 0; i < n; i++) step(dt / n, t);
    draw();
    if (visible || grab) raf = requestAnimationFrame(loop);
  }
  const kick = () => { if (!raf) { last = 0; raf = requestAnimationFrame(loop); } };

  // ---- grabbing ----
  const local = e => { const b = box.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top }; };
  function aim(p) {
    let dx = p.x - nail.x, dy = p.y - nail.y; const d = Math.hypot(dx, dy);
    if (d > REACH) { dx *= REACH / d; dy *= REACH / d; }
    grab.tx = nail.x + dx; grab.ty = nail.y + dy;
  }
  sign.addEventListener('pointerdown', e => {
    if (reduce) return;
    const p = local(e), c = Math.cos(-th), s = Math.sin(-th), qx = p.x - x, qy = p.y - y;
    grab = { lx: qx * c - qy * s, ly: qx * s + qy * c, tx: p.x, ty: p.y };
    sign.setPointerCapture(e.pointerId); sign.classList.add('grab'); kick();
    e.preventDefault();
  });
  sign.addEventListener('pointermove', e => { if (grab) aim(local(e)); });
  const drop = () => { grab = null; sign.classList.remove('grab'); };
  sign.addEventListener('pointerup', drop);
  sign.addEventListener('pointercancel', drop);
  sign.addEventListener('lostpointercapture', drop);

  measure(); draw();
  new ResizeObserver(() => { measure(); draw(); }).observe(sign);
  // only a real change of width: on iPhone the address bar folding away also counts as a resize
  let wide = innerWidth;
  addEventListener('resize', () => { if (innerWidth === wide) return; wide = innerWidth; measure(); draw(); });
  document.fonts?.ready.then(() => { measure(); draw(); });
  if (reduce) return;
  new IntersectionObserver(([en]) => { visible = en.isIntersecting; if (visible) kick(); }).observe(box);
  kick();
}
