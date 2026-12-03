/* Pocket Irish Dance: the dress studio's design sheet.
   Draws a studio design (studio.js) large and realistic, like a dressmaker's sketch on a dress form:
   shaded velvet and satin, metallic piping, pleated drapes, faceted pear and marquise stones.
   Shape follows today's solo dresses: a long fitted bodice to a dropped V at the hip and a very
   short, stiff skirt that flares out almost flat. The cartoon avatar (avatar.js) is separate. */
(function () {
  "use strict";
  const F = (n) => (Math.round(n * 10) / 10).toString();
  const P = (p) => F(p[0]) + " " + F(p[1]);
  const NUDE = "#e9cdb6";

  // ---------- curves: a start point and L / Q / C segments, so stones can be spaced along them ----------
  const cv = (p0, ...segs) => ({ p0, segs });
  const cD = (c) => "M" + P(c.p0) + c.segs.map((g) => g[0] + g.slice(1).map(P).join(" ")).join("");
  function bez(a, g, t) {
    const m = 1 - t;
    if (g[0] === "L") return [a[0] + (g[1][0] - a[0]) * t, a[1] + (g[1][1] - a[1]) * t];
    if (g[0] === "Q") return [0, 1].map((i) => m * m * a[i] + 2 * m * t * g[1][i] + t * t * g[2][i]);
    return [0, 1].map((i) => m * m * m * a[i] + 3 * m * m * t * g[1][i] + 3 * m * t * t * g[2][i] + t * t * t * g[3][i]);
  }
  function dense(c) { const out = [c.p0]; let a = c.p0; c.segs.forEach((g) => { for (let k = 1; k <= 24; k++) out.push(bez(a, g, k / 24)); a = g[g.length - 1]; }); return out; }
  // Points every `step` along a curve, with the direction of travel in degrees.
  function even(c, step, from, to) {
    const pts = dense(c), L = [0];
    for (let i = 1; i < pts.length; i++) L.push(L[i - 1] + Math.hypot(pts[i][0] - pts[i - 1][0], pts[i][1] - pts[i - 1][1]));
    const tot = L[L.length - 1], a = (from || 0) * tot, b = (to == null ? 1 : to) * tot, out = [];
    let j = 1;
    for (let s = a; s <= b + 0.01; s += step) {
      while (j < L.length - 1 && L[j] < s) j++;
      const k = (s - L[j - 1]) / ((L[j] - L[j - 1]) || 1), p = pts[j - 1], q = pts[j];
      out.push([p[0] + (q[0] - p[0]) * k, p[1] + (q[1] - p[1]) * k, (Math.atan2(q[1] - p[1], q[0] - p[0]) * 180) / Math.PI]);
    }
    return out;
  }
  const mir = (c) => ({ p0: [600 - c.p0[0], c.p0[1]], segs: c.segs.map((g) => [g[0]].concat(g.slice(1).map((p) => [600 - p[0], p[1]]))) });
  const rng = (seed) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

  function draw(design, o) {
    const S = window.PID_STUDIO, X = S._, { shade, mix, lum } = X;
    o = o || {};
    const d = S.full(design), C = d.c, u = (o.uid || "sh") + "_", lite = !!o.lite;
    const R = rng(7);
    const defs = [];
    const id = (n) => u + n;
    const url = (n) => `url(#${u}${n})`;

    // ---------- shared defs ----------
    const metal = (n, c) => defs.push(`<linearGradient id="${id(n)}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${shade(c, 0.8)}"/><stop offset=".35" stop-color="${shade(c, 0.35)}"/><stop offset=".7" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, -0.5)}"/></linearGradient>`);
    metal("m", C.trim);
    const cr = C.crystal;
    const stoneGrad = (n, stops) => defs.push(`<linearGradient id="${id(n)}" x1="0" y1="0" x2="1" y2="1">${stops.map((c, i) => `<stop offset="${(i / (stops.length - 1)).toFixed(2)}" stop-color="${c}"/>`).join("")}</linearGradient>`);
    if (d.stone === "ab") stoneGrad("s1", ["#ffffff", mix(cr, "#d9fff4", 0.7), mix(cr, "#ffd6f1", 0.7), mix(cr, "#cfd9ff", 0.7), mix(cr, "#fff3c9", 0.7), shade(mix(cr, "#8fa6b8", 0.6), -0.1)]);
    else if (d.stone === "tinted") stoneGrad("s1", [shade(cr, 0.85), shade(cr, 0.35), cr, shade(cr, -0.3), shade(cr, -0.6)]);
    else stoneGrad("s1", ["#ffffff", mix(cr, "#f4f8fc", 0.8), mix(cr, "#dfe7ee", 0.75), mix(cr, "#aebbc7", 0.7), "#5f6b76"]);
    const acc = d.stone === "tinted" ? shade(cr, -0.2) : lum(C.bodice) < 0.5 ? mix(C.bodice, "#9fe8dc", 0.55) : mix(C.panel, "#ffffff", 0.2);
    stoneGrad("s2", [shade(acc, 0.85), shade(acc, 0.35), acc, shade(acc, -0.45), shade(acc, -0.7)]);
    stoneGrad("s3", [shade(C.lining, 0.85), shade(C.lining, 0.35), C.lining, shade(C.lining, -0.45)]);
    defs.push(`<radialGradient id="${id("pearl")}" cx=".35" cy=".3" r=".8"><stop offset="0" stop-color="#fff"/><stop offset=".5" stop-color="#f4efe6"/><stop offset=".85" stop-color="#cfc6b8"/><stop offset="1" stop-color="#9c9284"/></radialGradient>`);
    defs.push(`<linearGradient id="${id("linen")}" x1="0" x2="1"><stop offset="0" stop-color="#b9a98f"/><stop offset=".35" stop-color="#e9dfcd"/><stop offset=".6" stop-color="#f3ebdc"/><stop offset="1" stop-color="#a8977c"/></linearGradient>`);
    defs.push(`<linearGradient id="${id("fade")}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".26"/><stop offset=".25" stop-color="#000" stop-opacity="0"/><stop offset=".8" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>`);
    defs.push(`<linearGradient id="${id("side")}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".2" stop-color="#000" stop-opacity=".08"/><stop offset=".45" stop-color="#fff" stop-opacity=".08"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>`);
    defs.push(`<radialGradient id="${id("shadow")}" cx=".5" cy=".5" r=".5"><stop offset="0" stop-color="#5a4a3a" stop-opacity=".35"/><stop offset="1" stop-color="#5a4a3a" stop-opacity="0"/></radialGradient>`);
    if (!lite) {
      defs.push(`<filter id="${id("nap")}" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency=".9" numOctaves="2" seed="3"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  0 0 0 .5 -.12"/><feComposite in2="SourceGraphic" operator="in"/></filter>`);
      defs.push(`<filter id="${id("b6")}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter><filter id="${id("b2")}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="2"/></filter>`);
      defs.push(`<filter id="${id("drop")}" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur in="SourceAlpha" stdDeviation="1.1"/><feOffset dy="1.2"/><feComponentTransfer><feFuncA type="linear" slope=".5"/></feComponentTransfer><feMerge><feMergeNode/><feMergeNode in="SourceGraphic"/></feMerge></filter>`);
    }
    const blur = (n) => (lite ? "" : ` filter="url(#${u}b${n})"`);

    // ---------- fabrics ----------
    let fabN = 0;
    function fab(kind, c, c2) {
      const n = "f" + fabN++, L = shade(c, 0.3), D = shade(c, -0.45);
      const dark = lum(c) < 0.45;
      switch (kind) {
        case "velvet": defs.push(`<radialGradient id="${id(n)}" cx=".45" cy=".38" r=".75"><stop offset="0" stop-color="${shade(c, dark ? 0.32 : 0.12)}"/><stop offset=".45" stop-color="${c}"/><stop offset=".85" stop-color="${shade(c, -0.42)}"/><stop offset="1" stop-color="${shade(c, -0.62)}"/></radialGradient>`);
          return { fill: url(n), nap: dark ? 0.15 : 0.08 };
        case "metallic": defs.push(`<linearGradient id="${id(n)}" x1="0" x2="1" y1="0" y2=".3"><stop offset="0" stop-color="${shade(c, -0.45)}"/><stop offset=".2" stop-color="${shade(c, 0.5)}"/><stop offset=".34" stop-color="${c}"/><stop offset=".52" stop-color="${shade(c, 0.65)}"/><stop offset=".68" stop-color="${shade(c, -0.2)}"/><stop offset=".85" stop-color="${shade(c, 0.4)}"/><stop offset="1" stop-color="${shade(c, -0.5)}"/></linearGradient>`);
          return { fill: url(n) };
        case "sequin": {
          const a = shade(c, 0.4), b = shade(c, -0.25), w = shade(c, 0.8);
          defs.push(`<pattern id="${id(n)}" width="5" height="4.4" patternUnits="userSpaceOnUse"><rect width="5" height="4.4" fill="${shade(c, -0.3)}"/><circle cx="1.25" cy="1.1" r="1.9" fill="${a}"/><circle cx="3.75" cy="3.3" r="1.9" fill="${b}"/><circle cx="3.75" cy="-1.1" r="1.9" fill="${b}"/><circle cx="-1.25" cy="3.3" r="1.9" fill="${c}"/><circle cx="6.25" cy="3.3" r="1.9" fill="${c}"/><circle cx="1.25" cy="5.5" r="1.9" fill="${a}"/><circle cx=".8" cy=".7" r=".45" fill="${w}"/></pattern>`);
          defs.push(`<linearGradient id="${id(n + "s")}" x1="0" x2="1" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".4" stop-color="#fff" stop-opacity=".25"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></linearGradient>`);
          return { fill: url(n), over: [url(n + "s")] };
        }
        case "glitter": {
          let dots = ""; const r = rng(17);
          for (let i = 0; i < 22; i++) dots += `<circle cx="${F(r() * 18)}" cy="${F(r() * 18)}" r="${(0.4 + r() * 0.7).toFixed(2)}" fill="${i % 3 ? shade(c, 0.6) : "#fff"}" opacity="${(0.5 + r() * 0.5).toFixed(2)}"/>`;
          defs.push(`<linearGradient id="${id(n)}" x1="0" x2="1"><stop offset="0" stop-color="${D}"/><stop offset=".4" stop-color="${c}"/><stop offset=".6" stop-color="${shade(c, 0.15)}"/><stop offset="1" stop-color="${D}"/></linearGradient><pattern id="${id(n + "g")}" width="18" height="18" patternUnits="userSpaceOnUse">${dots}</pattern>`);
          return { fill: url(n), over: [url(n + "g")] };
        }
        case "ombre": defs.push(`<linearGradient id="${id(n)}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".5" stop-color="${mix(c, c2, 0.5)}"/><stop offset="1" stop-color="${c2}"/></linearGradient><linearGradient id="${id(n + "s")}" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".2"/><stop offset=".4" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".22"/></linearGradient>`);
          return { fill: url(n), over: [url(n + "s")] };
        default: defs.push(`<linearGradient id="${id(n)}" x1="0" x2="1" y1="0" y2=".12"><stop offset="0" stop-color="${D}"/><stop offset=".18" stop-color="${c}"/><stop offset=".36" stop-color="${L}"/><stop offset=".5" stop-color="${shade(c, 0.08)}"/><stop offset=".66" stop-color="${c}"/><stop offset=".82" stop-color="${shade(c, 0.22)}"/><stop offset="1" stop-color="${D}"/></linearGradient>`);
          return { fill: url(n) };
      }
    }
    function cloth(dp, f, extra) {
      let s = `<path d="${dp}" fill="${f.fill}"${extra || ""}/>`;
      (f.over || []).forEach((x) => { s += `<path d="${dp}" fill="${x}"/>`; });
      if (f.nap && !lite) s += `<path d="${dp}" fill="#fff" filter="url(#${u}nap)" opacity="${f.nap}"/>`;
      return s;
    }

    // ---------- trims and stones ----------
    const sparkleX = (x, y, L) => `<path d="M${F(x - L)} ${F(y)}L${F(x + L)} ${F(y)}M${F(x)} ${F(y - L)}L${F(x)} ${F(y + L)}" stroke="#fff" stroke-width=".8" opacity=".9" stroke-linecap="round"/><path d="M${F(x - L * 0.45)} ${F(y - L * 0.45)}L${F(x + L * 0.45)} ${F(y + L * 0.45)}M${F(x + L * 0.45)} ${F(y - L * 0.45)}L${F(x - L * 0.45)} ${F(y + L * 0.45)}" stroke="#fff" stroke-width=".5" opacity=".65"/>`;
    function chaton(x, y, r, fill, glint) {
      let s = lite ? "" : `<circle cx="${F(x)}" cy="${F(y + r * 0.3)}" r="${F(r * 1.05)}" fill="#000" opacity=".35"${blur(2)}/>`;
      s += `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="${fill || url("s1")}" stroke="${shade(C.trim, -0.3)}" stroke-width="${F(Math.max(0.3, r * 0.2))}"/>`;
      if (r > 1) s += `<path d="M${F(x - r * 0.55)} ${F(y)}L${F(x)} ${F(y - r * 0.55)}L${F(x + r * 0.55)} ${F(y)}L${F(x)} ${F(y + r * 0.55)}Z" fill="none" stroke="#fff" stroke-width="${F(r * 0.12)}" opacity=".6"/>`;
      s += `<circle cx="${F(x - r * 0.3)}" cy="${F(y - r * 0.32)}" r="${F(r * 0.25)}" fill="#fff"/>`;
      if (glint && !lite) s += sparkleX(x, y, r * 3.4);
      return s;
    }
    const pearl = (x, y, r) => (lite ? "" : `<circle cx="${F(x)}" cy="${F(y + r * 0.3)}" r="${F(r)}" fill="#000" opacity=".3"${blur(2)}/>`) + `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="${url("pearl")}"/>`;
    function stone(kind, x, y, len, wid, ang, fill, glint) {
      const L = len / 2, W = wid / 2;
      const dd = kind === "pear" ? `M0 ${F(-L)}C${F(W * 1.1)} ${F(-L * 0.25)} ${F(W * 1.15)} ${F(L * 0.55)} 0 ${F(L)}C${F(-W * 1.15)} ${F(L * 0.55)} ${F(-W * 1.1)} ${F(-L * 0.25)} 0 ${F(-L)}Z` : `M0 ${F(-L)}Q${F(W * 1.9)} 0 0 ${F(L)}Q${F(-W * 1.9)} 0 0 ${F(-L)}Z`;
      const k = 0.55, d2 = kind === "pear" ? `M0 ${F(-L * k)}C${F(W * k * 1.1)} ${F(-L * 0.15)} ${F(W * k * 1.1)} ${F(L * 0.45)} 0 ${F(L * 0.7)}C${F(-W * k * 1.1)} ${F(L * 0.45)} ${F(-W * k * 1.1)} ${F(-L * 0.15)} 0 ${F(-L * k)}Z` : `M0 ${F(-L * k)}Q${F(W * k * 1.9)} 0 0 ${F(L * k)}Q${F(-W * k * 1.9)} 0 0 ${F(-L * k)}Z`;
      let s = `<g transform="translate(${F(x)} ${F(y)}) rotate(${F(ang)})">`;
      if (!lite) s += `<path d="${dd}" fill="#000" opacity=".45" transform="translate(.6 1.2)"${blur(2)}/>`;
      s += `<path d="${dd}" fill="${fill || url("s1")}" stroke="${shade(C.trim, 0.2)}" stroke-width=".9"/><path d="${d2}" fill="#fff" opacity=".22" stroke="#fff" stroke-width=".4"/>`;
      s += `<path d="M0 ${F(-L)}L0 ${F(L)}M${F(-W * 0.9)} 0L${F(W * 0.9)} 0M0 ${F(-L)}L${F(W * 0.6)} 0L0 ${F(L)}L${F(-W * 0.6)} 0Z" fill="none" stroke="#fff" stroke-width=".45" opacity=".55"/>`;
      s += `<ellipse cx="${F(-W * 0.3)}" cy="${F(-L * 0.35)}" rx="${F(W * 0.28)}" ry="${F(L * 0.16)}" fill="#fff" opacity=".9"/>`;
      if (!lite) [[0, -L], [0, L], [W * 0.95, 0], [-W * 0.95, 0]].forEach(([a, b]) => { s += `<circle cx="${F(a)}" cy="${F(b)}" r=".9" fill="${url("m")}"/>`; });
      if (glint && !lite) s += sparkleX(0, -L * 0.2, len * 0.9);
      return s + "</g>";
    }
    function piping(dp, w) {
      return `<path d="${dp}" fill="none" stroke="${shade(C.trim, -0.6)}" stroke-width="${F(w + 1.4)}" stroke-linecap="round" stroke-linejoin="round" opacity=".6"/>` +
        `<path d="${dp}" fill="none" stroke="${url("m")}" stroke-width="${F(w)}" stroke-linecap="round" stroke-linejoin="round"/>` +
        `<path d="${dp}" fill="none" stroke="#fff" stroke-width="${F(w * 0.3)}" stroke-linecap="round" opacity=".7" transform="translate(-.3 -.5)"/>` +
        (lite ? "" : `<path d="${dp}" fill="none" stroke="${shade(C.trim, -0.5)}" stroke-width="${F(w * 0.8)}" stroke-dasharray=".6 ${F(w * 0.9)}" opacity=".45"/>`);
    }
    const sparkles = d.sparkle !== "none";
    const chain = (c, step, r, every, from, to) => even(c, step, from, to).map(([x, y], i) => chaton(x, y, r, null, every && i % every === Math.floor(every / 2))).join("");
    const stitch = (dp) => (lite ? "" : `<path d="${dp}" fill="none" stroke="${shade(C.bodice, 0.55)}" stroke-width=".6" stroke-dasharray="2.2 1.6" opacity=".45"/>`);

    // ---------- geometry ----------
    const WAIST = { natural: [346, 10], v: [392, 36], basque: [398, 54] }[d.waist] || [392, 36];
    const Y = WAIST[0], DROP = WAIST[1], PT = Y + DROP;
    const hw = (y) => (y <= 206 ? 64 + ((y - 166) / 40) * 10 : 74 - ((y - 206) / 186) * 14);
    const HW = hw(Y);
    const vAt = (t) => { const a = Math.abs(t), sd = t < 0 ? -1 : 1, m = 1 - a; return [m * m * 300 + 2 * m * a * (300 + HW * 0.47 * sd) + a * a * (300 + HW * sd), m * m * PT + 2 * m * a * (Y + DROP * 0.17) + a * a * Y]; };
    const seamYAt = (x) => { const off = Math.abs(x - 300); let lo = 0, hi = 1; for (let i = 0; i < 18; i++) { const m = (lo + hi) / 2; if (vAt(m)[0] - 300 < off) lo = m; else hi = m; } return vAt(lo)[1]; };
    const hemAt = (t, k) => { k = k || 1; const v = (t + 1) / 2, m = 1 - v; return [300 + (m * m * -154 + v * v * 154) * k, m * m * 448 + 2 * m * v * 514 + v * v * 448]; };
    const NECK = d.collar === "queen" ? "v" : d.neck;
    const neckSeg = {
      round: [["Q", [300, 182], [323, 154]]],
      high: [["L", [279, 138]], ["Q", [300, 132], [321, 138]], ["L", [323, 154]]],
      v: [["L", [300, 218]], ["L", [323, 154]]],
      sweetheart: [["C", [274, 178], [295, 168], [300, 192]], ["C", [305, 168], [326, 178], [323, 154]]],
      square: [["L", [274, 190]], ["L", [326, 190]], ["L", [323, 154]]],
      keyhole: [["Q", [300, 168], [323, 154]]],
      boat: [["Q", [300, 164], [323, 154]]]
    };
    neckSeg.illusion = neckSeg.sweetheart;
    const neckline = cv([277, 154], ...(neckSeg[NECK] || neckSeg.round));
    const bodiceOf = (nk) => {
      const segs = "M236 166C250 160 264 156 277 154" + cD(cv([277, 154], ...nk)).replace(/^M[^LQC]+/, "") +
        `C336 156 350 160 364 166C372 174 376 190 374 206C376 262 ${F(300 + HW + 2)} ${F(Y - 60)} ${F(300 + HW)} ${F(Y)}` +
        `Q${F(300 + HW * 0.47)} ${F(Y + DROP * 0.17)} 300 ${F(PT)}Q${F(300 - HW * 0.47)} ${F(Y + DROP * 0.17)} ${F(300 - HW)} ${F(Y)}` +
        `C${F(300 - HW - 2)} ${F(Y - 60)} 224 262 226 206C224 190 228 174 236 166Z`;
      return segs;
    };
    const bodice = bodiceOf(neckSeg[NECK] || neckSeg.round);
    const bodiceHigh = bodiceOf(neckSeg.high);
    const seam = cv([300 - HW, Y], ["Q", [300 - HW * 0.47, Y + DROP * 0.17], [300, PT]], ["Q", [300 + HW * 0.47, Y + DROP * 0.17], [300 + HW, Y]]);
    defs.push(`<clipPath id="${id("bo")}"><path d="${bodice}"/></clipPath><clipPath id="${id("bo3")}"><path d="${bodice}" transform="scale(.33333)"/></clipPath>`);

    // ---------- skirt geometry by type ----------
    const SK = d.skirt;
    const top = `M${F(300 - HW)} ${F(Y)}Q${F(300 - HW * 0.47)} ${F(Y + DROP * 0.17)} 300 ${F(PT)}Q${F(300 + HW * 0.47)} ${F(Y + DROP * 0.17)} ${F(300 + HW)} ${F(Y)}`;
    const rightSide = (hx, hy) => `C${F(300 + HW + 30)} ${F(Y + 12)} ${F(hx - 26)} ${F(hy - 22)} ${F(hx)} ${F(hy)}`;
    const leftSide = (hx, hy) => `C${F(600 - hx + 26)} ${F(hy - 22)} ${F(300 - HW - 30)} ${F(Y + 12)} ${F(300 - HW)} ${F(Y)}`;
    let hemRev = "", hemLine = null, tips = [];
    const N = SK === "petal" ? 11 : SK === "scallop" ? 9 : 0;
    if (N) {
      for (let i = 0; i < N; i++) {
        const t0 = -1 + (2 * i) / N, t1 = -1 + (2 * (i + 1)) / N, tm = (t0 + t1) / 2;
        const [ax, ay] = hemAt(t0), [bx, by] = hemAt(t1), [mx, my] = hemAt(tm), [cx, cy] = vAt(tm * 0.98);
        const dx = mx - cx, dy = my - cy, dl = Math.hypot(dx, dy);
        tips.push([mx + (dx / dl) * 16, my + (dy / dl) * 16, (Math.atan2(dy, dx) * 180) / Math.PI - 90, ax, ay, bx, by]);
      }
      for (let i = N - 1; i >= 0; i--) {
        const [tx, ty, , ax, ay, bx, by] = tips[i];
        if (SK === "petal") hemRev += `Q${F((bx + tx) / 2 + 3)} ${F((by + ty) / 2 - 2)} ${F(tx)} ${F(ty)}Q${F((ax + tx) / 2 - 3)} ${F((ay + ty) / 2 - 2)} ${F(ax)} ${F(ay)}`;
        else { const ix = (ax + bx) / 2, iy = (ay + by) / 2, ox = (tx - ix) * 1.25, oy = (ty - iy) * 1.25; hemRev += `C${F(bx + ox)} ${F(by + oy)} ${F(ax + ox)} ${F(ay + oy)} ${F(ax)} ${F(ay)}`; }
      }
    } else if (SK === "pleats") {
      const n = 34; const pts = [];
      for (let i = 0; i <= n; i++) { const [x, y] = hemAt(-1 + (2 * i) / n); pts.push([x, y + (i % 2 ? 5 : 0)]); }
      hemRev = pts.slice().reverse().slice(1).map((p) => "L" + P(p)).join("");
      hemLine = "M" + pts.map(P).join("L");
    } else {
      const k = SK === "puff" ? 0.94 : 1, lift = SK === "puff" ? 12 : 0;
      const a = [300 - 154 * k, 448 - lift], b = [300 + 154 * k, 448 - lift];
      hemRev = `Q300 ${F(514 - lift)} ${P(a)}`;
      hemLine = `M${P(a)}Q300 ${F(514 - lift)} ${P(b)}`;
    }
    const hk = SK === "puff" ? [300 + 154 * 0.94, 436] : [454, 448];
    const skirtD = top + rightSide(hk[0], hk[1]) + hemRev + leftSide(hk[0], hk[1]) + "Z";
    defs.push(`<clipPath id="${id("sk")}"><path d="${skirtD}"/></clipPath><clipPath id="${id("sk3")}"><path d="${skirtD}" transform="scale(.33333)"/></clipPath>`);

    // ---------- the studio's designs, placed on this shape (they are drawn at a third of the size) ----------
    const nD = { round: 9, high: -4, v: 21, sweetheart: 13, illusion: 13, square: 12, keyhole: 4, boat: 3 }[NECK] || 9;
    const H3 = 448 / 3 + 4, HW3 = 154 / 3;
    const G3 = {
      shY: 160 / 3, wSeam: PT / 3, seamC: PT / 3, hem: H3, hemW: HW3, bw: 74 / 3, bww: HW / 3, bsw: 64 / 3, chestY: 244 / 3, nW: 23 / 3, neckD: nD, vDrop: 0,
      hy: (x, sag) => H3 - 4 + (sag == null ? 11 : sag) * (1 - Math.pow((x - 100) / HW3, 2)),
      at: (y) => { const t = Math.max(0, Math.min(1, (y - PT / 3) / (H3 - PT / 3))); return HW / 3 + (HW3 - HW / 3) * Math.pow(t, 0.7); },
      bodW: (y) => hw(y * 3) / 3
    };

    const out = [];
    const push = (s) => out.push(s);
    const u3 = u + "x";
    push(X.sharedDefs(d, u3));

    // ---------- the dress form ----------
    push(`<ellipse cx="300" cy="690" rx="120" ry="12" fill="${url("shadow")}"/>`);
    push(`<path d="M296 470L296 674L304 674L304 470Z" fill="#8a8f94"/><path d="M297.5 470L297.5 674" stroke="#d7dbde" stroke-width="1.2"/><path d="M300 674L252 690M300 674L348 690M300 674L300 694" stroke="#6f747a" stroke-width="4" stroke-linecap="round"/>`);
    // A Queen collar stands up behind the neck.
    if (d.collar === "queen") push(queenCollar());
    push(`<path d="M285 92C285 110 283 130 280 156L320 156C317 130 315 110 315 92Z" fill="${url("linen")}"/><ellipse cx="300" cy="92" rx="15" ry="4.2" fill="#cbbda4" stroke="#a8977c" stroke-width=".8"/><path d="M296 92L296 80Q300 74 304 80L304 92Z" fill="#6b4a2e"/><circle cx="300" cy="77" r="5" fill="#7b5636"/>`);
    push(`<path d="${bodiceHigh}" fill="${url("linen")}"/>`);

    // ---------- sleeves (behind the skirt; arms hang straight) ----------
    const sleeveFab = d.sleeveFab === "solid" ? fab(d.fabric === "ombre" ? "satin" : d.fabric, C.sleeve, C.sleeve) : null;
    if (d.sleeveFab === "net") defs.push(`<pattern id="${id("net")}" width="9" height="9" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H9M0 0V9" stroke="${C.sleeve}" stroke-width="1.1"/><circle r="1.3" fill="${url("s1")}"/></pattern>`);
    [-1, 1].forEach((s) => {
      const sx = (x) => 300 + s * (x - 300), Pt = (x, y) => F(sx(x)) + " " + F(y);
      let dp;
      switch (d.sleeves) {
        case "puff": dp = `M${Pt(238, 164)}C${Pt(214, 148)} ${Pt(194, 168)} ${Pt(198, 200)}C${Pt(201, 224)} ${Pt(210, 234)} ${Pt(212, 242)}C${Pt(210, 310)} ${Pt(208, 380)} ${Pt(206, 446)}L${Pt(231, 448)}C${Pt(232, 370)} ${Pt(233, 300)} ${Pt(234, 262)}L${Pt(226, 206)}C${Pt(224, 190)} ${Pt(228, 174)} ${Pt(238, 164)}Z`; break;
        case "bell": dp = `M${Pt(238, 164)}C${Pt(222, 162)} ${Pt(210, 176)} ${Pt(210, 198)}C${Pt(209, 250)} ${Pt(208, 290)} ${Pt(207, 320)}C${Pt(198, 360)} ${Pt(186, 400)} ${Pt(176, 440)}Q${Pt(204, 452)} ${Pt(238, 446)}C${Pt(236, 400)} ${Pt(234, 350)} ${Pt(234, 300)}L${Pt(226, 206)}C${Pt(224, 190)} ${Pt(228, 174)} ${Pt(238, 164)}Z`; break;
        case "cap": dp = `M${Pt(238, 164)}C${Pt(220, 160)} ${Pt(206, 176)} ${Pt(204, 204)}Q${Pt(216, 214)} ${Pt(228, 210)}L${Pt(226, 206)}C${Pt(224, 190)} ${Pt(228, 174)} ${Pt(238, 164)}Z`; break;
        default: dp = `M${Pt(238, 164)}C${Pt(222, 162)} ${Pt(210, 176)} ${Pt(210, 198)}C${Pt(209, 270)} ${Pt(207, 360)} ${Pt(205, 446)}L${Pt(231, 448)}C${Pt(232, 370)} ${Pt(233, 300)} ${Pt(234, 262)}L${Pt(226, 206)}C${Pt(224, 190)} ${Pt(228, 174)} ${Pt(238, 164)}Z`;
      }
      if (sleeveFab) push(cloth(dp, sleeveFab));
      else if (d.sleeveFab === "sheer") push(`<path d="${dp}" fill="${NUDE}"/><path d="${dp}" fill="${C.sleeve}" opacity=".5"/><path d="${dp}" fill="url(#${u}side)" opacity=".7"/>`);
      else push(`<path d="${dp}" fill="${NUDE}"/><path d="${dp}" fill="${url("net")}" opacity=".85"/><path d="${dp}" fill="url(#${u}side)" opacity=".6"/>`);
      if (d.sleeves !== "cap") {
        push(`<path d="M${Pt(215, 184)}C${Pt(214, 260)} ${Pt(212, 360)} ${Pt(210, 440)}" fill="none" stroke="#fff" stroke-width="3" opacity=".12"${blur(2)}/>`);
        if (sleeveFab) push(`<path d="M${Pt(210, 296)}Q${Pt(220, 303)} ${Pt(232, 300)}" fill="none" stroke="#000" stroke-width="2.4" opacity=".18"${blur(2)}/>`);
        if (d.sleeves === "puff") push(`<path d="M${Pt(204, 180)}Q${Pt(212, 210)} ${Pt(212, 240)}M${Pt(214, 170)}Q${Pt(220, 205)} ${Pt(220, 240)}M${Pt(225, 168)}Q${Pt(228, 205)} ${Pt(228, 240)}" fill="none" stroke="#000" stroke-width="1.6" opacity=".25"${blur(2)}/>` + piping(`M${Pt(212, 242)}Q${Pt(222, 246)} ${Pt(233, 244)}`, 1.6));
        if (d.sleeves === "bell") push(piping(`M${Pt(207, 320)}Q${Pt(220, 324)} ${Pt(234, 318)}`, 1.4) + `<path d="M${Pt(186, 410)}Q${Pt(210, 420)} ${Pt(236, 414)}" fill="none" stroke="${C.trim}" stroke-width="3" stroke-dasharray="1 4" stroke-linecap="round"/>`);
        if (sparkles) for (let i = 0; i < 14; i++) { const y = 186 + R() * 240, x = sx(212 + R() * 18); push(chaton(x, y, 0.9 + R() * 0.5, null, R() < 0.1)); }
      } else if (sparkles) push(chaton(sx(214), 200, 1.6, null, true));
      push(piping(`M${Pt(238, 164)}C${Pt(228, 174)} ${Pt(224, 190)} ${Pt(226, 206)}L${Pt(233, 258)}`, 1.8));
    });

    // ---------- skirt ----------
    const skFab = fab(d.skirtFabric, C.skirt, C.panel);
    const panelSk = fab(d.skirtFabric === "ombre" ? "satin" : d.skirtFabric, C.panel, C.panel);
    const panel2Sk = fab(d.skirtFabric === "ombre" ? "satin" : d.skirtFabric, C.panel2, C.panel2);
    push(`<path d="M150 470Q300 560 450 470" fill="none" stroke="#3a2a1a" stroke-width="12" opacity=".16"${blur(6)}/>`);
    // Layers under the skirt that peek out below it.
    if (SK === "scallop" || SK === "puff") {
      const rows = SK === "puff" ? 2 : 2, col = SK === "puff" ? C.skirt : C.lining;
      for (let row = 0; row < rows; row++) {
        const pid = id("pf" + row); defs.push(`<radialGradient id="${pid}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${shade(col, row ? 0.55 : 0.4)}"/><stop offset=".6" stop-color="${shade(col, row ? 0.1 : 0)}"/><stop offset="1" stop-color="${shade(col, -0.4)}"/></radialGradient>`);
        const n = SK === "puff" ? 26 : 34, big = SK === "puff" ? 1.5 : 1;
        for (let i = 0; i < n; i++) {
          const t = -1.02 + (2.04 * (i + 0.5 * row)) / n, [hx, hy] = hemAt(t, SK === "puff" ? 0.94 : 1), [cx, cy] = vAt(Math.max(-1, Math.min(1, t)) * 0.98);
          const dx = hx - cx, dy = hy - cy - (SK === "puff" ? 12 : 0), dl = Math.hypot(dx, dy), ux = dx / dl, uy = dy / dl;
          const off = (SK === "puff" ? 4 : 14) + row * 5 * big, px = hx + ux * off, py = hy - (SK === "puff" ? 12 : 0) + uy * off;
          push(`<ellipse cx="${F(px)}" cy="${F(py)}" rx="${F(7.5 * big)}" ry="${F(10 * big)}" fill="url(#${pid})" transform="rotate(${F((Math.atan2(uy, ux) * 180) / Math.PI - 90)} ${F(px)} ${F(py)})"/>`);
          push(`<path d="M${F(px - uy * 3)} ${F(py + ux * 3)}L${F(px - ux * 7 * big)} ${F(py - uy * 7 * big)}" stroke="${shade(col, -0.5)}" stroke-width=".8" opacity=".35"/>`);
          if (sparkles && i % 3 === row) push(chaton(px + ux * 4, py + uy * 4, 1.1, url("s3")));
        }
      }
    }
    if (SK === "petal") {
      for (let i = 1; i < N; i++) {
        const t = -1 + (2 * i) / N, [hx, hy] = hemAt(t), [cx, cy] = vAt(t * 0.98), dx = hx - cx, dy = hy - cy, dl = Math.hypot(dx, dy);
        const tx = hx + (dx / dl) * 20, ty = hy + (dy / dl) * 20, w = 11, nx = (-dy / dl) * w, ny = (dx / dl) * w;
        const p = `M${F(hx - nx - (dx / dl) * 10)} ${F(hy - ny - (dy / dl) * 10)}Q${F(hx - nx * 0.6 + (dx / dl) * 6)} ${F(hy - ny * 0.6 + (dy / dl) * 6)} ${F(tx)} ${F(ty)}Q${F(hx + nx * 0.6 + (dx / dl) * 6)} ${F(hy + ny * 0.6 + (dy / dl) * 6)} ${F(hx + nx - (dx / dl) * 10)} ${F(hy + ny - (dy / dl) * 10)}Z`;
        push(cloth(p, fab("satin", C.lining, C.lining)) + `<path d="${p}" fill="none" stroke="${shade(C.lining, -0.5)}" stroke-width=".8" opacity=".6"/>`);
        if (sparkles) push(chaton(tx - (dx / dl) * 4, ty - (dy / dl) * 4, 1.4, url("s3")));
      }
    }
    if (SK === "tulle") {
      // The back of the tulle, then layers fanning out under the front.
      for (let k = 3; k >= 0; k--) {
        const sc = 1.04 + k * 0.035, dy = 6 + k * 5; let hem = "";
        for (let i = 0; i <= 28; i++) { const [x, y] = hemAt(-1 + i / 14, sc); hem += (i ? "L" : "M") + F(x) + " " + F(y + dy + (i % 2 ? 3 : -1)); }
        const lay = `M${F(300 - HW)} ${F(Y)}L${hem.slice(1).split("L")[0]}${hem.replace(/^M[^L]+/, "")}L${F(300 + HW)} ${F(Y)}Z`;
        push(`<path d="${lay}" fill="${k % 2 ? C.lining : C.skirt}" opacity=".32"/><path d="${hem}" fill="none" stroke="#fff" stroke-width=".8" opacity=".45"/>`);
      }
    }
    // Skirt body: stiff panels, each shaded like part of a cone.
    push(`<path d="${skirtD}" fill="${shade(C.skirt, -0.2)}"/>`);
    const skc = [];
    const T = [-1, -0.72, -0.46, -0.2, 0.2, 0.46, 0.72, 1];
    const colourOf = (i) => {
      switch (d.panels) {
        case "centre": return i === 3 ? panelSk : null;
        case "trio": return i === 3 ? panelSk : i === 1 || i === 5 ? panel2Sk : null;
        case "sides": return i === 0 || i === 6 ? panelSk : null;
        default: return null;
      }
    };
    for (let i = 0; i < T.length - 1; i++) {
      const t0 = T[i], t1 = T[i + 1], mid = (t0 + t1) / 2;
      const [a0x, a0y] = vAt(t0), [a1x, a1y] = vAt(t1), [b0x, b0y] = hemAt(t0), [b1x, b1y] = hemAt(t1);
      const quad = `M${F(a0x)} ${F(a0y)}L${F(a1x)} ${F(a1y)}L${F(b1x + (b1x - a1x) * 0.4)} ${F(b1y + (b1y - a1y) * 0.4)}L${F(b0x + (b0x - a0x) * 0.4)} ${F(b0y + (b0y - a0y) * 0.4)}Z`;
      skc.push(cloth(quad, colourOf(i) || skFab));
      const g = id("cone" + i);
      defs.push(`<linearGradient id="${g}" x1="0" x2="1" gradientTransform="rotate(${F(mid * 20)} .5 .5)"><stop offset="0" stop-color="#000" stop-opacity=".5"/><stop offset=".32" stop-color="#fff" stop-opacity="${F(0.16 - Math.abs(mid) * 0.08)}"/><stop offset=".55" stop-color="#fff" stop-opacity=".04"/><stop offset=".8" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".5"/></linearGradient>`);
      if (SK !== "pleats") skc.push(`<path d="${quad}" fill="url(#${g})"/>`);
    }
    if (SK === "pleats") for (let i = 0; i < 34; i++) {
      const t0 = -1 + (2 * i) / 34, t1 = -1 + (2 * (i + 1)) / 34, [a0x, a0y] = vAt(t0), [a1x, a1y] = vAt(t1), [b0x, b0y] = hemAt(t0), [b1x, b1y] = hemAt(t1);
      skc.push(`<path d="M${F(a0x)} ${F(a0y)}L${F(a1x)} ${F(a1y)}L${F(b1x)} ${F(b1y + 8)}L${F(b0x)} ${F(b0y + 8)}Z" fill="${i % 2 ? "#000" : "#fff"}" opacity="${i % 2 ? ".22" : ".1"}"/>`);
    }
    if (!lite) skc.push(`<path d="${skirtD}" fill="url(#${u}fade)"/>`);
    if (SK !== "pleats" && SK !== "tiers") T.slice(1, -1).forEach((t) => { const [x0, y0] = vAt(t), [x1, y1] = hemAt(t); const sd = `M${F(x0)} ${F(y0)}Q${F((x0 + x1) / 2 + t * 8)} ${F((y0 + y1) / 2 - Math.abs(t) * 5)} ${F(x1)} ${F(y1)}`; skc.push(`<path d="${sd}" fill="none" stroke="#000" stroke-width="1.2" opacity=".45"/>` + stitch(sd)); });
    if (d.panels === "yoke" || d.panels === "chevron") {
      const band = `M${F(146)} ${F(426)}Q300 ${F(492)} 454 426L470 470Q300 540 130 470Z`;
      skc.push(cloth(band, d.panels === "yoke" ? panelSk : panel2Sk) + piping("M146 426Q300 492 454 426", 1.8));
    }
    push(`<g clip-path="url(#${u}sk)">${skc.join("")}</g>`);
    if (SK === "tiers") {
      // Three gathered flounces, 80s style: each one wider, its ruffled hem piped, stacked from the bottom up.
      const pt = (t, v, wk) => { const [ax, ay] = vAt(Math.max(-1, Math.min(1, t)) * 0.99), [hx, hy] = hemAt(t, wk); return [ax + (hx - ax) * v, ay + (hy - ay) * v]; };
      [[0.52, 1.08, 1.06], [0.24, 0.8, 0.86], [0.0, 0.5, 0.66]].forEach(([v0, v1, wk], k) => {
        const n = 26; let bot = "", ticks = "";
        for (let i = 0; i <= n; i++) { const t = -1 + (2 * i) / n, [x, y] = pt(t * (wk + 0.06), v1, 1); bot += (i ? "L" : "M") + F(x) + " " + F(y + (i % 2 ? 5 : 0)); if (i % 2) ticks += `M${F(x)} ${F(y + 4)}L${P(pt(t * (wk * 0.9), v0 + 0.06, 1))}`; }
        const tl = pt(-1, v0, 1), tr = pt(1, v0, 1), topMid = pt(0, v0, 1);
        const shape = `M${P(tl)}Q300 ${F(topMid[1] + 18)} ${P(tr)}L${bot.replace(/^M/, "").split("L").reverse().join("L")}Z`;
        push(`<path d="${bot}L${P(pt(1.1, v1, 1))}" fill="none" stroke="#000" stroke-width="6" opacity=".18"${blur(2)} transform="translate(0 3)"/>`);
        push(cloth(shape, k === 1 ? fab(d.skirtFabric, mix(C.skirt, C.lining, 0.3), C.panel) : skFab));
        push(`<path d="${ticks}" stroke="#000" stroke-width="3" opacity=".16"${blur(2)}/><path d="${ticks}" stroke="#fff" stroke-width="1.2" opacity=".14" transform="translate(-2 0)"/>`);
        if (!lite) push(`<path d="${shape}" fill="url(#${u}fade)" opacity=".7"/>`);
        push(piping(bot, 1.8));
        if (sparkles) push(chain(cv(pt(-0.9 * wk, v1 - 0.06, 1), ["Q", pt(0, v1 + 0.02, 1), pt(0.9 * wk, v1 - 0.06, 1)]), 6, 1.3, 7));
      });
    }
    // Hems and borders.
    if (SK === "scallop" || SK === "petal") {
      tips.forEach(([tx, ty, ang, ax, ay, bx, by], i) => {
        const ix = (ax + bx) / 2, iy = (ay + by) / 2, dx = tx - ix, dy = ty - iy;
        if (SK === "scallop") {
          const ox = dx * 1.25, oy = dy * 1.25;
          const outer = `M${F(ax)} ${F(ay)}C${F(ax + ox)} ${F(ay + oy)} ${F(bx + ox)} ${F(by + oy)} ${F(bx)} ${F(by)}`;
          const inner = `M${F(ax - ox * 0.55)} ${F(ay - oy * 0.55)}C${F(ax + ox * 0.45)} ${F(ay + oy * 0.45)} ${F(bx + ox * 0.45)} ${F(by + oy * 0.45)} ${F(bx - ox * 0.55)} ${F(by - oy * 0.55)}`;
          const band = `${outer}L${F(bx - ox * 0.55)} ${F(by - oy * 0.55)}C${F(bx + ox * 0.45)} ${F(by + oy * 0.45)} ${F(ax + ox * 0.45)} ${F(ay + oy * 0.45)} ${F(ax - ox * 0.55)} ${F(ay - oy * 0.55)}Z`;
          push(cloth(band, fab("satin", C.panel, C.panel)) + piping(outer, 1.6) + piping(inner, 1.2));
          if (sparkles) push(chain(cv([ax - ox * 0.2, ay - oy * 0.2], ["C", [ax + ox * 0.85, ay + oy * 0.85], [bx + ox * 0.85, by + oy * 0.85], [bx - ox * 0.2, by - oy * 0.2]]), 3.6, 1.3, 7) + stone("pear", ix + ox * 0.1, iy + oy * 0.1 - 2, 10, 6, ang, i % 2 ? url("s2") : url("s1"), i % 3 === 1));
        } else {
          const p = `M${F(ax - dx * 0.9)} ${F(ay - dy * 0.9)}Q${F(ax - dx * 0.1)} ${F(ay - dy * 0.1)} ${F(ax)} ${F(ay)}Q${F((ax + tx) / 2 - dy * 0.12)} ${F((ay + ty) / 2 + dx * 0.12)} ${F(tx)} ${F(ty)}Q${F((bx + tx) / 2 + dy * 0.12)} ${F((by + ty) / 2 - dx * 0.12)} ${F(bx)} ${F(by)}Q${F(bx - dx * 0.1)} ${F(by - dy * 0.1)} ${F(bx - dx * 0.9)} ${F(by - dy * 0.9)}Q${F(ix - dx * 0.2)} ${F(iy - dy * 0.2)} ${F(ax - dx * 0.9)} ${F(ay - dy * 0.9)}Z`;
          push(cloth(p, fab("satin", C.panel, C.panel)) + piping(p, 1.4));
          if (sparkles) push(stone("marquise", ix + dx * 0.15, iy + dy * 0.15, 11, 5, ang, url("s1"), i % 3 === 1) + stone("marquise", ix - dx * 0.2 - dy * 0.35, iy - dy * 0.2 + dx * 0.35, 8, 3.6, ang - 38, url("s2")) + stone("marquise", ix - dx * 0.2 + dy * 0.35, iy - dy * 0.2 - dx * 0.35, 8, 3.6, ang + 38, url("s2")) + chaton(tx - dx * 0.35, ty - dy * 0.35, 1.5));
        }
      });
    } else if (hemLine && SK !== "tiers") {
      push(piping(hemLine, SK === "puff" ? 2.4 : 3.2));
      if (sparkles && SK !== "pleats") push(chain(SK === "puff" ? cv([300 - 145, 432], ["Q", [300, 496], [300 + 145, 432]]) : cv([150, 444], ["Q", [300, 508], [450, 444]]), 6.5, 2, 7, 0.02, 0.98));
      if (SK === "aline") push(piping("M156 436Q300 496 444 436", 1.2) + (sparkles ? chain(cv([158, 433], ["Q", [300, 492], [442, 433]]), 4.6, 1.05, 0, 0.03, 0.97) : ""));
    }

    // Designs, hem border and crystals from the studio (drawn at a third of the size).
    const lay = X.motifs(d, G3), bord = X.border(d, G3), spk = X.sparkle(d, G3);
    const scale3 = (inner, clip) => `<g clip-path="url(#${u}${clip})"><g transform="scale(3)">${inner}</g></g>`;
    if (lay.sk.length) push(scale3(X.paint(lay.sk, d, u3), "sk3"));
    if (bord.length) push(scale3(X.paint(bord, d, u3), "sk3"));
    if (spk.lines.sk.length) push(scale3(spk.lines.sk.map((x) => `<path d="${x}" fill="none" stroke="${url("m")}" stroke-width=".35"/>`).join(""), "sk3"));
    push(`<g clip-path="url(#${u}sk)">${spk.sk.map(([x, y, r], i) => chaton(x * 3, y * 3, r * 2.2, i % 5 ? null : url("s2"), r > 1.25 && i % 3 === 0)).join("")}</g>`);
    if (d.emblem !== "none" && d.emblemAt === "skirt") push(`<g transform="scale(3)">${X.emblemArt(d, { shY: G3.shY, wSeam: PT / 3 - 5, hem: PT / 3 + 25, bw: 20, chestY: 0 }, u3, "skirt")}</g>`);

    // ---------- bodice ----------
    const boFab = fab(d.fabric, C.bodice, C.panel);
    const panelBo = fab(d.fabric === "ombre" ? "satin" : d.fabric, C.panel, C.panel);
    const panel2Bo = fab(d.fabric === "ombre" ? "satin" : d.fabric, C.panel2, C.panel2);
    const bo = [];
    bo.push(cloth(bodice, boFab));
    [-1, 1].forEach((s) => { const sx = (x) => F(300 + s * (x - 300)); bo.push(`<path d="M${sx(256)} 150C${sx(256)} 230 ${sx(262)} 320 ${sx(262)} 420L${sx(200)} 420L${sx(200)} 150Z" fill="#000" opacity=".28"${blur(6)}/>`); });
    if (!lite) bo.push(`<ellipse cx="296" cy="290" rx="30" ry="80" fill="#fff" opacity=".07"${blur(6)}/>`);
    // Princess seams.
    const princess = (s) => { const x = (v) => 300 + s * v, yb = seamYAt(300 + s * 26); return cv([x(43), 146], ["C", [x(41), 196], [x(30), 236], [x(28), 276]], ["C", [x(27), 306], [x(26), 334], [x(26), yb]]); };
    const pL = princess(-1), pR = princess(1);
    const centreD = cD(pL) + `L300 ${F(PT + 2)}L${F(326)} ${F(seamYAt(326))}` + cD(mir(cv([274, seamYAt(274)], ["C", [274, 334], [273, 306], [272, 276]], ["C", [270, 236], [259, 196], [257, 146]]))).replace(/^M/, "L").replace(/L(\S+) (\S+)C/, "L$1 $2C") + "Z";
    const centrePanel = `M257 146C259 196 270 236 272 276C273 306 274 334 274 ${F(seamYAt(274))}L300 ${F(PT + 2)}L326 ${F(seamYAt(326))}C326 334 327 306 328 276C330 236 341 196 343 146Z`;
    void centreD;
    const sidePanel = (s) => { const x = (v) => F(300 + s * v); return `M${x(43)} 146C${x(41)} 196 ${x(30)} 236 ${x(28)} 276C${x(27)} 306 ${x(26)} 334 ${x(26)} ${F(seamYAt(300 + s * 26))}L${x(120)} ${F(Y + 10)}L${x(120)} 140Z`; };
    switch (d.panels) {
      case "centre": case "trio": bo.push(cloth(centrePanel, panelBo)); break;
      case "sides": bo.push(cloth(sidePanel(-1), panelBo) + cloth(sidePanel(1), panelBo)); break;
      case "sash": { const sp = `M222 182L270 150L380 ${F(Y - 90)}L380 ${F(Y - 30)}Z`; bo.push(cloth(sp, panelBo) + piping(`M222 182L380 ${F(Y - 30)}`, 2) + piping(`M270 150L380 ${F(Y - 90)}`, 2)); if (sparkles) bo.push(chain(cv([232, 182], ["L", [376, Y - 44]]), 5, 1.4, 9) + chain(cv([272, 160], ["L", [376, Y - 100]]), 5, 1.4, 9)); break; }
      case "yoke": {
        const yk = "M200 140L400 140L400 214L374 210C352 222 322 240 300 276C278 240 248 222 226 210L200 214Z";
        defs.push(`<clipPath id="${id("yk")}"><path d="${yk}"/></clipPath>`);
        let s = `<g clip-path="url(#${u}yk)">${cloth("M200 140H400V280H200Z", panelBo)}`;
        if (sparkles) for (let k = 0; k <= 16; k++) { const a = Math.PI * (0.06 + (0.88 * k) / 16), dx = -Math.cos(a) * 1.5, dy = Math.sin(a), dl = Math.hypot(dx, dy), ang = (Math.atan2(dy, dx) * 180) / Math.PI - 90;
          for (let r = 22, j = 0; r < 120; r += 13 - j * 0.8, j++) { const x = 300 + (dx / dl) * r * (1 + 0.5 * Math.abs(Math.cos(a))), y = 158 + (dy / dl) * r * 0.9, sz = Math.max(5, 14 - j * 1.7); s += stone(j === 0 ? "pear" : "marquise", x, y, sz, sz * 0.42, ang, (j + k) % 3 === 0 ? url("s2") : url("s1"), j === 1 && k % 5 === 2); } }
        bo.push(s + "</g>" + piping("M226 210C248 222 278 240 300 276C322 240 352 222 374 210", 2.2) + (sparkles ? chain(cv([228, 216], ["C", [250, 228], [279, 246], [300, 282]], ["C", [321, 246], [350, 228], [372, 216]]), 4.2, 1.5, 9) : ""));
        break;
      }
      case "chevron": {
        const vee = (yc) => `M180 ${F(yc - 60)}L300 ${F(yc)}L420 ${F(yc - 60)}`;
        const band = (a, b) => vee(a) + `L420 ${F(b - 60)}L300 ${F(b)}L180 ${F(b - 60)}Z`;
        const y0 = Math.min(300, PT - 80);
        bo.push(cloth(band(y0, y0 + 16), panelBo) + cloth(band(y0 + 26, y0 + 42), panel2Bo) + [y0, y0 + 16, y0 + 26, y0 + 42].map((y) => piping(vee(y), 1.4)).join(""));
        break;
      }
      case "drapes": {
        // Crystal lattice down the centre front, between the drapes.
        const mid = "M279 155C282 230 292 300 300 352C308 300 318 230 321 155Z";
        defs.push(`<clipPath id="${id("lat")}"><path d="${mid}"/></clipPath>`);
        let s = `<g clip-path="url(#${u}lat)">`;
        for (let k = -8; k <= 8; k++) { const x0 = 300 + k * 14; [1, -1].forEach((dd) => { s += `<path d="M${x0} 160L${x0 + dd * 140} 400" stroke="${shade(C.trim, -0.6)}" stroke-width="1.6" opacity=".5"/><path d="M${x0} 160L${x0 + dd * 140} 400" stroke="${url("m")}" stroke-width="1"/>`; }); }
        if (sparkles) for (let r = 0; r < 18; r++) for (let c = -9; c <= 9; c++) s += chaton(300 + c * 14 + (r % 2) * 7, 160 + r * 12, 2.3 - r * 0.05, null, (r * 7 + c) % 13 === 0);
        bo.push(s + "</g>");
        [-1, 1].forEach((sd) => {
          const sx = (x) => 300 + sd * (x - 300), Pt = (x, y) => F(sx(x)) + " " + F(y);
          const dp = `M${Pt(238, 165)}C${Pt(252, 159)} ${Pt(266, 156)} ${Pt(279, 155)}C${Pt(282, 230)} ${Pt(292, 300)} ${Pt(300, 352)}L${Pt(300, Math.min(PT - 30, 384))}C${Pt(286, 330)} ${Pt(258, 250)} ${Pt(232, 196)}C${Pt(230, 184)} ${Pt(232, 172)} ${Pt(238, 165)}Z`;
          const cid = id("dr" + (sd + 1)); defs.push(`<clipPath id="${cid}"><path d="${dp}"/></clipPath>`);
          let g = `<path d="${dp}" fill="#000" opacity=".35" transform="translate(0 3)"${blur(6)}/><g clip-path="url(#${cid})">${cloth(dp, fab("satin", C.panel, C.panel))}`;
          for (let k = 0; k < 11; k++) { const q = k / 10, t0 = [sx(238 + 41 * q + 2), 160 - q * 4], b0 = [sx(286 + 14 * q), 360 + q * 6], m0 = [sx(250 + 40 * q + 8 * Math.sin(q * 3)), 262];
            const p = `M${P(t0)}Q${P(m0)} ${P(b0)}`;
            g += `<path d="${p}" fill="none" stroke="${shade(C.panel, -0.5)}" stroke-width="2.6" opacity=".75"${blur(2)}/><path d="${p}" fill="none" stroke="${shade(C.panel, 0.6)}" stroke-width="1.6" opacity=".85"${blur(2)} transform="translate(${F(-sd * 2.2)} 0)"/>`; }
          if (!lite) g += `<path d="${dp}" fill="url(#${u}fade)" opacity=".5"/>`;
          bo.push(g + "</g>" + piping(`M${Pt(232, 196)}C${Pt(258, 250)} ${Pt(286, 330)} ${Pt(300, 384)}`, 1.8) + piping(`M${Pt(279, 155)}C${Pt(282, 230)} ${Pt(292, 300)} ${Pt(300, 352)}`, 1.6));
          if (sparkles) bo.push(chain(cv([sx(236), 204], ["C", [sx(261), 256], [sx(287), 334], [sx(298), 376]]), 4.2, 1.3, 9));
        });
        break;
      }
      default: break;
    }
    if (["centre", "trio", "sides"].includes(d.panels)) bo.push(piping(cD(pL), 2.2) + piping(cD(pR), 2.2));
    else if (d.panels !== "drapes") [pL, pR].forEach((p) => bo.push(`<path d="${cD(p)}" fill="none" stroke="#000" stroke-width="1.2" opacity=".45"/>` + stitch(cD(p))));
    if (!lite) bo.push(`<path d="${bodice}" fill="url(#${u}side)" opacity=".6"/>`);
    // The studio's designs and crystals on the bodice.
    if (lay.bo.length) bo.push(`<g transform="scale(3)">${X.paint(lay.bo, d, u3)}</g>`);
    if (spk.lines.bo.length) bo.push(`<g transform="scale(3)">${spk.lines.bo.map((x) => `<path d="${x}" fill="none" stroke="${url("m")}" stroke-width=".35"/>`).join("")}</g>`);
    bo.push(spk.bo.map(([x, y, r], i) => chaton(x * 3, y * 3, r * 2.2, i % 5 ? null : url("s2"), r > 1.2 && i % 3 === 0)).join(""));
    // Illusion neckline: a sheer nude yoke up to a high neck, dusted with stones.
    if (NECK === "illusion" || NECK === "keyhole") {
      const yk = NECK === "illusion" ? "M279 138Q300 132 321 138L323 154C326 178 305 168 300 192C295 168 274 178 277 154Z" : "M300 166C293 172 291 186 300 196C309 186 307 172 300 166Z";
      bo.push(`<path d="${yk}" fill="${NUDE}"/>` + (NECK === "illusion" ? `<path d="${yk}" fill="${C.bodice}" opacity=".25"/>` : ""));
      if (NECK === "illusion" && sparkles) for (let i = 0; i < 26; i++) { const x = 282 + R() * 36, y = 142 + R() * 34; if (y < 154 + Math.abs(x - 300) * 0.2 + 10) bo.push(chaton(x, y, 0.8 + R() * 0.6)); }
    }
    push(`<g clip-path="url(#${u}bo)">${bo.join("")}</g>`);
    if (NECK === "illusion") push(`<path d="M279 138Q300 132 321 138" fill="none" stroke="${url("m")}" stroke-width="1.6"/>`);
    // Waist seam, neckline and shoulder seams.
    push(piping(cD(seam), 3));
    if (sparkles) push(chain(cv([300 - HW + 4, Y + 1], ["Q", [300 - HW * 0.47, Y + DROP * 0.17], [300, PT]], ["Q", [300 + HW * 0.47, Y + DROP * 0.17], [300 + HW - 4, Y + 1]]), 5.6, 1.6, 8));
    push(piping(cD(neckline), 2.4));
    if (sparkles && d.collar === "none") push(chain(neckline, 5, 1.6, 4, 0.02, 0.98));
    push(piping("M236 166C250 160 264 156 277 154M323 154C336 156 350 160 364 166", 1.8));

    // Centre piece at the waist: a crest over the V point with wings of stones.
    if (d.emblem !== "none" && d.emblemAt === "waist") {
      const cy = PT - 32;
      let s = `<g${lite ? "" : ` filter="url(#${u}drop)"`}>`;
      if (sparkles) [-1, 1].forEach((sd) => [[32, 4, 16, -60], [44, 12, 15, -72], [50, 24, 13, -88], [46, 37, 12, -104], [36, 46, 10, -120], [26, 54, 8, -140]].forEach(([dx, dy, l, a], i) => { s += stone(i % 2 ? "marquise" : "pear", 300 + sd * dx, cy - 22 + dy, l, l * 0.45, sd * a, i % 2 ? url("s1") : url("s2"), i === 0); }));
      s += `<g transform="scale(3)">${X.emblemArt(Object.assign({}, d, { emblemAt: "chest" }), { shY: 0, wSeam: 0, hem: 0, bw: 19, chestY: cy / 3 - 1 }, u3, "chest")}</g>`;
      s += `<path d="M284 ${F(cy - 30)}L286 ${F(cy - 40)}L292 ${F(cy - 35)}L300 ${F(cy - 44)}L308 ${F(cy - 35)}L314 ${F(cy - 40)}L316 ${F(cy - 30)}Z" fill="${url("m")}" stroke="${shade(C.trim, -0.5)}" stroke-width=".7"/>`;
      if (sparkles) [[286, -40, 1.6], [300, -44, 2.2], [314, -40, 1.6]].forEach(([x, dy, r], i) => { s += chaton(x, cy + dy, r, null, i === 1); });
      push(s + "</g>");
    }
    if (d.emblem !== "none" && (d.emblemAt === "chest" || d.emblemAt === "shoulder")) push(`<g transform="scale(3)">${X.emblemArt(d, Object.assign({}, G3, { chestY: (d.panels === "drapes" ? PT - 60 : 250) / 3 }), u3, d.emblemAt)}</g>`);

    // ---------- shoulders ----------
    [-1, 1].forEach((s) => {
      const sx = (x) => 300 + s * (x - 300), Pt = (x, y) => F(sx(x)) + " " + F(y);
      switch (d.shoulder) {
        case "crystal":
          push(chain(cv([sx(240), 162], ["C", [sx(227), 166], [sx(218), 180], [sx(217), 196]]), 4.2, 2, 4) + chain(cv([sx(248), 162], ["C", [sx(236), 168], [sx(228), 182], [sx(227), 196]]), 4.6, 1.1));
          push(stone("pear", sx(236), 176, 12, 7, s * 55, url("s1"), true));
          break;
        case "pleats":
          for (let k = 0; k < 5; k++) { const a = -20 + k * 22, ar = (a * Math.PI) / 180, L = 34 - k * 2;
            const p = `M${Pt(232, 170)}Q${Pt(232 - Math.cos(ar) * L * 0.6 - 6, 170 + Math.sin(ar) * L * 0.6 - 8)} ${Pt(232 - Math.cos(ar) * L, 170 + Math.sin(ar) * L)}`;
            push(`<path d="${p}" fill="none" stroke="${shade(C.bodice, -0.5)}" stroke-width="7" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${C.bodice}" stroke-width="5.4" stroke-linecap="round"/><path d="${p}" fill="none" stroke="${shade(C.bodice, 0.45)}" stroke-width="1.6" stroke-linecap="round" transform="translate(-.8 -1)"/>`); }
          push(piping(`M${Pt(238, 164)}C${Pt(222, 160)} ${Pt(208, 172)} ${Pt(204, 196)}`, 1.6));
          break;
        case "ruffle": {
          const pid = id("rf" + (s + 1)); defs.push(`<radialGradient id="${pid}" cx=".4" cy=".35" r=".7"><stop offset="0" stop-color="${shade(C.panel, 0.45)}"/><stop offset=".6" stop-color="${C.panel}"/><stop offset="1" stop-color="${shade(C.panel, -0.45)}"/></radialGradient>`);
          even(cv([sx(242), 162], ["C", [sx(222), 164], [sx(210), 180], [sx(208), 214]]), 6).forEach(([x, y, a], i) => { push(`<ellipse cx="${F(x + s * -3)}" cy="${F(y - 2)}" rx="6" ry="8.5" fill="url(#${pid})" transform="rotate(${F(a + 90)} ${F(x)} ${F(y)})"/>`); if (sparkles && i % 2) push(chaton(x - s * 4, y - 4, 1.1)); });
          break;
        }
        case "bows": {
          const cx = sx(240), cy = 168, bf = fab("satin", C.panel, C.panel);
          push(cloth(`M${F(cx)} ${cy}C${F(cx - 18)} ${cy - 16} ${F(cx - 24)} ${cy + 6} ${F(cx)} ${cy}Z`, bf) + cloth(`M${F(cx)} ${cy}C${F(cx + 18)} ${cy - 16} ${F(cx + 24)} ${cy + 6} ${F(cx)} ${cy}Z`, bf));
          push(cloth(`M${F(cx - 2)} ${cy + 2}L${F(cx - 10)} ${cy + 22}L${F(cx - 4)} ${cy + 20}L${F(cx + 1)} ${cy + 3}ZM${F(cx + 2)} ${cy + 2}L${F(cx + 9)} ${cy + 24}L${F(cx + 13)} ${cy + 19}L${F(cx + 3)} ${cy + 1}Z`, bf));
          push(`<path d="M${F(cx)} ${cy}C${F(cx - 18)} ${cy - 16} ${F(cx - 24)} ${cy + 6} ${F(cx)} ${cy}C${F(cx + 18)} ${cy - 16} ${F(cx + 24)} ${cy + 6} ${F(cx)} ${cy}" fill="none" stroke="${shade(C.panel, -0.5)}" stroke-width=".8"/>` + chaton(cx, cy, 3.4, null, true));
          break;
        }
        case "florals":
          if (s === 1) {
            const rose = (x, y, r, c) => { const rg = id("ro" + Math.round(x)); defs.push(`<radialGradient id="${rg}" cx=".45" cy=".4" r=".65"><stop offset="0" stop-color="${shade(c, -0.35)}"/><stop offset=".5" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.35)}"/></radialGradient>`);
              let g = `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="url(#${rg})"/>`;
              for (let k = 0; k < 3; k++) g += `<path d="M${F(x - r * (0.8 - k * 0.22))} ${F(y + r * 0.1)}A${F(r * (0.8 - k * 0.22))} ${F(r * (0.7 - k * 0.2))} 0 0 1 ${F(x + r * (0.7 - k * 0.2))} ${F(y - r * 0.1)}" fill="none" stroke="${shade(c, -0.5)}" stroke-width="1" opacity=".7"/>`;
              return g; };
            [[372, 160, -30], [354, 196, 40], [384, 194, 100], [342, 168, -120]].forEach(([x, y, a]) => { const ar = (a * Math.PI) / 180; push(`<path d="M${x} ${y}Q${F(x + Math.cos(ar) * 9 - Math.sin(ar) * 5)} ${F(y + Math.sin(ar) * 9 + Math.cos(ar) * 5)} ${F(x + Math.cos(ar) * 16)} ${F(y + Math.sin(ar) * 16)}Q${F(x + Math.cos(ar) * 9 + Math.sin(ar) * 5)} ${F(y + Math.sin(ar) * 9 - Math.cos(ar) * 5)} ${x} ${y}Z" fill="${C.detail}" stroke="${shade(C.detail, -0.4)}" stroke-width=".6"/>`); });
            push(rose(360, 176, 11, C.motif) + rose(376, 186, 8, C.motif) + rose(348, 186, 7, C.panel));
            if (sparkles) push(chaton(360, 176, 2.4, null, true) + chaton(376, 186, 1.6) + chaton(348, 186, 1.4));
          }
          break;
        case "cape": if (s === 1) {
          const cp = "M262 150C226 150 198 170 192 214Q206 224 220 214Q236 230 252 216Q268 232 284 218Q300 234 316 218Q332 232 348 216Q364 230 380 214Q394 224 408 214C402 170 374 150 338 150Q300 160 262 150Z";
          push(`<path d="${cp}" fill="${C.collar}" opacity=".3"/><path d="${cp}" fill="none" stroke="${C.collar}" stroke-width="1" opacity=".7"/>`);
          if (sparkles) push(chain(cv([194, 214], ["Q", [206, 224], [220, 214]], ["Q", [236, 230], [252, 216]], ["Q", [268, 232], [284, 218]], ["Q", [300, 234], [316, 218]], ["Q", [332, 232], [348, 216]], ["Q", [364, 230], [380, 214]], ["Q", [394, 224], [406, 214]]), 4.6, 1.3, 7));
        } break;
        default: break;
      }
    });

    // ---------- collar ----------
    push(collarArt());

    function collarArt() {
      const c = C.collar, cf = fab(d.fabric === "ombre" ? "satin" : d.fabric, c, c);
      const stand = "M276 156C275 146 276 136 278 126Q290 131 298 131L300 140L302 131Q310 131 322 126C324 136 325 146 324 156Q300 162 276 156Z";
      switch (d.collar) {
        case "crystal": {
          let s = cloth(stand, cf) + piping("M278 126Q290 131 298 131L300 140L302 131Q310 131 322 126", 1.4) + piping("M276 156Q300 162 324 156", 1.8);
          even(cv([280, 131], ["Q", [290, 135], [297, 135]]), 3.2).concat(even(cv([303, 135], ["Q", [310, 135], [320, 131]]), 3.2)).forEach(([x, y]) => { s += pearl(x, y, 1.4); });
          even(cv([278, 151], ["Q", [300, 157], [322, 151]]), 3.4).forEach(([x, y]) => { s += pearl(x, y, 1.6); });
          if (sparkles) { [[285, 144, -14], [292, 145, -6], [308, 145, 6], [315, 144, 14]].forEach(([x, y, a], i) => { s += stone("marquise", x, y, 8, 3.4, a, i % 3 ? url("s1") : url("s2"), i === 1); }); s += chaton(300, 147, 2.6, null, true); }
          return s;
        }
        case "lace": {
          const band = "M277 156C276 148 277 140 279 134Q300 140 321 134C323 140 324 148 323 156Q300 162 277 156Z";
          let s = `<path d="${band}" fill="${c}" opacity=".85"/><path d="${band}" fill="url(#${u3}lace)" opacity=".8"/>`;
          for (let x = 280; x <= 320; x += 4) s += `<circle cx="${x}" cy="${F(134 + Math.pow((x - 300) / 21, 2) * -0 + (Math.abs(x - 300) < 21 ? 6 - Math.pow((x - 300) / 21, 2) * 6 : 0) - 1)}" r="2.2" fill="${c}"/>`;
          return s + piping("M277 156Q300 162 323 156", 1.6) + (sparkles ? chain(cv([280, 150], ["Q", [300, 156], [320, 150]]), 4, 1.1) : "");
        }
        case "ruffle": case "pleats": {
          let s = cloth(stand, cf);
          if (d.collar === "ruffle") for (let k = 0; k < 2; k++) even(cv([272, 132 + k * 12], ["Q", [300, 140 + k * 12], [328, 132 + k * 12]]), 5).forEach(([x, y]) => { s += `<ellipse cx="${F(x)}" cy="${F(y)}" rx="3.6" ry="6.5" fill="${shade(c, 0.15)}" stroke="${shade(c, -0.4)}" stroke-width=".6"/>`; });
          else { let z = "M272 156"; for (let i = 0; i <= 12; i++) z += `L${F(272 + i * 4.67)} ${i % 2 ? 128 : 120 + Math.abs(i - 6)}`; z += "L328 156Q300 164 272 156Z"; s = cloth(z, cf) + `<path d="${z}" fill="none" stroke="${shade(c, -0.45)}" stroke-width=".8"/>`; for (let i = 1; i < 12; i += 2) s += `<path d="M${F(272 + i * 4.67)} 129L300 157" stroke="${shade(c, -0.4)}" stroke-width=".7" opacity=".6"/>`; }
          return s + piping("M276 156Q300 162 324 156", 1.6) + (sparkles ? chaton(300, 148, 2.4, null, true) : "");
        }
        case "peter": {
          let s = "";
          [-1, 1].forEach((sd) => { const x = (v) => F(300 + sd * (v - 300)); const p = `M${x(298)} 170C${x(290)} 196 ${x(258)} 194 ${x(254)} 172C${x(252)} 162 ${x(262)} 155 ${x(276)} 154Q${x(286)} 168 ${x(298)} 170Z`; s += cloth(p, fab("satin", c, c)) + piping(`M${x(298)} 170C${x(290)} 196 ${x(258)} 194 ${x(254)} 172C${x(252)} 162 ${x(262)} 155 ${x(276)} 154`, 1.4); if (sparkles) s += chain(cv([300 + sd * (-6), 176], ["C", [300 + sd * (-14), 192], [300 + sd * (-40), 188], [300 + sd * (-43), 172]]), 4.6, 1.1); });
          return s;
        }
        case "queen": {
          // The front of the Queen collar: pearls down both sides of the V.
          let s = "";
          even(cv([277, 156], ["L", [300, 218]]), 4).concat(even(cv([323, 156], ["L", [300, 218]]), 4)).forEach(([x, y]) => { s += pearl(x, y, 1.6); });
          return s;
        }
        default: return "";
      }
    }
    function queenCollar() {
      const c = C.collar, H = 64, W = 58, y0 = 156;
      const outline = `M272 ${y0}C262 ${y0 - 24} 248 ${y0 - 46} ${300 - W} ${y0 - H - 6}Q300 ${y0 - H - 26} ${300 + W} ${y0 - H - 6}C352 ${y0 - 46} 338 ${y0 - 24} 328 ${y0}Z`;
      let rays = ""; for (let i = 0; i <= 14; i++) { const t = i / 14, x = 300 - W + 2 * W * t; rays += `M300 ${y0 + 4}L${F(x)} ${F(y0 - H - 6 - Math.sin(t * Math.PI) * 10)}`; }
      defs.push(`<clipPath id="${id("qc")}"><path d="${outline}"/></clipPath>`);
      let s = `<path d="${outline}" fill="${c}"/><g clip-path="url(#${u}qc)"><path d="${outline}" fill="url(#${u3}lace)" opacity=".5"/><path d="${rays}" stroke="${shade(c, -0.35)}" stroke-width="1" fill="none" opacity=".6"/><ellipse cx="300" cy="${y0}" rx="40" ry="34" fill="#000" opacity=".18"/><path d="${outline}" fill="url(#${u}side)"/></g>`;
      even(cv([272, y0], ["C", [262, y0 - 24], [248, y0 - 46], [300 - W, y0 - H - 6]], ["Q", [300, y0 - H - 26], [300 + W, y0 - H - 6]], ["C", [352, y0 - 46], [338, y0 - 24], [328, y0]]), 5).forEach(([x, y]) => { s += pearl(x, y, 2.1); });
      return s;
    }

    const vb = o.viewBox || (o.crop ? "112 64 376 476" : "100 40 400 560");
    return `<svg viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${o.label ? String(o.label).replace(/[<>&"]/g, "") : "Dress design"}"><defs>${defs.join("")}</defs>${out.join("")}</svg>`;
  }

  window.PID_SHEET = { draw };
})();
