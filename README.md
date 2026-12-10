# Persona 3.0

Anime-first 3D model studio and story relationship atlas. A local-first web application for creating casts, editing anime illustrations, and connecting characters with directed relationships, reciprocal roles, trust, closeness, status, and story milestones.

## Workspaces

- 3D anime studio (default): import clothed self-contained VRM/GLB avatars, orbit, orthographic views, portrait camera, VRM expression and material color controls, PNG and source export. Three.js 0.180.0 and three-vrm 3.5.5 are loaded on demand from jsDelivr; no character files are sent to the CDN.

- Character studio: illustration presets, appearance, body, wardrobe, reusable assets and lore. Four-view vector sheets and PNG/SVG exports.
- Relationship atlas: character-focused or full-cast graph, typed connections, editable dossiers and timeline. Character IDs are stable; deletion removes dangling connections.

## Data and privacy

The library remains in IndexedDB on your browser. Version 1 backups are migrated additively; legacy free-text relationship notes remain in lore. Export a JSON backup and original model binaries separately before clearing site data. Binary files are stored in the separate persona-models IndexedDB database. JSON imports retain references but missing files must be reimported. No external API or server stores your characters. GitHub Pages publishes application code only.

## Development

Run `python3 -m http.server 8080` from the repository root, then open the local address. `node tests/smoke.cjs` runs regression checks. The legacy SVG engine is still available. The new 3D viewer requires a licensed avatar file; built-in mesh generation, wardrobe swapping, UV tattoo baking and a general-purpose morph authoring pipeline are not implemented. See DEVELOPMENT.md for limitations.
