# Persona 5 — Modular character and story studio

[Open Persona](https://laylagrimfield.github.io/Persona/)

Browser-only character library, exact raster character assembly and relationship atlas. Old rendering engines and local generation service are removed from the current source tree. Character IDs, relationship timelines, lore, metadata and legacy attachments remain readable in version-1 libraries. No browser data is erased.

## Use
All published assets appear in a single character editor. Select published renderable design values, including species. Every logical part must be interchangeable. Existing legacy artwork still requires registration migration; changing one selector never rewrites another. Pending fit artwork is a tracked production gap, not a permanently restricted combination. Tops, bottoms and footwear are separately selected. Request new designs with the GitHub artwork issue form; no character data is sent. New reference concepts must be approved before production expands. Front and portrait previews use native-size raster composition. See [request and approval workflow](artwork/REQUESTS.md) and [manual contributions](artwork/CONTRIBUTING.md).

## Artwork production
Read [the art contract](artwork/ART_SPEC.md), [provenance](artwork/PROVENANCE.md) and [coverage queue](artwork/queue.json). Run `node scripts/audit.cjs --write` after manifest changes. GitHub artwork issues and the canonical audit are the production backlog.

## Verify
`node tests/modular.cjs && node scripts/audit.cjs`; install Pillow then `python3 tests/raster.py`; install dev dependencies and Chromium (`npm install --ignore-scripts`, `npx playwright install chromium`), then `node tests/browser.mjs`. CI tests real browser composition and relationship persistence before deployment.
