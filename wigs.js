/* Wig upgrade: detailed competition wigs for the dancer's avatar (a one-time paid unlock later).
   Five kinds, from what dancers wear today (Shannon, Dec 3):
     single bun wig, double bun wig, full wig with traditional tight curls,
     full wig with loose curls, and a short full wig (bob).
   Bun wigs and the bob come in tight or loose curls; full wigs come medium or long.
   Generic style names only, no brand or product names.
   Locked with the dress boutique's preview switch until payments exist. */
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

  // Colours for the wig's shading, from the chosen hair colour.
  function defs(u, c, cd, cl) {
    return `<radialGradient id="${u}wc" cx=".38" cy=".3" r=".75"><stop offset="0" stop-color="${cl}"/><stop offset=".45" stop-color="${c}"/><stop offset="1" stop-color="${cd}"/></radialGradient>
      <radialGradient id="${u}wm" cx=".5" cy=".35" r=".7"><stop offset="0" stop-color="${c}"/><stop offset="1" stop-color="${cd}"/></radialGradient>`;
  }

  // One coil of a ringlet: a tilted oval with shading, a shadow under it and a shine on top.
  function coil(x, y, r, ang, flat, g) {
    const ry = r * flat;
    return `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(ang)})"><ellipse rx="${F(r)}" ry="${F(ry)}" fill="url(#${g.u}wc)" stroke="${g.cd}" stroke-width=".7"/>` +
      `<path d="M${F(-r * 0.85)} ${F(ry * 0.15)}Q0 ${F(ry * 1.25)} ${F(r * 0.85)} ${F(ry * 0.15)}" stroke="${g.cd}" stroke-width="${F(Math.max(0.6, r * 0.16))}" fill="none" opacity=".55" stroke-linecap="round"/>` +
      `<path d="M${F(-r * 0.55)} ${F(-ry * 0.35)}Q${F(-r * 0.05)} ${F(-ry * 0.85)} ${F(r * 0.45)} ${F(-ry * 0.45)}" stroke="${g.cl}" stroke-width="${F(Math.max(0.5, r * 0.13))}" fill="none" opacity=".85" stroke-linecap="round"/></g>`;
  }

  // A hanging ringlet: coils stacked down a gentle sway, thinning towards the end, with a curled tip.
  function ringlet(x, top, len, r, loose, g, seed) {
    const rnd = rng(seed);
    const step = r * (loose ? 1.18 : 0.88), n = Math.max(2, Math.round(len / step));
    const flat = loose ? 0.5 : 0.62, tilt = loose ? 26 : 14, sway = r * (loose ? 0.55 : 0.18), ph = rnd() * 6;
    let back = `M${F(x)} ${F(top)}`, s = "";
    const pts = [];
    for (let k = 0; k < n; k++) {
      const t = k / n, rr = r * (1 - 0.28 * t);
      const xx = x + Math.sin(ph + k * (loose ? 0.8 : 1.1)) * sway, yy = top + k * step;
      pts.push([xx, yy, rr, (k % 2 ? 1 : -1) * tilt + (rnd() - 0.5) * 8]);
      back += `L${F(xx)} ${F(yy)}`;
    }
    // A soft dark core behind the coils gives the ringlet depth.
    s += `<path d="${back}" stroke="${g.cd}" stroke-width="${F(r * 1.5)}" stroke-linecap="round" stroke-linejoin="round" fill="none" opacity=".55"/>`;
    pts.forEach(([xx, yy, rr, a]) => { s += coil(xx, yy, rr, a, flat, g); });
    const [lx, ly, lr] = pts[pts.length - 1];
    s += `<path d="M${F(lx)} ${F(ly + lr * 0.4)}q${F(lr * 0.5)} ${F(lr * 0.9)} ${F(-lr * 0.1)} ${F(lr * 1.5)}" stroke="${g.c}" stroke-width="${F(lr * 0.45)}" fill="none" stroke-linecap="round"/>`;
    return s;
  }

  // A mass of curls packed into a dome: the bun, or the crown of a full wig.
  function dome(cx, cy, rx, ry, r, loose, g, seed) {
    const rnd = rng(seed), items = [];
    const rows = Math.max(3, Math.round((ry * 2) / (r * 1.05)));
    for (let i = 0; i < rows; i++) {
      const fy = -1 + (2 * (i + 0.5)) / rows, w = Math.sqrt(Math.max(0, 1 - fy * fy));
      const cols = Math.max(1, Math.round((rx * 2 * w) / (r * (loose ? 1.35 : 1.15))));
      for (let j = 0; j < cols; j++) {
        const fx = cols === 1 ? 0 : -1 + (2 * (j + 0.5)) / cols;
        const x = cx + fx * rx * w + (rnd() - 0.5) * r * 0.5, y = cy + fy * ry + (rnd() - 0.5) * r * 0.4;
        items.push([y, x, r * (0.85 + rnd() * 0.3), (rnd() - 0.5) * (loose ? 70 : 40)]);
      }
    }
    items.sort((a, b) => a[0] - b[0]);
    let s = `<ellipse cx="${F(cx)}" cy="${F(cy)}" rx="${F(rx * 1.02)}" ry="${F(ry * 1.02)}" fill="url(#${g.u}wm)"/>`;
    items.forEach(([y, x, rr, a]) => { s += coil(x, y, rr, a, loose ? 0.55 : 0.66, g); });
    return s;
  }

  // g: { u, cy, hr, shY, c, cd, cl }. The back layer is drawn behind the head, the front layer over it.
  function back(av, g) {
    const { cy, hr, shY } = g, loose = av.hair === "w-loose" || (av.wigCurl === "loose" && av.hair !== "w-tight");
    if (av.hair === "w-tight" || av.hair === "w-loose") {
      const bottom = av.wigLen === "long" ? shY + hr * 1.7 : shY + hr * 0.55, r = hr * (loose ? 0.15 : 0.105);
      let s = `<path d="M${F(100 - hr * 1.0)} ${F(cy - hr * 0.85)}Q${F(100 - hr * 1.55)} ${F(cy)} ${F(100 - hr * 1.42)} ${F(bottom - r * 3)}L${F(100 + hr * 1.42)} ${F(bottom - r * 3)}Q${F(100 + hr * 1.55)} ${F(cy)} ${F(100 + hr * 1.0)} ${F(cy - hr * 0.85)}Q100 ${F(cy - hr * 1.35)} ${F(100 - hr * 1.0)} ${F(cy - hr * 0.85)}Z" fill="${g.cd}" opacity=".9"/>`;
      const xs = []; for (let x = -1.42; x <= 1.43; x += loose ? 0.27 : 0.2) xs.push(x);
      xs.forEach((fx, i) => { const top = cy - hr * 0.55 + Math.abs(fx) * hr * 0.2; s += ringlet(100 + fx * hr, top, bottom - top, r, loose, g, 31 + i * 5); });
      return s;
    }
    if (av.hair === "w-double" || av.hair === "w-single") {
      // Bun wigs: a few curls fall behind the ears at the sides, never over the face.
      const r = hr * (loose ? 0.14 : 0.1), dbl = av.hair === "w-double";
      const xs = dbl ? [-1.12, -0.94, 0.94, 1.12] : [-0.98, 0.98];
      return xs.map((fx, i) => ringlet(100 + fx * hr, cy - hr * 0.75, hr * (dbl ? 1.0 : 0.7) * (Math.abs(fx) > 1 ? 0.85 : 1), r, loose, g, 41 + i * 6)).join("");
    }
    if (av.hair === "w-bob") {
      const r = hr * (loose ? 0.14 : 0.1), bottom = cy + hr * 1.18;
      let s = "";
      [-1.38, -1.15, -0.92, 0.92, 1.15, 1.38].forEach((fx, i) => { const top = cy - hr * 0.5; s += ringlet(100 + fx * hr, top, bottom - top - Math.abs(Math.abs(fx) - 1.15) * hr * 0.3, r, loose, g, 51 + i * 3); });
      return s;
    }
    return "";
  }
  function front(av, g) {
    const { cy, hr } = g, loose = av.hair === "w-loose" || (av.wigCurl === "loose" && av.hair !== "w-tight");
    switch (av.hair) {
      case "w-single": {
        const r = hr * (loose ? 0.15 : 0.11);
        return dome(100, cy - hr * 1.08, hr * 0.56, hr * 0.38, r, loose, g, 3);
      }
      case "w-double": {
        const r = hr * (loose ? 0.15 : 0.11);
        return dome(100, cy - hr * 1.14, hr * 0.9, hr * 0.56, r, loose, g, 5);
      }
      case "w-tight": case "w-loose": {
        const r = hr * (loose ? 0.15 : 0.105), bottom = av.wigLen === "long" ? g.shY + hr * 1.7 : g.shY + hr * 0.55;
        let s = dome(100, cy - hr * 1.02, hr * 1.02, hr * 0.5, r, loose, g, 7);
        // Ringlets that fall in front of the shoulders, either side of the face.
        [-1.32, -1.08, 1.08, 1.32].forEach((fx, i) => { const top = cy - hr * 0.25; s += ringlet(100 + fx * hr, top, (bottom - top) * (Math.abs(fx) > 1.2 ? 0.92 : 0.8), r, loose, g, 71 + i * 9); });
        return s;
      }
      case "w-bob": {
        const r = hr * (loose ? 0.14 : 0.1);
        let s = dome(100, cy - hr * 1.0, hr * 0.98, hr * 0.46, r, loose, g, 9);
        [-1.1, 1.1].forEach((fx, i) => { s += ringlet(100 + fx * hr, cy - hr * 0.3, hr * 1.25, r, loose, g, 91 + i * 4); });
        return s;
      }
      default: return "";
    }
  }
  window.PID_WIGS = { TYPES, CURLS, LENGTHS, isWig, defs, back, front };
})();
