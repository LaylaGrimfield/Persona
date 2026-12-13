# Extensible asset interface (normative requirements, implementation pending)

## Classification: reuse before drawing
1. Existing component with different parameters/palette? Recipe or preset only.
2. Same body surface? Reuse shared geometry; existing/procedural coverage mask or material override first.
3. New nonprocedural surface detail? Standalone mask/texture only, not a new base or complete character.
4. Existing asset needs fitting or new anchor? Binding/engine issue; author new artwork only if geometry/art genuinely cannot be reused.
5. New silhouette, feature shape or necessary independent reference shape? New minimal authored component. Split mixed requests; group related work in a parent issue.

| Request | Expected representation |
|---|---|
| Red version of an existing top | Palette override |
| Tight leggings | Leg surface coverage mask + material |
| Skin-tight top in EU cup L | Existing chest deformation + shared mask |
| Frilled dress | Surface mask for fitted bodice + separate frill/skirt geometry |
| Dragon scale skin | Shared surface texture + mask/material channels |
| New dragon horns | Independent attachment geometry if absent |
| Angel wings | Independent paired back attachments if no reusable wings exist |
| Dragon species | Preset referencing skin, horns, ears, tail, claws and optional wings |
| Recolor wings | Palette override; no new art |

## Proposed data model
Each reusable component must have stable asset ID, asset/schema version, license/provenance, canonical mannequin version, category ID, slot/region bindings, view mappings, attachment IDs, palette/material channels, coverage and occlusion masks where applicable, draw-order constraints, dependencies, supported parameter domain, deformation binding and reference shape keys if required. Each type declares only relevant fields. Source textures and masks use the shared geometry’s surface coordinates. Symmetric pairs may share mirrored source artwork. Give each side a distinct anatomical instance binding, including its own visibility, placement, pivot and inherited attachments. Preserve asymmetry in markings, materials and accessories.

## Skin and outfit masks

Bind the head, ears, neck, torso, arms, hands, legs and feet to one skin material. Keep the original PNG alpha as the silhouette mask. Preserve shading and the colors of the independent eye, brow and mouth layers. Skin has no opacity control. Offer seven tones and show the color picker only for **Custom**. Use `#fae1d8` and **Outfit → None** on load and reset.

Gray in the reference sheets and source atlases supplies shading only. Normalize the gray and peach source colors to the same skin tone. Sample the shared wrist coordinates in both forearm and hand crops so the overlap receives the same treatment.

Apply optional clothing through region masks on the existing geometry. **Top** covers the shoulders, chest, abdomen and arms down to the wrists. **Leggings** covers the pelvis and legs down to the ankles. **Top and leggings** combines both masks. The overlay has its own color and opacity. Opacity controls how much skin shows through and leaves silhouette alpha unchanged. At zero opacity the result must match **None**.

Use the same settings for all four views, thumbnails, inspection and PNG exports. See the [material renderer](../src/materials.mjs) and [mask tests](../tests/materials.test.mjs).

## Four-view bindings

Map one logical component to front, back, left profile and right profile according to the [anatomical convention](mannequin-contract.md#anatomical-identity). Resolve registration, coverage, draw order and clipping per view. A component may be fully occluded in a view. Distinguish that case from an absent asset or missing view mapping. When the character lacks a limb, omit its dependent parts and attachments from every view and export. Never substitute its opposite.

## Extensions

Use data-defined kinds for surface material, coverage mask, overlay, attached geometry, deformable geometry, procedural generator and recipe/preset. Category/slot registration must support future types. Store explicit render primitives and versioned capability requirements; never execute arbitrary code from an asset package. Recipes reference existing assets and parameter values; do not embed a flattened body. A pack includes metadata and references; it does not own copies of shared pieces.

## Reference pack for humans and AI
Export approved neutral references for the front, back and both profiles, parameter extremes, matching landmarks, full coordinate guides, named masks and deformation mesh references, layer/occlusion ordering, line/shading and color guidance, import examples, schema and machine-readable diagnostics. Do not use prototype sketches as production geometry. Show representative assembled examples for concept approval. Keep the modular source for each example.

## Validation and release gate
Structural checks: version, IDs, license, paths, views, dimensions/coordinates, declared slots/anchors, required channels, dependencies, allowed primitives, masks and topology. Geometric checks: shared seams, anchors, correct parameter propagation, invariant unrelated regions, surface/garment alignment, no clipping or collisions in supported combinations. Visual review: anime anatomy, consistent shading/linework, transparent edges, identity across views and representative minimum/default/maximum/interacting morphs. Test every relevant parameter range and compatibility rule; use deterministic coverage and representative cross-combination review with boundary/property tests. Do not mark an asset complete while fit issues remain. Same-slot alternatives are mutually exclusive by definition, not arbitrary incompatibility. Unknown/new primitives require tracked engine work before publication.

These are production requirements. The [current art review](design-constraints.md#phase-1) and front SVG diagnostics provide only partial evidence.

## Rig-ready extensions
See [VTuber architecture](vtuber-architecture.md). Add local pivots, hierarchy, semantic motion channels, deformer/keyform references, hidden coverage, draw-order/clipping rules, and optional physics settings as applicable. Preserve independent movement and shared surface masks across design and performance transforms; static elements inherit their parent transforms. External PSD/texture outputs may combine render channels only within one independently movable part; source stays modular. Validate motion as well as static fit.
