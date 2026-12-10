# Persona

Private character studio for roleplaying characters, reusable appearance assets and clothed character visualization.

## Privacy

The application stores character data locally in the browser; never commit personal character data or private assets. A private GitHub repository does not guarantee private GitHub Pages hosting. Use a private static host for sensitive deployments.

## Development

Serve the repository root with a static HTTP server (`python3 -m http.server 8080`). The initial application is dependency-free and uses native browser APIs. No account or backend is needed for local use.

## Scope

The built-in renderer produces stylized clothed figures. It is an initial procedural renderer, not a photorealistic human model. Character data and asset definitions are independent of rendering. See the development ledger for implemented features and known limitations.
