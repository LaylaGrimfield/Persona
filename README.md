# Persona

Persona is an expandable 2.5D anime character designer. Its [design lock](docs/design-constraints.md#design-lock) and [visual guide](docs/visual-reference.md) record the six reference sheets and the owner’s corrections. **Option A · Balanced Modular Base** is the selected design. The neutral target is an adult humanoid with a nearly flat EU AA chest at zero morph.

## Inspect Base A

The homepage assembles [transparent artwork](assets/mannequin/README.md) in four views. Under **Parts**, choose **Body**, **Face** or **Hair** when equipped. Pick a tile to hide, solo, highlight, inspect or export a layer. Use the transparency grid to check edges and joints.

- **Hair** starts at **None**. Pick a style from the top bar or open **Gallery** to compare all 12 previews (2 short, 4 medium, 4 long and 2 extremely long). Choose a swatch or a custom color for all four hair layers.
- **Chest** offers 13 EU-style labels from AA through L and a fine adjustment from 0 to 100. Compare the front and both profiles with the fitted top on and off. Only the chest changes. The back stays fixed. L is a deliberately very large adult anime silhouette. The [scale](docs/mannequin-contract.md#base-a-chest-morph) is artistic and has no physical sizing meaning.
- **Skin** offers seven preset tones. Choose **Custom** to reveal the color picker. One tone covers the whole body, including the head, ears, hands and feet. The separate eyes, brows and mouth keep their own colors.
- **Outfit** starts at **None**. Open **Wardrobe** to compare 24 looks or choose one directly from the dropdown. Adjust **Color**, **Accent** and **Opacity**. Each new selection loads its own colors. The original **Top**, **Leggings** and **Top and leggings** overlays are still available.
- **Reset** restores the original AA shape at zero, the default skin tone (`#fae1d8`) and **None** for both hair and outfit. The selected shape, hairstyle and colors carry through to thumbnails, inspection and PNG exports.

### Wardrobe

The gallery previews the current mannequin at full clothing opacity. Filter by category, equip a look, then set **Parts** to **Outfit** to hide, inspect or export individual pieces. Use the limb controls to remove matching sleeves, trouser legs and shoes with the limb. At zero opacity all garments disappear.

| Category | Looks |
| --- | --- |
| Dresses | Daisy sundress, Ribbon skater, Velvet mini, Starlit gown, Gothic lace, Jade wrap |
| Swim & minimal | Isla bikini, Bandeau set, Retro one-piece, Halter & cutoffs, Sprint two-piece |
| Everyday | Tee & jeans, Mariner shorts, Cardigan & plaid, Denim overalls, Moto jacket |
| Tailoring | Evening tuxedo, Double-breasted, Pencil suit, Oxford waistcoat |
| Sport & utility | Tennis whites, Studio set, Racing suit, Field utility |

### Check anatomical sides and exports

1. Clear **Left arm**. The upper arm, forearm and hand disappear together. The missing arm is on screen right in front view and screen left in back view.
2. Switch between **Left** and **Right**. Each profile is named for the side you see. In the left profile the remaining right arm sits behind the torso. In the right profile it is nearest you.
3. **Show all** restores hidden layers while respecting missing limbs. **Reset** brings back missing limbs too. Changes last for the current page session.
4. Save the selected part with **PNG**, the current composition with **Export visible PNG**, or all four views with **Four-view PNG**. Individual and composed images share an 800 × 2400 canvas. The 3200 × 2400 sheet runs front, left, right, back. The grid and highlights stay out of exports.

**Art review is open.** The static [Base A review](https://github.com/LaylaGrimfield/Persona/issues/122#issuecomment-7658896303) uses symmetric profile art with separate anatomical bindings. Proportions, chest shapes, coverage and fit still require visual approval. The review has no rig, tracking or external VTuber package.

## Automated checks

[GitHub Actions](https://github.com/LaylaGrimfield/Persona/actions/workflows/pages.yml) runs the full suite on pull requests and pushes to `main`. For an on-demand check, select **Run workflow** and a branch. Leave **Publish to Pages** off to test without deploying. A push to `main` publishes automatically after the checks pass.

- Node.js checks module syntax, local documentation links, geometry, registration, recipes, source artwork, skin and outfit masks.
- Playwright runs Chrome against the staged `/Persona/` site, checks its file list and compares served bytes with the checkout. Desktop and mobile viewport tests cover all six routes, the four views, every missing limb, presets, inspection, diagnostic morphs and PNG output.
- Download **persona-review** from the run for desktop and mobile screenshots, the hair and wardrobe galleries, a neutral four-view PNG, the missing-left-arm comparison and any failure screenshots. GitHub keeps these for five days. Review anatomy, styling and joins by eye.
- The [workflow](.github/workflows/pages.yml) publishes only the tested site files from `main`. It verifies the live commit in `version.txt`, the inspector controls and the materials module. No scheduled jobs run.

Use the results for the current revision. Routine local runs are unnecessary. For targeted debugging with Node.js 22, run a single suite such as `node --test tests/materials.test.mjs`. To reproduce a browser failure with Python 3 and Google Chrome installed, run `npm ci --ignore-scripts`, `npm run stage`, then `npm run test:browser -- --project=desktop -g "solo"`. The test server starts and stops automatically.

## Local development

The static preview needs only Python 3. From the repository root run

```sh
python3 -m http.server 3000 --bind 127.0.0.1
```

Open [Persona locally](http://127.0.0.1:3000/). Use HTTP so modules and artwork load.

| Route | Purpose |
| --- | --- |
| `/` or `/index.html` | Modular Base A review and four-view exports. |
| `/inspector.html` | Shortcut to the modular asset grid. |
| `/reference.html` | Earlier front concept. Inspect or download the 18 original registered cutouts with screen-based labels. |
| `/lab.html` | Geometry diagnostics for the neutral reference, anchors, local deformation and a shared garment contour. |
| `/technical-inspector.html` | Inspect and export 18 procedural SVG regions from the lab geometry. |
| `/vector-studio.html` | Separate 35-part vector prototype with palette, layer and recipe tools. |

The diagnostic prototypes share the AA–L scale and use separate geometry. Version 1 recipes reproduce a chest value from seed and index and support batches of up to 1,000.

## Contributing and deployment

Read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). The [asset contract](docs/asset-contract.md), [mannequin contract](docs/mannequin-contract.md) and [VTuber architecture](docs/vtuber-architecture.md) describe compatibility and approval requirements.
