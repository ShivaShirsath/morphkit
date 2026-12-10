# morphkit

**20 material styles behind one token contract.** Switch a whole UI from skeuomorphism to neumorphism,
glass, clay, paper, liquid, aurora, metal, 3D, gradient, crystal, plastic, fabric, wood, organic,
frosted glass, holographic, bento, blob or inflated with **one attribute**, in **light and dark**.

```html
<main class="mk-app" data-morph="neu" data-mk-scheme="auto">
  <section class="mk-surface">
    <input class="mk-input" placeholder="Name" />
    <button class="mk-btn mk-btn--primary">Save</button>
  </section>
</main>
```

![The same markup rendered as Neumorphism, Glassmorphism, Paper and dark Metallic](media/hello.webp)

- **Lightweight.** About 6.7 KB gzip for the core, about 1 KB per morph, 20 KB for everything. Zero dependencies; React is optional.
- **Realistic.** Procedural textures (paper fibres, leather, wood grain, brushed metal, weave, felt), lit with
  SVG lighting filters, plus stitches, folds, screws, facets, foil and pointer-following highlights. No images to download.
- **Complete.** Covers every native control: buttons, inputs, select, textarea, checkbox, radio, range, progress, meter,
  details, dialog, popover, table, fieldset, code, kbd, links, tooltips, avatars, spinners and skeletons.
  There is a classless mode for plain HTML.
- **Safe to adopt.** Everything lives in cascade layers, so your own CSS always wins without `!important`.
- **Accessible.** Supports `prefers-reduced-motion`, `prefers-contrast`, `forced-colors`, print styles,
  visible focus rings, and solid fallbacks where `backdrop-filter` is unsupported.

---

## Examples

Every specimen below uses identical markup. Only `data-morph` (and `data-mk-scheme`) changes.

| Light | Dark |
|---|---|
| ![All 20 morphs in light mode](media/gallery-light.webp) | ![All 20 morphs in dark mode](media/gallery-dark.webp) |

Both pages are in [`examples/`](examples/) and ship with the package:

- [`examples/hello.html`](examples/hello.html): the snippet above in four morphs. Plain HTML with no JavaScript; open the file directly.
- [`examples/index.html`](examples/index.html): the full gallery above, with pointer light. Serve the package folder over HTTP
  (`npx serve .`), open `/examples/` and add `?scheme=dark` or `?scheme=both`. The specimen markup is a readable
  `<template>`, so you can copy it as-is.

## Install

The package is published to GitHub Packages, which needs a token even for installs. See
[docs/PUBLISHING.md](docs/PUBLISHING.md).

```ini
# .npmrc in your project
@shivashirsath:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${NPM_TOKEN}
```

```bash
export NPM_TOKEN=…          # classic token with read:packages
npm install @shivashirsath/morphkit
```

## Use

### 1. Import the CSS

```js
import '@shivashirsath/morphkit/css';            // everything (core + 20 morphs + picker)
```

For smaller bundles, import the core plus only the morphs you ship:

```js
import '@shivashirsath/morphkit/core.css';
import '@shivashirsath/morphkit/morphs/neu.css';
import '@shivashirsath/morphkit/morphs/glass.css';
```

Plain `<link>` tags work too: after `npm run build`, `dist/*.min.css` are standalone files.

### 2. Pick a morph

Set `data-morph` (and optionally `data-mk-scheme="light|dark|auto"`) on any element. Everything inside follows,
and scopes nest, so a dark Aurora card inside a light Paper page just works.

```js
import { applyMorph, interactFor } from '@shivashirsath/morphkit';

applyMorph(document.documentElement, { morph: 'metal', scheme: 'auto' });
const stop = interactFor('metal'); // pointer light for morphs that use it (metal, plastic, crystal, 3D, liquid, holo)
```

### 3. Use the classes (or plain HTML)

| Class | What it is |
|---|---|
| `.mk-app` / `.mk-stage` | page root with the morph's backdrop (fixed / contained) |
| `.mk-surface` | panel, sheet, dialog body |
| `.mk-card` | item that sits on a surface (list row, nested card) |
| `.mk-btn` (+ `--primary --sm --lg --block --icon`, `.is-busy`) | button |
| `.mk-tile` · `.mk-chip` · `.mk-raised` · `.mk-badge` | big square button · pill · static raised element · count/label |
| `.mk-input` (+ `--code --color`) | input, select, textarea, file input |
| `.mk-check` · `.mk-option` | checkbox / radio · checkbox with label |
| `.mk-toggle` > `input` + `.mk-toggle__track` > `.mk-toggle__thumb` | switch |
| `.mk-range` · `.mk-progress` | slider · progress / meter |
| `.mk-tabs` > `.mk-tab[aria-pressed]` | segmented control |
| `.mk-field` · `.mk-fieldset` | label + control · grouped fields |
| `.mk-alert` (+ `--info --success --warn --danger`) | inline message |
| `.mk-details` · `.mk-dialog` · `.mk-menu` + `.mk-menu-item` · `[data-mk-tip]` | accordion · `<dialog>` · popover menu · tooltip |
| `.mk-table` · `.mk-list` · `.mk-code` · `.mk-kbd` · `.mk-link` · `.mk-avatar` | content |
| `.mk-spinner` · `.mk-skeleton` | loading |
| `.mk-heading` · `.mk-muted` · `.mk-divider` | type helpers |
| `.mk-bento` + `.mk-span-2` / `.mk-span-row-2` | bento grid |

