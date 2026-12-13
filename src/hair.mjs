import { hairBrush } from "./hair-brush.mjs";

export const hairstyles = [
  { id: "pixie", name: "Feathered pixie", length: "Short", end: 302, fringe: "feather" },
  { id: "bob", name: "French bob", length: "Short", end: 350, fringe: "blunt" },
  { id: "lob", name: "Sleek lob", length: "Medium", end: 460, fringe: "part" },
  { id: "shag", name: "Wolf cut", length: "Medium", end: 540, fringe: "feather" },
  { id: "curls", name: "Soft curls", length: "Medium", end: 551, fringe: "sweep" },
  { id: "pigtails", name: "High pigtails", length: "Medium", end: 526, fringe: "airy" },
  { id: "hime", name: "Hime cut", length: "Long", end: 962, fringe: "blunt" },
  { id: "ponytail", name: "High ponytail", length: "Long", end: 953, fringe: "sweep" },
  { id: "waves", name: "Cascade waves", length: "Long", end: 1070, fringe: "part" },
  { id: "braids", name: "Twin braids", length: "Long", end: 929, fringe: "airy" },
  { id: "veil", name: "Silk veil", length: "Extremely long", end: 2260, fringe: "part" },
  { id: "streamers", name: "Twin streamers", length: "Extremely long", end: 2190, fringe: "feather" },
];

