# Persona 3.1

Anime-first 3D model studio and story relationship atlas. A local-first web application for creating casts, editing anime illustrations, and connecting characters with directed relationships, reciprocal roles, trust, closeness, status, and story milestones.

## Workspaces

- 3D anime studio (default): generate a model from saved appearance parameters using the local generation service, optionally import self-contained VRM/GLB avatars, orbit, orthographic views, portrait camera, VRM expression and material color controls, PNG and source export. Three.js 0.180.0 and three-vrm 3.5.5 are loaded on demand from jsDelivr; no character files are sent to the CDN.

- Character studio: illustration presets, appearance, body, wardrobe, reusable assets and lore. Four-view vector sheets and PNG/SVG exports.
- Relationship atlas: character-focused or full-cast graph, typed connections, editable dossiers and timeline. Character IDs are stable; deletion removes dangling connections.

## Data and privacy

The library remains in IndexedDB on your browser. Version 1 backups are migrated additively; legacy free-text relationship notes remain in lore. Export a JSON backup and original model binaries separately before clearing site data. Binary files are stored in the separate persona-models IndexedDB database. JSON imports retain references but missing files must be reimported. No external API or server stores your characters. GitHub Pages publishes application code only.

## Development

Run `python3 -m http.server 8080` from the repository root, then open the local address. `node tests/smoke.cjs` runs regression checks. The legacy SVG engine is still available. The generator uses a separate headless model-building engine. Wardrobe swapping, UV tattoo baking and general-purpose morph authoring are not implemented. See DEVELOPMENT.md for limitations.


## Local generation

Persona's static GitHub Pages deployment cannot execute Blender. The local service hosts the same web app and accepts only same-origin requests on loopback. You do not need to import or export a model for each character.

1. Install and configure a working [Hamr](https://github.com/hrabanazviking/Hamr) environment with Blender, a compatible VRM add-on and appropriately licensed base assets according to upstream setup documentation. The adapter targets the inspected 0.8.0 CLI contract (`hamr build --spec ... --out ...`). Run `hamr check-env` to check the engine. Full generation has not yet been verified on a real engine installation.
2. Clone this repository and activate the environment containing the `hamr` executable. From the repository root run `python3 generator/server.py`.
3. Open http://127.0.0.1:8765/ in your browser. The app accepts appearance parameters in the 3D studio. Press Generate 3D character; the service builds a VRM and returns it to Persona, which stores the binary locally.
4. Existing GitHub Pages libraries are separate browser origins. Export their JSON and model binaries first, then import the JSON into the local app. Model files can be reassociated if needed.

The current adapter maps height, general build, shoulder width, leg length, colours, supported hair and eye settings, face shape and fitted tops/trousers. Unsupported styles are approximated; not every legacy parameter is mapped. The result depends on the external engine and compatible assets, not a bespoke hand-drawn anime model. It is not a validated production-quality renderer.

The service binds only to 127.0.0.1:8765, rejects external origins, limits inputs and one concurrent build, times out long jobs and removes temporary files. Do not expose it directly on the internet. It sends no character biography or relationships to the generation engine.
