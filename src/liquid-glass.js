/**
 * morphkit/liquid-glass: optional WebGL engine for the Liquid morph (framework-free).
 *
 * One WebGL context on a fixed full-screen canvas paints the animated colour backdrop. Every element
 * marked `data-glass` that contains a `<canvas class="mk-glass-surface">` gets its own piece of
 * glass rendered into that canvas each frame, so the glass scrolls, clips and transforms with the
 * element itself and can never drift while scrolling.
 *
 * The glass: a rounded lensing bevel that bends the backdrop at the rim (capsules bend across most
 * of their height, panels only near the edge), slight chromatic dispersion, vibrancy, a specular
 * rim whose light follows the pointer, and optional tint (data-glass-tint="#rrggbb" +
 * data-glass-tint-amount="0.6").
 *
 *   import { createLiquidGlass } from 'morphkit/liquid-glass';
 *   const engine = createLiquidGlass(canvas, { palette: fromTokens(document.querySelector('.mk-app')) });
 *   engine.setPalette(...)  ·  engine.destroy()
 *
 * Returns null when WebGL is unavailable: keep the CSS fallback (liquid.css) in that case.
 * While running it adds `mk-webgl-glass` to <html>, which makes [data-glass] elements transparent.
 */
import { resolveColor, rgbOf } from './index.js';

const VERT = `
attribute vec2 aPos;
void main() { gl_Position = vec4(aPos, 0.0, 1.0); }
`;

const FRAG = `
precision highp float;

uniform int uMode;        // 0 = backdrop (full screen), 1 = one glass surface
uniform vec2 uRes;        // viewport size in CSS px
uniform float uTime;      // seconds
uniform float uScale;     // buffer pixels per CSS px for this pass
uniform float uRegionH;   // height in buffer pixels of the region being drawn
uniform vec2 uSize;       // glass: element layout size (CSS px, untransformed)
uniform vec4 uRect;       // glass: element on screen (x, y, w, h in CSS px, transforms applied)
uniform float uRadius;    // glass: corner radius (CSS px)
uniform vec4 uTint;       // glass: rgb + amount (0 = clear)
uniform vec2 uMouse;      // pointer (CSS px, smoothed); far away when unknown
uniform vec3 uBase;       // backdrop colour
uniform vec3 uBlob[6];    // six drifting colour blobs

// Soft coloured blob: Gaussian falloff reads like a heavily blurred shape.
vec3 blob(vec3 col, vec2 p, vec2 c, float r, vec3 tint) {
  vec2 d = (p - c) / r;
  return mix(col, tint, exp(-dot(d, d) * 1.7) * 0.92);
}

vec3 background(vec2 p) {
  vec2 R = uRes;
  float m = max(min(R.x, R.y), 520.0);
  float t = uTime * 0.07;
  vec3 col = uBase;
  col = blob(col, p, R * vec2(0.20 + 0.10 * sin(t * 1.3), 0.10 + 0.12 * cos(t * 1.1)), m * 0.50, uBlob[0]);
  col = blob(col, p, R * vec2(0.86 + 0.08 * cos(t * 0.9), 0.92 + 0.08 * sin(t * 1.4)), m * 0.48, uBlob[1]);
  col = blob(col, p, R * vec2(0.04 + 0.08 * sin(t * 1.2 + 2.0), 0.58 + 0.14 * cos(t * 0.8)), m * 0.42, uBlob[2]);
  col = blob(col, p, R * vec2(0.96 + 0.05 * sin(t * 1.5 + 1.0), 0.06 + 0.10 * sin(t * 1.0)), m * 0.40, uBlob[3]);
  col = blob(col, p, R * vec2(0.42 + 0.14 * cos(t * 0.7 + 1.0), 0.96 + 0.06 * cos(t * 1.3)), m * 0.42, uBlob[4]);
  col = blob(col, p, R * vec2(0.66 + 0.12 * sin(t * 1.1 + 3.0), 0.36 + 0.14 * sin(t * 0.9 + 1.0)), m * 0.30, uBlob[5]);
  return col;
}

// Signed distance to a rounded rectangle (negative inside).
float sdRoundRect(vec2 p, vec2 c, vec2 b, float r) {
  vec2 q = abs(p - c) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}

void main() {
  // Top-left-origin coordinates in CSS px within the region being drawn.
  vec2 local = vec2(gl_FragCoord.x, uRegionH - gl_FragCoord.y) / uScale;

  if (uMode == 0) {
    gl_FragColor = vec4(background(local), 1.0);
    return;
  }

  vec2 b = uSize * 0.5;
  float rad = min(uRadius, min(b.x, b.y));
  float d = sdRoundRect(local, b, b, rad);
  if (d > 0.5) {
    gl_FragColor = vec4(0.0); // outside the rounded shape: transparent
    return;
  }

  // Map element-local px to screen px (handles hover/press scale transforms).
  vec2 k = uRect.zw / max(uSize, vec2(1.0));
  vec2 p = uRect.xy + local * k;

  // Outward surface normal from the SDF gradient.
  vec2 e = vec2(1.0, 0.0);
  vec2 n = normalize(vec2(
    sdRoundRect(local + e.xy, b, b, rad) - sdRoundRect(local - e.xy, b, b, rad),
    sdRoundRect(local + e.yx, b, b, rad) - sdRoundRect(local - e.yx, b, b, rad)) + 1e-5);

  // Lensing: circular bevel profile; width scales with the shape.
  float bevel = clamp(min(b.x, b.y) * 0.9, 8.0, 34.0);
  float x = clamp(-d / bevel, 0.0, 1.0);          // 0 at the rim, 1 where the glass is flat
  float lens = 1.0 - sqrt(1.0 - (1.0 - x) * (1.0 - x));
  vec2 off = -n * lens * bevel * 1.3 * k;         // inward displacement = edge magnification

  // Chromatic dispersion: each channel bends by a slightly different amount.
  vec3 g = vec3(
    background(p + off * 1.12).r,
    background(p + off).g,
    background(p + off * 0.88).b);

  // Vibrancy: lift saturation and brightness a touch.
  float lum = dot(g, vec3(0.299, 0.587, 0.114));
  g = mix(vec3(lum), g, 1.2) * 1.03 + 0.012;

  // Tinted glass: blend toward the tint, a little stronger toward the centre.
  g = mix(g, uTint.rgb, uTint.a * (0.75 + 0.25 * x));

  // Specular: light comes from the pointer side (top-left by default).
  vec2 toMouse = uMouse - (uRect.xy + uRect.zw * 0.5);
  vec2 L = normalize(mix(vec2(-0.6, -0.8), length(toMouse) > 1.0 ? normalize(toMouse) : vec2(-0.6, -0.8), 0.65));
  float facing = dot(n, L);
  float rim = exp(min(d, 0.0) / 1.4);             // thin line hugging the edge
  float glint = pow(abs(facing), 5.0);
  g += rim * (0.16 + 0.8 * glint * (facing > 0.0 ? 1.0 : 0.5)); // lit edge + fainter opposite edge
  g += lens * max(facing, 0.0) * 0.2;             // light pooling inside the lit bevel

  float a = clamp(0.5 - d, 0.0, 1.0);             // anti-aliased edge
  gl_FragColor = vec4(min(g, vec3(1.0)) * a, a);  // premultiplied alpha
}
`;


