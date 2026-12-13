// A lock is a sequence of [center x, height, half-width] knots. Interpolate
// both edges through the same knots so the ink and highlights follow the curl.
function curve(path, points) {
  path.lineTo(...points[0]);
  for (let i = 1; i < points.length; i++) {
    const [ax, ay] = points[i - 2] ?? points[i - 1];
    const [bx, by] = points[i - 1];
    const [cx, cy] = points[i];
    const [dx, dy] = points[i + 1] ?? points[i];
    // Scale tangents by local spacing. A long trailing section must not pull
    // the short locks at the temple upwards through the crown.
    const length = Math.hypot(cx - bx, cy - by);
    const start = length / (3 * (length + Math.hypot(bx - ax, by - ay)) || 1);
    const end = length / (3 * (length + Math.hypot(dx - cx, dy - cy)) || 1);
    path.bezierCurveTo(bx + (cx - ax) * start, by + (cy - ay) * start,
      cx - (dx - bx) * end, cy - (dy - by) * end, cx, cy);
  }
}

function strip(knots, start, end) {
  const edge = offset => knots.map(([x, y, width]) => [x + width * offset, y]);
  const path = new Path2D();
  curve(path, edge(start));
  curve(path, edge(end).reverse());
  path.closePath();
  return path;
}

export function hairBrush(ctx, color) {
  const channels = color.slice(1).match(/../g).map(n => parseInt(n, 16));
  function mix(amount) {
    const target = amount > 0 ? [255, 248, 255] : [16, 8, 36];
    return "rgb(" + channels.map((n, i) => Math.round(n + (target[i] - n) * Math.abs(amount))) + ")";
  }

  const paints = new Map();
  function paint(tone) {
    if (!paints.has(tone)) {
      const shade = ctx.createLinearGradient(0, 0, 0, 2400);
      for (const [y, value] of [[0,-.25],[42,-.03],[85,.17],[105,.23],[158,-.03],[236,-.23],
        [333,-.05],[455,.1],[606,-.13],[840,.07],[1100,-.16],[1570,.06],[1850,-.14],[2340,.17]]) {
        shade.addColorStop(y / 2400, mix(value + tone));
      }
      paints.set(tone, shade);
    }
    return paints.get(tone);
  }

  ctx.lineJoin = ctx.lineCap = "round";
  function shape(path, tone = 0, width = 1.6) {
    if (typeof path === "string") path = new Path2D(path);
    ctx.fillStyle = paint(tone);
    ctx.fill(path);
    if (width) {
      ctx.strokeStyle = mix(-.64);
      ctx.lineWidth = width;
      ctx.stroke(path);
    }
  }

  function detail(path, fill = "#fffaff5c") {
    ctx.fillStyle = fill;
    ctx.fill(new Path2D(path));
  }

  function lock(knots, tone = 0) {
    shape(strip(knots, -1, 1), tone, 1.1);
    for (const [a, b, fill] of [
      [-1,-.74,"#1b092b20"],[-.64,-.6,"#210b3024"],[-.36,.1,"#fffafe16"],
      [.17,.23,"#ffffff32"],[.64,.66,"#10002136"],[.8,1,"#1b092b15"],
    ]) {
      ctx.fillStyle = fill;
      ctx.fill(strip(knots, a, b));
    }
  }

  function wisp(points, light = false) {
    const path = new Path2D();
    curve(path, points);
    ctx.strokeStyle = light ? "#fff6ff94" : mix(-.38);
    ctx.lineWidth = light ? 1.15 : 1;
    ctx.stroke(path);
  }

  function mirror(draw) {
    draw();
    ctx.save();
    ctx.scale(-1, 1);
    draw();
    ctx.restore();
  }

  return { ctx, lock, detail, shape, mirror, wisp };
}
