import { validateReference } from "./raster-reference.mjs";

const $ = id => document.getElementById(id);
const base = new URL("../assets/base-a/", import.meta.url);

async function loadReference() {
  const response = await fetch(new URL("manifest.json", base));
  if (!response.ok) throw new Error("Manifest HTTP " + response.status);
  const manifest = await response.json();
  validateReference(manifest);

  // Decode off-screen so a missing part never looks like a complete review.
  const layers = await Promise.all(manifest.layers.map(async layer => {
    const image = new Image();
    image.alt = "";
    image.draggable = false;
    image.dataset.part = layer.id;
    image.src = new URL(layer.file, base).href;
    try {
      await image.decode();
    } catch {
      throw new Error("Could not read " + layer.file);
    }
    if (image.naturalWidth !== manifest.width || image.naturalHeight !== manifest.height) {
      throw new Error("Wrong canvas size for " + layer.file);
    }
    return { ...layer, image };
  }));
  return { ...manifest, layers };
}

function exportVisible({ width, height, layers }) {
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  for (const { image } of layers) {
    if (!image.hidden) context.drawImage(image, 0, 0);
  }
  canvas.toBlob(blob => {
    if (!blob) {
      $("status").textContent = "PNG export failed. Try again.";
      return;
    }
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "persona-base-a-reference.png";
    link.click();
    setTimeout(() => URL.revokeObjectURL(link.href), 2000);
  }, "image/png");
}

function setup(reference) {
  const { layers } = reference;
  const ids = layers.map(layer => layer.id);
  const checks = new Map();
  let visible = new Set(ids);
  let previous = null;

  function render() {
    for (const { id, image } of layers) {
      image.hidden = !visible.has(id);
      checks.get(id).checked = visible.has(id);
    }
    $("status").textContent = visible.size + " / " + layers.length + " layers visible";
    $("restore").disabled = previous === null;
    $("export").disabled = visible.size === 0;
  }

  function show(selection) {
    visible = new Set(selection);
    previous = null;
    render();
  }

  for (const { id, label, file, image } of layers) {
    $("art").append(image);
    const row = document.createElement("div");
    row.className = "part";
    const name = document.createElement("label");
    const check = document.createElement("input");
    check.type = "checkbox";
    check.onchange = () => {
      previous = null;
      if (check.checked) visible.add(id);
      else visible.delete(id);
      render();
    };
    checks.set(id, check);
    name.append(check, label);

    const solo = document.createElement("button");
    solo.textContent = "Solo";
    solo.setAttribute("aria-label", "Solo " + label);
    solo.onclick = () => {
      previous ??= visible;
      visible = new Set([id]);
      render();
    };

    const download = document.createElement("a");
    download.href = image.src;
    download.download = file;
    download.textContent = "PNG";
    download.setAttribute("aria-label", "Download " + label);
    row.append(name, solo, download);
    $("parts").append(row);
  }

  $("all").onclick = () => show(ids);
  $("none").onclick = () => show([]);
  $("restore").onclick = () => show(previous);
  $("checker").onchange = () => $("canvas").classList.toggle("checker", $("checker").checked);
  $("export").onclick = () => exportVisible(reference);
  for (const id of ["all", "none", "checker"]) $(id).disabled = false;
  render();
}

try {
  setup(await loadReference());
} catch (error) {
  $("status").textContent = "Artwork could not load. " + error.message;
}
