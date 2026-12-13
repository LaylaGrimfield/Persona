// Fabric patterns are drawn in registered body coordinates. The renderer
// clips each surface to the projected mannequin and applies its shading.
const ink = "#16182c88";
const sheen = "#fffffa58";
function fill(ctx, d, color, outline, weight = 2) {
  const shape = typeof d === "string" ? new Path2D(d) : d;
  ctx.fillStyle = color;
  ctx.fill(shape);
  if (outline) line(ctx, shape, outline, weight);
}
function line(ctx, d, color, weight) {
  ctx.strokeStyle = color;
  ctx.lineWidth = weight;
  ctx.stroke(typeof d === "string" ? new Path2D(d) : d);
}
function band(ctx, y, height, color) {
  ctx.fillStyle = color;
  ctx.fillRect(0, y, 800, height);
}
function dot(ctx, x, y, r, color, outline) {
  const circle = new Path2D();
  circle.arc(x, y, r, 0, Math.PI*2);
  fill(ctx, circle, color, outline);
}
function pair(ctx, draw) {
  draw();
  ctx.save();
  ctx.translate(800, 0);
  ctx.scale(-1, 1);
  draw();
  ctx.restore();
}
function highlight(ctx, from, to) {
  const gradient = ctx.createLinearGradient(from,0,to,0);
  for (const [pos, color] of [[0,"#17102752"],[.28,"#ffffff17"],[.55,"#29163508"],[.76,"#ffffff20"],[1,"#0c18374a"]]) {
    gradient.addColorStop(pos, color);
  }
  band(ctx, 320, 2000, gradient);
}
function pattern(ctx, { print, secondary, trim }) {
  if (!print) return;
  if (print === "stripes" || print === "sailor") {
    const start = print === "stripes" ? 446 : 510;
    for (let y = start; y < 800; y += 42) band(ctx, y, 15, secondary);
    if (print === "sailor") band(ctx, 744, 49, trim);
    return;
  }
  const spacing = print === "dots" ? 37 : 68;
  for (let j = 0; j < 420 / spacing; j++) {
    for (let x = (j%2) * spacing/2; x < 820; x += spacing) {
      const y = 425 + j*spacing;
      if (print === "dots") dot(ctx, x, y, 6, secondary);
      if (print === "daisy") {
        for (let i = 0; i < 5; i++) {
          const a = i * Math.PI*.4 + j;
          dot(ctx, x+Math.cos(a)*10, y+Math.sin(a)*10, 7, secondary);
        }
        dot(ctx, x, y, 6, trim);
      }
      if (print === "stars") {
        ctx.save();
        ctx.translate(x,y);
        fill(ctx,"M0 -15 Q1 0 9 0 Q1 1 0 15 Q-1 1 -9 0 Q-1 0 0 -15",trim);
        dot(ctx, 20, 27, 2.5, secondary);
        ctx.restore();
      }
    }
  }
}

function neckline({ top, sleeve }, profile, back, shape) {
  // Left-facing profile. Only the symmetric material map flips on the right.
  if (!sleeve) {
    if (top === "bandeau" || top === "sweetheart") {
      if (profile || back) return "M0 477L800 479";
      return "M0 478H242Q320 439 400 493Q480 439 558 478H800";
    }
    const halter = top === "halter" || top === "bikini";
    if (profile) {
      if (halter) return "M0 360H348Q325 497 424 504H800";
      return "M0 465H296L365 385H426Q343 416 353 493Q451 570 484 451H800";
    }
    if (halter && back) return "M0 486H800";
    if (top === "bikini") {
      return "M0 521H242L307 454L326 459L400 "+(shape.apex+2)+"L474 459L493 454L558 521H800";
    }
    if (halter) return "M0 505H245L341 359Q400 417 459 359L555 505H800";
    const wide = top === "tank";
    if (wide) return "M0 510H240L268 383H312Q400 542 488 383H532L560 510H800";
    return "M0 492H253L270 384H294L286 458Q400 504 514 458L506 384H530L547 492H800";
  }
  if (["race","corset","moto","field"].includes(top)) return "M0 349Q400 368 800 349";
  if (profile) return "M0 417L290 417Q355 397 470 370H800";
  if (back) return "M0 368H321Q400 422 479 368H800";
  if (top === "scoop") return "M0 375H296Q400 543 504 375H800";
  if (top === "boat") return "M0 373H274Q400 472 526 373H800";
  if (top === "wrap") return "M0 357H320L400 497L480 357H800";
  return "M0 365H328Q400 474 472 365H800";
}

