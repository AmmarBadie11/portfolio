// Temporary work cards drawn in code until the real screenshots arrive.
// Each item: { title, href, canvas }. Swap for real images later.

const TITLES = [
  'Fintech dashboard', 'Real estate landing page', 'Booking app', 'Analytics SaaS',
  'Property search', 'Law firm website', 'Perfume store', 'Project tracker',
  'Banking app', 'Restaurant ordering', 'Buyer portal', 'Admin panel',
  'Off-plan project page', 'Health app', 'Agency website', 'CRM dashboard',
  'Travel app', 'Course platform', 'Wallet app', 'Brand landing page',
  'Marketing site', 'Task manager', 'Smart home app', 'E-commerce checkout',
];

const ACCENTS = ['#7c5cff', '#22c55e', '#f97316', '#06b6d4', '#ef4444', '#eab308', '#ec4899', '#3b82f6', '#14b8a6', '#a3e635'];

function rng(seed) { let s = seed * 9301 + 49297; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }

function rr(g, x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect ? g.roundRect(x, y, w, h, r) : g.rect(x, y, w, h);
  g.fillStyle = fill; g.fill();
}
const lines = (g, x, y, n, w, col, rnd, gap = 14, th = 6) => {
  for (let i = 0; i < n; i++) rr(g, x, y + i * gap, w * (0.5 + rnd() * 0.5), th, 3, col);
};

function dashboard(g, W, H, rnd, a, dark) {
  const bg = dark ? '#0f1117' : '#f4f5f8', panel = dark ? '#181b24' : '#ffffff', mute = dark ? '#2a2f3c' : '#e4e7ee';
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  rr(g, 0, 0, 92, H, 0, panel);
  rr(g, 18, 20, 30, 30, 8, a);
  for (let i = 0; i < 7; i++) rr(g, 18, 78 + i * 30, 56, 8, 4, i === 1 ? a : mute);
  for (let i = 0; i < 3; i++) {
    rr(g, 110 + i * 132, 22, 120, 78, 12, panel);
    rr(g, 124 + i * 132, 38, 50, 7, 3, mute);
    g.fillStyle = dark ? '#fff' : '#0f1117'; g.font = '700 24px sans-serif';
    g.fillText(['$48.2k', '12,480', '92%', '3.4k'][i], 124 + i * 132, 82);
  }
  rr(g, 110, 116, 260, 196, 12, panel);
  g.strokeStyle = a; g.lineWidth = 4; g.beginPath();
  for (let i = 0; i <= 10; i++) { const x = 128 + i * 22, y = 270 - rnd() * 110 - i * 6; i ? g.lineTo(x, y) : g.moveTo(x, y); }
  g.stroke();
  rr(g, 382, 116, 126, 196, 12, panel);
  for (let i = 0; i < 6; i++) { const bh = 30 + rnd() * 120; rr(g, 396 + i * 18, 292 - bh, 10, bh, 4, i % 2 ? mute : a); }
  rr(g, 110, 326, 398, 40, 12, panel);
  lines(g, 126, 340, 1, 200, mute, rnd);
}

function landing(g, W, H, rnd, a, dark) {
  const bg = dark ? '#0b0b0f' : '#fbfaf7', ink = dark ? '#f5f5f7' : '#111', mute = dark ? '#2b2b33' : '#e7e4dc';
  g.fillStyle = bg; g.fillRect(0, 0, W, H);
  rr(g, 28, 24, 70, 12, 6, ink);
  for (let i = 0; i < 4; i++) rr(g, 270 + i * 52, 26, 38, 8, 4, mute);
  rr(g, 470, 18, 66, 24, 12, a);
  g.fillStyle = ink; g.font = '700 38px sans-serif';
  g.fillText('Build homes', 28, 120); g.fillText('people love.', 28, 164);
  lines(g, 28, 190, 2, 230, mute, rnd, 16, 7);
  rr(g, 28, 238, 112, 34, 17, a); rr(g, 150, 238, 100, 34, 17, mute);
  const grd = g.createLinearGradient(300, 80, 512, 360);
  grd.addColorStop(0, a); grd.addColorStop(1, dark ? '#1b1b24' : '#d9d4c7');
  rr(g, 296, 80, 216, 280, 18, grd);
  g.fillStyle = 'rgba(255,255,255,.22)';
  for (let i = 0; i < 4; i++) rr(g, 320 + i * 44, 200 - i * 30, 34, 160 + i * 30, 4, 'rgba(255,255,255,.18)');
  rr(g, 28, 300, 240, 60, 14, dark ? '#16161d' : '#fff');
  lines(g, 44, 316, 2, 180, mute, rnd, 16);
}

