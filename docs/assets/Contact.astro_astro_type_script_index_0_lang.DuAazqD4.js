function Y(r,F,f,M={}){const o=r.querySelector("canvas"),e=o&&o.getContext("webgl",{antialias:!1,alpha:!1,premultipliedAlpha:!1});if(!e)return!1;const x=matchMedia("(pointer: coarse)").matches,P="attribute vec2 p; varying vec2 v; void main(){ v = p * .5 + .5; gl_Position = vec4(p, 0., 1.); }",z=`precision mediump float; varying vec2 v; uniform sampler2D img; uniform float t; uniform vec2 fit;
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
    }`,R=(t,m)=>{const i=e.createShader(t);return e.shaderSource(i,m),e.compileShader(i),i},a=e.createProgram();if(e.attachShader(a,R(e.VERTEX_SHADER,P)),e.attachShader(a,R(e.FRAGMENT_SHADER,z)),e.linkProgram(a),!e.getProgramParameter(a,e.LINK_STATUS))return!1;e.useProgram(a),e.bindBuffer(e.ARRAY_BUFFER,e.createBuffer()),e.bufferData(e.ARRAY_BUFFER,new Float32Array([-1,-1,1,-1,-1,1,1,1]),e.STATIC_DRAW);const b=e.getAttribLocation(a,"p");e.enableVertexAttribArray(b),e.vertexAttribPointer(b,2,e.FLOAT,!1,0,0);const c=t=>e.getUniformLocation(a,t),U=c("t"),I=c("fit"),k=c("res"),B=c("rect"),C=c("rad"),X=c("bez"),G=c("depth"),N=c("chroma"),O=c("sat"),y=c("on"),W=e.createTexture();e.bindTexture(e.TEXTURE_2D,W),[e.TEXTURE_WRAP_S,e.TEXTURE_WRAP_T].forEach(t=>e.texParameteri(e.TEXTURE_2D,t,e.CLAMP_TO_EDGE)),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR);let T=16,w=9,v=!1,g=!1,l=0;const s=new Image;s.decoding="async",s.onload=()=>{T=s.naturalWidth,w=s.naturalHeight,e.texImage2D(e.TEXTURE_2D,0,e.RGB,e.RGB,e.UNSIGNED_BYTE,s),v=!0,E(),p()},s.src=F;const u={bezel:26,depth:50,chroma:x?0:.015,sat:1.25,...M};function E(){const t=Math.min(devicePixelRatio||1,x?1.5:2),m=r.clientWidth,i=r.clientHeight;o.width=Math.max(1,Math.round(m*t)),o.height=Math.max(1,Math.round(i*t)),e.viewport(0,0,o.width,o.height);const d=m/i,h=T/w,H=d>h?1:d/h,V=d>h?h/d:1;if(e.uniform2f(I,H*.9,V*.9),e.uniform2f(k,m,i),f){const S=r.getBoundingClientRect(),n=f.getBoundingClientRect(),L=Math.min(parseFloat(getComputedStyle(f).borderTopLeftRadius)||0,n.width/2,n.height/2);e.uniform4f(B,n.left-S.left,n.top-S.top,n.width,n.height),e.uniform1f(C,L),e.uniform1f(X,Math.min(u.bezel,L||u.bezel)),e.uniform1f(G,u.depth),e.uniform1f(N,u.chroma),e.uniform1f(O,u.sat),e.uniform1f(y,1)}else e.uniform1f(y,0)}const A=matchMedia("(prefers-reduced-motion: reduce)").matches,q=t=>{l=0,v&&(e.uniform1f(U,A?0:t/1e3),e.drawArrays(e.TRIANGLE_STRIP,0,4),g&&!A&&(l=requestAnimationFrame(q)))},p=()=>{l||(l=requestAnimationFrame(q))};new IntersectionObserver(([t])=>{g=t.isIntersecting,g&&p()},{rootMargin:"10% 0px"}).observe(r);const _=new ResizeObserver(()=>{v&&(E(),p())});return _.observe(r),f&&_.observe(f),!0}document.querySelectorAll(".contact .copy").forEach(r=>r.addEventListener("click",async()=>{try{await navigator.clipboard.writeText(r.dataset.copy)}catch{return}r.classList.add("ok"),setTimeout(()=>r.classList.remove("ok"),1400)}));const D=document.querySelector(".contact .flow"),K=document.querySelector(".contact .card");D&&Y(D,matchMedia("(max-width: 640px)").matches?"images/flow-bg-m.webp":"images/flow-bg.webp",K);
