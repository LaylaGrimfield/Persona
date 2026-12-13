// Loose panels follow the Base A waist and sit between the legs and near arm.
// Widths are half spans at hip and hem. The left profile faces screen left.
const cuts = {
  sundress: { hip: 241, hem: 328, length: 1540, folds: 9, ripple: 13 },
  skater:   { hip: 249, hem: 326, length: 1280, folds: 7, ripple: 21 },
  cocktail: { hip: 222, hem: 216, length: 1290, folds: 0, ripple: 0 },
  gown:     { hip: 229, hem: 378, length: 2260, folds: 7, ripple: 15 },
  gothic:   { hip: 248, hem: 365, length: 1910, folds: 9, ripple: 18 },
  wrap:     { hip: 227, hem: 283, length: 1740, folds: 5, ripple: 3 },
  pencil:   { hip: 221, hem: 198, length: 1550, folds: 0, ripple: 0 },
  pleats:   { hip: 243, hem: 291, length: 1260, folds: 11, ripple: 6 },
  plaid:    { hip: 241, hem: 308, length: 1360, folds: 11, ripple: 8 },
};

const ink = "#180f3380";

function line(ctx, path, color = ink, width = 2) {
  ctx.strokeStyle = color;
  ctx.lineWidth = width;
  ctx.stroke(path);
}

function fill(ctx, path, color, outline = false) {
  ctx.fillStyle = color;
  ctx.fill(path);
  if (outline) line(ctx, path);
}

function gradient(ctx, x1, y1, x2, y2, stops) {
  const g = ctx.createLinearGradient(x1, y1, x2, y2);
  for (const [at, color] of stops) g.addColorStop(at, color);
  return g;
}

// The same outline drives clipping, highlights, scallops and hem piping.
function contour({ hip, hem, length, folds, ripple }, profile, gown) {
  const waist = profile ? [-128, 69] : [-148, 148];
  const sides = profile ? [-141 - (hip-220)*.48, 154 + (hip-220)*.88] : [-hip, hip];
  const arc = profile ? 12 : 23;
  const count = profile && folds ? folds - 2 : folds;
  const w = profile ? hem*.74 : hem;
  const edge = new Path2D();
  const panel = new Path2D();
  const center = profile ? -29 : 0;
  const flare = (x, sign) => {
    const spread = Math.max(0, w - Math.abs(x));
    const slope = gown ? -.105 : .72*spread/(length-1050);
    return sign*slope;
  };
  const left = flare(sides[0], -1), right = flare(sides[1], 1);
  const drop = (length-1050)*.28;
  panel.moveTo(waist[0], 799);
  panel.quadraticCurveTo(center, 820, waist[1], 799);
  panel.bezierCurveTo(waist[1]+47, 874, sides[1]-right*122, 928, sides[1], 1050);
  const midY = 1050 + (length-1050)*.64;
  const inset = gown ? 117 : 0;
  panel.bezierCurveTo(sides[1]+right*drop, 1050+drop, w-inset, midY, w, length);

  function bottom(path) {
    if (!count) {
      path.quadraticCurveTo(0, length+arc*2, -w, length);
      return;
    }
    const y = t => length + arc*(1-t*t);
    for (let i = 1; i <= count; i++) {
      const t = 1-i*2/count;
      const m = t+1/count;
      path.quadraticCurveTo(w*m, y(m)+ripple*2, w*t, y(t));
    }
  }
  edge.moveTo(w, length);
  bottom(edge);
  bottom(panel);
  panel.bezierCurveTo(-w+inset, midY, sides[0]+left*drop, 1050+drop, sides[0], 1050);
  panel.bezierCurveTo(sides[0]-left*122, 928, waist[0]-(profile ? 18 : 47), 874, waist[0], 799);
  panel.closePath();
  return { panel, edge, w, waist, sides, count, center, length, arc };
}

// Taper the folds up towards the gathered waist. Hard knife pleats and soft
// flutes use the same panel positions, with different shadow shapes.
function drape(ctx, { w, waist, sides, length, count }, pleated) {
  for (let i = 1; i < count; i++) {
    const t = i/count;
    const top = waist[0]*(1-t) + waist[1]*t;
    const hip = sides[0]*(1-t) + sides[1]*t;
    const x = w*(2*t-1);
    const y = length+65;
    const width = w/count;
    const start = pleated ? 831 : 790+i%3*32;
    const path = new Path2D();
    path.moveTo(top, start);
    path.quadraticCurveTo(hip, 1020, x-width*.22, y);
    path.lineTo(x+width*(pleated ? .6 : .88), y);
    path.quadraticCurveTo(hip+(pleated ? 12 : -7), 1020, top, start);
    fill(ctx, path, gradient(ctx, 0, start, 0, y, [
      [0, "#16092909"], [.47, "#190b3722"], [1, pleated ? "#14052688" : "#1d0f3b4a"],
    ]));
    const ridge = new Path2D();
    ridge.moveTo(top, start);
    ridge.quadraticCurveTo(hip, 1020, x-width*.22, y);
    ridge.lineTo(x-width*(pleated ? .35 : .97), y);
    ridge.quadraticCurveTo(hip-4, 1010, top, start);
    fill(ctx, ridge, pleated ? "#ffffff32" : "#fffcfd24");
    if (pleated) line(ctx, path, "#18082655", 1.4);
  }
}

