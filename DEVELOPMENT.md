# Persona development ledger

## Atelier — flat fixed blouse and isolated replacement overlays (#18, #51–63)

- Replaced hollow fixed blouse with independently drawn flat, fully clothed torso and straight placket; removed residual bust-specific shading through lower torso. New replace-region-v1 composition replaces the complete chest rectangle on an offscreen garment canvas, never blends it with the fixed torso or clears underlying body. Original reproduces the pinned repaired source byte-for-byte; twelve separately rasterized crisp cel-shaded front previews use differing contour and folds, no runtime warping or broad feathering. They are still provisional stylistic sketches with unchanged overall outer silhouette, not calibrated physical size geometry. Complete covered fitting base and garment edge/style refinements remain open. Previous raster maps remain archived in Git. Added native masks, original reconstruction and replacement validations.

## Atelier — fixed blouse and front size previews (#18, #51–63)

- Single repaired blouse and fixed garment layer, original exact split and twelve independently authored visual chest inserts. All sizes share one mask with the same outer alpha and fixed arms/shoulders/waist; cloth volume cues vary inside the authored chest region. All three top colour palettes remain available. Front visual previews are not measured geometry; #52–63 remain open for calibrated artwork, and compatibility audit excludes them. No base/side/back coverage claimed. Original and fixed layer registered on main. Tests verify distinct images, source split, fixed pixels and real selection rendering.

## Front skirt hem regression repair (#19)

- Restored three damaged fabric edge segments with neutral hem ink and added a palette-driven 194×33 leg underlap at (148,982) beneath the immutable legacy body. This repairs transparency gaps revealed by removing foreign pixels from the skirt, preserving actual separation between the legs. Three skin palettes and all three skirt palettes remain independent. Tested all nine combinations in browser regression; the temporary underlap must be retired when the complete hair-free fitting base replaces the legacy cutout. No extra foundation coverage claimed.

## 5.6.1 — expanded full-body viewer

- Full-body preview now has a touch-sized Expand button opening the current rendered character in a viewport-filling native dialog on phones and large overlay on desktop. Preserves native pixels/aspect ratio and current appearance; close or Escape restores compact editing. Added mobile browser regression tests for size, pixels and selection persistence.

## 5.6.0 — mobile-first editor and commit-based asset tracking

- Compact phone layout, touch-size controls, collapsible character library and production details, persistent live artwork preview, adaptive relationship view and wider-screen layout. Existing IDs, exports and local data retained; added 360px Chromium regression checks.
- Asset issues close after verified production registration commit on main. Deployment/test status remains separate and regressions are reopened. Prioritize visible front clothed chest variations for rapid owner feedback, without claiming physical calibration from front-only art.

## Atelier — independent front skirt (#19, request #10)

- Registered a single native 397 × 477 skirt shade and fabric mask, at (45,528), preserving existing ivory, charcoal and sage choices and all 648 combinations. Original three WEBPs retained. Removed captured blouse/skin at the curved waistband and hem only (1,381 alpha changes; all other source alpha retained); no geometry deformation. Alpha-weighted RGB MAE 1.32, 2.52, 1.61/255 for ivory, charcoal and sage. Isolated comparison visually inspected; adds tests for palette fidelity, geometry invariance, actual interface selection and PNG export. No new size/view claims.

## Atelier — independent front iris geometry (#10)

- Source eye sprite partitioned into 128 fixed near-neutral ink/catchlight pixels and 682 iris pixels, with separate pigment (555 pixels) and reflection (127 pixels) material maps. All three archived eye colour sprites have identical alpha; exact source coverage and native position preserved. Shared geometry fitted to blue, green and brown palettes; visible-pixel RGB MAE 5.65, 5.35 and 5.87/255 respectively; comparison inspected. No new eye shape claimed: eyelid/face structure remains in the legacy base and must be reconstructed for a fully hair-free face. Added manifest registrations, selection checks, raster fidelity tests and browser colour isolation. No side/back or cup cells claimed.

