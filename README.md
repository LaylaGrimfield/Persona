# Persona

Parametric 2.5D anime character designer. The project is restarting with an expandable neutral mannequin, not finished character artwork. Legacy raster layers and artwork automations remain retired and paused; no Misu assets are bundled.

## Mannequin lab v0.1

Run `python3 -m http.server 8080` from the repository root, then open http://localhost:8080. No dependencies or build step. Run `node tests/mannequin.test.mjs` for geometry contract tests.

The front-view mannequin is a geometric prototype, not approved proportions or production art. Chest size is a continuous 0–100 control interpolated between five independently specified geometric reference shapes. It does not scale the torso raster. The arms, legs, head, neck/shoulder segments, waist, hips and attachment coordinates remain unchanged. The fitted garment toggle demonstrates contour reuse, not general garment fitting.

See [foundation contract](docs/mannequin-contract.md) for extension and approval requirements. Do not commit any finished character or garment artwork until the mannequin is approved. No new artwork automation is authorized.
