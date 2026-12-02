/* Dancer avatars: a cartoon dancer each family builds for their child, instead of a photo.
   Skin, hair (including wigs and buns), headpiece, eyes, outfit and shoes, sized from the
   dancer's measurements. It shows on the dancer's page, next to their shamrock, and in the
   dress marketplace, where "See it on your dancer" puts a listed dress on the avatar with the
   fit check drawn on it. No photos of children are ever taken or stored. The avatar is saved
   on this phone only, with the rest of the dancer's details (dancer.avatar), and is in the backup. */
(function () {
  "use strict";

  // ---------- choices ----------
  const SKIN = [
    { id: "s1", c: "#fbe1cc" }, { id: "s2", c: "#f3caa6" }, { id: "s3", c: "#e4b08a" }, { id: "s4", c: "#cf9468" },
    { id: "s5", c: "#b07448" }, { id: "s6", c: "#8d5633" }, { id: "s7", c: "#6b3e24" }, { id: "s8", c: "#4a2a19" }
  ];
  const HAIR_COLOURS = [
    { id: "black", name: "Black", c: "#1d1916" }, { id: "darkbrown", name: "Dark brown", c: "#3a2417" }, { id: "brown", name: "Brown", c: "#6b4125" },
    { id: "auburn", name: "Auburn", c: "#8c3a1c" }, { id: "ginger", name: "Ginger", c: "#c8642c" }, { id: "blonde", name: "Blonde", c: "#d9ad5c" },
    { id: "lightblonde", name: "Light blonde", c: "#efd593" }, { id: "grey", name: "Grey", c: "#a7a5a1" }
  ];
  const HAIR = [
    { id: "bunwig", name: "Bun wig", wig: true }, { id: "wig", name: "Full curly wig", wig: true },
    { id: "bun", name: "Bun" }, { id: "ponytail", name: "Ponytail" }, { id: "long", name: "Long" }, { id: "braids", name: "Two plaits" },
    { id: "curly", name: "Curly" }, { id: "bob", name: "Bob" }, { id: "short", name: "Short" }, { id: "buzz", name: "Very short" }
  ];
  const HEAD = [{ id: "none", name: "Nothing" }, { id: "headband", name: "Headband" }, { id: "tiara", name: "Tiara" }, { id: "crown", name: "Crown" }, { id: "bow", name: "Big bow" }];
  const EYES = [{ id: "brown", c: "#4a2c17" }, { id: "hazel", c: "#7a5a2a" }, { id: "green", c: "#3d7a4a" }, { id: "blue", c: "#3a6ea8" }, { id: "grey", c: "#6d7b85" }];
  // Colours a dress can be. Names are what families write, so a listing's "Colours" text can be read.
  const COLOURS = [
    { id: "black", name: "Black", c: "#1b1b1f" }, { id: "white", name: "White", c: "#f7f7f4" }, { id: "silver", name: "Silver", c: "#c9ced6" },
    { id: "gold", name: "Gold", c: "#d4a93a" }, { id: "teal", name: "Teal", c: "#0f7c7d" }, { id: "turquoise", name: "Turquoise", c: "#2cc3c0" },
    { id: "royal", name: "Royal blue", c: "#2850b8" }, { id: "navy", name: "Navy", c: "#1d2b57" }, { id: "skyblue", name: "Sky blue", c: "#8cc8ee" },
    { id: "purple", name: "Purple", c: "#6a3aa8" }, { id: "lilac", name: "Lilac", c: "#c3a6e6" }, { id: "pink", name: "Pink", c: "#f4a7c6" },
    { id: "hotpink", name: "Hot pink", c: "#e6337f" }, { id: "red", name: "Red", c: "#cf2630" }, { id: "burgundy", name: "Burgundy", c: "#7a1e33" },
    { id: "coral", name: "Coral", c: "#f3836e" }, { id: "orange", name: "Orange", c: "#ef7d22" }, { id: "yellow", name: "Yellow", c: "#f3d33c" },
    { id: "lime", name: "Lime", c: "#9ad13b" }, { id: "green", name: "Green", c: "#2f9e44" }, { id: "emerald", name: "Emerald", c: "#0e7a4d" }
  ];
  const WORDS = { blue: "royal", "royal blue": "royal", aqua: "turquoise", mint: "turquoise", fuchsia: "hotpink", magenta: "hotpink", "baby pink": "pink",
    "light pink": "pink", wine: "burgundy", maroon: "burgundy", violet: "purple", lavender: "lilac", peach: "coral", cream: "white", ivory: "white",
    "light blue": "skyblue", "baby blue": "skyblue", "sky blue": "skyblue", "dark green": "emerald", "kelly green": "green", "neon green": "lime", "hot pink": "hotpink" };
  const STYLES = [
    { id: "modern", name: "Modern" }, { id: "classic", name: "Classic with cape" },
    { id: "capsleeve", name: "Short sleeves" }, { id: "boys", name: "Boys' costume" }
  ];
  const PATTERNS = [{ id: "crystals", name: "Crystals" }, { id: "swirls", name: "Celtic swirls" }, { id: "panels", name: "Colour panels" }, { id: "plain", name: "Plain" }];
  const OUTFITS = [{ id: "practice", name: "Practice clothes" }, { id: "class", name: "Class (all black)" }, { id: "dress", name: "Solo dress" }, { id: "boys", name: "Boys' costume" }];
  const SOCKS = [{ id: "poodle", name: "Poodle socks" }, { id: "tights", name: "Black tights" }, { id: "black", name: "Black socks" }];

  const col = (list, id, fb) => (list.find((x) => x.id === id) || list.find((x) => x.id === fb) || list[0]).c;
  const pick = (a) => a[Math.floor(Math.random() * a.length)];
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  function shade(hex, k) { // k < 0 darker, > 0 lighter
    const n = parseInt(hex.slice(1), 16); let r = n >> 16, g = (n >> 8) & 255, b = n & 255;
    const f = (x) => Math.round(k < 0 ? x * (1 + k) : x + (255 - x) * k);
    return "#" + [f(r), f(g), f(b)].map((x) => clamp(x, 0, 255).toString(16).padStart(2, "0")).join("");
  }
  const light = (hex) => { const n = parseInt(hex.slice(1), 16); return ((n >> 16) * 0.3 + ((n >> 8) & 255) * 0.59 + (n & 255) * 0.11) > 150; };

  const DEFAULT = { skin: "s2", hair: "bunwig", hairColor: "auburn", head: "tiara", headColor: "silver", eyes: "blue", freckles: false, glasses: false,
    outfit: "practice", socks: "poodle", dress: { style: "modern", main: "teal", accent: "coral", trim: "silver", pattern: "crystals" } };
  function norm(av) {
    av = Object.assign({}, DEFAULT, av || {});
    av.dress = Object.assign({}, DEFAULT.dress, (av || {}).dress || {});
    return av;
  }

  // Read a listing's "Colours" text (for example "Teal and gold with silver crystals") into up to 3 colours.
  function coloursFrom(text) {
    const t = " " + String(text || "").toLowerCase().replace(/[^a-z ]+/g, " ") + " ";
    const hits = [];
    Object.keys(WORDS).concat(COLOURS.map((c) => c.name.toLowerCase())).forEach((w) => {
      const i = t.indexOf(" " + w + " "); if (i < 0) return;
      const id = WORDS[w] || COLOURS.find((c) => c.name.toLowerCase() === w).id;
      hits.push({ i, id, len: w.length });
    });
    hits.sort((a, b) => a.i - b.i || b.len - a.len);
    const out = []; let end = -1;
    hits.forEach((h) => { if (h.i < end) return; end = h.i + h.len + 1; if (!out.includes(h.id)) out.push(h.id); });
    return out.slice(0, 3);
  }
  // A listing's look: what the seller chose, or a best guess from its colours.
  function lookOf(l) {
    if (l && l.look && l.look.main) return Object.assign({ style: "modern", pattern: "crystals" }, l.look, { guessed: false });
    const cs = coloursFrom(l && l.colours);
    const boys = l && l.category === "boys";
    return { style: boys ? "boys" : "modern", main: cs[0] || (boys ? "black" : "teal"), accent: cs[1] || (boys ? "teal" : "gold"),
      trim: cs[2] || (cs[1] === "silver" || cs[1] === "gold" ? cs[1] : "silver"), pattern: boys ? "plain" : "crystals", guessed: true };
  }

  // ---------- drawing ----------
  // av: the avatar. o: { uid, body (inches: chest, waist, hips, bodice, skirt, height), dress (a look), fit (rows from the fit check), bust }
  function draw(av, o) {
    av = norm(av); o = o || {};
    const u = (o.uid || "av") + Math.random().toString(36).slice(2, 6);
    const skin = col(SKIN, av.skin), skinD = shade(skin, -0.16), hairC = col(HAIR_COLOURS, av.hairColor, "brown"), hairD = shade(hairC, -0.3), hairL = shade(hairC, 0.22);
    const body = o.body || {};
    const H = Number(body.height) || 54;
    // Younger dancers have bigger heads compared with their bodies.
    const hr = clamp(39 - (H - 42) * 0.38, 26, 40);
    const cy = 20 + hr;
    const floor = 352;
    const neckY = cy + hr * 0.86, shY = cy + hr + 12;
    const L = floor - shY;
    const bodiceIn = Number(body.bodice) || 13;
    const waistY = shY + L * clamp(0.25 * bodiceIn / 13, 0.2, 0.3);
    const hipY = waistY + L * 0.1, kneeY = shY + L * 0.64, ankleY = floor - 16;
    const ch = Number(body.chest) || 28, wa = Number(body.waist) || 24, hi = Number(body.hips) || 29;
    const sw = clamp(ch * 0.78, 19, 34);       // half shoulder width
    const cw = clamp(ch * 0.72, 17, 31);       // half chest width
    const ww = clamp(wa * 0.7, 14, 28);        // half waist width
    const hw = clamp(hi * 0.74, 17, 32);       // half hip width
    const legW = clamp(hw * 0.42, 8, 13), legX = hw * 0.5;
    const armW = clamp(sw * 0.3, 6.5, 10);
    const hemWant = hipY + (kneeY - hipY) * 0.42; // where a solo dress hem sits on this dancer

    const P = [];
    const isBoy = av.outfit === "boys" || (o.dress && o.dress.style === "boys");
    const look = o.dress || (av.outfit === "dress" ? av.dress : av.outfit === "boys" ? Object.assign({}, av.dress, { style: "boys" }) : null);

    P.push(`<defs><radialGradient id="${u}ck"><stop offset="0" stop-color="#ff8f8f" stop-opacity=".55"/><stop offset="1" stop-color="#ff8f8f" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient></defs>`);
    if (!o.bust) P.push(`<ellipse cx="100" cy="${floor + 4}" rx="${hw + 26}" ry="7" fill="#000" opacity=".10"/>`);

    // Back hair and the classic dress's cape go behind everything.
    P.push(backHair(av, { cy, hr, hairC, hairD, hairL, shY, sw }));
    // Legs, socks and shoes.
    const sockC = av.socks === "tights" || av.socks === "black" || isBoy ? "#1b1b1f" : "#ffffff";
    const legsC = av.socks === "tights" ? "#26262b" : skin;
    [-1, 1].forEach((s) => {
      const x = 100 + s * legX;
      P.push(`<path d="M${x - legW} ${hipY}L${x - legW * 0.72} ${ankleY}L${x + legW * 0.72} ${ankleY}L${x + legW} ${hipY}Z" fill="${legsC}"/>`);
      if (av.socks === "poodle" && !isBoy) {
        const top = kneeY - 4;
        P.push(`<path d="M${x - legW * 0.86} ${top}L${x - legW * 0.74} ${ankleY + 1}L${x + legW * 0.74} ${ankleY + 1}L${x + legW * 0.86} ${top}Z" fill="#fff" stroke="#d6dcdf" stroke-width="1"/>`);
        P.push(`<path d="M${x - legW * 0.86} ${top + 5}h${legW * 1.72}M${x - legW * 0.84} ${top + 10}h${legW * 1.68}" stroke="#e3e7ea" stroke-width="1.4"/>`);
      } else if (isBoy) {
        P.push(`<path d="M${x - legW * 0.8} ${ankleY - 30}L${x - legW * 0.74} ${ankleY + 1}L${x + legW * 0.74} ${ankleY + 1}L${x + legW * 0.8} ${ankleY - 30}Z" fill="${sockC}"/>`);
      }
      // Soft shoes, toes turned out like a dancer's.
      const fx = x + s * 6;
      P.push(`<g transform="translate(${fx} ${floor - 5}) rotate(${s * 14})"><path d="M-9 -12Q-11 2 -4 4L14 4Q20 3 18 -3Q12 -8 7 -12Z" transform="scale(${s} 1)" fill="#141416"/>
        ${isBoy ? "" : `<path d="M-6 -10L4 -4M4 -10L-6 -4M-6 -6L4 0" stroke="#55555c" stroke-width="1.1" transform="scale(${s} 1)"/>`}</g>`);
    });

    // Neck and body.
    P.push(`<path d="M${100 - hr * 0.26} ${neckY - 6}L${100 - hr * 0.26} ${shY}L${100 + hr * 0.26} ${shY}L${100 + hr * 0.26} ${neckY - 6}Z" fill="${skinD}"/>`);
    const torso = `M${100 - sw} ${shY + 4}Q${100 - sw} ${shY - 3} ${100 - sw + 8} ${shY - 3}L${100 + sw - 8} ${shY - 3}Q${100 + sw} ${shY - 3} ${100 + sw} ${shY + 4}L${100 + cw} ${shY + (waistY - shY) * 0.45}L${100 + ww} ${waistY}L${100 + hw} ${hipY + 4}L${100 - hw} ${hipY + 4}L${100 - ww} ${waistY}L${100 - cw} ${shY + (waistY - shY) * 0.45}Z`;
    if (look) P.push(dressArt(look, { u, sw, cw, ww, hw, shY, waistY, hipY, kneeY, hemWant, neckY, hr, torso, legX, legW, ankleY, body, dress: o.dressMeasure }));
    else if (av.outfit === "class") {
      P.push(`<path d="${torso}" fill="#1b1b1f"/>`);
      P.push(`<path d="M${100 - ww - 2} ${waistY}L${100 - hw - 12} ${hipY + 30}Q100 ${hipY + 36} ${100 + hw + 12} ${hipY + 30}L${100 + ww + 2} ${waistY}Z" fill="#26262b"/>`);
    } else {
      P.push(`<path d="${torso}" fill="#0f7c7d"/><path d="M${100 - hw - 1} ${hipY - 6}L${100 - hw - 3} ${hipY + 26}L${100 - 2} ${hipY + 26}L100 ${hipY + 12}L${100 + 2} ${hipY + 26}L${100 + hw + 3} ${hipY + 26}L${100 + hw + 1} ${hipY - 6}Z" fill="#1b1b1f"/>`);
      P.push(shamrock(100, shY + (waistY - shY) * 0.42, 0.42, "#ffffff"));
    }
    P.push(`<path d="${torso}" fill="url(#${u}sh)" pointer-events="none"/>`);
    // Arms, straight down by the sides: the way Irish dancers hold them.
    const sleeve = look ? (look.style === "capsleeve" ? "cap" : "long") : av.outfit === "class" ? "cap" : "short";
    const handY = hipY + 18;
    [-1, 1].forEach((s) => {
      const x0 = 100 + s * (sw - armW * 0.5), x1 = 100 + s * (Math.max(hw, cw) + armW * 0.55);
      P.push(`<path d="M${x0 - armW} ${shY + 6}Q${x0 - armW} ${shY - 4} ${x0} ${shY - 3}Q${x0 + armW} ${shY - 4} ${x0 + armW} ${shY + 6}L${x1 + armW * 0.85} ${handY}L${x1 - armW * 0.85} ${handY}Z" fill="${skin}"/>`);
      P.push(`<circle cx="${x1}" cy="${handY + 3}" r="${armW * 0.95}" fill="${skin}"/>`);
      const sc = look ? (look.style === "boys" ? "#ffffff" : col(COLOURS, look.main)) : av.outfit === "class" ? "#1b1b1f" : "#0f7c7d";
      const end = sleeve === "long" ? handY - 2 : sleeve === "cap" ? shY + 18 : shY + 26;
      const t = (end - shY) / (handY - shY), xe = x0 + (x1 - x0) * t;
      P.push(`<path d="M${x0 - armW - 1} ${shY + 6}Q${x0 - armW - 1} ${shY - 5} ${x0} ${shY - 4}Q${x0 + armW + 1} ${shY - 5} ${x0 + armW + 1} ${shY + 6}L${xe + armW * 0.95} ${end}L${xe - armW * 0.95} ${end}Z" fill="${sc}" stroke="${shade(sc, -0.15)}" stroke-width="1"/>`);
      if (look && sleeve === "long" && look.style !== "boys") P.push(`<path d="M${xe - armW * 0.95} ${end - 5}L${xe + armW * 0.95} ${end - 5}L${xe + armW * 0.95} ${end}L${xe - armW * 0.95} ${end}Z" fill="${col(COLOURS, look.trim)}"/>`);
    });


    // Head.
    P.push(`<ellipse cx="${100 - hr * 0.96}" cy="${cy + 4}" rx="${hr * 0.16}" ry="${hr * 0.22}" fill="${skinD}"/><ellipse cx="${100 + hr * 0.96}" cy="${cy + 4}" rx="${hr * 0.16}" ry="${hr * 0.22}" fill="${skinD}"/>`);
    P.push(`<ellipse cx="100" cy="${cy}" rx="${hr * 0.94}" ry="${hr}" fill="${skin}"/>`);
    P.push(face(av, { cy, hr, u, skinD }));
    P.push(frontHair(av, { cy, hr, hairC, hairD, hairL }));
    P.push(headpiece(av, { cy, hr }));

    // Fit markers drawn on the dancer.
    if (o.fit && o.fit.rows && o.fit.rows.length) P.push(fitMarks(o.fit.rows, { sw, cw, ww, shY, waistY, hemWant, o }));

    const vb = o.bust ? `20 0 160 ${Math.round(shY + 46)}` : "0 0 200 364";
    return `<svg class="av-svg" viewBox="${vb}" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="${esc(o.label || "Dancer avatar")}">${P.join("")}</svg>`;
  }
  const esc = (s) => String(s == null ? "" : s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

  function shamrock(x, y, s, c) {
    const leaf = "M0 0C-5 -4 -12 -6 -13.5 -12C-15 -18 -8 -20.5 -4.5 -16.5C-5.5 -22 2 -25 4.5 -19.5C7 -15 4 -8 0 0Z";
    return `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}">${[0, 120, 240].map((a) => `<path d="${leaf}" transform="rotate(${a + 15})"/>`).join("")}<path d="M0 0q2 10 7 14" stroke="${c}" stroke-width="2.4" fill="none"/></g>`;
  }

  function face(av, g) {
    const { cy, hr, u } = g; const e = col(EYES, av.eyes, "brown");
    const ex = hr * 0.36, ey = cy + hr * 0.08, er = hr * 0.13;
    const out = [];
    out.push(`<ellipse cx="${100 - hr * 0.52}" cy="${cy + hr * 0.38}" rx="${hr * 0.2}" ry="${hr * 0.13}" fill="url(#${u}ck)"/><ellipse cx="${100 + hr * 0.52}" cy="${cy + hr * 0.38}" rx="${hr * 0.2}" ry="${hr * 0.13}" fill="url(#${u}ck)"/>`);
    [-1, 1].forEach((s) => {
      const x = 100 + s * ex;
      out.push(`<ellipse cx="${x}" cy="${ey}" rx="${er * 0.9}" ry="${er * 1.12}" fill="#fff"/><ellipse cx="${x}" cy="${ey + er * 0.1}" rx="${er * 0.68}" ry="${er * 0.86}" fill="${e}"/><circle cx="${x}" cy="${ey + er * 0.14}" r="${er * 0.38}" fill="#151515"/><circle cx="${x + er * 0.28}" cy="${ey - er * 0.3}" r="${er * 0.26}" fill="#fff"/>`);
      out.push(`<path d="M${x - er * 1.1} ${ey - er * 1.75}q${er * 1.1} ${-er * 0.7} ${er * 2.2} 0" stroke="${shade(col(HAIR_COLOURS, av.hairColor, "brown"), -0.25)}" stroke-width="${hr * 0.055}" fill="none" stroke-linecap="round"/>`);
    });
    out.push(`<path d="M${100 - hr * 0.2} ${cy + hr * 0.42}q${hr * 0.2} ${hr * 0.2} ${hr * 0.4} 0" stroke="#7a2e2a" stroke-width="${hr * 0.07}" fill="none" stroke-linecap="round"/>`);
    out.push(`<path d="M${100 - hr * 0.04} ${cy + hr * 0.24}q${hr * 0.05} ${hr * 0.05} ${hr * 0.1} 0" stroke="${g.skinD}" stroke-width="${hr * 0.05}" fill="none" stroke-linecap="round"/>`);
    if (av.freckles) [[-0.5, 0.26], [-0.42, 0.34], [-0.58, 0.33], [0.5, 0.26], [0.42, 0.34], [0.58, 0.33], [-0.34, 0.27], [0.34, 0.27]].forEach(([dx, dy]) => out.push(`<circle cx="${100 + dx * hr}" cy="${cy + dy * hr}" r="${hr * 0.028}" fill="#a35a35" opacity=".7"/>`));
    if (av.glasses) out.push(`<g fill="none" stroke="#2c2c34" stroke-width="${hr * 0.05}"><circle cx="${100 - ex}" cy="${ey}" r="${er * 1.55}"/><circle cx="${100 + ex}" cy="${ey}" r="${er * 1.55}"/><path d="M${100 - ex + er * 1.55} ${ey}h${2 * ex - er * 3.1}"/></g>`);
    return out.join("");
  }

  // Ringlet curls, the look of an Irish dance wig.
  function curls(cx, cy, rx, ry, n, r, c, cd, cl, seed) {
    let s = seed || 1; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const out = [];
    for (let i = 0; i < n; i++) {
      const a = rnd() * Math.PI * 2, d = Math.sqrt(rnd());
      const x = cx + Math.cos(a) * rx * d, y = cy + Math.sin(a) * ry * d, rr = r * (0.8 + rnd() * 0.4);
      out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${rr.toFixed(1)}" fill="${c}" stroke="${cd}" stroke-width="1.1"/><path d="M${(x - rr * 0.5).toFixed(1)} ${(y - rr * 0.1).toFixed(1)}a${(rr * 0.5).toFixed(1)} ${(rr * 0.5).toFixed(1)} 0 0 1 ${(rr * 0.8).toFixed(1)} ${(-rr * 0.3).toFixed(1)}" stroke="${cl}" stroke-width="1.3" fill="none" stroke-linecap="round"/>`);
    }
    return out.join("");
  }
  function ringlets(x, top, len, r, c, cd, cl) {
    const out = []; let y = top, i = 0;
    while (y < top + len) { const xx = x + (i % 2 ? r * 0.35 : -r * 0.35); out.push(`<ellipse cx="${xx}" cy="${y}" rx="${r}" ry="${r * 1.15}" fill="${c}" stroke="${cd}" stroke-width="1.1"/><path d="M${xx - r * 0.5} ${y - r * 0.2}q${r * 0.5} ${-r * 0.6} ${r} 0" stroke="${cl}" stroke-width="1.2" fill="none"/>`); y += r * 1.55; i++; }
    return out.join("");
  }

  function backHair(av, g) {
    const { cy, hr, hairC, hairD, hairL, shY } = g;
    switch (av.hair) {
      case "wig": {
        let s = ""; for (let i = -5; i <= 5; i++) { if (Math.abs(i) < 2) continue; const x = 100 + i * hr * 0.24; s += ringlets(x, cy + hr * 0.1, hr * (1.5 - Math.abs(i) * 0.04) + (shY - cy) * 0.6, hr * 0.17, hairC, hairD, hairL); }
        return s + curls(100, cy - hr * 0.2, hr * 1.05, hr * 0.9, 46, hr * 0.17, hairC, hairD, hairL, 7);
      }
      case "long": return `<path d="M${100 - hr * 0.98} ${cy}Q${100 - hr * 1.15} ${cy + hr * 1.9} ${100 - hr * 0.85} ${shY + hr * 1.3}L${100 + hr * 0.85} ${shY + hr * 1.3}Q${100 + hr * 1.15} ${cy + hr * 1.9} ${100 + hr * 0.98} ${cy}Z" fill="${hairD}"/>`;
      case "ponytail": return `<path d="M${100 + hr * 0.75} ${cy - hr * 0.55}q${hr * 0.75} ${hr * 0.25} ${hr * 0.55} ${hr * 1.6}q${-hr * 0.1} ${hr * 0.5} ${-hr * 0.35} ${hr * 0.8}q${hr * 0.15} ${-hr * 0.9} ${-hr * 0.35} ${-hr * 1.8}Z" fill="${hairC}" stroke="${hairD}" stroke-width="1.2"/>`;
      case "curly": return curls(100, cy - hr * 0.1, hr * 1.12, hr * 1.02, 40, hr * 0.24, hairC, hairD, hairL, 3);
      case "bob": return `<path d="M${100 - hr * 1.04} ${cy - hr * 0.1}Q${100 - hr * 1.14} ${cy + hr * 0.95} ${100 - hr * 0.86} ${cy + hr * 1.02}L${100 + hr * 0.86} ${cy + hr * 1.02}Q${100 + hr * 1.14} ${cy + hr * 0.95} ${100 + hr * 1.04} ${cy - hr * 0.1}Z" fill="${hairD}"/>`;
      case "braids": return [-1, 1].map((s) => `<g>${Array.from({ length: 6 }, (_, i) => `<ellipse cx="${100 + s * hr * 0.95}" cy="${cy + hr * 0.5 + i * hr * 0.3}" rx="${hr * 0.15}" ry="${hr * 0.19}" fill="${i % 2 ? hairC : hairL}" stroke="${hairD}" stroke-width="1"/>`).join("")}<rect x="${100 + s * hr * 0.95 - hr * 0.09}" y="${cy + hr * 2.2}" width="${hr * 0.18}" height="${hr * 0.12}" rx="2" fill="#f3836e"/></g>`).join("");
      default: return "";
    }
  }

  function frontHair(av, g) {
    const { cy, hr, hairC, hairD, hairL } = g;
    const cap = (low) => `<path d="M${100 - hr * 0.99} ${cy + hr * low}Q${100 - hr * 1.06} ${cy - hr * 1.08} 100 ${cy - hr * 1.06}Q${100 + hr * 1.06} ${cy - hr * 1.08} ${100 + hr * 0.99} ${cy + hr * low}Q${100 + hr * 0.78} ${cy - hr * 0.5} ${100 + hr * 0.2} ${cy - hr * 0.6}Q100 ${cy - hr * 0.42} ${100 - hr * 0.3} ${cy - hr * 0.58}Q${100 - hr * 0.8} ${cy - hr * 0.48} ${100 - hr * 0.99} ${cy + hr * low}Z" fill="${hairC}" stroke="${hairD}" stroke-width="1.1"/><path d="M${100 - hr * 0.4} ${cy - hr * 0.92}q${hr * 0.35} ${-hr * 0.12} ${hr * 0.6} ${-hr * 0.05}" stroke="${hairL}" stroke-width="${hr * 0.07}" fill="none" stroke-linecap="round" opacity=".8"/>`;
    switch (av.hair) {
      case "bun": return cap(0.05) + `<circle cx="100" cy="${cy - hr * 1.12}" r="${hr * 0.34}" fill="${hairC}" stroke="${hairD}" stroke-width="1.2"/><path d="M${100 - hr * 0.18} ${cy - hr * 1.2}q${hr * 0.18} ${-hr * 0.12} ${hr * 0.3} 0" stroke="${hairL}" stroke-width="1.6" fill="none"/>`;
      case "bunwig": return cap(0.05) + curls(100, cy - hr * 1.12, hr * 0.62, hr * 0.42, 26, hr * 0.16, hairC, hairD, hairL, 11);
      case "wig": return cap(0.1) + curls(100, cy - hr * 0.86, hr * 0.86, hr * 0.26, 16, hr * 0.15, hairC, hairD, hairL, 5);
      case "curly": return curls(100, cy - hr * 0.78, hr * 0.92, hr * 0.32, 18, hr * 0.2, hairC, hairD, hairL, 9);
      case "short": return `<path d="M${100 - hr * 0.98} ${cy - hr * 0.05}Q${100 - hr * 1.1} ${cy - hr * 1.12} 100 ${cy - hr * 1.08}Q${100 + hr * 1.1} ${cy - hr * 1.12} ${100 + hr * 0.98} ${cy - hr * 0.05}Q${100 + hr * 0.9} ${cy - hr * 0.55} ${100 + hr * 0.5} ${cy - hr * 0.56}L${100 + hr * 0.35} ${cy - hr * 0.42}L${100 + hr * 0.1} ${cy - hr * 0.6}L${100 - hr * 0.25} ${cy - hr * 0.44}L${100 - hr * 0.5} ${cy - hr * 0.6}Q${100 - hr * 0.9} ${cy - hr * 0.55} ${100 - hr * 0.98} ${cy - hr * 0.05}Z" fill="${hairC}" stroke="${hairD}" stroke-width="1.1"/>`;
      case "buzz": return `<path d="M${100 - hr * 0.94} ${cy - hr * 0.2}Q${100 - hr * 0.98} ${cy - hr * 1.02} 100 ${cy - hr * 1.0}Q${100 + hr * 0.98} ${cy - hr * 1.02} ${100 + hr * 0.94} ${cy - hr * 0.2}Q100 ${cy - hr * 0.66} ${100 - hr * 0.94} ${cy - hr * 0.2}Z" fill="${hairC}" opacity=".9"/>`;
      case "bob": return cap(0.3);
      case "ponytail": case "long": case "braids": default: return cap(0.15);
    }
  }

  function headpiece(av, g) {
    const { cy, hr } = g; const c = col(COLOURS, av.headColor, "silver"), cd = shade(c, -0.3);
    const top = av.hair === "bunwig" || av.hair === "bun" ? cy - hr * 0.98 : cy - hr * 0.92;
    switch (av.head) {
      case "headband": return `<path d="M${100 - hr * 0.95} ${cy - hr * 0.3}Q100 ${top - hr * 0.22} ${100 + hr * 0.95} ${cy - hr * 0.3}" stroke="${c}" stroke-width="${hr * 0.16}" fill="none" stroke-linecap="round"/>${[-0.5, -0.2, 0.1, 0.4].map((x, i) => `<circle cx="${100 + x * hr + hr * 0.05}" cy="${top + (Math.abs(x) * hr * 0.42) - hr * 0.03 + 2}" r="${hr * 0.045}" fill="#fff"/>`).join("")}`;
      case "tiara": return `<g transform="translate(100 ${top + hr * 0.04})"><path d="M${-hr * 0.62} ${hr * 0.12}Q0 ${-hr * 0.12} ${hr * 0.62} ${hr * 0.12}L${hr * 0.48} ${-hr * 0.06}L${hr * 0.26} ${-hr * 0.02}L0 ${-hr * 0.3}L${-hr * 0.26} ${-hr * 0.02}L${-hr * 0.48} ${-hr * 0.06}Z" fill="${c}" stroke="${cd}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="0" cy="${-hr * 0.12}" r="${hr * 0.06}" fill="#8fd6f5"/><circle cx="${-hr * 0.3}" cy="${hr * 0.02}" r="${hr * 0.04}" fill="#fff"/><circle cx="${hr * 0.3}" cy="${hr * 0.02}" r="${hr * 0.04}" fill="#fff"/></g>`;
      case "crown": return `<g transform="translate(100 ${top - hr * 0.02})"><path d="M${-hr * 0.5} ${hr * 0.14}L${-hr * 0.56} ${-hr * 0.3}L${-hr * 0.26} ${-hr * 0.06}L0 ${-hr * 0.42}L${hr * 0.26} ${-hr * 0.06}L${hr * 0.56} ${-hr * 0.3}L${hr * 0.5} ${hr * 0.14}Z" fill="${c}" stroke="${cd}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="0" cy="${-hr * 0.42}" r="${hr * 0.07}" fill="#f3836e"/><circle cx="${-hr * 0.56}" cy="${-hr * 0.3}" r="${hr * 0.05}" fill="#8fd6f5"/><circle cx="${hr * 0.56}" cy="${-hr * 0.3}" r="${hr * 0.05}" fill="#8fd6f5"/></g>`;
      case "bow": return `<g transform="translate(${100 + hr * 0.55} ${top + hr * 0.12}) rotate(18)"><path d="M0 0L${-hr * 0.42} ${-hr * 0.26}L${-hr * 0.42} ${hr * 0.26}Z M0 0L${hr * 0.42} ${-hr * 0.26}L${hr * 0.42} ${hr * 0.26}Z" fill="${c}" stroke="${cd}" stroke-width="1.2" stroke-linejoin="round"/><circle r="${hr * 0.1}" fill="${cd}"/></g>`;
      default: return "";
    }
  }

  // A solo dress, a classic dress with cape, or a boys' costume, in the chosen colours.
  // If the dress's measurements are known, it's drawn at its real size on the dancer:
  // a short skirt sits higher, a tight bodice shows strain lines.
  function dressArt(look, g) {
    const m = col(COLOURS, look.main), a = col(COLOURS, look.accent), t = col(COLOURS, look.trim);
    const md = shade(m, -0.22), td = shade(t, -0.25);
    const { sw, cw, ww, hw, shY, waistY, hipY, kneeY, hemWant, neckY, hr, body, dress } = g;
    const out = [];
    if (look.style === "boys") {
      // White shirt, waistcoat, tie, black trousers.
      out.push(`<path d="M${100 - hw - 1} ${hipY - 4}L${100 - hw + 1} ${g.ankleY - 22}L${100 - 3} ${g.ankleY - 22}L100 ${hipY + 20}L${100 + 3} ${g.ankleY - 22}L${100 + hw - 1} ${g.ankleY - 22}L${100 + hw + 1} ${hipY - 4}Z" fill="#1d1d22"/>`);
      out.push(`<path d="${g.torso}" fill="#ffffff" stroke="#e1e5e8" stroke-width="1"/>`);
      out.push(`<path d="M${100 - sw + 3} ${shY + 2}L${100 - hw} ${hipY + 6}L${100 - 4} ${hipY + 12}L${100 - 9} ${shY + 18}Q${100 - 12} ${shY + 2} ${100 - sw + 3} ${shY + 2}Z M${100 + sw - 3} ${shY + 2}L${100 + hw} ${hipY + 6}L${100 + 4} ${hipY + 12}L${100 + 9} ${shY + 18}Q${100 + 12} ${shY + 2} ${100 + sw - 3} ${shY + 2}Z" fill="${m}"/>`);
      if (look.pattern !== "plain") out.push(`<path d="M${100 - hw + 6} ${hipY - 6}q${-4} ${-14} ${4} ${-24}M${100 + hw - 6} ${hipY - 6}q${4} ${-14} ${-4} ${-24}" stroke="${t}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
      [0, 1, 2].forEach((i) => out.push(`<circle cx="${100 + 7}" cy="${waistY - 18 + i * 12}" r="2.2" fill="${t}"/>`));
      out.push(`<path d="M${100 - 4} ${shY - 1}L${100 + 4} ${shY - 1}L${100 + 5} ${waistY - 2}L100 ${waistY + 6}L${100 - 5} ${waistY - 2}Z" fill="${a}"/>`);
      return out.join("");
    }
    // Measured dress on a measured dancer: work out where the seams land.
    const pxIn = (hemWant - waistY) / (Number(body.skirt) || 15);
    let wSeam = waistY, hem = look.style === "classic" ? hemWant + (kneeY - hemWant) * 0.55 : hemWant;
    let tight = 0, loose = 0;
    if (dress) {
      if (dress.bodice && body.bodice) wSeam = waistY + (dress.bodice - body.bodice) * ((waistY - neckY) / body.bodice);
      if (dress.skirt && body.skirt) hem = wSeam + dress.skirt * pxIn;
      const dc = Number(dress.chest) - Number(body.chest || 0), dw = Number(dress.waist) - Number(body.waist || 0);
      if (dress.chest && body.chest) { if (dc < 0.5) tight = Math.max(tight, 0.5 - dc); if (dc > 2.5) loose = Math.max(loose, dc - 2.5); }
      if (dress.waist && body.waist) { if (dw < 0.5) tight = Math.max(tight, 0.5 - dw); if (dw > 2.5) loose = Math.max(loose, dw - 2.5); }
    }
    const grow = clamp(loose * 1.6, 0, 9);
    const bw = cw + grow, bww = ww + grow, bsw = sw + grow * 0.5;
    const bodice = `M${100 - bsw} ${shY + 4}Q${100 - bsw} ${shY - 3} ${100 - bsw + 8} ${shY - 3}L${100 - hr * 0.3} ${shY - 3}Q100 ${shY + 7} ${100 + hr * 0.3} ${shY - 3}L${100 + bsw - 8} ${shY - 3}Q${100 + bsw} ${shY - 3} ${100 + bsw} ${shY + 4}L${100 + bw} ${shY + (wSeam - shY) * 0.45}L${100 + bww} ${wSeam}L${100 - bww} ${wSeam}L${100 - bw} ${shY + (wSeam - shY) * 0.45}Z`;
    // Skirt: stiff and flared (modern) or softer and longer (classic).
    const flare = look.style === "classic" ? 2.0 : 2.9;
    const hemW = Math.max(hw + 6, bww * flare) + (hem - wSeam) * 0.12;
    const skirt = `M${100 - bww} ${wSeam}L${100 - hemW} ${hem - 4}Q100 ${hem + 9} ${100 + hemW} ${hem - 4}L${100 + bww} ${wSeam}Z`;
    // The classic dress's cape hangs from the shoulders, behind the skirt.
    if (look.style === "classic") {
      const cb = hem + 10, cwid = hemW + 4;
      out.push(`<path d="M${100 - bsw + 2} ${shY}L${100 - cwid} ${cb - 6}Q100 ${cb + 8} ${100 + cwid} ${cb - 6}L${100 + bsw - 2} ${shY}Z" fill="${shade(m, -0.2)}"/><path d="M${100 - cwid + 2} ${cb - 7}Q100 ${cb + 6} ${100 + cwid - 2} ${cb - 7}" stroke="${t}" stroke-width="3" fill="none"/>`);
    }
    out.push(`<path d="${skirt}" fill="${m}"/>`);
    if (look.pattern === "panels") {
      for (let i = -2; i <= 2; i += 2) {
        const x0 = 100 + i * bww * 0.2, x1 = 100 + i * hemW * 0.2;
        out.push(`<path d="M${x0 - bww * 0.1} ${wSeam}L${x1 - hemW * 0.11} ${hem - 1 + Math.abs(i) * -1.5}L${x1 + hemW * 0.11} ${hem - 1 + Math.abs(i) * -1.5}L${x0 + bww * 0.1} ${wSeam}Z" fill="${a}"/>`);
      }
    } else out.push(`<path d="M${100 - bww * 0.45} ${wSeam}L${100 - hemW * 0.42} ${hem}Q100 ${hem + 6} ${100 + hemW * 0.42} ${hem}L${100 + bww * 0.45} ${wSeam}Z" fill="${a}"/>`);
    if (look.pattern === "swirls") {
      const yc = wSeam + (hem - wSeam) * 0.55, r = (hem - wSeam) * 0.16;
      [-1, 0, 1].forEach((s) => { const x = 100 + s * hemW * 0.58; out.push(`<path d="M${x} ${yc}m${-r} 0a${r} ${r} 0 1 1 ${r * 2} 0a${r * 0.66} ${r * 0.66} 0 1 1 ${-r * 1.33} 0a${r * 0.33} ${r * 0.33} 0 1 1 ${r * 0.66} 0" stroke="${t}" stroke-width="2" fill="none"/>`); });
      out.push(`<path d="M${100 - bww * 0.35} ${wSeam + 6}q${bww * 0.35} ${(hem - wSeam) * 0.5} ${bww * 0.7} 0" stroke="${t}" stroke-width="1.8" fill="none"/>`);
    }
    out.push(`<path d="M${100 - hemW} ${hem - 4}Q100 ${hem + 9} ${100 + hemW} ${hem - 4}" stroke="${t}" stroke-width="4" fill="none"/>`);
    out.push(`<path d="${skirt}" fill="none" stroke="${md}" stroke-width="1.2"/>`);
    // Bodice.
    out.push(`<path d="${bodice}" fill="${m}" stroke="${md}" stroke-width="1.2"/>`);
    out.push(`<path d="M${100 - bww * 0.5} ${wSeam}L100 ${shY + (wSeam - shY) * 0.3}L${100 + bww * 0.5} ${wSeam}Z" fill="${a}"/>`);
    out.push(`<path d="M${100 - hr * 0.3} ${shY - 3}Q100 ${shY + 7} ${100 + hr * 0.3} ${shY - 3}" stroke="${t}" stroke-width="3" fill="none"/>`);
    out.push(`<path d="M${100 - bww} ${wSeam}L${100 + bww} ${wSeam}" stroke="${t}" stroke-width="3"/>`);
    if (look.pattern === "crystals" || look.pattern === "swirls" || look.pattern === "panels") {
      let s = 5; const rnd = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
      const n = look.pattern === "crystals" ? 34 : 14;
      for (let i = 0; i < n; i++) {
        const onSkirt = rnd() < 0.6;
        const y = onSkirt ? wSeam + 4 + rnd() * (hem - wSeam - 10) : shY + 6 + rnd() * (wSeam - shY - 10);
        const half = onSkirt ? bww + (hemW - bww) * ((y - wSeam) / (hem - wSeam)) - 4 : bw - 6;
        const x = 100 + (rnd() * 2 - 1) * half;
        out.push(`<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(1 + rnd() * 1.1).toFixed(1)}" fill="${light(m) ? td : "#ffffff"}" opacity=".9"/>`);
      }
    }
    // A dress that's too small pulls: draw strain lines across the bodice.
    if (tight > 0.01) for (let i = 0; i < 3; i++) { const y = shY + 14 + i * 9; out.push(`<path d="M${100 - bw + 4} ${y}q${bw * 0.5} 5 ${bw - 4} 0q${bw * 0.5} -5 ${bw - 4} 0" stroke="${md}" stroke-width="1.4" fill="none" opacity=".9"/>`); }
    return out.join("");
  }

  // Labelled markers for the fit check, at the chest, waist and shoulders:
  // green fits, amber close or needs letting out, red too small or too big.
  function fitMarks(rows, g) {
    const { sw, cw, ww, shY, waistY } = g;
    const C = { good: "#2f9e44", alter: "#d97f00", close: "#d97f00", small: "#d43c2f", big: "#d43c2f" };
    const ICON = { good: "✓", alter: "!", close: "?", small: "✕", big: "✕" };
    const at = { shoulders: [shY + 1, sw, "Shoulders"], chest: [shY + (waistY - shY) * 0.42, cw, "Chest"], waist: [waistY, ww, "Waist"] };
    const out = []; const used = [];
    rows.forEach((r) => {
      const p = at[r.m.k]; if (!p) return;
      let y = p[0]; while (used.some((u) => Math.abs(u - y) < 17)) y += 17; used.push(y);
      const x = 100 + Math.max(sw, cw) + 8, w = p[2].length * 5.4 + 20;
      out.push(`<g class="av-mark"><path d="M${100 - p[1] + 3} ${p[0]}H${100 + p[1] + 2}L${x} ${y}" stroke="${C[r.v]}" stroke-width="1.5" stroke-dasharray="3 2" fill="none"/><rect x="${x}" y="${y - 7.5}" width="${w}" height="15" rx="7.5" fill="${C[r.v]}"/><text x="${x + 7}" y="${y + 3.6}" font-size="9.5" font-weight="700" fill="#fff" font-family="Arial,sans-serif">${p[2]} ${ICON[r.v]}</text></g>`);
    });
    return out.join("");
  }

  // ---------- the builder screen and the hooks ----------
  window.PID_AVATAR = function (A) {
    const { esc: e, toast } = A;
    const S = () => A.S();
    const dancerOf = (id) => S().dancers.find((d) => d.id === id) || S().dancers[0];
    const bodyOf = (dn) => Object.assign({}, ((S().fit || {})[dn.id]) || {}, dn.avatar && dn.avatar.height ? { height: dn.avatar.height } : {});
    let tab = "look";

    const sw = (list, key, cur, label) => `<div class="av-swatches" role="group" aria-label="${e(label)}">${list.map((x) => `<button type="button" class="av-sw ${x.id === cur ? "on" : ""}" style="--c:${x.c}" data-av="${key}" data-v="${x.id}" title="${e(x.name || "")}" aria-label="${e(x.name || x.id)}" aria-pressed="${x.id === cur}"></button>`).join("")}</div>`;
    const chips = (list, key, cur) => `<div class="av-chips">${list.map((x) => `<button type="button" class="${x.id === cur ? "on" : ""}" data-av="${key}" data-v="${x.id}">${e(x.name)}</button>`).join("")}</div>`;

    function screen(parts) {
      const dn = dancerOf(parts[1]);
      if (!dn) return { title: "Dancer avatar", tab: "scores", back: true, html: `<div class="empty">Add your dancer first.<br><a class="btn" href="#/dancer/new" style="margin-top:10px">Add a dancer</a></div>` };
      const av = norm(dn.avatar); const body = bodyOf(dn);
      const unitCm = (() => { try { return localStorage.getItem("pid.market.unit") === "cm"; } catch (x) { return false; } })();
      const hVal = av.height ? (unitCm ? Math.round(av.height * 2.54) : av.height) : "";
      const fitN = Object.keys((S().fit || {})[dn.id] || {}).filter((k) => ((S().fit || {})[dn.id] || {})[k]).length;
      let panel = "";
      if (tab === "look") panel = `
        <h3>Skin</h3>${sw(SKIN, "skin", av.skin, "Skin tone")}
        <h3>Eyes</h3>${sw(EYES, "eyes", av.eyes, "Eye colour")}
        <div class="av-chips"><button type="button" class="${av.freckles ? "on" : ""}" data-av="freckles">Freckles</button><button type="button" class="${av.glasses ? "on" : ""}" data-av="glasses">Glasses</button></div>`;
      else if (tab === "hair") panel = `
        <h3>Hair or wig</h3>${chips(HAIR, "hair", av.hair)}
        <h3>Colour</h3>${sw(HAIR_COLOURS, "hairColor", av.hairColor, "Hair colour")}
        <h3>On the head</h3>${chips(HEAD, "head", av.head)}
        ${av.head !== "none" ? sw(COLOURS, "headColor", av.headColor, "Headpiece colour") : ""}`;
      else if (tab === "outfit") panel = `
        <h3>Wearing</h3>${chips(OUTFITS, "outfit", av.outfit)}
        ${av.outfit === "dress" || av.outfit === "boys" ? `
          ${av.outfit === "dress" ? `<h3>Style</h3>${chips(STYLES.filter((s) => s.id !== "boys"), "d.style", av.dress.style)}` : ""}
          <h3>Main colour</h3>${sw(COLOURS, "d.main", av.dress.main, "Main colour")}
          <h3>Second colour</h3>${sw(COLOURS, "d.accent", av.dress.accent, "Second colour")}
          <h3>Trim and crystals</h3>${sw(COLOURS, "d.trim", av.dress.trim, "Trim colour")}
          ${av.outfit === "dress" ? `<h3>Pattern</h3>${chips(PATTERNS, "d.pattern", av.dress.pattern)}` : ""}` : ""}
        <h3>Legs</h3>${chips(SOCKS, "socks", av.socks)}`;
      else panel = `
        <p class="small muted" style="margin-top:0">These shape ${e(dn.name)}'s avatar, so a dress in the marketplace is shown at its real size on them.</p>
        <label class="field"><span>Height (${unitCm ? "cm" : "inches"})</span><input data-av-height inputmode="decimal" value="${e(hVal)}" placeholder="${unitCm ? "e.g. 137" : "e.g. 54"}"></label>
        <a class="card group-link" href="#/market/fit" data-av-fitlink="${e(dn.id)}" style="margin-top:10px"><strong>📏 Measurements for dresses</strong><span class="small muted" style="display:block">${fitN ? `${fitN} saved. Tap to change them.` : "Chest, waist, back neck to waist and skirt length. Tap to add them."}</span></a>`;

      return {
        title: `${dn.name}'s avatar`, tab: "scores", back: true,
        html: `
        ${S().dancers.length > 1 ? `<nav class="kid-switch" aria-label="Your dancers">${S().dancers.map((d) => `<a href="#/avatar/${d.id}" class="${d.id === dn.id ? "on" : ""}">${e(d.name)}</a>`).join("")}</nav>` : ""}
        <div class="av-stage">${draw(av, { uid: "b", body, label: dn.name + "'s avatar" })}
          <button type="button" class="btn ghost sm av-dice" data-av="random">🎲 Surprise me</button></div>
        <div class="pill-tabs av-tabs">${[["look", "Face"], ["hair", "Hair"], ["outfit", "Outfit"], ["size", "Size"]].map(([k, n]) => `<button data-av-tab="${k}" class="${tab === k ? "on" : ""}">${n}</button>`).join("")}</div>
        <div class="card av-panel">${panel}</div>
        <a class="btn block" href="#/dancer/${dn.id}">Done</a>
        <p class="small muted center" style="margin:12px 8px">A cartoon instead of a photo, so ${e(dn.name)} stays private. The avatar is saved only on this phone.</p>`
      };
    }

    function set(dn, key, v) {
      const av = norm(dn.avatar);
      if (key === "random") {
        Object.assign(av, { skin: pick(SKIN).id, hair: pick(HAIR).id, hairColor: pick(HAIR_COLOURS.slice(0, 7)).id, head: pick(HEAD).id, headColor: pick(["silver", "gold", "white", "coral", "teal"]), eyes: pick(EYES).id,
          freckles: Math.random() < 0.3, outfit: "dress", dress: { style: pick(["modern", "modern", "classic", "capsleeve"]), main: pick(COLOURS).id, accent: pick(COLOURS).id, trim: pick(["silver", "gold", "white", "black"]), pattern: pick(PATTERNS).id } });
      } else if (key === "freckles" || key === "glasses") av[key] = !av[key];
      else if (key.startsWith("d.")) av.dress[key.slice(2)] = v;
      else {
        av[key] = v;
        if (key === "outfit" && v === "boys" && av.socks === "poodle") av.socks = "black";
        if (key === "outfit" && v === "dress" && av.socks === "black") av.socks = "poodle";
      }
      dn.avatar = av; A.save(); A.rerender();
    }

    document.getElementById("app").addEventListener("click", (ev) => {
      const t = ev.target.closest("[data-av], [data-av-tab], [data-av-fitlink]"); if (!t) return;
      if (t.dataset.avFitlink) { try { localStorage.setItem("pid.market.dancer", t.dataset.avFitlink); } catch (x) { /* private mode */ } return; }
      const dn = dancerOf((location.hash.split("/")[2] || "")); if (!dn) return;
      if (t.dataset.avTab) { tab = t.dataset.avTab; A.rerender(); return; }
      set(dn, t.dataset.av, t.dataset.v);
    });
    document.getElementById("app").addEventListener("change", (ev) => {
      const t = ev.target.closest("[data-av-height]"); if (!t) return;
      const dn = dancerOf((location.hash.split("/")[2] || "")); if (!dn) return;
      let cm = false; try { cm = localStorage.getItem("pid.market.unit") === "cm"; } catch (x) { /* */ }
      const n = parseFloat(String(t.value).replace(",", "."));
      const av = norm(dn.avatar);
      if (n > 0) { const inches = cm ? n / 2.54 : n; if (inches < 30 || inches > 80) { toast("That height looks unusual. Check the units?"); return; } av.height = Math.round(inches * 10) / 10; }
      else delete av.height;
      dn.avatar = av; A.save(); A.rerender();
    });

    A.ext.avatar = screen;
    // Small picture for the dancer page. Tapping it opens the builder.
    A.ext.avatarCard = function (dn) {
      if (!dn.avatar) return `<a class="card av-card new" href="#/avatar/${dn.id}"><div class="av-mini">${draw(DEFAULT, { uid: "m", bust: true })}</div><span><strong>Make ${e(dn.name)}'s avatar</strong><span class="small muted">A cartoon dancer instead of a photo: skin, hair or wig, dress colours. Try marketplace dresses on it.</span></span></a>`;
      return `<a class="card av-card" href="#/avatar/${dn.id}"><div class="av-mini">${draw(dn.avatar, { uid: "m", body: bodyOf(dn), bust: true })}</div><span><strong>${e(dn.name)}'s avatar</strong><span class="small muted">Tap to change the look or the outfit</span></span></a>`;
    };
    A.ext.avatarArt = (dn, o) => draw(dn && dn.avatar, Object.assign({ body: dn ? bodyOf(dn) : {} }, o || {}));
    A.ext.avatarBody = bodyOf;
  };

  // For market.js (the dress look and the try-on) and for tests.
  window.PID_AVATAR.draw = draw;
  window.PID_AVATAR.lookOf = lookOf;
  window.PID_AVATAR.coloursFrom = coloursFrom;
  window.PID_AVATAR.COLOURS = COLOURS;
  window.PID_AVATAR.STYLES = STYLES;
  window.PID_AVATAR.PATTERNS = PATTERNS;
  window.PID_AVATAR.DEFAULT = DEFAULT;
})();
