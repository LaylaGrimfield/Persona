# Persona

Persona is an expandable 2.5D anime character designer. Its [design lock](docs/design-constraints.md#design-lock) and [visual guide](docs/visual-reference.md) record the six reference sheets and the owner’s corrections. **Option A · Balanced Modular Base** is the selected design. The neutral target is an adult humanoid with a nearly flat EU AA chest at zero morph.

## Inspect Base A

The homepage assembles [transparent artwork](assets/mannequin/README.md) in four views. Select **Body** or **Face**, pick a tile, then try visibility, solo, region highlight or pixel inspection. Use the transparency grid to check edges and joints.

- **Skin** offers seven preset tones. Choose **Custom** to reveal the color picker. One tone covers the whole body, including the head, ears, hands and feet. The separate eyes, brows and mouth keep their own colors.
- **Outfit** starts at **None**. Choose **Top**, **Leggings** or **Top and leggings** to set the overlay color and opacity. At zero opacity the skin shows through. The body keeps its original silhouette and transparency.
- **Reset** restores the default skin tone (`#fae1d8`) and removes the overlay. All four views, thumbnails and PNG exports use the same material settings.

### Check anatomical sides and exports

1. Clear **Left arm**. The upper arm, forearm and hand disappear together. The missing arm is on screen right in front view and screen left in back view.
2. Switch between **Left** and **Right**. Each profile is named for the side you see. In the left profile the remaining right arm sits behind the torso. In the right profile it is nearest you.
3. **Show all** restores hidden layers while respecting missing limbs. **Reset** brings back missing limbs too. Changes last for the current page session.
4. Save the selected part with **PNG**, the current composition with **Export visible PNG**, or all four views with **Four-view PNG**. Individual and composed images share an 800 × 2400 canvas. The 3200 × 2400 sheet runs front, left, right, back. The grid and highlights stay out of exports.

**Art review is open.** The new artwork extends [#122](https://github.com/LaylaGrimfield/Persona/issues/122#issuecomment-7658896303) to both profiles and the rear. The profiles use symmetric source art with separate anatomical bindings. Anatomy, motion coverage and fit still require visual approval. The review has no rig, tracking, additional validated morphs or external VTuber package.

## Local development

Use Node.js 22 (as in CI) and Python 3. No package install or build step is required. Run from the repository root.

```sh
node --test tests/*.test.mjs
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

The diagnostic AA–L labels are artistic anchors. The prototypes interpolate chest shape on a 0–100 scale. The derived labels have no physical fitting semantics. Version 1 recipes reproduce a chest value from seed and index and support batches of up to 1,000.

## Contributing and deployment

Read [AGENTS.md](AGENTS.md) and [CONTRIBUTING.md](CONTRIBUTING.md). The [asset contract](docs/asset-contract.md), [mannequin contract](docs/mannequin-contract.md) and [VTuber architecture](docs/vtuber-architecture.md) describe compatibility and approval requirements.

[GitHub Actions](.github/workflows/pages.yml) runs tests and stages the site on pull requests and pushes to `main`. Only `main` can deploy to Pages. Set Pages source to GitHub Actions. After deployment the workflow checks the live commit in `version.txt`, the inspector page and its materials module. No scheduled artwork jobs run.
