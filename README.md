# Persona 5 — Modular character and story studio

[Open Persona](https://laylagrimfield.github.io/Persona/)

Browser-only character library, exact raster character assembly and relationship atlas. Old rendering engines and local generation service are removed from the current source tree. Character IDs, relationship timelines, lore, metadata and legacy attachments remain readable in version-1 libraries. No browser data is erased.

## Use
All published assets appear in a single character editor. Choose or type any design value, including species. Existing Atelier reference artwork provides 648 combinations; internal registration families prevent misaligned layers from being mixed. Missing designs are not replaced with unrelated art. Submit generic selectors via the artwork request button to a GitHub issue. New reference concepts must be approved before production expands. Front and portrait previews use native-size raster composition. See [request and approval workflow](artwork/REQUESTS.md) and [manual contributions](artwork/CONTRIBUTING.md).

## Artwork production
Read [the art contract](artwork/ART_SPEC.md), [provenance](artwork/PROVENANCE.md) and [coverage queue](artwork/queue.json). Run `node scripts/audit.cjs --write` after manifest changes. Browser reports are exportable or explicitly submitted as GitHub issues; the canonical audit doesn't require private browser logs.

## Verify
`node tests/modular.cjs && node scripts/audit.cjs`; install Pillow then `python3 tests/raster.py`; install dev dependencies and Chromium (`npm install --ignore-scripts`, `npx playwright install chromium`), then `node tests/browser.mjs`. CI tests real browser composition and relationship persistence before deployment.
