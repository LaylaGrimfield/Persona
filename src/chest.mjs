import { cupToMorph } from "./recipes.mjs";

// Landmarks in registered 800 × 2400 canvas coordinates. The front and both
// profiles share the height of maximum fullness and the lower tangent.
// AA is the unmodified atlas. Projection is measured forward from its outline.
const keys = [
  // cup   half span   projection   fullest Y   bottom Y
  ["AA",    146,          0,          566,        601],
  ["C",     159,         39,          579,        640],
  ["F",     176,         84,          599,        681],
  ["I",     193,        131,          624,        724],
  ["L",     211,        182,          653,        770],
].map(([cup, span, projection, apex, bottom]) =>
  ({ size: cupToMorph(cup), span, projection, apex, bottom }));

export function chestShape(size) {
  if (!Number.isFinite(size) || size < 0 || size > 100) throw new RangeError("Invalid chest morph");
  const index = keys.findIndex(key => key.size >= size);
  const a = keys[Math.max(0, index - 1)], b = keys[index];
  const t = size === 0 ? 0 : (size - a.size) / (b.size - a.size);
  const mix = name => a[name] + t * (b[name] - a[name]);
  return { span: mix("span"), projection: mix("projection"), apex: mix("apex"), bottom: mix("bottom") };
}

function gradient(fill, stops) {
  for (const [at, color] of stops) fill.addColorStop(at, color);
  return fill;
}

// Work in the same grayscale as the torso atlas. The shared material pass
// subsequently supplies the skin or fitted top color, leaving alpha intact.
function shade(ctx, surface, x, y, radius, bottom, stroke, contour = surface) {
  ctx.fillStyle = gradient(ctx.createRadialGradient(x, y, 0, x, y, radius), [
    [0, "#d5d5d5"], [.33, "#cdcdcd"], [.67, "#c8c8c8"], [1, "#bfbfbf"],
  ]);
  ctx.fill(surface);
  ctx.fillStyle = gradient(ctx.createLinearGradient(0, y, 0, bottom), [
    [0, "rgba(60,60,60,0)"], [.48, "rgba(60,60,60,.02)"],
    [.84, "rgba(60,60,60,.16)"], [.96, "rgba(60,60,60,.24)"], [1, "rgba(60,60,60,.19)"],
  ]);
  ctx.fill(surface);
  ctx.lineWidth = 1.4;
  ctx.strokeStyle = stroke;
  ctx.stroke(contour);
}

function front(ctx, shape, t) {
  const { span, apex, bottom } = shape;
  const center = span * .49;
  const depth = bottom - apex;
  const fold = apex + .42 * depth * (1 - t);
  const contour = new Path2D();
  // Follow the armhole tangent into the side of the chest.
  contour.moveTo(137, 478);
  contour.bezierCurveTo(134 + 24 * t * (1 - t), 539 + 18 * t, span, apex - depth * .62, span, apex);
  contour.bezierCurveTo(span, apex + depth * .57, span * .77, bottom, center, bottom);
  contour.bezierCurveTo(span * .22, bottom, 0, fold + .53 * (bottom - fold), 0, fold);
  // Join the halves on the midline above the fold. A diagonal closing
  // edge would leave a V-shaped cut through the sternum at larger sizes.
  const surface = new Path2D(contour);
  surface.lineTo(0, 478);
  for (const side of [-1, 1]) {
    ctx.save();
    ctx.translate(400, 0);
    ctx.scale(side, 1);
    // Soften the upper and medial edges. Keep the lateral outline continuous
    // wherever the surface projects beyond the original torso.
    const edge = gradient(ctx.createLinearGradient(18, apex - 10, 112, bottom), [
      [0, "rgba(80,80,80,0)"],
      [.45, "rgba(80,80,80," + (.10 + .30 * t) + ")"],
      [1, "rgba(80,80,80," + (.25 + .42 * t) + ")"],
    ]);
    shade(ctx, surface, center - 7, apex - depth * .28, depth + 42, bottom, edge, contour);
    // Soften the transition between the two highlights.
    ctx.clip(surface);
    ctx.translate(0, fold);
    ctx.scale(.42, 1);
    ctx.fillStyle = gradient(ctx.createRadialGradient(0, 0, 0, 0, 0, depth), [
      [0, "rgba(80,80,80," + (.035 + .12 * t) + ")"],
      [.45, "rgba(80,80,80," + .045 * t + ")"],
      [1, "rgba(80,80,80,0)"],
    ]);
    ctx.fillRect(0, -depth, depth, depth * 2);
    ctx.restore();
  }
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = gradient(ctx.createLinearGradient(0, 478, 0, 554), [
    [0, "transparent"], [.45, "rgba(0,0,0,.32)"], [1, "black"],
  ]);
  ctx.fillRect(0, 430, 800, 380);
  ctx.fillStyle = gradient(ctx.createRadialGradient(400, 480, 0, 400, 480, apex - 480), [
    [0, "transparent"], [.45, "rgba(0,0,0,.08)"], [.92, "black"],
  ]);
  ctx.fillRect(0, 430, 800, 380);
}