## Atelier — front footwear palette migration and hair cleanup (#10)

- First runtime palette-migrated geometry: one neutral native shoe shade and leather mask serve both brown and black. Exact source alpha retained, no registration or selection changes; alpha-weighted RGB mean absolute errors 2.77/255 brown and 2.44/255 black against legacy art, visually compared. Slight highlight colour differences remain; original sources retained. Added source-fidelity, shared-geometry, and browser isolation checks. Front hair r02 removes identified background/foreign source pixels and remains staged pending reconstruction. No new view or cup coverage claimed.

## 5.5.0 — Three-view and palette-layer runtime infrastructure

- Always expose Front, Side, Back and Base model (neutral covered fitting base) controls. Missing views or unregistered fitting base show pending and disable export; wardrobe/hair selections are preserved. Added native per-material palette ramp rendering, alpha-map support, independently authored base chest insert support and browser/unit checks. Existing front artwork remains the legacy fallback; no new registered view, base or palette artwork claimed. Hair remains independent of wardrobe; future front/rear hairstyle assets use the mandatory standard.

## Atelier — approved mandatory standard v1

- Exact owner-approved visual sheet pinned in artwork/templates/atelier/v1 and Drive; machine contract, registrations and immutable legacy exceptions added. All future assets require front/side/back, AA–K matrix, independent hair and achromatic masks. CI checks new raster files. Existing artwork remains legacy; no claimed complete three-view production.

## Atelier — EU cup calibration

- Owner rejected the concept sheet's compressed AA–K range. Added explicit 2 cm circumference-difference targets with a provisional fixed 75 cm underbust, original uncalibrated, and same-scale fully clothed front/side fitting evidence requirements. I–K extend the European progression. No new size artwork or measurement verification claimed.

## 5.4.1 — Hide body frame selector

- Atelier is the sole active body. Removed the redundant body frame control, retained internal reference registration and saved appearance data, and updated the browser regression test and artwork contract. Breast size remains independent.

## Atelier — palette-first artwork requirement

- Owner requires colour-neutral reusable alpha, shading and material masks for every character part, with colour exclusively supplied by independent runtime palette presets and custom overrides. One fixed blouse and thirteen chest geometries (original + AA–K) serve all three existing blouse palettes; no duplicate colour artwork. All existing colour IDs and combinations remain available. Existing coloured rasters are temporary legacy sources, not compliant production. Updated design/workflow and acceptance audit; actual material rendering, mask migration and visual verification remain pending in #10.

## 5.4.0 — Atelier-only foundation reset

- Owner deliberately retires Core Anime from active catalog and Pages deployment, freezes expansion and consolidates work into #10. Native Atelier rig is the only current production target. Previous code, assets, approvals and cross-body baseline retained in repository/history. Current reports quantify remaining Atelier work, not retired cross-body debt. Profiles remain intact. No completed segmentation or size coverage claimed by this scope reset.

Historical entries below describe superseded scopes.

## 5.3.8 — Mandatory AA–K wardrobe size matrix

- Owner requires all twelve EU-style cup labels AA,A,B,C,D,E,F,G,H,I,J,K for every outfit and all applicable registrations. Selector and regression checks expanded, original remains archival, custom IDs remain supported. Artwork production contract requires distinct authored inserts and unchanged fixed arm geometry; unproduced variants remain pending, not fabricated. Issue #10 tracks migration; no claim of completed artwork or deployed tests.

## 5.3.7 — Native chest layer migration infrastructure

- Removed the runtime upper-garment warp and its manifest calibration fields; native-size chest insert selection and fixed upper artwork are supported, including custom saved size IDs. Pending sizes are clearly labeled and display the unchanged original until authored replacements exist. Added schema checks, synthetic layer-plan regression tests, raster split checks and browser pending behavior tests. Existing production images are not yet split; no additional authored size assets or deployment acceptance claimed. Full art migration must track all upper variants and pass visual checks. Updated artwork worker contract; do not resume fitting modifiers.

