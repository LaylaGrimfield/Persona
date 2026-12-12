# Mandatory Persona development instructions

Read [design constraints](docs/design-constraints.md), [asset contract](docs/asset-contract.md), [mannequin contract](docs/mannequin-contract.md) and [contribution workflow](CONTRIBUTING.md) before changes. These are normative; existing prototype behavior is not an exception.

- Quality is an acceptance gate; expandability is the core functionality. Keep the 2.5D humanoid-only canonical mannequin, shared deformation, EU cup controls, and independent modular regions.
- Before implementing a requested change, find or create its GitHub issue; reuse existing open issues, split genuinely distinct work, link dependencies, and reference issue IDs in commits/PRs. No speculative backlog or idle library generation.
- Inventory reusable assets, masks, parameter controls and procedural operations first. Classify requests as preset/reuse, mask/material, binding/engine, or new authored geometry/art. Only genuinely irreducible new artwork receives an artwork issue. Masks that need authored artwork receive a narrowly scoped mask issue, never a new body or outfit base merely for recoloring.
- Skin-tight clothing MUST use the existing body surface and a color/coverage mask (or an existing mask, procedural mask, or full-region material override). No duplicate skin-tight body/chest/limb sprites or cup-size garment variants. Separate only geometry that genuinely departs from the body surface.
- Split every independently selectable, recolorable, removable, deformable or reusable component. Do not bake optional features together; packs are recipes referencing components. Previews and exports may flatten, but are never canonical assets.
- Species use humanoid body parameters, skin/material overlays and optional modular attachments; never require a separate species body. New categories and anchors are data-driven extension contracts, not hardcoded lists.
- AI-assisted work is explicitly requested by the user or undertaken by contributors on tracked requests; no scheduled/idle asset creation, publishing, or backlog filling. Keep existing artwork automations paused. No finished character art until the mannequin is approved.
- Do not claim compatibility without evidence. Validate across all supported body shapes, cup sizes and views, and test combinations with existing assets. Missing support blocks production acceptance; do not silently distort or declare permanent exceptions. Track unfinished work in issues.
- Preserve licenses and provenance; do not publish restricted source/reference images. Never commit secrets.

- Option A (Balanced Modular Base) is the approved visual concept, not final mannequin approval. Follow [VTuber-ready architecture](docs/vtuber-architecture.md): preserve rig-ready part boundaries, hidden coverage, stable motion bindings and separate identity/performance parameters. A layered PSD is an authoring handoff, not a fully rigged VTuber avatar. Do not claim external export until verified.

- Canonical neutral chest is nearly flat (EU AA reference, zero morph), overriding the chest shown in concept A. Larger cup options are additive independent morphs. Preserve masks and rig compatibility at neutral and all larger supported cups; never bake a larger minimum into the base.