function crown(brush, { fringe, id }, view) {
  const { ctx, lock, shape, detail, mirror, wisp } = brush;
  if (view === "left" || view === "right") {
    shape("M-148 174C-163 78-96 12-15 12C93 10 167 78 145 200Q133 267 55 308L68 277Q55 291 29 297L39 186Q-22 221-60 153Q-110 97-148 174Z");
    lock([[-42,20,0],[43,46,36],[96,110,43],[108,195,34],[87,246,24],[38,291,0]], -.04);
    lock([[-59,24,0],[7,64,43],[55,128,45],[66,196,26],[47,253,0]], .02);
    lock([[-66,29,0],[-38,74,36],[-11,125,39],[35,185,20],[60,203,0]]);
    lock([[-72,39,0],[-67,90,30],[-46,148,30],[-10,192,0]], .04);
    const blunt = fringe === "blunt";
    const parted = fringe === "part";
    lock([[-66,31,0],[-120,79,22],[-147,139,17],[-147,blunt ? 170 : 181,blunt ? 11 : 0]]);
    lock([[-65,32,0],[-98,77,32],[-119,124,27],
      [parted ? -147 : -116,parted ? 152 : 170,blunt ? 24 : 0]], .06);
    if (!blunt) lock([[-69,35,0],[-83,96,23],[-79,135,17],[-57,181,0]], .02);
    if (fringe === "sweep") lock([[-64,36,0],[-98,86,26],[-88,123,27],[-52,155,0]], .07);
    wisp([[-71,41],[-132,81],[-159,136],[-152,174]]);
    wisp([[-69,27],[2,76],[37,137],[53,174]], true);
    wisp([[-62,30],[48,41],[131,101],[146,193],[123,238]]);
    detail("M-140 104Q-99 73-36 81L-52 90L-67 88L-66 94L-81 90L-114 99L-110 94Z M-28 79Q20 78 69 102L27 95L30 99L-20 89Z");
    return;
  }

  if (view === "back") {
    if (id === "ponytail") {
      shape("M-128 171C-126 274-86 336 0 336C89 336 133 264 130 163Q9 47-128 171", -.11);
      mirror(() => {
        lock([[0,79,0],[79,134,52],[76,207,54],[41,279,38],[0,322,0]]);
        lock([[0,80,0],[29,177,49],[34,257,39],[0,320,0]], .02);
      });
    }
    shape("M-132 192C-151 79-90 12 0 12C91 12 151 80 132 192Q88 249 0 265Q-85 242-132 192Z");
    mirror(() => {
      lock([[0,17,0],[77,60,37],[105,128,33],[93,202,32],[44,275,0]], -.04);
      lock([[0,18,0],[45,62,38],[65,135,39],[60,201,30],[26,289,0]], .01);
    });
    lock([[-4,19,0],[4,64,45],[-2,158,51],[6,224,33],[-5,301,0]], .03);
  } else {
    shape("M-129 202C-157 89-99 12 0 12C97 12 155 94 129 202L94 173Q33 74 0 84Q-40 83-94 176Z");
    mirror(() => {
      lock([[5,19,0],[68,51,32],[103,101,32],[116,167,21],[114,202,0]], -.04);
      lock([[0,21,0],[49,59,39],[84,117,33],[101,174,17],[95,226,0]], .01);
    });
    if (fringe === "blunt") {
      mirror(() => {
        lock([[1,25,0],[38,72,37],[59,128,34],[70,172,26]]);
        lock([[4,24,0],[14,73,28],[22,136,28],[21,169,19]], .04);
      });
      lock([[6,25,0],[-4,91,16],[2,151,12],[-3,174,0]], .06);
    } else if (fringe === "part") {
      mirror(() => {
        lock([[0,44,0],[25,44,22],[51,82,39],[71,134,29],[102,199,0]], .04);
        lock([[3,45,0],[22,77,18],[46,123,14],[84,155,0]], .06);
      });
    } else if (fringe === "sweep") {
      lock([[-51,38,0],[-69,80,30],[-90,156,22],[-106,213,0]]);
      lock([[-46,29,0],[-1,60,54],[24,109,66],[63,148,46],[115,173,0]], .05);
      lock([[-43,38,0],[-37,99,20],[-56,137,19],[-96,171,0]], .01);
      lock([[-37,35,0],[-17,83,31],[15,136,30],[73,166,0]], .08);
    } else {
      const airy = fringe === "airy";
      lock([[-10,21,0],[-53,61,35],[-78,139,29],[-118,182,0]]);
      lock([[-13,26,0],[-34,79,31],[-47,124,27],[-76,airy ? 168 : 151,0]], .06);
      lock([[-15,28,0],[28,58,33],[63,126,37],[93,177,0]]);
      lock([[-6,24,0],[13,70,37],[29,134,25],[62,airy ? 151 : 175,0]], .04);
      lock([[-7,26,0],[-10,85,31],[-15,147,airy ? 11 : 22],[airy ? -18 : -49,174,0]], .08);
      lock([[-6,38,0],[8,109,18],[9,154,12],[-2,193,0]], .04);
    }
  }
  mirror(() => {
    wisp([[15,17],[83,35],[133,102],[127,167]]);
    wisp([[7,27],[64,72],[92,146],[95,184]], true);
    wisp([[18,28],[78,64],[106,116],[115,164]]);
    detail("M9 85Q66 76 112 108L84 101L89 107L52 94L34 97L37 92L19 94Z M112 113L123 120L116 119Z M14 100L23 99L29 102Z");
    detail("M3 19Q28 9 59 26Q33 18 3 19 M40 24Q83 29 105 63Q81 33 40 24");
  });
  if (id === "pixie" || id === "shag") {
    shape("M-16 32Q-64 -1-96 27Q-64 9-27 53 M-8 26Q26 -1 48 9Q13 8-7 43", .04, 1.1);
  }
  // Blend loose hair into its continuous rear length below the crown.
  if (view === "back" && !["pixie","ponytail","braids","pigtails","streamers"].includes(id)) {
    const fade = ctx.createLinearGradient(0, 115, 0, 258);
    fade.addColorStop(0, "black");
    fade.addColorStop(1, "transparent");
    ctx.globalCompositeOperation = "destination-in";
    ctx.fillStyle = fade;
    ctx.fillRect(-180, 0, 360, 330);
  }
}

