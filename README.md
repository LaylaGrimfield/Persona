# Persona

Parametric 3D anime character designer and generator.

## Direction

Persona is restarting as a real-time 3D character creation application. The previous 2D layer compositor and artwork-generation pipeline are retired. Character geometry, materials, rigging and accessories will be driven by a shared parameter system; the same character must work from every camera angle.

## Initial foundation

- Evaluate the user-supplied Misu Blender model locally: topology, rig, shape keys, UVs, textures, material setup and licensing.
- Establish a canonical mesh and rig, then build independent, composable body and facial morphs.
- Define compatible hair, clothing and accessory attachment and deformation rules.
- Build a real-time viewport, parameter controls, preset serialization and deterministic character generation.
- Validate morph combinations and outfit fitting before expanding the asset library.

The Misu model is not bundled until its redistribution and modification terms are verified. No legacy 2D assets or automation are required.
