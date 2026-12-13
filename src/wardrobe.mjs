import { chestShape } from "./chest.mjs";
import { drawTop, drawSleeve, drawBottom, drawTrouser } from "./tailoring.mjs";
import { drawSkirt } from "./skirts.mjs";
import { drawShoe } from "./shoes.mjs";

// A look is a recipe for independent materials and shapes. Main, contrast
// and trim are swatches, so one cut works for every palette and projection.
function look(id, name, category, colors, top, sleeve, bottom, shoe, details = {}) {
  const [main, secondary, trim] = colors.split(" ").map(hex => "#" + hex);
  return { id, name, category, main, secondary, trim, top, sleeve, bottom, shoe, ...details };
}

export const outfits = [
  look("sundress", "Daisy sundress", "Dresses", "3986a3 fff3dc ffca67", "straps", null, "sundress", "heels", { print: "daisy" }),
  look("skater", "Ribbon skater", "Dresses", "cb4e65 ffccd8 fff4de", "scoop", "cap", "skater", "heels", { detail: "bow" }),
  look("cocktail", "Velvet mini", "Dresses", "923554 571f40 efc777", "sweetheart", null, "cocktail", "heels", { detail: "brooch" }),
  look("gown", "Starlit gown", "Dresses", "36468b 8575b8 f0ce87", "halter", null, "gown", "heels", { print: "stars" }),
  look("gothic", "Gothic lace", "Dresses", "342e45 942d51 ffe6cc", "corset", "long", "gothic", "boots"),
  look("wrap", "Jade wrap", "Dresses", "26847e 184b59 ffdc8c", "wrap", "elbow", "wrap", "heels"),

  look("bikini", "Isla bikini", "Swim & minimal", "d94e54 fff1cf ffe0a2", "bikini", null, "ties", null, { cropped: true, print: "dots" }),
  look("bandeau", "Bandeau set", "Swim & minimal", "8751a6 f6d5f6 ffc864", "bandeau", null, "briefs", null, { cropped: true, detail: "ring" }),
  look("swimsuit", "Retro one-piece", "Swim & minimal", "164d73 fff9e7 f05e58", "straps", null, "swim", null, { print: "sailor" }),
  look("halter", "Halter & cutoffs", "Swim & minimal", "f59c4b 486585 fff1d6", "halter", null, "cutoffs", "sneakers", { cropped: true }),
  look("sprint", "Sprint two-piece", "Swim & minimal", "2e394d e6fa65 f3faf1", "tank", null, "hotpants", "sneakers", { cropped: true, detail: "sport" }),

  look("weekend", "Tee & jeans", "Everyday", "e6a3ad 486589 fff5dd", "crew", "short", "jeans", "sneakers", { detail: "heart" }),
  look("mariner", "Mariner shorts", "Everyday", "f5f0d8 284463 de544a", "boat", "elbow", "shorts", "loafers", { print: "stripes" }),
  look("cardigan", "Cardigan & plaid", "Everyday", "e8c298 842f44 283452", "cardigan", "long", "plaid", "loafers"),
  look("overalls", "Denim overalls", "Everyday", "486b91 ffc970 f5e6ce", "bib", "short", "denim", "sneakers"),
  look("moto", "Moto jacket", "Everyday", "393648 a94353 e4e3e1", "moto", "long", "blackjeans", "boots"),

  look("tuxedo", "Evening tuxedo", "Tailoring", "25263a fcf4e6 b78357", "tux", "long", "trousers", "loafers"),
  look("pantsuit", "Double-breasted", "Tailoring", "ad6551 f5e5d7 f6cd80", "blazer", "long", "trousers", "heels"),
  look("pencil", "Pencil suit", "Tailoring", "364357 e5ecf2 e8bc67", "jacket", "elbow", "pencil", "heels"),
  look("waistcoat", "Oxford waistcoat", "Tailoring", "706457 ece7d7 972f43", "vest", "elbow", "checks", "loafers"),

  look("tennis", "Tennis whites", "Sport & utility", "f4f4f0 1d7f89 2a4455", "polo", "short", "pleats", "sneakers"),
  look("training", "Studio set", "Sport & utility", "655397 d5b8ec f3dca7", "scoop", "long", "leggings", "sneakers", { cropped: true, detail: "sport" }),
  look("racing", "Racing suit", "Sport & utility", "ce3d3f 27283b faf5e9", "race", "long", "racing", "boots"),
  look("cargo", "Field utility", "Sport & utility", "4b7564 343c3e e0ad66", "field", "short", "cargo", "boots"),
];