**Classless:** add `import '@shivashirsath/morphkit/native.css'` and put `.mk-native` on a container.
Plain `<button>`, `<input>`, `<select>`, `<details>`, `<dialog>`, `<table>` and so on are then styled. It has zero
specificity, so any class still wins.

### React

```jsx
import '@shivashirsath/morphkit/css';
import { useMorph, MorphPicker, Surface, Button, Field, Input, Toggle, Dialog } from '@shivashirsath/morphkit/react';

export default function App() {
  const theme = useMorph();                 // remembered in localStorage, pointer light wired up
  return (
    <div className="mk-app" {...theme.attrs}>
      <Surface>
        <Field label="Name"><Input /></Field>
        <Toggle label="Notifications" defaultChecked />
        <Button primary>Save</Button>
      </Surface>
      <MorphPicker value={theme} onChange={theme.set} />
    </div>
  );
}
```

The components are one-line wrappers around native elements: every prop and ref is forwarded, and `as` changes the element.
They are `App Stage Surface Card Raised Inset Bento Divider Heading Button Tile Chip Link Input Textarea Select
Checkbox Radio Option Range Progress Meter Fieldset Field Toggle Tabs Alert Badge Spinner Skeleton Table List
Code Kbd Avatar Details Dialog Menu MenuItem`, plus `useMorph`, `useMorphInteractions` and `MorphPicker`.

### Liquid glass (optional WebGL)

```js
import { createLiquidGlass, fromTokens } from '@shivashirsath/morphkit/liquid-glass';
const engine = createLiquidGlass(canvas, { palette: fromTokens(appRoot) }); // null without WebGL → CSS fallback
```

Put `<canvas class="mk-glass-canvas">` inside the `.mk-app` root. Give each glass element `data-glass` and a first child
`<canvas class="mk-glass-surface">`. The engine adds real refraction, a lensing bevel, chromatic dispersion and a pointer-lit rim.

## The 20 morphs

| # | `data-morph` | Name | Character |
|---|---|---|---|
| 01 | `skeuo` | Skeuomorphism | stitched leather, glossy moulded buttons, letterpress text |
| 02 | `neu` | Neumorphism | one material, paired light/shadow, pressed insets |
| 03 | `glass` | Glassmorphism | frosted panes over a vivid moving backdrop |
| 04 | `clay` | Claymorphism | thick pastel clay, squishy presses |
| 05 | `paper` | Paper | fibrous stacked sheets, dog-ear fold, written-on inputs |
| 06 | `liquid` | Liquid | refractive glass, spring motion, optional WebGL engine |
| 07 | `aurora` | Aurora | northern-light curtains over a star field |
| 08 | `metal` | Metallic | brushed aluminium / gunmetal, screws, moving reflection |
| 09 | `3d` | 3D | extruded slabs, press-down buttons, pointer tilt, grid floor |
| 10 | `gradient` | Gradient | mesh page, gradient borders and text |
| 11 | `crystal` | Crystal | clear cut glass, facets, prismatic edges, glint sweep |
| 12 | `plastic` | Plastic | hard gloss band, hotspot, candy colours |
| 13 | `fabric` | Fabric | linen / denim weave, running stitches, sewing-button toggle |
| 14 | `wood` | Wood | grain, plank seams, carved inputs |
| 15 | `organic` | Organic | earthy palette, leaf corners, pebble buttons |
| 16 | `frosted` | Frosted glass | 40 px blur, frost grain, milky fill |
| 17 | `holo` | Holographic | pointer-driven iridescent foil, sparkle |
| 18 | `bento` | Bento | flat rounded cards, tints, strong type |
| 19 | `blob` | Blob | asymmetric, constantly morphing shapes |
| 20 | `inflated` | Inflated | puffy balloons, squash and stretch |

Each morph's use cases, what to avoid, accessibility notes and GPU cost are in `@shivashirsath/morphkit/meta`
and in [docs/GUIDELINES.md](docs/GUIDELINES.md).

## Customise

Override any token (unlayered CSS always wins):

```css
[data-morph='neu'] { --mk-accent: #e4572e; }   /* one morph */
.my-app { --mk-radius-l: 12px; }                /* every morph inside .my-app */
```

To make your own morph, set the tokens under `[data-morph='mine']` inside `@layer mk.morphs`. The full contract
is in [docs/GUIDELINES.md](docs/GUIDELINES.md#token-reference).

## Browser support

Chrome / Edge 123+, Safari 17.5+ and Firefox 120+. These are the first versions with `light-dark()`, cascade layers and `@property`.
**Vite users:** set `build.cssTarget: ['chrome123', 'edge123', 'firefox120', 'safari17.5']` so Lightning CSS keeps
`light-dark()` native instead of polyfilling it.

## Build

```bash
npm run build   # regenerates src/native.css, writes dist/*.min.css, prints raw + gzip sizes
```

MIT
