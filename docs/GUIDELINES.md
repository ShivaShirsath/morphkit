# morphkit guidelines

Follow these rules and any app can adopt morphkit, swap morphs at runtime, and stay accessible.

## 1. The five rules

1. **Use with purpose.** Choose one morph for the product, and switch only when a user asks (a style picker), not per screen.
2. **Balance style and usability.** Morph effects belong on containers and controls, never on body text. Keep paragraphs on
   `.mk-surface` / `.mk-card`, not on textures or foil.
3. **Consistency.** Never hard-code colours, shadows or radii in app CSS. Read tokens (`var(--mk-accent)`,
   `var(--mk-divider)`, `var(--mk-radius-m)` …) so every morph and both schemes stay coherent.
4. **Test in light and dark.** Every morph defines both schemes. Check your screens with `data-mk-scheme="light"`,
   `"dark"` and `"auto"`, and with the OS set to high contrast and reduced motion.
5. **One primary per view.** `.mk-btn--primary` carries the morph's strongest effect (gloss, glow, foil). More than
   one per area dilutes it.

## 2. Setting up an app

```text
<html>                               ← keep the root neutral if parts of the site must stay unthemed
  <div class="mk-app" data-morph="…" data-mk-scheme="…">   ← page root: backdrop + text colour
    <header class="mk-surface">…</header>
    <main> <section class="mk-surface"> … .mk-card / .mk-btn / .mk-input … </section> </main>
```

- Put `.mk-app` on the page root. It paints the morph's page backdrop on `::before` / `::after`, so don't use those
  pseudo-elements on that element yourself.
- Surfaces hold content, cards sit on surfaces, and controls sit on either. Don't nest surfaces more than two deep.
- Use `.mk-stage` (contained backdrop) for previews, swatches and embedded widgets.
- Call `interactFor(morph)` (or `useMorph()` in React) so pointer-lit morphs get their light. It's one passive,
  rAF-throttled listener, attached only when the active morph needs it.
- Persist the choice with `saveState` / `loadState` (or `useMorph({ storageKey })`). The `normalize()` helper
  makes stored values safe.

## 3. Layering and overrides

| Layer | Contains | You can… |
|---|---|---|
| `mk.base` | token defaults, scheme switching, textures | reset tokens on your own scope |
| `mk.morphs` | the 20 morphs (token assignments only) | add your own morph here |
| `mk.components` | `.mk-*` classes | restyle with plain unlayered CSS |
| `mk.effects` | selector-based extras (fold, tilt, engine, a11y) | opt out with `.mk-no-fold`, etc. |

Unlayered CSS beats all four layers, so **never use `!important` to override morphkit**.

## 4. Accessibility checklist

- Text on any surface must stay readable: `--mk-text` on `--mk-surface-bg` is tuned to WCAG AA in every morph. If you
  set a custom accent, check `--mk-on-accent` against it.
- Neumorphism and Glassmorphism are the low-contrast morphs. Keep labels visible, don't use colour alone to show state,
  and keep the accent primary.
- Focus rings come from `--mk-focus`. Never remove `outline` on focusable elements.
- Under `prefers-reduced-motion`, page effects, morphing, glints and spring scaling stop automatically.
- Under `prefers-contrast: more`, translucent surfaces become solid, secondary text matches primary, and borders appear.
- Under `forced-colors`, controls fall back to system colours.
- `.mk-toggle` uses a real checkbox with `role="switch"` (React `Toggle` sets it). Give it a visible label.
- `.mk-dialog` is a native `<dialog>`, so focus trapping, Esc and inertness come from the browser.

## 5. Performance

| Cost | Morphs | Why | Advice |
|---|---|---|---|
| high | glass, frosted, liquid | `backdrop-filter` re-samples what is behind every frame | ≤ 6 large blurred surfaces on screen; avoid blurred surfaces inside scrolling lists |
| medium | aurora, gradient, holo, crystal, 3d | large animated or blurred page layers | the animation is transform-only (compositor); fine on most devices |
| low | everything else | static shadows and textures | nothing to watch |

- Textures are inline SVG filters, rasterised once and cached, so they cost nothing per frame.
- Use `content-visibility: auto` on long galleries of themed blocks.
- The WebGL engine caps its resolution (1.5× DPR, about 2.4 MP) and skips off-screen elements.

## 6. Per-morph guidance

