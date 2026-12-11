# Persona development ledger

## 5.0.1 — deployment compatibility and accessible fields

- Pinned Pages workflow to Ubuntu 24.04 after Ubuntu 26.04 prevented Playwright 1.51.1 from installing. Run #177 confirmed Chromium installation and initial raster preview, but timed out locating the hair selector.
- Added explicit accessible names to every editor field and stable field keys, versioned app loading, and browser assertions for real hair-pixel changes. Added diagnostic control and status logging on browser-test failures. Browser and deployment checks remain mandatory.

## 5.0.0 — modular reset

- Replaced old renderers with exact raster part selection and composition. Preserved original library schema version and IndexedDB location, relationship atlas, stable IDs, timelines, identity and lore. Legacy metadata/attachments survive export but are not rendered. Old source remains available through Git history.
- Bundled actual segmented Atelier Starter artwork, 18 WebP files, 648 colour combinations. One reference silhouette and hairstyle, not a calibrated cup-fit pack. Core Anime is an independent production draft with 249 missing layer variants at initial reset.
- Deterministic per-slot coverage audit. Browser logs remain local unless explicitly exported or submitted. Scheduled production checks a successful browser-tested deployment, prioritizes a coherent default assembly and works in small batches.
- No polished shape library, independent side/rear artwork or skin-compatible attachment anchors yet. All artwork remains fully clothed and non-explicit. Existing library and backups preserved; no browser storage deletion.
- JS harness selector and migration checks and local raster checks passed; GitHub Actions real Chromium tests must pass before release.