function flowers(ctx, { secondary, trim }) {
  for (let row = 0; row < 9; row++) {
    for (let col = -4; col <= 4; col++) {
      const x = col*95 + (row%2)*44;
      const y = 870 + row*80 + Math.sin(col*2)*13;
      ctx.save();
      ctx.translate(x,y);
      ctx.rotate(row+col);
      const petal = new Path2D("M0 0C-30 -29 30 -29 0 0");
      fill(ctx, new Path2D("M0 5Q-11 38 3 39Q14 23 0 5"), secondary);
      for (let j = 0; j < 5; j++) {
        fill(ctx, petal, "#fffdf1e6");
        ctx.rotate(Math.PI*2/5);
      }
      ctx.fillStyle = trim;
      ctx.beginPath();
      ctx.arc(0, 0, 5, 0, Math.PI*2);
      ctx.fill();
      ctx.restore();
    }
  }
}

function tartan(ctx, { secondary, trim }) {
  // The checks spread out with the pleats toward the hem.
  for (let i = -5; i <= 5; i++) {
    const vertical = new Path2D();
    vertical.moveTo(i*56, 785);
    vertical.lineTo(i*96, 1430);
    const horizontal = new Path2D();
    horizontal.moveTo(-350, 1110+i*85);
    horizontal.quadraticCurveTo(0, 1150+i*85, 350, 1110+i*85);
    for (const path of [vertical, horizontal]) {
      line(ctx, path, secondary+"aa", 35);
      line(ctx, path, trim+"cf", 4);
      ctx.save();
      ctx.translate(24, 24);
      line(ctx, path, trim+"99", 2);
      ctx.restore();
    }
  }
}

function piping(ctx, edge, offset, color, width) {
  ctx.save();
  ctx.translate(0, -offset);
  line(ctx, edge, color, width);
  ctx.restore();
}

// Three tiers of scalloped lace with a dark gathered underlay.
function lace(ctx, { length, w, arc }, { secondary, trim }) {
  for (const lift of [23, 229, 431]) {
    const scallop = new Path2D();
    const count = Math.round(w/17);
    const y = x => length-lift+arc*(1-x*x);
    scallop.moveTo(-w, y(-1));
    for (let i = 1; i <= count; i++) {
      const t = i*2/count-1;
      scallop.quadraticCurveTo(w*(t-1/count), y(t)+22, w*t, y(t));
    }
    line(ctx, scallop, "#13092370", 49);
    line(ctx, scallop, secondary, 38);
    line(ctx, scallop, trim, 4);
    ctx.save();
    ctx.translate(0, -28);
    line(ctx, scallop, trim, 3);
    ctx.setLineDash([2,10]);
    line(ctx, scallop, trim, 11);
    ctx.restore();
  }
}

function sash(ctx, x, y, { secondary, trim }) {
  ctx.save();
  ctx.translate(x,y);
  fill(ctx, new Path2D("M-9 0Q-53 72-36 192L-8 168L10 181Q-14 102 9 2"), secondary, true);
  fill(ctx, new Path2D("M0 4Q52 106 48 151L72 127L92 138Q72 56 10 -2"), secondary, true);
  for (const sign of [-1,1]) {
    ctx.save();
    ctx.scale(sign,1);
    fill(ctx, new Path2D("M2 0Q80-72 72-26Q95 58 2 12Z"), secondary, true);
    fill(ctx, new Path2D("M7 6Q64-34 51-6Q25-6 7 6"), "#17062666");
    ctx.restore();
  }
  fill(ctx, new Path2D("M-15-16Q-2-26 15-16L13 16Q0 21-14 17Z"), trim, true);
  ctx.restore();
}

function gathers(ctx, { trim }, length, wrap) {
  // The pleats converge at a clasp on the character's left hip.
  const seam = new Path2D();
  seam.moveTo(154, 837);
  seam.quadraticCurveTo(130, length-132, -235, length+17);
  line(ctx, seam, "#1a05293d", 14);
  line(ctx, seam, trim, wrap ? 6 : 2);
  for (let i = 0; i < 4; i++) {
    const path = new Path2D();
    const y = 885 + i*(wrap ? 144 : 83);
    path.moveTo(154, 837);
    path.quadraticCurveTo(56, y+80, -251, y);
    path.quadraticCurveTo(37, y+22, 154, 837);
    fill(ctx, path, i%2 ? "#12042840" : "#fffbf335");
  }
}