function bow(ctx, y, color, trim) {
  ctx.save();
  ctx.translate(0,y);
  pair(ctx, () => {
    fill(ctx,"M398 0Q369 -24 347 -22Q336 0 347 25Q368 24 398 0Z",color,ink);
    line(ctx,"M393 2L354 -7M389 2L365 9",sheen,3);
  });
  dot(ctx,400,0,11,trim,ink);
  ctx.restore();
}

function tailored(ctx, { top, main, secondary, trim }, apex) {
  const tux = top === "tux";
  const vest = top === "vest";
  const double = top === "blazer";
  const end = apex + 55;
  fill(ctx,"M294 360L400 "+end+"L506 360Z",secondary,ink);
  if (!tux) fill(ctx,"M385 414L415 414L410 453L425 611L400 638L375 611L390 453Z",trim,ink);
  pair(ctx, () => {
    fill(ctx,"M318 359L400 418L348 459L298 383Z",secondary,ink);
    const path = "M305 368L221 439L291 458L244 476L400 "+end+"Z";
    fill(ctx,path,main,ink,3);
    fill(ctx,path,tux ? "#09071688" : "#ffffff2b");
    line(ctx,"M302 391L400 "+end,sheen,4);
    if (top !== "jacket") {
      line(ctx,"M248 739L330 745",ink,13);
      line(ctx,"M248 736L330 742",sheen,3);
    }
    if (double) for (let y = end+20; y < 807; y+=61) dot(ctx,354,y,10,trim,ink);
  });
  if (tux) bow(ctx,432,main,trim);
  if (!double) for (let y = end+22; y < 810; y+=54) dot(ctx,400,y,9,trim,ink);
  if (vest) line(ctx,"M400 "+end+"V813",ink,3);
}

function pocket(ctx, x, y, color, trim) {
  ctx.save();
  ctx.translate(x,y);
  fill(ctx,"M-48 0H48V78L0 99L-48 78Z",color,ink,3);
  fill(ctx,"M-49 0H49V21L0 41L-49 21Z","#16192833",ink);
  dot(ctx,0,21,6,trim,ink);
  line(ctx,"M-42 30V74L0 91L42 74V30",sheen,2);
  ctx.restore();
}

