// Source rectangles in each transparent atlas, in row-major order (x, y, width, height).
export const atlases = {
  front: [[97,56,242,326]],
  back: [[97,51,243,326]],
  side: [[70,47,298,322]],
  torso: [[72,16,500,864], [730,16,320,864], [1196,16,500,864]],
  limbs: [
    [30,150,155,886], [234,150,146,892], [425,150,157,886],
    [610,146,180,914], [790,146,228,906], [1050,146,178,906],
  ],
  face: [
    [105,111,235,240], [475,149,302,165], [864,163,351,106],
    [90,624,241,68], [502,592,250,51], [876,574,349,86],
    [122,868,175,315], [575,965,85,124], [939,995,201,99],
  ],
};

export const views = ["front", "left", "right", "back"];
export const sides = ["left", "right"];
export const canvasSize = [800, 2400];

// Horizontal positions are offsets from the centerline. Depth increases toward the camera.
// An anatomical ID stays the same when its projected position or sprite changes.
export function partsFor(view) {
  if (!views.includes(view)) throw new RangeError("Unknown view");
  const parts = [];
  const profile = sides.includes(view);
  const back = view === "back";
  const mirror = view === "right";
  const direction = mirror ? -1 : 1;
  const body = profile ? "side" : view;

  function add(id, label, sheet, cell, box, depth, extra = {}) {
    const [x, y, width, height, angle = 0] = box;
    parts.push({ id, label, sheet, cell, x: canvasSize[0] / 2 + x, y, width, height, angle, depth,
      flip: mirror, group: sheet === "face" ? "face" : "body", ...extra });
  }
  add("head", "Head", body, 0, [profile ? -14 * direction : 0,30,profile ? 290 : 246,308], 50, { surface: "skin", tone: "peach" });

  // Overlapping strips sample the same continuous skin surface.
  const torso = profile ? 1 : back ? 2 : 0;
  const [sx,sy,sw] = atlases.torso[torso];
  function region(id, label, top, bottom, depth) {
    add(id, label, "torso", torso, [0,280 + top,profile ? 296 : 484,bottom - top], depth,
      { surface: "skin", tone: "gray",
        outfitRegion: id === "neck" ? null : id === "pelvis" ? "leggings" : "top",
        source: [sx,sy + top,sw,bottom - top] });
  }
  region("neck", "Neck", 0,120,44);
  region("shoulders", "Shoulders", 104,272,43);
  region("chest", back ? "Upper back" : "Chest", 256,420,42);
  region("abdomen", back ? "Lower back" : "Abdomen", 404,585,41);
  region("pelvis", "Pelvis", 569,864,40);

  for (const side of sides) {
    const sign = (side === "left" ? 1 : -1) * (back ? -1 : 1);
    const near = side === view;
    const far = profile && !near;
    const flip = profile ? mirror : sign > 0;
    const armDepth = profile ? (near ? 70 : 10) : 46;
    const legDepth = far ? 30 : 41;
    // Each limb has one axis. Keep the same transform through the elbow,
    // wrist, knee and ankle, even when only one segment is displayed.
    function bindLimb(kind, cell, placement, regions) {
      const [x,y,width,tilt] = placement;
      const [u,v,w] = atlases.limbs[cell];
      const origin = profile ? direction * (x - (far ? 10 : 0)) : sign * x;
      const angle = tilt * (profile ? direction : -sign);
      const radians = angle * Math.PI / 180;
      let previous;
      for (const [id,label,top,bottom,start,end,depth] of regions) {
        const box = [origin - Math.sin(radians) * start, y + Math.cos(radians) * start,
          width, end - start, angle];
        add(id + "-" + side, label + (side === "left" ? " L" : " R"), "limbs", cell, box, depth,
          { side, limb: kind + "-" + side, flip, far, surface: "skin",
            tone: id === "hand" || id === "forearm" ? "wrist" : "gray",
            outfitRegion: id === "hand" || id === "foot" ? null : kind === "arm" ? "top" : "leggings",
            source: [u,v + top,w,bottom - top],
            overlap: previous && { id: previous.id, height: previous.end - start },
            joint: id === "thigh" ? "pelvis" : id === "upper-arm" ? "shoulders" : null });
        previous = { id: id + "-" + side, end };
      }
    }
    const wrist = profile ? 677 : 673;
    bindLimb("arm", torso, profile ? [10,408,116,0] : back ? [185,409,122,8.5] : [182,409,122,7], [
      ["upper-arm","Upper arm",0,370,0,410,armDepth],
      ["forearm","Forearm",352,wrist,390,748,armDepth - 1],
      ["hand","Hand",wrist - 3,atlases.limbs[torso][3],745,947,armDepth - 2],
    ]);
    bindLimb("leg", torso + 3, profile ? [-26,934,309,0] : [111,934,234,-1.8], [
      ["thigh","Thigh",0,431,0,703,legDepth],
      ["shin","Lower leg",411,784,673,1243,legDepth - 1],
      ["foot","Foot",764,atlases.limbs[torso + 3][3],1213,1440,legDepth - 2],
    ]);

    if (far) continue;
    function feature(item, label, cell, front, lateral, depth) {
      const [x,y,w,h] = profile ? lateral : front;
      add(item + "-" + side, label + (side === "left" ? " L" : " R"), "face", cell,
        [x * (profile ? direction : sign), y,w,h], depth, { side, flip: profile ? !mirror : flip, surface: item === "ear" ? "skin" : null, tone: "peach" });
    }
    // Base A's eye line sits about 60% of the way from crown to chin.
    // Bind both profiles and the front to one height, including the eyelids.
    const eyeY = 214;
    feature("ear", "Ear", 6, [106,198,35,64], [12,196,39,68], profile ? 52 : 49);
    if (back) continue;
    feature("sclera", "Eye white", 1, [51,eyeY-18,57,38], [-98,eyeY-18,36,37], 52);
    feature("iris", "Iris", 0, [51,eyeY-19,37,39], [-105,eyeY-18,23,36], 53);
    feature("upper-lash", "Upper lash", 2, [54,eyeY-23,72,24], [-92,eyeY-22,51,22], 54);
    feature("lower-lash", "Lower lash", 3, [54,eyeY+10,50,12], [-94,eyeY+10,32,12], 54);
    feature("crease", "Lid crease", 4, [51,eyeY-32,49,10], [-94,eyeY-31,37,9], 54);
    feature("brow", "Brow", 5, [54,eyeY-50,59,11], [-99,eyeY-49,42,10], 54);
  }
  if (view === "front") {
    // Match the nose and mouth landmarks in the profile silhouette.
    add("nose", "Nose", "face", 7, [0,251,9,13], 54);
    add("mouth", "Mouth", "face", 8, [0,277,36,14], 54);
  }
  return parts;
}

export function visibleParts(parts, { omitted, hidden, solo }) {
  return parts.filter(part => !omitted.has(part.limb) && (solo ? part.id === solo : !hidden.has(part.id)))
    .sort((a,b) => a.depth - b.depth);
}
