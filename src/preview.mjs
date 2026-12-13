import { blendJoint, registerJoint } from "./joins.mjs";
import { chestSurface } from "./chest.mjs";
import { EU_CUPS, cupToMorph, morphToCup } from "./recipes.mjs";
import { atlases, canvasSize, partsFor, views, visibleParts } from "./base-a.mjs";
import { defaults, palette, paint, skinTones } from "./materials.mjs";
import { hairstyles, hairParts } from "./hair.mjs";
import { outfits, findOutfit, outfitParts } from "./wardrobe.mjs";

const $ = id => document.getElementById(id);
const art = $("art");
[art.width, art.height] = canvasSize;
const state = { chest: 0, hidden: new Set(), omitted: new Set(), solo: null };
const images = {};
let view = "front";
let parts;
let selected;
let colors;
const tiles = new Map();

async function load(sheet) {
  const image = new Image();
  image.src = new URL("../assets/mannequin/" + sheet + ".png", import.meta.url);
  await image.decode();
  const [width, height] = sheet === "torso" ? [1774, 887] : [1254, 1254];
  if (image.naturalWidth !== width || image.naturalHeight !== height) {
    throw new Error("Wrong atlas size for " + sheet);
  }
  images[sheet] = image;
}

// Extract only for display. The source rectangles and registration stay unchanged.
function makeSprite(part, material = colors) {
  const rect = part.source ?? atlases[part.sheet][part.cell];
  const canvas = document.createElement("canvas");
  const width = canvas.width = rect[2];
  const height = canvas.height = rect[3];
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (part.flip) {
    ctx.translate(width, 0);
    ctx.scale(-1, 1);
  }
  ctx.drawImage(images[part.sheet], ...rect, 0, 0, width, height);
  part.image = canvas;
  if (material && part.surface === "skin") applyMaterial(canvas, part, material);
}

function applyMaterial(canvas, part, material) {
  const ctx = canvas.getContext("2d");
  const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
  paint(data.data, canvas.width, part, material);
  ctx.putImageData(data, 0, 0);
}

function fitChest(part, name, material = colors) {
  const volume = part.volume = chestSurface(name, state.chest);
  part.preview = part.image;
  if (!volume) return;
  applyMaterial(volume.image, part, material);

  // Compose a single inspection image with room for projection and drop.
  const canvas = document.createElement("canvas");
  canvas.width = volume.width;
  canvas.height = volume.height;
  const ctx = canvas.getContext("2d");
  ctx.drawImage(part.image, part.x - volume.x + (volume.width - part.width) / 2,
    part.y - volume.y, part.width, part.height);
  ctx.drawImage(volume.image, 0, 0);
  part.preview = canvas;
}

function copy(source) {
  const canvas = document.createElement("canvas");
  canvas.width = source.width;
  canvas.height = source.height;
  canvas.getContext("2d").drawImage(source, 0, 0);
  return canvas;
}

// Blend the hidden extension into its parent only when both parts are present.
// Solo inspection retains the complete sprite, including the overlap.
function joinedImage(part) {
  if (!part.joined) {
    const canvas = copy(part.image);
    const ctx = canvas.getContext("2d");
    registerJoint(ctx, part);
    const data = ctx.getImageData(0, 0, canvas.width, canvas.height);
    blendJoint(data.data, canvas.width, part);
    ctx.putImageData(data, 0, 0);
    part.joined = canvas;
  }
  return part.joined;
}

