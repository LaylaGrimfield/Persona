# Persona 4.2

Anime character design and relationship atlas. The default Anime Studio uses versioned, independently replaceable art layers and runs entirely in the browser. No Blender, model import, generation backend or API key is needed for this workspace.

## Illustrated template packs

Install a Persona illustrated-template JSON pack once in Anime Studio. The pack stays in separate browser IndexedDB storage and applies automatically to adult character previews. Six region colours can be customized without losing the source art's detail. The pack is backed up separately from character metadata; reinstall it when switching devices. Atelier 01 supports bounded live deformation of ten existing appearance parameters; other packs need their own calibration. Hairstyle, outfit design and pose remain fixed in this template. PNG exports preserve transparency. The starter vector pack remains available.

## Workspaces

- Anime studio: Core Anime starter pack, front and portrait, hairstyle, eye, expression, body width and outfit choices; colour changes; SVG/transparent PNG export.
- Relationship atlas: directed connections, roles, trust, closeness, histories and timelines.
- Legacy illustration: previous procedural SVG renderer and its existing controls.
- 3D (experimental): optional previous model importer and local generation adapter. See prior history in DEVELOPMENT.md.

All character metadata and relationships remain in browser IndexedDB. Export the library JSON before clearing site data. Optional 3D model binaries require separate backup. No migration of existing character records is needed for the layered studio: it resolves saved parameters at render time.

## Development

Serve the repository with `python3 -m http.server 8080` or use GitHub Pages. Run `node tests/smoke.cjs`, `node tests/layers.cjs`, `node tests/avatar3d.mjs` and `python3 -m unittest discover -s tests -p test_generator.py`.

See `docs/layer-pack.md` for the asset contract, layer order, scope and next milestones. The starter pack is a foundation, not finished professional-quality character art.

## Parametric 3D lab (4.3)

Experimental original clothed mesh generator, runs in the browser with Three.js from the pinned CDN. Shared proportion parameters drive rebuilt geometry, no external model or local backend. Select Parametric 3D lab. This is a geometry prototype, not a fully rigged or artist-quality character system. See DEVELOPMENT.md. Test with `node tests/mesh.mjs`.
