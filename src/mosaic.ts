// Gallery layout: pictures of any height packed side by side with one even gap everywhere.
// Each column gets the width that makes all columns end on the same line, so there are no holes,
// the bottom edge is flat, and no picture is cut or stretched.
export type Box = { x: number; y: number; w: number; h: number };   // fractions of the gallery's width

function solve(cols: number[][], r: number[], g: number) {
  const A = cols.map(c => c.reduce((s, i) => s + r[i], 0));
  const room = 1 - (cols.length - 1) * g;
  const H = (room + cols.reduce((s, c, k) => s + (c.length - 1) * g / A[k], 0)) / A.reduce((s, a) => s + 1 / a, 0);
  const W = cols.map((c, k) => (H - (c.length - 1) * g) / A[k]);
  return { H, W, uneven: Math.max(...W) / Math.min(...W) };
}

/** r: height ÷ width of every picture; counts: how many columns may be used; g: gap; rtl: start from the right */
export function mosaic(r: number[], counts: number[], g: number, rtl = false): { height: number; boxes: Box[] } {
  let best: { cols: number[][]; score: number } | null = null;
  counts.filter(k => k <= r.length).forEach((k, rank) => {
    // start like a normal gallery: every picture goes to the shortest column...
    const cols: number[][] = Array.from({ length: k }, () => []), sum = Array(k).fill(0);
    r.forEach((h, i) => { const c = sum.indexOf(Math.min(...sum)); cols[c].push(i); sum[c] += h; });
    // ...then move or swap pictures while that makes the columns more alike
    const cost = () => cols.some(c => !c.length) ? 99 : solve(cols, r, g).uneven;
    for (let better = true, now = cost(); better;) {
      better = false;
      for (let a = 0; a < k; a++) for (let b = 0; b < k; b++) if (a !== b) for (let i = 0; i < cols[a].length; i++) for (let j = -1; j < cols[b].length; j++) {
        const p = cols[a][i]; if (p === undefined) continue;
        const q = j < 0 ? undefined : cols[b][j];
        if (q === undefined) { cols[a].splice(i, 1); cols[b].push(p); } else { cols[a][i] = q; cols[b][j] = p; }
        const c = cost();
        if (c < now - 0.002) { now = c; better = true; continue; }
        if (q === undefined) { cols[b].pop(); cols[a].splice(i, 0, p); } else { cols[a][i] = p; cols[b][j] = q; }
      }
    }
    const score = cost() + rank * 0.12;                        // earlier counts are preferred when the result is close
    if (!best || score < best.score) best = { cols, score };
  });
  const cols = best!.cols.map(c => c.sort((a, b) => a - b)).sort((a, b) => a[0] - b[0]);
  const { H, W } = solve(cols, r, g), boxes: Box[] = [];
  let x = 0;
  cols.forEach((c, k) => {
    let y = 0;
    c.forEach(i => { const h = W[k] * r[i]; boxes[i] = { x: rtl ? 1 - x - W[k] : x, y, w: W[k], h }; y += h + g; });
    x += W[k] + g;
  });
  return { height: H, boxes };
}

/** computers: one row for up to 4 pictures, one big picture beside four small for 5, columns from 6 up */
export const forComputer = (r: number[], rtl: boolean) =>
  mosaic(r, r.length <= 4 ? [r.length] : r.length === 5 ? [3] : [4, 3], 0.0115, rtl);

/** phones: two columns; when an odd picture is left over the first one takes the full width */
export function forPhone(r: number[], rtl: boolean) {
  const g = 0.028;
  if (r.length === 1) return mosaic(r, [1], g, rtl);
  const m = mosaic(r, [2], g, rtl), w = m.boxes.map(b => b.w);
  if (r.length % 2 === 0 || Math.max(...w) / Math.min(...w) < 1.25) return m;
  const rest = mosaic(r.slice(1), [2], g, rtl), top = r[0] + g;
  return { height: top + rest.height, boxes: [{ x: 0, y: 0, w: 1, h: r[0] }, ...rest.boxes.map(b => ({ ...b, y: b.y + top }))] };
}
