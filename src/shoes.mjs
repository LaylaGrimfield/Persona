// The shoe is drawn independently of its partner. Local y=0 is the ankle,
// x increases towards the outside in front and back, or heelwards in profile.
export function drawShoe(ctx, kind, view, side, { main, secondary, trim }) {
  const profile = view === "left" || view === "right";
  const back = view === "back";
  const boot = kind === "boots";
  const trainer = kind === "sneakers";
  const pump = kind === "heels";
  const ink = "#222236";
  ctx.save();
  ctx.translate(400, 2200);
  if (profile) {
    ctx.scale(view === "left" ? 1 : -1, 1);
    ctx.translate(side === view ? -400 : -410, 0);
  } else {
    ctx.scale((side === "left" ? 1 : -1) * (back ? -1 : 1), 1);
    ctx.translate(back ? 66 : 84, 0);
  }
  ctx.lineJoin = ctx.lineCap = "round";

  function path(d, fill, stroke = ink, width = 2) {
    const p = new Path2D(d);
    if (fill) {
      ctx.fillStyle = fill;
      ctx.fill(p);
    }
    if (stroke) {
      ctx.strokeStyle = stroke;
      ctx.lineWidth = width;
      ctx.stroke(p);
    }
  }

  function leather(d, color) {
    path(d, color);
    const light = ctx.createLinearGradient(profile ? 228 : -69, 0, profile ? 508 : 72, 0);
    light.addColorStop(0, "#18163342");
    light.addColorStop(.24, "#fffafb17");
    light.addColorStop(.39, "#fff6eb43");
    light.addColorStop(.56, "#fffafb09");
    light.addColorStop(.84, "#17163333");
    light.addColorStop(1, "#17163372");
    path(d, light, null);
  }

  // The calf curves narrow into the shoe opening. The outside fastening is
  // visible on the near leg, while a far boot presents its inside seam.
  if (boot) {
    const shaft = profile
      ? "M353 -372Q438 -353 523 -372C526 -279 481 -210 486 -124L493 -38L476 56L354 48Q389 -29 377 -118Q371 -247 353 -372Z"
      : back
        ? "M-60 -372Q21 -353 100 -372C94 -250 44 -186 54 -63L55 52L-49 57L-42 -71Q-38 -170 -60 -372Z"
        : "M-67 -372Q10 -353 89 -372C78 -240 42 -178 49 -52L52 49L-49 47L-43 -91Q-38 -200 -67 -372Z";
    leather(shaft, main);
    path(profile ? "M475 -358Q447 -177 452 -55M386 -120Q422 -104 448 -109"
      : "M26 -351Q5 -210 18 -86M-35 -101Q-5 -80 27 -89", null, "#14133457", 3);
    path(profile ? "M413 -357Q410 -198 419 -142" : "M-20 -357Q-1 -188 -10 -153", null, "#ffffff36", 5);
    leather(profile ? "M346 -397Q437 -376 529 -397L524 -350Q430 -329 351 -350Z"
      : back ? "M-61 -397Q20 -374 105 -397L101 -350Q24 -331 -60 -350Z"
        : "M-68 -397Q10 -374 94 -397L90 -350Q8 -331 -64 -350Z", secondary);
    path(profile ? "M349 -387Q440 -366 527 -387" : back ? "M-60 -387Q21 -364 103 -387"
      : "M-67 -387Q10 -364 93 -387", null, trim, 5);
  }

  if (profile) {
    // The shallow heel follows the existing foot pose without elevating the leg.
    path(pump || kind === "loafers"
      ? "M210 143L496 121L490 182L439 182L432 156Q389 146 352 176Q271 189 216 172Z"
      : "M210 143L500 126L498 179Q417 185 357 179Q268 192 208 173Z", ink);
    if (pump) {
      leather("M464 -2L483 -4L493 52L467 63Z", main);
      leather("M216 131Q249 99 316 94Q338 132 404 99Q430 84 455 46L493 38Q507 88 497 141Q409 129 341 161Q262 177 212 152Z", main);
      path("M235 121Q281 105 316 100Q339 135 404 104Q443 82 456 53", null, trim, 3);
      leather("M380 -19Q427 -10 484 -20L486 3Q425 12 378 1Z", main);
    } else {
      const upper = trainer
        ? "M211 132Q219 115 264 104Q328 85 364 0L376 -46L402 -53Q425 -18 473 -35Q489 -32 484 6L501 93L497 139Q338 178 215 160Z"
        : boot ? "M210 130Q238 107 305 80Q354 50 377 -43L493 -47Q487 32 501 92L497 137Q419 137 344 162Q256 179 211 153Z"
          : "M210 130Q221 113 294 91Q336 65 361 -8L392 -17Q419 6 483 -13Q495 56 500 91L496 137Q402 131 342 163Q261 177 208 151Z";
      leather(upper, main);
      if (trainer) {
        leather("M223 125Q277 99 307 105L334 133L414 73L480 27L496 61Q459 76 401 128L355 153L217 151Z", secondary);
        path("M277 102Q344 63 367 -20Q405 -6 418 34L333 119Z", main);
        for (let i = 0; i < 5; i++) {
          const x = 373 - i * 15, y = 8 + i * 19;
          path("M" + x + " " + y + "l20 18", null, trim, 7);
        }
        path("M207 136Q252 150 351 137L501 112L501 164Q406 157 353 169Q245 183 206 160Z", trim);
        path("M211 151Q275 168 350 154L497 136", null, secondary, 4);
      } else if (boot) {
        leather("M367 -35L492 -50L492 -13L365 4Z", secondary);
        path("M352 60Q436 111 494 48M237 120Q296 98 317 139", null, "#ffffff4d", 3);
      } else {
        path("M229 118Q309 133 340 103Q370 70 401 10L487 2", null, trim, 3);
        leather("M305 57L343 18L401 51L370 94Z", secondary);
      }
    }
    if (!trainer && side === view) {
      const [x,y] = pump ? [445,-6] : boot ? [438,-26] : [351,57];
      ctx.translate(x,y);
      if (kind === "loafers") ctx.rotate(.52);
      path("M-15 -12H15V12H-15ZM-4 0H19", null, trim, 5);
    }
  } else {
    const width = back ? 62 : 69;
    ctx.scale(width / 69, 1);
    path("M-69 133Q0 156 69 133L65 170Q0 196 -65 170Z", ink);
    if (pump) {
      leather(back ? "M-64 71Q-6 97 64 71L68 131Q73 174 0 174Q-72 174 -68 131Z"
        : "M-58 72Q-3 124 59 72Q78 141 61 158Q0 194 -61 158Q-77 141 -58 72Z", main);
      path(back ? "M-61 80Q-6 105 61 80" : "M-56 81Q-3 132 57 81", null, trim, 3);
      if (back) leather("M-12 1H12L15 85H-15Z", main);
      leather("M-44 -17Q0 -5 47 -17L48 3Q0 15 -44 3Z", main);
      path("M27 -16H48V6H27Z", null, trim, 5);
    } else {
      const top = trainer ? -41 : boot ? -48 : -15;
      const shoe = "M-54 " + top + "Q0 " + (top+21) + " 54 " + top +
        "Q51 17 64 71Q81 145 59 156Q0 186 -60 156Q-79 144 -64 71Q-48 21 -54 " + top + "Z";
      leather(shoe, main);
      if (back) {
        leather("M-61 49Q0 76 62 49L66 91Q0 113 -66 91Z", secondary);
        path("M0 16V142", null, "#17142668", 3);
        path("M-24 74H24", null, trim, 5);
      } else if (trainer) {
        leather("M-31 -37Q0 -60 31 -37L38 89Q4 79 -38 89Z", secondary);
        for (let y = -14; y < 70; y += 21) {
          path("M-33 " + y + "l66 10m0 -10l-66 10", null, trim, 6);
        }
        leather("M-66 109Q0 69 66 109L66 146Q0 172 -66 146Z", secondary);
      } else if (!boot) {
        path("M-49 37L-53 109Q-53 142 0 142Q53 142 53 109L49 37", null, trim, 3);
        leather("M-58 22Q0 6 58 22L61 65Q0 42 -61 65Z", secondary);
        path("M-27 31H27V47H-27ZM-2 32V47", null, trim, 5);
      }
      if (trainer) {
        path("M-69 133Q0 160 69 133L68 165Q0 193 -68 165Z", trim);
        path("M-65 150Q0 176 65 150", null, secondary, 4);
      }
      if (boot) {
        leather("M-55 -41Q0 -27 55 -41L55 -7Q0 8 -55 -7Z", secondary);
        path("M24 -40H53V-8H24ZM38 -23H55", null, trim, 5);
        if (!back) path("M-65 95Q10 79 65 95", null, "#14133477", 3);
      }
    }
    path("M-51 119Q-37 111 -18 115", null, "#ffffff50", 5);
  }
  ctx.restore();
}
