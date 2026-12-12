// The #122 extraction is one fixed review set. Future masters need their own manifest.
export function validateReference(manifest) {
  const { schema, width, height, layers } = manifest;
  if (schema !== "persona-raster-review-v1" || width !== 340 || height !== 1220 ||
      !Array.isArray(layers) || layers.length !== 18) {
    throw new Error("Expected the complete Base A reference set.");
  }

  const ids = new Set();
  for (const { id, file, label } of layers) {
    if (typeof id !== "string" || !/^[a-z-]+$/.test(id) || ids.has(id) ||
        file !== id + ".png" || typeof label !== "string" || !label.trim()) {
      throw new Error("Invalid or duplicate reference layer.");
    }
    ids.add(id);
  }
}
