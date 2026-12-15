/* Wig upgrade: competition wigs for the dancer's avatar (a one-time $2 purchase in the iPhone app, pay.js).
   Five kinds, from what dancers wear today (Shannon, Dec 3):
     single bun wig, double bun wig, full wig with traditional tight curls,
     full wig with loose curls, and a short full wig (bob).
   Bun wigs and the bob come in tight or loose curls; full wigs come medium or long.
   Generic style names only, no brand or product names.
   Shape, from Shannon's reference photos: the dancer's own hair is brushed up smooth from the
   hairline into a rounded poof, with the headband or tiara across it. A bun wig sits on top as a
   tall rounded mound of curls (no curls sticking out at the sides). A full wig is one rounded mass
   of curls from the crown, falling close around the face and down past the shoulders.
   Unlocked by buying "wigs" (pay.js); the boutique preview switch unlocks it for testing. */
(function () {
  const TYPES = [
    { id: "w-single", name: "Single bun wig", curl: true },
    { id: "w-double", name: "Double bun wig", curl: true },
    { id: "w-tight", name: "Full wig, tight curls", len: true },
    { id: "w-loose", name: "Full wig, loose curls", len: true },
    { id: "w-bob", name: "Short full wig (bob)", curl: true }
  ];
  const CURLS = [{ id: "tight", name: "Tight ringlets" }, { id: "loose", name: "Loose curls" }];
  const LENGTHS = [{ id: "medium", name: "Medium" }, { id: "long", name: "Long" }];
  const isWig = (id) => typeof id === "string" && id.startsWith("w-");
  const F = (n) => (Math.round(n * 10) / 10).toString();
  function rng(seed) { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); }
  const looseOf = (av) => av.hair === "w-loose" || (av.wigCurl === "loose" && av.hair !== "w-tight");

  function defs(u, c, cd, cl) {
    return `<radialGradient id="${u}wm" cx=".45" cy=".3" r=".8"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${cd}"/></radialGradient>
      <linearGradient id="${u}wp" x1="0" y1="1" x2="0" y2="0"><stop offset="0" stop-color="${cd}"/><stop offset=".55" stop-color="${c}"/><stop offset="1" stop-color="${cl}"/></linearGradient>`;
  }

  // One curl: a spiral loop of hair, with a dark edge under it and a shine along the top.
  function loop(x, y, r, rot, g, squash) {
    const pts = [], turns = 1.55, n = 16;
    for (let i = 0; i <= n; i++) {
      const t = i / n, a = rot + t * turns * Math.PI * 2, rr = r * (1 - 0.5 * t);
      pts.push([x + Math.cos(a) * rr, y + Math.sin(a) * rr * squash]);
    }
    let d = `M${F(pts[0][0])} ${F(pts[0][1])}`;
    for (let i = 1; i < pts.length - 1; i++) { const mx = (pts[i][0] + pts[i + 1][0]) / 2, my = (pts[i][1] + pts[i + 1][1]) / 2; d += `Q${F(pts[i][0])} ${F(pts[i][1])} ${F(mx)} ${F(my)}`; }
    let h = `M${F(pts[1][0])} ${F(pts[1][1])}`;
    for (let i = 2; i < 7; i++) h += `L${F(pts[i][0])} ${F(pts[i][1])}`;
    const w = r * 0.3;
    return `<path d="${d}" stroke="${g.cd}" stroke-width="${F(w * 1.8)}" fill="none" stroke-linecap="round" opacity=".75"/><path d="${d}" stroke="${g.c}" stroke-width="${F(w)}" fill="none" stroke-linecap="round"/><path d="${h}" stroke="${g.cl}" stroke-width="${F(Math.max(0.45, w * 0.45))}" fill="none" stroke-linecap="round" opacity=".9"/>`;
  }

  // Fill a region with curls, top rows first so lower curls fall over the ones above.
  // tight: small curls stacked into hanging ringlets; loose: bigger, rounder loops.
  function curlMass(inside, box, r, loose, g, seed, ringlets) {
    const rnd = rng(seed), items = [];
    const sx = r * (loose ? 1.25 : 1.2), sy = r * (ringlets ? (loose ? 0.95 : 0.75) : 1.05);
    for (let y = box[1]; y <= box[3]; y += sy) {
      for (let x = box[0], k = 0; x <= box[2]; x += sx, k++) {
        const xx = x + (ringlets ? Math.sin(y * 0.3 + k) * r * 0.15 : (rnd() - 0.5) * r * 0.7) + (Math.round(y / sy) % 2 ? sx / 2 : 0);
        const yy = y + (rnd() - 0.5) * r * 0.5;
        if (inside(xx, yy)) items.push([yy, xx, r * (0.82 + rnd() * 0.32), rnd() * 6.28]);
      }
    }
    items.sort((a, b) => a[0] - b[0]);
    return items.map(([y, x, rr, a]) => loop(x, y, rr, a, g, ringlets ? (loose ? 0.8 : 0.62) : 0.85)).join("");
  }

  // A filled outline traced from an inside test, for the shaded base under the curls.
  function outline(inside, cx, cy, maxR) {
    let d = "";
    for (let i = 0; i < 72; i++) {
      const a = (i / 72) * Math.PI * 2; let lo = 0, hi = maxR;
      for (let k = 0; k < 18; k++) { const m = (lo + hi) / 2; if (inside(cx + Math.cos(a) * m, cy + Math.sin(a) * m)) lo = m; else hi = m; }
      d += `${i ? "L" : "M"}${F(cx + Math.cos(a) * lo)} ${F(cy + Math.sin(a) * lo)}`;
    }
    return d + "Z";
  }

  // The dancer's own hair brushed up smooth into a rounded poof, with fine strands.
  function poof(g, h) {
    const { cy, hr } = g, top = cy - hr * h;
    const d = `M${F(100 - hr * 0.97)} ${F(cy - hr * 0.05)}C${F(100 - hr * 1.04)} ${F(cy - hr * 0.75)} ${F(100 - hr * 0.8)} ${F(top + hr * 0.02)} 100 ${F(top)}C${F(100 + hr * 0.8)} ${F(top + hr * 0.02)} ${F(100 + hr * 1.04)} ${F(cy - hr * 0.75)} ${F(100 + hr * 0.97)} ${F(cy - hr * 0.05)}C${F(100 + hr * 0.9)} ${F(cy - hr * 0.42)} ${F(100 + hr * 0.55)} ${F(cy - hr * 0.68)} 100 ${F(cy - hr * 0.7)}C${F(100 - hr * 0.55)} ${F(cy - hr * 0.68)} ${F(100 - hr * 0.9)} ${F(cy - hr * 0.42)} ${F(100 - hr * 0.97)} ${F(cy - hr * 0.05)}Z`;
    let s = `<path d="${d}" fill="url(#${g.u}wp)" stroke="${g.cd}" stroke-width=".9"/>`;
    // Brushed strands rising from the hairline to the top.
    [-0.85, -0.62, -0.4, -0.18, 0.05, 0.27, 0.5, 0.72].forEach((f, i) => {
      const x0 = 100 + f * hr * 0.98, y0 = cy - hr * (0.7 - 0.62 * f * f) - hr * 0.04;
      s += `<path d="M${F(x0)} ${F(y0)}Q${F(100 + f * hr * 0.75)} ${F(cy - hr * 0.95)} ${F(100 + f * hr * 0.25)} ${F(top + hr * 0.05)}" stroke="${i % 2 ? g.cl : g.cd}" stroke-width=".7" fill="none" opacity="${i % 2 ? 0.7 : 0.45}"/>`;
    });
    return s;
  }

  // Shapes. Bun: a rounded mound, a little narrower where it sits on the poof.
  function bunShape(av, g) {
    const { cy, hr } = g, dbl = av.hair === "w-double";
    const bx = 100, by = cy - hr * (dbl ? 1.78 : 1.6), rx = hr * (dbl ? 0.95 : 0.74), ry = hr * (dbl ? 0.78 : 0.56);
    return { bx, by, rx, ry, inside: (x, y) => { const t = (y - by) / ry, w = rx * (1 - 0.22 * Math.max(0, t)); return ((x - bx) / w) ** 2 + t * t <= 1; } };
  }
  // Full wig and bob: one rounded mass from the crown, close around the head and down past the shoulders.
  function fullShape(av, g) {
    const { cy, hr, shY } = g, bob = av.hair === "w-bob";
    const bottom = bob ? cy + hr * 1.2 : av.wigLen === "long" ? shY + hr * 1.75 : shY + hr * 0.7;
    const top = cy - hr * 1.55, W = hr * (bob ? 1.42 : 1.36);
    const inside = (x, y) => {
      const dx = Math.abs(x - 100);
      if (y < cy - hr * 0.5) { const t = (y - (cy - hr * 0.5)) / (cy - hr * 0.5 - top); return dx <= W * Math.sqrt(Math.max(0, 1 - t * t)); }
      if (y > bottom) return false;
      let w = W - (y - (cy - hr * 0.5)) / (bottom - cy + hr * 0.5) * hr * 0.12;
      const e = bottom - hr * 0.55; if (y > e) w *= Math.sqrt(Math.max(0, 1 - ((y - e) / (hr * 0.55)) ** 2));
      return dx <= w;
    };
    return { top, bottom, W, inside };
  }

  function back(av, g) {
    const loose = looseOf(av), { hr } = g;
    if (av.hair === "w-tight" || av.hair === "w-loose" || av.hair === "w-bob") {
      const S = fullShape(av, g), r = hr * (loose ? 0.17 : 0.12);
      return `<path d="${outline(S.inside, 100, (S.top + S.bottom) / 2, (S.bottom - S.top))}" fill="url(#${g.u}wm)"/>` +
        curlMass(S.inside, [100 - S.W, S.top + r * 0.6, 100 + S.W, S.bottom - r * 0.5], r, loose, g, 7, true);
    }
    return "";
  }
  function front(av, g) {
    const loose = looseOf(av), { cy, hr } = g;
    if (av.hair === "w-single" || av.hair === "w-double") {
      const B = bunShape(av, g), r = hr * (loose ? 0.16 : 0.115);
      return poof(g, 1.5) + `<path d="${outline(B.inside, B.bx, B.by, B.rx + B.ry)}" fill="url(#${g.u}wm)"/>` +
        curlMass(B.inside, [B.bx - B.rx, B.by - B.ry + r * 0.5, B.bx + B.rx, B.by + B.ry - r * 0.3], r, loose, g, 3, false);
    }
    if (av.hair === "w-tight" || av.hair === "w-loose" || av.hair === "w-bob") {
      // Curls framing the face fall in front of the ears and shoulders, never over the face.
      const S = fullShape(av, g), r = hr * (loose ? 0.17 : 0.12);
      const face = (y) => (Math.abs(y - cy) < hr ? hr * 0.94 * Math.sqrt(1 - ((y - cy) / hr) ** 2) : 0);
      const side = (x, y) => y > cy - hr * 0.3 && S.inside(x, y) && Math.abs(x - 100) - r * 1.1 > Math.max(face(y), hr * 0.86) && Math.abs(x - 100) < S.W - r * 0.2;
      return poof(g, 1.3) + curlMass(side, [100 - S.W, cy - hr * 0.3, 100 + S.W, S.bottom - r * 0.6], r, loose, g, 13, true);
    }
    return "";
  }
  // The highest point of the wig, so the avatar can make room above the head.
  function top(av, g) {
    if (av.hair === "w-single" || av.hair === "w-double") { const B = bunShape(av, g); return B.by - B.ry - g.hr * 0.15; }
    if (isWig(av.hair)) return fullShape(av, g).top - g.hr * 0.1;
    return 0;
  }
  window.PID_WIGS = { TYPES, CURLS, LENGTHS, isWig, defs, back, front, top };
})();
