# Kenney Nature Kit (selection)

Models from Kenney's Nature Kit 2.1 (kenney.nl/assets/nature-kit), licensed CC0 1.0; see `License.txt`, copied unchanged from the pack. Only the 16 models that story 1.1's welcome scene needs are here; the rest of the pack (about 3,600 files) stays out of the repository.

| Use in the scene | Models |
| --- | --- |
| Grass clumps | `grass`, `grass_large`, `grass_leafs`, `grass_leafsLarge` |
| Rocks | `rock_smallA`, `rock_smallB`, `rock_smallC`, `rock_smallFlatA`, `rock_largeA`, `rock_largeB` |
| Bushes | `plant_bush`, `plant_bushSmall`, `plant_bushLarge`, `plant_flatShort` |
| Tree trunks (ombú) | `stump_old`, `stump_oldTall` |

All are `.glb` with plain colour materials and no textures, as `DESIGN.md` requires. Their colours are Kenney's teal and light browns; the scene recolours each material to the `DESIGN.md` palette (`grass-lit`, `grass-mid`, `grass-shadow`, `earth`, `silhouette`).

## How these files were made

They are not the pack's own files. Each model was checked with Khronos' glTF validator in an isolated container and written again with glTF Transform, with only its geometry and plain colours:

- The shape, size and number of triangles are the same as in the pack.
- The unused texture coordinates and the empty parent node are gone. The scene skipped that node, which the validator reports as an error.
- The materials are no longer metallic, because a metal looks black in Three.js without an environment map.

The new files pass the validator without errors or warnings.