function mobile(g, W, H, rnd, a, dark) {
  const grd = g.createLinearGradient(0, 0, W, H);
  grd.addColorStop(0, a); grd.addColorStop(1, dark ? '#101014' : '#fff');
  g.fillStyle = grd; g.fillRect(0, 0, W, H);
  for (const [x, y] of [[120, 50], [290, 90]]) {
    rr(g, x, y, 140, 290, 26, '#0c0c0f');
    rr(g, x + 7, y + 7, 126, 276, 20, dark ? '#16161c' : '#fff');
    const m = dark ? '#2a2a33' : '#ececf1';
    rr(g, x + 20, y + 26, 60, 8, 4, m);
    rr(g, x + 20, y + 46, 100, 70, 12, a);
    for (let i = 0; i < 5; i++) { rr(g, x + 20, y + 130 + i * 28, 20, 20, 6, m); rr(g, x + 48, y + 136 + i * 28, 50 + rnd() * 20, 7, 3, m); }
  }
}

function poster(g, W, H, rnd, a, dark) {
  g.fillStyle = dark ? '#101012' : a; g.fillRect(0, 0, W, H);
  g.fillStyle = dark ? a : '#0b0b0d'; g.font = '800 96px sans-serif';
  const word = ['Hello', 'Move', 'Home', 'Grow', 'Flow'][Math.floor(rnd() * 5)];
  g.fillText(word, 34, 250);
  rr(g, 34, 290, 150, 10, 5, dark ? '#333' : 'rgba(0,0,0,.25)');
  rr(g, 380, 40, 120, 120, 60, dark ? '#fff' : '#0b0b0d');
}

function widget(g, W, H, rnd, a, dark) {
  g.fillStyle = dark ? '#121217' : '#eef0f4'; g.fillRect(0, 0, W, H);
  rr(g, 70, 50, 380, 290, 22, dark ? '#1c1c24' : '#fff');
  rr(g, 96, 78, 120, 10, 5, dark ? '#33333d' : '#e2e4ea');
  g.fillStyle = dark ? '#fff' : '#101014'; g.font = '700 40px sans-serif'; g.fillText('$12,840', 96, 140);
  const grd = g.createLinearGradient(96, 0, 420, 0);
  grd.addColorStop(0, '#ef4444'); grd.addColorStop(0.5, '#eab308'); grd.addColorStop(1, '#22c55e');
  rr(g, 96, 170, 324, 26, 13, grd);
  for (let i = 0; i < 3; i++) { rr(g, 96, 222 + i * 34, 24, 24, 12, a); rr(g, 132, 230 + i * 34, 140 + rnd() * 80, 8, 4, dark ? '#33333d' : '#e2e4ea'); }
}

const KINDS = [dashboard, landing, mobile, dashboard, poster, widget, landing, mobile];

export function makePlaceholderWork(count = 24) {
  const W = 512, H = 384;
  const out = [];
  for (let i = 0; i < count; i++) {
    const rnd = rng(i + 3);
    const c = document.createElement('canvas');
    c.width = W; c.height = H;
    const g = c.getContext('2d');
    KINDS[i % KINDS.length](g, W, H, rnd, ACCENTS[(i * 3) % ACCENTS.length], i % 3 !== 1);
    out.push({ title: TITLES[i % TITLES.length], canvas: c });
  }
  return out;
}