function compile(gl, type, src) {
  const s = gl.createShader(type);
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    console.warn('morphkit liquid-glass shader:', gl.getShaderInfoLog(s));
    return null;
  }
  return s;
}

// data-glass-tint="#7c5cff" (+ data-glass-tint-amount="0.6") → [r, g, b, amount]
function parseTint(el) {
  const hex = /^#?([\da-f]{6})$/i.exec(el.dataset.glassTint || '');
  if (!hex) return [0, 0, 0, 0];
  const n = parseInt(hex[1], 16);
  return [(n >> 16) / 255, ((n >> 8) & 255) / 255, (n & 255) / 255, Number(el.dataset.glassTintAmount) || 0.6];
}

/** Read the engine palette from a themed element's tokens (--mk-gl-base, --mk-gl-1 … --mk-gl-6). */
export function fromTokens(el) {
  const base = rgbOf(resolveColor(el, '--mk-gl-base'));
  const blobs = [1, 2, 3, 4, 5, 6].map((i) => rgbOf(resolveColor(el, `--mk-gl-${i}`)));
  return { base, blobs };
}

const DEFAULT_PALETTE = {
  base: [0.937, 0.918, 0.992],
  blobs: [
    [0.62, 0.48, 0.99],
    [1.0, 0.45, 0.7],
    [0.3, 0.9, 0.78],
    [1.0, 0.76, 0.36],
    [0.43, 0.72, 1.0],
    [0.9, 0.55, 0.98],
  ],
};

export const SURFACE_SELECTOR = '[data-glass] > canvas.mk-glass-surface';

/**
 * @param {HTMLCanvasElement} canvas  fixed, full-screen, behind the content
 * @param {{ palette?: {base:number[], blobs:number[][]}, selector?: string, onLost?: () => void,
 *           maxPixels?: number, maxDpr?: number }} [opts]
 */
