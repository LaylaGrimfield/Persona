# Persona product constitution

## Design lock

Follow these owner decisions when creating or reviewing assets. The [six reference sheets](visual-reference.md) define the look and inspection workflow. Where a sheet conflicts with a later decision, apply the correction below. Record any further change with its owner approval, affected assets and regression checks.

- [#116](https://github.com/LaylaGrimfield/Persona/issues/116) establishes one extensible humanoid foundation, the smallest independently reusable parts, and fitted clothing through shared surfaces and masks.
- [#117](https://github.com/LaylaGrimfield/Persona/issues/117) selects **Option A — Balanced Modular Base**. Preserve the adult feminine 2.5D anime silhouette, balanced proportions, relaxed stance, neutral expression and independent motion regions. Approximately 7½ heads is an artistic guide. Exact geometry, topology, measurements and production artwork await approval.
- [#118](https://github.com/LaylaGrimfield/Persona/issues/118) sets the nearly flat **EU AA neutral at chest morph 0**, overriding illustrated volume. Larger sizes require independent additive changes from neutral. Keep the thorax, shoulders, arms and unrelated anchors invariant. Preserve existing explicit v1 recipe values and AA–L diagnostic mappings.
- The owner clarified that **gray represents shading only** on the supplied sheets and review atlases. Base A starts with one skin material across all anatomical surfaces and no clothing. Preserve the PNG silhouette alpha. On load and reset, use skin tone `#fae1d8` and **Outfit → None**. Follow the [skin and outfit masks](asset-contract.md#skin-and-outfit-masks) for optional clothing.

## Phase 1

The [owner's update to #122](https://github.com/LaylaGrimfield/Persona/issues/122#issuecomment-7658896303) supersedes extraction with registered transparent masters. The subsequent owner request extends the front review to **front, back, left profile and right profile**. Create and review modular assets for the same neutral character in all four views. Keep AA at zero throughout this review. Validate additive keys before offering other sizes on the new artwork.

1. Reuse the tracked work for head and scalp, ears and iris (#123–125), hands and feet (#126–127), neck through pelvis (#128–132), limb segments (#133–136) and facial details (#137–142). Preserve separate facial features and hidden coverage at joins.
2. Keep anatomical identity across views. Verify that a missing left arm stays missing and the right arm stays present when turning. Follow the [view convention](mannequin-contract.md#anatomical-identity) for every paired part.
3. Check skin continuity and optional clothing coverage across seams. Review mobile inspection, solo and restore, native pixels and transparent exports. Check each view assembled and each component in isolation. Record missing coverage, fit failures and approval status.

**Review remains open.** Keep new assets separate from the [18 extracted front cutouts](../assets/base-a/README.md) and diagnostic SVGs. Neither the old pixels nor a successful render establishes anatomy, motion, rig or production approval.

## 1. Product and scope
Persona is an expandable parametric 2.5D anime character designer and procedural generator. Quality is non-negotiable; expandability is the primary architectural objective. The user must be able to turn an idea, written concept, sketch or reference image into reusable compatible assets through AI-assisted or manual authoring. Generated characters are assembled from validated components and reproducible recipes, not a finite gallery of full character illustrations. Canonical source remains modular even if exported images are flattened.

## 2. Humanoid foundation
All supported body shapes remain humanoid, with a shared anatomical region/landmark contract and consistent front, back and both profile views. Body proportions and localized shape parameters can vary without replacing unrelated parts. Retain EU cup labels and independent chest deformation. Add band/underbust sizing and measurement semantics when validated. Chest changes must not distort arms, shoulders or unrelated regions. Preserve deterministic character recipes and catalog versioning. The geometric mannequin is not approved production artwork.

## 3. Open-ended extension
The engine must discover asset categories, slots, parameters, attachment definitions and render/deformation bindings from versioned data contracts. Do not hardcode a finite species or accessory list. New attachment types must be possible without rewriting the compositor; when an anchor or primitive is absent, add a reusable engine extension first. Standard anchors include anatomical head, face, back/shoulder blades, lower back, limbs and surface regions. Attachments may add silhouettes (wings, horns, tails, fins, ears, claws) while core anatomy remains humanoid. Attachment transforms follow relevant body parameters and view mapping. Define occupancy, order, occlusion, cutouts, clearance and conflicts declaratively; a real overlap requires a compatible resolution, not silent clipping.

## 4. Smallest meaningful reusable components
Split anything that can be independently selected, removed, reused, colored, materialized, moved, deformed or layered. Examples: front/back hair, eyes/irises/pupils/highlights, independent ears and horns, wing base and detachable ornament, tail and decoration, garment surface coverage and detached trim. Use region IDs, masks, palette channels and bindings rather than baking variants. Keep continuous seams coordinated through shared geometry; do not split pixels arbitrarily if the pieces have no independent meaning. Species/outfit/theme packs are presets of independent asset IDs and parameters, not composite source artwork. Color changes never require duplicate source sprites. Derived caches and flattened exports are disposable.

## 5. Mask-first clothing
Skin-tight garment portions reuse the exact existing body geometry, deformation, silhouette and relevant shading through a coverage/color/material mask. A whole covered region may simply use a material override. Reuse an existing mask or generate a procedural mask before authoring a new one. A new pattern that cannot be represented procedurally may require a standalone mask/texture, but never a duplicate body drawing. Fitted tops, leggings, stockings, gloves and bodysuits follow this rule for all contact-surface portions. Independent art is reserved for silhouette-changing elements: loose sleeves, hanging fabric, skirts, raised armor, buckles, detached seams, trims with depth and similar geometry. A mixed garment uses both methods. No dedicated cup-size body sprites or independent skin-tight clothing art for each breast size. Surface masks bind to shared coordinates and deform identically across all supported morphs/views.

## 6. Species
A species is a recipe of humanoid-compatible material, skin and feature components, not a new fused body. A dragon may use scale texture/coverage, emissive markings, horns, ears, claws, tail and optional wings, independently usable with any other compatible species. Palette variations are data. Angel, bat, fairy and mechanical wings use a reusable back attachment contract; their geometry is independently authored only if no existing asset or procedural shape can serve.

## 7. AI authoring and quality
Provide canonical reference templates, full canvas/view coordinates, region/anchor maps, style guide, palette/lighting conventions, masks, accepted examples, machine-readable metadata and validation diagnostics so a contributor or AI can construct assets reliably. Input references are inspiration, not automatically production-ready. Decompose a request, reuse first, produce minimal missing components, inspect example compositions for concept approval when needed, then create and validate only requested assets. Verify anatomy, clean linework, consistent style/lighting, no gaps/seams, edge quality, deformability, all views, parameter extremes, combined morphs, garment clearance, occlusion and representative cross-pack combinations. Require review of visual evidence in addition to structural tests. Compatibility is a release gate across the supported domain, not an optional flag; any missing fit is unfinished work, not an accepted permanent exclusion. Intrinsically exclusive slots may use explicit replacement/occupancy rules rather than permit impossible simultaneous occupancy.

## 8. Demand-driven work
Track every requested change in GitHub Issues. Do not create speculative artwork lists or scheduled artwork generators/publishers. Contributors can claim discrete issues and submit reviewed assets. The user can request actual generation in chat. First classify the requested work and create only the minimal missing artwork issues. Existing assets, recolors, presets and code-only changes are implementation issues, not artwork requests. Do not commit finished character artwork until canonical mannequin approval.

See [asset contract](asset-contract.md) and [contribution workflow](../CONTRIBUTING.md).

## 9. VTuber-ready design
Option A (Balanced Modular Base) is the selected visual concept. Persona must support eventual parametric creation of rigged VTuber avatars, not merely static compositions. Canonical components preserve independent motion, occlusion, hidden coverage, shared deformation and motion bindings, with persistent design parameters separate from runtime tracking/animation. Follow [VTuber architecture](vtuber-architecture.md). Native model and layered authoring output precede verified external runtime export. No new artwork automation or speculative asset backlog.
