# APPROVED AND MANDATORY — Atelier v1

The owner approved the exact [design sheet](APPROVED-MANDATORY-atelier-standard-v1.png) on 2026-12-12. **Every future generation and registration must follow it.** Older visual references are archival. This sheet is illustrative, not native production raster or verified physical measurement.

Read [standard.json](standard.json) before any generation. The original is also in the [private Drive kit](https://drive.google.com/drive/folders/1LxKlbtm2splt5SMmzzkOCdohzwl0mglG).

- Native 489 × 1521 RGBA. Front, left-facing side, back, same scale, pose and landmarks. Never fabricate missing views by rotation or mirroring.
- Keep the approved identity and style. Body base is a neutral adult fitting mannequin with opaque non-explicit coverage of intimate regions, independent of hair and wardrobe. Fully clothed wardrobe previews.
- Rear and front hair must be independent assets; base contains no hair. Each hairstyle has independently authored compatible front/side/back geometry and occlusion, arbitrary hairstyle IDs, no dependency on wardrobe or cup. No baked-in colours on any layer.
- AA–K calibrated against the provisional fixed 75 cm underbust; 36 view/size cells per chest-dependent design. Distinct front/side artwork, genuinely invariant back allowed only with documented equivalence. Original archival option separate. No geometry modifiers.
- Native alpha coverage, achromatic shading and separate named material masks; palettes external JSON, all colours individually selectable. No pre-coloured duplicates. All existing palette IDs preserved.
- Registration records in registrations.json require path, role (alpha/shade/material), view, slot, geometryId, x,y,width,height, and for material masks materialKey. Chest-dependent records include cup. Every new raster under packs/atelier-starter/assets must be recorded and neutral RGBA. The CI checks actual pixels, dimensions and source inventory. The immutable legacy hash list permits only unchanged existing previews during migration.
- Never count missing or concept-only assets as complete. Validate actual composites, measurements, masks, seams and protected pixels; complete all three views before closing #10. No new expansion until explicit owner approval.

## Runtime manifest format (5.5.0)

Use the existing slot resolver with `materialModel: "palette-mask-v1"`. Geometry selectors exclude colour IDs. Palette data is defined in JSON as `palettes[selector][optionId][materialKey] = [shadowHex, baseHex, highlightHex]`; fixed defaults use `palettes.fixed.default`. Each raster's `src` is its neutral shade image; `alphaSrc` may point to a separate alpha-coverage PNG. `materials: [{selector:"topColor",material:"fabric",mask:"packs/atelier-starter/assets/...png"}]` binds mask alpha to a palette. Every visible pixel must have at least one material binding. Masks and shade map share native rectangle. Multiple masks use normalized coverage weights. The fitting base raster is explicitly marked `fittingBase:true` and requires registered fixed and chest-size layers, palette maps and non-explicit coverage. The Base model control removes wardrobe slots only, preserving hair/face/size; it refuses unregistered legacy bases and missing sizes. `side` is the canonical view ID. Back invariant size sharing requires explicit documentation and validation; no invented views.
