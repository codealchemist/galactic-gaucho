---
name: Galactic Gaucho
description: Visual system for Galactic Gaucho, starting with the welcome screen's live low-poly scene of the pampa at sunset with a flying saucer.
colors:
  sky-zenith: '#2B1E4A'
  sky-mid: '#8E3A6B'
  sky-glow: '#E0663F'
  sky-horizon: '#F6A04D'
  sun: '#FFD27A'
  grass-lit: '#D9A441'
  grass-mid: '#A8822F'
  grass-shadow: '#5E5A28'
  earth: '#7A4B2A'
  adobe: '#C77B4A'
  straw: '#8F6A2E'
  silhouette: '#2A1F2E'
  alien-glow: '#4FF0D2'
  alien-violet: '#8C5BFF'
  saucer-hull: '#9AA3B2'
  celeste: '#74ACDF'
  ui-cream: '#FFF3DC'
  ui-ink: '#1D1726'
  ui-scrim: '#1D1726B3'
typography:
  title:
    fontFamily: Alfa Slab One
    fontSize: clamp(44px, 9vw, 112px)
    fontWeight: '400'
    lineHeight: '0.95'
    letterSpacing: 0.01em
  tagline:
    fontFamily: Nunito
    fontSize: clamp(16px, 2.2vw, 22px)
    fontWeight: '700'
    lineHeight: '1.35'
  label:
    fontFamily: Nunito
    fontSize: 14px
    fontWeight: '800'
    letterSpacing: 0.08em
rounded:
  sm: 6px
  md: 12px
  full: 9999px
spacing:
  '1': 4px
  '2': 8px
  '3': 16px
  '4': 24px
  '5': 40px
  safe-edge: max(16px, env(safe-area-inset-left))
components:
  title:
    color: '{colors.ui-cream}'
    stroke: '{colors.ui-ink}'
    typography: '{typography.title}'
  tagline:
    color: '{colors.ui-cream}'
    background: '{colors.ui-scrim}'
    typography: '{typography.tagline}'
    rounded: '{rounded.md}'
  language-picker:
    background: '{colors.ui-scrim}'
    color: '{colors.ui-cream}'
    selected-background: '{colors.celeste}'
    selected-color: '{colors.ui-ink}'
    rounded: '{rounded.full}'
    typography: '{typography.label}'
---

# Galactic Gaucho — DESIGN.md

Spec for story 1.1's welcome screen (epic 1, requirement R31). Amelia builds the live Three.js scene and the Preact screen from this file. Written by Sally (bmad-agent-ux-designer) on 2026-12-30; Bert approves it and the mock in `mockups/welcome-screen.html` at the story's plan checkpoint, before any build. All art is original: no character, logo or scene is taken from VOID/BREAKER or any other game.

## Brand & Style

