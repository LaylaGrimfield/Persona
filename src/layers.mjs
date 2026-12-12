// Procedural inspection assets; not final canonical art. Full canonical canvas retained.
export const PARTS=[
  [
    "leg-left-upper",
    "Left thigh",
    "legs",
    0,
    425,
    619
  ],
  [
    "leg-left-lower",
    "Left lower leg",
    "legs",
    0,
    619,
    772
  ],
  [
    "foot-left",
    "Left foot",
    "legs",
    0,
    772,
    850
  ],
  [
    "leg-right-upper",
    "Right thigh",
    "legs",
    1,
    425,
    619
  ],
  [
    "leg-right-lower",
    "Right lower leg",
    "legs",
    1,
    619,
    772
  ],
  [
    "foot-right",
    "Right foot",
    "legs",
    1,
    772,
    850
  ],
  [
    "arm-left-upper",
    "Left upper arm",
    "arms",
    0,
    0,
    350
  ],
  [
    "arm-left-lower",
    "Left forearm",
    "arms",
    0,
    350,
    451
  ],
  [
    "hand-left",
    "Left hand",
    "arms",
    0,
    451,
    850
  ],
  [
    "arm-right-upper",
    "Right upper arm",
    "arms",
    1,
    0,
    350
  ],
  [
    "arm-right-lower",
    "Right forearm",
    "arms",
    1,
    350,
    451
  ],
  [
    "hand-right",
    "Right hand",
    "arms",
    1,
    451,
    850
  ],
  [
    "pelvis",
    "Pelvis",
    "torso",
    null,
    425,
    850
  ],
  [
    "abdomen",
    "Abdomen / waist",
    "torso",
    null,
    330,
    425
  ],
  [
    "chest",
    "Chest",
    "torso",
    null,
    251,
    330
  ],
  [
    "shoulders",
    "Shoulders / upper thorax",
    "torso",
    null,
    194,
    251
  ],
  [
    "neck",
    "Neck",
    "torso",
    null,
    0,
    194
  ],
  [
    "head",
    "Head",
    "head",
    null,
    0,
    850
  ]
];
const HEAD="M300 75 C269 75 252 96 253 120 Q253 144 270 160 Q284 174 300 178 Q316 174 330 160 Q347 144 347 120 C348 96 331 75 300 75 Z",PALETTE=["#84b7b1","#a6c1cb","#b6b5d4","#a9bacc","#8cb8c0","#c1b6d5","#a6c8c0","#b1b8cf","#c9b8a5"];
export function layerAssets(m){return PARTS.map(([id,label,region,index,top,bottom])=>({id,label,region,index,top,bottom,d:region==="head"?HEAD: index===null?m[region]:m[region][index]}))}
export function renderLayers(m,visible,opts={}){const chosen=layerAssets(m).filter(p=>visible.has(p.id));const defs=chosen.map(p=>`<clipPath id="clip-${p.id}" clipPathUnits="userSpaceOnUse"><rect x="0" y="${p.top}" width="600" height="${p.bottom-p.top}"/></clipPath>`).join("");const paths=chosen.map((p,i)=>`<g id="${p.id}" data-part="${p.id}" clip-path="url(#clip-${p.id})"><title>${p.label}</title><path d="${p.d}" fill="${opts.colors?PALETTE[PARTS.findIndex(q=>q[0]===p.id)%PALETTE.length]:"#91a5a9"}" stroke="#435b60" stroke-width="1.5" stroke-linejoin="round"/>${opts.mask&&p.id==="chest"?`<path d="${p.d}" fill="#477c87" stroke="#435b60" stroke-width="1.5"/>`:""}</g>`).join("");return `<defs>${defs}</defs>${paths}`}
export function standaloneSVG(m,id,opts={}){if(!PARTS.some(p=>p[0]===id))throw Error("Unknown layer");return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 850">${renderLayers(m,new Set([id]),opts)}</svg>`}
