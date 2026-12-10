/**
 * morphkit: framework-free runtime.
 *
 *   import 'morphkit/css';
 *   import { applyMorph, interact } from 'morphkit';
 *   applyMorph(document.documentElement, { morph: 'neu', scheme: 'auto' });
 *   const stop = interact();          // pointer light / tilt for the morphs that use it
 *
 * Everything visual lives in CSS; this file only describes the morphs, sets the two attributes,
 * remembers the choice, and feeds pointer position into CSS custom properties.
 */

/** @typedef {'light' | 'dark' | 'auto'} Scheme */
/** @typedef {{ morph: string, scheme: Scheme }} MorphState */

/**
 * The 20 morphs, in the order of the reference chart (long-form guidance: morphkit/meta).
 * - pointer: 'local' = per-element light/tilt (--mk-lx/--mk-ly), 'global' = viewport angle
 *   (--mk-px/--mk-py), null = none. interact() only listens when the active morph needs it.
 * - engine: optional WebGL engine that upgrades the morph (see morphkit/liquid-glass).
 * - swatch: three colours for pickers [page, surface, accent], light scheme.
 */
export const MORPHS = [
  {id: 'skeuo', no: 1, name: 'Skeuomorphism', tagline: 'Real-world textures and details', pointer: null, swatch: ['#cfc6b6','#f3ecdf','#2d77e0']},
  {id: 'neu', no: 2, name: 'Neumorphism', tagline: 'Soft, extruded shadows', pointer: null, swatch: ['#e3e8ef','#e3e8ef','#4f6ef7']},
  {id: 'glass', no: 3, name: 'Glassmorphism', tagline: 'Frosted transparent panes', pointer: null, swatch: ['#c9b8ff','rgba(255,255,255,.5)','#6a3df5']},
  {id: 'clay', no: 4, name: 'Claymorphism', tagline: 'Soft 3D clay, playful and warm', pointer: null, swatch: ['#efeafd','#f4f0ff','#7c5cff']},
  {id: 'paper', no: 5, name: 'Paper', tagline: 'Paper layers, shadows and folds', pointer: null, swatch: ['#ddd5c4','#fffdf6','#c2462b']},
  {id: 'liquid', no: 6, name: 'Liquid', tagline: 'Fluid glass and springy motion', pointer: 'local', swatch: ['#efeafd','rgba(255,255,255,.4)','#6f4cff'], engine: 'liquid-glass'},
  {id: 'aurora', no: 7, name: 'Aurora', tagline: 'Northern-lights glow', pointer: null, swatch: ['#071224','#0b1424','#3cf0c0']},
  {id: 'metal', no: 8, name: 'Metallic', tagline: 'Metal textures and reflections', pointer: 'local', swatch: ['#cfd3d8','#e3e6ea','#2a6fc4']},
  {id: '3d', no: 9, name: '3D', tagline: 'Strong depth and perspective', pointer: 'local', swatch: ['#e3e6fb','#ffffff','#5b4bff']},
  {id: 'gradient', no: 10, name: 'Gradient', tagline: 'Smooth colour gradients', pointer: null, swatch: ['#fbf9ff','#ffffff','#6c4dff']},
  {id: 'crystal', no: 11, name: 'Crystal', tagline: 'Clear surfaces, refraction, glossy highlights', pointer: 'local', swatch: ['#eef5ff','rgba(255,255,255,.3)','#2a64ff']},
  {id: 'plastic', no: 12, name: 'Plastic', tagline: 'Shiny, smooth, vibrant', pointer: 'local', swatch: ['#eef2fb','#ffffff','#ff2d55']},
  {id: 'fabric', no: 13, name: 'Fabric', tagline: 'Fabric textures and stitches, cozy', pointer: null, swatch: ['#e6ddcc','#f4ede0','#3d5e91']},
  {id: 'wood', no: 14, name: 'Wood', tagline: 'Wood grain, warm and natural', pointer: null, swatch: ['#6b4426','#e2c497','#2f6b3a']},
  {id: 'organic', no: 15, name: 'Organic', tagline: 'Nature-inspired shapes and colours', pointer: null, swatch: ['#f2ece0','#fbf8f1','#4f7a3a']},
  {id: 'frosted', no: 16, name: 'Frosted glass', tagline: 'Heavily blurred, soft transparency', pointer: null, swatch: ['#dfe7f3','rgba(255,255,255,.6)','#3a6df0']},
  {id: 'holo', no: 17, name: 'Holographic', tagline: 'Iridescent, shifting colours', pointer: 'global', swatch: ['#f1f0f7','#ffffff','#7c4dff']},
  {id: 'bento', no: 18, name: 'Bento', tagline: 'Card grid, rounded corners', pointer: null, swatch: ['#f2f2f5','#ffffff','#5e5ce6']},
  {id: 'blob', no: 19, name: 'Blob', tagline: 'Organic blob shapes, asymmetry', pointer: null, swatch: ['#f6f0ff','#ffffff','#ff3d8b']},
  {id: 'inflated', no: 20, name: 'Inflated', tagline: 'Puffy, soft shadows', pointer: null, swatch: ['#fbf0ff','#fdf3ff','#a63df0']},
];

