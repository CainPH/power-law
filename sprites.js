/* POWER LAW — pixel creatures for the valuation ladder.
 * Each sprite is a list of rectangles on a 24 x 21 grid, drawn as crisp SVG.
 * The whole silhouette gets a 1px dark outline; some parts get their own outline
 * so they read against the body (the pegasus wing). */
window.POWER_LAW_SPRITES = (function () {
  "use strict";

  const OUT = "#2A2622";
  const RAINBOW = ["#E85D75", "#F2994A", "#F2C94C", "#6FCF97", "#56A3E0", "#9B7BD4", "#E85D75"];

  // Horse, facing right. [x, y, w, h]
  const H = {
    tail:   [[3, 10, 2, 2], [2, 12, 2, 3], [2, 15, 2, 2]],
    mane:   [[14, 2, 2, 2], [13, 4, 2, 2], [12, 6, 2, 2], [11, 8, 2, 2]],
    body:   [[5, 10, 12, 5], [16, 10, 2, 4],              // barrel + chest
             [15, 4, 3, 2], [14, 6, 4, 2], [13, 8, 4, 2],  // neck
             [16, 6, 4, 2], [16, 3, 5, 4], [19, 5, 4, 3],  // jaw, head, muzzle
             [16, 1, 2, 2],                               // ear
             [5, 15, 2, 5], [8, 15, 2, 5], [13, 15, 2, 5], [16, 15, 2, 5]], // legs
    hooves: [[5, 20, 2, 1], [8, 20, 2, 1], [13, 20, 2, 1], [16, 20, 2, 1]],
    face:   [[19, 4, 1, 1], [22, 6, 1, 1]],               // eye, nostril
    horn:   [[18, 2, 2, 1], [19, 1, 2, 1], [20, 0, 2, 1]],
    hornLines: [[19, 2, 1, 1], [20, 1, 1, 1]]
  };

  // Centaur: horse from the withers back, VC from the waist up (fleece vest, term sheet).
  const C = {
    horse:  [[5, 10, 12, 5], [16, 10, 2, 4], [5, 15, 2, 5], [8, 15, 2, 5], [13, 15, 2, 5], [16, 15, 2, 5]],
    shirt:  [[14, 4, 4, 6], [13, 5, 1, 3], [18, 5, 1, 2]],
    vest:   [[14, 5, 1, 5], [17, 5, 1, 5], [14, 8, 4, 2]],
    skin:   [[15, 3, 2, 1], [14, 0, 4, 3], [18, 1, 1, 1], [13, 8, 1, 1], [18, 7, 2, 1]],
    hair:   [[14, 0, 4, 1], [14, 1, 1, 1]],
    paper:  [[20, 4, 3, 4]],
    ink:    [[20, 5, 2, 1], [20, 6, 1, 1]],
    eye:    [[16, 1, 1, 1]]
  };

  // Swept-back wing, tip up and to the left, feathers along the trailing edge.
  const WING = [[4, 1, 2, 1], [4, 2, 4, 1], [5, 3, 6, 1], [6, 4, 7, 1], [7, 5, 7, 1], [8, 6, 6, 2], [10, 8, 4, 2]];
  const WING_LINES = [[5, 3, 2, 1], [6, 4, 3, 1], [7, 5, 4, 1], [8, 7, 3, 1]];

  function sparkle(cx, cy) { return [[cx - 1, cy, 3, 1], [cx, cy - 1, 1, 3]]; }

  function horse(p, extras) {
    const L = [
      { r: H.tail, c: p.tail || p.mane },
      { r: H.mane, c: p.mane },
      { r: H.body, c: p.body },
      { r: H.hooves, c: p.hoof || OUT },
      { r: H.face, c: OUT, flat: true }
    ];
    if (extras && extras.horn) {
      L.push({ r: H.horn, c: p.horn });
      L.push({ r: H.hornLines, c: p.hornLine, flat: true });
    }
    return L;
  }

  const BUILD = {
    seed: () => [
      { r: [[6, 17, 12, 3]], c: "#7A5232" },
      { r: [[11, 8, 2, 9]], c: "#3E8E5A" },
      { r: [[6, 7, 5, 3], [8, 6, 3, 1]], c: "#5DB075" },
      { r: [[13, 4, 5, 3], [13, 3, 3, 1]], c: "#5DB075" }
    ],
    pony: () => horse({ body: "#A86A3D", mane: "#4B2E1A" }),
    centaur: () => [
      { r: H.tail, c: "#3A2416" },
      { r: C.horse, c: "#8A5532" },
      { r: H.hooves, c: OUT },
      { r: C.shirt, c: "#FFFFFF" },
      { r: C.vest, c: "#2F3E5C" },
      { r: C.skin, c: "#E7B98F" },
      { r: C.hair, c: "#3B2A1E" },
      { r: C.paper, c: "#FFFFFF" },
      { r: C.ink, c: "#9AA4B2", flat: true },
      { r: C.eye, c: OUT, flat: true }
    ],
    pegasus: () => horse({ body: "#E6ECF5", mane: "#7F9CCB" }).concat([
      { r: WING, c: "#FFFFFF", own: OUT },
      { r: WING_LINES, c: "#A9BCD9", flat: true }
    ]),
    unicorn: () => horse({ body: "#FFFFFF", mane: RAINBOW.slice(0, 4), tail: RAINBOW.slice(4), horn: "#E8B54A", hornLine: "#B9852A" }, { horn: true }),
    decacorn: () => horse({ body: "#F0C24B", mane: RAINBOW.slice(0, 4), tail: RAINBOW.slice(4), horn: "#FFFFFF", hornLine: "#E8B54A", hoof: "#8A5A12" }, { horn: true })
      .concat([{ r: sparkle(3, 4).concat(sparkle(22, 13)), c: "#D9A441", flat: true },
               { r: sparkle(9, 1), c: "#E85D75", flat: true }])
  };

  const rect = (x, y, w, h, c) => '<rect x="' + x + '" y="' + y + '" width="' + w + '" height="' + h + '" fill="' + c + '"/>';
  const cache = {};

  function svg(kind) {
    if (cache[kind]) return cache[kind];
    const L = BUILD[kind]();
    let out = "";
    L.forEach((l) => { if (!l.flat) l.r.forEach((r) => { out += rect(r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, OUT); }); });
    L.forEach((l) => {
      if (l.own) l.r.forEach((r) => { out += rect(r[0] - 1, r[1] - 1, r[2] + 2, r[3] + 2, l.own); });
      l.r.forEach((r, i) => { out += rect(r[0], r[1], r[2], r[3], Array.isArray(l.c) ? l.c[i % l.c.length] : l.c); });
    });
    cache[kind] = '<svg class="sprite" viewBox="-1 -1 26 23" shape-rendering="crispEdges" aria-hidden="true">' + out + "</svg>";
    return cache[kind];
  }

  return { svg: svg };
})();
