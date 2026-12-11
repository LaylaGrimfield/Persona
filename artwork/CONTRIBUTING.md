# Manual artwork contributions

Persona uses ordinary transparent PNG and lossless WebP files. The public catalog accepts compatible registered non-explicit raster artwork from contributors without a proprietary editor or model dependency.

1. Choose a compatible registration family, or define a new manifest with its own species, dimensions, slots and canvas.
2. Place the original raster images in packs/<pack-id>/assets/. Use the existing manifest format for exact selector values and native-size image rectangles; preserve anchor alignment and transparency.
3. Add a new manifest path to packs/catalog.json when necessary. Record provenance and rights, regenerate artwork/queue.json using node scripts/audit.cjs --write, and run the existing tests. Commit validated files to GitHub.
4. The unified editor reads all published manifests automatically. Unverified candidates belong in artwork/staging/ until their alignment and complete appearance have been reviewed.

Do not upload private character libraries, notes or personal data. Automated production remains fully clothed and non-explicit. The project does not add a nude-body-specific production workflow.

For new or migrated upper garments follow the independent chestLayers contract in ART_SPEC.md. Preserve fixed sleeves and torso across size changes; do not generate fit variants using geometry modifiers. Test exact original reconstruction and separately authored sizes.

Every outfit must supply all twelve EU-style cup IDs aa,a,b,c,d,e,f,g,h,i,j,k as independent authored chest inserts, plus original archival artwork. See ART_SPEC.md for the mandatory matrix.
