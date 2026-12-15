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
    { id: "pocket", name: "Pocket green", c: "#024445" }, { id: "black", name: "Black", c: "#1b1b1f" }, { id: "white", name: "White", c: "#f7f7f4" }, { id: "silver", name: "Silver", c: "#c9ced6" },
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
    { id: "school", name: "School dress" }, { id: "modern", name: "Modern solo" }, { id: "classic", name: "Classic with cape" },
    { id: "capsleeve", name: "Short sleeves" }, { id: "boys", name: "Boys' costume" }
  ];
  const PATTERNS = [{ id: "celtic", name: "Celtic knots" }, { id: "swirls", name: "Celtic spirals" }, { id: "crystals", name: "Crystals" }, { id: "panels", name: "Colour panels" }, { id: "plain", name: "Plain" }];
  const SLEEVES = [{ id: "solid", name: "Solid" }, { id: "sheer", name: "Sheer with sparkle" }];
  const COLLARS = [{ id: "lace", name: "Lace collar" }, { id: "round", name: "Round neck" }, { id: "ruffle", name: "V neck with ruffle" }];
  const BLING = [{ id: "none", name: "No crystals" }, { id: "light", name: "A sprinkle" }, { id: "full", name: "Full sparkle" }];
  const OUTFITS = [{ id: "dress", name: "School dress" }, { id: "practice", name: "Practice clothes" }, { id: "class", name: "Class (all black)" }, { id: "boys", name: "Boys' costume" }];
  const SOCKS = [{ id: "poodle", name: "Poodle socks" }, { id: "tights", name: "Black tights" }, { id: "black", name: "Black socks" }];

  // Everyone's avatar gets the little green school dress for free. Designing your own dress
  // (styles, colours, patterns, sleeves, crystals) is the paid Dress boutique (Shannon, Dec 2).
  // The designer is built but switched off until payments exist.
  const DESIGNER = false;
  // The wig upgrade (wigs.js): a one-time purchase in the iPhone app (pay.js, "wigs").
  // The dress boutique's preview switch (#/studio/preview) still unlocks it on one phone for testing.
  const W = () => window.PID_WIGS;
  const wigsPreview = () => { try { return localStorage.getItem("pid.plus") === "preview"; } catch (e) { return false; } };
  const wigsOpen = () => !!((window.PID_PAY && PID_PAY.owns("wigs")) || wigsPreview());
  const BOYS_FREE = { main: "black", accent: "green", trim: "gold" };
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
    outfit: "dress", socks: "poodle", dress: { style: "school", main: "pocket", accent: "coral", trim: "coral", pattern: "celtic", sleeves: "solid", collar: "lace", bling: "none" } };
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
    if (l && l.look && l.look.main) return Object.assign(fullLook({ style: l.look.style || "modern" }), l.look, { guessed: false });
    const cs = coloursFrom(l && l.colours);
    const boys = l && l.category === "boys";
    return Object.assign(fullLook({ style: boys ? "boys" : "modern" }), { style: boys ? "boys" : "modern", main: cs[0] || (boys ? "black" : "teal"), accent: cs[1] || (boys ? "teal" : "gold"),
      trim: cs[2] || (cs[1] === "silver" || cs[1] === "gold" ? cs[1] : "silver"), pattern: boys ? "plain" : "crystals", guessed: true });
  }

  // ---------- drawing ----------
  // av: the avatar. o: { uid, body (inches: chest, waist, hips, bodice, skirt, height), dress (a look), fit (rows from the fit check), bust }
  function draw(av, o) {
    av = norm(av); o = o || {};
    // Wig upgrade styles (wigs.js) show only while it's unlocked; otherwise the free bun wig.
    if (W() && W().isWig(av.hair) && !wigsOpen()) av = Object.assign({}, av, { hair: "bunwig" });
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
    const own = DESIGNER ? av.dress : DEFAULT.dress;
    // A dress from the dress studio (studio.js): o.design while designing, or the one the avatar wears.
    const ST = window.PID_STUDIO;
    const studioLook = ST && (o.design || (!o.dress && av.outfit === "designed" && av.studio && ST.open() ? av.studio : null));
    const look = studioLook ? Object.assign({ kind: "studio" }, studioLook)
      : o.dress || (av.outfit === "dress" || av.outfit === "designed" ? own : av.outfit === "boys" ? Object.assign({}, DESIGNER ? av.dress : BOYS_FREE, { style: "boys" }) : null);
    const isStudio = !!(look && look.kind === "studio");

    P.push(`<defs><radialGradient id="${u}ck"><stop offset="0" stop-color="#ff8f8f" stop-opacity=".55"/><stop offset="1" stop-color="#ff8f8f" stop-opacity="0"/></radialGradient>
      <linearGradient id="${u}sh" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".12"/><stop offset=".35" stop-color="#000" stop-opacity="0"/><stop offset=".75" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".16"/></linearGradient>
      <linearGradient id="${u}fab" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".22"/><stop offset=".4" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>${W() && W().isWig(av.hair) ? W().defs(u, hairC, hairD, hairL) : ""}</defs>`);
    if (!o.bust) P.push(`<ellipse cx="100" cy="${floor + 4}" rx="${hw + 26}" ry="7" fill="#000" opacity=".10"/>`);

    // Back hair and the classic dress's cape go behind everything.
    P.push(backHair(av, { u, cy, hr, hairC, hairD, hairL, shY, sw }));
    const dg = look ? { u, sw, cw, ww, hw, shY, waistY, hipY, kneeY, hemWant, neckY, hr, legX, legW, ankleY, body, dress: o.dressMeasure, skin, skinD } : null;
    if (look) P.push(isStudio ? ST.back(look, dg) : dressBack(look, dg));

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
    const da = look ? (isStudio ? ST.art(look, Object.assign(dg, { torso })) : dressArt(look, Object.assign(dg, { torso }))) : null;
    if (da) P.push(typeof da === "string" ? da : da.front);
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
    // Pop-up poses (o.pose): one arm up for a thumbs up or a wave, both arms up to cheer.
    // The arm turns at the shoulder; the hand is drawn on top so the thumb or fingers point up.
    const pose = o.pose || "";
    const raised = (s) => (pose === "cheer" ? 148 : (pose === "thumbs" || pose === "wave") && s === 1 ? (pose === "wave" ? 150 : 118) : 0);
    const hands = [];
    [-1, 1].forEach((s) => {
      const x0 = 100 + s * (sw - armW * 0.5), x1 = 100 + s * (Math.max(hw, cw) + armW * 0.55);
      const rot = raised(s);
      if (rot) {
        const k = pose === "thumbs" ? 0.8 : 1; // a thumbs-up arm is a little shorter, as if the elbow bends towards us
        P.push(`<g transform="rotate(${-s * rot} ${x0} ${shY + 2}) translate(${x0} ${shY + 2}) scale(1 ${k}) translate(${-x0} ${-(shY + 2)})">`);
        const a = -s * rot * Math.PI / 180, dx = x1 - x0, dy = (handY + 3 - (shY + 2)) * k;
        hands.push({ s, x: x0 + dx * Math.cos(a) - dy * Math.sin(a), y: shY + 2 + dx * Math.sin(a) + dy * Math.cos(a) });
      }
      P.push(`<path d="M${x0 - armW} ${shY + 6}Q${x0 - armW} ${shY - 4} ${x0} ${shY - 3}Q${x0 + armW} ${shY - 4} ${x0 + armW} ${shY + 6}L${x1 + armW * 0.85} ${handY}L${x1 - armW * 0.85} ${handY}Z" fill="${skin}"/>`);
      P.push(`<circle cx="${x1}" cy="${handY + 3}" r="${armW * 0.95}" fill="${skin}"/>`);
      const sc = look ? (look.style === "boys" ? "#ffffff" : col(COLOURS, look.main)) : av.outfit === "class" ? "#1b1b1f" : "#0f7c7d";
      const end = sleeve === "long" ? handY - 2 : sleeve === "cap" ? shY + 18 : shY + 26;
      const t = (end - shY) / (handY - shY), xe = x0 + (x1 - x0) * t;
      if (isStudio) P.push(ST.sleeve(look, { x0, x1, armW, shY, handY, s }, dg));
      else if (look && look.style !== "boys") P.push(sleeveArt(look, x0, xe, armW, shY, end, s));
      else P.push(`<path d="M${x0 - armW - 1} ${shY + 6}Q${x0 - armW - 1} ${shY - 5} ${x0} ${shY - 4}Q${x0 + armW + 1} ${shY - 5} ${x0 + armW + 1} ${shY + 6}L${xe + armW * 0.95} ${end}L${xe - armW * 0.95} ${end}Z" fill="${sc}" stroke="${shade(sc, -0.15)}" stroke-width="1"/>`);
          if (rot) P.push(`</g>`);
    });


    if (da && typeof da !== "string") P.push(da.skirt);
    // The shawl's brooch sits on top of the left shoulder (school and classic dresses).
    if (look && (look.style === "school" || look.style === "classic")) P.push(`<g transform="translate(${100 - hr * 0.32 - 9} ${shY + 7})"><path d="M-10 5L10 -5" stroke="#c9ced6" stroke-width="1.3" stroke-linecap="round"/><circle r="5.6" fill="${col(COLOURS, look.trim)}" stroke="${shade(col(COLOURS, look.trim), -0.35)}" stroke-width="1"/><circle r="2.8" fill="none" stroke="#fff" stroke-width=".9"/><circle r="1.6" fill="#fff"/></g>`);

    // Hands for the pop-up poses, on top of the arm.
    hands.forEach((h) => P.push(poseHand(pose, h, armW, skin, skinD)));

    // Head.
    P.push(`<ellipse cx="${100 - hr * 0.96}" cy="${cy + 4}" rx="${hr * 0.16}" ry="${hr * 0.22}" fill="${skinD}"/><ellipse cx="${100 + hr * 0.96}" cy="${cy + 4}" rx="${hr * 0.16}" ry="${hr * 0.22}" fill="${skinD}"/>`);
    P.push(`<ellipse cx="100" cy="${cy}" rx="${hr * 0.94}" ry="${hr}" fill="${skin}"/>`);
    P.push(face(av, { cy, hr, u, skinD, grin: !!pose }));
    P.push(frontHair(av, { u, cy, hr, hairC, hairD, hairL, shY }));
    P.push(headpiece(av, { cy, hr }));

    // Fit markers drawn on the dancer.
    if (o.fit && o.fit.rows && o.fit.rows.length) P.push(fitMarks(o.fit.rows, { sw, cw, ww, shY, waistY, hemWant, o }));

    // crop: a close-up of the dress, from the chin to just below the hem.
    const cropTop = shY - (isStudio && look.collar === "queen" ? hr * 0.93 + 4 : 9); // the Queen collar stands up behind the neck
    const cropH = hemWant + 22 - cropTop, cropW = cropH * 0.86;
    // A tall wig gets room above the head.
    const T = W() && W().isWig(av.hair) ? Math.min(0, Math.floor(W().top(av, { cy, hr, shY }))) : 0;
    const vb = o.crop ? `${(100 - cropW / 2).toFixed(1)} ${cropTop.toFixed(1)} ${cropW.toFixed(1)} ${cropH.toFixed(1)}` : o.bust ? `20 ${T} 160 ${Math.round(shY + 46 - T)}` : o.top ? `-22 ${-34 + T} 244 ${Math.round(hipY + 70 - T)}` : hands.length ? `-30 ${-36 + T} 260 ${400 - T}` : `0 ${T} 200 ${364 - T}`;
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
    if (g.grin) { // a big open smile for the pop-ups
      const mw = hr * 0.3, my = cy + hr * 0.4, md = hr * 0.26;
      out.push(`<path d="M${100 - mw} ${my}Q100 ${my + md * 1.55} ${100 + mw} ${my}Q100 ${my + md * 0.25} ${100 - mw} ${my}Z" fill="#8a2f2c"/>`);
      out.push(`<path d="M${100 - mw * 0.82} ${my + md * 0.12}Q100 ${my + md * 0.4} ${100 + mw * 0.82} ${my + md * 0.12}L${100 + mw * 0.7} ${my + md * 0.3}Q100 ${my + md * 0.55} ${100 - mw * 0.7} ${my + md * 0.3}Z" fill="#fff"/>`);
      out.push(`<ellipse cx="100" cy="${my + md * 0.6}" rx="${mw * 0.42}" ry="${md * 0.22}" fill="#e8787a"/>`);
    } else out.push(`<path d="M${100 - hr * 0.2} ${cy + hr * 0.42}q${hr * 0.2} ${hr * 0.2} ${hr * 0.4} 0" stroke="#7a2e2a" stroke-width="${hr * 0.07}" fill="none" stroke-linecap="round"/>`);
    out.push(`<path d="M${100 - hr * 0.04} ${cy + hr * 0.24}q${hr * 0.05} ${hr * 0.05} ${hr * 0.1} 0" stroke="${g.skinD}" stroke-width="${hr * 0.05}" fill="none" stroke-linecap="round"/>`);
    if (av.freckles) [[-0.5, 0.26], [-0.42, 0.34], [-0.58, 0.33], [0.5, 0.26], [0.42, 0.34], [0.58, 0.33], [-0.34, 0.27], [0.34, 0.27]].forEach(([dx, dy]) => out.push(`<circle cx="${100 + dx * hr}" cy="${cy + dy * hr}" r="${hr * 0.028}" fill="#a35a35" opacity=".7"/>`));
    if (av.glasses) out.push(`<g fill="none" stroke="#2c2c34" stroke-width="${hr * 0.05}"><circle cx="${100 - ex}" cy="${ey}" r="${er * 1.55}"/><circle cx="${100 + ex}" cy="${ey}" r="${er * 1.55}"/><path d="M${100 - ex + er * 1.55} ${ey}h${2 * ex - er * 3.1}"/></g>`);
    return out.join("");
  }

  // A hand for a pop-up pose at h (x, y): a fist with the thumb up, or an open hand for waving and cheering.
  function poseHand(pose, h, armW, skin, skinD) {
    const r = armW * (pose === "thumbs" ? 1.2 : 1.05), { x, y } = h;
    if (pose === "thumbs") return `<g class="av-hand"><rect x="${x - r * 1.05}" y="${y - r * 0.85}" width="${r * 2.1}" height="${r * 1.8}" rx="${r * 0.75}" fill="${skin}" stroke="${skinD}" stroke-width=".9"/>
      <path d="M${x - r * 1.0} ${y - r * 0.25}h${r * 1.4}M${x - r * 1.0} ${y + r * 0.3}h${r * 1.4}" stroke="${skinD}" stroke-width=".9" stroke-linecap="round"/>
      <rect x="${x - r * 0.42}" y="${y - r * 2.35}" width="${r * 0.84}" height="${r * 1.85}" rx="${r * 0.42}" fill="${skin}" stroke="${skinD}" stroke-width=".9"/></g>`;
    const f = [-0.62, -0.2, 0.22, 0.62].map((k, i) => `<rect x="${x + k * r - r * 0.21}" y="${y - r * (i === 0 || i === 3 ? 1.75 : 2.05)}" width="${r * 0.42}" height="${r * 1.3}" rx="${r * 0.21}" fill="${skin}" stroke="${skinD}" stroke-width=".7" transform="rotate(${k * 14} ${x + k * r} ${y - r * 0.5})"/>`).join("");
    const th = `<rect x="${x - h.s * r * 0.95 - r * 0.2}" y="${y - r * 0.9}" width="${r * 0.42}" height="${r * 1.05}" rx="${r * 0.21}" fill="${skin}" stroke="${skinD}" stroke-width=".7" transform="rotate(${-h.s * 40} ${x - h.s * r * 0.75} ${y - r * 0.2})"/>`;
    const palm = `<ellipse cx="${x}" cy="${y - r * 0.35}" rx="${r * 0.95}" ry="${r * 0.9}" fill="${skin}"/>`;
    const lines = pose === "wave" ? [1, 2].map((k) => `<path d="M${x + h.s * r * (1.5 + k * 0.6)} ${y - r * (2.2 + k * 0.3)}q${h.s * r * 0.55} ${r * 0.9} 0 ${r * 1.8}" stroke="#f3836e" stroke-width="1.6" fill="none" stroke-linecap="round"/>`).join("") : "";
    return `<g class="av-hand">${f}${th}${palm}${lines}</g>`;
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
    if (W() && W().isWig(av.hair)) return W().back(av, { u: g.u, cy, hr, shY, c: hairC, cd: hairD, cl: hairL });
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
    if (W() && W().isWig(av.hair)) return W().front(av, { u: g.u, cy, hr, shY: g.shY, c: hairC, cd: hairD, cl: hairL });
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
    const top = W() && W().isWig(av.hair) ? cy - hr * 1.12 : av.hair === "bunwig" || av.hair === "bun" ? cy - hr * 0.98 : cy - hr * 0.92;
    switch (av.head) {
      case "headband": return `<path d="M${100 - hr * 0.95} ${cy - hr * 0.3}Q100 ${top - hr * 0.22} ${100 + hr * 0.95} ${cy - hr * 0.3}" stroke="${c}" stroke-width="${hr * 0.16}" fill="none" stroke-linecap="round"/>${[-0.5, -0.2, 0.1, 0.4].map((x, i) => `<circle cx="${100 + x * hr + hr * 0.05}" cy="${top + (Math.abs(x) * hr * 0.42) - hr * 0.03 + 2}" r="${hr * 0.045}" fill="#fff"/>`).join("")}`;
      case "tiara": return `<g transform="translate(100 ${top + hr * 0.04})"><path d="M${-hr * 0.62} ${hr * 0.12}Q0 ${-hr * 0.12} ${hr * 0.62} ${hr * 0.12}L${hr * 0.48} ${-hr * 0.06}L${hr * 0.26} ${-hr * 0.02}L0 ${-hr * 0.3}L${-hr * 0.26} ${-hr * 0.02}L${-hr * 0.48} ${-hr * 0.06}Z" fill="${c}" stroke="${cd}" stroke-width="1.2" stroke-linejoin="round"/><circle cx="0" cy="${-hr * 0.12}" r="${hr * 0.06}" fill="#8fd6f5"/><circle cx="${-hr * 0.3}" cy="${hr * 0.02}" r="${hr * 0.04}" fill="#fff"/><circle cx="${hr * 0.3}" cy="${hr * 0.02}" r="${hr * 0.04}" fill="#fff"/></g>`;
      case "crown": return `<g transform="translate(100 ${top - hr * 0.02})"><path d="M${-hr * 0.5} ${hr * 0.14}L${-hr * 0.56} ${-hr * 0.3}L${-hr * 0.26} ${-hr * 0.06}L0 ${-hr * 0.42}L${hr * 0.26} ${-hr * 0.06}L${hr * 0.56} ${-hr * 0.3}L${hr * 0.5} ${hr * 0.14}Z" fill="${c}" stroke="${cd}" stroke-width="1.3" stroke-linejoin="round"/><circle cx="0" cy="${-hr * 0.42}" r="${hr * 0.07}" fill="#f3836e"/><circle cx="${-hr * 0.56}" cy="${-hr * 0.3}" r="${hr * 0.05}" fill="#8fd6f5"/><circle cx="${hr * 0.56}" cy="${-hr * 0.3}" r="${hr * 0.05}" fill="#8fd6f5"/></g>`;
      case "bow": return `<g transform="translate(${100 + hr * 0.55} ${top + hr * 0.12}) rotate(18)"><path d="M0 0L${-hr * 0.42} ${-hr * 0.26}L${-hr * 0.42} ${hr * 0.26}Z M0 0L${hr * 0.42} ${-hr * 0.26}L${hr * 0.42} ${hr * 0.26}Z" fill="${c}" stroke="${cd}" stroke-width="1.2" stroke-linejoin="round"/><circle r="${hr * 0.1}" fill="${cd}"/></g>`;
      default: return "";
    }
  }

  // ---------- the dress, in layers ----------
  // A dress is a "look": a shape plus layers on top, so a future "design your own dress" can add
  // more of each without redrawing the dancer.
  //   style:   school | modern | classic | capsleeve | boys   (the shape)
  //   main, accent, trim: colours (body, panels, knotwork and edges)
  //   pattern: celtic | swirls | crystals | panels | plain    (what's on the panels)
  //   sleeves: solid | sheer        collar: lace | round | ruffle        bling: none | light | full
  // Shape defaults come from looking at how solo and school dresses are built (Dec 2026):
  // a school dress has a natural waist, a knee-ish pleated skirt, a lace collar, embroidered Celtic
  // knots and a shawl pinned at the shoulder with a brooch. A modern solo dress has a dropped V waist,
  // a short stiff flared skirt in panels, sheer sleeves with crystal cuffs, a ruffled collar and lots of crystals.
  const STYLE_DEFAULTS = {
    school: { sleeves: "solid", collar: "lace", bling: "none", pattern: "celtic" },
    classic: { sleeves: "solid", collar: "lace", bling: "light", pattern: "celtic" },
    modern: { sleeves: "sheer", collar: "ruffle", bling: "full", pattern: "crystals" },
    capsleeve: { sleeves: "solid", collar: "round", bling: "full", pattern: "panels" },
    boys: { sleeves: "solid", collar: "round", bling: "none", pattern: "plain" }
  };
  const fullLook = (look) => Object.assign({ style: "school", main: "emerald", accent: "green", trim: "gold" }, STYLE_DEFAULTS[(look && look.style) || "school"] || STYLE_DEFAULTS.school, look || {});

  // Where the dress's seams and hem land on this dancer.
  function dressGeo(look, g) {
    const { sw, cw, ww, hw, shY, waistY, hipY, kneeY, hemWant, neckY, body, dress } = g;
    const st = look.style;
    const pxIn = (hemWant - waistY) / (Number(body.skirt) || 15);
    const dropped = st === "modern" || st === "capsleeve";
    let wSeam = dropped ? waistY + (hipY - waistY) * 0.55 : waistY;
    let hem = hemWant;  // all solo and school dresses are short (Shannon, Dec 2)
    let tight = 0, loose = 0;
    if (dress) {
      if (dress.bodice && body.bodice) wSeam += (dress.bodice - body.bodice) * ((waistY - neckY) / body.bodice);
      if (dress.skirt && body.skirt) hem = (dropped ? waistY + (wSeam - waistY) : wSeam) + dress.skirt * pxIn;
      const dc = Number(dress.chest) - Number(body.chest || 0), dw = Number(dress.waist) - Number(body.waist || 0);
      if (dress.chest && body.chest) { if (dc < 0.5) tight = Math.max(tight, 0.5 - dc); if (dc > 2.5) loose = Math.max(loose, dc - 2.5); }
      if (dress.waist && body.waist) { if (dw < 0.5) tight = Math.max(tight, 0.5 - dw); if (dw > 2.5) loose = Math.max(loose, dw - 2.5); }
    }
    hem = Math.max(hem, wSeam + 18);
    const grow = clamp(loose * 1.6, 0, 9);
    const bw = cw + grow, bsw = sw + grow * 0.5;
    const bww = (dropped ? ww + (hw - ww) * 0.55 : ww) + grow;  // bodice width where the skirt starts
    const vDrop = dropped ? 11 : 0;                              // a V waist dips at the centre front
    const flare = st === "school" ? 2.45 : st === "classic" ? 2.55 : 2.75;
    const hemW = Math.max(hw + 8, bww * flare) + (hem - wSeam) * 0.1;
    return { wSeam, hem, hemW, bw, bsw, bww, vDrop, tight, dropped };
  }

  // A band of Celtic knotwork: two cords weaving over and under each other.
  function knotBand(x0, x1, y, amp, c, cd, w) {
    const len = x1 - x0; if (len <= 4) return "";
    const n = Math.max(1, Math.round(len / (amp * 5))), per = len / n;
    const wave = (sgn, a, b) => { let d = ""; for (let x = a; x <= b + 0.01; x += per / 12) { const yy = y + sgn * amp * Math.sin((2 * Math.PI * (x - x0)) / per); d += (d ? "L" : "M") + x.toFixed(1) + " " + yy.toFixed(1); } return d; };
    const cord = (d) => `<path d="${d}" stroke="${cd}" stroke-width="${w + 1.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
    let out = cord(wave(-1, x0, x1)) + cord(wave(1, x0, x1));
    for (let k = 1; k < n * 2; k += 2) { const x = x0 + (k * per) / 2; out += cord(wave(-1, x - per * 0.13, x + per * 0.13)); }
    return `<g>${out}</g>`;
  }
  // A triquetra (three-cornered Celtic knot) woven through a circle.
  function triquetra(cx, cy, r, c, cd, w) {
    const P = [-90, 30, 150].map((a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]);
    const lens = (a, b) => `M${a[0].toFixed(1)} ${a[1].toFixed(1)}A${r} ${r} 0 0 1 ${b[0].toFixed(1)} ${b[1].toFixed(1)}A${r} ${r} 0 0 1 ${a[0].toFixed(1)} ${a[1].toFixed(1)}`;
    const ring = `M${cx - r * 0.55} ${cy}a${r * 0.55} ${r * 0.55} 0 1 0 ${r * 1.1} 0a${r * 0.55} ${r * 0.55} 0 1 0 ${-r * 1.1} 0`;
    const d = [lens(P[0], P[1]), lens(P[1], P[2]), lens(P[2], P[0])].join("");
    return `<g fill="none" stroke-linecap="round"><path d="${ring}" stroke="${cd}" stroke-width="${w + 1.6}"/><path d="${ring}" stroke="${c}" stroke-width="${w}"/><path d="${d}" stroke="${cd}" stroke-width="${w + 1.6}"/><path d="${d}" stroke="${c}" stroke-width="${w}"/></g>`;
  }
  // A Celtic spiral.
  const spiral = (x, y, r, c, w) => `<path d="M${x} ${y}m${-r} 0a${r} ${r} 0 1 1 ${r * 2} 0a${r * 0.7} ${r * 0.7} 0 1 1 ${-r * 1.4} 0a${r * 0.4} ${r * 0.4} 0 1 1 ${r * 0.8} 0" stroke="${c}" stroke-width="${w}" fill="none" stroke-linecap="round"/>`;
  // Crystals: white and "AB" (rainbow-tinted) stones.
  function crystals(pts, ab) {
    const tints = ab ? ["#ffffff", "#d8f6ff", "#ffe0f4", "#fff6c9"] : ["#ffffff"];
    return pts.map(([x, y, r], i) => `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${r.toFixed(1)}" fill="${tints[i % tints.length]}" stroke="rgba(0,0,0,.18)" stroke-width=".4"/>`).join("");
  }
  const rng = (seed) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

  // Behind the dancer: the cape or shawl that hangs down the back.
  function dressBack(look, g) {
    look = fullLook(look);
    if (look.style !== "school" && look.style !== "classic") return "";
    const G = dressGeo(look, g); const m = col(COLOURS, look.main), t = col(COLOURS, look.trim);
    const cb = G.hem - (look.style === "school" ? 6 : 2), cwid = G.bsw + (look.style === "school" ? 8 : 16);
    return `<path d="M${100 - G.bsw + 2} ${g.shY}L${100 - cwid} ${cb - 6}Q100 ${cb + 8} ${100 + cwid} ${cb - 6}L${100 + G.bsw - 2} ${g.shY}Z" fill="${shade(m, -0.3)}" stroke="${t}" stroke-width="1.6"/>`;
  }

  // The dress itself, in front of the body.
  function dressArt(look, g) {
    look = fullLook(look);
    const m = col(COLOURS, look.main), a = col(COLOURS, look.accent), t = col(COLOURS, look.trim);
    const md = shade(m, -0.22), td = shade(t, -0.35), ad = shade(a, -0.2);
    // Knots must show on their panel: if trim and accent match, use white or black.
    const k = look.trim === look.accent ? (["white", "silver", "yellow", "skyblue", "lilac", "pink"].includes(look.accent) ? "#1b1b1f" : "#ffffff") : t, kd = shade(k, -0.35);
    const { sw, hw, shY, waistY, hipY, hr, u } = g;
    const out = [];
    if (look.style === "boys") {
      out.push(`<path d="M${100 - hw - 1} ${hipY - 4}L${100 - hw + 1} ${g.ankleY - 22}L${100 - 3} ${g.ankleY - 22}L100 ${hipY + 20}L${100 + 3} ${g.ankleY - 22}L${100 + hw - 1} ${g.ankleY - 22}L${100 + hw + 1} ${hipY - 4}Z" fill="#1d1d22"/>`);
      out.push(`<path d="${g.torso}" fill="#ffffff" stroke="#e1e5e8" stroke-width="1"/>`);
      out.push(`<path d="M${100 - sw + 3} ${shY + 2}L${100 - hw} ${hipY + 6}L${100 - 4} ${hipY + 12}L${100 - 9} ${shY + 18}Q${100 - 12} ${shY + 2} ${100 - sw + 3} ${shY + 2}Z M${100 + sw - 3} ${shY + 2}L${100 + hw} ${hipY + 6}L${100 + 4} ${hipY + 12}L${100 + 9} ${shY + 18}Q${100 + 12} ${shY + 2} ${100 + sw - 3} ${shY + 2}Z" fill="${m}"/>`);
      if (look.pattern !== "plain") out.push(knotBand(100 - hw + 4, 100 - 8, hipY - 2, 1.6, t, td, 1), knotBand(100 + 8, 100 + hw - 4, hipY - 2, 1.6, t, td, 1));
      [0, 1, 2].forEach((i) => out.push(`<circle cx="${100 + 7}" cy="${waistY - 18 + i * 12}" r="2.2" fill="${t}"/>`));
      out.push(`<path d="M${100 - 4} ${shY - 1}L${100 + 4} ${shY - 1}L${100 + 5} ${waistY - 2}L100 ${waistY + 6}L${100 - 5} ${waistY - 2}Z" fill="${a}"/>`);
      return out.join("");
    }
    const G = dressGeo(look, g);
    const sk = []; // the skirt goes on top of the arms, so the hands tuck behind it
    const { wSeam, hem, hemW, bw, bsw, bww, vDrop } = G;
    const seamC = wSeam + vDrop;                       // centre front of the waist seam
    const chestY = shY + (waistY - shY) * 0.45;
    const nW = hr * 0.32, nD = look.collar === "ruffle" ? 16 : 7;  // neckline width and depth
    const at = (y) => bww + (hemW - bww) * ((y - wSeam) / (hem - wSeam)); // skirt half-width at y

    // Skirt: stiff panels flaring out, slightly bell-shaped, with a curved hem.
    const skirt = `M${100 - bww} ${wSeam}Q${100 - bww - (hemW - bww) * 0.35} ${wSeam + (hem - wSeam) * 0.55} ${100 - hemW} ${hem - 4}Q100 ${hem + 10} ${100 + hemW} ${hem - 4}Q${100 + bww + (hemW - bww) * 0.35} ${wSeam + (hem - wSeam) * 0.55} ${100 + bww} ${wSeam}L100 ${seamC}Z`;
    // A contrast lining peeks out under the stiff skirt's hem.
    sk.push(`<path d="M${100 - hemW + 2} ${hem - 4}Q100 ${hem + 14} ${100 + hemW - 2} ${hem - 4}" stroke="${a}" stroke-width="3.2" fill="none"/>`);
    sk.push(`<clipPath id="${u}sk"><path d="${skirt}"/></clipPath><path d="${skirt}" fill="${m}"/><g clip-path="url(#${u}sk)">`);
    // Panel seams: solo skirts are made of stiff panels.
    for (let i = -2; i <= 2; i++) { if (!i) continue; const x0 = 100 + (i / 3) * bww, x1 = 100 + (i / 3) * hemW * 1.05; sk.push(`<path d="M${x0} ${wSeam + (1 - Math.abs(i) / 3) * vDrop}L${x1} ${hem + 6}" stroke="${md}" stroke-width=".9" opacity=".55"/>`); }
    if (look.style === "school") for (let i = -3; i <= 3; i++) { if (!i) continue; const x0 = 100 + (i / 4) * bww, x1 = 100 + (i / 4) * hemW; sk.push(`<path d="M${x0} ${wSeam + 2}L${x1} ${hem + 2 - Math.abs(i) * 1.2}" stroke="${md}" stroke-width="1.1" opacity=".7"/>`); }
    // Centre front panel, and side panels for the panels pattern.
    const panel = (c0, c1, col1) => `<path d="M${100 + c0 * bww} ${wSeam + Math.abs(c0) * -vDrop + vDrop}L${100 + c0 * hemW * 0.92} ${hem + 3}Q${100 + (c0 + c1) / 2 * hemW} ${hem + 7} ${100 + c1 * hemW * 0.92} ${hem + 3}L${100 + c1 * bww} ${wSeam + Math.abs(c1) * -vDrop + vDrop}Z" fill="${col1}"/>`;
    if (look.pattern === "panels") [[-0.95, -0.62], [-0.2, 0.2], [0.62, 0.95]].forEach(([c0, c1]) => sk.push(panel(c0, c1, a)));
    else sk.push(panel(-0.34, 0.34, a));
    // What's on the skirt.
    const midY = wSeam + (hem - wSeam) * 0.5;
    if (look.pattern === "celtic") {
      sk.push(triquetra(100, midY + 2, Math.min(13, (hem - wSeam) * 0.24), k, kd, 1.6));
      const lowY = wSeam + (hem - wSeam) * 0.62;
      [-1, 1].forEach((s) => sk.push(triquetra(100 + s * at(lowY) * 0.62, lowY, Math.min(7, (hem - wSeam) * 0.13), t, td, 1.1)));
    } else if (look.pattern === "crystals" || look.pattern === "panels") {
      // Appliqué swooshes curling out from the waist.
      [-1, 1].forEach((sd) => {
        sk.push(`<path d="M${100 + sd * bww * 0.35} ${wSeam + vDrop * 0.6}Q${100 + sd * at(midY) * 0.9} ${midY - 4} ${100 + sd * at(hem) * 0.62} ${hem - 6}" stroke="${t}" stroke-width="2.2" fill="none" stroke-linecap="round"/>`);
        sk.push(spiral(100 + sd * at(midY) * 0.55, midY + 6, 4.2, t, 1.4));
      });
    }
    if (look.pattern === "swirls") {
      const r = Math.min(9, (hem - wSeam) * 0.16);
      [-1, 0, 1].forEach((s) => sk.push(spiral(100 + s * at(midY) * 0.62, midY + Math.abs(s) * 3, r, s ? t : k, 2)));
    }
    // Hem band with knotwork or crystals.
    sk.push(`<path d="M${100 - hemW} ${hem - 4}Q100 ${hem + 10} ${100 + hemW} ${hem - 4}" stroke="${t}" stroke-width="5" fill="none"/>`);
    sk.push(`<path d="M${100 - hemW} ${hem - 13}Q100 ${hem + 1} ${100 + hemW} ${hem - 13}" stroke="${t}" stroke-width="1.2" fill="none" opacity=".9"/>`);
    // A row of beads along the hem.
    { const hb = (x) => hem - 4 + 7 * (1 - Math.pow((x - 100) / hemW, 2)); for (let i = 1; i < 16; i++) { const x = 100 - hemW + (i * hemW * 2) / 16; sk.push(`<circle cx="${x.toFixed(1)}" cy="${(hb(x) - 0.5).toFixed(1)}" r="1.25" fill="${light(t) ? "#ffffff" : shade(t, 0.5)}"/>`); } }
    if (look.pattern === "celtic" || look.style === "school") {
      const hy = (x) => hem - 4 + 7 * (1 - Math.pow((x - 100) / hemW, 2));  // the hem curve
      for (let i = 0; i < 8; i++) { const x0 = 100 - hemW + (i * hemW * 2) / 8, x1 = x0 + (hemW * 2) / 8; sk.push(knotBand(x0, x1, hy((x0 + x1) / 2) - 7, 2.1, t, td, 1.1)); }
    }
    sk.push(`</g><path d="${skirt}" fill="none" stroke="${md}" stroke-width="1.2"/>`);
    sk.push(`<path d="${skirt}" fill="url(#${u}fab)"/>`);

    // Bodice, with a V or straight waist and a round or V neckline.
    const neck = look.collar === "ruffle" ? `L${100 - nW} ${shY - 3}L100 ${shY + nD}L${100 + nW} ${shY - 3}` : `L${100 - nW} ${shY - 3}Q100 ${shY + nD} ${100 + nW} ${shY - 3}`;
    const bodice = `M${100 - bsw} ${shY + 4}Q${100 - bsw} ${shY - 3} ${100 - bsw + 8} ${shY - 3}${neck}L${100 + bsw - 8} ${shY - 3}Q${100 + bsw} ${shY - 3} ${100 + bsw} ${shY + 4}L${100 + bw} ${chestY}L${100 + bww} ${wSeam}L100 ${seamC}L${100 - bww} ${wSeam}L${100 - bw} ${chestY}Z`;
    out.push(`<path d="${bodice}" fill="${m}" stroke="${md}" stroke-width="1.2"/>`);
    // Centre bodice panel: a shield shape, embroidered.
    const pTop = shY + nD + 3, pw = Math.min(bw * 0.42, 12);
    out.push(`<path d="M${100 - pw} ${pTop}L${100 + pw} ${pTop}L${100 + pw * 0.8} ${seamC - 8}L100 ${seamC}L${100 - pw * 0.8} ${seamC - 8}Z" fill="${a}" stroke="${ad}" stroke-width=".8"/>`);
    if (look.pattern === "celtic" || look.pattern === "swirls") {
      out.push(`<g transform="rotate(90 100 ${(pTop + seamC) / 2})">${knotBand(100 - (seamC - pTop) / 2 + 4, 100 + (seamC - pTop) / 2 - 6, (pTop + seamC) / 2, 2.4, k, kd, 1.2)}</g>`);
    }
    // Bodice side knotwork (school and classic): a knot at each side of the chest.
    if (look.pattern === "celtic") [-1, 1].forEach((s) => out.push(triquetra(100 + s * bw * 0.6, chestY + 3, 4.2, t, td, 1)));
    else [-1, 1].forEach((sd) => out.push(`<path d="M${100 + sd * (pw + 2)} ${pTop + 4}q${sd * 9} 4 ${sd * 3} 12q${sd * -6} 8 ${sd * 4} 14" stroke="${t}" stroke-width="1.6" fill="none" stroke-linecap="round"/>`, spiral(100 + sd * (pw + 6), pTop + 3, 2.6, t, 1.2)));
    out.push(`<path d="${bodice}" fill="url(#${u}fab)"/>`);
    // Collar.
    if (look.collar === "lace") {
      const pts = []; for (let i = 0; i <= 8; i++) { const tt = i / 8, x = 100 - nW - 6 + tt * (nW * 2 + 12), y = shY - 3 + Math.sin(tt * Math.PI) * (nD + 2); pts.push([x, y]); }
      out.push(pts.map(([x, y]) => `<circle cx="${x.toFixed(1)}" cy="${(y + 2).toFixed(1)}" r="3.4" fill="#fbfaf5" stroke="#d9d4c5" stroke-width=".7"/>`).join(""));
      out.push(`<path d="M${100 - nW - 6} ${shY - 3}Q100 ${shY + nD + 4} ${100 + nW + 6} ${shY - 3}" stroke="#fbfaf5" stroke-width="3.4" fill="none"/>`);
    } else if (look.collar === "ruffle") {
      let d = `M${100 - nW - 4} ${shY - 4}`; for (let i = 1; i <= 10; i++) { const tt = i / 10, x = 100 - nW - 4 + tt * (nW + 4), y = shY - 4 + tt * (nD + 4); d += `L${(x + (i % 2 ? 2 : 0)).toFixed(1)} ${(y + (i % 2 ? -3 : 0)).toFixed(1)}`; }
      out.push(`<path d="${d}" stroke="${t}" stroke-width="2.6" fill="none" stroke-linejoin="round"/><path d="${d}" stroke="${t}" stroke-width="2.6" fill="none" stroke-linejoin="round" transform="translate(200 0) scale(-1 1)"/>`);
    } else out.push(`<path d="M${100 - nW} ${shY - 3}Q100 ${shY + nD} ${100 + nW} ${shY - 3}" stroke="${t}" stroke-width="3" fill="none"/>`);
    // Crystals: none, a sprinkle, or a lot (with rainbow AB stones).
    if (look.bling !== "none") {
      const R = rng(7), full = look.bling === "full", pts = [], skPts = [];
      const n = full ? 46 : 16;
      for (let i = 0; i < n; i++) {
        const onSkirt = R() < 0.55, dest = onSkirt ? skPts : pts;
        const y = onSkirt ? wSeam + 6 + R() * (hem - wSeam - 12) : shY + 8 + R() * (wSeam - shY - 12);
        const half = onSkirt ? at(y) - 4 : bw - 5;
        dest.push([100 + (R() * 2 - 1) * half, y, 0.9 + R() * (full ? 1.3 : 0.9)]);
      }
      // Clusters along the neckline and waist.
      for (let i = 0; i <= 6; i++) pts.push([100 - bww + (i / 6) * bww, wSeam + (i / 6) * vDrop - 1, 1.4]), pts.push([100 + bww - (i / 6) * bww, wSeam + (i / 6) * vDrop - 1, 1.4]);
      out.push(crystals(pts, full)); sk.push(crystals(skPts, full));
    }
    if (G.tight > 0.01) for (let i = 0; i < 3; i++) { const y = shY + 14 + i * 9; out.push(`<path d="M${100 - bw + 4} ${y}q${bw * 0.5} 5 ${bw - 4} 0q${bw * 0.5} -5 ${bw - 4} 0" stroke="${md}" stroke-width="1.4" fill="none" opacity=".9"/>`); }
    // Waist seam trim.
    sk.push(`<path d="M${100 - bww} ${wSeam}L100 ${seamC}L${100 + bww} ${wSeam}" stroke="${t}" stroke-width="3" fill="none" stroke-linejoin="round"/>`);
        // A jewel where the waist meets in the middle.
    sk.push(look.pattern === "celtic" ? triquetra(100, seamC - 1, 4, t, td, 1.1) : `<g transform="translate(100 ${seamC - 1})"><path d="M0 -5L4 0L0 5L-4 0Z" fill="${t}" stroke="${td}" stroke-width=".8"/><circle cx="-1" cy="-1.4" r="1.1" fill="#fff"/></g>`);
    return { front: out.join(""), skirt: sk.join("") };
  }

  // Sleeves: solid or sheer, with a cuff (crystals on it if the dress sparkles).
  function sleeveArt(look, x0, xe, armW, shY, end, s) {
    look = fullLook(look);
    const m = col(COLOURS, look.main), t = col(COLOURS, look.trim);
    const sheer = look.sleeves === "sheer";
    const d = `M${x0 - armW - 1} ${shY + 6}Q${x0 - armW - 1} ${shY - 5} ${x0} ${shY - 4}Q${x0 + armW + 1} ${shY - 5} ${x0 + armW + 1} ${shY + 6}L${xe + armW * 0.95} ${end}L${xe - armW * 0.95} ${end}Z`;
    let out = `<path d="${d}" fill="${sheer ? shade(m, -0.35) : m}" ${sheer ? `fill-opacity=".6"` : ""} stroke="${shade(m, -0.2)}" stroke-width="1"/>`;
    if (sheer) { const R = rng(s > 0 ? 3 : 4); for (let i = 0; i < 9; i++) { const tt = 0.1 + R() * 0.75, x = x0 + (xe - x0) * tt + (R() * 2 - 1) * armW * 0.6, y = shY + (end - shY) * tt; out += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="${(0.7 + R() * 0.8).toFixed(1)}" fill="#fff"/>`; } }
    // Shoulder band and cuff.
    out += `<path d="M${x0 - armW - 1} ${shY + 7}Q${x0} ${shY + 3} ${x0 + armW + 1} ${shY + 7}" stroke="${t}" stroke-width="2" fill="none"/>`;
    const cuff = look.style === "capsleeve" ? 3 : sheer ? 9 : 6;
    out += `<path d="M${xe - armW * 0.97} ${end - cuff}L${xe + armW * 0.97} ${end - cuff}L${xe + armW * 0.95} ${end}L${xe - armW * 0.95} ${end}Z" fill="${look.collar === "lace" && look.style !== "capsleeve" ? "#fbfaf5" : t}"/>`;
    if (look.bling !== "none" && look.style !== "capsleeve") for (let i = 0; i < 4; i++) out += `<circle cx="${(xe - armW * 0.6 + i * armW * 0.4).toFixed(1)}" cy="${end - cuff / 2}" r="1.2" fill="#fff"/>`;
    return out;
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
      const studioOpen = !!(window.PID_STUDIO && window.PID_STUDIO.open());
      let panel = "";
      if (tab === "look") panel = `
        <h3>Skin</h3>${sw(SKIN, "skin", av.skin, "Skin tone")}
        <h3>Eyes</h3>${sw(EYES, "eyes", av.eyes, "Eye colour")}
        <div class="av-chips"><button type="button" class="${av.freckles ? "on" : ""}" data-av="freckles">Freckles</button><button type="button" class="${av.glasses ? "on" : ""}" data-av="glasses">Glasses</button></div>`;
      else if (tab === "hair") panel = `
        <h3>Hair or wig</h3>${chips(HAIR, "hair", av.hair)}
        ${W() && wigsOpen() ? (() => { const t = W().TYPES.find((x) => x.id === av.hair); return `<div class="av-wigs"><h3>💇 Wig upgrade</h3>${chips(W().TYPES, "hair", av.hair)}
          ${t && t.curl ? `<h3>Curls</h3>${chips(W().CURLS, "wigCurl", av.wigCurl || "tight")}` : ""}${t && t.len ? `<h3>Length</h3>${chips(W().LENGTHS, "wigLen", av.wigLen || "medium")}` : ""}</div>`; })()
          : W() ? `<div class="av-pro"><strong>💇 Wig upgrade</strong>
          <p class="small muted" style="margin:6px 0 0">Single and double bun wigs, full wigs with tight ringlets or loose curls in medium or long, and a short bob wig, in any hair colour.</p>${window.PID_PAY ? PID_PAY.lockHtml("wigs") : '<span class="chip av-plus">Coming soon</span>'}</div>` : ""}
        <h3>Colour</h3>${sw(HAIR_COLOURS, "hairColor", av.hairColor, "Hair colour")}
        <h3>On the head</h3>${chips(HEAD, "head", av.head)}
        ${av.head !== "none" ? sw(COLOURS, "headColor", av.headColor, "Headpiece colour") : ""}`;
      else if (tab === "outfit") panel = `
        <h3>Wearing</h3>${chips(studioOpen && av.studio ? OUTFITS.concat([{ id: "designed", name: "My design ✨" }]) : OUTFITS, "outfit", av.outfit === "designed" && !studioOpen ? "dress" : av.outfit)}
        ${!DESIGNER ? `<a class="av-pro" href="#/studio/${dn.id}"><strong>👗 Design your own dress</strong>${!studioOpen && window.PID_PAY ? `<span class="chip av-plus">${e(PID_PAY.tag("boutique"))}</span>` : ""}
          <p class="small muted" style="margin:6px 0 0">Every avatar gets the green school dress. In the dress studio you design a solo dress: neckline, skirt, sleeves, Celtic knots, roses, lace or crystals, and any colour for every part.</p></a>` : ""}
        ${DESIGNER && (av.outfit === "dress" || av.outfit === "boys") ? `
          ${av.outfit === "dress" ? `<h3>Style</h3>${chips(STYLES.filter((s) => s.id !== "boys"), "d.style", av.dress.style)}` : ""}
          <h3>Main colour</h3>${sw(COLOURS, "d.main", av.dress.main, "Main colour")}
          <h3>Second colour</h3>${sw(COLOURS, "d.accent", av.dress.accent, "Second colour")}
          <h3>Trim and crystals</h3>${sw(COLOURS, "d.trim", av.dress.trim, "Trim colour")}
          ${av.outfit === "dress" ? `<h3>Pattern</h3>${chips(PATTERNS, "d.pattern", av.dress.pattern)}
          <h3>Sleeves</h3>${chips(SLEEVES, "d.sleeves", fullLook(av.dress).sleeves)}
          <h3>Neckline</h3>${chips(COLLARS, "d.collar", fullLook(av.dress).collar)}
          <h3>Crystals</h3>${chips(BLING, "d.bling", fullLook(av.dress).bling)}` : ""}` : ""}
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
        <div class="card av-popset"><span><strong>Say hello around the app</strong><span class="small muted">Now and then ${e(dn.name)}'s avatar pops up to smile, wave or give a thumbs up, like after a game.</span></span>
          <button type="button" class="btn sm ${popState().off ? "ghost" : ""}" data-av="pops" aria-pressed="${!popState().off}">${popState().off ? "Off" : "On"}</button></div>
        <a class="btn block" href="#/dancer/${dn.id}">Done</a>
        <p class="small muted center" style="margin:12px 8px">A cartoon instead of a photo, so ${e(dn.name)} stays private. The avatar is saved only on this phone.</p>`
      };
    }

    function set(dn, key, v) {
      if (key === "pops") { const st = popState(); st.off = !st.off; popSave(st); A.rerender(); if (!st.off) show("hello", "Hi! 👋", dn); return; }
      const av = norm(dn.avatar);
      if (key === "random") {
        Object.assign(av, { skin: pick(SKIN).id, hair: pick(HAIR).id, hairColor: pick(HAIR_COLOURS.slice(0, 7)).id, head: pick(HEAD).id, headColor: pick(["silver", "gold", "white", "coral", "teal"]), eyes: pick(EYES).id,
          freckles: Math.random() < 0.3, outfit: "dress", dress: !DESIGNER ? DEFAULT.dress : Object.assign({}, (() => { const st = pick(["school", "modern", "modern", "classic", "capsleeve"]); return Object.assign({ style: st }, STYLE_DEFAULTS[st]); })(), { main: pick(COLOURS).id, accent: pick(COLOURS).id, trim: pick(["silver", "gold", "white", "black"]) }) });
      } else if (key === "freckles" || key === "glasses") av[key] = !av[key];
      else if (key === "d.style") av.dress = Object.assign({}, av.dress, STYLE_DEFAULTS[v] || {}, { style: v });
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

    // ---------- pop-ups: the avatar says hello now and then ----------
    // Once a family has made an avatar, it peeks up from the bottom of the screen every so often:
    // smiling, waving, or giving a thumbs up after a game or some practice. Kept rare on purpose:
    // never twice within 4 minutes (90 seconds after a game), at most 6 a day, and only
    // on some screens. It cheers on the fireworks card too. Families can switch it off on the avatar screen.
    const POP_KEY = "pid.avatar.pops";
    const popState = () => { try { return Object.assign({ off: false, last: 0, day: "", n: 0 }, JSON.parse(localStorage.getItem(POP_KEY) || "{}")); } catch (x) { return { off: false, last: 0, day: "", n: 0 }; } };
    const popSave = (st) => { try { localStorage.setItem(POP_KEY, JSON.stringify(st)); } catch (x) { /* private mode */ } };
    const withAvatar = () => S().dancers.filter((d) => d.avatar);
    const SAY = {
      hello: [["wave", "Hi! 👋"], ["wave", "Dia duit! 👋"], ["smile", "Let's dance! ☘️"], ["smile", "Point those toes! ✨"], ["wave", "Hello again!"]],
      games: [["wave", "Pick a game! 🎮"], ["smile", "I love this one!"], ["thumbs", "You've got this!"]],
      feis: [["smile", "Feis day soon? 💃"], ["thumbs", "Pack the poodle socks!"]],
      dancer: [["wave", "That's me! 👋"], ["thumbs", "Look how far I've come!"], ["smile", "Keep practising! ☘️"]],
      done: [["thumbs", "Nice one!"], ["thumbs", "Great job!"], ["cheer", "Woohoo! 🎉"], ["thumbs", "Brilliant!"]],
      practice: [["thumbs", "Great practice!"], ["cheer", "Look at it grow! ☘️"], ["thumbs", "Practice makes it grow!"]]
    };
    let popTimer = 0;
    function pop(kind, line, dancerId) {
      const st = popState(); if (st.off) return false;
      const list = withAvatar(); if (!list.length) return false;
      const event = kind === "done" || kind === "practice";
      const now = Date.now(), day = new Date().toDateString();
      if (st.day !== day) { st.day = day; st.n = 0; }
      if (st.n >= 6 || now - st.last < (event ? 90e3 : 240e3)) return false;
      if (Math.random() > (event ? 0.6 : 0.3)) return false;
      if (document.getElementById("celebrate") || document.querySelector(".av-pop")) return false;
      st.last = now; st.n++; popSave(st);
      show(kind, line, list.find((d) => d.id === dancerId) || pick(list));
      return true;
    }
    function show(kind, line, dn, only) {
      const opts = (SAY[kind] || SAY.hello).filter((x) => !only || x[0] === only);
      const [pose, said] = pick(opts.length ? opts : [[only, ""]]);
      const el = document.createElement("div");
      el.className = "av-pop"; el.setAttribute("role", "status");
      el.innerHTML = `<div class="av-pop-say"></div><div class="av-pop-art">${draw(dn.avatar, { uid: "pop", body: bodyOf(dn), pose, top: true, label: dn.name + "'s avatar" })}</div>`;
      el.querySelector(".av-pop-say").textContent = line || said;
      const close = () => { if (!el.parentNode) return; el.classList.add("out"); setTimeout(() => el.remove(), 400); };
      el.addEventListener("click", close);
      document.body.appendChild(el);
      requestAnimationFrame(() => el.classList.add("in"));
      setTimeout(close, 4600);
      window.addEventListener("hashchange", close, { once: true });
    }
    // Screens where a hello can happen. Not on forms, the avatar builder, the studio or the shop.
    function where(h) {
      const p = h.replace(/^#\/?/, "").split(/[/?]/);
      if (!p[0]) return "hello";
      if (p[0] === "games") return "games";
      if (p[0] === "feis") return "feis";
      if (p[0] === "dancer" && p[1] && p[1] !== "new" && !p[2]) return "dancer";
      if (["words", "levels", "guide", "scores", "practice"].includes(p[0])) return "hello";
      return "";
    }
    function onRoute() {
      clearTimeout(popTimer);
      const k = where(location.hash); if (!k) return;
      const id = k === "dancer" ? location.hash.split("/")[2] : "";
      popTimer = setTimeout(() => { if (where(location.hash) === k) pop(k, "", id); }, 1800);
    }
    window.addEventListener("hashchange", onRoute);
    setTimeout(onRoute, 4000); // the first screen too, once things have settled
    window.PID_POP = (kind, line, dancerId) => pop(kind, line, dancerId);
    window.PID_POP.show = (kind, line, i, pose) => { const l = withAvatar(); if (l.length) show(kind, line, l[i || 0] || l[0], pose); }; // for screenshots and tests

    // The fireworks card: the avatar cheers instead of the plain medal.
    const celebrate = window.PID_CELEBRATE;
    if (celebrate) window.PID_CELEBRATE = function (title, line, opts) {
      celebrate(title, line, opts);
      const list = withAvatar(); if (!list.length || popState().off) return;
      const m = document.querySelector("#celebrate .celebrate-medal"); if (!m) return;
      const dn = pick(list);
      m.classList.add("av-cheer");
      m.innerHTML = `${draw(dn.avatar, { uid: "cel", body: bodyOf(dn), pose: "cheer", top: true, label: dn.name + " cheering" })}<span class="av-cheer-badge">${m.textContent}</span>`;
    };

    A.ext.avatar = screen;
    // Small picture for the dancer page. Tapping it opens the builder.
    A.ext.avatarCard = function (dn) {
      if (!dn.avatar) return `<a class="card av-card new" href="#/avatar/${dn.id}"><div class="av-mini">${draw(DEFAULT, { uid: "m", bust: true })}</div><span><strong>Make ${e(dn.name)}'s avatar</strong><span class="small muted">A cartoon dancer instead of a photo: skin, hair or wig, dress colours. Try marketplace dresses on it.</span></span></a>`;
      return `<a class="card av-card" href="#/avatar/${dn.id}"><div class="av-mini">${draw(dn.avatar, { uid: "m", body: bodyOf(dn), bust: true })}</div><span><strong>${e(dn.name)}'s avatar</strong><span class="small muted">Tap to change the look or the outfit</span></span></a>`;
    };
    A.ext.avatarArt = (dn, o) => draw(dn && dn.avatar, Object.assign({ body: dn ? bodyOf(dn) : {} }, o || {}));
    A.ext.avatarBody = bodyOf;
    // The dress boutique (studio.js), a one-time paid unlock later.
    if (window.PID_STUDIO) window.PID_STUDIO.init(A, { draw, norm, bodyOf });
  };

  // For market.js (the dress look and the try-on) and for tests.
  window.PID_AVATAR.draw = draw;
  window.PID_AVATAR.lookOf = lookOf;
  window.PID_AVATAR.coloursFrom = coloursFrom;
  window.PID_AVATAR.COLOURS = COLOURS;
  window.PID_AVATAR.STYLES = STYLES;
  window.PID_AVATAR.PATTERNS = PATTERNS;
  window.PID_AVATAR.SLEEVES = SLEEVES;
  window.PID_AVATAR.COLLARS = COLLARS;
  window.PID_AVATAR.BLING = BLING;
  window.PID_AVATAR.fullLook = fullLook;
  window.PID_AVATAR.DEFAULT = DEFAULT;
})();
