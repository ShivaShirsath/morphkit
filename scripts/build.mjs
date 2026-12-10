// morphkit build: zero dependencies (Node ≥ 18).
//   1. generates src/native.css (classless HTML) from the component rules in src/components.css
//   2. bundles each CSS entry (inlines relative @imports) and minifies it into dist/
//   3. copies the JS modules to dist/ and prints raw + gzip sizes
import { mkdirSync, readFileSync, readdirSync, writeFileSync, copyFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSync } from 'node:zlib';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const src = join(root, 'src');
const dist = join(root, 'dist');
mkdirSync(join(dist, 'morphs'), { recursive: true });

/* ---------- 1. native.css ---------- */
// Component class → the native elements it stands for. A selector that starts with the class is
// re-emitted for those elements inside .mk-native, wrapped in :where() so it has zero specificity.
const INPUT_TYPES = "input:not([type='checkbox'], [type='radio'], [type='range'], [type='button'], [type='submit'], [type='reset'], [type='hidden'], [type='image'])";
const NATIVE = {
  'mk-btn': "button, input[type='button'], input[type='submit'], input[type='reset']",
  'mk-btn--primary': "button[type='submit'], input[type='submit']",
  'mk-input': `${INPUT_TYPES}, select, textarea`,
  'mk-input--code': 'textarea.code',
  'mk-input--color': "input[type='color']",
  'mk-check': "input[type='checkbox'], input[type='radio']",
  'mk-range': "input[type='range']",
  'mk-progress': 'progress, meter',
  'mk-details': 'details',
  'mk-dialog': 'dialog',
  'mk-menu': '[popover]',
  'mk-table': 'table',
  'mk-fieldset': 'fieldset',
  'mk-code': 'code, pre',
  'mk-kbd': 'kbd',
  'mk-link': 'a[href]',
  'mk-divider': 'hr',
  'mk-heading': 'h1, h2, h3, h4',
};

// Split on commas that are not inside parentheses / brackets / quotes.
function splitTop(s, sep = ',') {
  const out = [];
  let depth = 0;
  let quote = '';
  let cur = '';
  for (const ch of s) {
    if (quote) {
      if (ch === quote) quote = '';
    } else if (ch === '"' || ch === "'") quote = ch;
    else if (ch === '(' || ch === '[') depth++;
    else if (ch === ')' || ch === ']') depth--;
    else if (ch === sep && depth === 0) {
      out.push(cur.trim());
      cur = '';
      continue;
    }
    cur += ch;
  }
  if (cur.trim()) out.push(cur.trim());
  return out;
}

// ":is(.a, .b):hover" → [".a:hover", ".b:hover"]
function expand(sel) {
  const m = /^:is\((.*?)\)(.*)$/.exec(sel);
  if (!m) return [sel];
  let depth = 0;
  let end = -1;
  for (let i = 4; i < sel.length; i++) {
    if (sel[i] === '(') depth++;
    if (sel[i] === ')') {
      if (depth === 0) {
        end = i;
        break;
      }
      depth--;
    }
  }
  return splitTop(sel.slice(4, end)).flatMap((part) => expand(part + sel.slice(end + 1)));
}