function frontDetails(ctx, outfit, shape) {
  const { top, detail, main, secondary, trim } = outfit;
  const { apex, bottom } = shape;
  if (["tux","vest","jacket","blazer"].includes(top)) {
    tailored(ctx,outfit,apex);
  } else if (top === "corset") {
    fill(ctx,"M315 385L400 521L485 385Q480 655 510 817H290Q320 650 315 385",secondary,ink);
    pair(ctx, () => {
      line(ctx,"M248 522Q349 617 302 816",trim,5);
      line(ctx,"M361 495L371 813",ink,8);
      for (let y=538;y<780;y+=44) {
        dot(ctx,363,y,6,trim);
        line(ctx,"M363 "+y+"l74 42",trim,3);
      }
    });
    bow(ctx,420,secondary,trim);
  } else if (top === "wrap") {
    fill(ctx,"M531 362Q366 568 239 670L244 815H525Q439 736 335 676Q466 520 531 362",secondary);
    line(ctx,"M505 372Q383 580 236 683",trim,8);
    line(ctx,"M346 681Q449 735 530 819",sheen,4);
  } else if (top === "cardigan") {
    fill(ctx,"M288 367L400 645L512 367","#fff3df",ink);
    line(ctx,"M288 369L400 645L512 369M400 645V820",secondary,19);
    for (let y=650;y<810;y+=46) dot(ctx,400,y,8,"#ffdf95",ink);
    bow(ctx,430,secondary,trim);
  } else if (top === "bib") {
    pair(ctx, () => {
      line(ctx,"M274 366L314 536",main,45);
      line(ctx,"M261 369L300 531",trim,2);
    });
    fill(ctx,"M279 505H521L571 816H229Z",main,ink);
    pair(ctx, () => dot(ctx,310,527,11,secondary,ink));
    pocket(ctx,400,apex,main,secondary);
  } else if (top === "moto") {
    fill(ctx,"M291 360L442 604L499 370",secondary,ink);
    fill(ctx,"M308 351L214 453L301 466L247 509L448 609Z","#5b5368",ink);
    fill(ctx,"M487 356L578 438L507 447L553 471L448 609Z","#5b5368",ink);
    line(ctx,"M505 413L447 606L404 837",trim,7);
    pair(ctx, () => {
      dot(ctx,262,438,9,trim);
      line(ctx,"M253 683L327 736",trim,6);
    });
  } else if (top === "field" || top === "race") {
    line(ctx,"M400 346V826",secondary,21);
    line(ctx,"M400 346V826",trim,4);
    pair(ctx, () => {
      if (top === "field") pocket(ctx,312,apex-60,main,trim);
      else {
        fill(ctx,"M121 364H220L306 505L174 831H115Z",secondary);
        line(ctx,"M200 368L316 505L198 838",trim,11);
      }
    });
    if (top === "race") band(ctx,421,31,trim);
  } else if (top === "polo") {
    pair(ctx, () => fill(ctx,"M298 350L400 420L339 479L279 388Z",secondary,ink));
    line(ctx,"M400 418V552",secondary,24);
    for (let y=441;y<=531;y+=38) dot(ctx,400,y,6,main);
  } else if (top === "bikini") {
    bow(ctx,apex+21,secondary,trim);
  } else if (detail === "heart") {
    fill(ctx,"M400 640C267 547 370 504 400 560C434 504 532 547 400 640",trim,ink);
  } else if (detail === "bow") bow(ctx,457,secondary,trim);
  else if (detail === "brooch") {
    line(ctx,"M304 466Q355 508 400 503Q445 508 496 466",trim,5);
    fill(ctx,"M400 490L415 516L400 542L385 516Z",trim,ink);
  } else if (detail === "ring") {
    pair(ctx, () => {
      line(ctx,"M244 491L400 "+apex+"L266 "+bottom,secondary,8);
    });
    dot(ctx,400,apex,24,trim,ink);
    dot(ctx,400,apex,14,main);
  } else if (detail === "sport") {
    pair(ctx, () => fill(ctx,"M0 402H186L327 796H0Z",secondary));
    line(ctx,"M367 518L400 546L433 518",secondary,12);
  }
}

export function drawTop(ctx, outfit, view, shape) {
  const { top, main, secondary, trim, cropped, print } = outfit;
  const profile = view === "left" || view === "right";
  const back = view === "back";
  if (view === "right") {
    ctx.translate(800,0);
    ctx.scale(-1,1);
  }
  const neck = neckline(outfit,profile,back,shape);
  const end = cropped ? Math.max(top === "halter" ? 713 : 650, shape.bottom + 27) : 813;
  if (!profile && !outfit.sleeve) {
    // The torso atlas includes the rounded shoulder caps. Cut armholes
    // above the chest tangent while allowing the full volume below it.
    ctx.clip(new Path2D("M255 320L257 476Q255 526 234 553L0 665V850H800V665L566 553Q545 526 543 476L545 320Z"));
    if (top === "bikini" || (back && top === "halter")) {
      pair(ctx, () => line(ctx,back ? "M316 360L378 511" : "M315 464L344 355",main,14));
    }
  }
  ctx.clip(new Path2D(neck+"V"+end+"H0Z"));
  band(ctx,330,530,top === "bib" ? secondary : main);
  pattern(ctx,outfit);
  const accent = print === "stripes" || print === "sailor" || top === "race" || top === "polo";
  line(ctx,neck,accent ? secondary : ink,accent ? 25 : 7);
  line(ctx,neck,sheen,3);
  if (profile) {
    if (top === "bib") {
      line(ctx,"M368 381L342 545",main,38);
      fill(ctx,"M0 500H349L401 810H0Z",main,ink);
    }
    if (top === "race") band(ctx,421,31,trim);
    if (top === "wrap") line(ctx,"M240 543L430 819",secondary,18);
    if (top === "cardigan" || top === "vest" || top === "moto") line(ctx,"M322 397L245 605",secondary,27);
  } else if (back) {
    if (top === "bib") {
      pair(ctx, () => line(ctx,"M269 344L497 699",main,45));
      band(ctx,641,174,main);
    }
    if (top === "race") {
      band(ctx,421,31,trim);
      fill(ctx,"M285 490H515L474 603H326Z",secondary);
      line(ctx,"M336 542H464",trim,15);
    }
    if (top === "corset" || top === "sweetheart") line(ctx,"M400 350V812",ink,5);
    if (top === "halter" || top === "bikini") bow(ctx,512,secondary,trim);
    if (["moto","jacket","tux","field","blazer","vest"].includes(top)) {
      line(ctx,"M157 473Q400 529 643 473M400 500V820",ink,3);
    }
  } else frontDetails(ctx,outfit,shape);
  if (cropped) {
    band(ctx,end-25,25,secondary);
    band(ctx,end-6,5,trim);
  }
  highlight(ctx,profile ? 170 : 190,profile ? 515 : 610);
}

