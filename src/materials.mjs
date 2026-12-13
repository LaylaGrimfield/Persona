// Gray pixels in the study are shading information for the same skin surface.
export const skinTones = [
  ["Fair", "#fae1d8"],
  ["Light", "#f4cbb6"],
  ["Light medium", "#e7ae8c"],
  ["Medium", "#c98c68"],
  ["Tan", "#aa6b4c"],
  ["Deep", "#7c4937"],
  ["Very deep", "#4c2b25"],
];

export const defaults = {
  skin: skinTones[0][1],
  outfit: { region: "none", color: "#367975", alpha: 1 },
};

const wristRow = part => part.cell === 1 ? 827 : 822;

// Normalize the two source palettes, independently of any clothing selection.
// Wrist pixels occur in both hand and forearm crops, so use atlas coordinates.
export function grayWeight(part, row, red, blue) {
  if (part.tone !== "wrist") return part.tone === "gray" ? 1 : 0;
  const y = part.source[1] + row;
  const edge = wristRow(part);
  if (y < edge - 4) return 1;
  if (y > edge + 3) return 0;
  return Math.max(0, Math.min(1, (24 - (red - blue)) / 19));
}

const rgb = hex => [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16));

// Each row maps one blend of the two source palettes to the chosen midtone.
// Keep some local contrast even with a very dark custom color.
function shades(color) {
  const peach = rgb(defaults.skin);
  return Array.from({ length: 256 }, (_, i) => {
    const gray = i / 255;
    return color.map((target, k) => {
      const source = peach[k] * (1 - gray) + 200 * gray;
      return { source, target, contrast: Math.max(0.35, target / source) };
    });
  });
}

export function palette({ skin, outfit }) {
  const body = rgb(skin);
  const colors = { skin: shades(body), region: outfit.region };
  if (outfit.region !== "none" && outfit.alpha > 0) {
    const composite = rgb(outfit.color).map((tone, k) =>
      body[k] + (tone - body[k]) * outfit.alpha);
    colors.overlay = shades(composite);
  }
  return colors;
}

// The atlas alpha channel masks the silhouette. Only the RGB channels of
// skin surfaces are recolored, including when a fitted overlay is enabled.
export function paint(pixels, width, part, colors) {
  if (part.surface !== "skin") return;
  const covered = part.outfitRegion && (colors.region === "both" || part.outfitRegion === colors.region);
  const table = covered && colors.overlay ? colors.overlay : colors.skin;
  for (let i = 0; i < pixels.length; i += 4) {
    if (!pixels[i + 3]) continue;
    const mask = grayWeight(part, Math.floor(i / 4 / width), pixels[i], pixels[i + 2]);
    const entry = table[Math.round(mask * 255)];
    for (let k = 0; k < 3; k++) {
      const { source, target, contrast } = entry[k];
      pixels[i + k] = target + (pixels[i + k] - source) * contrast;
    }
  }
  if (part.tone === "wrist") softenWrist(pixels, width, part, table[0]);
}

// The atlas changes palette at a dark line through both wrist crops. Taper
// the interior to the same midtone there, retaining the actual silhouette,
// edge shading and the separate sleeve color when a top is selected.
function softenWrist(pixels, width, part, channels) {
  const edge = wristRow(part) - part.source[1];
  const height = pixels.length / (4 * width);
  const mid = channels.map(({ target }) => target * .98);
  for (let y = Math.max(0, edge - 10); y < Math.min(height, edge + 10); y++) {
    const row = y * width;
    let left = 0, right = width - 1;
    while (left < right && pixels[4 * (row + left) + 3] < 128) left++;
    while (right > left && pixels[4 * (row + right) + 3] < 128) right--;
    const weight = Math.min(1, (10 - Math.abs(y - edge)) / 6);
    for (let x = left + 1; x < right; x++) {
      const i = 4 * (row + x);
      const distance = Math.min(x - left, right - x);
      const light = 1 - .22 * Math.exp(-distance / 4);
      for (let k = 0; k < 3; k++) {
        pixels[i + k] += (mid[k] * light - pixels[i + k]) * weight;
      }
    }
  }
}