## 5.3.6 — Complete published average-frame hair combinations

- Created distinct short-wavy and long-straight front/rear hair shapes using tapered masks and actual original hair textures. Four colours each; all eight assembled appearance previews inspected. The manually adapted designs are less polished than individually illustrated hair; retain originals for future refinements. 16 additional raster registrations. 59/130 raw canonical obligations (71 outstanding); the 6 remaining average-frame entries are duplicate legacy internal cup registration metadata, no longer exposed as user options. All 82,944 combinations of currently published non-frame selectors resolve on average frame, before breast sizes. Legacy reference-frame migration still outstanding; no claim of universal completion.


## 5.3.5 — Reference facial variants

- Extracted actual legacy eye/eyebrow artwork with alpha masks, mirrored the visible eye to restore fringe-hidden portions, registered to the average face in all three existing eye colours, and extracted the original smile as skin-independent lip ink. Inspected face renders in all three skin tones. Four new raster registrations; 43/130, 87 outstanding. 41,472 average-frame combinations before breast sizes, covering both existing complete hairstyles, all current colours and wardrobe choices, both eye styles and expressions. Remaining average cross-hair shapes and canonical reference body still require actual art and validation.


## 5.3.4 — Registered cross-fit blouse

- Reconstructed the source hair-cutout shoulder fabric, independently fitted long sleeves to average-frame arm anchors using monotonic piecewise mapping, added a skin-matched neckline patch behind the garment, and retained actual blouse texture and native garment seams. All three top colours and calibrated breastFit values included. Visually inspected four combinations. Existing T-shirt composites in all three skin tones had zero visible changed pixels above the 12-unit threshold and no new silhouette pixels. Three additional upper registrations and three base replacements. 39/130 canonical registrations, 91 outstanding; 10,368 average-frame design combinations before independent breast sizes. No claim that all legacy-frame, facial or hair geometry fits are solved.


## 5.3.3 — Average-frame cross-wardrobe migration

- Registered the existing Atelier long wavy hairstyle to the average rig in four actual colours, with separate foreground/back hair. Registered skirt and dress shoes in all published colours, using a common transform for original lower legs and dress shoes and recolouring the legs to the current skin. Three updated skin bases include lower-leg coverage; tested that the original pants-and-boots composite has no visible delta >12 RGB/alpha units or new silhouette pixels. Inspected five actual mixed composites. 13 new coverage entries; 3 base replacements. Universal report 36/130 (94 remaining); 5,184 registered average-frame combinations without breast variants. Existing source images retained. Blouse prototype still has source hair/neckline cutouts and sleeve geometry mismatch; not published. Distinct unsupported hair combinations, legacy frame and facial cross-fits remain debt; #9 stays open.


## Internal legacy garment fit correction

- The invisible historical `cup` selector could block otherwise valid garments after changing body/wardrobe. Catalog resolution now picks an existing exact registered upper based on frame, style and colour, retaining the user's independent breastSize and every other selector. The renderer uses the resolved registration keys. No missing raster is substituted. Compatibility audit remains unchanged because outstanding physical registrations still need work.


## 5.3.2 — First universal compatibility artwork batch

- Added 15 lossless recoloured raster layers from the registered Core Anime originals: 6 matched front/rear hair colours, 2 skin tones, 2 iris colours, 2 tops, 2 trousers and 1 footwear. Preserved alpha, original geometry and native registration; visually inspected four actual mixed-colour composites. All 648 combinations of these six independent colour selectors are covered on the existing average casual design, with breast fitting preserved. Universal audit improves from 8/130 to 23/130; 107 gaps remain. No new published logical choices, no fabricated shapes, no baseline modification. Legacy cross-body clothing still needs garment-independent covered base artwork, accurate hair/expression geometry and visual registration. Issue #9 remains open.


## 5.3.1 — Independent breast size

