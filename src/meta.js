/**
 * morphkit/meta: long-form guidance for each morph (for docs, galleries and design reviews).
 * Kept out of the runtime so `import { applyMorph } from 'morphkit'` stays tiny.
 *   cost: GPU cost on large surfaces (backdrop blur, big animated layers): low | medium | high
 */
export const MORPH_DETAILS = {
  "skeuo": {
    "description": "Stitched leather, letterpress text and glossy moulded buttons, the way physical objects look.",
    "traits": [
      "leather relief texture",
      "running stitch",
      "split-gloss buttons",
      "engraved text"
    ],
    "bestFor": [
      "nostalgic or tactile products",
      "music and creative tools",
      "kiosks and controls"
    ],
    "avoid": [
      "dense data tables",
      "minimal brands"
    ],
    "a11y": "Good contrast; text shadows are subtle. Keep body text plain.",
    "cost": "low"
  },
  "neu": {
    "description": "Controls pushed out of (or pressed into) one continuous material with paired light and shadow.",
    "traits": [
      "monochrome base",
      "dual shadows",
      "inset pressed states",
      "convex faces"
    ],
    "bestFor": [
      "dashboards with few controls",
      "smart-home and media remotes",
      "settings screens"
    ],
    "avoid": [
      "busy forms",
      "low-vision audiences without the accent primary"
    ],
    "a11y": "Weakest contrast of all morphs. morphkit adds an accent primary and a focus ring; keep labels on controls.",
    "cost": "low"
  },
  "glass": {
    "description": "Translucent panels with backdrop blur and a light border floating over a vivid backdrop.",
    "traits": [
      "backdrop blur 18px",
      "vibrancy",
      "1px light border",
      "animated colour backdrop"
    ],
    "bestFor": [
      "overlays and HUDs",
      "landing pages",
      "media players"
    ],
    "avoid": [
      "plain white backgrounds (nothing to blur)",
      "long reading"
    ],
    "a11y": "Contrast depends on what is behind. Has a solid fallback for prefers-contrast and old browsers.",
    "cost": "high"
  },
  "clay": {
    "description": "Thick, rounded pastel shapes with inner highlights and a soft floating shadow.",
    "traits": [
      "outer + two inner shadows",
      "very round corners",
      "pastels",
      "squishy presses"
    ],
    "bestFor": [
      "consumer and kids apps",
      "onboarding",
      "creator tools"
    ],
    "avoid": [
      "enterprise and finance"
    ],
    "a11y": "Good contrast with the default ink colour.",
    "cost": "low"
  },
  "paper": {
    "description": "Fibrous sheets stacked on a desk, with a dog-eared corner, written-on lines and paper tabs.",
    "traits": [
      "fibre relief",
      "stacked sheets",
      "dog-ear fold",
      "underline inputs",
      "serif headings"
    ],
    "bestFor": [
      "writing, notes and docs",
      "editorial",
      "calm productivity"
    ],
    "avoid": [
      "real-time, high-energy UIs"
    ],
    "a11y": "High contrast. Underline inputs still get a focus ring.",
    "cost": "low"
  },
  "liquid": {
    "description": "Glass that bends light at its rim, capsule buttons that swell and squish like gel.",
    "traits": [
      "WebGL refraction (optional)",
      "double rim light",
      "spring easing",
      "drifting blobs"
    ],
    "bestFor": [
      "modern consumer apps",
      "media and creative tools",
      "hero sections"
    ],
    "avoid": [
      "low-power kiosks without the CSS fallback"
    ],
    "a11y": "Keep text on tinted or solid areas; motion respects reduced-motion.",
    "cost": "high"
  },
  "aurora": {
    "description": "Smoked glass panels under drifting curtains of green and violet light in a starry sky.",
    "traits": [
      "animated light curtains",
      "star field",
      "glow on hover",
      "flowing gradient primary"
    ],
    "bestFor": [
      "night-mode apps",
      "streaming and gaming",
      "AI and space themes"
    ],
    "avoid": [
      "print-like content"
    ],
    "a11y": "Designed dark-first; light scheme is a pale dawn. Gradient headings fall back to solid ink.",
    "cost": "medium"
  },
  "metal": {
    "description": "Brushed aluminium or gunmetal plates with screws, chrome caps and a moving reflection.",
    "traits": [
      "brushed texture",
      "reflection bands",
      "pointer hotspot",
      "corner screws",
      "anodised primary"
    ],
    "bestFor": [
      "pro audio and hardware",
      "automotive",
      "tools and utilities"
    ],
    "avoid": [
      "soft lifestyle brands"
    ],
    "a11y": "Good contrast; engraved text shadows are 1px.",
    "cost": "low"
  },
  "3d": {
    "description": "Thick extruded slabs, buttons with a real side that press flat, tiles that tilt to the pointer.",
    "traits": [
      "8-step extrusion",
      "press-down buttons",
      "pointer tilt",
      "perspective grid floor"
    ],
    "bestFor": [
      "games and gamified apps",
      "playful marketing",
      "education"
    ],
    "avoid": [
      "dense admin screens"
    ],
    "a11y": "Tilt is hover-only and disabled with reduced motion.",
    "cost": "medium"
  },
  "gradient": {
    "description": "A moving mesh-gradient page, gradient borders and a flowing gradient primary.",
    "traits": [
      "mesh page",
      "gradient borders",
      "gradient text",
      "coloured glow"
    ],
    "bestFor": [
      "marketing and SaaS",
      "creator tools",
      "social apps"
    ],
    "avoid": [
      "brands with one strict colour"
    ],
    "a11y": "Gradient text falls back to solid ink; keep body text solid.",
    "cost": "medium"
  },
  "crystal": {
    "description": "Clear cut glass that sharpens the backdrop, with facets, prismatic edges and a sweeping glint.",
    "traits": [
      "clear (low) blur + contrast",
      "facet planes",
      "chromatic fringes",
      "glint sweep",
      "caustics"
    ],
    "bestFor": [
      "premium and luxury",
      "wallets and collectibles",
      "hero cards"
    ],
    "avoid": [
      "text-heavy pages"
    ],
    "a11y": "Busy surfaces: keep text short and bold on crystal panels.",
    "cost": "medium"
  },
  "plastic": {
    "description": "Injection-moulded plastic: hard gloss band, tight hotspot, candy colours and a moulded lip.",
    "traits": [
      "hard gloss band",
      "pointer hotspot",
      "moulded lip",
      "toy colours"
    ],
    "bestFor": [
      "kids and toys",
      "casual games",
      "fun utilities"
    ],
    "avoid": [
      "serious or formal products"
    ],
    "a11y": "Good contrast.",
    "cost": "low"
  },
  "fabric": {
    "description": "Linen or denim panels with running stitches, sewn-on patch buttons and a sewing-button toggle.",
    "traits": [
      "woven texture",
      "felt relief",
      "dashed stitching",
      "denim primary",
      "quilted inputs"
    ],
    "bestFor": [
      "lifestyle and home",
      "crafts and fashion",
      "cozy games"
    ],
    "avoid": [
      "technical tools"
    ],
    "a11y": "Textures are low-contrast alpha so text stays readable.",
    "cost": "low"
  },
  "wood": {
    "description": "Oak planks on a walnut desk, routed wooden blocks and carved grooves.",
    "traits": [
      "long-grain texture",
      "plank seams",
      "varnish sheen",
      "carved inputs"
    ],
    "bestFor": [
      "food, coffee and craft",
      "outdoor and eco",
      "board games"
    ],
    "avoid": [
      "cool, futuristic brands"
    ],
    "a11y": "Dark ink on light oak; branded text shadows are subtle.",
    "cost": "low"
  },
  "organic": {
    "description": "Earthy palette, leaf-shaped corners, pebble buttons that reshape on hover, paper grain.",
    "traits": [
      "leaf corners",
      "pebble buttons",
      "earth palette",
      "drifting leaf"
    ],
    "bestFor": [
      "wellness and health",
      "sustainability",
      "food and travel"
    ],
    "avoid": [
      "high-density data"
    ],
    "a11y": "Comfortable contrast; asymmetric corners never clip content.",
    "cost": "low"
  },
  "frosted": {
    "description": "Milky acid-etched glass: 40px blur, a fine frost sparkle, soft edges.",
    "traits": [
      "blur 40px",
      "frost grain",
      "milky fill",
      "soft wide shadows"
    ],
    "bestFor": [
      "calm consumer apps",
      "sidebars and sheets over imagery",
      "music and photo apps"
    ],
    "avoid": [
      "low-end devices with many stacked panels"
    ],
    "a11y": "Better contrast than Glassmorphism because the fill is denser.",
    "cost": "high"
  },
  "holo": {
    "description": "Foil whose colours shift with the viewing angle (the pointer), with sparkle and diffraction.",
    "traits": [
      "pointer-driven iridescence",
      "foil sparkle",
      "diffraction lines",
      "holo borders"
    ],
    "bestFor": [
      "collectibles and NFTs",
      "events and launches",
      "premium highlights"
    ],
    "avoid": [
      "everyday productivity at full strength"
    ],
    "a11y": "Panels stay mostly solid; foil is reserved for buttons and accents.",
    "cost": "medium"
  },
  "bento": {
    "description": "Flat rounded cards in a grid, each with one job, strong type and soft tints.",
    "traits": [
      "uniform radii",
      "tinted cards",
      "roomy gaps",
      "bold hierarchy",
      ".mk-bento grid"
    ],
    "bestFor": [
      "dashboards and overviews",
      "product pages",
      "portfolios"
    ],
    "avoid": [
      "deeply nested forms"
    ],
    "a11y": "High contrast, flat and calm: the most accessible morph.",
    "cost": "low"
  },
  "blob": {
    "description": "Asymmetric surfaces and pebble buttons whose outlines keep morphing, with a breathing blob.",
    "traits": [
      "8-value radii",
      "morphing outlines",
      "breathing backdrop blob",
      "vivid colours"
    ],
    "bestFor": [
      "playful brands",
      "creative communities",
      "landing pages"
    ],
    "avoid": [
      "grids that need straight alignment"
    ],
    "a11y": "Morphing stops with reduced motion.",
    "cost": "low"
  },
  "inflated": {
    "description": "Balloon-like pills with whole-face shading and glossy hotspots that squash and stretch.",
    "traits": [
      "whole-face shading",
      "glossy hotspot",
      "pills",
      "squash and stretch"
    ],
    "bestFor": [
      "fun consumer apps",
      "stickers and emoji",
      "kids"
    ],
    "avoid": [
      "formal tools"
    ],
    "a11y": "Good contrast; scale animations respect reduced motion.",
    "cost": "low"
  }
};

/** @param {string} id */
export const getDetails = (id) => MORPH_DETAILS[id] || null;
