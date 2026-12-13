# Mannequin foundation contract (draft v0.1)

## Anatomical identity

Use the character's own left and right for every asset, pivot, attachment, material and visibility control. Name each profile for the side presented to the viewer.

| View | Character's left arm | Character's right arm | Facing |
| --- | --- | --- | --- |
| Front | Screen right | Screen left | Toward the viewer |
| Back | Screen left | Screen right | Away from the viewer |
| Left profile | Near | Far | Screen left |
| Right profile | Far | Near | Screen right |

Keep one set of equipped parts and visibility choices. A view change only changes artwork, projection, draw order and occlusion. A far limb behind the torso still belongs to the character. Verify by removing the entire left arm, including forearm and hand, then checking all four views and their exports. The right arm remains equipped even when occluded. Restore the left arm and repeat on the right. Check asymmetric markings and accessories the same way.

## Registration and diagnostics

Register transparent components to a common frame with matching landmarks for each view. Preserve their offsets and scale in individual and composite exports. Finalize canonical IDs and topology at approval. The [Phase 1](design-constraints.md#phase-1) artwork is under review.

Use the [shared skin and outfit masks](asset-contract.md#skin-and-outfit-masks) in all views. Verify that changing the skin tone or optional clothing preserves the silhouette and registration. Check the wrists and ankles in the assembled view and in isolation.

The geometry lab uses a provisional front SVG viewBox of `0 0 600 850`, origin upper left and centerline x=300. Its design units have no physical scale. The preview crops unused horizontal space. The older SVG and the 340 × 1220 reference extraction use screen-based side labels. Map those explicitly to anatomy when comparing a front reference. Keep their original IDs for compatibility. Their coordinates do not establish production geometry.

## Base A chest morph

The inspector uses 13 EU-style artistic labels from AA through L. Its fine control interpolates between five shape keys, **AA (0), C (25), F (50), I (75) and L (100)**. The [registered chest surface](../src/chest.mjs) adds width, forward projection and a lower curve as the setting increases. L is the upper design limit for this adult mannequin. At zero, including on load and reset, reproduce the existing AA artwork exactly. Preserve intermediate values when switching views.

Deform only the front and profile chest surfaces. Keep the shoulder and arm anchors, every other part and the entire back view fixed. Skin and the fitted top use the same geometry. Check the contour in both profiles, thumbnails, solo inspection, individual PNGs and the assembled four-view export. The [review](design-constraints.md#phase-1) covers static artwork. Approval of the shapes and their motion coverage remains open.

## Geometry lab regions
- head, neck/shoulders, left and right arms, legs, lower torso, localized chest region.
- The front torso outline is a continuous closed path; the chest panel shares the exact side curves with that outline. It joins invariant axilla and underbust endpoints. Reference keys change width, control-point bulge and lower curvature independently of all other regions.
- Future morphs (height, waist, hips, limbs, facial geometry) need their own declared region and propagation rules. Shared anchors may only change for explicitly authorized parameters; test all combinations before approval.
- Keep shared surface coordinates through deformation. Avoid arbitrary PNG stretching.

## Asset contract proposal
See the normative [asset contract](asset-contract.md) for type-specific metadata. Each reference key must preserve topology and boundary anchors. Missing compatibility within the supported domain blocks release. Never silently distort or accept permanent fit exclusions. Production artwork requires approval of the front, back and both profiles.

## Garment fitting
The geometry lab's test garment uses the same torso path with a different material. Skin-tight portions MUST use the existing body surface plus coverage/color/material masks, sharing its exact deformation at every cup size. Do not author duplicate garment/body sprites. Only nonconforming silhouette/depth elements require separate geometry and, where reuse is impossible, reference artwork. Future such elements require topology-aware bindings, seam/hem anchors, clearance and occlusion policies. Matching the test contour does not establish general garment fitting.

## Approval gates
1. Review the neutral artwork and approve its proportions, silhouette and anchors across all four views.
2. Validate minimum, intermediate and maximum chest silhouettes without displacing anything outside the declared region.
3. Validate cross-view landmark mapping, mesh topology, hidden coverage and the reference-size artwork contract.
4. Implement the asset validator and actual garment bindings. Exercise multi-parameter combinations.
5. Obtain approval for the canonical mannequin before authoring finished character art.

## Verification
GitHub Actions runs `tests/mannequin.test.mjs` to check 1,001 diagnostic chest samples for anchor and unrelated path stability, monotonic width and garment contour parity. It also checks exact keys, clamping and nonfinite input rejection. Review the rendered artwork, collisions and occlusion separately.

## Cup semantics and scalable generation

The inspector and diagnostics share the ordered labels AA, A, B, C, D, E, F, G, H, I, J, K, L. These describe artistic shapes only. Physical cup classification would require an underbust and bust measurement model and a documented sizing convention. Extending the range requires approved, versioned reference shapes.

A character recipe records schema version, mannequin version, seed, index and canonical parameter values. Each random parameter has a stable independently keyed stream, so adding a new parameter need not change existing ones. Production recipes must also lock asset catalog version and asset IDs, palettes and constraints. The target is open-ended on-demand generation with compatible body, face, eyes, hair, species features, apparel and accessories. Distinct indices are reproducible, not a guarantee of visibly unique characters. Respect explicit same-slot occupancy and resolve fit dependencies; missing compatibility blocks release rather than permanently excluding combinations. Never silently stretch an unbound asset. A future quality gate must validate geometry, collisions, seams, occlusion, shading, cross-view identity and stylistic coherence. No final character artwork until mannequin approval.

## Rig-ready foundation

Follow the [design lock](design-constraints.md#design-lock) for appearance and neutral geometry. Express other proportions as parameters of the same foundation. Preserve independent rig regions, stable pivots, hidden coverage, motion keyforms and separate identity and performance transforms as described in the [VTuber architecture](vtuber-architecture.md).
