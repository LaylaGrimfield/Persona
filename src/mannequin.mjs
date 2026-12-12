// Persona mannequin v0.1. Front view, canonical 600 x 850 coordinates.
export const chestKeys=[
  {
    "t": 0,
    "width": 51,
    "bulge": 3,
    "drop": 0
  },
  {
    "t": 25,
    "width": 57,
    "bulge": 9,
    "drop": 3
  },
  {
    "t": 50,
    "width": 64,
    "bulge": 16,
    "drop": 8
  },
  {
    "t": 75,
    "width": 72,
    "bulge": 23,
    "drop": 15
  },
  {
    "t": 100,
    "width": 80,
    "bulge": 31,
    "drop": 23
  }
];
export const anchors={
  "neckL": [
    282,
    173
  ],
  "neckR": [
    318,
    173
  ],
  "shoulderL": [
    249,
    205
  ],
  "shoulderR": [
    351,
    205
  ],
  "axillaL": [
    246,
    251
  ],
  "axillaR": [
    354,
    251
  ],
  "underL": [
    252,
    330
  ],
  "underR": [
    348,
    330
  ],
  "waistL": [
    260,
    370
  ],
  "waistR": [
    340,
    370
  ],
  "hipL": [
    246,
    425
  ],
  "hipR": [
    354,
    425
  ],
  "pelvisL": [
    268,
    470
  ],
  "pelvisR": [
    332,
    470
  ],
  "elbowL": [
    205,
    350
  ],
  "elbowR": [
    395,
    350
  ],
  "wristL": [
    180,
    451
  ],
  "wristR": [
    420,
    451
  ],
  "kneeL": [
    266,
    619
  ],
  "kneeR": [
    334,
    619
  ],
  "ankleL": [
    263,
    772
  ],
  "ankleR": [
    337,
    772
  ]
};
export const NEUTRAL_CHEST_MORPH=0;
export function model(size=NEUTRAL_CHEST_MORPH){
 if(!Number.isFinite(size))throw new Error("Nonfinite chest size");
 const t=Math.max(0,Math.min(100,size)), a=chestKeys[Math.min(3,Math.floor(t/25))], b=chestKeys[Math.min(4,Math.floor(t/25)+1)], f=(t-a.t)/25;
 const lerp=k=>a[k]+(b[k]-a[k])*f, w=lerp("width"), bulge=lerp("bulge"), drop=lerp("drop");
 const left=300-w,right=300+w, y=285+drop;
 const upper="M282 173 L282 189 Q265 196 249 205 Q236 215 246 251";
 const chestLeft=`C${246-bulge*.45} 263 ${left} ${y-17} ${left} ${y} C${left} ${y+12} 252 318 252 330`;
 const lower="C255 344 260 360 260 370 C260 390 246 407 246 425 Q246 452 268 470 Q300 492 332 470 Q354 452 354 425 C354 407 340 390 340 370 C340 360 345 344 348 330";
 const chestRight=`C348 318 ${right} ${y+12} ${right} ${y} C${right} ${y-17} ${354+bulge*.45} 263 354 251`;
 const upperRight="Q364 215 351 205 Q335 196 318 189 L318 173 Z";
 const panel=`M246 251 ${chestLeft} L348 330 ${chestRight} Q300 244 246 251 Z`;
 const torso=[upper,chestLeft,lower,chestRight,upperRight].join(" ");
 const arms=["M249 205 Q220 193 208 224 L188 344 Q185 363 180 385 L163 448 Q159 459 168 468 L177 477 Q186 480 191 468 L208 395 Q222 367 222 350 L246 251 Z","M351 205 Q380 193 392 224 L412 344 Q415 363 420 385 L437 448 Q441 459 432 468 L423 477 Q414 480 409 468 L392 395 Q378 367 378 350 L354 251 Z"];
 const legs=["M246 425 Q239 475 249 530 L249 614 Q247 631 251 654 L252 770 L239 790 Q233 806 251 808 L276 808 Q285 805 282 791 L278 769 L282 654 Q285 630 283 614 L298 478 L268 470 Z","M354 425 Q361 475 351 530 L351 614 Q353 631 349 654 L348 770 L361 790 Q367 806 349 808 L324 808 Q315 805 318 791 L322 769 L318 654 Q315 630 317 614 L302 478 L332 470 Z"];
 const head="M300 37 C256 37 237 70 240 110 Q240 145 259 162 Q280 183 300 185 Q320 183 341 162 Q360 145 360 110 C363 70 344 37 300 37 Z";
 return {t,anchors:JSON.parse(JSON.stringify(anchors)),w,bulge,drop,torso,panel,upper,upperRight,lower,arms,legs,head,garment:torso};
}