function train(ctx, { w, length, center }, { secondary, trim }, profile) {
  // Satin overskirt forms a split train around the central panel.
  for (const sign of [-1,1]) {
    const path = new Path2D();
    const start = center + (profile ? sign*100 : 0);
    path.moveTo(start, 799);
    path.bezierCurveTo(start+sign*64, 1540, sign*w*(profile ? .86 : .47), length-123, sign*w, length+35);
    path.lineTo(sign*400, length+35);
    path.lineTo(sign*400, 799);
    path.closePath();
    fill(ctx, path, secondary+"98");
    line(ctx, path, trim, 5);
  }
  ctx.fillStyle = trim;
  for (let i = 1; i < 80; i++) {
    const y = 870+i*17;
    const x = Math.sin(i*42)*w;
    const r = i%3 ? 5 : 10;
    ctx.beginPath();
    ctx.moveTo(x, y-r);
    ctx.lineTo(x+r*.48, y);
    ctx.lineTo(x, y+r);
    ctx.lineTo(x-r*.48, y);
    ctx.fill();
  }
}

export function drawSkirt(ctx, kind, view, colors) {
  const profile = view === "left" || view === "right";
  const { main, secondary, trim } = colors;
  const cut = contour(cuts[kind], profile, kind === "gown");
  const { panel, edge, w, length, waist, center } = cut;
  ctx.save();
  ctx.translate(400,0);
  if (view === "right") ctx.scale(-1,1);
  ctx.lineJoin = "round";
  fill(ctx, panel, main);
  ctx.save();
  ctx.clip(panel);

  if (kind === "sundress") flowers(ctx, colors);
  if (kind === "plaid") tartan(ctx, colors);
  if (kind === "gothic") lace(ctx, cut, colors);
  if (kind === "gown") train(ctx, cut, colors, profile);
  if ((kind === "wrap" || kind === "cocktail") && view === "front") gathers(ctx, colors, length, kind === "wrap");
  if (kind === "pencil" || kind === "cocktail") {
    if (view === "back") {
      line(ctx, new Path2D("M0 820V1600"));
      if (kind === "pencil") fill(ctx, new Path2D("M0 1350L-39 1600H0Z"), secondary, true);
    } else if (profile) {
      line(ctx, new Path2D("M0 805Q35 990 1 1590"), "#11092342");
    }
  }

  if (kind === "skater" || kind === "pleats") {
    piping(ctx, edge, 59, secondary, 26);
    piping(ctx, edge, 28, trim, 8);
  } else if (kind !== "gothic") {
    piping(ctx, edge, 14, kind === "pencil" ? secondary : trim, 4);
  }
  drape(ctx, cut, kind === "plaid" || kind === "pleats");

  const shine = kind === "cocktail" || kind === "gown";
  fill(ctx, panel, gradient(ctx, -w, 0, w, 0, [
    [0, "#0b032462"], [.18, "#3a14491a"], [.34, shine ? "#fff6ff40" : "#ffffff19"],
    [.54, "#310c360a"], [.77, "#16063332"], [1, "#11022974"],
  ]));
  fill(ctx, panel, gradient(ctx, 0, 799, 0, length, [
    [0, "#08031e45"], [.18, "#fffef70c"], [.82, "#29043218"], [1, "#290f4022"],
  ]));

  const belt = new Path2D();
  belt.moveTo(waist[0]-42, 798);
  belt.quadraticCurveTo(center, 821, waist[1]+42, 798);
  const sashColor = ["sundress","gothic","wrap","gown","skater"].includes(kind);
  line(ctx, belt, "#18031c55", 87);
  line(ctx, belt, sashColor ? secondary : main, 74);
  if (kind !== "pencil") line(ctx, belt, trim, 7);
  ctx.restore();
  line(ctx, panel);

  if (view === "back" && ["sundress","gothic","gown","skater"].includes(kind)) sash(ctx, 0, 827, colors);
  if (kind === "wrap" && view === "front") sash(ctx, 142, 833, colors);
  if (kind === "wrap" && view === "left") sash(ctx, -34, 833, colors);
  if (kind === "cocktail" && (view === "front" || view === "left")) {
    ctx.translate(view === "front" ? 144 : -40, 835);
    fill(ctx, new Path2D("M0-29L20 0L0 29L-20 0Z"), trim, true);
    fill(ctx, new Path2D("M0-16L11 0L0 16L-11 0Z"), secondary);
  }
  ctx.restore();
}