export function drawSleeve(ctx, outfit, view, side) {
  const { sleeve, top, main, secondary, trim } = outfit;
  const end = { cap: 559, short: 650, elbow: 770, long: 1152 }[sleeve];
  const shirt = top === "bib" || top === "vest";
  ctx.beginPath();
  ctx.rect(0,400,800,end-400);
  ctx.clip();
  band(ctx,400,760,shirt ? secondary : main);
  pattern(ctx,outfit);
  const cuff = ["race","polo","field","corset","tux"].includes(top) || outfit.id === "skater" ? secondary : ink;
  band(ctx,end-35,35,cuff);
  band(ctx,end-32,3,sheen);
  band(ctx,end-12,6,top === "moto" ? trim : sheen);
  if (top === "race" || top === "field" || outfit.detail === "sport") {
    band(ctx,554,47,secondary);
    band(ctx,560,8,trim);
    band(ctx,589,6,trim);
  }
  const profile = view === "left" || view === "right";
  const sign = (side === "left" ? 1 : -1) * (view === "back" ? -1 : 1);
  const x = profile ? 410 : 400 + sign * 201;
  highlight(ctx,x-62,x+62);
}

export function drawBottom(ctx, outfit, view) {
  const { bottom, main, secondary, trim } = outfit;
  const profile = view === "left" || view === "right";
  if (view === "right") {
    ctx.translate(800,0);
    ctx.scale(-1,1);
  }
  const back = view === "back";
  const swim = ["ties","briefs","swim"].includes(bottom);
  const denim = ["jeans","denim","blackjeans","cutoffs"].includes(bottom);
  const color = ["jeans","cutoffs","shorts","cargo"].includes(bottom) ? secondary : main;
  const stitch = denim ? "#f5d9a1af" : sheen;
  const waist = { ties: 940, briefs: 883, swim: 800, cutoffs: 873, hotpants: 860, leggings: 825 }[bottom] ?? 800;
  const end = { cutoffs: 1170, hotpants: 1150, shorts: 1270, leggings: 2080 }[bottom] ?? 2184;
  if (swim) {
    const d = profile ? "M205 777H568V1082Q393 907 244 1120Z" :
      back ? "M94 777H706V945Q400 1319 94 945Z" : "M100 776H700V936Q519 970 431 1105Q400 1120 369 1105Q281 970 100 936Z";
    ctx.clip(new Path2D(d));
  }
  ctx.beginPath();
  ctx.rect(0,waist,800,end-waist);
  ctx.clip();
  band(ctx,waist,end-waist,color);
  if (swim) {
    if (bottom === "ties") {
      for (let j=0;j<5;j++) for (let i=0;i<21;i++) dot(ctx,37*i+18*(j%2),963+37*j,6,secondary);
    }
    band(ctx,waist,19,secondary);
    band(ctx,waist+18,5,trim);
  } else {
    const sport = ["hotpants","leggings","racing"].includes(bottom);
    if (sport) {
      if (profile) {
        line(ctx,"M417 808Q382 1248 408 1612L439 2178",secondary,59);
        line(ctx,"M409 808Q374 1248 400 1612L431 2178",trim,6);
      } else {
        pair(ctx, () => {
          fill(ctx,"M302 792Q164 1100 305 1465L241 1866L289 2190H0V792Z",secondary);
          line(ctx,"M298 835Q179 1117 316 1476",trim,7);
        });
      }
      band(ctx,waist,48,secondary);
      band(ctx,waist+8,6,trim);
      if (bottom === "racing") band(ctx,1490,53,trim);
    } else {
      if (bottom === "checks") {
        for (let i=0;i<2200;i+=52) {
          line(ctx,"M0 "+i+"h800M"+i+" 0v2200","#f5ecd438",5);
        }
      }
      if (!profile) {
        pair(ctx, () => {
          if (back && denim) pocket(ctx,294,911,color,trim);
          if (!back) line(ctx,"M315 841Q291 941 182 949",stitch,4);
          if (bottom === "trousers" || bottom === "checks") line(ctx,"M287 958L302 1600L312 2184",ink,3);
          if (bottom === "cargo") pocket(ctx,235,1184,main,trim);
        });
        line(ctx,"M400 824V1127M427 825V982Q428 1011 400 1014",ink,4);
      } else {
        line(ctx,"M404 859L371 1312L386 1613L428 2184",ink,6);
        if (bottom === "cargo") pocket(ctx,390,1184,main,trim);
      }
      band(ctx,waist,44,ink);
      band(ctx,waist+3,4,stitch);
      if (view === "front") {
        fill(ctx,"M367 "+(waist+3)+"h66v37h-66Z",trim,ink);
        fill(ctx,"M376 "+(waist+11)+"h48v21h-48Z",color);
      }
      if (!profile) pair(ctx, () => fill(ctx,"M300 "+waist+"h18v52h-18Z",color,ink));
    }
    band(ctx,end-29,29,denim ? "#ffffff47" : ink);
    band(ctx,end-10,4,sport ? secondary : stitch);
  }
  highlight(ctx,profile ? 250 : 170,profile ? 560 : 630);
}