function nativeSelector(sel) {
  const m = /^([a-z]*)\.(mk-[\w-]+)((?:[:[][^\s>+~]*)?)(.*)$/.exec(sel);
  if (!m || !NATIVE[m[2]]) return null;
  const [, tag, cls, compound, rest] = m;
  // mk-btn--primary etc. only as a standalone class (e.g. ".mk-btn--primary:hover")
  let els = NATIVE[cls];
  if (tag) {
    const keep = splitTop(els).filter((e) => e === tag || e.startsWith(`${tag}:`) || e.startsWith(`${tag}[`) || e.startsWith(`${tag}.`));
    if (!keep.length) return null;
    els = keep.join(', ');
  }
  // compound classes like .mk-btn.mk-btn--sm can't be expressed natively
  if (/^\.mk-/.test(compound)) return null;
  return `:where(.mk-native :is(${els}))${compound}${rest}`;
}

// Minimal block parser: returns [{ prelude, body }] where body is a string or nested blocks.
function parseBlocks(css) {
  const out = [];
  let i = 0;
  while (i < css.length) {
    const open = css.indexOf('{', i);
    if (open < 0) break;
    const prelude = css.slice(i, open).trim();
    let depth = 1;
    let j = open + 1;
    let quote = '';
    for (; j < css.length && depth; j++) {
      const ch = css[j];
      if (quote) {
        if (ch === quote) quote = '';
      } else if (ch === '"' || ch === "'") quote = ch;
      else if (ch === '{') depth++;
      else if (ch === '}') depth--;
    }
    const inner = css.slice(open + 1, j - 1);
    out.push({ prelude, body: /^@(layer|media|supports|container|scope)/.test(prelude) ? parseBlocks(inner) : inner.trim() });
    i = j;
  }
  return out;
}

const stripComments = (css) => css.replace(/\/\*[\s\S]*?\*\//g, '');

function emitNative(blocks, indent = '') {
  let out = '';
  for (const b of blocks) {
    if (Array.isArray(b.body)) {
      const inner = emitNative(b.body, `${indent}  `);
      if (inner.trim()) out += `${indent}${b.prelude} {\n${inner}${indent}}\n`;
      continue;
    }
    if (b.prelude.startsWith('@')) continue;
    const sels = splitTop(b.prelude).flatMap(expand).map(nativeSelector).filter(Boolean);
    if (sels.length) out += `${indent}${[...new Set(sels)].join(',\n' + indent)} {\n${indent}  ${b.body.replace(/\n\s*/g, `\n${indent}  `)}\n${indent}}\n`;
  }
  return out;
}

const components = stripComments(readFileSync(join(src, 'components.css'), 'utf8'));
const nativeCss = `/*
 * morphkit · native (GENERATED by scripts/build.mjs from components.css; do not edit)
 * Classless mode: plain HTML inside .mk-native picks up the component styles.
 *   <main class="mk-app mk-native" data-morph="paper"> <button>…</button> <input> … </main>
 * Every selector is wrapped in :where(), so any class you add still wins.
 */
@layer mk.components {
  :where(.mk-native) {
    color: var(--mk-text);
    font-family: var(--mk-font);
  }
  :where(.mk-native) :where(button, input, select, textarea) {
    box-sizing: border-box;
  }
  :where(.mk-native pre) code {
    padding: 0;
    background: none;
  }
}
${emitNative(parseBlocks(components))}`;
writeFileSync(join(src, 'native.css'), nativeCss);

/* ---------- 2. bundle + minify CSS ---------- */
function bundle(file, seen = new Set()) {
  if (seen.has(file)) return '';
  seen.add(file);
  return readFileSync(file, 'utf8').replace(/@import\s+['"](\.[^'"]+)['"]\s*;/g, (_, rel) => bundle(resolve(dirname(file), rel), seen));
}

function minify(css) {
  css = stripComments(css);
  let out = '';
  let quote = '';
  let space = false;
  for (let i = 0; i < css.length; i++) {
    const ch = css[i];
    if (quote) {
      out += ch;
      if (ch === quote) quote = '';
      continue;
    }
    if (ch === '"' || ch === "'") {
      if (space && out && !/[{};,(]$/.test(out)) out += ' ';
      space = false;
      quote = ch;
      out += ch;
      continue;
    }
    if (/\s/.test(ch)) {
      space = true;
      continue;
    }
    if (space && out && !/[{};,>(]$/.test(out) && !/[{};,>)]/.test(ch)) out += ' ';
    space = false;
    out += ch;
  }
  return out.replace(/;}/g, '}').replace(/:\s+/g, ':').trim();
}

const entries = [
  ['morphkit.css', 'morphkit.css'],
  ['core.css', 'core.css'],
  ['native.css', 'native.css'],
  ['picker.css', 'picker.css'],
  ...readdirSync(join(src, 'morphs')).map((f) => [`morphs/${f}`, `morphs/${f}`]),
];
const rows = [];
for (const [from, to] of entries) {
  const min = minify(bundle(join(src, from)));
  writeFileSync(join(dist, to.replace(/\.css$/, '.min.css')), min);
  rows.push([to.replace(/\.css$/, '.min.css'), min.length, gzipSync(min).length]);
}

/* ---------- 3. JS ---------- */
for (const f of ['index.js', 'react.js', 'liquid-glass.js', 'meta.js']) {
  copyFileSync(join(src, f), join(dist, f));
  const code = readFileSync(join(src, f));
  rows.push([f, code.length, gzipSync(code).length]);
}

const kb = (n) => `${(n / 1024).toFixed(1)} KB`;
const w = Math.max(...rows.map((r) => r[0].length));
console.log(`${'file'.padEnd(w)}   ${'raw'.padStart(9)}   ${'gzip'.padStart(9)}`);
for (const [f, raw, gz] of rows) console.log(`${f.padEnd(w)}   ${kb(raw).padStart(9)}   ${kb(gz).padStart(9)}`);