// Shape one flowing section into a fan of overlapping, individually tapered locks.
function fan({ lock, wisp }, path, count, spread, tone = 0) {
  lock(path, tone - .12);
  for (let i = 0; i < count; i++) {
    const t = i * 2 / (count - 1) - 1;
    const strand = path.map(([x, y, w], j) => {
      const tip = j === path.length - 1;
      const drift = Math.sin(i * 5 + j * 2) * w * .13;
      const trim = tip && !w ? Math.min(42, (y - path[j-1][1]) * .55) : 6;
      return [x + t * (tip ? spread : w * .8) + drift,
        y - (tip ? (Math.abs(t) + i % 2 * .7) * trim : 0), w * (1.55 / count)];
    });
    lock(strand, tone + (i % 3 - 1) * .045);
    wisp(strand.map(([x, y, w], j) => [x + w * Math.cos(i+j) * .85, y]), i%2 === 0);
  }
  for (const sign of [-1,1]) {
    wisp(path.map(([x,y,w], i) => {
      const edge = i === path.length - 1 ? spread * .63 : w * (1.01 + .09 * Math.sin(i));
      return [x + sign * edge, y];
    }));
  }
}

function rear(brush, style, view, profile) {
  const { lock, shape, wisp } = brush;
  const { id, end } = style;
  const back = view === "back";
  if (id === "ponytail") {
    const pony = profile
      ? [[102,77,13],[166,51,43],[222,120,54],[244,261,64],[219,462,77],[250,681,61],[215,864,38],[146,end,0]]
      : [[-7,103,10],[45,69,41],[127,162,63],[203,316,68],[226,486,67],[208,679,61],[249,849,35],[187,end,0]];
    fan(brush, pony, 5, 54);
    if (back) {
      shape("M-21 98Q-5 68 23 73L27 98Q2 91-14 120Z", -.38);
      lock([[9,79,0],[51,61,22],[101,128,25],[169,225,0]], .07);
    }
    return;
  }
  if (id === "pixie" || id === "braids" || id === "pigtails" || id === "streamers") {
    shape("M-126 145C-144 252-91 337 0 336C95 337 143 242 126 145Q0 73-126 145Z", -.19);
    for (let i = -2; i <= 2; i++) {
      lock([[i*27,81,1],[i*50,162,38],[i*41,246,36],[i*31,330-Math.abs(i)*20,0]], -.14);
    }
    return;
  }

  const wave = id === "waves" || id === "curls";
  const straight = id === "hime";
  const bob = id === "bob";
  const width = profile ? 76 : 143;
  const x = profile ? 68 : 0;
  const path = [[x,54,10],[x,145,width*.88],[x,224,width]];
  if (wave) {
    for (let y = 295, i = 0; y < end - 54; y += id === "curls" ? 77 : 125, i++) {
      const offset = (i % 2 ? 1 : -1) * 21;
      path.push([profile ? 135 + offset : offset, y, width + 28 + i*4]);
    }
    path.push([profile ? 157 : 0,end,0]);
  } else if (id === "veil") {
    path.push([profile ? 123 : 0,403,width+17],[profile ? 164 : 6,908,width+43],
      [profile ? 189 : -4,1430,width+72],[profile ? 153 : -9,1910,width+98],
      [profile ? 132 : 11,2125,width+72],[profile ? 164 : 0,end,0]);
  } else if (straight) {
    path.push([profile ? 137 : 0,415,width+10],[profile ? 174 : 0,837,width+22],
      [profile ? 164 : 0,end,width+18]);
  } else if (bob) {
    path.push([profile ? 59 : 0,290,width-8],[profile ? 47 : 0,331,width-39]);
  } else {
    path.push([profile ? 84 : 0,end-118,width+3],
      [profile ? 69 : 0,end-36,width-17],[profile ? 53 : 0,end,0]);
  }
  const spread = straight ? width-9 : bob ? width-46 : width*.83;
  fan(brush, path, profile ? 5 : 7, spread, back ? -.04 : -.16);
  if (id === "veil") {
    for (const sign of [-1,1]) {
      const trail = path.map(([x,y,w], i) => [x + sign * (i === path.length-1 ? 120 : w*.91),y,w*.18]);
      trail[trail.length-2][0] += sign * 20;
      lock(trail, -.03);
      wisp(trail.map(([x,y,w]) => [x + sign*w*1.35,y]));
    }
  }
}