// Relaxed lower panels leave the registered thighs below the fitted seat.
// One template per projection, with independent bindings for missing legs.
export function drawTrouser(ctx, outfit, view, side) {
  const { main, bottom } = outfit;
  const profile = view === "left" || view === "right";
  const back = view === "back";
  if (profile ? view === "right" : side === "right") {
    ctx.translate(800,0);
    ctx.scale(-1,1);
  }
  if (profile && view !== side) ctx.translate(-10,0);
  const panel = new Path2D(profile
    ? "M287 1150Q308 1620 318 1690L324 2191Q433 2221 531 2191Q507 1592 502 1150Z"
    : back
      ? "M191 1150C235 1464 198 1743 211 2201Q302 2227 399 2201Q386 1643 397 1150Z"
      : "M402 1150Q420 1575 414 2201Q499 2226 593 2201Q574 1604 608 1150Z");
  fill(ctx,panel,main);
  ctx.clip(panel);
  const x = profile ? 408 : back ? 300 : 501;
  if (bottom === "checks") {
    for (let i=0;i<2250;i+=52) line(ctx,"M0 "+i+"h800M"+i+" 0v2300","#f5ecd438",5);
  }
  highlight(ctx,x-100,x+100);
  line(ctx,"M"+x+" 1150q-10 474 6 1058",ink,3);
  line(ctx,"M"+(x+4)+" 1150q-10 474 6 1058",sheen,4);
  fill(ctx,"M"+(x-113)+" 1554l158 66 -148 -43Z","#14143228");
  fill(ctx,"M"+(x+110)+" 1645l-159 34 150 -54Z","#14143223");
  line(ctx,"M"+(x-106)+" 2164q99 32 221 1",ink,4);
  line(ctx,panel,ink,4);
  // Ease the change from the fitted seat into the hanging fabric.
  const fade = ctx.createLinearGradient(0,1150,0,1300);
  fade.addColorStop(0,"transparent");
  fade.addColorStop(1,"black");
  ctx.globalCompositeOperation = "destination-in";
  band(ctx,1140,1100,fade);
}
