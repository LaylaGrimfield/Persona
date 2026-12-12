# Mannequin foundation contract (draft v0.1)

## Canonical coordinates
Front-view viewBox 0 0 600 850, origin upper left, centerline x=300, units are normalized design units rather than centimeters. The preview crops unused horizontal canvas for readability. All assets use the full canonical coordinate system, never individually cropped coordinates. Anchor names use screen-left/right for now; anatomical naming will be finalized before multi-view authoring. IDs and topology become immutable only after approval. 

## Regions
- head, neck/shoulders, left and right arms, legs, lower torso, localized chest region.
- The front torso outline is a continuous closed path; the chest panel shares the exact side curves with that outline. It joins invariant axilla and underbust endpoints. Reference keys change width, control-point bulge and lower curvature independently of all other regions.
- Future morphs (height, waist, hips, limbs, facial geometry) need their own declared region and propagation rules. Shared anchors may only change for explicitly authorized parameters; test all combinations before approval.
- Future skin/material rendering must share the same color pipeline and edge/occlusion rules. No arbitrary PNG stretching.

## Asset contract proposal
See the normative [asset contract](asset-contract.md) for type-specific metadata. Each reference key must preserve topology and boundary anchors. Missing compatibility within the supported domain blocks release; never silently distort or accept permanent fit exclusions. Production artwork must conform to approved front, side and rear views; those views do not yet exist.

## Garment fitting
The current test garment is exactly the same torso path with a different material. Skin-tight portions MUST use the existing body surface plus coverage/color/material masks, sharing its exact deformation at every cup size. Do not author duplicate garment/body sprites. Only nonconforming silhouette/depth elements require separate geometry and, where reuse is impossible, reference artwork. Future such elements require topology-aware bindings, seam/hem anchors, clearance and occlusion policies. Matching the test contour does not establish general garment fitting.

## Approval gates
1. Approve neutral front proportions, silhouette and anchor placement in the mannequin lab.
2. Validate minimum, intermediate and maximum chest silhouettes; no displacement outside the declared region.
3. Implement side/rear geometry, consistent cross-view landmark mapping, mesh topology and reference-size artwork contract.
4. Implement asset validator and real garment bindings; exercise multi-parameter combinations.
5. Obtain approval for the canonical mannequin and only then author and commit character artwork.

## Verification
`node tests/mannequin.test.mjs`: 1001 chest parameter samples; invariant coordinate and unaffected path checks, monotonic width, contour parity, exact keyframes, clamping, nonfinite rejection. Browser visual QA and collision/occlusion validation remain pending.

## Cup semantics and scalable generation

Initial artistic reference labels: AA, A, B, C, D, E, F, G, H, I, J, K, L. The five geometric keys correspond to AA/C/F/I/L; intermediate labels and fine adjustment are interpolated. No claim of actual bra fit. Physical cup classification needs a separate underbust/bust measurement model and a documented sizing convention. Larger ranges can be introduced through versioned approved reference shapes rather than unlimited extrapolation.

A character recipe records schema version, mannequin version, seed, index and canonical parameter values. Each random parameter has a stable independently keyed stream, so adding a new parameter need not change existing ones. Production recipes must also lock asset catalog version and asset IDs, palettes and constraints. The target is open-ended on-demand generation with compatible body, face, eyes, hair, species features, apparel and accessories. Distinct indices are reproducible, not a guarantee of visibly unique characters. Respect explicit same-slot occupancy and resolve fit dependencies; missing compatibility blocks release rather than permanently excluding combinations. Never silently stretch an unbound asset. A future quality gate must validate geometry, collisions, seams, occlusion, shading, cross-view identity and stylistic coherence. No final character artwork until mannequin approval.

## Approved concept and rig-ready foundation
The user selected Option A (Balanced Modular Base). Its approximately 7.5-head adult humanoid proportions are an artistic reference; exact geometry and production approval remain pending. Other styles should be achievable through shared parameters. The mannequin must support independent rig regions, stable pivots, hidden coverage, motion keyforms and separate identity/performance transforms as described in [VTuber architecture](vtuber-architecture.md). The existing SVG prototype is not a rig or final art.

## Neutral chest baseline (user correction, #118)
Option A remains the approved visual direction except for its illustrated chest size. Canonical source anatomy for the adult humanoid mannequin must be nearly flat-chested, using EU AA as the neutral artistic reference and zero chest morph. Larger cup sizes are independent, additive shape deltas relative to this baseline, not a mandatory breast layer or subtraction from a larger baked-in chest. Keep thorax, shoulders, arms and other unrelated regions invariant for chest-only edits. Surface masks, textures, attachments and rig bindings must work at AA and across larger supported sizes; no base or garment duplication per cup. The prototype uses its existing AA geometry as the default; exact front/side/rear anatomy and real EU measurement calibration remain unapproved. Do not equate zero morph with a physically measured zero bust or with a literal bra fitting. Existing explicit recipe morph values and cup mappings remain unchanged.