function braid({ lock, shape }, profile) {
  // Interleave opposing sections and narrow the plait towards its tie.
  const path = t => profile ? 3 - Math.min(1,t/5)*141 + Math.sin(t*.7)*11 : 121 + Math.sin(t*.48)*11;
  const x = path(15);
  lock([[x,799,6],[x,847,24],[x+14,891,20],[x+39,922,0]]);
  lock([[x,802,6],[x-8,867,15],[x+6,931,0]], .07);
  for (let i = 14; i >= 0; i--) {
    const y = 266 + i*36;
    const w = 34 - i * 1.15;
    for (const sign of [1,-1]) {
      const dy = sign > 0 ? 0 : 17;
      lock([[path(i),y-23+dy,0],[path(i)+w*.67*sign,y+dy,w*.58],
        [path(i+.5)+w*.65*sign,y+25+dy,w*.73],[path(i+1),y+46+dy,w*.66],
        [path(i+1)-w*.7*sign,y+59+dy,0]], sign*.04);
    }
  }
  shape("M"+(x-22)+" 806h44l-2 17h-40Z", -.36);
}

function tails(brush, long, profile, far) {
  const { lock } = brush;
  const x = profile ? (far ? 155 : 110) : 161;
  const y = long ? 88 : 118;
  const path = [[profile ? 52 : 100,y+12,0],[x,y,35],[x+43,165,52],[x+68,287,59]];
  if (long) {
    path.push([x+52,497,62],[x+12,823,69],[x+32,1134,73],
      [x+95,1549,71],[x+75,1919,62],[x+11,2136,27],[x-53,2190,0]);
  } else {
    path.push([x+45,420,53],[x+88,526,0]);
  }
  fan(brush, path, 4, long ? 79 : 41, far ? -.13 : 0);
  lock([[x-36,y+10,1],[x+18,y-19,19],[x+71,y+30,17],[x+84,y+104,0]], .08);
}

function sideLocks(brush, { id, end }, profile, far) {
  const { lock, wisp } = brush;
  const root = profile ? -44 : 104;
  const x = profile ? -41 : 125;
  const tip = profile ? -63 : 104;
  if (id === "pigtails" || id === "streamers") tails(brush, id === "streamers", profile, far);
  if (id === "braids") braid(brush, profile);
  if (id === "waves" || id === "curls") {
    const curls = id === "curls";
    const path = [[root,85,0],[x,164,34],[x+19,226,42]];
    const count = curls ? 4 : 7;
    for (let i = 0; i < count; i++) {
      const sway = Math.sin(i*2.7+.3) * (curls ? 33 : 26);
      const offset = profile ? -Math.min(90,i*31) : Math.min(i*11,37);
      path.push([x + offset + sway, 280 + i*(curls ? 61 : 103), 32 + Math.sin(i)*10]);
    }
    path.push([profile ? -184 : 182,end-22,0]);
    fan(brush, path, 3, 24);
    const tendril = path.map(([x,y,w], i) => [x - 26 + Math.sin(i*3)*31,y-13,w*.35]);
    tendril[0] = [root,104,0];
    tendril[1][0] += 18;
    tendril[2][0] += 13;
    tendril.at(-1)[0] += 23;
    lock(tendril, .07);
    wisp(tendril.map(([x,y,w]) => [x-w*1.2,y]));
    lock([[root,106,0],[x-17,199,21],[tip-12,274,12],[tip+10,325,0]], .07);
  } else if (id === "veil") {
    const offset = profile ? -122 : 134;
    const strand = [[root,80,0],[x,169,30],[x-9,270,24],[offset,465,26],
      [offset+24,930,35],[offset-17,1387,34],[offset+7,1760,28],[offset-38,1990,0]];
    fan(brush, strand, 3, 23, .04);
  } else if (id === "bob" || id === "lob" || id === "hime") {
    const bob = id === "bob";
    const hime = id === "hime";
    const y = hime ? 320 : end;
    const dx = profile && !bob && !hime ? -16 : 0;
    lock([[root,69,0],[x+3,149,21],[x+8,227,26],
      [x+dx,y-47,26],[tip+dx,y-12,bob || hime ? 20 : 0]]);
    lock([[root,83,0],[x-12,157,20],[x-14,214,20],
      [x-22+dx,y-80,19],[tip+dx-12,y,bob || hime ? 17 : 0]], .05);
    wisp([[root,90],[x+23,145],[x+36,207],[x+dx+27,y-54],[tip+dx+20,y-5]]);
    if (!hime) lock([[root,122,1],[x-25,184,9],[x-30,265,8],[tip-22,y-20,0]], .09);
  } else if (id === "shag") {
    lock([[root,81,0],[x+5,162,28],[x+1,258,41],[x+15,394,38],[x+74,493,0]]);
    lock([[x,122,0],[x+12,240,28],[x+28,297,22],[x+66,316,0]], .05);
    lock([[root,88,0],[x-11,181,28],[x-22,272,18],[tip-19,337,0]], .08);
    lock([[x,258,0],[x-11,338,24],[tip,435,18],[tip+28,519,0]], .02);
  } else {
    const short = id === "pixie";
    lock([[root,79,0],[x,137,24],[x-7,187,21],[tip,short ? 244 : 299,0]], .03);
    lock([[root,106,0],[x-18,169,12],[tip-8,207,10],[tip+2,short ? 223 : 273,0]], .08);
    if (short) {
      lock([[root,59,0],[x+5,107,14],[x+13,166,13],[x+37,198,0]]);
      lock([[root,80,0],[x-10,134,16],[x+4,188,11],[x+23,199,0]], .08);
    }
  }
}