- Added Original, A, B, C and D to the character editor, persisted independently of garment registration and other selections. Calibrated all four existing upper garment images (one Core Anime tee, three Atelier blouse colours) with localized chest fitting, preserving native placement, shoulders/cuffs/waist. Offline previews visually inspected for both body references. Runtime uses actual raster resampling and caches fitted images, no whole-body scaling. Validator requires every future upper raster to carry a complete fitting template. Browser tests assert four distinct rendered images on both existing references and persistence. Legacy artwork and sizes retained; universal migration remains outstanding. This is illustrative rather than physical cup measurement.


## Universal compatibility CI gate (#9)

- Canonical rig metadata and immutable migration baseline, exact cross-fit report: 8/130 currently registered obligations, 122 outstanding. CI blocks new missing obligations and removal of already published choices. Full migration remains outstanding until --complete passes and visual checks pass. Both worker instructions point to verified permanent Drive reference PNGs and exact raster archive; #9 tracks all remaining cross-fit work.


## Universal interoperability migration (5.3.0)

- Owner requires all logical parts to work on all bodies, species and fits. Split outfit into independent top, bottom and footwear selectors, migrate old saved outfit IDs, and preserve unrelated choices during ordinary edits. Missing cross-fit combinations are displayed as pending rather than changing the design or inventing raster files. Existing fully registered presets remain explicit recovery shortcuts.
- Established a persistent Drive reference kit based on the registered Core Anime rig, with coordinate/slot guides and transparent canvas. Artwork migration remains open: re-register existing Atelier artwork, complete all cross-body variants, and enforce coverage before publishing new options. No physical asset compatibility claimed merely from UI changes.


## Core Anime first production assembly (#1)

- Registered the eight approved default source PNGs into native 768 × 1536 positions; isolated alpha bounds, independently positioned head/neck and arms, resampled mismatched artwork to the approved reference pose, then alpha-composited all slots in manifest order. Visually inspected the actual 384 × 768 composite: hair and face align, garment seams overlap and full figure renders. No generated substitutes or reused geometry claimed as alternate shapes. Exact original source images remain in staging.
- Added eight native transparent raster parts to Core Anime 0.1.1 and regenerated coverage: 8/249, 241 pending. The average frame / casual / short straight brunette default is now eligible for the editor; keep draft true for missing variants. Updated unit and real-browser tests to require the new option, actual raster rendering and persistence. CI and deployment must still pass; #1 and #7 remain open.


## Simplified multi-concept workflow test — issue #7

- Verified owner approval of both distinct rev-01 concepts, https://github.com/LaylaGrimfield/Persona/issues/7#issuecomment-7634368884. Batch `issue7-rev01-batch02` adds one original garment source sheet for concept-01 to staging. Drive readback SHA-256 and Git blob SHA match the source. Not a registered native layer or accepted assembly; concept-02 source and all fit/colour coverage remain pending. The erroneous second output was discarded. Core Anime remains 0/249 production layers.

## Victorian gothic outfit concept review — issue #7, rev-01

- Publisher transferred two original 1536 × 1024 RGB concept sheets from the private Drive handoff `issue7-rev01-batch01` into `artwork/staging/concepts/7/rev-01/`. Source SHA-256 checks passed; concept approval and modular registration/coverage remain pending. No production layers added; Core Anime stays 0/249.

## Core Anime source recovery completed — 2026-12-11

- Recovered the remaining original front-hair layer, complete anchor reference and earlier garment source sheet via the private Drive bridge. All eight candidate slots and two reference/source PNGs are now staged. No registration, opacity or visual assembly acceptance claimed; Core Anime production coverage remains 0/249.

## Core Anime candidate recovery — 2026-12-11

- Recovered seven original generated PNG candidate layers via private Drive binary transfer. Reference approval: https://github.com/LaylaGrimfield/Persona/issues/1#issuecomment-7630022185 ; source concept commit 5fbfc72c1b696ea43b9da1dc77023419940923ff. No registration or production acceptance claimed. Front hair and source references pending recovery. Core Anime remains 0/249 accepted.

## Core Anime reference approval — 2026-12-11

