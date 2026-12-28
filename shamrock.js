/* Feed your shamrock: a practice log with a little shamrock friend in a pot.
   Every minute of practice "feeds" the dancer's shamrock, and it grows through 8 stages,
   from a seed to a rainbow legend. It never shrinks, wilts or dies: if nobody has practised
   for a while it just naps, and one practice wakes it up. Practice stays on this phone
   (in the app's saved data, so it's in the backup file too). */
(function () {
  "use strict";

  // Minutes of practice needed to reach each stage.
  const STAGES = [
    { at: 0, name: "Seed", line: "A tiny seed, waiting for its first practice." },
    { at: 15, name: "Sprout", line: "Look, it's popped out of the soil!" },
    { at: 60, name: "Little shamrock", line: "Three little leaves. It's a real shamrock now." },
    { at: 120, name: "Shamrock", line: "Big, green and proud." },
    { at: 240, name: "Lucky four-leaf", line: "A fourth leaf! That's very lucky." },
    { at: 480, name: "Golden shamrock", line: "Practice has turned it gold." },
    { at: 840, name: "Feis champion", line: "It's wearing a crown. A true champion." },
    { at: 1200, name: "Shamrock legend", line: "Rainbows and sparkles. A legend!" },
    // After the legend, the same 8 stages again in purple, up to 40 hours.
    { at: 1320, name: "Purple seed", line: "A magic purple seed! A whole new shamrock is on its way." },
    { at: 1380, name: "Purple sprout", line: "A purple sprout, peeking out." },
    { at: 1440, name: "Little purple shamrock", line: "Three little purple leaves." },
    { at: 1560, name: "Purple shamrock", line: "Big, purple and proud." },
    { at: 1680, name: "Purple four-leaf", line: "A lucky purple four-leaf. Very rare!" },
    { at: 1920, name: "Amethyst shamrock", line: "Shining like a purple jewel." },
    { at: 2160, name: "Purple champion", line: "A purple shamrock with a crown." },
    { at: 2400, name: "Purple legend", line: "A purple rainbow legend. Amazing practising!" }
  ];
  const ROUND = 8; // stages per round
  // Then four rounds of 40 hours, a new stage every 5 hours: a green shamrock patch (40 to 80 hours),
  // a purple patch (80 to 120), a green field (120 to 160) and a purple field (160 to 200).
  const LAND = [
    { kind: "patch", purple: false, emoji: "🌱", title: "Shamrock patch", names: ["Tiny shamrock patch", "Growing patch", "Shamrock patch", "Lucky patch", "Busy patch", "Golden patch", "Champion patch", "Rainbow patch"] },
    { kind: "patch", purple: true, emoji: "💜", title: "Purple shamrock patch", names: ["Tiny purple patch", "Growing purple patch", "Purple patch", "Lucky purple patch", "Busy purple patch", "Amethyst patch", "Purple champion patch", "Purple rainbow patch"] },
    { kind: "field", purple: false, emoji: "🌿", title: "Shamrock field", names: ["Little shamrock field", "Growing field", "Shamrock field", "Lucky field", "Busy field", "Golden field", "Champion field", "Rainbow field"] },
    { kind: "field", purple: true, emoji: "🔮", title: "Purple shamrock field", names: ["Little purple field", "Growing purple field", "Purple field", "Lucky purple field", "Busy purple field", "Amethyst field", "Purple champion field", "Purple rainbow field"] }
  ];
  const LINES = [
    (w, c) => `A little ${w} of ${c} shamrocks, all its own.`,
    (w) => `More shamrocks are popping up in the ${w}.`,
    (w) => `A proper ${w}, full of shamrocks.`,
    () => `Lucky four-leaves are hiding in there. Can you spot them?`,
    () => `So many shamrocks, it's hard to count!`,
    (w, c) => c === "purple" ? `Jewel-purple shamrocks are sparkling.` : `Golden shamrocks are sparkling.`,
    (w) => `The ${w} has a champion crown.`,
    (w) => `A rainbow over the whole ${w}. Incredible practising!`
  ];
  LAND.forEach((L, r) => L.names.forEach((name, k) => STAGES.push({
    at: 2400 + r * 2400 + (k + 1) * 300, name, line: LINES[k](L.kind, L.purple ? "purple" : "green"), land: r, k
  })));
  const MINS = [10, 15, 20, 30, 45, 60];
  const WHAT = ["Reel", "Light jig", "Slip jig", "Single jig", "Treble jig", "Hornpipe", "Set dance", "Drills", "Stretch & strength", "Class"];

  const LEAF = "M32 30C27 26 20 24 18.5 18C17 12 24 9.5 27.5 13.5C26.5 8 34 5 36.5 10.5C39 15 36 22 32 30Z";

  const stageOf = (mins) => { let i = 0; STAGES.forEach((s, k) => { if (mins >= s.at) i = k; }); return i; };
  const hm = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? " " + r + "m" : ""}` : `${r} min`; };

  // The shamrock picture. stage 0-15 (8-15 are the purple round), mood: "happy" | "good" | "sleepy" | "nap". uid keeps ids apart.
  function art(stage, mood, opts) {
    opts = opts || {};
    const u = opts.uid || "s";
    if (stage >= ROUND * 2) return patchArt(stage, mood, opts);
    const purple = stage >= ROUND;
    stage = stage % ROUND;
    const P = purple
      ? { leaf: "#8e44ad", edge: "#5f2a7a", vein: "#dcb3f0", stem: "#6a2f86", centre: "#5f2a7a", g: ["#f3d9ff", "#c77dff", "#7b2cbf"], gEdge: "#6a1fa8", gVein: "#fbefff", gCentre: "#e9c46a", glow: "#e7c6ff", rainbow: ["#f8a5d1", "#e599f7", "#cc5de8", "#9775fa", "#748ffc", "#b197fc"] }
      : { leaf: "#2f9e44", edge: "#237a33", vein: "#7cc98a", stem: "#2b7a35", centre: "#237a33", g: ["#ffe066", "#f5b82e", "#d48c0a"], gEdge: "#c8930c", gVein: "#fff3c4", gCentre: "#f5c542", glow: "#ffe9a3", rainbow: ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"] };
    const gold = stage >= 5;
    const fill = gold ? `url(#${u}g)` : P.leaf;
    const vein = gold ? P.gVein : P.vein;
    const stemH = [0, 24, 38, 52, 58, 60, 62, 64][stage];
    const sc = [0, 0.55, 0.95, 1.35, 1.45, 1.55, 1.6, 1.68][stage];
    const top = 150 - stemH;
    const vbTop = opts.small ? 0 : [96, 82, 58, 36, 30, 22, 8, 4][stage];
    const angles = stage === 1 ? [-62, 62] : stage >= 4 ? [-45, 45, -135, 135] : [0, 118, -118];
    const leaf = (a) => `<g transform="translate(100 ${top}) rotate(${a}) scale(${sc})"><path d="${LEAF}" transform="rotate(15) translate(-32 -30)" fill="${fill}" stroke="${gold ? P.gEdge : P.edge}" stroke-width="0.9"/><path d="M0 0L-2 -14" transform="rotate(15)" stroke="${vein}" stroke-width="1" opacity=".8"/></g>`;
    const sparkle = (x, y, s, d) => `<path class="sh-twinkle" style="animation-delay:${d}s" d="M${x} ${y - s}L${x + s * 0.28} ${y - s * 0.28}L${x + s} ${y}L${x + s * 0.28} ${y + s * 0.28}L${x} ${y + s}L${x - s * 0.28} ${y + s * 0.28}L${x - s} ${y}L${x - s * 0.28} ${y - s * 0.28}Z" fill="#ffd84d"/>`;
    // Face on the pot.
    const eyes = mood === "nap"
      ? `<path d="M80 181q5 4 10 0M110 181q5 4 10 0" stroke="#3a1f19" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      : mood === "sleepy"
        ? `<path d="M80 180h10M110 180h10" stroke="#3a1f19" stroke-width="2.6" stroke-linecap="round"/><path d="M80 178q5 -3 10 0M110 178q5 -3 10 0" stroke="#3a1f19" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>`
        : `<ellipse cx="85" cy="179" rx="4.2" ry="5.2" fill="#3a1f19"/><ellipse cx="115" cy="179" rx="4.2" ry="5.2" fill="#3a1f19"/><circle cx="86.5" cy="177" r="1.5" fill="#fff"/><circle cx="116.5" cy="177" r="1.5" fill="#fff"/>`;
    const mouth = mood === "nap" ? `<ellipse cx="100" cy="192" rx="3" ry="2.4" fill="#3a1f19" opacity=".75"/>`
      : mood === "sleepy" ? `<path d="M95 191q5 2 10 0" stroke="#3a1f19" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        : mood === "happy" ? `<path d="M90 186q10 13 20 0Z" fill="#3a1f19"/><path d="M95 192q5 4 10 0" fill="#ff8f8f"/>`
          : `<path d="M93 189q7 6 14 0" stroke="#3a1f19" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    const zzz = mood === "nap" ? `<g class="sh-zzz" fill="var(--green)" font-weight="800" font-family="Arial,sans-serif"><text x="138" y="128" font-size="14">z</text><text x="150" y="112" font-size="18">z</text><text x="164" y="92" font-size="22">Z</text></g>` : "";
    const rainbow = stage >= 7 ? `<g fill="none" stroke-width="7" opacity=".55">${P.rainbow.map((c, i) => `<path d="M${22 + i * 7} 150A${78 - i * 7} ${78 - i * 7} 0 0 1 ${178 - i * 7} 150" stroke="${c}"/>`).join("")}</g>` : "";
    const glow = stage >= 5 ? `<circle cx="100" cy="${top}" r="${30 + sc * 14}" fill="url(#${u}r)"/>` : "";
    const crown = stage >= 6 ? `<g transform="translate(100 ${top - sc * 24 - 6})"><path d="M-14 6L-16 -8L-7 -1L0 -12L7 -1L16 -8L14 6Z" fill="#ffd43b" stroke="#c8930c" stroke-width="1.4" stroke-linejoin="round"/><circle cx="0" cy="-12" r="2.4" fill="#f3836e"/><circle cx="-16" cy="-8" r="2" fill="#4dabf7"/><circle cx="16" cy="-8" r="2" fill="#4dabf7"/></g>` : "";
    const bonus = Math.min(12, opts.bonus || 0);
    const stars = (stage >= 5 ? [[48, 70, 6, 0], [154, 62, 5, 0.6], [140, 112, 4, 1.1], [58, 118, 4, 1.5]] : [])
      .concat(Array.from({ length: bonus }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [100 + Math.cos(a) * 88, 96 + Math.sin(a) * 62, 3.5, i * 0.25]; }))
      .map((s) => sparkle(...s)).join("");
    const seed = stage === 0 ? `<g transform="translate(100 146)"><ellipse rx="9" ry="7" fill="${purple ? "#9b59b6" : "#a0703c"}" stroke="${purple ? "#5f2a7a" : "#6b4720"}" stroke-width="1.4"/><path d="M-3 -2q3 -3 6 0" stroke="#d9a86c" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M1 -7q2 -8 8 -9" stroke="${P.leaf}" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>` : "";
    const stem = stage > 0 ? `<path d="M100 152Q${stage >= 3 ? 96 : 98} ${152 - stemH / 2} 100 ${top}" stroke="${P.stem}" stroke-width="${stage >= 3 ? 4 : 3}" fill="none" stroke-linecap="round"/>` : "";
    const centre = stage >= 2 ? `<circle cx="100" cy="${top}" r="${2.4 + sc}" fill="${gold ? P.gCentre : P.centre}"/>` : "";
    return `<svg class="sh-art ${mood}${opts.small ? " small" : ""}" viewBox="${opts.small ? "28 4 144 211" : `0 ${vbTop} 200 ${215 - vbTop}`}" role="img" aria-label="${esc(opts.label || STAGES[stage + (purple ? ROUND : 0)].name)}">
      <defs><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${P.g[0]}"/><stop offset=".55" stop-color="${P.g[1]}"/><stop offset="1" stop-color="${P.g[2]}"/></linearGradient>
      <radialGradient id="${u}r"><stop offset="0" stop-color="${P.glow}" stop-opacity=".9"/><stop offset="1" stop-color="${P.glow}" stop-opacity="0"/></radialGradient></defs>
      ${rainbow}${glow}
      <g class="sh-plant">${stem}${angles.map(leaf).join("")}${centre}${crown}</g>
      ${stars}
      <ellipse cx="100" cy="153" rx="42" ry="7" fill="#6b4720"/>${seed}
      <path d="M60 156H140L131 207Q130 211 125 211H75Q70 211 69 207Z" fill="#f3836e"/>
      <rect x="54" y="146" width="92" height="16" rx="7" fill="#e86f58"/>
      <ellipse cx="76" cy="190" rx="6" ry="3.4" fill="#ffb3a3" opacity=".8"/><ellipse cx="124" cy="190" rx="6" ry="3.4" fill="#ffb3a3" opacity=".8"/>
      ${eyes}${mouth}${zzz}
      <g class="sh-food" aria-hidden="true">${[[84, 0], [100, 0.12], [116, 0.24], [92, 0.36], [108, 0.48]].map(([x, d]) => `<path style="animation-delay:${d}s" d="M${x} 40q-5 7 0 10q5 -3 0 -10Z" fill="#4dabf7"/>`).join("")}</g>
    </svg>`;
  }
  // Face shared by the pot and the patch.
  function face(mood) {
    const eyes = mood === "nap"
      ? `<path d="M80 181q5 4 10 0M110 181q5 4 10 0" stroke="#3a1f19" stroke-width="2.4" fill="none" stroke-linecap="round"/>`
      : mood === "sleepy"
        ? `<path d="M80 180h10M110 180h10" stroke="#3a1f19" stroke-width="2.6" stroke-linecap="round"/><path d="M80 178q5 -3 10 0M110 178q5 -3 10 0" stroke="#3a1f19" stroke-width="1.6" fill="none" stroke-linecap="round" opacity=".6"/>`
        : `<ellipse cx="85" cy="179" rx="4.2" ry="5.2" fill="#3a1f19"/><ellipse cx="115" cy="179" rx="4.2" ry="5.2" fill="#3a1f19"/><circle cx="86.5" cy="177" r="1.5" fill="#fff"/><circle cx="116.5" cy="177" r="1.5" fill="#fff"/>`;
    const mouth = mood === "nap" ? `<ellipse cx="100" cy="192" rx="3" ry="2.4" fill="#3a1f19" opacity=".75"/>`
      : mood === "sleepy" ? `<path d="M95 191q5 2 10 0" stroke="#3a1f19" stroke-width="2.2" fill="none" stroke-linecap="round"/>`
        : mood === "happy" ? `<path d="M90 186q10 13 20 0Z" fill="#3a1f19"/><path d="M95 192q5 4 10 0" fill="#ff8f8f"/>`
          : `<path d="M93 189q7 6 14 0" stroke="#3a1f19" stroke-width="2.4" fill="none" stroke-linecap="round"/>`;
    const zzz = mood === "nap" ? `<g class="sh-zzz" fill="var(--green)" font-weight="800" font-family="Arial,sans-serif"><text x="160" y="96" font-size="14">z</text><text x="170" y="80" font-size="18">z</text><text x="182" y="60" font-size="22">Z</text></g>` : "";
    return eyes + mouth + zzz;
  }

  // Spots on the hill for the little shamrocks: [x, y, size, colour]. The first ones are near the middle,
  // so a small patch looks tidy and later shamrocks fill in around them.
  // Spots in a big pot for the patch: [x, y of the leaves, size, colour]. Middle first, then rings
  // around it, so a small patch is a neat little bunch and later shamrocks fill in around it.
  const SPOTS = (function () {
    const rings = [[3, 22, 74], [5, 44, 92], [7, 62, 108], [9, 72, 124]];
    const out = [];
    rings.forEach(([n, w, y], r) => {
      for (let i = 0; i < n; i++) {
        const t = n === 1 ? 0 : (i / (n - 1)) * 2 - 1;
        out.push([Math.round(100 + t * w), Math.round(y + Math.abs(t) * (8 + r * 3) + (i % 2 ? 4 : 0)), 0.95 - r * 0.07, (i + r) % 3 === 1 ? 1 : (i + r) % 4 === 2 ? 2 : 0]);
      }
    });
    return out;
  })();
  // A field is wider and flatter, with many smaller shamrocks: spots made from a fixed pattern.
  const FIELD = (function () {
    const out = [];
    for (let row = 0; row < 6; row++) {
      const y = 124 + row * 9, n = 6 + row * 2, w = Math.min(94, 40 + row * 12);
      for (let i = 0; i < n; i++) out.push([100 - w + (2 * w * (i + 0.5)) / n + (row % 2 ? 3 : -3), y, 0.55 - row * 0.02, (i + row) % 3 === 0 ? 2 : (i * 7 + row) % 4 === 0 ? 1 : 0]);
    }
    // a fixed shuffle, so the field fills in evenly everywhere
    let seed = 7;
    const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
    for (let i = out.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [out[i], out[j]] = [out[j], out[i]]; }
    return out;
  })();
  const COUNT = { patch: [3, 6, 9, 12, 15, 18, 21, 24], field: [12, 18, 24, 30, 36, 42, 48, 66] };
  function patchArt(stage, mood, opts) {
    const u = opts.uid || "s";
    const L = LAND[STAGES[stage].land], k = STAGES[stage].k, field = L.kind === "field";
    const spots = field ? FIELD : SPOTS, n = COUNT[L.kind][k];
    const shiny = k >= 5; // golden or amethyst
    const main = L.purple ? ["#8e44ad", "#5f2a7a"] : ["#2f9e44", "#237a33"];
    const alt = L.purple ? ["#a55cc9", "#6a2f86"] : ["#40b257", "#2b7a35"];
    const cols = [main, alt, shiny ? [`url(#${u}g)`, L.purple ? "#6a1fa8" : "#c8930c"] : main];
    const stemC = L.purple ? "#6a2f86" : "#2b7a35";
    const four = k >= 3;
    const potTiny = ([x, y, sz, c], i) => {
      const [f, e] = cols[c], sc = 0.62 * sz, bx = 100 + (x - 100) * 0.55;
      const ang = four && i % 4 === 1 ? [-45, 45, -135, 135] : [0, 118, -118];
      return `<g><path d="M${bx} 150Q${(bx + x) / 2} ${(150 + y) / 2 + 6} ${x} ${y}" stroke="${stemC}" stroke-width="${2.2 * sz + 0.6}" fill="none" stroke-linecap="round"/>${ang.map((a) => `<g transform="translate(${x} ${y}) rotate(${a}) scale(${sc})"><path d="${LEAF}" transform="rotate(15) translate(-32 -30)" fill="${f}" stroke="${e}" stroke-width="1.2"/></g>`).join("")}</g>`;
    };
    const tiny = ([x, y, sz, c], i) => {
      const [f, e] = cols[c], sc = 0.62 * sz, h = 16 * sz;
      const ang = four && i % 4 === 1 ? [-45, 45, -135, 135] : [0, 118, -118];
      return `<g><path d="M${x} ${y}q-1 ${-h / 2} 0 ${-h}" stroke="${stemC}" stroke-width="${1.6 * sz + 0.6}" fill="none" stroke-linecap="round"/>${ang.map((a) => `<g transform="translate(${x} ${y - h}) rotate(${a}) scale(${sc})"><path d="${LEAF}" transform="rotate(15) translate(-32 -30)" fill="${f}" stroke="${e}" stroke-width="1.2"/></g>`).join("")}</g>`;
    };
    // back rows first so front shamrocks overlap them
    const plants = spots.slice(0, n).map((sp, i) => [sp, i]).sort((p, q) => p[0][1] - q[0][1]).map(([sp, i]) => (field ? tiny : potTiny)(sp, i)).join("");
    const rb = L.purple ? ["#f8a5d1", "#e599f7", "#cc5de8", "#9775fa", "#748ffc", "#b197fc"] : ["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"];
    const rainbow = k >= 7 ? `<g fill="none" stroke-width="7" opacity=".5">${rb.map((c, i) => `<path d="M${10 + i * 7} 150A${90 - i * 7} ${90 - i * 7} 0 0 1 ${190 - i * 7} 150" stroke="${c}"/>`).join("")}</g>` : "";
    const sparkle = (x, y, sz, d) => `<path class="sh-twinkle" style="animation-delay:${d}s" d="M${x} ${y - sz}L${x + sz * 0.28} ${y - sz * 0.28}L${x + sz} ${y}L${x + sz * 0.28} ${y + sz * 0.28}L${x} ${y + sz}L${x - sz * 0.28} ${y + sz * 0.28}L${x - sz} ${y}L${x - sz * 0.28} ${y - sz * 0.28}Z" fill="${L.purple ? "#f3d9ff" : "#ffd84d"}"/>`;
    const bonus = Math.min(12, opts.bonus || 0);
    const stars = (shiny ? (field ? [[26, 92, 5, 0], [176, 90, 5, 0.6], [150, 66, 4, 1.1], [50, 68, 4, 1.5]] : [[22, 80, 5, 0], [178, 76, 5, 0.6], [160, 46, 4, 1.1], [40, 50, 4, 1.5]]) : [])
      .concat(Array.from({ length: bonus }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [100 + Math.cos(a) * 88, 110 + Math.sin(a) * 50, 3.5, i * 0.25]; }))
      .map((x) => sparkle(...x)).join("");
    const crown = k >= 6 ? `<g transform="translate(100 ${field ? 98 : 54})"><path d="M-14 6L-16 -8L-7 -1L0 -12L7 -1L16 -8L14 6Z" fill="#ffd43b" stroke="#c8930c" stroke-width="1.4" stroke-linejoin="round"/><circle cx="0" cy="-12" r="2.4" fill="#f3836e"/><circle cx="-16" cy="-8" r="2" fill="#4dabf7"/><circle cx="16" cy="-8" r="2" fill="#4dabf7"/></g>` : "";
    const fl = field ? [[30, 172], [170, 176], [140, 202], [60, 204], [20, 196], [182, 200]] : [[40, 152], [160, 152], [54, 150], [146, 150]];
    const flowers = k >= 2 ? fl.slice(0, k >= 4 ? fl.length : 2).map(([x, y]) => `<g transform="translate(${x} ${y})">${[0, 72, 144, 216, 288].map((a) => `<ellipse rx="2.2" ry="3.6" transform="rotate(${a}) translate(0 -3.4)" fill="${L.purple ? "#f3d9ff" : "#fff"}"/>`).join("")}<circle r="2" fill="#ffd43b"/></g>`).join("") : "";
    const hill = field ? "M-6 213Q-6 128 100 118Q206 128 206 213Z" : "M2 213Q2 120 100 112Q198 120 198 213Z";
    const vb = field ? (opts.small ? "4 40 192 175" : "0 44 200 171") : (opts.small ? "8 30 184 185" : "0 28 200 187");
    return `<svg class="sh-art sh-patch ${mood}${opts.small ? " small" : ""}" viewBox="${vb}" role="img" aria-label="${esc(opts.label || STAGES[stage].name)}">
      <defs><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1">${(L.purple ? ["#f3d9ff", "#c77dff", "#7b2cbf"] : ["#ffe066", "#f5b82e", "#d48c0a"]).map((c, i) => `<stop offset="${[0, 0.55, 1][i]}" stop-color="${c}"/>`).join("")}</linearGradient>
      <linearGradient id="${u}h" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${field ? "#9edb8f" : "#8fd694"}"/><stop offset="1" stop-color="${field ? "#5aa84f" : "#4e9f58"}"/></linearGradient></defs>
      ${rainbow}
      ${field ? `<path d="${hill}" fill="url(#${u}h)" stroke="#3f8a48" stroke-width="2"/>
      <ellipse cx="76" cy="190" rx="6" ry="3.4" fill="#ffb3a3" opacity=".7"/><ellipse cx="124" cy="190" rx="6" ry="3.4" fill="#ffb3a3" opacity=".7"/>
      ${flowers}
      <g class="sh-plant">${plants}${crown}</g>` : `<ellipse cx="100" cy="152" rx="66" ry="8" fill="#6b4720"/>
      <g class="sh-plant">${plants}${crown}</g>${flowers}
      <path d="M36 156H164L154 207Q153 211 148 211H52Q47 211 46 207Z" fill="#f3836e"/>
      <rect x="28" y="146" width="144" height="16" rx="7" fill="#e86f58"/>
      <ellipse cx="76" cy="190" rx="6" ry="3.4" fill="#ffb3a3" opacity=".8"/><ellipse cx="124" cy="190" rx="6" ry="3.4" fill="#ffb3a3" opacity=".8"/>`}
      ${stars}
      ${face(mood)}
      <g class="sh-food" aria-hidden="true">${[[84, 0], [100, 0.12], [116, 0.24], [92, 0.36], [108, 0.48]].map(([x, d]) => `<path style="animation-delay:${d}s" d="M${x} 60q-5 7 0 10q5 -3 0 -10Z" fill="#4dabf7"/>`).join("")}</g>
    </svg>`;
  }

  let esc = (s) => String(s);

  window.PID_SHAMROCK = function (A) {
    esc = A.esc;
    const S = () => A.S();
    const today = () => { const d = new Date(); d.setMinutes(d.getMinutes() - d.getTimezoneOffset()); return d.toISOString().slice(0, 10); };
    const dayDiff = (a, b) => Math.round((new Date(b + "T12:00:00") - new Date(a + "T12:00:00")) / 864e5);
    const log = () => { const s = S(); if (!Array.isArray(s.practice)) s.practice = []; return s.practice; };
    const mine = (id) => log().filter((p) => p.dancerId === id);
    const total = (id) => mine(id).reduce((a, p) => a + (Number(p.mins) || 0), 0);
    const petName = (dn) => (dn.shamrockName || "").trim() || "Shamrocky";
    let fedJust = false;

    function moodOf(id) {
      const days = mine(id).map((p) => p.date).sort();
      if (!days.length) return { m: "good", t: "Ready for its first practice" };
      const gap = dayDiff(days[days.length - 1], today());
      if (gap <= 0) return { m: "happy", t: "Happy and full 😊" };
      if (gap <= 2) return { m: "good", t: "Feeling good" };
      if (gap <= 6) return { m: "sleepy", t: "Getting a bit sleepy" };
      return { m: "nap", t: "Taking a nap. One practice wakes it up!" };
    }
    function info(id) {
      const mins = total(id), st = stageOf(mins), next = STAGES[st + 1];
      const last = STAGES.length - 1;
      const bonus = st === last ? Math.floor((mins - STAGES[last].at) / 600) : 0;
      const pct = next ? Math.round(((mins - STAGES[st].at) / (next.at - STAGES[st].at)) * 100) : 100;
      return { mins, st, next, pct, bonus };
    }

    // ---------- reminders (iPhone app only) ----------
    // If nobody has logged practice for 3 days, the shamrock sends one friendly hello at 5pm.
    // Just one: it stays quiet after that until the next practice. Off until a parent turns it on;
    // dn.shamrockRemind holds the day it was turned on.
    const N = window.PID_NATIVE || {};
    const REMIND_DAYS = 3, REMIND_HOUR = 17;
    const HELLOS = [
      (n, d) => [`${n} is getting peckish ☘️`, `A few minutes of ${d}'s dancing would make a lovely snack.`],
      (n, d) => [`Knock knock, it's ${n}! ☘️`, `Any jigs for me today? ${d}'s practice is my favourite food.`],
      (n, d) => [`${n} misses the music 🎶`, `Even 10 minutes of ${d}'s practice will perk up those leaves.`],
      (n, d) => [`${n}'s tummy is rumbling ☘️`, `Reels, jigs or drills, ${n} isn't fussy. Did ${d} practise? Log it here.`]
    ];
    function reminders() {
      const byDay = {};
      S().dancers.filter((dn) => dn.shamrockRemind).forEach((dn) => {
        // Count from the last practice, or from the day it was turned on if practice had already lapsed.
        const fed = mine(dn.id).map((p) => p.date).sort().pop();
        const last = fed && dayDiff(fed, dn.shamrockRemind) < REMIND_DAYS ? fed : dn.shamrockRemind;
        (byDay[last] = byDay[last] || []).push(dn);
      });
      return Object.keys(byDay).map((last) => {
        const at = new Date(last + "T00:00:00"); at.setDate(at.getDate() + REMIND_DAYS); at.setHours(REMIND_HOUR, 0, 0, 0);
        const dns = byDay[last], dn = dns[0];
        // Brothers and sisters due on the same day share one reminder.
        const [title, body] = dns.length > 1
          ? ["Your shamrocks are getting peckish ☘️", `${dns.slice(0, -1).map((d) => d.name).join(", ")} and ${dns[dns.length - 1].name} can feed them with a few minutes of practice.`]
          : HELLOS[Math.floor(at.getTime() / 864e5) % HELLOS.length](petName(dn), dn.name);
        return { at, title, body, open: "#/practice/" + dn.id };
      });
    }
    if (N.canRemind) {
      let timer;
      const sync = () => { clearTimeout(timer); timer = setTimeout(() => N.syncShamrock(reminders()), 300); };
      A.onSave(sync); sync();
    }
    const remindCard = (dn, name) => !N.canRemind ? "" : `<section class="card">
          <label class="toggle top" style="margin:0"><input type="checkbox" id="shRemind" ${dn.shamrockRemind ? "checked" : ""}><span><strong>🔔 Remind us to feed ${esc(name)}</strong><br><span class="small muted">One friendly hello if there's been no practice for 3 days.</span></span></label>
          <p class="small muted" id="shRemindOff" style="margin:8px 0 0" hidden>Notifications are off for Pocket Irish Dance. Turn them on in your iPhone Settings.</p>
        </section>`;
    function wireRemind(dn) {
      const box = document.getElementById("shRemind"); if (!box) return;
      const off = document.getElementById("shRemindOff");
      // Turned off later in iPhone Settings, or a backup restored on a new phone.
      if (box.checked) N.canNotify(false).then((ok) => { if (!ok) { box.checked = false; off.hidden = false; } }).catch(() => {});
      box.addEventListener("change", async () => {
        if (!box.checked) { delete dn.shamrockRemind; A.save(); A.toast("Reminders off"); return; }
        const ok = await N.canNotify(true).catch(() => false);
        off.hidden = ok;
        if (!ok) { box.checked = false; return; }
        dn.shamrockRemind = today(); A.save(); N.haptic();
        A.toast(`${petName(dn)} will say hello after 3 days without practice`);
      });
    }

    // Monday-first week of dates
    function thisWeek() {
      const d = new Date(today() + "T12:00:00"); const dow = (d.getDay() + 6) % 7;
      return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - dow + i); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); });
    }

    // The garden: each round of 8 stages under a heading. Rounds further than the next one are one locked line.
    const ROUNDS = [{ emoji: "☘️", title: "Green shamrock", from: 0, to: 20 }, { emoji: "💜", title: "Purple shamrock", from: 20, to: 40 }]
      .concat(LAND.map((L, r) => ({ emoji: L.emoji, title: L.title, from: 40 + r * 40, to: 80 + r * 40 })));
    function garden(cur) {
      const curRound = Math.floor(cur / ROUND);
      return ROUNDS.map((R, r) => {
        const head = `<h4 class="sh-round">${R.emoji} ${esc(R.title)} <span class="small muted">${R.from} to ${R.to} hours</span></h4>`;
        if (r > curRound + 1) return `<div class="locked sh-round-locked"><span class="sh-lock" aria-hidden="true">🔒</span><span class="small"><strong>${R.emoji} ${esc(R.title)}</strong><br>Starts at ${R.from} hours of practice</span></div>`;
        return head + STAGES.slice(r * ROUND, r * ROUND + ROUND).map((st, j) => {
          const i = r * ROUND + j;
          return `<div class="${i <= cur ? "got" : "locked"}">${i <= cur ? art(i, "good", { uid: "g" + i, small: true }) : `<span class="sh-lock" aria-hidden="true">🔒</span>`}<span class="small"><strong>${esc(st.name)}</strong><br>${i <= cur ? esc(st.line) : esc(hm(st.at)) + " of practice"}</span></div>`;
        }).join("");
      }).join("");
    }

    function screen(parts) {
      const s = S();
      if (!s.dancers.length) {
        return { title: "Feed your shamrock", tab: "scores", back: true, html: `
          <section class="card sh-card">${art(0, "good", { uid: "e" })}<h2 style="margin:4px 0">Grow a shamrock by practising</h2>
          <p class="muted">Every minute of practice feeds your dancer's shamrock. Watch it grow from a seed to a golden champion.</p>
          <a class="btn block" href="#/dancer/new">Add your dancer to start</a></section>` };
      }
      const dn = s.dancers.find((d) => d.id === parts[1]) || s.dancers[0];
      const I = info(dn.id), md = moodOf(dn.id), name = petName(dn);
      const wk = thisWeek(), td = today();
      const wkMins = (d) => mine(dn.id).filter((p) => p.date === d).reduce((a, p) => a + (Number(p.mins) || 0), 0);
      const wkDays = wk.filter((d) => wkMins(d) > 0).length, wkTotal = wk.reduce((a, d) => a + wkMins(d), 0);
      const recent = mine(dn.id).slice().sort((a, b) => (b.date + b.id).localeCompare(a.date + a.id)).slice(0, 8);
      const fed = fedJust; fedJust = false;
      return {
        title: "Feed your shamrock", tab: "scores", back: true,
        html: `
        ${s.dancers.length > 1 ? `<nav class="kid-switch" aria-label="Your dancers">${s.dancers.map((d) => `<a href="#/practice/${d.id}" class="${d.id === dn.id ? "on" : ""}">${esc(d.name)}</a>`).join("")}</nav>` : ""}
        <section class="card sh-card${fed ? " fed" : ""}">
          ${A.ext.avatarArt && dn.avatar ? `<div class="sh-duo"><a class="sh-av" href="#/avatar/${dn.id}" aria-label="${esc(dn.name)}'s avatar">${A.ext.avatarArt(dn, { uid: "sp" })}</a>${art(I.st, md.m, { uid: "m", bonus: I.bonus, label: `${name}, ${STAGES[I.st].name}, ${md.t}` })}</div>` : art(I.st, md.m, { uid: "m", bonus: I.bonus, label: `${name}, ${STAGES[I.st].name}, ${md.t}` })}
          <h2 class="sh-name">${esc(name)} <button type="button" class="btn plain sm" data-sh-rename aria-label="Rename the shamrock">✏️</button></h2>
          <p class="sh-mood">${esc(md.t)}</p>
          <p class="small muted" style="margin:2px 0 10px">${esc(dn.name)}'s shamrock · <strong>${esc(STAGES[I.st].name)}</strong> (stage ${I.st + 1} of ${STAGES.length})</p>
          <div class="sh-bar" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${I.pct}"><span style="width:${I.pct}%"></span></div>
          <p class="small muted" style="margin:6px 0 0">${I.next ? `${esc(hm(I.next.at - I.mins))} more practice to <strong>${esc(I.next.name)}</strong>` : `Fully grown! Every 10 more hours adds a sparkle ✨`}</p>
        </section>

        <form class="card sh-feed" id="shFeed">
          <h3 style="margin:0 0 2px">Feed ${esc(name)} ☘️</h3>
          <p class="small muted" style="margin:0 0 10px">How long did ${esc(dn.name)} practise?</p>
          <div class="sh-opts">${MINS.map((m) => `<label><input type="radio" name="mins" value="${m}" ${m === 20 ? "checked" : ""}><span>${m} min</span></label>`).join("")}
            <label class="sh-other"><input type="radio" name="mins" value="other"><span>Other</span></label></div>
          <label class="field sh-other-field" hidden><span>Minutes</span><input type="number" name="otherMins" min="1" max="300" inputmode="numeric" placeholder="e.g. 25"></label>
          <p class="small muted" style="margin:12px 0 6px">What did they work on? (optional)</p>
          <div class="sh-opts small-opts">${WHAT.map((w) => `<label><input type="checkbox" name="what" value="${esc(w)}"><span>${esc(w)}</span></label>`).join("")}</div>
          <label class="field" style="margin-top:12px"><span>When</span><input type="date" name="date" value="${td}" max="${td}"></label>
          <button class="btn block" style="margin-top:12px">Feed the shamrock 💧</button>
        </form>

        ${remindCard(dn, name)}

        <section class="card">
          <div class="row between"><h3 style="margin:0">This week</h3><span class="small muted">${wkDays} day${wkDays === 1 ? "" : "s"} · ${esc(hm(wkTotal))}</span></div>
          <div class="sh-week">${wk.map((d) => { const m = wkMins(d); return `<div class="${m ? "on" : ""}${d === td ? " today" : ""}"><span class="dot">${m ? "☘️" : ""}</span><span class="small">${new Date(d + "T12:00:00").toLocaleDateString(undefined, { weekday: "narrow" })}</span></div>`; }).join("")}</div>
          <p class="small muted" style="margin:8px 0 0">All time: <strong>${esc(hm(I.mins))}</strong> of practice</p>
        </section>

        <section class="card">
          <h3 style="margin:0 0 8px">Shamrock garden</h3>
          <div class="sh-garden">${garden(I.st)}</div>
        </section>

        ${recent.length ? `<section class="card"><h3 style="margin:0 0 6px">Recent practice</h3>
          ${recent.map((p) => `<div class="dance-row"><span class="name">${esc(A.fmtDate(p.date))} · <strong>${esc(hm(p.mins))}</strong>${p.what && p.what.length ? `<br><span class="small muted">${esc(p.what.join(", "))}</span>` : ""}</span><button type="button" class="btn plain sm" data-sh-del="${esc(p.id)}" aria-label="Delete this practice">✕</button></div>`).join("")}</section>` : ""}

        <p class="small muted center" style="margin:14px 8px">${esc(name)} never wilts. If it's been a while, it just naps until the next practice. Practice is saved only on this phone.</p>`,
        after() {
          wireRemind(dn);
          const f = document.getElementById("shFeed");
          const other = f.querySelector(".sh-other-field");
          f.addEventListener("change", () => { other.hidden = f.mins.value !== "other"; if (!other.hidden) f.otherMins.focus(); });
          f.addEventListener("submit", (e) => {
            e.preventDefault();
            const mins = f.mins.value === "other" ? parseInt(f.otherMins.value, 10) : parseInt(f.mins.value, 10);
            if (!(mins > 0 && mins <= 300)) { A.toast("How many minutes? (1 to 300)"); return; }
            const date = /^\d{4}-\d{2}-\d{2}$/.test(f.date.value) && f.date.value <= today() ? f.date.value : today();
            const what = Array.from(f.querySelectorAll('input[name="what"]:checked')).map((x) => x.value);
            const before = stageOf(total(dn.id));
            log().push({ id: Date.now().toString(36) + Math.random().toString(36).slice(2, 6), dancerId: dn.id, date, mins, what });
            A.save();
            const after = stageOf(total(dn.id));
            fedJust = true; A.rerender();
            if (after > before && window.PID_CELEBRATE) {
              setTimeout(() => window.PID_CELEBRATE(`${name} grew!`, `Now a ${STAGES[after].name}. ${STAGES[after].line}`, { shamrocks: true }), 700);
            } else {
              A.toast(`Yum! +${hm(mins)} for ${name} ☘️`);
              if (window.PID_POP) setTimeout(() => window.PID_POP("practice", "", dn.id), 2400);
            }
          });
        }
      };
    }

    document.getElementById("app").addEventListener("click", (e) => {
      const t = e.target.closest("[data-sh-del], [data-sh-rename]"); if (!t) return;
      const s = S();
      if (t.dataset.shDel) {
        if (!confirm("Delete this practice?")) return;
        const all = log(); const at = all.findIndex((p) => p.id === t.dataset.shDel); const gone = all[at];
        s.practice = all.filter((p) => p.id !== t.dataset.shDel); A.save(); A.rerender();
        if (gone && A.undoToast) A.undoToast("Practice deleted", () => { s.practice = log().slice(); s.practice.splice(at, 0, gone); A.save(); A.rerender(); });
        return;
      }
      if (t.dataset.shRename !== undefined) {
        const id = (location.hash.split("/")[2] || "");
        const dn = s.dancers.find((d) => d.id === id) || s.dancers[0]; if (!dn) return;
        const n = prompt("Give the shamrock a name", petName(dn));
        if (n == null) return;
        dn.shamrockName = n.trim().slice(0, 24); A.save(); A.rerender();
      }
    });

    A.ext.practice = screen;
    // A small card for the home screen and the dancer page.
    A.ext.shamrockTile = function (dn) {
      const s = S(); dn = dn || s.dancers[0];
      if (!dn) return `<a class="tile wide sh-tile" href="#/practice">${art(0, "good", { uid: "t", small: true })}<span><strong>Feed your shamrock</strong><span>Practice makes it grow</span></span></a>`;
      const I = info(dn.id), md = moodOf(dn.id);
      return `<a class="tile wide sh-tile" href="#/practice/${dn.id}">${art(I.st, md.m, { uid: "t", small: true, bonus: I.bonus })}<span><strong>Feed ${esc(petName(dn))}</strong><span>${esc(STAGES[I.st].name)} · ${esc(md.t)}</span></span></a>`;
    };
    A.ext.forgetPractice = (id) => { const s = S(); s.practice = log().filter((p) => p.dancerId !== id); };
  };
  window.PID_SHAMROCK.STAGES = STAGES; // for tests
})();
