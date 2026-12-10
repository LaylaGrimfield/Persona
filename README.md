# Persona

Local-first character studio for roleplaying characters, reusable appearance assets and four-view SVG character visualization.

## Privacy

The application stores character data locally in the browser; never commit personal character data or private assets. A private GitHub repository does not guarantee private GitHub Pages hosting. Use a private static host for sensitive deployments.

## Development

Serve the repository root with a static HTTP server (`python3 -m http.server 8080`). The initial application is dependency-free and uses native browser APIs. No account or backend is needed for local use.

## Scope

The built-in renderer creates parametric SVG turnaround sheets with front, left, right and back views. It provides individual view selection, optional alignment guides, transparent SVG exports and PNG export. It is a stylized vector illustration rather than a photorealistic or rigged 3D model. Character data and asset definitions are independent of rendering. See the development ledger for implemented features and known limitations.
