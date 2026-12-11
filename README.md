# Persona 5 — Modular character and story studio

[Open Persona](https://laylagrimfield.github.io/Persona/)

Browser-only character library, exact raster character assembly and relationship atlas. Old rendering engines and local generation service are removed from the current source tree. Character IDs, relationship timelines, lore, metadata and legacy attachments remain readable in version-1 libraries. No browser data is erased.

## Use
Atelier Starter bundles 18 real raster assets and 648 complete colour combinations: one reference silhouette and long wavy hairstyle. No manual import required. Core Anime (artwork in progress) exposes planned shape selections; missing layers are logged, and incomplete characters do not render. Front view and portrait, native-size PNG export. Local packs have a distinct ID and embedded PNG/WebP images.

## Artwork production
Read [the art contract](artwork/ART_SPEC.md), [provenance](artwork/PROVENANCE.md) and [coverage queue](artwork/queue.json). Run `node scripts/audit.cjs --write` after manifest changes. Browser reports are exportable or explicitly submitted as GitHub issues; the canonical audit doesn't require private browser logs.

## Verify
`node tests/modular.cjs && node scripts/audit.cjs`; install Pillow then `python3 tests/raster.py`; install dev dependencies and Chromium (`npm install --ignore-scripts`, `npx playwright install chromium`), then `node tests/browser.mjs`. CI tests real browser composition and relationship persistence before deployment.
