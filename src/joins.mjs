// Blend only the hidden end of an attached limb. The two sides of each joint
// meet at different heights. Ramps are in source pixels from the top of the
// registered arm or thigh, measured at its outer, middle and inner columns.
const ramps = {
  //   outer       center        inner
  0: [[20, 43],   [24, 94],    [26, 104]], // front shoulder
  1: [[30, 95],   [25, 98],    [30, 95]],  // profile
  2: [[16, 40],   [25, 86],    [40, 109]], // rear shoulder
  3: [[49, 64],   [17, 91],    [68, 107]], // front hip
  4: [[96, 114],  [48, 113],   [67, 83]],  // profile
  5: [[59, 71],   [58, 110],   [64, 87]],  // rear hip
};

function smooth(a, b, value) {
  const t = Math.max(0, Math.min(1, (value - a) / (b - a)));
  return t * t * (3 - 2 * t);
}

// Match the outer edge to the torso where the outlines cross. Taper the
// offsets to zero inside the overlap, leaving elbow and knee pivots fixed.
const offsets = {
  // Start and end of taper, outer and inner horizontal shifts in atlas pixels.
  2: [32, 107, 13, 0],
  3: [85, 140, -1.8, 2.5],
  5: [85, 140, -1, 2.5],
};

export function registerJoint(ctx, part) {
  const offset = offsets[part.cell];
  if (!offset) return;
  const [start, end, outerShift, innerShift] = offset;
  const { width } = part.image;
  ctx.clearRect(0, 0, width, end);
  for (let y = 0; y < end; y++) {
    const weight = 1 - smooth(start, end, y);
    const outer = outerShift * weight;
    const inner = innerShift * weight;
    ctx.drawImage(part.image, 0, y, width, 1,
      part.flip ? -inner : outer, y, width + inner - outer, 1);
  }
}

export function blendJoint(pixels, width, part) {
  const [outside, middle, inside] = ramps[part.cell];
  for (let x = 0; x < width; x++) {
    // All coordinates are relative to the original, unmirrored limb cell.
    const u = (part.flip ? width - 1 - x : x) / (width - 1);
    const outer = 1 - smooth(.16, .43, u);
    const inner = smooth(.64, .89, u);
    const center = 1 - outer - inner;
    const start = outside[0] * outer + middle[0] * center + inside[0] * inner;
    const end = outside[1] * outer + middle[1] * center + inside[1] * inner;
    for (let y = 0; y < end; y++) {
      pixels[4 * (y * width + x) + 3] *= smooth(start, end, y);
    }
  }
}
