# Working on Persona

Start with the [design lock](docs/design-constraints.md#design-lock). Read the [mannequin](docs/mannequin-contract.md), [asset](docs/asset-contract.md) and [VTuber](docs/vtuber-architecture.md) contracts and [contribution workflow](CONTRIBUTING.md) before editing. The lock records design decisions and their sources. If a request would change one, identify the decision and get the owner's direction before replacing it. Record any approved change with its issue, tests and affected documentation.

## Preserve the design

- Option A (Balanced Modular Base) sets the adult humanoid anime direction. The neutral chest is nearly flat, EU AA at morph **0**. This overrides the illustration. Use the [six-sheet visual guide](docs/visual-reference.md). Phase 1 now covers front, left profile, right profile and back at neutral. Keep the existing AA–L experiments and v1 recipes working in diagnostics.
- Bind each part to the character’s anatomical side. Use the same ID in every projection. Never mirror the assembled character to generate an opposite view. Only symmetric source art may be shared. Remove a limb and its dependents together across all views and exports.
- The [review atlases](assets/mannequin/README.md) and [registration data](src/base-a.mjs) drive the main page. Keep neighboring parts on one axis and preserve their overlap. Inspect the joins and compare asymmetrical states at export resolution.
- The 18 PNGs in `assets/base-a/` are a registered concept reference. Preserve their provenance. Never promote these cutouts, a flattened export, a vector redraw or lab coordinates to production masters. See [Phase 1](docs/design-constraints.md#phase-1) and the existing component issues before touching artwork.
- Use one extensible 2.5D humanoid foundation. Split independently selectable, recolorable, movable or deformable parts and preserve hidden coverage. Use shared surface masks or material overrides for fitted clothing. Never duplicate bodies or garments by color, species or cup size. Keep attachments data-driven, recipes reproducible and identity separate from performance.
- Treat gray in the reference sheets and atlases as shading only. Bind every anatomical surface to [one skin material](docs/asset-contract.md#skin-and-outfit-masks). Keep the original PNG alpha and the independent colors of facial details. On load and reset, use `#fae1d8` and **Outfit → None**. Only optional clothing has an opacity control.
- Check the seven skin presets and **Custom** picker. Inspect ears, wrists, waist and ankles with each outfit mask at zero, partial and full opacity. Compare all four views, thumbnails and PNG exports.
- Keep artwork generation demand-driven. No speculative backlog, scheduled art jobs or unattended art publishing. Obtain canonical mannequin approval before finished character art. Preserve licensing and provenance. Exclude private references and credentials from publication.

## Work and verification

1. Find the existing GitHub issue first. Reuse #122 for the Base A review and its linked component issues where applicable. Create a tracking issue for new requests when authorized. Reference issue IDs in commits and PRs.
2. Inventory existing assets, masks, presets and bindings. Classify work as reuse, mask/material, binding/engine or genuinely new artwork. Split out only irreducible new art. Follow [CONTRIBUTING.md](CONTRIBUTING.md) for approval and review.
3. From the repository root run `node --test tests/*.test.mjs`. Serve with `python3 -m http.server 3000 --bind 127.0.0.1` for UI checks. Use [the route guide](README.md#local-development) so you test the right preview.
4. For review changes, check mobile and desktop, native pixels, registration, hide/solo/restore and transparent exports. Remove each limb separately and check all four projections and the four-view PNG. For geometry or bindings, check all supported morphs, views, anchors, interactions, masks and motion that apply. Report untested behavior and link unresolved issues. Passing tests alone cannot grant visual approval, rig compatibility or external export support.
