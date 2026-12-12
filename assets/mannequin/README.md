# Base A neutral review assets

Created for Persona at the owner’s request with OpenAI image generation, guided by the supplied Base A concept and Modular Asset Preview. See the [visual guide](../../docs/visual-reference.md), [design lock](../../docs/design-constraints.md#design-lock) and [review issue](https://github.com/LaylaGrimfield/Persona/issues/122) with component issues #123–142. These are review drafts. No third-party SDK, character assets or original reference sheets are bundled. Confirm rights and approval before any production release.

[Registration data](../../src/base-a.mjs) defines the active source rectangles, placements, overlap, angle, depth and anatomical IDs. The rectangles use native PNG pixels from the top left. The review frame is 800 × 2400. Position is the top center of a registered part before rotation.

| Source | Active material |
| --- | --- |
| `front.png`, `side.png`, `back.png` | Head silhouettes from the first cell of each generated study. The disconnected torso and arm studies in these sheets are superseded and unused. |
| `torso.png` | Continuous matte neck, shoulders, chest, abdomen and pelvis, in front, profile and rear order. Adjacent regions overlap by 16 source pixels. |
| `limbs.png` | Three arm projections and three leg projections. Upper arm, forearm, hand, thigh, lower leg and foot sample overlapping regions on a common limb axis. |
| `face.png` | Iris, eye white, upper and lower lashes, lid crease, brow, ear, nose and mouth. Paired elements have separate identities. |

The [renderer](../../src/preview.mjs) uses 18 body components plus 16 face components in front, seven in each profile and two ears at the back. The profile shares one mirrored source for symmetric features. Near and far limbs have separate depth rules. Joint blending applies only when assembled with the parent. Inspect or export a single part to see its overlap. Original [concept cutouts](../base-a/README.md) remain separate.

These images support static inspection. The gray suit uses a shared tint on clothed regions. The art has no independent underlying skin surface, animated deformation or validated motion coverage. The profile nose and lips belong to the head silhouette. Pupils and glints share the iris texture. Further separation, review of hidden surfaces and approval of the neutral proportions remain open.
