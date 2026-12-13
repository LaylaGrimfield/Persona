# Contributing to Persona

Read [AGENTS.md](AGENTS.md) and the [design lock](docs/design-constraints.md#design-lock) and [visual guide](docs/visual-reference.md) first.

## Request-to-issue workflow
1. Search open and closed issues and inspect the asset catalog for existing implementation/reusable components. Reopen or reference prior work as appropriate; avoid duplicates.
2. Create or update one tracking issue for every requested change before implementation. Parent issues describe the desired result. Classify each component using [reuse-first rules](docs/asset-contract.md).
3. For each genuinely missing independently authored part or nonprocedural mask/texture, create one focused artwork issue linked to the parent. Do not create art issues for recolors, recipes, fitting changes, reused assets or hypothetical future variants. Group multi-view files and required reference shapes of one logical asset in one issue. For code/bindings/anchors/presets, use implementation issues. Do not pre-populate speculative art backlog.
4. Contributors claim an issue by commenting or assignment; clarify concept with the requester and obtain approval of representative examples when appearance is uncertain or new. Use approved mannequin references and machine-readable contracts. Do not create production character artwork before canonical mannequin approval.
5. Implement only requested scope, with modular source components and provenance. Submit a PR referencing the issue (e.g. Refs #123); provide screenshots/validation results and catalog changes. Use Fixes #123 only when all acceptance requirements are met. Do not merge unrelated assets or bake color variations.
6. Review structural and visual evidence across supported shapes, cup sizes and views. Keep issues open for failures, missing views or fit problems; record blockers and link dependencies. Close only after compatible source has been merged and verified; mark superseded/no-longer-needed work as not planned with explanation.

No idle/scheduled artwork creation or publishing is authorized. The user requests generation in chat, or contributors work on explicit issues. No issue itself grants permission to run an unattended artwork pipeline. GitHub Issues and PRs are the shared record.

## Issue types
Use the Change request form for features, presets, bindings, bug fixes and design work; use the Artwork form only after the reuse-first assessment identifies genuinely missing source art. Existing labels may be added by maintainers, but templates do not depend on them.

## Review checklist
- Follow the Base A adult humanoid design with neutral EU AA at zero. Record any approved design changes with the associated issue.
- For artwork and placement, compare front, left, right and back at the same scale. Confirm a missing left arm stays absent when turning and the right arm remains independently available. Repeat for the opposite side and legs. Preserve overlapping source pixels, joint alignment and export registration.
- Link the [GitHub Actions run](README.md#automated-checks) for the reviewed commit. Use its review images for visual checks. Repeat only a failing or uncovered check locally when needed.
- Reuse and mask-first decisions documented.
- Minimal, independent, versioned components with no fused optional features.
- Parameter coverage, deformation, anchors, occlusion and style validated with evidence.
- Licensing/provenance recorded, no restricted reference files or secrets.
- Issue and dependencies linked, unfinished work remains open.
