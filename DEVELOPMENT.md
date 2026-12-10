# Persona development ledger

## 4.4.0 — chest fit and secondary motion

- Added saved bust parameter to the 3D lab. A bounded local front-depth deformation of the opaque upper garment changes actual 3D vertices without width scaling or changes to triangle topology. It is an approximate clothed silhouette, not a separate anatomical mesh or simulated garment.
- Added user-triggered movement preview and damped spring secondary motion for hair locks. No continual animation at rest; secondary hair motion can be switched off. No skeletal or tissue simulation.
- Existing geometry checks plus localized depth, topology, spring rest and damping tests passed in JavaScript harness. Browser rendering and deployment remain unverified.

## 4.3.3 — screenshot defects and versioning

- Versioned application and mesh module URLs and added an explicit mesh engine version to the preview status. Previous deployment #165 confirmed successful, but reported screenshot resembles the older sphere-eye prototype.
- Fitted scalp crown to the head profile, rounded chin, increased head and face detail sampling, reduced eye surface offsets, adjusted neck and trouser overlap and replaced interior-voxel material assignment with deterministic garment landmarks. Reduced portrait zoom.
- All existing geometry tests and added garment-region checks passed in JS harness. Browser visual verification remains outstanding.

## 4.3.2 — continuous clothed shell

- Added bounded implicit surface union and indexed marching tetrahedra for the main clothed figure. Torso, sleeves, arms, palms, trousers and neck share one connected surface with material groups and shared normals. Head, fingers, hair and shoes retain separate detail meshes. Parameter updates are debounced.
- Six shell configurations verified connected closed topology, valid indices, positive signed volume and material groups in a JavaScript harness, alongside 99 previous configurations. This is a unified exterior shell, not a fully rigged anatomical body or independently fitted clothing system. Grid remeshing can soften sharp seams. Browser performance, appearance and Pages deployment unverified.

## 4.3.1 — mesh sculpting pass

- Replaced per-ring easing with shape-preserving cubic interpolation. Added continuous head relief for the nose bridge, cheeks and shallow eye sockets, surface-following eye artwork, eyelids and mouth curves. Added tapered hair meshes, palm/finger/thumb geometry and a trouser yoke, and revised sleeve and arm transitions.
- Preserved browser-only generation, saved character parameters and all other workspaces. Still uses intersecting closed meshes rather than a single rigged character surface; no physical simulation or professional artwork guarantee.
- Existing 99 configuration tests plus detailed part, bald selection and outward winding checks passed in JS harness. Actual rendered appearance and deployment not verified.

## 4.3.0 — original browser mesh lab

