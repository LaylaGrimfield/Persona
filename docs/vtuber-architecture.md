# VTuber-ready parametric architecture
Status: user-approved product direction; implementation pending. Issue #117.

## Canonical visual direction
Option A, Balanced Modular Base, selected by the user. Target a clearly adult humanoid anime mannequin, approximately 7.5 heads tall as an artistic starting point, neutral stance, balanced limb/torso proportions, moderate default chest, consistent front/side/rear references and neutral facial expression. The generated selection sheet is concept approval only: its illustrative proportions, scores and slider labels are not measurements or validation. Final topology, exact landmarks, material/line style and deformation range require separate approval. Other proportions are parameter presets of the same foundation, not incompatible base models.

## Architecture
Persona owns its versioned neutral asset format, canonical humanoid surface/region maps, render graph, deformers and rig contract. Separate persistent design parameters (body shape, EU cup size, colors, parts) from time-varying performance parameters (head/body turns, tilt, gaze, blink, mouth opening/form, brow motion, breathing, poses, optional secondary motion). Compose design transforms with performance transforms without losing identity, surface mask alignment or anchor integrity. A recipe resolves assets and design parameters into a rig instance; it must not require hand-rigging each generated avatar from zero. User-authored custom adjustments remain possible.

## Rig-ready separation
Keep independently moving/occluding features separate: left/right eyes, whites, irises, pupils, lashes/lids, highlights, brows, mouth interior, teeth, tongue, facial skin and markings; front/back hair and independently moving locks; neck, torso, chest, limbs and hands; independent attachments, wing sections and tail sections. Separate line/fill/material channels when useful for recoloring, but permit derived flattened render textures per movable part for external export. Extend hidden artwork/geometry behind hair, eyelids, joints and clothes to prevent gaps during movement. Use shared surface coordinates and masks for skin-tight clothing, not duplicate garment body art. Asset metadata must declare motion bindings, hierarchy, local pivot/anchors, mesh/deformer references, parameter/keyform ranges, draw-order and clipping rules, coverage and optional spring/physics settings. New optional motion channels and attachment types remain data-driven. Static components can declare inherited transform rather than invent artificial articulation.

## Views and movement
Front/side/rear are consistent authoring references; they are not by themselves a smooth head-turn rig. Build continuous supported yaw/pitch/roll and pose deformation with intermediate keyforms or procedural interpolation, hidden coverage and view-dependent occlusion. Do not promise full 360-degree 3D rotation from a 2.5D asset. Validate eye closure/gaze, mouth expressions, head tilt/turn, breathing, and optional hair/wing/tail motion across design parameter extremes and combinations. Identity shape changes must not break motion or move unrelated anchors. Declare supported movement domains and block acceptance for missing compatibility within them.

## Output targets and integration
1. Native editable Persona recipe and rig graph, and static transparent render.
2. Layered PSD with consistent canvas, named groups and separated movable parts for Live2D Cubism authoring; preserve hidden artwork, ordering and per-part metadata in a sidecar manifest.
3. Native animated preview and tracking-input adapter; define stable semantic parameter IDs and map external tracking channels rather than coupling the asset format to a specific vendor.
4. Evaluate reusable Cubism model templates and a supported authoring/export workflow. Target a tested Live2D runtime model package (.model3.json, .moc3, texture atlases and applicable physics/expressions) loadable in VTube Studio. PSD is not a rig or ready-to-use model. Verify tooling, license and redistribution constraints before integrating proprietary SDK or automated model compilation. Do not promise direct moc3 generation until a supported method is demonstrated.

References: https://docs.live2d.com/en/cubism-editor-manual/psd-import/ ; https://docs.live2d.com/en/cubism-editor-manual/template/ ; https://docs.live2d.com/en/cubism-editor-manual/file-type-and-extension/ ; https://docs.live2d.com/en/cubism-sdk-manual/model/ ; https://denchisoft.com/ .

## Approval and milestones
Concept A approved; production mannequin is not. Next build and visually validate canonical reference geometry and modular regions, then surface masks and rig primitives, followed by a minimal motion demonstrator, authoring/import references, layered export and a verified external VTuber workflow. Track specific requested implementation work in issues; no speculative art backlog, idle artwork generation or proprietary dependency assumed.
