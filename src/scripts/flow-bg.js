// Flowing silver background: one still image gently waved with WebGL.
// It can also draw a liquid-glass lens for one element that floats over it
// (the contact card): the bending at the rim is computed right here in the
// shader, with the same curve as the site's SVG glass, so the browser does not
// have to re-filter the moving background behind the card on every frame.
export function startFlow(root, src, lensEl, lens = {}) {
  const canvas = root.querySelector('canvas');
  const gl = canvas && canvas.getContext('webgl', { antialias: false, alpha: false, premultipliedAlpha: false });
  if (!gl) return false;
  const coarse = matchMedia('(pointer: coarse)').matches;
  const vs = `attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }`;
  const fs = `precision mediump float; varying vec2 v; uniform sampler2D img; uniform float t; uniform vec2 fit;
    uniform vec2 res; uniform vec4 rect; uniform float rad, bez, depth, chroma, sat, on;
    vec3 scene(vec2 css){
      vec2 w = vec2(css.x / res.x, 1. - css.y / res.y);
      vec2 uv = (w - .5) * fit + .5; uv.y = 1. - uv.y;
      vec2 q = uv;
      q.x += .030 * sin(uv.y * 4.5 + t * .55) + .010 * sin(uv.y * 11. - t * .4);
      q.y += .036 * sin(uv.x * 3.6 + t * .45) + .012 * sin(uv.x * 8.5 + t * .7);
      vec3 c = texture2D(img, clamp(q, .001, .999)).rgb;
      return c * (1. + .16 * sin(q.x * 6. + q.y * 4. + t * .5));
    }
    void main(){
      vec2 css = vec2(v.x * res.x, (1. - v.y) * res.y);
      vec3 col = scene(css);
      if (on > .5) {
        vec2 c = rect.xy + rect.zw * .5, p = css - c;
        vec2 hq = rect.zw * .5 - rad, q = abs(p) - hq;
        if (abs(p.x) < rect.z * .5 && abs(p.y) < rect.w * .5) {
          float dist; vec2 n;
          if (q.x > 0. && q.y > 0.) { float L = max(length(q), 1e-3); dist = rad - L; n = q / L * sign(p); }
          else if (q.x > q.y) { dist = rad - q.x; n = vec2(sign(p.x), 0.); }
          else { dist = rad - q.y; n = vec2(0., sign(p.y)); }
          if (dist >= 0.) {
            float m = 0.;
            if (dist < bez) { float k = 1. - dist / bez; m = 1. - sqrt(1. - k * k); }
            vec2 off = -n * m * depth * .498;            // look inward, like the SVG glass
            if (chroma > 0.) {
              col = vec3(scene(css + off).r, scene(css + off * (1. + chroma)).g, scene(css + off * (1. + 2. * chroma)).b);
            } else col = scene(css + off);
            float l = dot(col, vec3(.2126, .7152, .0722));
            col = mix(vec3(l), col, sat);
          }
        }
      }
      gl_FragColor = vec4(col, 1.);
    }`;
  const sh = (type, s) => { const o = gl.createShader(type); gl.shaderSource(o, s); gl.compileShader(o); return o; };
  const pr = gl.createProgram();
  gl.attachShader(pr, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(pr, sh(gl.FRAGMENT_SHADER, fs));
  gl.linkProgram(pr);
  if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return false;
  gl.useProgram(pr);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, 1, 1]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const U = n => gl.getUniformLocation(pr, n);
  const uT = U('t'), uFit = U('fit'), uRes = U('res'), uRect = U('rect'), uRad = U('rad'), uBez = U('bez'), uDepth = U('depth'), uCh = U('chroma'), uSat = U('sat'), uOn = U('on');
  const tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex);
  [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T].forEach(k => gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  let iw = 16, ih = 9, ready = false, visible = false, raf = 0;
  const img = new Image(); img.decoding = 'async';
  img.onload = () => { iw = img.naturalWidth; ih = img.naturalHeight; gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img); ready = true; resize(); kick(); };
  img.src = src;
  const L = { bezel: 26, depth: 50, chroma: coarse ? 0 : 0.015, sat: 1.25, ...lens };
  function resize() {
    // the lens needs real pixels to look crisp; phones stay a little lighter
    const s = Math.min(devicePixelRatio || 1, coarse ? 1.5 : 2);
    const w = root.clientWidth, h = root.clientHeight;
    canvas.width = Math.max(1, Math.round(w * s)); canvas.height = Math.max(1, Math.round(h * s));
    gl.viewport(0, 0, canvas.width, canvas.height);
    const box = w / h, im = iw / ih;
    const fx = box > im ? 1 : box / im, fy = box > im ? im / box : 1;
    gl.uniform2f(uFit, fx * .9, fy * .9);
    gl.uniform2f(uRes, w, h);
    if (lensEl) {
      const a = root.getBoundingClientRect(), b = lensEl.getBoundingClientRect();
      const r = Math.min(parseFloat(getComputedStyle(lensEl).borderTopLeftRadius) || 0, b.width / 2, b.height / 2);
      gl.uniform4f(uRect, b.left - a.left, b.top - a.top, b.width, b.height);
      gl.uniform1f(uRad, r); gl.uniform1f(uBez, Math.min(L.bezel, r || L.bezel)); gl.uniform1f(uDepth, L.depth);
      gl.uniform1f(uCh, L.chroma); gl.uniform1f(uSat, L.sat); gl.uniform1f(uOn, 1);
    } else gl.uniform1f(uOn, 0);
  }
  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = now => {
    raf = 0; if (!ready) return;
    gl.uniform1f(uT, reduce ? 0 : now / 1000);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
    if (visible && !reduce) raf = requestAnimationFrame(draw);
  };
  const kick = () => { if (!raf) raf = requestAnimationFrame(draw); };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) kick(); }, { rootMargin: '10% 0px' }).observe(root);
  const ro = new ResizeObserver(() => { if (ready) { resize(); kick(); } });
  ro.observe(root); if (lensEl) ro.observe(lensEl);
  return true;
}
