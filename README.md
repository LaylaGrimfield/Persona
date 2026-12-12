# Persona

Parametric 2.5D anime character designer. The project is restarting with an expandable neutral mannequin, not finished character artwork. Legacy raster layers and artwork automations remain retired and paused; no Misu assets are bundled.

## Mannequin lab v0.1

Run `python3 -m http.server 8080` from the repository root, then open http://localhost:8080. No dependencies or build step. Run `node tests/mannequin.test.mjs` for geometry contract tests.

The front-view mannequin is a geometric prototype, not approved proportions or production art. Chest size is a continuous 0–100 control interpolated between five independently specified geometric reference shapes. It does not scale the torso raster. The arms, legs, head, neck/shoulder segments, waist, hips and attachment coordinates remain unchanged. The fitted garment toggle demonstrates contour reuse, not general garment fitting.

See [foundation contract](docs/mannequin-contract.md) for extension and approval requirements. Do not commit any finished character or garment artwork until the mannequin is approved. No new artwork automation is authorized.

## Cup controls and procedural generation

The lab includes EU-style cup labels AA through L and a continuous fine adjustment. These are provisional artistic anchors, not physical bra measurements. A future measurement model must independently represent underbust/band size and bust circumference; do not infer them from front-view width alone.

The versioned recipe generator derives reproducible parameter values from a seed and an index. The lab can preview and export up to 1000 recipes per batch, and subsequent batches can start at any valid index. Only the chest morph is implemented, so these are not finished or guaranteed unique anime characters. Run `node tests/recipes.test.mjs` to test 10,000 indexed recipes.

## Governing design and contributions

Quality is an acceptance gate; expandability is the core functionality. Persona uses a humanoid-only canonical mannequin, independently reusable assets, mask-first skin-tight garments and data-defined extensions. Species are compositions of material and attachment components. AI or humans can author missing assets on demand; no idle artwork generation is authorized.

Read [mandatory design constraints](docs/design-constraints.md), [asset contract](docs/asset-contract.md), [contributor workflow](CONTRIBUTING.md), and [agent instructions](AGENTS.md). Use GitHub Issues for all requested changes; create individual artwork issues only for genuinely missing reusable source components. These documents describe target behavior, not completed runtime features.

## Approved visual direction and VTuber goal

Option A, Balanced Modular Base, is approved as the visual concept; the production mannequin still requires validation and approval. Persona targets parametric VTuber model creation with reusable rig-ready 2.5D components, in addition to static illustration. See [VTuber-ready architecture](docs/vtuber-architecture.md) for milestones and export limitations.

The neutral mannequin defaults to the EU AA artistic reference (zero chest morph). Larger sizes are optional independent deformations; the Option A concept's illustrated chest is superseded by this correction.

## Layer inspector
Open `/inspector.html` from the local server. Inspect 18 independent procedural render regions, solo/hide/export individual full-canvas SVGs, compare chest morphs and test a material override. Matte non-explicit technical mannequin only, with provisional head proportions; the existing shared source curves are clipped into inspection regions, not final independently articulated artwork. Front view only. Run `node tests/layers.test.mjs`. User review is tracked in #119.

## GitHub Pages deployment
The site is deployed from `main` by `.github/workflows/pages.yml` after the three Node test suites pass. Set repository Settings → Pages → Build and deployment → Source to GitHub Actions. Only the static runtime pages, modules and optional asset directory are staged. The deployed `version.txt` contains the exact commit SHA. Manual reruns are available in Actions. This deployment is separate from artwork production; no scheduled artwork jobs are enabled.

## Option A visual studio
The home page is now the responsive anime-style vector studio (front-view, review candidate). Its original redraw follows the approved Option A concept sheets with a matte outfit surface, 35 independently inspectable parts, face components, palette controls and isolated chest morph. The previous lab is preserved at `lab.html`, and the old region inspector at `technical-inspector.html`. `inspector.html` opens the new studio Layers tab. Run `node tests/anime-art.test.mjs`. Actual animation, side/rear art and visually approved anatomy remain outstanding; the new vector artwork is provisional and not claimed to be an exact pixel reproduction of the concept art. See #121.

## Actual Base A artwork review
The home page now displays 18 transparent raster PNG assets extracted from the approved Base A illustration, not a vector redraw. See `assets/base-a/manifest.json`. Independent visibility/solo/download and visible composite export; touch-responsive layout. The earlier vector editor remains at `vector-studio.html` for diagnostics only. The source is flattened: face is not separated, chest size is not calibrated to AA, rig and hidden joint overlap are not implemented. Review-only. Run `node tests/raster-review.test.mjs` for exact blob and dimension verification. See #122.