export const findOutfit = id => outfits.find(item => item.id === id);

const skirts = new Set(["sundress", "skater", "cocktail", "gown", "gothic", "wrap", "pencil", "pleats", "plaid"]);

// Reuse the registered atlas coverage and gray shading including the
// current chest extension. Cloth ink is independent of the chosen skin.
function fit(ctx, surface, opacity) {
  const { width, height } = ctx.canvas;
  const fabric = ctx.getImageData(0, 0, width, height);
  const pixels = fabric.data;
  for (let i = 0; i < pixels.length; i += 4) {
    pixels[i+3] *= opacity * surface[i+3] / 255;
    if (!pixels[i+3]) continue;
    const light = (surface[i] - 200) / 200;
    for (let k = i; k < i+3; k++) pixels[k] += Math.max(70, pixels[k]) * light;
  }
  ctx.putImageData(fabric, 0, 0);
}

export function outfitParts(outfit, view, size, mask, opacity = 1, scale = 1) {
  const { main, secondary, trim, sleeve, bottom, shoe } = outfit;
  const profile = view === "left" || view === "right";
  const tailored = bottom === "trousers" || bottom === "checks";
  const shape = chestShape(view === "back" ? 0 : size);
  const layers = [];
  function add(id, label, y, height, depth, surface, draw, limb) {
    const image = document.createElement("canvas");
    image.width = 800 * scale;
    image.height = height * scale;
    const ctx = image.getContext("2d", { willReadFrequently: !!surface });
    ctx.save();
    ctx.scale(scale, scale);
    ctx.translate(0, -y);
    ctx.lineJoin = ctx.lineCap = "round";
    if (opacity) draw(ctx);
    ctx.restore();
    if (surface && opacity) fit(ctx, mask(surface, y, height), opacity);
    else if (opacity > 0 && opacity < 1) {
      // Fade the finished garment once, including stitches and overlapping folds.
      ctx.globalCompositeOperation = "destination-in";
      ctx.fillStyle = "rgba(0,0,0," + opacity + ")";
      ctx.fillRect(0, 0, image.width, image.height);
    }
    layers.push({ id: "outfit-" + id, group: "outfit", label, x: 400, y, width: 800, height, angle: 0, depth, image, limb });
  }
  add("top", "Bodice", 320, 544, 48.5, "torso", ctx => drawTop(ctx, outfit, view, shape));
  if (skirts.has(bottom)) {
    const tones = bottom === "plaid" ? { main: secondary, secondary: trim, trim: main } : outfit;
    add("skirt", "Skirt", 760, 1640, 43.8, null, ctx => drawSkirt(ctx, bottom, view, tones));
  } else {
    add("bottom", "Bottoms", 740, 1480, 43.5, "lower", ctx => {
      if (tailored) {
        ctx.beginPath();
        ctx.rect(0, 740, 800, 568);
        ctx.clip();
      }
      drawBottom(ctx, outfit, view);
    });
  }
  for (const side of ["left","right"]) {
    const far = profile && view !== side;
    const suffix = side === "left" ? " L" : " R";
    if (tailored) {
      add("trouser-" + side, "Trouser" + suffix, 1140, 1100, far ? 32 : 43.75, null,
        ctx => drawTrouser(ctx, outfit, view, side), "leg-" + side);
    }
    if (sleeve) {
      add("sleeve-" + side, "Sleeve" + suffix, 400, 800, profile ? (far ? 10.5 : 70.5) : 46.5,
        "arm-" + side, ctx => drawSleeve(ctx, outfit, view, side), "arm-" + side);
    }
    if (shoe) {
      const footwear = { main: shoe === "sneakers" ? "#f8f6ef" : shoe === "heels" ? main : "#352f3f",
        secondary: shoe === "sneakers" ? main : secondary, trim };
      const y = shoe === "boots" ? 1750 : 2110;
      add("shoe-" + side, "Shoe" + suffix, y, 2400-y, far ? 31 : 43.7, null,
        ctx => drawShoe(ctx, shoe, view, side, footwear), "leg-" + side);
    }
  }
  return layers;
}