export function createLiquidGlass(canvas, opts = {}) {
  const { selector = SURFACE_SELECTOR, onLost, maxPixels = 2_400_000, maxDpr = 1.5 } = opts;
  const gl = canvas?.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false, powerPreference: 'low-power' });
  if (!gl) return null;
  const vs = compile(gl, gl.VERTEX_SHADER, VERT);
  const fs = compile(gl, gl.FRAGMENT_SHADER, FRAG);
  const prog = gl.createProgram();
  if (vs && fs) {
    gl.attachShader(prog, vs);
    gl.attachShader(prog, fs);
    gl.linkProgram(prog);
  }
  if (!vs || !fs || !gl.getProgramParameter(prog, gl.LINK_STATUS)) return null;
  gl.useProgram(prog);

  // Full-screen triangle (covers whatever viewport is set).
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const aPos = gl.getAttribLocation(prog, 'aPos');
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 2, gl.FLOAT, false, 0, 0);

  const u = Object.fromEntries(
    ['uMode', 'uRes', 'uTime', 'uScale', 'uRegionH', 'uSize', 'uRect', 'uRadius', 'uTint', 'uMouse', 'uBase', 'uBlob'].map((n) => [
      n,
      gl.getUniformLocation(prog, n),
    ]),
  );
  const setPalette = (p = DEFAULT_PALETTE) => {
    gl.useProgram(prog);
    gl.uniform3fv(u.uBase, p.base);
    gl.uniform3fv(u.uBlob, p.blobs.flat());
  };
  setPalette(opts.palette || DEFAULT_PALETTE);

  const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
  let meta = new WeakMap(); // element -> { radius, ctx }

  let dpr = 1;
  const resize = () => {
    const w = innerWidth;
    const h = innerHeight;
    // Cap resolution so big / retina screens stay smooth.
    dpr = Math.min(devicePixelRatio || 1, maxDpr, Math.sqrt(maxPixels / (w * h)));
    canvas.width = Math.round(w * dpr);
    canvas.height = Math.round(h * dpr);
    meta = new WeakMap(); // radii can change at breakpoints
  };
  resize();
  addEventListener('resize', resize);

  const mouse = { x: -1e4, y: -1e4, tx: -1e4, ty: -1e4 };
  const onPointer = (e) => {
    if (mouse.x < -1e3) Object.assign(mouse, { x: e.clientX, y: e.clientY });
    mouse.tx = e.clientX;
    mouse.ty = e.clientY;
  };
  addEventListener('pointermove', onPointer, { passive: true });

  const lost = (e) => {
    e.preventDefault();
    document.documentElement.classList.remove('mk-webgl-glass');
    onLost?.();
  };
  canvas.addEventListener('webglcontextlost', lost);
  document.documentElement.classList.add('mk-webgl-glass');

  let raf = 0;
  const start = performance.now();
  const frame = (now) => {
    const vw = innerWidth;
    const vh = innerHeight;
    const bufW = canvas.width;
    const bufH = canvas.height;
    // Ease the light toward the pointer so highlights glide rather than jump.
    mouse.x += (mouse.tx - mouse.x) * 0.12;
    mouse.y += (mouse.ty - mouse.y) * 0.12;

    gl.uniform2f(u.uRes, vw, vh);
    gl.uniform1f(u.uTime, reduceMotion.matches ? 0 : (now - start) / 1000);
    gl.uniform2f(u.uMouse, mouse.x, mouse.y);

    // 1) Each glass surface: render into the bottom-left of the buffer, copy into its own canvas.
    gl.uniform1i(u.uMode, 1);
    for (const surface of document.querySelectorAll(selector)) {
      const el = surface.parentElement;
      const w = el.offsetWidth;
      const h = el.offsetHeight;
      if (!w || !h) continue;
      const r = el.getBoundingClientRect();
      if (r.bottom < 0 || r.top > vh || r.right < 0 || r.left > vw) continue; // off screen: keep last image
      let m = meta.get(el);
      if (!m) {
        m = { radius: parseFloat(getComputedStyle(el).borderTopLeftRadius) || 0, ctx: surface.getContext('2d') };
        meta.set(el, m);
      }
      const s = Math.min(dpr, bufW / w, bufH / h);
      const cw = Math.max(1, Math.round(w * s));
      const ch = Math.max(1, Math.round(h * s));
      if (surface.width !== cw || surface.height !== ch) {
        surface.width = cw;
        surface.height = ch;
      }
      gl.viewport(0, 0, cw, ch);
      gl.uniform1f(u.uScale, s);
      gl.uniform1f(u.uRegionH, ch);
      gl.uniform2f(u.uSize, w, h);
      gl.uniform4f(u.uRect, r.left, r.top, r.width, r.height);
      gl.uniform1f(u.uRadius, m.radius);
      gl.uniform4fv(u.uTint, parseTint(el)); // every frame: tint can follow state
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      m.ctx.clearRect(0, 0, cw, ch);
      m.ctx.drawImage(canvas, 0, bufH - ch, cw, ch, 0, 0, cw, ch);
    }

    // 2) Backdrop last: this is what the fixed canvas presents.
    gl.uniform1i(u.uMode, 0);
    gl.viewport(0, 0, bufW, bufH);
    gl.uniform1f(u.uScale, dpr);
    gl.uniform1f(u.uRegionH, bufH);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    raf = requestAnimationFrame(frame);
  };
  raf = requestAnimationFrame(frame);

  return {
    setPalette,
    /** Re-read corner radii (call after layout changes that alter border-radius). */
    refresh: () => {
      meta = new WeakMap();
    },
    destroy() {
      // The context is kept (not force-lost) so React StrictMode can remount on the same canvas.
      cancelAnimationFrame(raf);
      removeEventListener('resize', resize);
      removeEventListener('pointermove', onPointer);
      canvas.removeEventListener('webglcontextlost', lost);
      document.documentElement.classList.remove('mk-webgl-glass');
      gl.deleteBuffer(buf);
      gl.deleteProgram(prog);
      gl.deleteShader(vs);
      gl.deleteShader(fs);
    },
  };
}
