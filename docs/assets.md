# Assets and licences

Short list for story 1.1's welcome scene. Bert approved it on 2026-12-30, by merging PR #4. Story 6.1 does the full licence review for the rest of the game later. Every asset that ships must have a row here, or the build fails (story 1.1, R31).

| Asset | Source | Licence | Commercial use and changes | Used for |
| --- | --- | --- | --- | --- |
| Nature Kit (330 models; 16 used, in `assets-src/kenney-nature-kit/`) | Kenney, kenney.nl/assets/nature-kit | CC0 (`assets-src/kenney-nature-kit/License.txt`) | Yes | Grass clumps, rocks, bushes, tree trunks. `grass.glb`, `grass_large.glb`, `grass_leafs.glb`, `grass_leafsLarge.glb`, `plant_bush.glb`, `plant_bushLarge.glb`, `plant_bushSmall.glb`, `plant_flatShort.glb`, `rock_largeA.glb`, `rock_largeB.glb`, `rock_smallA.glb`, `rock_smallB.glb`, `rock_smallC.glb`, `rock_smallFlatA.glb`, `stump_old.glb`, `stump_oldTall.glb` |
| Alfa Slab One | Google Fonts, via Fontsource | SIL Open Font License 1.1 | Yes | Title and logo. `alfa-slab-one-latin-400-normal.woff2` |
| Nunito | Google Fonts, via Fontsource | SIL Open Font License 1.1 | Yes | Tagline and labels. `nunito-latin-700-normal.woff2`, `nunito-latin-800-normal.woff2` |
| Saucer, rancho, ombú canopy, windmill, cow | Made for this game, in code (Three.js geometry) | Project's own | Yes | Scene props; no pack found with these, and making them keeps the art original |
| Welcome still | Generated from the scene above | Project’s own with CC0 scenery | Yes | Fallback and link preview. `welcome.jpg`, `welcome-portrait.jpg` |

Notes:

- Licences checked on 2026-12-30 on each source's own page.
- Three.js itself is a code dependency under the MIT licence, already set by the architecture.
- Stylized Nature MegaKit (Quaternius) was on this list until 2026-12-30. Bert took it off, because all its models are textured and `DESIGN.md` allows no textures.