export const MORPH_IDS = MORPHS.map((m) => m.id);
export const SCHEMES = /** @type {const} */ (['light', 'dark', 'auto']);
export const DEFAULT_STATE = /** @type {MorphState} */ ({ morph: 'liquid', scheme: 'light' });
export const STORAGE_KEY = 'morphkit:theme';

/** @param {string} id */
export const getMorph = (id) => MORPHS.find((m) => m.id === id) || null;

/** Clean any input into a valid state. @returns {MorphState} */
export function normalize(input, fallback = DEFAULT_STATE) {
  const morph = MORPH_IDS.includes(input?.morph) ? input.morph : fallback.morph;
  const scheme = SCHEMES.includes(input?.scheme) ? input.scheme : fallback.scheme;
  return { morph, scheme };
}

/** Attributes to spread onto an element (React, Vue, plain DOM). */
export function morphAttrs(state) {
  const s = normalize(state);
  return { 'data-morph': s.morph, 'data-mk-scheme': s.scheme };
}

/** Theme an element (and everything inside it). */
export function applyMorph(el, state) {
  if (!el) return;
  const attrs = morphAttrs(state);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, v);
}

/** 'auto' → the OS preference right now. */
export function resolveScheme(scheme) {
  if (scheme === 'light' || scheme === 'dark') return scheme;
  return typeof matchMedia === 'function' && matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function loadState(key = STORAGE_KEY, fallback = DEFAULT_STATE) {
  try {
    return normalize(JSON.parse(localStorage.getItem(key) || 'null'), fallback);
  } catch {
    return normalize(null, fallback);
  }
}

export function saveState(state, key = STORAGE_KEY) {
  try {
    localStorage.setItem(key, JSON.stringify(normalize(state)));
  } catch {
    /* private mode / quota: the choice just isn't remembered */
  }
}

/**
 * Resolve a colour token to rgb() as the element sees it (light-dark() and var() resolved).
 * Useful for canvas / WebGL code that needs real colour values.
 */
export function resolveColor(el, token) {
  if (!el || typeof getComputedStyle !== 'function') return '';
  const probe = document.createElement('i');
  probe.style.cssText = `position:absolute;width:0;height:0;visibility:hidden;color:var(${token})`;
  el.appendChild(probe);
  const value = getComputedStyle(probe).color;
  probe.remove();
  return value;
}

/** 'rgb(1, 2, 3)' / 'rgba(…)' / 'color(srgb …)' → [r, g, b] in 0–1 */
export function rgbOf(css) {
  const n = String(css).match(/[\d.]+/g)?.map(Number) || [0, 0, 0];
  const srgb = /^color\(/.test(css);
  return n.slice(0, 3).map((v) => (srgb ? v : v / 255));
}

const LIT = '.mk-surface, .mk-raised, .mk-btn, .mk-tile, .mk-chip';

/**
 * Feed the pointer into CSS:
 *   --mk-lx / --mk-ly  on the element under the pointer (0–1 across it): light hotspots, 3D tilt
 *   --mk-px / --mk-py  on `root` (0–1 across the viewport): holographic viewing angle
 * One passive listener, throttled to one write per animation frame. Touch and pen work too.
 * Returns a cleanup function.
 *
 * @param {{ root?: HTMLElement, local?: boolean, global?: boolean, selector?: string }} [opts]
 */
export function interact({ root = document.documentElement, local = true, global = true, selector = LIT } = {}) {
  if (typeof window === 'undefined') return () => {};
  const reduce = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0;
  let last = null;
  let lit = null;
  const write = () => {
    raf = 0;
    const e = last;
    if (!e) return;
    if (global) {
      root.style.setProperty('--mk-px', (e.clientX / innerWidth).toFixed(3));
      root.style.setProperty('--mk-py', (e.clientY / innerHeight).toFixed(3));
    }
    if (local) {
      const el = e.target instanceof Element ? e.target.closest(selector) : null;
      if (lit && lit !== el) {
        lit.style.removeProperty('--mk-lx');
        lit.style.removeProperty('--mk-ly');
      }
      lit = el;
      if (el) {
        const r = el.getBoundingClientRect();
        el.style.setProperty('--mk-lx', ((e.clientX - r.left) / r.width).toFixed(3));
        el.style.setProperty('--mk-ly', ((e.clientY - r.top) / r.height).toFixed(3));
      }
    }
  };
  const onMove = (e) => {
    if (reduce.matches) return;
    last = e;
    if (!raf) raf = requestAnimationFrame(write);
  };
  const onLeave = () => {
    if (lit) {
      lit.style.removeProperty('--mk-lx');
      lit.style.removeProperty('--mk-ly');
      lit = null;
    }
  };
  window.addEventListener('pointermove', onMove, { passive: true });
  document.addEventListener('pointerleave', onLeave);
  return () => {
    cancelAnimationFrame(raf);
    window.removeEventListener('pointermove', onMove);
    document.removeEventListener('pointerleave', onLeave);
    onLeave();
    root.style.removeProperty('--mk-px');
    root.style.removeProperty('--mk-py');
  };
}

/** interact() with only what `morph` needs (or nothing). Returns a cleanup function. */
export function interactFor(morph, opts = {}) {
  const need = getMorph(morph)?.pointer;
  if (!need) return () => {};
  return interact({ ...opts, local: need === 'local', global: need === 'global' });
}