function profile(ctx, shape, t) {
  const { projection, apex, bottom } = shape;
  const tip = 258 - projection;
  const low = 276 - projection * .39;
  const depth = bottom - apex;
  const contour = new Path2D();
  // Join the atlas at the tangent just below the collarbone.
  contour.moveTo(298, 464);
  contour.bezierCurveTo(272 - 17 * t, 518 + 35 * t, tip, apex - depth * 1.13, tip, apex);
  contour.bezierCurveTo(tip, apex + depth * .58, low - 16 - 60 * t, bottom, low, bottom);
  contour.bezierCurveTo(low + 29 + 52 * t, bottom, 332, apex + 16, 358, apex - 38);
  contour.lineTo(370, 460);
  const edge = gradient(ctx.createLinearGradient(260, 0, 330, 0), [
    [0, "rgba(80,80,80,.72)"], [1, "rgba(80,80,80,0)"],
  ]);
  shade(ctx, contour, tip + 32 + 44 * t, apex - depth * .28, depth + 60, bottom, edge);
  ctx.globalCompositeOperation = "destination-in";
  ctx.fillStyle = gradient(ctx.createLinearGradient(0, 464, 0, 510), [
    [0, "transparent"], [.45, "black"],
  ]);
  ctx.fillRect(0, 430, 800, 380);
  ctx.fillStyle = gradient(ctx.createLinearGradient(283, 0, 355, 0), [
    [0, "black"], [.76, "rgba(0,0,0,.23)"], [1, "transparent"],
  ]);
  ctx.fillRect(0, 430, 800, 380);
}

// A transparent extension to the existing chest layer. Keep it ahead of the
// front arms but behind the near profile arm. It has no separate visibility.
export function chestSurface(view, size) {
  if (view === "back" || size === 0) return null;
  const shape = chestShape(size);
  const canvas = document.createElement("canvas");
  const width = canvas.width = view === "front" ? 484 : 534;
  const height = canvas.height = 340;
  const x = view === "front" ? 400 : view === "left" ? 281 : 519;
  const y = 450;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  ctx.translate(width / 2 - x, -y);
  if (view === "right") {
    ctx.translate(800, 0);
    ctx.scale(-1, 1);
  }
  if (view === "front") front(ctx, shape, size / 100);
  else profile(ctx, shape, size / 100);
  // Fade shallow front shading into AA. Profile edges must stay opaque
  // wherever they extend beyond the silhouette of the neutral atlas.
  if (view === "front" && size < 16) {
    ctx.fillStyle = "rgba(0,0,0," + size / 16 + ")";
    ctx.fillRect(0, 430, 800, 380);
  }
  return { image: canvas, x, y, width, height, angle: 0, depth: 48 };
}