- Added a separate browser-native parametric 3D prototype. Closed ring loft geometry is rebuilt from shared landmarks and saved parameters; original clothed torso, trousers, sleeves, head, eyes, hair, hands and footwear. Three.js renders the meshes locally using the existing pinned CDN import map. No Blender, avatar assets, import or service.
- Baselines reference British adult anthropometric estimates (https://amesweb.info/ergonomics/anthropometry-definition.aspx); NASA Appendix E (https://www.nasa.gov/reference/appendix-e-vol-2/) provides further anthropometric context. Stylization ratios and cross-section profiles are original design estimates, not measured anatomical surfaces.
- 99 geometry configurations passed in a JavaScript harness, including closed indexed topology and parameter response. Existing studio remains default. No connected skeletal mesh, rigging, professional anime artwork, physical garment simulation, tattoo projection or individual wardrobe assets yet. WebGL/browser appearance and Pages deployment unverified.

## 4.2.0 — parametric Atelier rig

- Added bounded, calibrated inverse image deformation for Atelier 01, using saved height, build, shoulder, waist, hip, clothed bust fit, leg length, face width, jaw width and eye size parameters. Neutral geometry preserves original pixels exactly; other positions use alpha-aware bilinear resampling. Full-body and portrait exports use the same warped image. Material recolouring is cached independently.
- Other packs stay colour-only until individually calibrated. Existing hairstyles, garment designs, pose and decals are not interchangeable on this raster template. Visual review remains required; extreme proportions are not supported by this fixed-image rig.
- Ten parameter-response tests, neutral identity, monotonic coordinate mapping and crop bounds passed in a JavaScript harness. Browser performance, visual quality and Pages deployment not verified.

## 4.1.1 — exact material mask decoding

- Decode PNG mask samples directly rather than using browser Canvas readback. This avoids colour conversion and privacy-related pixel modifications to integer region labels. Existing Atelier 01 pack is valid and needs no regeneration. Added strict dimensions, bounded decompression and PNG row-filter checks.
- Added tests for all five PNG filter modes, split IDAT chunks, invalid labels and dimensions. Browser deployment remains to be verified.

## 4.1.0 — illustrated raster templates

- Added local raster pack installation, dimension and material-mask validation, browser persistence, six independently recolourable regions, front and portrait preview, PNG export and library thumbnail integration. Adult illustrated template remains separate from legacy and starter vector artwork.
- Atelier 01 art pack is supplied separately because the repository connector does not accept local binary uploads. One-time pack installation, not per-character import. Fixed geometry, outfit and hair; not yet a full interchangeable sprite collection. Decals remain saved but do not render on this template.
- Pack schema and colour isolation tests passed in JavaScript harness; actual browser installation and deployment remain unverified.

## 4.0.0 — layered anime studio, first milestone

- Default browser-only studio uses a new trusted static asset manifest and independent layer composer. Core Anime starter includes 50 authored layer records, 12 hair choices, four eye shapes, six mouth expressions, four matched outfits and three shared body width variants. Front and cropped portrait render from the same recipe. Existing data remains intact; unsupported legacy controls are not shown in layered editor.
- SVG preview preserves resolution-independent source artwork; PNG export uses canvas. Basic existing decals are view-aware, with sleeve occlusion. Existing relationship atlas and experimental/legacy workspaces retained.
- 1152 front/portrait compositions and validation checks passed in JS harness. No actual browser screenshot verified. Starter vector artwork is not a finished professional illustration pack, and side/rear views and independent wardrobe modules remain to be authored. See docs/layer-pack.md.

## 3.1.0 — parameter-driven generation adapter

- 3D studio now exposes saved appearance parameters and a Generate 3D character action. Model import is optional. Added a local loopback-only service that translates allowed appearance parameters into a Hamr character spec, invokes the documented headless build CLI, validates a rigged VRM result, returns it to the browser and reuses local avatar storage. No manual per-character model upload.
- Existing library, relationships, and legacy artwork are preserved. Generation needs separately configured Hamr/Blender/base assets and a local app origin. Static Pages cannot generate models alone. Current mapping is partial, and actual engine output quality, clothing fit and live browser rendering are unverified. No claim of complete self-contained character generator.
- Added Python mapping/validation tests to the Pages workflow; actual external model build remains a separate integration test.

## 3.0.0 — 3D avatar foundation

- Added separate default 3D workspace with lazy Three.js/three-vrm loading, self-contained VRM/GLB imports, native avatar materials, orbit, orthographic camera presets, portrait view, facial expression controls, material color editing, PNG and original model exports.
- Binary models remain local in a separate IndexedDB database. Per-character references and expression/color settings are normalized in existing JSON library; the original binary must be backed up separately. Imports reject external resource URLs and unsupported required compression.
- Legacy SVG studio, existing character records and relationship atlas retained. No bundled model, full mesh editor, clothing swapping, UV tattoo transfer, model morph authoring or multi-view 3D sheet yet. Model quality depends on imported artwork.
- Existing regressions and GLB validator checks passed in JS harness with ASCII text codec shim; actual WebGL/browser import and deployment still require verification. Pages workflow packages new module and runs avatar validator tests.

## 2.1.1 — silhouette response and anime detail refinement

- Fixed attenuation of existing standard-range clothing fit landmarks. The same fitted contour drives body base and garment overlay; the stored size range is unchanged.
- Refined layered eye highlights, tapered lashes, upper eyelid linework, nose simplification, side-part fringe and distinct wavy locks.
- All existing smoke checks and new fitted-path and SVG-reference checks passed in a JavaScript harness. Browser appearance and deployment not verified. Procedural vector art does not guarantee hand-drawn anime production quality.

## 2.1.0 — anime illustration engine

- Replaced the entire figure drawing function with an anime-focused composition of shared proportion landmarks, inked Bézier silhouettes, separate face/eye and hair modules, material palettes, redesigned limbs and outfit-specific tailoring. Retained the existing measurement/model and surface-projection contracts, SVG sheet/export controller and portrait crop API.
- Four views, 12 hair choices, four wardrobe presets, all expression and eye controls, reusable tattoos and jewelry, and the relationship atlas remain supported. Form Study is a smooth non-explicit design base.
- Added a light illustration-paper stage with dark workspace chrome. Previous regression suite and 576 additional illustration combinations passed in a JavaScript harness. This is still procedural 2D vector artwork, not a fully rigged 3D or generative drawing engine. Browser visual quality and live deployment remain unverified.

## 2.0.0 — anime-first character studio and story atlas

- Redesigned navigation, palette and workspace layout. Illustration editing is the default, with separate body and identity tabs; library portraits are cropped from the existing native SVG renderer.
- Added first-class directed relationship records with stable endpoints, typed/status relationships, forward/reverse roles, closeness, trust, notes, and milestone timelines. Added a graph with character focus and type filters, relationship list and dossier editor.
- Preserved IndexedDB and additive version 1 backup format, character records, existing free-text relationship notes, assets, exports and renderer. Deletes cascade to links; imports discard invalid/orphan links. No server, external dependencies or data uploads.
- Regression suite and relationship migration, cleanup, timeline and portrait tests passed in JavaScript harness. Graph uses a bounded radial layout (80 displayed nodes) rather than a physics engine; browser interaction and deployment not verified. Artwork engine retains 0.2.9 geometry rather than a complete new drawing engine.

## 0.2.9 — anime illustration studio

- Added four illustration presets, anime intensity, eye shape/tilt, iris size, lashes, shine, chin sharpness, hair volume and six expressions. Defaults preserve old saved characters and controls persist per character.
- Added hime, twin-tails, messy and side-part hairstyles, refined front/profile eyes and facial linework, without changing body geometry or tattoo projection.
- Previous smoke suite plus 96 preset/expression/view combinations passed in a JavaScript harness. Browser appearance and Pages deployment not yet verified.

## 0.2.8 — anime-inspired illustration

- Restored the v0.2.6 soft-light renderer and removed v0.2.7 hard color bands. Introduced a warmer highlight palette, muted cool shadows, reduced inset shadow intensity and fine ink contours.
- Refined front face outline, larger shaped eyes, layered irises and catchlights, profile eyes, simplified nose and mouth, and tapered hair highlights. Preserved body geometry, sizing, wardrobe, tattoo projection and data model.
- Previous smoke suite plus 96 anime-style view, hair and eye-size combinations passed in a JavaScript harness. Browser appearance and Pages deployment not yet verified.

## 0.2.7 (reverted) — cel-shaded vector artwork

- Replaced smooth gradients and blurred inset lighting with hard-stop color bands for skin, hair, clothing, footwear and irises. Added clipped facial shadow planes and crisp neck/fabric overlap shading. Floor shadow is now a flat contact shape, omitted in transparent exports.
- All four views use the same material palette with view-relative light direction. Geometry, tattoos, character data and clothing overlays remain unchanged. No blur filters remain in the renderer.
- Existing regression suite plus 256 cel-shading configurations passed in the JavaScript harness, including hard-stop and reference integrity checks. Actual browser appearance and Pages deployment require separate verification.

## 0.2.6 — soft vector lighting

- Added directional gradients, SVG alpha-clipped inset shadows for skin, garments and hair, clipped neck and garment overlap shading, and a subtle floor shadow. Transparent exports omit the floor shadow. Tattoos remain flat ink, without drop shadows.
- Existing proportions, placement controls and non-explicit Form Study geometry unchanged. Filters and clip paths use unique per-view IDs.
- Previous smoke suite plus 256 lighting configurations, reference integrity and transparent export tests passed in a JavaScript harness. Actual browser visual quality and Pages deployment require separate verification.

## 0.2.5 — rollback and surface-anchored tattoos

- Restored the corrected v0.2.3 application baseline (commit 546f9a6797a56787209b11c9002c24a45dcea97c) before extending tattoos. Removed stylized sizing UI and geometry. Values above 100 are clamped for standard rendering, with previous custom size retained in the backup record as previousCustomBust.
- Added per-placement surface angle and vertical offset. Tattoos use an approximate cylindrical projection, hide when facing away or occluded by sleeves, and maintain orientation on opposite views; hair-front layers can occlude tattoos. Existing placements default to a slot-appropriate angle. Piercing behavior is retained.
- Full previous smoke suite and new front/side/back visibility, mirroring, foreshortening, sleeve and data migration tests passed in a JavaScript harness. This is not a continuous UV texture or full surface wrapping system; actual visual testing and Pages deployment remain unverified.

## 0.2.4 (reverted) — extended stylized sizing

- Standard mode retains AA–K and the original 0–100 scale. Stylized clothed mode offers AA–Z design labels, a 0–250 slider and numeric input up to 10000.
- Custom numeric values survive saved-character normalization and backup import. Switching to standard mode clamps the active value to 100. Values above Z are labeled Custom.
- Extended silhouette uses logarithmic scaling and adaptive panel width, not literal physical measurements. Form Study is unavailable for extended sizes above 100. Existing standard characters remain compatible.
- Existing smoke suite and 650 extended sizing combinations passed in a JavaScript test harness; actual browser appearance and Pages deployment remain unverified.

## 0.2.3 — single base silhouette and clothing overlay

- Removed the separate legacy torso silhouette used by Form Study. The same non-explicit base geometry now drives all views, and garment paths follow the same torso contour landmarks. Clothing toggling no longer substitutes a different body shape.
- Trousers are separate overlays of the shared leg geometry; sleeves, shoes and shirt details are separate clothing elements. Profile arms render above the torso/clothing rather than twice.
- Reduced excessive forward projection, softened the upper profile transition and replaced the artificial horizontal garment seam with smaller drape lines. This is a stylized silhouette, not a physical tissue or cloth simulation.
- 1968 programmatic dressed/Form Study base-layer comparisons passed across the EU band/cup range, three support settings, four views and additional body extremes. No explicit anatomical features added. Browser visual verification and Pages deployment remain unconfirmed.

## 0.2.2 — garment drape refinement

- Relaxed garment support shifts fitted contours down and slightly reduces forward projection at larger sizes; firm support retains a higher profile.
- Profile curves use separate upper transition, lower contour and waist return, avoiding the previous fixed lower-contour cutoff. Front garment outline follows the same fitting landmarks.
- 2340 individual front/profile size and support combinations checked for finite coordinates and ordered contour landmarks. This is a stylized clothed fitting approximation, not physical tissue simulation; non-explicit Form Study remains unchanged. Browser visual verification and Pages deployment are outstanding.

## 0.2.1 — improved bust sizing and garment fit

- EU band and cup now affect clothed front width and side projection through a nonlinear fitting model. Replaced the previous nearly flat front contour and minimal linear profile response.
- Added garment support slider: relaxed to firm shifts the fitted garment contour vertically without changing the saved cup size.
- Live approximate bust and underbust circumferences using European-style cup increments (2 cm per cup; 11 cm AA midpoint). These are illustrative estimates, not actual anthropometric measurements, precise volume predictions or a physical garment simulation.
- Existing characters default to medium support; previous cup selections remain compatible. The non-explicit Form Study is unchanged.
- 624 size/view combinations, monotonic cup response, band response, support response and legacy defaults passed programmatic checks. Actual visual browser testing and deployment confirmation remain outstanding.

## 0.2.0 — SVG turnaround sheets

- Replaced the active Canvas pseudo-3D viewport with a native SVG vector renderer in src/vector-renderer.js. Four fixed orthographic illustrations share body proportions and appearance data: front, left, right and back.
- Each view has named layers for rear hair, body, clothing, face, front hair and attachments. Uses Bézier silhouettes, contour lines, garment hems and seams, eye/iris detail, layered hair and shading gradients.
- Existing body, EU cup size, identity and asset controls remain compatible. Hip, waist, bust, limb length, and muscle tone modify vector geometry; profile depth and frontal width are derived from shared measurements. Existing IndexedDB and JSON format unchanged.
- All-four or single-view navigation, 50%–6400% in-app zoom, scroll-based panning, alignment guides, transparent or regular SVG download, and PNG raster export at 3x nominal resolution.
- Native vector artwork is resolution-independent. Imported raster tattoos remain raster, and the in-app zoom has a practical cap. Styles are still procedural, not calibrated anatomical drawings or photorealistic character renders. Adult Form Study remains non-explicit.
- 72 complete sheet combinations (288 individual views) plus 4 standalone transparent views passed structural and finite-coordinate checks. Also tested escaped text, distinct IDs, cup-size effects and adult preview gating. Browser visual testing and live Pages deployment are not yet confirmed.
- The previous canvas renderer is retained in source history but is no longer loaded by the application.

## 0.1.3 — continuous body geometry

- Added independently adjustable leg length, arm length and muscle tone; existing characters and older backups default to the midpoint without altering other saved data.
- Replaced disconnected upper/lower limb ellipsoids with interpolated cross-section meshes for more continuous silhouettes, and calculated surface normals from the actual mesh slope for improved lighting.
- Refined neck and shoulder transitions; adjusted tattoo and jewellery anchor heights for limb-length changes.
- Both clothed mode and adult non-explicit Form Study use the improved geometry.
- 54 additional simulated renderer combinations across body frames, modes, slider extremes and camera directions passed; backward-compatible defaults and JavaScript syntax also verified.
- Limitations: still a procedural preview; no production-quality rigged asset, real-browser visual verification or verified Pages deployment in this update.

## 0.1.2 follow-up

Form Study now uses the selected character complexion rather than neutral gray. Smooth non-explicit mannequin geometry and the adult-only preview restriction remain unchanged. Mocked-canvas checks confirmed different complexions produce different rendered colors and the age restriction still applies.

## 0.1.2 — quick generation and fitting controls

- Adult female body presets: Balanced, Petite, Tall, Athletic, Curvy, Full figure and Random. Generates a separate editable character with randomized adult age, name, appearance and clothing.
- EU-style band labels 60–120 and cup labels AA–K; synchronized continuous 0–100 bust control. Cup-to-morph conversion is illustrative, not an anatomically calibrated bra-size measurement; band selection is stored as fitting metadata.
- Bust morph affects fitted upper garment geometry; adult-only neutral gray mannequin form study for non-explicit proportions, without detailed intimate anatomy. Defaults to clothing and resets on character change or age below 18.
- Syntax, all 12 cup round trips, 70 generated characters, 24 additional mocked-canvas render combinations and minor age restriction validated. Browser visual verification and Pages deployment not yet confirmed.

## 0.1.1 — female-first character design

New characters default to an adult woman (25 years, she/her) with a feminine frame. All identity and appearance values remain editable. Existing profiles preserve their existing identity and receive a neutral frame if none was specified.

Implemented independent frame, waist width, jaw width and lip shape controls; additional ponytail, braid and wavy hair presets; continuous clothed torso geometry. The development priority is a high-quality morphable female character mesh with diverse proportions and face shapes, followed by additional body frames. No automatic appearance assumptions based on ethnicity.

The renderer remains a procedural prototype. Visual verification and production-quality meshes remain outstanding.

## 0.1.0 — initial working foundation

Implemented:
- Static responsive workspace with character creation, duplication, deletion and search.
- Versioned character data with identity, physique, facial controls, hair, eye and skin colours, wardrobe presets, lore and arbitrary custom fields.
- Shared tattoo/piercing definitions; per-character placements, scales, rotations and opacity. Uploaded raster tattoo designs are stored locally.
- Procedural clothed 3D geometry with software projection and depth ordering, orbit, zoom, front/side/back/portrait presets and PNG export.
- IndexedDB library persistence; JSON backup and validated replacement import.
- GitHub Actions Pages packaging allowlist (only index, stylesheet and JS sources), smoke-test gate and deployment job.

Validation:
- JavaScript syntax checked against fetched committed source.
- Schema round-trip, input bounds, invalid colour rejection, orphan cleanup and unsupported schema rejection passed.
- Renderer exercised with a mocked canvas for 36 height/outfit/camera combinations; finite depth values and export API verified. This is not a real browser visual test.
- Repeatable Node smoke tests included in tests/smoke.cjs.
- Pages deployment is not confirmed. Repository settings must allow GitHub Actions Pages deployment.

## Deploy

In GitHub repository Settings → Pages, select GitHub Actions as the publishing source if supported by your plan. Run Persona Pages from Actions or push to main. The application is also a static site: serve index.html, style.css and src/ from any private web server. Do not publish personal backup files or asset data. Pages may be public even when the repo is private.

## Known limitations and next milestones

- Procedural stylized clothed figures are a preview, not production-quality anatomically detailed meshes. No GLB import, skeletal animation, custom garment meshes or true UV decal projection yet.
- Age and ethnicity are metadata; skin tone is independently adjustable. More detailed physical and facial customization is planned without inferring appearance from ethnicity.
- Attachments use predefined anchor points; no arbitrary surface picking, UV warping or occlusion-aware decal blending yet.
- Wardrobe presets use simplified geometry and colours, not individual layered garments.
- Local database is browser/origin-specific. Cross-device sync, offline service worker, encrypted backups and SillyTavern integration are not implemented.
- Browser-based interaction, IndexedDB migration and visual regression tests still need to run.
- Next: migrate to production mesh-based clothed rendering with a licensed morphable character asset and robust garment fitting; improve asset library and attachment editing; add appearance versions and wardrobe collections.

The application has no external runtime dependencies or telemetry. Keep the renderer and character/asset data independent.