function assemble(canvas, layers, highlight = false) {
  const ctx = canvas.getContext("2d");
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const chest = layers.find(part => part.volume);
  const drawOrder = chest ? [...layers, chest.volume].sort((a, b) => a.depth - b.depth) : layers;
  for (const part of drawOrder) {
    ctx.save();
    ctx.translate(part.x, part.y);
    ctx.rotate(part.angle * Math.PI / 180);
    if (highlight && (selected === part || selected.volume === part)) {
      ctx.shadowColor = "#00eccb";
      ctx.shadowBlur = 32;
    }
    const joined = part.joint && !part.far && layers.some(p => p.id === part.joint);
    const image = joined ? joinedImage(part) : part.image;
    // Elbows, knees, wrists and ankles share a source strip. Keep one pixel
    // of bleed for rotation so overlapping edges do not draw a second outline.
    const inset = part.overlap && layers.some(p => p.id === part.overlap.id)
      ? part.overlap.height - 1 : 0;
    const sourceTop = inset * image.height / part.height;
    ctx.drawImage(image, 0, sourceTop, image.width, image.height - sourceTop,
      -part.width / 2, inset, part.width, part.height - inset);
    ctx.restore();
  }
}

function download(name, projections) {
  const output = document.createElement("canvas");
  output.width = art.width * projections.length;
  output.height = art.height;
  const ctx = output.getContext("2d");
  const frame = document.createElement("canvas");
  frame.width = art.width;
  frame.height = art.height;
  projections.forEach((layers, i) => {
    assemble(frame, layers);
    ctx.drawImage(frame, i * frame.width, 0);
  });
  output.toBlob(blob => {
    if (!blob) {
      $("status").textContent = "PNG export failed. Try again.";
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "persona-base-a-" + name + ".png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }, "image/png");
}

function render() {
  const layers = visibleParts(parts, state);
  assemble(art, layers, $("highlight").checked);
  $("status").textContent = layers.length + " / " + parts.length + " layers visible";
  $("restore").disabled = !state.solo;
  $("export").disabled = $("sheet").disabled = !layers.length;
  for (const [part, tile] of tiles) {
    const omitted = state.omitted.has(part.limb);
    tile.classList.toggle("omitted", omitted);
    tile.querySelector(".select").setAttribute("aria-pressed", part === selected);
    const eye = tile.querySelector(".visibility");
    eye.disabled = omitted;
    eye.setAttribute("aria-pressed", layers.includes(part));
  }

  $("name").textContent = selected.label;
  const image = selected.preview ?? selected.image;
  $("file").textContent = image.width + " × " + image.height + " px";
  $("visible").checked = layers.includes(selected);
  $("solo").checked = !!state.solo;
  $("visible").disabled = $("solo").disabled = $("save").disabled = state.omitted.has(selected.limb);
  $("detail").replaceChildren(copy(image));
}

function toggle(part) {
  const hide = visibleParts(parts, state).includes(part);
  state.solo = null;
  if (hide) state.hidden.add(part.id);
  else state.hidden.delete(part.id);
  render();
}

function select(part) {
  selected = part;
  if (state.solo) state.solo = state.omitted.has(part.limb) ? null : part.id;
  render();
}

function showGroup() {
  tiles.clear();
  $("parts").replaceChildren();
  $("parts").classList.toggle("hair", $("group").value === "hair");
  $("parts").classList.toggle("outfit", $("group").value === "outfit");
  for (const part of parts.filter(p => p.group === $("group").value)) {
    const tile = $("tile").content.firstElementChild.cloneNode(true);
    const button = tile.querySelector(".select");
    button.querySelector("span").textContent = part.label;
    button.prepend(part.preview ?? part.image);
    button.onclick = () => select(part);
    const eye = tile.querySelector(".visibility");
    eye.setAttribute("aria-label", "Show " + part.label);
    eye.onclick = () => toggle(part);
    tiles.set(part, tile);
    $("parts").append(tile);
  }
  const same = [...tiles.keys()].find(p => p.id === selected?.id);
  if (!same) state.solo = null;
  select(same || tiles.keys().next().value);
}

// Assemble untinted surfaces using exactly the same joints, alignment and
// volume as the model. The gallery shares these masks between its thumbnails.
function surfaces(name, scale = 1) {
  const cache = new Map();
  return (key, y, height) => {
    if (cache.has(key)) return cache.get(key);
    const layers = partsFor(name).filter(part => {
      if (key === "torso") return part.sheet === "torso" && part.id !== "pelvis";
      if (key === "lower") return part.id === "abdomen" || part.id === "pelvis" ||
        (part.limb?.startsWith("leg-") && !state.omitted.has(part.limb));
      return part.limb === key && !part.id.startsWith("hand-");
    });
    for (const part of layers) {
      makeSprite(part, null);
      if (part.id === "chest") part.volume = chestSurface(name, state.chest);
    }
    const canvas = document.createElement("canvas");
    canvas.width = 800 * scale;
    canvas.height = height * scale;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });
    ctx.scale(scale, scale);
    ctx.translate(0, -y);
    assemble(canvas, layers.sort((a,b) => a.depth - b.depth));
    const mask = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
    cache.set(key, mask);
    return mask;
  };
}

function mannequin(name, material = colors) {
  const layers = partsFor(name);
  for (const part of layers) makeSprite(part, material);
  fitChest(layers.find(p => p.id === "chest"), name, material);
  return layers.concat(hairParts(name, $("hairstyle").value, $("hairColor").value));
}

let currentFit;
function garments(name) {
  const look = findOutfit($("outfit").value);
  if (!look) return [];
  const custom = { ...look, main: $("tint").value, secondary: $("contrast").value };
  const key = [name, state.chest, ...state.omitted].join("/");
  if (currentFit?.key !== key) currentFit = { key, mask: surfaces(name) };
  return outfitParts(custom, name, state.chest, currentFit.mask, $("outfitAlpha").valueAsNumber / 100);
}

function projection(name) {
  return mannequin(name).concat(garments(name));
}

function refreshGarments() {
  parts = parts.filter(p => p.group !== "outfit").concat(garments(view));
  showGroup();
}

function chooseOutfit(id) {
  const look = findOutfit(id);
  const fitted = colors.region !== "none";
  if (look) {
    // Reveal a newly equipped outfit. The original overlays only recolor
    // existing parts, so keep the selected body part isolated for those.
    state.solo = null;
    $("tint").value = look.main;
    $("contrast").value = look.secondary;
  }
  $("outfit").value = id;
  $("outfitGroup").disabled = !look;
  $("contrastControl").hidden = !look;
  if (!look && $("group").value === "outfit") $("group").value = "body";
  for (const key of state.hidden) if (key.startsWith("outfit-")) state.hidden.delete(key);
  readMaterials();
  if (look && !fitted) return refreshGarments();
  showView(view);
}

function openWardrobe() {
  const scale = .25;
  const masks = surfaces("front", scale);
  const base = mannequin("front", palette({ skin: currentSkin(), outfit: defaults.outfit }));
  const gallery = $("outfitGallery");
  $("looks").replaceChildren();
  for (const look of outfits) {
    const button = document.createElement("button");
    button.dataset.outfit = look.id;
    button.dataset.category = look.category;
    button.setAttribute("aria-pressed", $("outfit").value === look.id);
    const thumb = document.createElement("canvas");
    thumb.width = 800 * scale;
    thumb.height = 2400 * scale;
    thumb.getContext("2d").scale(scale, scale);
    const layers = base.concat(outfitParts(look, "front", state.chest, masks, 1, scale));
    assemble(thumb, visibleParts(layers, { hidden: new Set(), omitted: state.omitted }));
    button.append(thumb, look.name);
    button.onclick = () => {
      chooseOutfit(look.id);
      gallery.close();
    };
    $("looks").append(button);
  }
  $("categories").firstElementChild.click();
  gallery.showModal();
  gallery.scrollTop = 0;
}

function setupWardrobe() {
  const groups = new Map();
  for (const { id, name, category } of outfits) {
    if (!groups.has(category)) {
      const group = document.createElement("optgroup");
      group.label = category;
      $("outfit").append(group);
      groups.set(category, group);
    }
    groups.get(category).append(new Option(name, id));
  }
  for (const name of ["All", ...groups.keys()]) {
    const button = document.createElement("button");
    button.textContent = name;
    button.onclick = () => {
      for (const item of $("categories").children) item.setAttribute("aria-pressed", item === button);
      for (const card of $("looks").children) card.hidden = name !== "All" && name !== card.dataset.category;
      $("outfitGallery").scrollTop = 0;
    };
    $("categories").append(button);
  }
  $("wardrobe").onclick = openWardrobe;
  $("outfit").oninput = () => chooseOutfit($("outfit").value);
}

function refreshHair() {
  const style = $("hairstyle").value;
  $("hairGroup").disabled = style === "none";
  if (style === "none" && $("group").value === "hair") $("group").value = "body";
  parts = parts.filter(p => p.group !== "hair").concat(hairParts(view, style, $("hairColor").value));
  showGroup();
}

function chooseHair(id) {
  $("hairstyle").value = id;
  state.solo = null;
  for (const part of parts) if (part.group === "hair") state.hidden.delete(part.id);
  refreshHair();
}

function openGallery() {
  const portrait = partsFor("front").filter(p => p.y < 480);
  for (const part of portrait) makeSprite(part);
  const frame = document.createElement("canvas");
  frame.width = 800;
  frame.height = 480;
  $("cuts").replaceChildren();
  for (const { id, name, length } of hairstyles) {
    const button = document.createElement("button");
    button.dataset.style = id;
    button.setAttribute("aria-pressed", $("hairstyle").value === id);
    const layers = portrait.concat(hairParts("front", id, $("hairColor").value, frame.height));
    assemble(frame, layers.sort((a, b) => a.depth - b.depth));
    const thumb = document.createElement("canvas");
    thumb.width = 320;
    thumb.height = 240;
    thumb.getContext("2d").drawImage(frame, 80, 0, 640, 480, 0, 0, 320, 240);
    const caption = document.createElement("small");
    caption.textContent = length;
    button.append(thumb, name, caption);
    button.onclick = () => {
      chooseHair(id);
      $("hairGallery").close();
    };
    $("cuts").append(button);
  }
  $("hairGallery").showModal();
}

function setupHair() {
  let group;
  for (const { id, name, length } of hairstyles) {
    if (group?.label !== length) {
      group = document.createElement("optgroup");
      group.label = length;
      $("hairstyle").append(group);
    }
    group.append(new Option(name, id));
  }
  $("styles").onclick = openGallery;
  $("hairstyle").onchange = () => chooseHair($("hairstyle").value);
  $("hairColor").oninput = refreshHair;
  const presets = {
    Ink: "#322f40", Chestnut: "#754941", Copper: "#bd6248", Honey: "#deb377",
    Pearl: "#d7d4e4", Wisteria: $("hairColor").defaultValue, Rose: "#d789a2", Lagoon: "#468b90",
  };
  for (const [name, color] of Object.entries(presets)) {
    const button = document.createElement("button");
    button.title = name;
    button.style.backgroundColor = color;
    button.onclick = () => {
      $("hairColor").value = color;
      refreshHair();
    };
    $("hairSwatches").append(button);
  }
}

function showView(name) {
  view = name;
  for (const button of $("view").children) button.setAttribute("aria-pressed", button.value === name);
  art.setAttribute("aria-label", "Base A · " + name + " view");
  parts = projection(name);
  showGroup();
}

function currentSkin() {
  return $("skin").value === "custom" ? $("customSkin").value : $("skin").value;
}

function readMaterials() {
  const custom = $("skin").value === "custom";
  const skin = currentSkin();
  $("customControl").hidden = !custom;
  $("skinSample").hidden = custom;
  $("skinSample").style.backgroundColor = skin;
  const outfit = {
    region: $("outfit").value,
    color: $("tint").value,
    alpha: $("outfitAlpha").valueAsNumber / 100,
  };
  $("outfitValue").value = $("outfitAlpha").value + "%";
  $("outfitControls").hidden = outfit.region === "none";
  colors = palette({ skin, outfit: findOutfit(outfit.region) ? defaults.outfit : outfit });
}

function setChest(size) {
  state.chest = size;
  const label = morphToCup(size);
  $("cup").value = label;
  $("size").value = size;
  $("sizeValue").value = Math.round(size) + "%";
  $("size").setAttribute("aria-valuetext", label + " · " + $("sizeValue").value);
  $("chestInfo").textContent = label + (size === 0 ? " · Neutral" : " · " + $("sizeValue").value);
}

function adjustChest(size) {
  setChest(size);
  const part = parts.find(p => p.id === "chest");
  fitChest(part, view);
  if (findOutfit($("outfit").value)) return refreshGarments();
  tiles.get(part)?.querySelector("canvas").replaceWith(part.preview);
  render();
}

function setup() {
  setupHair();
  setupWardrobe();
  for (const cup of EU_CUPS) $("cup").add(new Option(cup, cup));
  $("cup").oninput = () => adjustChest(cupToMorph($("cup").value));
  $("size").oninput = () => adjustChest($("size").valueAsNumber);
  for (const [label, color] of skinTones) $("skin").add(new Option(label, color));
  $("skin").add(new Option("Custom", "custom"));
  for (const name of views) {
    const button = document.createElement("button");
    button.textContent = name[0].toUpperCase() + name.slice(1);
    button.value = name;
    button.onclick = () => showView(name);
    $("view").append(button);
  }
  $("group").onchange = showGroup;
  for (const control of $("materials").querySelectorAll("fieldset:not(.chest, .hair) :is(input, select)")) {
    if (control === $("outfit")) continue;
    control.oninput = () => {
      readMaterials();
      if (control.closest("#outfitControls") && findOutfit($("outfit").value)) return refreshGarments();
      showView(view);
    };
  }
  $("limbs").onchange = ({ target }) => {
    if (target.checked) state.omitted.delete(target.value);
    else state.omitted.add(target.value);
    state.solo = null;
    if (findOutfit($("outfit").value)) return refreshGarments();
    render();
  };
  $("reset").onclick = () => {
    setChest(0);
    state.omitted.clear();
    state.hidden.clear();
    state.solo = null;
    for (const check of $("limbs").querySelectorAll("input")) check.checked = true;
    $("outfit").value = defaults.outfit.region;
    $("outfitGroup").disabled = $("contrastControl").hidden = true;
    $("contrast").value = $("contrast").defaultValue;
    $("hairstyle").value = "none";
    $("hairGroup").disabled = true;
    $("hairColor").value = $("hairColor").defaultValue;
    $("tint").value = defaults.outfit.color;
    $("skin").value = $("customSkin").value = defaults.skin;
    $("outfitAlpha").value = defaults.outfit.alpha * 100;
    readMaterials();
    $("group").value = "body";
    $("checker").checked = $("highlight").checked = false;
    $("canvas").classList.remove("checker");
    selected = null;
    showView("front");
  };
  $("highlight").onchange = render;
  $("checker").onchange = () => $("canvas").classList.toggle("checker", $("checker").checked);
  $("visible").onchange = () => toggle(selected);
  $("solo").onchange = () => { state.solo = $("solo").checked ? selected.id : null; render(); };
  $("restore").onclick = () => { state.solo = null; render(); };
  $("all").onclick = () => { state.solo = null; state.hidden.clear(); render(); };
  $("none").onclick = () => {
    state.solo = null;
    for (const part of views.flatMap(partsFor)) state.hidden.add(part.id);
    for (const part of parts) state.hidden.add(part.id);
    render();
  };
  $("inspect").onclick = () => {
    $("inspect-title").textContent = selected.label + " · " + view;
    $("pixels").replaceChildren(copy(selected.preview ?? selected.image));
    $("inspection").showModal();
  };
  $("save").onclick = () => download(view + "-" + selected.id, [[selected]]);
  $("export").onclick = () => download(view + "-visible", [visibleParts(parts, state)]);
  $("sheet").onclick = () => {
    const projections = views.map(name => visibleParts(projection(name), state));
    download("four-views", projections);
  };
  $("reset").click();
  for (const id of ["all", "none", "tools"]) $(id).disabled = false;
}

try {
  await Promise.all(Object.keys(atlases).map(load));
  setup();
} catch (error) {
  $("status").textContent = "Could not load Base A. " + error.message;
}
