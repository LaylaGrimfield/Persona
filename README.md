# Persona — Atelier foundation

[Open Persona](https://laylagrimfield.github.io/Persona/)

Browser-local character library, layered artwork editor and relationship atlas. Atelier is the sole active preset. New bodies and artwork designs are paused until the existing preset is perfectly modular, including AA–K for every outfit geometry. All character layers must be colour-neutral reusable alpha/shading/material maps; independent palette presets supply all colours at render time. No colour-specific duplicate artwork. Other artwork is archived and not shipped. Existing profiles, relationships and saved choices remain intact; explicitly load Atelier to switch from an archived appearance.

Read [artwork contract](artwork/ART_SPEC.md), [workflow](artwork/REQUESTS.md), [foundation issue #10](https://github.com/LaylaGrimfield/Persona/issues/10) and [coverage](artwork/compatibility-report.json). Verify with `node tests/modular.cjs && node scripts/audit.cjs && node scripts/compatibility.cjs`, `python3 tests/raster.py` and `node tests/browser.mjs`. `node scripts/compatibility.cjs --complete` is the acceptance gate, not expected to pass until actual layers exist.

**Mandatory standard:** [Atelier approved v1](artwork/templates/atelier/v1/README.md). Front, side, back; 12 cup sizes; independent hairstyles and palette-neutral masks. Existing front preview is legacy migration debt.
