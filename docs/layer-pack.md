# Core Anime asset pack v1

The art pack is a versioned declarative manifest. Each record contains slot, variant ID, supported views, original static SVG artwork in a shared 480 × 860 coordinate system, and optional clothing coverage metadata. The composer does not generate character paths. It selects records, substitutes validated hex material tokens, namespaces SVG IDs, and applies shared group transforms.

## Schema

- schemaVersion: 1
- id, version, title, license
- canvas: width, height, portrait crop [x,y,width,height]
- views: front, portrait
- order: ordered layer slots
- anchors: named absolute art coordinates
- layers: array of {slot, id, views, art, coveredForearm?}

Runtime accepts the bundled trusted pack only. No untrusted SVG uploads. The artwork data may be edited or replaced in the repository. A future importer needs an SVG sanitizer and schema validation before accepting external art.

## Current stacking order

Rear hair; exposed base (neck and arms); skin decals; outfit bottom; shoes; outfit top; face; eyes; brows; nose; mouth; face decals; front hair; jewelry. Full body and portrait share exactly the same recipe; the portrait crops the assembled front view. Body width presets transform clothing and exposed base together, preventing mismatched fits.

## First milestone

Implemented: 50 layer records, twelve hairstyle choices (including bald), four eye sets, six mouth expressions, four outfits, three shared width variants, colour tokens, front/portrait rendering, SVG and transparent PNG export, existing library/relationships, existing basic tattoo and piercing assets.

Not implemented: independently authored side/back art, premium illustration pack, interchangeable body meshes, full fine-grained legacy slider mapping, individual wardrobe pieces independently selectable, external asset pack imports. The starter art is original vector artwork, not a professionally drawn sprite collection. It should be visually reviewed before expanding the pack.

Next milestone: replace/augment the starter artwork with a reviewed cohesive artist-quality pack; provide dedicated side/back artwork for each supported variant, then expand wardrobe and precise placement masks.