**Final style (Bert's decision, 2026-12-30):** stylized low poly is the game's final look, not a placeholder. The welcome screen starts with this simple version, and quality rises later inside the same style, never toward realism: better lighting and shadows, post-processing (bloom, fog, colour grading), shaders, animation and more detailed models. Story 6.12 is that polish pass. Games such as Deep Rock Galactic, Valheim and Sable show how far a stylized look can go; they are a reference for polish level only, and nothing is copied from them.

A criolla tragicomedy under an alien sky. The look is stylized low poly with flat shading and no textures: every surface is a solid colour per face, the way a paper diorama catches light. Warm earth tones belong to the gauchos and the pampa; cool teal and violet glow belongs to the aliens. The welcome screen should make someone smile before they read a word: a calm golden pampa, a rancho and an ombú tree, and a flying saucer quietly lifting a cow.

## Colors

- **Sky:** a vertical gradient from `{colors.sky-zenith}` at the top through `{colors.sky-mid}` and `{colors.sky-glow}` to `{colors.sky-horizon}` at the horizon. A few faceted clouds take `{colors.sky-mid}` lit by `{colors.sky-glow}` on their lower faces.
- **Sun:** `{colors.sun}`, a low-poly disc (12 sides) half sunk at the horizon, slightly left of centre.
- **Pampa:** grass faces alternate `{colors.grass-lit}`, `{colors.grass-mid}` and `{colors.grass-shadow}` by angle to the sun; bare paths are `{colors.earth}`.
- **Rancho:** walls `{colors.adobe}`, roof `{colors.straw}`, door and window `{colors.silhouette}`.
- **Silhouettes:** the ombú, fence posts and windmill read against the sky in `{colors.silhouette}` with a thin rim of `{colors.sky-horizon}` on their sun side.
- **Alien:** the saucer hull is `{colors.saucer-hull}`; its dome, rim lights and beam are `{colors.alien-glow}`, with `{colors.alien-violet}` only on the underside ring. Alien colours never appear on gaucho things.
- **UI:** text is `{colors.ui-cream}` with a `{colors.ui-ink}` outline or scrim; `{colors.celeste}` marks the selected language, a small nod to the Argentine flag.

## Typography

- **Title:** "Galactic Gaucho" in Alfa Slab One (SIL OFL 1.1), cream with a 3px ink stroke and a soft drop shadow, on two lines on phones and one line from 900px wide.
- **Tagline and labels:** Nunito (SIL OFL 1.1), bold. The tagline sits on a translucent scrim so it stays readable over any part of the scene.
- Both fonts are bundled with the app, not loaded from a font CDN, and listed in `docs/assets.md`. Every string comes from the `es` and `en` catalogs.

## Layout & Spacing

- **Scene composition (camera):** eye height 1.6 m, field of view 50°, looking west into the sunset. The horizon sits at 64% of the screen height, so the sky owns the top two thirds.
- **Left third:** the ombú tree (wide, low canopy of 5 to 7 faceted blobs) with the rancho behind it at about 40 m; a wire fence of 8 to 10 posts recedes from bottom left toward the rancho.
- **Right third:** the saucer hovers at about 25% of the screen height, 120 m away, tilted 8°; its beam falls to the grass and holds a low-poly cow about halfway up. A windmill (molino) stands far right on the horizon.
- **Centre:** the sun, kept clear of UI so the title frames it.
- **UI:** the title is centred in the top third; the tagline sits under it; the language picker is a pill at the top right inside the safe area. On portrait phones the camera keeps the saucer and the sun in view and lets the ombú crop at the left edge.
- Spacing uses `{spacing.3}` between title and tagline and `{spacing.safe-edge}` from screen edges.

## Elevation & Depth

- **Lighting:** one directional "sun" light from the west, 6° above the horizon, colour `#FFB463`, casting one soft shadow (1024 px map) from the ombú, rancho and fence. A hemisphere light (sky `{colors.sky-mid}`, ground `#3A2E22`) fills the shadows. The saucer adds a teal point light under its hull that tints the grass in the beam.
- **Fog:** exponential, colour between `{colors.sky-glow}` and `{colors.sky-horizon}`, so far grass melts into the horizon and the windmill reads as a silhouette.
- **Motion:** the saucer bobs 0.3 m every 4 s and turns slowly; the beam pulses; the cow rises over 12 s, then loops; grass sways a little; the camera drifts 2° over 20 s and back. No flashing.
- **Reduced motion or no WebGL:** a still image of the same frame (story 1.1, R31), also used for the 1200x630 link preview.

## Shapes

Low poly everywhere: 6 to 16 sides on round things, flat shading on, no smooth normals and no textures. UI corners are round (`{rounded.md}` for the tagline scrim, `{rounded.full}` for the picker) to soften the slab title.

## Components

- **Title:** `{components.title}`. Never smaller than 44px.
- **Tagline:** `{components.tagline}`, at most two lines; in Spanish: "Gauchos contra alienígenas en la pampa. Hasta 3 contra 3, en tu navegador." In English: "Gauchos versus aliens on the pampa. Up to 3 versus 3, in your browser."
- **Language picker:** `{components.language-picker}`, two segments "ES" and "EN"; the selected one is celeste on ink. It changes the screen's text at once and remembers the choice.
- **Logo:** the wordmark is the title itself, with a small saucer glyph (hull, dome, three rim lights) floating above the "O" of "Gaucho". Cream with ink stroke on dark backgrounds, ink on light. A square app icon uses only the saucer over a sunset disc.

## Do's and Don'ts

- Do keep gaucho things warm and alien things cool; the saucer is the only cool colour in the welcome scene.
- Do keep the cow light-hearted: it floats calmly, never in distress.
- Don't use textures, outlines on 3D models, or smooth shading.
- Don't copy shapes, logos, characters or layouts from VOID/BREAKER or any other game.
- Don't put UI over the sun or the saucer.
