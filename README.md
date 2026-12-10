# Persona 2.0

Anime-first character design and story relationship atlas. A local-first, dependency-free web application for creating casts, editing anime illustrations, and connecting characters with directed relationships, reciprocal roles, trust, closeness, status, and story milestones.

## Workspaces

- Character studio: illustration presets, appearance, body, wardrobe, reusable assets and lore. Four-view vector sheets and PNG/SVG exports.
- Relationship atlas: character-focused or full-cast graph, typed connections, editable dossiers and timeline. Character IDs are stable; deletion removes dangling connections.

## Data and privacy

The library remains in IndexedDB on your browser. Version 1 backups are migrated additively; legacy free-text relationship notes remain in lore. Export a JSON backup before clearing site data. No external API or server stores your characters. GitHub Pages publishes application code only.

## Development

Run `python3 -m http.server 8080` from the repository root, then open the local address. `node tests/smoke.cjs` runs regression checks. The current SVG illustration engine is parametric, not a fully rigged 3D or generative anime renderer. See DEVELOPMENT.md for limitations.
