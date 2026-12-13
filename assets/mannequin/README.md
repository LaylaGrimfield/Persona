# Base A neutral review assets

The PNG atlases were created for Persona at the owner’s request with OpenAI image generation, guided by the supplied Base A concept and Modular Asset Preview. See the [visual guide](../../docs/visual-reference.md), [design lock](../../docs/design-constraints.md#design-lock) and [review issue](https://github.com/LaylaGrimfield/Persona/issues/122) with component issues #123–142. These are review drafts. No third-party SDK, character assets or original reference sheets are bundled. Confirm rights and approval before any production release.

[Registration data](../../src/base-a.mjs) defines the active source rectangles, placements, overlap, angle, depth and anatomical IDs. The rectangles use native PNG pixels from the top left. The review frame is 800 × 2400. Position is the top center of a registered part before rotation.

| Source | Active material |
| --- | --- |
| `front.png`, `side.png`, `back.png` | Head silhouettes from the first cell of each generated study. The disconnected torso and arm studies in these sheets are superseded and unused. |
| `torso.png` | Continuous neck, shoulders, chest, abdomen and pelvis, in front, profile and rear order. Adjacent regions overlap by 16 source pixels. |
| `limbs.png` | Three arm projections and three leg projections. Upper arm, forearm, hand, thigh, lower leg and foot sample overlapping regions on a common limb axis. |
| `face.png` | Iris, eye white, upper and lower lashes, lid crease, brow, ear, nose and mouth. Paired elements have separate identities. |

The [renderer](../../src/preview.mjs) uses 18 body components plus 16 face components in front, seven in each profile and two ears at the back. The profile shares one mirrored source for symmetric features. Near and far limbs have separate depth rules. The [joint masks](../../src/joins.mjs) fit each shoulder and thigh to its parent at the inner and outer edges. The fit applies only when both parts are assembled. Adjacent elbow, wrist, knee and ankle strips retain a single pixel of overlap when joined to avoid doubling their outlines. Inspect or export a single part to see its overlap. Original [concept cutouts](../base-a/README.md) remain separate.

Gray in the sheets and atlases supplies shading only. The [material renderer](../../src/materials.mjs) maps gray and peach source pixels to one skin tone while retaining the PNG alpha mask. It uses shared atlas coordinates where the hand and forearm overlap to blend out the source wrist line while keeping the exterior outline and any selected sleeve boundary. The [optional outfit masks](../../docs/asset-contract.md#skin-and-outfit-masks) reuse those same surfaces. The default mannequin wears no outfit.

The [AA–L control](../../docs/mannequin-contract.md#base-a-chest-morph) reuses the neutral atlas. Zero preserves the original AA surface. Larger settings change only the chest geometry in front and both profiles. Skin and the fitted top follow the same contour. No additional masters are required.

[Hair](../../src/hair.mjs) draws 12 original styles procedurally with Canvas 2D and uses no additional raster atlases. Each style keeps four stable layers in all views and PNG exports. Rear hair (`hair-back`), Crown (`hair-front`), Side L (`hair-left`) and Side R (`hair-right`) share one color. The sides follow the character’s anatomy. This static review extends the [Base A head work (#123)](https://github.com/LaylaGrimfield/Persona/issues/123). The [earlier hair concept (#4)](https://github.com/LaylaGrimfield/Persona/issues/4) is closed.

The [wardrobe](../../src/wardrobe.mjs) adds 24 static review recipes for the owner's outfit request, building on the [casual and formal library concept (#3)](https://github.com/LaylaGrimfield/Persona/issues/3) and [Base A (#122)](https://github.com/LaylaGrimfield/Persona/issues/122). Original Canvas 2D patterns use the existing registered body masks, neutral gray shading and chest extension. [Tailoring](../../src/tailoring.mjs) also defines detached trouser panels. [Skirts](../../src/skirts.mjs) and [shoes](../../src/shoes.mjs) supply new silhouettes. Pumps use a low heel to preserve the foot pose. Left and right sleeve, shoe and trouser layers follow the matching limb. No new body atlases or external assets are required.

These images support static inspection. The front nose and mouth have separate layers. The profile nose and lips belong to the head silhouette. Pupils and glints share the iris texture. Further separation, review of hidden surfaces and approval of the neutral proportions remain open. The artwork has no animated deformation or validated motion coverage.
