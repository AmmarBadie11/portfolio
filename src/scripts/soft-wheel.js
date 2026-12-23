// Mouse wheel on computers: the page glides instead of jumping in steps, and rolls on for a moment.
// Only for a real wheel on Windows / Linux. Trackpads, phones and Macs already glide, so they are left alone.
const OMEGA = 12;                                              // higher = stops sooner (12 = settles in about 0.4s)

const root = document.documentElement;
let on = false, pos = 0, to = 0, v = 0, last = 0, set = 0;

const end = () => Math.max(0, root.scrollHeight - innerHeight);
const stop = () => { on = false; v = 0; };
function step(now) {
  if (!on) return;
  if (Math.abs(scrollY - set) > 3) return stop();              // something else moved the page (a link, the scrollbar): give way
  let dt = Math.min(0.05, (now - last) / 1000); last = now;
  // a critically damped spring: speed changes gradually, so each notch melts into the next
  for (; dt > 0; dt -= 1 / 240) { const h = Math.min(dt, 1 / 240); v += (OMEGA * OMEGA * (to - pos) - 2 * OMEGA * v) * h; pos += v * h; }
  const done = Math.abs(to - pos) < 0.4 && Math.abs(v) < 12;
  if (done) pos = to;
  scrollTo({ top: pos, behavior: 'instant' }); set = scrollY;
  if (done) stop(); else requestAnimationFrame(step);
}

/** the wheel is over something that scrolls by itself (or keeps the scroll to itself) */
function own(el, dy, win) {
  for (; el && el.nodeType === 1 && el !== win.document.body && el !== win.document.documentElement; el = el.parentElement) {
    const cs = win.getComputedStyle(el);
    if (!/auto|scroll/.test(cs.overflowY) || el.scrollHeight <= el.clientHeight + 1) continue;
    if (cs.overscrollBehaviorY !== 'auto') return true;
    if (dy < 0 ? el.scrollTop > 0 : el.scrollTop + el.clientHeight < el.scrollHeight - 1) return true;
  }
  return false;
}

function wheel(e, win) {
  if (e.defaultPrevented || e.ctrlKey || e.shiftKey || e.metaKey || !e.deltaY || Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
  const w = Math.abs(e.wheelDeltaY || 0);
  if (!(e.deltaMode === 1 || (w >= 120 && w % 120 === 0))) return;   // not a notched wheel: a trackpad
  if (own(e.target, e.deltaY, win)) return;
  if (/hidden/.test(getComputedStyle(document.body).overflowY + getComputedStyle(root).overflowY)) return;   // page locked (menu, picture viewer)
  e.preventDefault();
  if (!on) { pos = set = scrollY; to = pos; v = 0; last = performance.now(); on = true; requestAnimationFrame(step); }
  if ((to - pos) * e.deltaY < 0) to = pos;                     // turned the other way: answer at once
  to = Math.min(end(), Math.max(0, to + (e.deltaMode === 1 ? e.deltaY * 34 : e.deltaY)));
}

if (/Windows|Linux|CrOS/.test(navigator.userAgent) && !/Android/.test(navigator.userAgent) && matchMedia('(hover: hover) and (pointer: fine)').matches && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  addEventListener('wheel', e => wheel(e, window), { passive: false });
  for (const t of ['pointerdown', 'keydown']) addEventListener(t, stop, { passive: true });
  // over the app in the phone too, once there is nothing left to scroll in the app itself
  document.querySelectorAll('.hero-app iframe').forEach(f => {
    const hook = () => { try { const w = f.contentWindow; if (w.__soft || !w.document.body || w.location.href === 'about:blank') return; w.__soft = true; w.addEventListener('wheel', e => wheel(e, w), { passive: false }); } catch { /* not ours */ } };
    f.addEventListener('load', hook); hook();
  });
}