// Work in Base A head coordinates, with the origin on the top centerline.
// Reflection applies only to symmetric hair pieces. Each side keeps its ID.
export function hairParts(view, id, color, limit = 2400) {
  if (id === "none") return [];
  const style = hairstyles.find(item => item.id === id);
  const profile = view === "left" || view === "right";
  const back = view === "back";
  const layers = [];
  function add(id, label, depth, sign, [left, right], maxY, draw) {
    const image = document.createElement("canvas");
    image.width = right - left;
    image.height = Math.min(maxY, limit);
    const ctx = image.getContext("2d");
    ctx.translate(sign === 1 ? -left : right, 0);
    ctx.scale(sign, 1);
    draw(hairBrush(ctx, color));
    const x = 400 + sign * (left + right) / 2;
    layers.push({ id, label, group: "hair", x, y: 0, width: image.width, height: image.height, angle: 0, depth, image });
  }
  const pony = id === "ponytail";
  const facing = view === "right" ? -1 : 1;
  const paired = id === "braids" || id === "pigtails" || id === "streamers";
  const compact = paired || id === "pixie";
  const rearBounds = compact ? [-150,150] : pony ? [-80,370] : [-400,400];
  add("hair-back", "Rear hair", back ? (pony ? 88 : 74) : 1, back && pony ? -1 : facing,
    rearBounds, compact ? 350 : style.end+45, brush => rear(brush, style, view, profile));
  add("hair-front", "Crown", 85, facing, [-180,180], 350, brush => crown(brush, style, view));
  const tails = id === "pigtails" || id === "streamers";
  const sideBounds = profile ? (tails ? [-100,380] : [-280,90]) : (tails ? [0,380] : [0,290]);
  for (const side of ["left", "right"]) {
    const sign = (side === "left" ? 1 : -1) * (back ? -1 : 1);
    const far = profile && view !== side;
    const behind = far || (back && id === "braids");
    add("hair-" + side, side === "left" ? "Side L" : "Side R", behind ? 3 : 80,
      profile ? facing : sign, sideBounds, id === "hime" || pony ? 340 : style.end+35,
      brush => sideLocks(brush, style, profile, far));
  }
  return layers;
}