- Verified direct owner approval of rev-01 concept-02 (soft painterly direction), exact source commit 5fbfc72c1b696ea43b9da1dc77023419940923ff, and successful Pages run #185. Recorded approval and slot coverage matrix in artwork/staging/concepts/1/rev-01/approval.json. Registration remains unverified; no modular layers accepted. Default assembly requires eight aligned slots before it can render. Alternate designs remain subject to separate concept approval.


## Core Anime reference review — issue #1, rev-01

- Manual scheduled-task run verified successful Pages workflow #184 for Persona 5.2.0 and six open artwork issues. Generated two reference sheets and committed both original PNGs plus two lossless review panels. Issue #1 requires owner approval of one exact concept revision before modular production. No production assets added; Core Anime remains 0/249. Downstream issues depend on reference approval.


## 5.2.0 — issue-driven artwork production

- Replaced free-text artwork fields with published-only compatible selectors. Internal native registration remains intact; switching options may require an explicit confirmation of dependent selection changes. Private identity, lore and relationship data remain editable.
- Added GitHub artwork issue form and six seed requests. New categories and compatible variants are handled by the scheduled worker with reference approval and per-request coverage matrices. The application links to the blank issue form without profile data.
- Added authored-layer join tests and browser checks for published options and issue links. Existing incomplete saved designs are preserved. Browser CI and deployment must still pass.


## 5.1.0 — shared catalog and concept requests

- Removed the pack selector and local pack installation from the active editor. All bundled registration families contribute to one catalog with editable text options. Existing Atelier artwork and character IDs are retained. Incompatible image coordinates are kept separate internally.
- Custom species and unknown appearance options produce generic concept requests. Explicit GitHub issue submission is necessary because static Pages cannot write authenticated repository data. Character data remains local.
- New designs require 2–3 committed complete concepts and owner approval before modular expansion. Existing Core Anime staging requires this review as well. Added contributor instructions for general raster artwork.
- Shared-catalog resolver, 648 existing combinations, custom dragon request, persistence and registration-isolation tests passed in a JavaScript harness. Real-browser CI and deployment still need confirmation.


## Core Anime source production — 2026-12-11

- Published all 11 generated PNG sources in artwork/staging/core-anime/2026-12-11-batch-01/; no private artwork gallery. Original RGBA decode passed locally, but registration and visual composition remain pending. Production count remains 0/249 until accepted artwork is verified. Updated artwork contract and provenance to require GitHub binary commits for all future scheduled production.

## 5.0.1 — deployment compatibility and accessible fields

- Pinned Pages workflow to Ubuntu 24.04 after Ubuntu 26.04 prevented Playwright 1.51.1 from installing. Run #177 confirmed Chromium installation and initial raster preview, but timed out locating the hair selector.
- Added explicit accessible names to every editor field and stable field keys, versioned app loading, and browser assertions for real hair-pixel changes. Added diagnostic control and status logging on browser-test failures. Browser and deployment checks remain mandatory.

## 5.0.0 — modular reset

- Replaced old renderers with exact raster part selection and composition. Preserved original library schema version and IndexedDB location, relationship atlas, stable IDs, timelines, identity and lore. Legacy metadata/attachments survive export but are not rendered. Old source remains available through Git history.
- Bundled actual segmented Atelier Starter artwork, 18 WebP files, 648 colour combinations. One reference silhouette and hairstyle, not a calibrated cup-fit pack. Core Anime is an independent production draft with 249 missing layer variants at initial reset.
- Deterministic per-slot coverage audit. Browser logs remain local unless explicitly exported or submitted. Scheduled production checks a successful browser-tested deployment, prioritizes a coherent default assembly and works in small batches.
- No polished shape library, independent side/rear artwork or skin-compatible attachment anchors yet. All artwork remains fully clothed and non-explicit. Existing library and backups preserved; no browser storage deletion.
- JS harness selector and migration checks and local raster checks passed; GitHub Actions real Chromium tests must pass before release.