| Morph | Best for | Avoid | Notes |
|---|---|---|---|
| Skeuomorphism | tactile tools, music, kiosks | dense tables | keep body text unshadowed |
| Neumorphism | few-control dashboards, remotes | busy forms | lowest contrast; keep the accent primary |
| Glassmorphism | HUDs, landing pages, players | plain white pages (nothing to blur) | needs a colourful backdrop |
| Claymorphism | consumer, kids, onboarding | finance, enterprise | big radii eat space; use `--sm` buttons in tight areas |
| Paper | writing, docs, editorial | real-time UIs | add `.mk-no-fold` to small surfaces |
| Liquid | modern consumer, media | low-power kiosks | WebGL optional; the CSS fallback is solid |
| Aurora | night mode, streaming, AI | print-like content | dark-first; light is "polar dawn" |
| Metallic | pro audio, hardware, tools | soft lifestyle brands | needs `interact()` for the moving reflection |
| 3D | games, playful marketing | dense admin | tilt is hover-only |
| Gradient | SaaS marketing, creators | strict single-colour brands | keep body text solid |
| Crystal | premium cards, wallets | text-heavy pages | short, bold text on crystal |
| Plastic | kids, casual games | formal tools | primary is red by default; retune `--mk-primary-bg` |
| Fabric | home, crafts, cozy games | technical tools | stitches use `outline`, so focus rings replace them while focused |
| Wood | food, craft, outdoor | futuristic brands | |
| Organic | wellness, sustainability | dense data | asymmetric radii never clip content |
| Frosted glass | calm apps over imagery | many stacked panels on low-end devices | denser than Glassmorphism, so more readable |
| Holographic | collectibles, launches | everyday productivity at full strength | foil is reserved for controls |
| Bento | dashboards, product pages | deeply nested forms | the most accessible morph; use `.mk-bento` |
| Blob | playful brands, communities | strict alignment grids | morphing stops with reduced motion |
| Inflated | fun consumer, stickers | formal tools | multi-line inputs aren't pills |

## 7. Token reference

Every morph assigns these. Colours are written with `light-dark()`.

| Group | Tokens |
|---|---|
| Type | `--mk-font` `--mk-font-display` `--mk-font-mono` `--mk-heading-weight` `--mk-heading-tracking` `--mk-heading-fill` `--mk-heading-color` `--mk-text-shadow` |
| Colour | `--mk-text` `--mk-text-2` `--mk-accent` `--mk-accent-2` `--mk-on-accent` `--mk-accent-soft` `--mk-success` `--mk-warn` `--mk-danger` `--mk-focus` `--mk-divider` `--mk-selection` |
| Page | `--mk-page` `--mk-page-anim` `--mk-page-fx` `--mk-page-fx-inset` `--mk-page-fx-radius` `--mk-page-fx-blend` `--mk-page-fx-opacity` `--mk-page-fx-filter` `--mk-page-fx-transform` `--mk-page-fx-mask` `--mk-page-fx-anim` |
| Shape | `--mk-radius-s` `--mk-radius-m` `--mk-radius-l` `--mk-gap` |
| Surface | `--mk-surface-bg` `-texture` `-blend` `-border` `-shadow` `-filter` `-radius` `-outline` `-outline-offset` `-anim` `-fallback` `-spec` `-spec-size` |
| Card | `--mk-card-bg` `-texture` `-border` `-shadow` `-radius` `-outline` `-outline-offset` |
| Raised | `--mk-raised-bg` `-texture` `-blend` `-border` `-shadow` `-shadow-hover` `-shadow-active` `-transform-hover` `-transform-active` `-radius` `-radius-hover` `-filter` `-outline` `-outline-offset` `-text` `-text-shadow` `-anim` `-anim-hover` `-ease` `-spec` `-spec-size` |
| Primary | `--mk-primary-bg` `-texture` `-blend` `-border` `-shadow` `-shadow-hover` `-shadow-active` `-text` `-text-shadow` |
| Inset | `--mk-inset-bg` `-texture` `-border` `-shadow` `-radius` `-filter` `-text` |
| Toggle | `--mk-toggle-track` `-track-shadow` `-track-border` `-on` `-on-shadow` `-knob` `-knob-shadow` `-knob-radius` |
| Light | `--mk-spec-x` `--mk-spec-y` `--mk-sweep-color` `--mk-tilt` (pointer input: `--mk-lx` `--mk-ly` per element, `--mk-px` `--mk-py` on the root) |
| Motion | `--mk-ease` `--mk-ease-spring` `--mk-dur` `--mk-dur-slow` |
| Engine | `--mk-gl-base` `--mk-gl-1` … `--mk-gl-6` |

**Rule for authors:** a token that must react to something per element (pointer position, an animated value) can't
reference it directly. A `var()` inside a custom property is resolved where the token is declared, which is the theme root.
That is why pointer light goes through `--mk-surface-spec` / `--mk-raised-spec` and the components build the gradient on
each element.

## 8. Writing a morph

```css
@layer mk.morphs {
  [data-morph='mine'] {
    --mk-text: light-dark(#1d1d1f, #f5f5f7);
    --mk-accent: light-dark(#0a7cff, #4da3ff);
    --mk-page: light-dark(#f4f4f6, #0b0b0d);
    --mk-surface-bg: light-dark(#fff, #18181b);
    /* …any tokens you need; the rest fall back to the defaults */
  }
}
```

1. Start from the defaults: anything you don't set keeps the calm flat look.
2. Write colours as `light-dark(light, dark)`. Non-colour values that differ by scheme need a
   `[data-mk-scheme='dark']` block plus an `@media (prefers-color-scheme: dark)` block (see `paper.css`).
3. Put selector-based extras in `@layer mk.effects` and scope them to `[data-morph='mine']`.
4. Add an entry to `MORPHS` (and `MORPH_DETAILS` in `meta.js`) if it should appear in pickers.
