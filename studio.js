/* Dress boutique: design your own solo dress for the dancer's avatar (a one-time paid unlock, planned at $5).
   Build it in order: the neckline and collar, the shoulders, the sleeves, the skirt, then the designs (Celtic knots,
   roses, feathers, flames, lace and more, in appliqué, embroidery or crystals), how the crystals are
   laid out, and any colour at all for every part of the dress.
   Ideas come from looking at today's solo dresses (see avatar-tryon/dress-benchmark.md in the
   project files). No designer's dress is copied.
   The dress is drawn on the avatar by avatar.js, which calls PID_STUDIO.back / art / sleeve.
   A one-time purchase in the iPhone app (pay.js). On the website it still says "coming soon". */
(function () {
  "use strict";

  // ---------- colour helpers ----------
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const okHex = (c) => (/^#[0-9a-f]{6}$/i.test(String(c || "")) ? String(c).toLowerCase() : null);
  const rgb = (h) => { const n = parseInt(h.slice(1), 16); return [n >> 16, (n >> 8) & 255, n & 255]; };
  const hex = (r, g, b) => "#" + [r, g, b].map((x) => clamp(Math.round(x), 0, 255).toString(16).padStart(2, "0")).join("");
  function shade(h, k) { const [r, g, b] = rgb(h); const f = (x) => (k < 0 ? x * (1 + k) : x + (255 - x) * k); return hex(f(r), f(g), f(b)); }
  function mix(a, b, t) { const A = rgb(a), B = rgb(b); return hex(A[0] + (B[0] - A[0]) * t, A[1] + (B[1] - A[1]) * t, A[2] + (B[2] - A[2]) * t); }
  const lum = (h) => { const [r, g, b] = rgb(h); return (r * 0.3 + g * 0.59 + b * 0.11) / 255; };
  function toHsl(h) {
    let [r, g, b] = rgb(h).map((x) => x / 255); const mx = Math.max(r, g, b), mn = Math.min(r, g, b); let hh = 0, s = 0; const l = (mx + mn) / 2;
    if (mx !== mn) { const d = mx - mn; s = l > 0.5 ? d / (2 - mx - mn) : d / (mx + mn); hh = mx === r ? (g - b) / d + (g < b ? 6 : 0) : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; hh *= 60; }
    return [Math.round(hh), Math.round(s * 100), Math.round(l * 100)];
  }
  function fromHsl(h, s, l) {
    s /= 100; l /= 100; const k = (n) => (n + h / 30) % 12, a = s * Math.min(l, 1 - l);
    const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
    return hex(f(0) * 255, f(8) * 255, f(4) * 255);
  }
  const F = (n) => (Math.round(n * 10) / 10).toString();
  const rng = (seed) => { let s = seed; return () => ((s = (s * 9301 + 49297) % 233280) / 233280); };

  // ---------- the choices ----------
  const NECKS = [{ id: "round", name: "Round" }, { id: "high", name: "High neck" }, { id: "v", name: "V neck" }, { id: "sweetheart", name: "Sweetheart" },
    { id: "square", name: "Square" }, { id: "illusion", name: "Illusion (sheer yoke)" }, { id: "keyhole", name: "Keyhole" }, { id: "boat", name: "Boat neck" }];
  const COLLARS = [{ id: "queen", name: "Queen" }, { id: "none", name: "No collar" }, { id: "lace", name: "Lace" }, { id: "peter", name: "Peter Pan" }, { id: "ruffle", name: "Ruffle" },
    { id: "pleats", name: "3D pleats" }, { id: "crystal", name: "Crystal band" }];
  const SHOULDERS = [{ id: "none", name: "Plain" }, { id: "crystal", name: "Crystal epaulettes" }, { id: "pleats", name: "Sculpted pleats" },
    { id: "ruffle", name: "Ruffle frill" }, { id: "bows", name: "Bows" }, { id: "florals", name: "Flowers on one shoulder" }, { id: "cape", name: "Sheer mini cape" }];
  const WAISTS = [{ id: "natural", name: "Natural waist" }, { id: "v", name: "Dropped V" }, { id: "basque", name: "Deep basque" }];
  const SKIRTS = [{ id: "aline", name: "Stiff A-line panels" }, { id: "pleats", name: "Knife pleats" }, { id: "puff", name: "Puffball" },
    { id: "tiers", name: "Tiered ruffles" }, { id: "petal", name: "Petals" }, { id: "scallop", name: "Scallops and ruffle" }, { id: "tulle", name: "Ethereal tulle" }];
  const SLEEVES = [{ id: "long", name: "Long" }, { id: "puff", name: "Puff at the shoulder" }, { id: "bell", name: "Bell cuff" }, { id: "cap", name: "Cap sleeve" }];
  // Sleeve fabric (Shannon, Dec 2): solid, sheer or net.
  const SLEEVE_FABS = [{ id: "solid", name: "Solid" }, { id: "sheer", name: "Sheer" }, { id: "net", name: "Net" }];
  const FABRICS = [{ id: "satin", name: "Satin" }, { id: "velvet", name: "Velvet" }, { id: "sequin", name: "Sequins" },
    { id: "metallic", name: "Metallic" }, { id: "glitter", name: "Glitter" }, { id: "ombre", name: "Ombré fade" }];
  const MOTIFS = [{ id: "celtic", name: "Celtic knots" }, { id: "spiral", name: "Celtic spirals" }, { id: "floral", name: "Roses and vines" },
    { id: "feather", name: "Feathers" }, { id: "flame", name: "Flames" }, { id: "star", name: "Stars" }, { id: "heart", name: "Hearts" },
    { id: "butterfly", name: "Butterflies" }, { id: "shamrock", name: "Shamrocks" }, { id: "geo", name: "Art deco" }, { id: "lace", name: "Lace overlay" }, { id: "scroll", name: "Filigree scrolls" }, { id: "none", name: "No designs" }];
  const TECHS = [{ id: "applique", name: "Appliqué" }, { id: "embroidery", name: "Embroidery" }, { id: "crystal", name: "Crystal outline" }, { id: "both", name: "Appliqué and crystals" }];
  const PANELS = [{ id: "none", name: "No panels" }, { id: "centre", name: "Centre panel" }, { id: "trio", name: "Three panels" }, { id: "sides", name: "Side panels" },
    { id: "sash", name: "Diagonal sash" }, { id: "yoke", name: "Yoke and hem band" }, { id: "chevron", name: "Colour V stripes" }, { id: "drapes", name: "Pleated drapes" }];
  // Along the hem, the centre piece and where it goes (Shannon, Dec 2).
  const BORDERS = [{ id: "none", name: "Nothing" }, { id: "knots", name: "Celtic knot band" }, { id: "roses", name: "Roses" }, { id: "shamrocks", name: "Shamrocks" },
    { id: "vine", name: "Leafy vine" }, { id: "hearts", name: "Hearts" }];
  const EMBLEMS = [{ id: "none", name: "None" }, { id: "provinces", name: "Four provinces" }, { id: "harp", name: "Harp" }, { id: "claddagh", name: "Claddagh" },
    { id: "brigid", name: "St Brigid's cross" }, { id: "tara", name: "Tara brooch" }, { id: "cross", name: "Celtic cross" }, { id: "shamrock", name: "Shamrock" }];
  const EMBLEM_AT = [{ id: "waist", name: "Crest at the waist" }, { id: "chest", name: "Centre of the chest" }, { id: "shoulder", name: "Left shoulder" }, { id: "skirt", name: "Front of the skirt" }];
  const EMBLEM_COLS = [{ id: "heraldic", name: "Province colours" }, { id: "dress", name: "My dress colours" }];
  const SPARKLES = [{ id: "none", name: "No crystals" }, { id: "accents", name: "Collar, cuffs and hem" }, { id: "cascade", name: "Waterfall from the waist" },
    { id: "hem", name: "Rising from the hem" }, { id: "allover", name: "All over" }, { id: "cage", name: "Crystal cage" }];
  const STONES = [{ id: "clear", name: "Clear" }, { id: "ab", name: "AB rainbow" }, { id: "tinted", name: "Coloured" }];
  const PARTS = [{ id: "bodice", name: "Bodice" }, { id: "skirt", name: "Skirt" }, { id: "panel", name: "Panels" }, { id: "motif", name: "Designs" },
    { id: "detail", name: "Design details" }, { id: "panel2", name: "Second panel" }, { id: "trim", name: "Trim and edges" }, { id: "sleeve", name: "Sleeves" }, { id: "collar", name: "Collar" },
    { id: "lining", name: "Underskirt" }, { id: "crystal", name: "Crystals" }];

  const BASE = { neck: "sweetheart", collar: "ruffle", shoulder: "none", waist: "v", skirt: "aline", sleeves: "long", sleeveFab: "sheer", fabric: "satin", skirtFabric: "satin",
    motif: "celtic", tech: "applique", panels: "centre", sparkle: "cascade", stone: "ab", border: "none", emblem: "none", emblemAt: "chest", emblemCol: "heraldic",
    c: { bodice: "#024445", skirt: "#024445", panel: "#f3836e", motif: "#f7d27a", detail: "#ffffff", panel2: "#f7d27a", trim: "#f3836e", sleeve: "#024445", collar: "#ffffff", lining: "#f3836e", crystal: "#ffffff" } };
  function full(d) {
    const look0 = d || {};
    d = Object.assign({}, BASE, look0);
    // Older designs kept the sleeve fabric inside the sleeve choice.
    const OLD = { solid: ["long", "solid"], sheer: ["long", "sheer"], cage: ["long", "net"] };
    if (OLD[d.sleeves]) { if (!look0.sleeveFab) d.sleeveFab = OLD[d.sleeves][1]; d.sleeves = OLD[d.sleeves][0]; }
    if (!SLEEVES.some((x) => x.id === d.sleeves)) d.sleeves = "long";
    if (!SLEEVE_FABS.some((x) => x.id === d.sleeveFab)) d.sleeveFab = "sheer";
    if (d.collar === "queen") d.neck = "v"; d.c = Object.assign({}, BASE.c, (d && d.c) || {});
    Object.keys(d.c).forEach((k) => { d.c[k] = okHex(d.c[k]) || BASE.c[k]; });
    // A design from before the second panel colour gets its trim colour there.
    if (!(look0.c && okHex(look0.c.panel2))) d.c.panel2 = d.c.trim;
    return d;
  }

  // Finished looks to start from. Ideas from the 2023-2026 solo dress trends, not copies of any dress.
  const LOOKS = [
    { id: "crest", name: "Provinces crest", blurb: "Teal velvet, pleated coral drapes to a four provinces crest, a crystal lattice and scalloped hems",
      d: { shoulder: "none", neck: "round", collar: "crystal", waist: "v", skirt: "scallop", sleeves: "long", sleeveFab: "solid", fabric: "velvet", skirtFabric: "velvet", motif: "none", tech: "both", panels: "drapes", sparkle: "accents", stone: "ab",
        border: "none", emblem: "provinces", emblemAt: "waist", emblemCol: "heraldic",
        c: { bodice: "#0b4c4a", skirt: "#0b4c4a", panel: "#e8705d", panel2: "#f7d27a", motif: "#f7d27a", detail: "#ffffff", trim: "#c9ced6", sleeve: "#0b4c4a", collar: "#0b4c4a", lining: "#f08a74", crystal: "#ffffff" } } },
    { id: "rara", name: "Ruffle tiers", blurb: "Four gathered 80s-style ruffle tiers in coral satin, piped in gold",
      d: { shoulder: "ruffle", neck: "sweetheart", collar: "pleats", waist: "v", skirt: "tiers", sleeves: "puff", sleeveFab: "sheer", fabric: "velvet", skirtFabric: "satin", motif: "scroll", tech: "embroidery", panels: "none", sparkle: "accents", stone: "ab",
        border: "none", emblem: "none", emblemAt: "chest", emblemCol: "dress",
        c: { bodice: "#0f5f60", skirt: "#f3836e", panel: "#0f7c7d", panel2: "#f7d27a", motif: "#f7d27a", detail: "#ffffff", trim: "#f7d27a", sleeve: "#0f5f60", collar: "#f7d27a", lining: "#ffffff", crystal: "#ffffff" } } },
    { id: "provinces", name: "Four provinces", blurb: "Emerald velvet, colour V stripes, the four provinces on the skirt, a knotwork hem",
      d: { shoulder: "none", neck: "round", collar: "crystal", waist: "v", skirt: "aline", sleeves: "long", sleeveFab: "solid", fabric: "velvet", skirtFabric: "satin", motif: "none", tech: "both", panels: "chevron", sparkle: "accents", stone: "clear",
        border: "knots", emblem: "provinces", emblemAt: "skirt", emblemCol: "heraldic",
        c: { bodice: "#0b3d2a", skirt: "#0e5a3c", panel: "#f4f1e6", panel2: "#d4a73a", motif: "#d4a73a", detail: "#ffffff", trim: "#d4a73a", sleeve: "#0b3d2a", collar: "#f4f1e6", lining: "#d4a73a", crystal: "#ffffff" } } },
    { id: "shamrockrose", name: "Shamrock garden", blurb: "Ivory satin, shamrocks all over, roses round the hem, a Claddagh on the chest",
      d: { shoulder: "florals", neck: "sweetheart", collar: "ruffle", waist: "v", skirt: "pleats", sleeves: "long", sleeveFab: "sheer", fabric: "satin", skirtFabric: "satin", motif: "shamrock", tech: "applique", panels: "none", sparkle: "cascade", stone: "clear",
        border: "roses", emblem: "claddagh", emblemAt: "chest", emblemCol: "dress",
        c: { bodice: "#f7f5ee", skirt: "#f7f5ee", panel: "#1f8a4c", panel2: "#f3836e", motif: "#1f8a4c", detail: "#f3836e", trim: "#1f8a4c", sleeve: "#f7f5ee", collar: "#1f8a4c", lining: "#1f8a4c", crystal: "#ffffff" } } },
    { id: "neonv", name: "Neon V", blurb: "Black with bold coral and pink V stripes and a crystal harp",
      d: { shoulder: "none", neck: "v", collar: "none", waist: "basque", skirt: "aline", sleeves: "long", sleeveFab: "net", fabric: "velvet", skirtFabric: "satin", motif: "none", tech: "both", panels: "chevron", sparkle: "allover", stone: "ab",
        border: "none", emblem: "harp", emblemAt: "chest", emblemCol: "dress",
        c: { bodice: "#141418", skirt: "#141418", panel: "#ff5a3c", panel2: "#ff2e8a", motif: "#ffd23f", detail: "#ffd23f", trim: "#ffffff", sleeve: "#141418", collar: "#ffffff", lining: "#ff2e8a", crystal: "#ffffff" } } },
    { id: "midnight", name: "Midnight AB", blurb: "Black velvet, big rainbow AB stones on the collar, cuffs and hem",
      d: { shoulder: "crystal", neck: "round", collar: "crystal", waist: "v", skirt: "aline", sleeves: "sheer", fabric: "velvet", skirtFabric: "satin", motif: "scroll", tech: "crystal", panels: "none", sparkle: "accents", stone: "ab",
        c: { bodice: "#141418", skirt: "#18181d", panel: "#26262e", motif: "#c9ced6", detail: "#ffffff", trim: "#2a2a33", sleeve: "#1b1b1f", collar: "#ffffff", lining: "#1b1b1f", crystal: "#ffffff" } } },
    { id: "lagoon", name: "Lagoon", blurb: "Teal sequins that sparkle all over, silver spirals",
      d: { shoulder: "none", neck: "v", collar: "ruffle", waist: "v", skirt: "aline", sleeves: "cage", fabric: "satin", skirtFabric: "sequin", motif: "spiral", tech: "both", panels: "trio", sparkle: "allover", stone: "ab",
        c: { bodice: "#0f7c7d", skirt: "#0f7c7d", panel: "#2cc3c0", motif: "#dfe4ea", detail: "#ffffff", trim: "#c9ced6", sleeve: "#0b5c5d", collar: "#c9ced6", lining: "#2cc3c0", crystal: "#e6fbff" } } },
    { id: "roselace", name: "Rose lace", blurb: "Rich red, soft lace and a pearl Queen collar",
      d: { shoulder: "none", neck: "v", collar: "queen", waist: "basque", skirt: "petal", sleeves: "sheer", fabric: "velvet", skirtFabric: "satin", motif: "lace", tech: "embroidery", panels: "none", sparkle: "cascade", stone: "clear",
        c: { bodice: "#9e1b2a", skirt: "#b3202f", panel: "#7a1e33", motif: "#fbe9ec", detail: "#ffffff", trim: "#fbe9ec", sleeve: "#9e1b2a", collar: "#fff7f4", lining: "#f4d6db", crystal: "#ffffff" } } },
    { id: "emerald", name: "Emerald knot", blurb: "Kelly green, white Celtic knotwork, lace collar",
      d: { shoulder: "none", neck: "round", collar: "lace", waist: "natural", skirt: "pleats", sleeves: "solid", fabric: "velvet", skirtFabric: "velvet", motif: "celtic", tech: "embroidery", panels: "centre", sparkle: "accents", stone: "clear",
        c: { bodice: "#0c7a3c", skirt: "#0c7a3c", panel: "#ffffff", motif: "#0c7a3c", detail: "#f2c94c", trim: "#ffffff", sleeve: "#0c7a3c", collar: "#ffffff", lining: "#ffffff", crystal: "#ffffff" } } },
    { id: "golden", name: "Golden hour", blurb: "Ivory and gold, filigree that drips from the bodice",
      d: { shoulder: "pleats", neck: "sweetheart", collar: "pleats", waist: "basque", skirt: "puff", sleeves: "puff", fabric: "satin", skirtFabric: "metallic", motif: "scroll", tech: "both", panels: "yoke", sparkle: "cascade", stone: "tinted",
        c: { bodice: "#f6efe0", skirt: "#d9b35b", panel: "#f6efe0", motif: "#c99a2e", detail: "#fff3c4", trim: "#c99a2e", sleeve: "#f6efe0", collar: "#e7c76f", lining: "#f6efe0", crystal: "#ffe7a3" } } },
    { id: "phoenix", name: "Phoenix", blurb: "Black velvet, a pearl Queen collar, flame ombré skirt",
      d: { shoulder: "crystal", neck: "v", collar: "queen", waist: "v", skirt: "aline", sleeves: "long", sleeveFab: "sheer", fabric: "velvet", skirtFabric: "ombre", motif: "flame", tech: "both", panels: "none", sparkle: "hem", stone: "tinted",
        c: { bodice: "#17151a", skirt: "#ffb020", panel: "#c81d25", motif: "#ffd35a", detail: "#ff6a1a", trim: "#e3a92b", sleeve: "#17151a", collar: "#e3a92b", lining: "#c81d25", crystal: "#ffd27a" } } },
    { id: "starlight", name: "Starlight", blurb: "Navy velvet, crystal stars and a crystal cage",
      d: { shoulder: "cape", neck: "illusion", collar: "none", waist: "v", skirt: "tulle", sleeves: "cage", fabric: "velvet", skirtFabric: "glitter", motif: "star", tech: "crystal", panels: "none", sparkle: "cage", stone: "ab",
        c: { bodice: "#16214a", skirt: "#1d2b57", panel: "#3b4f9a", motif: "#c9ced6", detail: "#ffffff", trim: "#c9ced6", sleeve: "#16214a", collar: "#c9ced6", lining: "#b9a6e8", crystal: "#ffffff" } } },
    { id: "bloom", name: "Bloom", blurb: "Lilac with roses that cascade over the shoulder",
      d: { shoulder: "florals", neck: "square", collar: "peter", waist: "natural", skirt: "petal", sleeves: "puff", fabric: "satin", skirtFabric: "satin", motif: "floral", tech: "applique", panels: "none", sparkle: "cascade", stone: "clear",
        c: { bodice: "#c3a6e6", skirt: "#b597e0", panel: "#e9dcfb", motif: "#f06a9b", detail: "#3e9a5a", trim: "#ffffff", sleeve: "#c3a6e6", collar: "#ffffff", lining: "#f8c9dc", crystal: "#ffffff" } } },
    { id: "electric", name: "Electric", blurb: "Electric blue and gold art deco, 3D pleated collar",
      d: { shoulder: "pleats", neck: "square", collar: "pleats", waist: "v", skirt: "pleats", sleeves: "bell", fabric: "metallic", skirtFabric: "satin", motif: "geo", tech: "both", panels: "sash", sparkle: "allover", stone: "tinted",
        c: { bodice: "#1f49d6", skirt: "#1f49d6", panel: "#e0b43a", motif: "#f2cf5b", detail: "#ffffff", trim: "#e0b43a", sleeve: "#1f49d6", collar: "#e0b43a", lining: "#e0b43a", crystal: "#fff1b8" } } },
    { id: "candy", name: "Candy pop", blurb: "Hot pink and sunshine yellow, hearts and ruffles",
      d: { shoulder: "bows", neck: "sweetheart", collar: "ruffle", waist: "natural", skirt: "tiers", sleeves: "puff", fabric: "sequin", skirtFabric: "satin", motif: "heart", tech: "both", panels: "sides", sparkle: "allover", stone: "ab",
        c: { bodice: "#e6337f", skirt: "#e6337f", panel: "#ffe14d", motif: "#ffe14d", detail: "#ffffff", trim: "#ffe14d", sleeve: "#e6337f", collar: "#ffffff", lining: "#ffe14d", crystal: "#ffffff" } } },
    { id: "monarch", name: "Monarch", blurb: "Coral and black with butterflies in flight",
      d: { shoulder: "none", neck: "keyhole", collar: "none", waist: "v", skirt: "tulle", sleeves: "sheer", fabric: "satin", skirtFabric: "ombre", motif: "butterfly", tech: "both", panels: "centre", sparkle: "cascade", stone: "ab",
        c: { bodice: "#f3836e", skirt: "#f3836e", panel: "#1b1b1f", motif: "#1b1b1f", detail: "#ffb35c", trim: "#1b1b1f", sleeve: "#1b1b1f", collar: "#1b1b1f", lining: "#1b1b1f", crystal: "#ffffff" } } },
    { id: "pocket", name: "Pocket green", blurb: "Our own colours: deep green, coral and gold",
      d: Object.assign({}, BASE) }
  ];
  // One-tap colour stories: they change only the colours.
  const STORIES = [
    { name: "Black and AB", c: ["#141418", "#18181d", "#2a2a33", "#c9ced6", "#ffffff", "#c9ced6", "#1b1b1f", "#ffffff", "#1b1b1f", "#ffffff"] },
    { name: "Teal and gold", c: ["#0f7c7d", "#0f7c7d", "#0b5c5d", "#e0b43a", "#fff1b8", "#e0b43a", "#0f7c7d", "#e0b43a", "#e0b43a", "#fff1b8"] },
    { name: "Neon coral and black", c: ["#1b1b1f", "#ff5a4e", "#1b1b1f", "#ff5a4e", "#ffffff", "#ff5a4e", "#1b1b1f", "#ff5a4e", "#1b1b1f", "#ffffff"] },
    { name: "Hot pink and yellow", c: ["#e6337f", "#e6337f", "#ffe14d", "#ffe14d", "#ffffff", "#ffe14d", "#e6337f", "#ffffff", "#ffe14d", "#ffffff"] },
    { name: "Electric blue and gold", c: ["#1f49d6", "#1f49d6", "#e0b43a", "#f2cf5b", "#ffffff", "#e0b43a", "#1f49d6", "#e0b43a", "#e0b43a", "#fff1b8"] },
    { name: "Kelly green and white", c: ["#0c7a3c", "#0c7a3c", "#ffffff", "#ffffff", "#f2c94c", "#ffffff", "#0c7a3c", "#ffffff", "#ffffff", "#ffffff"] },
    { name: "Deep red", c: ["#8e1626", "#a51d2d", "#6e1020", "#f1c6cc", "#ffffff", "#f1c6cc", "#8e1626", "#ffffff", "#6e1020", "#ffffff"] },
    { name: "Lilac and silver", c: ["#b597e0", "#c3a6e6", "#ece3fb", "#dfe4ea", "#ffffff", "#c9ced6", "#b597e0", "#dfe4ea", "#ece3fb", "#ffffff"] },
    { name: "Purple and turquoise", c: ["#5b2a9e", "#5b2a9e", "#2cc3c0", "#2cc3c0", "#ffffff", "#2cc3c0", "#5b2a9e", "#2cc3c0", "#2cc3c0", "#e6fbff"] },
    { name: "Sky and white", c: ["#8cc8ee", "#8cc8ee", "#ffffff", "#ffffff", "#f6c1d6", "#ffffff", "#8cc8ee", "#ffffff", "#ffffff", "#ffffff"] },
    { name: "Orange and navy", c: ["#1d2b57", "#ef7d22", "#1d2b57", "#ef7d22", "#ffffff", "#ef7d22", "#1d2b57", "#ef7d22", "#1d2b57", "#ffe0b0"] },
    { name: "Pocket green", c: ["#024445", "#024445", "#f3836e", "#f7d27a", "#ffffff", "#f3836e", "#024445", "#ffffff", "#f3836e", "#ffffff"] }
  ];
  const PART_IDS = PARTS.map((p) => p.id).filter((id) => id !== "panel2"); // colour stories list the other ten in this order
  // Quick colours under the colour picker, from soft to neon.
  const QUICK = ["#ffffff", "#f6efe0", "#c9ced6", "#8a8f98", "#1b1b1f", "#d4a93a", "#e0b43a", "#b87333", "#cf2630", "#8e1626", "#ff5a4e", "#f3836e", "#ef7d22",
    "#ffb020", "#ffe14d", "#c6f432", "#9ad13b", "#2f9e44", "#0c7a3c", "#024445", "#0f7c7d", "#2cc3c0", "#8cc8ee", "#1f49d6", "#1d2b57", "#6a3aa8", "#b597e0", "#e6337f", "#f4a7c6", "#ff3fd8"];

  // ---------- geometry ----------
  // g comes from avatar.js: the dancer's shoulders, waist, hips and where a solo hem sits.
  function geo(d, g) {
    const { sw, cw, ww, hw, shY, waistY, hipY, hemWant, hr } = g;
    const wf = d.waist === "natural" ? 0 : d.waist === "v" ? 0.55 : 0.78;
    const wSeam = d.waist === "natural" ? waistY + 2 : waistY + (hipY - waistY) * wf;
    const vDrop = d.waist === "natural" ? 3 : d.waist === "v" ? 11 : 19;
    let hem = Math.max(hemWant, wSeam + 30);
    if (d.skirt === "puff") hem -= 2;
    const bw = cw + 1, bsw = sw, bww = ww + (hw - ww) * wf + 0.5;
    const flare = { aline: 2.7, pleats: 2.8, puff: 2.35, tiers: 2.75, petal: 2.6, tulle: 2.85 }[d.skirt] || 2.7;
    const hemW = Math.max(hw + 8, bww * flare) + (hem - wSeam) * 0.1;
    const chestY = shY + (waistY - shY) * 0.45;
    const nW = hr * 0.3;
    const at = (y) => { const t = clamp((y - wSeam) / (hem - wSeam), 0, 1); return d.skirt === "puff" ? bww + (hemW * 1.02 - bww) * Math.sin(Math.min(1, t * 1.35) * Math.PI / 2) - (t > 0.75 ? (t - 0.75) * hemW * 0.8 : 0) : bww + (hemW - bww) * Math.pow(t, 0.9); };
    const hy = (x, sag) => hem - 4 + (sag == null ? 8 : sag) * (1 - Math.pow((x - 100) / hemW, 2));
    const bodW = (y) => (y < chestY ? bsw + (bw - bsw) * ((y - shY) / (chestY - shY)) : bw + (bww - bw) * ((y - chestY) / (wSeam - chestY)));
    const neckD = { round: 9, high: -4, v: 21, sweetheart: 15, square: 13, illusion: 15, keyhole: 6, boat: 5 }[d.neck] || 9;
    return Object.assign({}, g, { wSeam, vDrop, hem, bw, bsw, bww, hemW, chestY, nW, at, hy, bodW, neckD, seamC: wSeam + vDrop });
  }

  // The neckline, left to right, from the inner shoulder points.
  function neckPath(d, G, which) {
    const { shY, nW } = G; const n = which || d.neck; const y0 = shY - 3;
    switch (n) {
      case "high": return `L${F(100 - nW * 0.9)} ${F(y0 - 3)}Q100 ${F(y0 + 1)} ${F(100 + nW * 0.9)} ${F(y0 - 3)}L${F(100 + nW)} ${y0}`;
      case "v": return `L100 ${F(shY + 21)}L${F(100 + nW)} ${y0}`;
      case "sweetheart": case "illusion": return `L${F(100 - nW * 1.2)} ${F(shY + 7)}C${F(100 - nW * 1.15)} ${F(shY + 2)} ${F(100 - 2.5)} ${F(shY + 2)} 100 ${F(shY + 13)}C${F(100 + 2.5)} ${F(shY + 2)} ${F(100 + nW * 1.15)} ${F(shY + 2)} ${F(100 + nW * 1.2)} ${F(shY + 7)}L${F(100 + nW)} ${y0}`;
      case "square": return `L${F(100 - nW * 1.15)} ${F(shY + 12)}L${F(100 + nW * 1.15)} ${F(shY + 12)}L${F(100 + nW)} ${y0}`;
      case "boat": return `L${F(100 - nW * 1.25)} ${y0}Q100 ${F(shY + 8)} ${F(100 + nW * 1.25)} ${y0}L${F(100 + nW)} ${y0}`;
      case "keyhole": return `Q100 ${F(shY + 6)} ${F(100 + nW)} ${y0}`;
      default: return `Q100 ${F(shY + 11)} ${F(100 + nW)} ${y0}`;
    }
  }
  // Points along the neckline, for collars and crystal bands.
  function neckPts(d, G, n) {
    const { shY, nW } = G; const out = [];
    for (let i = 0; i <= n; i++) {
      const t = i / n, x = 100 - nW * 1.05 + t * nW * 2.1, u = (x - 100) / (nW * 1.05);
      let y;
      switch (d.neck) {
        case "high": y = shY - 6 + Math.abs(u) * 0.5; break;
        case "v": y = shY - 3 + (1 - Math.abs(u)) * 24; break;
        case "sweetheart": case "illusion": y = shY - 1 + (Math.abs(u) > 0.9 ? 1 : 0) + 7 * Math.sin(Math.abs(u) * Math.PI * 0.95) + (Math.abs(u) < 0.25 ? (0.25 - Math.abs(u)) * 34 : 0); break;
        case "square": y = Math.abs(u) > 0.92 ? shY + 10 : shY + 12; break;
        case "boat": y = shY - 3 + (1 - u * u) * 4.5; break;
        case "keyhole": y = shY - 3 + (1 - u * u) * 4.5; break;
        default: y = shY - 3 + (1 - u * u) * 7.5;
      }
      out.push([x, y]);
    }
    return out;
  }

  // ---------- fabrics ----------
  // Each fabric is a fill (gradient or pattern) plus shading, so satin shines, velvet glows at the
  // edges, sequins catch the light, and metallic looks like foil.
  function fabric(id, kind, c, c2) {
    const L = shade(c, 0.32), D = shade(c, -0.32);
    switch (kind) {
      case "velvet": return { defs: `<linearGradient id="${id}" x1="0" x2="1"><stop offset="0" stop-color="${shade(c, 0.2)}"/><stop offset=".18" stop-color="${c}"/><stop offset=".5" stop-color="${shade(c, lum(c) > 0.75 ? -0.1 : -0.38)}"/><stop offset=".82" stop-color="${c}"/><stop offset="1" stop-color="${shade(c, 0.16)}"/></linearGradient>`, fill: `url(#${id})`, nap: lum(c) > 0.75 ? 0.15 : 0.5 };
      case "metallic": return { defs: `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2=".25"><stop offset="0" stop-color="${shade(c, -0.4)}"/><stop offset=".22" stop-color="${shade(c, 0.45)}"/><stop offset=".36" stop-color="${c}"/><stop offset=".55" stop-color="${shade(c, 0.6)}"/><stop offset=".7" stop-color="${shade(c, -0.15)}"/><stop offset=".86" stop-color="${shade(c, 0.35)}"/><stop offset="1" stop-color="${shade(c, -0.45)}"/></linearGradient>`, fill: `url(#${id})` };
      case "sequin": {
        const a = shade(c, 0.35), b = shade(c, -0.2), w = shade(c, 0.7);
        return { defs: `<pattern id="${id}" width="1.5" height="1.3" patternUnits="userSpaceOnUse"><rect width="1.5" height="1.3" fill="${shade(c, -0.18)}"/><circle cx=".375" cy=".33" r=".56" fill="${a}"/><circle cx="1.125" cy=".98" r=".56" fill="${b}"/><circle cx="1.125" cy="-.32" r=".56" fill="${b}"/><circle cx="-.375" cy=".98" r=".56" fill="${c}"/><circle cx="1.875" cy=".98" r=".56" fill="${c}"/><circle cx=".375" cy="1.63" r=".56" fill="${a}"/><circle cx=".25" cy=".2" r=".14" fill="${w}"/></pattern>`, fill: `url(#${id})`, shine: true };
      }
      case "glitter": {
        const R = rng(17); let dots = "";
        for (let i = 0; i < 16; i++) dots += `<circle cx="${F(R() * 6)}" cy="${F(R() * 6)}" r="${(0.18 + R() * 0.25).toFixed(2)}" fill="${i % 3 ? shade(c, 0.55) : "#fff"}" opacity="${(0.5 + R() * 0.5).toFixed(2)}"/>`;
        return { defs: `<linearGradient id="${id}g" x1="0" x2="1"><stop offset="0" stop-color="${D}"/><stop offset=".4" stop-color="${c}"/><stop offset=".6" stop-color="${shade(c, 0.12)}"/><stop offset="1" stop-color="${D}"/></linearGradient><pattern id="${id}" width="6" height="6" patternUnits="userSpaceOnUse">${dots}</pattern>`, fill: `url(#${id}g)`, over: `url(#${id})` };
      }
      case "ombre": return { defs: `<linearGradient id="${id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${c}"/><stop offset=".45" stop-color="${mix(c, c2, 0.45)}"/><stop offset="1" stop-color="${c2}"/></linearGradient>`, fill: `url(#${id})` };
      default: return { defs: `<linearGradient id="${id}" x1="0" x2="1" y1="0" y2=".15"><stop offset="0" stop-color="${D}"/><stop offset=".22" stop-color="${c}"/><stop offset=".4" stop-color="${L}"/><stop offset=".5" stop-color="${shade(c, 0.1)}"/><stop offset=".68" stop-color="${c}"/><stop offset=".8" stop-color="${shade(c, 0.18)}"/><stop offset="1" stop-color="${D}"/></linearGradient>`, fill: `url(#${id})` };
    }
  }
  // Fill a shape with a fabric, then shade its sides so it looks round.
  function cloth(dPath, fab, u, extra) {
    let s = `<path d="${dPath}" fill="${fab.fill}"${extra || ""}/>`;
    if (fab.over) s += `<path d="${dPath}" fill="${fab.over}"/>`;
    if (fab.nap) s += `<path d="${dPath}" fill="#000" filter="url(#${u}nap)" opacity="${fab.nap}"/>`;
    s += `<path d="${dPath}" fill="url(#${u}side)"/>`;
    if (fab.shine) s += `<path d="${dPath}" fill="url(#${u}shine)"/>`;
    return s;
  }

  // Shared bits for one dress: shading, velvet nap, crystal stones, thread and lace patterns.
  function sharedDefs(d, u) {
    const C = d.c; const cr = C.crystal;
    const tints = d.stone === "ab" ? [mix(cr, "#ffffff", 0.4), mix(cr, "#ffb3e6", 0.55), mix(cr, "#9fe8ff", 0.55), mix(cr, "#fff09a", 0.5), mix(cr, "#c8b3ff", 0.5)]
      : d.stone === "tinted" ? [cr, shade(cr, 0.2), shade(cr, -0.08)] : [mix(cr, "#ffffff", 0.6), mix(cr, "#e8f4ff", 0.6)];
    const stone = tints.map((t, i) => `<radialGradient id="${u}cr${i}" cx=".38" cy=".34" r=".72"><stop offset="0" stop-color="#fff"/><stop offset=".28" stop-color="${mix(t, "#ffffff", 0.55)}"/><stop offset=".62" stop-color="${t}"/><stop offset=".86" stop-color="${shade(t, d.stone === "tinted" ? -0.35 : -0.18)}"/><stop offset="1" stop-color="${shade(t, -0.45)}"/></radialGradient>`).join("");
    const thread = (id, c) => `<pattern id="${id}" width="1.4" height="1.4" patternUnits="userSpaceOnUse" patternTransform="rotate(38)"><rect width="1.4" height="1.4" fill="${c}"/><rect width=".55" height="1.4" fill="${shade(c, lum(c) > 0.8 ? -0.12 : 0.22)}"/></pattern>`;
    const lc = C.motif;
    // Lace: little flowers on a fine net, in a half-drop repeat so it doesn't look like a grid.
    const fl = (x, y, r) => `<g transform="translate(${x} ${y})"><path d="M0 ${-r}Q${r * 0.7} ${-r * 0.7} 0 0Q${-r * 0.7} ${-r * 0.7} 0 ${-r}M0 ${r}Q${r * 0.7} ${r * 0.7} 0 0Q${-r * 0.7} ${r * 0.7} 0 ${r}M${-r} 0Q${-r * 0.7} ${-r * 0.7} 0 0Q${-r * 0.7} ${r * 0.7} ${-r} 0M${r} 0Q${r * 0.7} ${-r * 0.7} 0 0Q${r * 0.7} ${r * 0.7} ${r} 0" fill="${lc}" fill-opacity=".55" stroke="${lc}" stroke-width=".22"/><circle r="${r * 0.22}" fill="${lc}"/></g>`;
    const lace = `<pattern id="${u}lace" width="6" height="6" patternUnits="userSpaceOnUse"><g opacity=".9"><path d="M0 3Q1.5 1.6 3 3T6 3M0 0Q1.5 1.4 3 0M3 6Q4.5 4.6 6 6" fill="none" stroke="${lc}" stroke-width=".22" stroke-dasharray=".5 .25"/>${fl(1.5, 1.5, 1.05)}${fl(4.5, 4.5, 1.05)}<circle cx="4.5" cy="1.2" r=".28" fill="${lc}"/><circle cx="1.5" cy="4.8" r=".28" fill="${lc}"/><path d="M4.5 1.2l.5 .6M1.5 4.8l-.5 -.6" stroke="${lc}" stroke-width=".18"/></g></pattern>`;
    const mesh = `<pattern id="${u}mesh" width="1.6" height="1.6" patternUnits="userSpaceOnUse" patternTransform="rotate(45)"><path d="M0 0H1.6M0 0V1.6" stroke="${shade(C.sleeve, -0.3)}" stroke-width=".22"/></pattern>`;
    return `<defs>${stone}${thread(u + "thM", C.motif)}${thread(u + "thD", C.detail)}${lace}${mesh}
      <linearGradient id="${u}side" x1="0" x2="1"><stop offset="0" stop-color="#000" stop-opacity=".3"/><stop offset=".2" stop-color="#000" stop-opacity=".05"/><stop offset=".42" stop-color="#fff" stop-opacity=".1"/><stop offset=".6" stop-color="#000" stop-opacity="0"/><stop offset=".85" stop-color="#000" stop-opacity=".08"/><stop offset="1" stop-color="#000" stop-opacity=".34"/></linearGradient>
      <linearGradient id="${u}shine" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#fff" stop-opacity="0"/><stop offset=".35" stop-color="#fff" stop-opacity=".22"/><stop offset=".45" stop-color="#fff" stop-opacity="0"/><stop offset=".7" stop-color="#fff" stop-opacity=".12"/><stop offset=".78" stop-color="#fff" stop-opacity="0"/></linearGradient>
      <linearGradient id="${u}vert" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".12"/><stop offset=".5" stop-color="#fff" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".18"/></linearGradient>
      <radialGradient id="${u}pearl" cx=".36" cy=".32" r=".75"><stop offset="0" stop-color="#ffffff"/><stop offset=".35" stop-color="#fbf7ee"/><stop offset=".8" stop-color="#ddd6c8"/><stop offset="1" stop-color="#a9a194"/></radialGradient>
      <radialGradient id="${u}puffhi" cx=".42" cy=".3" r=".65"><stop offset="0" stop-color="#fff" stop-opacity=".38"/><stop offset=".55" stop-color="#fff" stop-opacity=".06"/><stop offset="1" stop-color="#000" stop-opacity=".2"/></radialGradient>
      <filter id="${u}nap" x="0" y="0" width="1" height="1"><feTurbulence type="fractalNoise" baseFrequency="1.4" numOctaves="2" seed="4"/><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 .55 0"/><feComposite in2="SourceGraphic" operator="in"/></filter>
    </defs>`;
  }

  // ---------- crystals ----------
  function stones(pts, d, u, glint) {
    const n = d.stone === "ab" ? 5 : d.stone === "tinted" ? 3 : 2;
    const rim = d.stone === "tinted" ? shade(d.c.crystal, -0.5) : "rgba(40,50,70,.5)";
    return pts.map(([x, y, r], i) => {
      let s = `<circle cx="${F(x)}" cy="${F(y)}" r="${r.toFixed(2)}" fill="url(#${u}cr${i % n})" stroke="${rim}" stroke-width="${(r * 0.12).toFixed(2)}"/>`;
      if (r >= 0.9) s += `<path d="M${F(x - r * 0.55)} ${F(y)}L${F(x)} ${F(y - r * 0.55)}L${F(x + r * 0.55)} ${F(y)}L${F(x)} ${F(y + r * 0.55)}Z" fill="none" stroke="#fff" stroke-width="${(r * 0.1).toFixed(2)}" opacity=".55"/>`;
      s += `<circle cx="${F(x - r * 0.32)}" cy="${F(y - r * 0.32)}" r="${(r * 0.22).toFixed(2)}" fill="#fff"/>`;
      if (glint !== false && r >= 1.25 && i % 2 === 0) { const L = r * 2.6, w = r * 0.12; s += `<path d="M${F(x)} ${F(y - L)}L${F(x + w)} ${F(y - w)}L${F(x + L)} ${F(y)}L${F(x + w)} ${F(y + w)}L${F(x)} ${F(y + L)}L${F(x - w)} ${F(y + w)}L${F(x - L)} ${F(y)}L${F(x - w)} ${F(y - w)}Z" fill="#fff" opacity=".95"/>`; }
      return s;
    }).join("");
  }
  // A line of stones along a path, made with round dots (dash length 0).
  function stoneLine(dPath, d, w, gap) {
    const cr = d.c.crystal; w = w || 1.5; gap = gap || w * 1.35;
    const base = d.stone === "tinted" ? cr : mix(cr, "#ffffff", 0.35);
    let s = `<path d="${dPath}" fill="none" stroke="${shade(base, -0.35)}" stroke-width="${F(w + 0.35)}" stroke-dasharray="0 ${gap}" stroke-linecap="round"/><path d="${dPath}" fill="none" stroke="${base}" stroke-width="${w}" stroke-dasharray="0 ${gap}" stroke-linecap="round"/>`;
    if (d.stone === "ab") s += `<path d="${dPath}" fill="none" stroke="#ffc2ea" stroke-width="${w}" stroke-dasharray="0 ${F(gap * 3)}" stroke-dashoffset="${F(gap)}" stroke-linecap="round"/><path d="${dPath}" fill="none" stroke="#aeeeff" stroke-width="${w}" stroke-dasharray="0 ${F(gap * 3)}" stroke-dashoffset="${F(gap * 2)}" stroke-linecap="round"/>`;
    s += `<path d="${dPath}" fill="none" stroke="#fff" stroke-width="${F(w * 0.42)}" stroke-dasharray="0 ${gap}" stroke-linecap="round" transform="translate(${F(-w * 0.15)} ${F(-w * 0.15)})"/>`;
    return s;
  }

  // ---------- designs (motifs) ----------
  // Each design is a list of shapes: { d, closed, w, col: "motif" | "detail", ink (a fine darker line) }.
  // How a shape is drawn depends on the technique: appliqué (filled with an edge), embroidery
  // (thread texture), crystal outline, or appliqué with crystals.
  const P2 = (x, y) => F(x) + " " + F(y);
  function rose(x, y, r) {
    let d = ""; const n = 6;
    for (let i = 0; i < n; i++) { const a0 = (i / n) * Math.PI * 2, a1 = ((i + 1) / n) * Math.PI * 2, am = (a0 + a1) / 2;
      d += (i ? "" : `M${P2(x + Math.cos(a0) * r * 0.8, y + Math.sin(a0) * r * 0.8)}`) + `Q${P2(x + Math.cos(am) * r * 1.35, y + Math.sin(am) * r * 1.35)} ${P2(x + Math.cos(a1) * r * 0.8, y + Math.sin(a1) * r * 0.8)}`; }
    const sp = `M${P2(x + r * 0.62, y)}A${F(r * 0.62)} ${F(r * 0.6)} 0 1 1 ${P2(x - r * 0.1, y - r * 0.6)}A${F(r * 0.45)} ${F(r * 0.42)} 0 1 1 ${P2(x + r * 0.35, y + r * 0.1)}A${F(r * 0.22)} ${F(r * 0.22)} 0 1 1 ${P2(x, y - r * 0.18)}`;
    return [{ d: d + "Z", closed: true }, { d: `M${P2(x, y)}m${F(-r * 0.55)} 0a${F(r * 0.55)} ${F(r * 0.55)} 0 1 0 ${F(r * 1.1)} 0a${F(r * 0.55)} ${F(r * 0.55)} 0 1 0 ${F(-r * 1.1)} 0`, closed: true, shadeK: -0.12 }, { d: sp, ink: true, w: 0.45 }];
  }
  function leaf(x, y, len, ang, col) {
    const a = (ang * Math.PI) / 180, ex = x + Math.cos(a) * len, ey = y + Math.sin(a) * len, nx = -Math.sin(a) * len * 0.32, ny = Math.cos(a) * len * 0.32;
    const mx = (x + ex) / 2, my = (y + ey) / 2;
    return [{ d: `M${P2(x, y)}Q${P2(mx + nx, my + ny)} ${P2(ex, ey)}Q${P2(mx - nx, my - ny)} ${P2(x, y)}Z`, closed: true, col: col || "detail" }, { d: `M${P2(x, y)}L${P2(ex, ey)}`, ink: true, w: 0.35 }];
  }
  function feather(x, y, len, ang) {
    const a = (ang * Math.PI) / 180, ux = Math.cos(a), uy = Math.sin(a), nx = -uy, ny = ux, w = len * 0.2;
    const p = (t, s) => P2(x + ux * len * t + nx * s * w * Math.sin(Math.PI * Math.min(1, t * 1.08)), y + uy * len * t + ny * s * w * Math.sin(Math.PI * Math.min(1, t * 1.08)));
    let d = `M${P2(x, y)}`; for (let t = 0.1; t <= 1.001; t += 0.1) d += `L${p(t, 1)}`; for (let t = 0.9; t >= -0.001; t -= 0.1) d += `L${p(t, -1)}`;
    const out = [{ d: d + "Z", closed: true }, { d: `M${P2(x, y)}L${p(1, 0)}`, ink: true, w: 0.5, col: "detail" }];
    let b = ""; for (let t = 0.18; t < 0.95; t += 0.11) { b += `M${p(t, 0)}L${p(t + 0.08, 0.85)}M${p(t, 0)}L${p(t + 0.08, -0.85)}`; }
    out.push({ d: b, ink: true, w: 0.28 });
    out.push({ d: `M${p(0.72, 0)}m-1.3 0a1.3 1.3 0 1 0 2.6 0a1.3 1.3 0 1 0 -2.6 0`, closed: true, col: "detail" });
    return out;
  }
  function flame(x, base, h, w, lean) {
    const t = base - h, l = lean || 0;
    const outer = `M${P2(x - w, base)}C${P2(x - w * 1.25, base - h * 0.4)} ${P2(x - w * 0.15 + l, base - h * 0.55)} ${P2(x + l * 1.4, t)}C${P2(x + w * 0.35 + l, base - h * 0.6)} ${P2(x + w * 1.4, base - h * 0.42)} ${P2(x + w, base)}Q${P2(x, base + 2)} ${P2(x - w, base)}Z`;
    const inner = `M${P2(x - w * 0.45, base - 0.5)}C${P2(x - w * 0.6, base - h * 0.3)} ${P2(x + l * 0.5, base - h * 0.42)} ${P2(x + l * 0.9, base - h * 0.62)}C${P2(x + w * 0.25, base - h * 0.4)} ${P2(x + w * 0.7, base - h * 0.25)} ${P2(x + w * 0.45, base - 0.5)}Z`;
    return [{ d: outer, closed: true }, { d: inner, closed: true, col: "detail" }];
  }
  function star(x, y, r, pts, inner) {
    let d = ""; const n = pts || 5, ir = r * (inner || 0.45);
    for (let i = 0; i < n * 2; i++) { const a = -Math.PI / 2 + (i * Math.PI) / n, rr = i % 2 ? ir : r; d += (i ? "L" : "M") + P2(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
    return d + "Z";
  }
  const heart = (x, y, r) => `M${P2(x, y + r * 0.9)}C${P2(x - r * 1.5, y - r * 0.1)} ${P2(x - r * 0.9, y - r * 1.2)} ${P2(x, y - r * 0.45)}C${P2(x + r * 0.9, y - r * 1.2)} ${P2(x + r * 1.5, y - r * 0.1)} ${P2(x, y + r * 0.9)}Z`;
  function butterfly(x, y, r, ang) {
    const g = (d) => ({ d, closed: true });
    const T = (px, py) => { const a = (ang * Math.PI) / 180; return P2(x + px * Math.cos(a) - py * Math.sin(a), y + px * Math.sin(a) + py * Math.cos(a)); };
    const wing = (s, up) => up ? `M${T(0, -0.2 * r)}C${T(s * 0.4 * r, -1.5 * r)} ${T(s * 1.55 * r, -1.25 * r)} ${T(s * 1.15 * r, -0.15 * r)}Q${T(s * 0.6 * r, 0.15 * r)} ${T(0, 0)}Z` : `M${T(0, 0.1 * r)}C${T(s * 1.2 * r, 0.1 * r)} ${T(s * 1.1 * r, 1.15 * r)} ${T(s * 0.45 * r, 1.05 * r)}Q${T(s * 0.1 * r, 0.7 * r)} ${T(0, 0.15 * r)}Z`;
    const spot = (s, px, py, rr) => ({ d: `M${T(s * px * r, py * r)}m${F(-rr * r)} 0a${F(rr * r)} ${F(rr * r)} 0 1 0 ${F(rr * r * 2)} 0a${F(rr * r)} ${F(rr * r)} 0 1 0 ${F(-rr * r * 2)} 0`, closed: true, col: "detail" });
    return [g(wing(-1, true)), g(wing(1, true)), g(wing(-1, false)), g(wing(1, false)), spot(-1, 0.85, -0.7, 0.2), spot(1, 0.85, -0.7, 0.2), spot(-1, 0.6, 0.6, 0.14), spot(1, 0.6, 0.6, 0.14),
      { d: `M${T(0, -0.55 * r)}L${T(0, 0.75 * r)}`, ink: true, w: 0.9 }, { d: `M${T(0, -0.55 * r)}Q${T(-0.2 * r, -1 * r)} ${T(-0.45 * r, -1.1 * r)}M${T(0, -0.55 * r)}Q${T(0.2 * r, -1 * r)} ${T(0.45 * r, -1.1 * r)}`, ink: true, w: 0.3 }];
  }
  function scrollS(x, y, s, sc) { // an S-shaped filigree scroll with curled ends
    const k = sc || 1;
    return [{ d: `M${P2(x, y)}c${F(s * 4 * k)} ${F(-2 * k)} ${F(s * 6 * k)} ${F(-7 * k)} ${F(s * 2.5 * k)} ${F(-9 * k)}c${F(-s * 2.5 * k)} ${F(-1.2 * k)} ${F(-s * 4 * k)} ${F(1.6 * k)} ${F(-s * 2 * k)} ${F(3.2 * k)}c${F(s * 1.2 * k)} ${F(0.8 * k)} ${F(s * 2 * k)} ${F(-0.6 * k)} ${F(s * 1.4 * k)} ${F(-1.4 * k)}M${P2(x, y)}c${F(-s * 4 * k)} ${F(2 * k)} ${F(-s * 6 * k)} ${F(7 * k)} ${F(-s * 2.5 * k)} ${F(9 * k)}c${F(s * 2.5 * k)} ${F(1.2 * k)} ${F(s * 4 * k)} ${F(-1.6 * k)} ${F(s * 2 * k)} ${F(-3.2 * k)}c${F(-s * 1.2 * k)} ${F(-0.8 * k)} ${F(-s * 2 * k)} ${F(0.6 * k)} ${F(-s * 1.4 * k)} ${F(1.4 * k)}`, w: 0.9 * k },
      ...leaf(x + s * 1.2 * k, y - 1.5 * k, 3.2 * k, s > 0 ? -60 : -120, "detail")];
  }
  function triskele(x, y, r) {
    // Three arms leave the centre and each winds into its own spiral.
    let d = ""; const TH = Math.PI * 2.6;
    for (let k = 0; k < 3; k++) {
      const a0 = -Math.PI / 2 + (k * 2 * Math.PI) / 3, cx = x + Math.cos(a0) * r * 0.5, cy = y + Math.sin(a0) * r * 0.5, f0 = a0 + Math.PI;
      for (let i = 0; i <= 40; i++) { const th = (i / 40) * TH, rho = r * 0.5 * (1 - th / TH * 0.92); d += (i ? "L" : "M") + P2(cx + rho * Math.cos(f0 - th), cy + rho * Math.sin(f0 - th)); }
    }
    return [{ d, w: Math.max(0.7, r * 0.1), cord: true }, { d: `M${P2(x, y)}m-${F(r * 0.12)} 0a${F(r * 0.12)} ${F(r * 0.12)} 0 1 0 ${F(r * 0.24)} 0a${F(r * 0.12)} ${F(r * 0.12)} 0 1 0 -${F(r * 0.24)} 0`, closed: true, col: "detail" }];
  }
  // A triquetra woven through a ring, and a quaternary (four-loop) knot.
  function triquetra(cx, cy, r) {
    const P = [-90, 30, 150].map((a) => [cx + r * Math.cos((a * Math.PI) / 180), cy + r * Math.sin((a * Math.PI) / 180)]);
    const lens = (a, b) => `M${P2(a[0], a[1])}A${F(r)} ${F(r)} 0 0 1 ${P2(b[0], b[1])}A${F(r)} ${F(r)} 0 0 1 ${P2(a[0], a[1])}`;
    const ring = `M${P2(cx - r * 0.56, cy)}a${F(r * 0.56)} ${F(r * 0.56)} 0 1 0 ${F(r * 1.12)} 0a${F(r * 0.56)} ${F(r * 0.56)} 0 1 0 ${F(-r * 1.12)} 0`;
    return [{ d: ring, w: Math.max(0.7, r * 0.12), cord: true, col: "detail" }, { d: lens(P[0], P[1]) + lens(P[1], P[2]) + lens(P[2], P[0]), w: Math.max(0.8, r * 0.14), cord: true }];
  }
  function quatKnot(cx, cy, r) {
    let d = "";
    for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, ux = Math.cos(a), uy = Math.sin(a), vx = -uy, vy = ux;
      const p = (s, t) => P2(cx + ux * s * r + vx * t * r, cy + uy * s * r + vy * t * r);
      d += `M${p(0.15, -0.45)}C${p(0.9, -0.95)} ${p(1.35, 0.1)} ${p(0.8, 0.42)}C${p(0.45, 0.62)} ${p(0.1, 0.4)} ${p(-0.15, 0.45)}`; }
    const ring = `M${P2(cx - r * 0.95, cy)}a${F(r * 0.95)} ${F(r * 0.95)} 0 1 0 ${F(r * 1.9)} 0a${F(r * 0.95)} ${F(r * 0.95)} 0 1 0 ${F(-r * 1.9)} 0`;
    return [{ d: ring, w: Math.max(0.7, r * 0.1), cord: true, col: "detail" }, { d, w: Math.max(0.8, r * 0.13), cord: true }];
  }
  // A band of knotwork: two cords weaving over and under.
  function knotBand(x0, x1, yf, amp, w) {
    const len = x1 - x0; if (len <= 4) return [];
    const n = Math.max(1, Math.round(len / (amp * 4.6))), per = len / n;
    const wave = (sgn, a, b) => { let d = ""; for (let x = a; x <= b + 0.01; x += per / 10) { const yy = yf(x) + sgn * amp * Math.sin((2 * Math.PI * (x - x0)) / per); d += (d ? "L" : "M") + P2(x, yy); } return d; };
    const out = [{ d: wave(-1, x0, x1), w, cord: true }, { d: wave(1, x0, x1), w, cord: true }];
    for (let k = 1; k < n * 2; k += 2) { const x = x0 + (k * per) / 2; out.push({ d: wave(-1, x - per * 0.12, x + per * 0.12), w, cord: true }); }
    return out;
  }
  function braid(x, y0, y1, amp, w) { // a vertical knot braid
    const yf = () => 0; const band = knotBand(y0, y1, yf, amp, w);
    return band.map((it) => Object.assign({}, it, { d: it.d.replace(/([ML])(-?[\d.]+) (-?[\d.]+)/g, (m, c, a, b) => `${c}${F(x + Number(b))} ${a}`) }));
  }

  // A shamrock: three heart-shaped leaves round a centre, and a little stem.
  function shamrock(cx, cy, r, ang) {
    const out = []; const a0 = ((ang || 0) * Math.PI) / 180;
    const T = (a, px, py) => P2(cx + px * Math.cos(a) - py * Math.sin(a), cy + px * Math.sin(a) + py * Math.cos(a));
    [0, 1, 2].forEach((k) => { const a = a0 + (k * 2 * Math.PI) / 3; // leaf points to the centre, lobes outward (up when a = 0)
      out.push({ d: `M${T(a, 0, 0)}C${T(a, -r * 0.75, -r * 0.5)} ${T(a, -r * 0.45, -r * 1.05)} ${T(a, 0, -r * 0.68)}C${T(a, r * 0.45, -r * 1.05)} ${T(a, r * 0.75, -r * 0.5)} ${T(a, 0, 0)}Z`, closed: true }); });
    out.push({ d: `M${T(a0, 0, 0)}Q${T(a0, r * 0.15, r * 0.6)} ${T(a0, r * 0.45, r * 1.0)}`, w: Math.max(0.5, r * 0.14) });
    out.push({ d: `M${P2(cx, cy)}m${F(-r * 0.13)} 0a${F(r * 0.13)} ${F(r * 0.13)} 0 1 0 ${F(r * 0.26)} 0a${F(r * 0.13)} ${F(r * 0.13)} 0 1 0 ${F(-r * 0.26)} 0`, closed: true, col: "detail" });
    return out;
  }
  // Emblems, drawn in a box from -1 to 1 around (cx, cy), r = half its size.
  function harpShape(cx, cy, r, col) {
    const p = (x, y) => P2(cx + x * r, cy + y * r);
    let strings = ""; for (let i = 0; i < 6; i++) { const x = -0.3 + i * 0.13, yb = -0.8 + (1.65 * (0.6 - x)) / 1.05; strings += `M${p(x, -0.66 + (x > 0.15 ? -0.08 : 0))}L${p(x, yb)}`; }
    return [{ d: `M${p(-0.48, -0.55)}L${p(-0.4, 0.85)}`, w: Math.max(0.6, r * 0.16), cord: true, col },
      { d: `M${p(-0.55, -0.5)}Q${p(-0.1, -1.0)} ${p(0.2, -0.62)}Q${p(0.42, -0.35)} ${p(0.62, -0.82)}`, w: Math.max(0.6, r * 0.14), cord: true, col },
      { d: `M${p(0.62, -0.82)}L${p(-0.42, 0.86)}`, w: Math.max(0.7, r * 0.2), cord: true, col },
      { d: strings, ink: true, w: Math.max(0.2, r * 0.035), col: col || "detail" }];
  }
  function crownShape(cx, cy, r, col) {
    const p = (x, y) => P2(cx + x * r, cy + y * r);
    return [{ d: `M${p(-0.8, 0.55)}L${p(-0.95, -0.45)}L${p(-0.45, 0.05)}L${p(0, -0.7)}L${p(0.45, 0.05)}L${p(0.95, -0.45)}L${p(0.8, 0.55)}Z`, closed: true, col }];
  }
  function emblemItems(d, cx, cy, r) {
    const p = (x, y) => P2(cx + x * r, cy + y * r);
    const circ = (x, y, rr, col) => ({ d: `M${p(x - rr, y)}a${F(rr * r)} ${F(rr * r)} 0 1 0 ${F(rr * r * 2)} 0a${F(rr * r)} ${F(rr * r)} 0 1 0 ${F(-rr * r * 2)} 0`, closed: true, col });
    switch (d.emblem) {
      case "harp": return harpShape(cx, cy, r);
      case "shamrock": return shamrock(cx, cy - r * 0.12, r * 0.78, 0);
      case "claddagh": return [
        { d: `M${p(-0.95, 0.75)}Q${p(-1.0, -0.05)} ${p(-0.42, -0.2)}M${p(0.95, 0.75)}Q${p(1.0, -0.05)} ${p(0.42, -0.2)}`, w: Math.max(0.7, r * 0.2), cord: true, col: "detail" },
        { d: heart(cx, cy + r * 0.12, r * 0.55), closed: true },
        { d: `M${p(-0.42, -0.34)}L${p(-0.5, -0.82)}L${p(-0.22, -0.58)}L${p(0, -0.92)}L${p(0.22, -0.58)}L${p(0.5, -0.82)}L${p(0.42, -0.34)}Z`, closed: true, col: "detail" }];
      case "brigid": {
        const out = []; for (let k = 0; k < 4; k++) { const a = (k * Math.PI) / 2, R = (x, y) => P2(cx + (x * Math.cos(a) - y * Math.sin(a)) * r, cy + (x * Math.sin(a) + y * Math.cos(a)) * r);
          out.push({ d: `M${R(-0.28, -0.3)}L${R(0.98, -0.3)}L${R(0.98, -0.06)}L${R(-0.28, -0.06)}Z`, closed: true });
          out.push({ d: `M${R(0.72, -0.36)}L${R(0.72, 0)}M${R(0.8, -0.36)}L${R(0.8, 0)}`, ink: true, w: Math.max(0.3, r * 0.06), col: "detail" }); }
        out.push({ d: `M${p(-0.3, -0.3)}L${p(0.3, -0.3)}L${p(0.3, 0.3)}L${p(-0.3, 0.3)}Z`, closed: true, col: "detail" });
        return out;
      }
      case "tara": return [
        { d: `M${p(-0.95, 0.95)}L${p(0.8, -0.8)}`, w: Math.max(0.6, r * 0.12), cord: true, col: "detail" },
        { d: `M${p(-0.72, 0)}a${F(r * 0.72)} ${F(r * 0.72)} 0 1 0 ${F(r * 1.44)} 0a${F(r * 0.72)} ${F(r * 0.72)} 0 1 0 ${F(-r * 1.44)} 0`, w: Math.max(0.9, r * 0.24), cord: true },
        ...triquetra(cx, cy, r * 0.32), circ(0, -0.72, 0.13, "detail"), circ(0.72, 0, 0.13, "detail"), circ(0, 0.72, 0.13, "detail"), circ(-0.72, 0, 0.13, "detail")];
      case "cross": return [
        { d: `M${p(-0.16, -1)}L${p(0.16, -1)}L${p(0.16, -0.5)}L${p(0.62, -0.5)}L${p(0.62, -0.2)}L${p(0.16, -0.2)}L${p(0.16, 1.05)}L${p(-0.16, 1.05)}L${p(-0.16, -0.2)}L${p(-0.62, -0.2)}L${p(-0.62, -0.5)}L${p(-0.16, -0.5)}Z`, closed: true },
        { d: `M${p(-0.42, -0.35)}a${F(r * 0.42)} ${F(r * 0.42)} 0 1 0 ${F(r * 0.84)} 0a${F(r * 0.42)} ${F(r * 0.42)} 0 1 0 ${F(-r * 0.84)} 0`, w: Math.max(0.6, r * 0.12), cord: true, col: "detail" },
        circ(0, -0.35, 0.12, "detail")];
      default: return [];
    }
  }
  // The four provinces of Ireland on a quartered shield. The order of the quarters varies between
  // sources; this follows FOTW, with the two blue quarters diagonally opposite: Ulster top left,
  // Munster top right, Connacht bottom left, Leinster bottom right. Blazons (Armorial of Ireland):
  // Ulster: Or, on a cross gules an inescutcheon argent charged with a dexter hand erect appaumé
  //   couped at the wrist gules (an open right hand, palm forward, fingers up, thumb alongside).
  // Munster: Azure, three antique crowns Or, two and one.
  // Connacht: Per pale argent and azure, in the first an eagle dimidiated and displayed sable, in the
  //   second issuant from the partition an arm embowed and vested, the hand holding a sword erect, all argent.
  // Leinster: Vert, a harp Or stringed argent.
  // Each quarter's charge is drawn in its own 100-wide box and scaled into place.
  function provinces(d, cx, cy, r, u) {
    const her = d.emblemCol !== "dress", C = d.c;
    const p = (x, y) => P2(cx + x * r, cy + y * r);
    const shield = `M${p(-0.85, -0.95)}H${F(cx + 0.85 * r)}V${F(cy + 0.1 * r)}Q${p(0.85, 0.78)} ${p(0, 1.08)}Q${p(-0.85, 0.78)} ${p(-0.85, 0.1)}Z`;
    const q = [[-0.85, -0.95], [0, -0.95], [-0.85, 0.06], [0, 0.06]]; // top left, top right, bottom left, bottom right
    const bg = her ? ["#f2c230", "#1d4f9c", "#f4f4f4", "#1f7a3a"] : [C.panel2, C.panel, C.panel2, C.panel];
    const gold = her ? "#e8b923" : C.motif, red = her ? "#c8102e" : C.motif, white = her ? "#f4f4f4" : C.detail;
    const black = her ? "#1b1b1f" : C.motif, blue = her ? "#1d4f9c" : C.panel, silver = her ? "#e9edf2" : C.detail;
    const id = u + "pv" + Math.round(cx) + Math.round(cy);
    const sc = (0.85 * r) / 100;
    const box = (i, body) => `<g transform="translate(${(cx + q[i][0] * r).toFixed(3)} ${(cy + q[i][1] * r).toFixed(3)}) scale(${sc.toFixed(5)})">${body}</g>`;
    const ln = (c) => `stroke="${shade(c, -0.4)}" stroke-width="1.1" stroke-linejoin="round"`;
    let s = `<clipPath id="${id}"><path d="${shield}"/></clipPath><g clip-path="url(#${id})">`;
    q.forEach(([x, y], i) => { s += `<rect x="${F(cx + x * r)}" y="${F(cy + y * r)}" width="${F(0.85 * r)}" height="${F(1.12 * r)}" fill="${bg[i]}"/>`; });
    // Connacht is split down the middle: white on the left, blue on the right.
    s += box(2, `<rect x="50" y="0" width="50" height="132" fill="${blue}"/>`);
    // Ulster: the red cross, the white shield and the open red right hand, thumb alongside the fingers.
    let ul = `<path d="M0 51H100V67H0ZM42 0H58V119H42Z" fill="${red}"/>`;
    ul += `<path d="M29 32H71V55Q71 75 50 85Q29 75 29 55Z" fill="${white}" stroke="${red}" stroke-width="1.6"/>`;
    const fingers = [[40.6, 47], [44.9, 43.6], [49.2, 42.6], [53.5, 45]];
    ul += `<g fill="${red}">` + fingers.map(([x, t]) => `<rect x="${x}" y="${t}" width="3.7" height="${F(60 - t)}" rx="1.85"/>`).join("") +
      `<rect x="56.6" y="52.5" width="4" height="15" rx="2"/><path d="M40.6 57H57.4L57.6 66Q57 72 55.6 74V78H42.4V74Q40.6 71 40.6 66Z"/></g>`;
    s += box(0, ul);
    // Munster: three gold antique crowns, two and one.
    const crown = (x, y, w) => {
      const h = w * 0.62, b = y + h * 0.18;
      let pts = `M${F(x - w / 2)} ${F(b)}`;
      for (let k = 0; k < 5; k++) { const x0 = x - w / 2 + (k * w) / 5; pts += `L${F(x0 + w / 10)} ${F(y - h * 0.5)}L${F(x0 + w / 5)} ${F(b)}`; }
      return `<path d="${pts}V${F(b + h * 0.36)}H${F(x - w / 2)}Z" fill="${gold}" ${ln(gold)}/><path d="M${F(x - w / 2)} ${F(b + h * 0.12)}H${F(x + w / 2)}M${F(x - w / 2)} ${F(b + h * 0.26)}H${F(x + w / 2)}" stroke="${shade(gold, -0.3)}" stroke-width=".8"/>` +
        [-0.3, 0, 0.3].map((f) => `<circle cx="${F(x + f * w)}" cy="${F(b + h * 0.19)}" r="${F(w * 0.035)}" fill="${shade(gold, -0.35)}"/>`).join("");
    };
    s += box(1, crown(28, 38, 34) + crown(72, 38, 34) + crown(50, 82, 34));
    // Connacht: the half eagle against the dividing line on white, head to the left, and on blue a
    // sleeved arm coming out of the line, bent up at the elbow, the hand holding a sword point up.
    const eagle = `M50 21L47.5 13.5Q44 9.5 39.5 12.5L34 15.5L39 17.5Q41.5 19.5 43.5 21.5Q45 25 44.5 29L39 25.5L23 12L26.5 22L16 19.5L22.5 28.5L12 29.5L21 36.5L12.5 41.5L24.5 44L18 50L30 48.5Q36 48 40 46.5L43 51.5L38.5 58L33 61.5L35 64L39.5 62L37.5 67L41 66L44 61L45 66L40 76L50 73Z`;
    const arm = `M50 58H68Q75 58 77 63V41H83V64Q83 72 72 72H50Z`;
    const sword = `M80 9L82 14V33H78V14Z`;
    s += box(2, `<path d="${eagle}" fill="${black}"/><circle cx="42.6" cy="15.5" r="1.1" fill="${white}"/>` +
      `<path d="${sword}" fill="${white}" ${ln(white)}/><path d="M72 33.5H88V36.5H72Z" fill="${white}" ${ln(white)}/>` +
      `<path d="${arm}" fill="${white}" ${ln(white)}/><path d="M75.5 37Q75.5 43 80 44Q84.5 43 84.5 37Q84.5 34.5 80 34.5Q75.5 34.5 75.5 37Z" fill="${white}" ${ln(white)}/>` +
      `<path d="M57 58V72M77 66Q80 66 83 64" stroke="${shade(white, -0.3)}" stroke-width=".9" fill="none"/>`);
    // Leinster: a gold harp with silver strings. The neck runs along the top, the soundbox slopes down
    // from the top right, and the curved pillar closes the front on the left.
    const nk = (t) => [(1 - t) * (1 - t) * 26 + 2 * t * (1 - t) * 46 + t * t * 67, (1 - t) * (1 - t) * 22 + 2 * t * (1 - t) * 4 + t * t * 15];
    const neckY = (x) => { let lo = 0, hi = 1; for (let k = 0; k < 24; k++) { const m = (lo + hi) / 2; if (nk(m)[0] < x) lo = m; else hi = m; } return nk(lo)[1]; };
    const sbY = (x) => 15 + ((67 - x) * 66) / 30; // the soundbox runs from (67,15) down to (37,81)
    let strings = "";
    for (let x = 36; x <= 62; x += 3.25) strings += `M${F(x)} ${F(neckY(x) + 2)}V${F(sbY(x) - 2.5)}`;
    let hp = `<path d="${strings}" stroke="${silver}" stroke-width="1.15" ${her ? "" : `opacity=".9"`}/>`;
    hp += `<path d="M64 13L71 16L41 84L34 81Z" fill="${gold}" ${ln(gold)}/>`;
    hp += `<path d="M26 22Q46 4 67 15" stroke="${shade(gold, -0.4)}" stroke-width="6.6" fill="none" stroke-linecap="round"/><path d="M26 22Q46 4 67 15" stroke="${gold}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
    hp += `<path d="M27 23Q15 52 36 82" stroke="${shade(gold, -0.4)}" stroke-width="6.6" fill="none" stroke-linecap="round"/><path d="M27 23Q15 52 36 82" stroke="${gold}" stroke-width="4.6" fill="none" stroke-linecap="round"/>`;
    hp += `<circle cx="24" cy="19.5" r="3.4" fill="${gold}" ${ln(gold)}/>`;
    s += box(3, hp);
    s += `<path d="${shield}" fill="url(#${u}side)"/></g>`;
    s += `<path d="${shield}" fill="none" stroke="${shade(C.trim, -0.35)}" stroke-width="${F(r * 0.11 + 0.3)}"/><path d="${shield}" fill="none" stroke="${C.trim}" stroke-width="${F(r * 0.11)}"/>`;
    s += `<path d="M${p(0, -0.95)}V${F(cy + 1.06 * r)}M${p(-0.85, 0.06)}H${F(cx + 0.85 * r)}" stroke="${C.trim}" stroke-width="${F(r * 0.05)}"/>`;
    if (d.sparkle !== "none") s += stoneLine(shield, d, Math.max(0.7, r * 0.07), Math.max(1.2, r * 0.13));
    return s;
  }
  // The centre piece: a little appliqué patch with an emblem, on the chest, left shoulder or skirt.
  function emblemArt(d, G, u, where) {
    if (d.emblem === "none" || (d.emblemAt === "waist" ? "chest" : d.emblemAt) !== where) return "";
    const { shY, wSeam, hem, bw, chestY } = G; const sH = hem - wSeam;
    // The dancer's left shoulder is on the right as you look at her.
    const [cx, cy, r] = where === "chest" ? [100, chestY + 1, Math.min(bw * 0.5, 9.5)] : where === "shoulder" ? [100 + bw * 0.48, shY + 17, 4.8] : [100, wSeam + sH * 0.6, Math.min(12.5, sH * 0.28)];
    if (d.emblem === "provinces") return provinces(d, cx, cy, r, u);
    const C = d.c, pr = r * 1.12;
    const ring = `M${P2(cx - pr, cy)}a${F(pr)} ${F(pr)} 0 1 0 ${F(pr * 2)} 0a${F(pr)} ${F(pr)} 0 1 0 ${F(-pr * 2)} 0`;
    // The patch takes whichever dress colour shows the design best.
    const patch = [C.panel, C.panel2, where === "skirt" ? C.skirt : C.bodice].sort((a, b) => Math.abs(lum(b) - lum(C.motif)) - Math.abs(lum(a) - lum(C.motif)))[0];
    let s = `<path d="${ring}" fill="${patch}" stroke="${shade(C.trim, -0.35)}" stroke-width="${F(pr * 0.14 + 0.4)}"/><path d="${ring}" fill="none" stroke="${C.trim}" stroke-width="${F(pr * 0.14)}"/><path d="${ring}" fill="url(#${u}side)"/>`;
    s += paint(emblemItems(d, cx, cy, r * 0.86), d, u);
    if (d.sparkle !== "none") s += stoneLine(ring, d, Math.max(0.7, r * 0.07), Math.max(1.2, r * 0.13));
    return s;
  }
  // Along the hem: a band of knots, roses, shamrocks, a vine or hearts.
  function border(d, G) {
    const { hemW, hy } = G; const out = []; const y = (x) => hy(x) - 8.5;
    const W = hemW * 0.97;
    switch (d.border) {
      case "knots": {
        const n = 10; for (let i = 0; i < n; i++) { const x0 = 100 - W + (i * W * 2) / n, x1 = x0 + (W * 2) / n; out.push(...knotBand(x0 + 0.5, x1 - 0.5, y, 1.9, 0.9)); }
        const rule = (off) => { let dd = ""; for (let x = 100 - W; x <= 100 + W; x += 3) dd += (dd ? "L" : "M") + P2(x, y(x) + off); return dd; };
        out.push({ d: rule(-3.6) + rule(3.6), w: 0.5, col: "detail" });
        break;
      }
      case "roses": {
        const n = 9; for (let i = 0; i < n; i++) { const x = 100 - W * 0.92 + (i * W * 1.84) / (n - 1);
          out.push(...leaf(x - 2.5, y(x) + 0.5, 4.6, 170), ...leaf(x + 2.5, y(x) + 0.5, 4.6, 10)); out.push(...rose(x, y(x) - 0.5, i % 2 ? 2.8 : 3.4)); }
        break;
      }
      case "shamrocks": {
        const n = 11; for (let i = 0; i < n; i++) { const x = 100 - W * 0.93 + (i * W * 1.86) / (n - 1); out.push(...shamrock(x, y(x) - 0.8, 2.9, i % 2 ? 14 : -14)); }
        break;
      }
      case "vine": {
        let dd = ""; for (let x = 100 - W; x <= 100 + W; x += 1.5) dd += (dd ? "L" : "M") + P2(x, y(x) + 2 * Math.sin((x - 100) / 4.2));
        out.push({ d: dd, w: 0.8 });
        for (let x = 100 - W + 3; x < 100 + W - 2; x += 6.6) { const up = Math.round((x - 100) / 6.6) % 2; out.push(...leaf(x, y(x) + 2 * Math.sin((x - 100) / 4.2), 4.2, up ? -50 : 50, "motif")); }
        break;
      }
      case "hearts": {
        const n = 13; for (let i = 0; i < n; i++) { const x = 100 - W * 0.94 + (i * W * 1.88) / (n - 1); out.push({ d: heart(x, y(x) - 0.5, i % 2 ? 1.8 : 2.4), closed: true, col: i % 2 ? "detail" : "motif" }); }
        break;
      }
      default: break;
    }
    return out;
  }

  // Where each design goes on the skirt and the bodice.
  function motifs(d, G) {
    const { shY, wSeam, hem, at, hy, bw, chestY, seamC, nW } = G;
    const sH = hem - wSeam, midY = wSeam + sH * 0.52, sk = [], bo = [];
    const neckBottom = shY + Math.max(4, G.neckD) + 3;
    const push = (arr, items) => items.forEach((x) => arr.push(x));
    const mirror = (f) => [-1, 1].forEach(f);
    switch (d.motif) {
      case "celtic": {
        push(sk, quatKnot(100, midY + 1, Math.min(12, sH * 0.24)));
        mirror((s) => push(sk, triquetra(100 + s * at(midY + 4) * 0.6, midY + 4, Math.min(6.5, sH * 0.13))));
        mirror((s) => push(sk, triquetra(100 + s * at(wSeam + sH * 0.3) * 0.34, wSeam + sH * 0.3, Math.min(3.6, sH * 0.08))));
        if (d.border === "none") for (let i = 0; i < 10; i++) { const x0 = 100 - G.hemW + (i * G.hemW * 2) / 10, x1 = x0 + (G.hemW * 2) / 10; push(sk, knotBand(x0 + 0.5, x1 - 0.5, (x) => hy(x) - 8, 1.9, 0.9)); }
        push(bo, braid(100, neckBottom + 2, seamC - 6, 2.3, 0.9));
        mirror((s) => push(bo, triquetra(100 + s * bw * 0.58, chestY + 3, 4)));
        break;
      }
      case "spiral": {
        push(sk, triskele(100, midY, Math.min(11, sH * 0.24)));
        mirror((s) => push(sk, triskele(100 + s * at(midY + 3) * 0.62, midY + 3, Math.min(7, sH * 0.15))));
        mirror((s) => { for (let i = 0; i < 3; i++) push(sk, [{ d: `M${P2(100 + s * (8 + i * 9), hy(100 + s * (8 + i * 9)) - 7)}a2.4 2.4 0 1 ${s > 0 ? 1 : 0} ${F(s * 3)} -3.6a1.4 1.4 0 1 ${s > 0 ? 1 : 0} ${F(-s * 1.2)} 1.4`, w: 0.8 }]); });
        mirror((s) => push(bo, [{ d: `M${P2(100 + s * 3, seamC - 6)}C${P2(100 + s * bw * 0.6, seamC - 14)} ${P2(100 + s * bw * 0.1, chestY - 4)} ${P2(100 + s * bw * 0.55, chestY - 9)}`, w: 0.9 }], triskele(100 + s * bw * 0.55, chestY - 2, 4)));
        push(bo, triskele(100, (neckBottom + seamC) / 2 + 3, 5));
        break;
      }
      case "floral": {
        // A vine of roses spills over one shoulder and down the skirt (a 2025 favourite).
        const v1 = `M${P2(100 - G.bsw + 3, shY - 2)}C${P2(100 - bw * 0.2, chestY - 10)} ${P2(100 - bw * 0.9, chestY + 8)} ${P2(100 - 2, seamC - 2)}`;
        push(bo, [{ d: v1, w: 0.8, col: "detail" }]);
        push(bo, rose(100 - G.bsw + 7, shY + 3, 5.6)); push(bo, rose(100 - bw * 0.48, chestY + 3, 4.6)); push(bo, rose(100 - 3, seamC - 10, 3.6));
        push(bo, leaf(100 - G.bsw + 10, shY + 9, 7, 60)); push(bo, leaf(100 - bw * 0.3, chestY - 6, 6.5, -30)); push(bo, leaf(100 - bw * 0.62, chestY + 9, 6.5, 120)); push(bo, leaf(100 + 1, seamC - 16, 6, -60));
        const v2 = `M${P2(100 + 2, seamC + 1)}C${P2(100 + at(midY) * 0.5, wSeam + sH * 0.25)} ${P2(100 + at(midY) * 0.2, midY + 6)} ${P2(100 + at(hem) * 0.62, hem - 7)}`;
        push(sk, [{ d: v2, w: 0.9, col: "detail" }]);
        push(sk, rose(100 + at(midY) * 0.32, wSeam + sH * 0.3, 7.2)); push(sk, rose(100 + at(midY) * 0.5, midY + 9, 5.8)); push(sk, rose(100 + at(hem) * 0.68, hem - 9, 4.8));
        push(sk, leaf(100 + at(midY) * 0.12, wSeam + sH * 0.24, 8, 200)); push(sk, leaf(100 + at(midY) * 0.6, wSeam + sH * 0.18, 8, -20)); push(sk, leaf(100 + at(midY) * 0.3, midY + 12, 7.5, 140)); push(sk, leaf(100 + at(hem) * 0.82, hem - 15, 7, -40));
        mirror((s) => push(sk, rose(100 - at(hem) * (s > 0 ? 0.48 : 0.62), hem - 9 - (s > 0 ? 9 : 0), s > 0 ? 3.6 : 4.6)));
        push(sk, leaf(100 - at(hem) * 0.4, hem - 13, 7, -10)); push(sk, leaf(100 - at(hem) * 0.75, hem - 15, 6.5, -140));
        break;
      }
      case "feather": {
        for (let i = -3; i <= 3; i++) { const ang = 90 + i * 22; push(sk, feather(100 + i * 2, seamC - 1, sH * (0.82 - Math.abs(i) * 0.05), ang)); }
        mirror((s) => { for (let i = 0; i < 3; i++) push(bo, feather(100 + s * 2, seamC - 4, 9 + i * 3, s > 0 ? -25 - i * 22 : -155 + i * 22)); });
        break;
      }
      case "flame": {
        for (let i = -6; i <= 6; i++) { const x = 100 + i * (G.hemW / 6.4), h = sH * (0.42 + ((i * 7 + 13) % 5) * 0.09); push(sk, flame(x, hy(x) - 1, h, G.hemW / 12, (i % 2 ? 1.2 : -1.2))); }
        for (let i = -2; i <= 2; i++) push(bo, flame(100 + i * (bw / 2.6), seamC - Math.abs(i) * (G.vDrop / 2.4) - 1, 11 - Math.abs(i) * 2, 2.6, i % 2 ? 0.6 : -0.6));
        break;
      }
      case "star": {
        push(sk, [{ d: star(100, midY, Math.min(11, sH * 0.25), 5, 0.42), closed: true }, { d: star(100, midY, Math.min(5, sH * 0.11), 5, 0.42), closed: true, col: "detail" }]);
        let rays = ""; for (let i = 0; i < 16; i++) { const a = (i / 16) * Math.PI * 2, r0 = Math.min(11, sH * 0.25), r1 = r0 + (i % 2 ? 4 : 7); rays += `M${P2(100 + Math.cos(a) * r0, midY + Math.sin(a) * r0)}L${P2(100 + Math.cos(a) * r1, midY + Math.sin(a) * r1)}`; }
        push(sk, [{ d: rays, w: 0.5, col: "detail" }]);
        const R = rng(31); for (let i = 0; i < 16; i++) { const y = wSeam + 4 + R() * (sH - 9), x = 100 + (R() * 2 - 1) * (at(y) - 4); if (Math.hypot(x - 100, y - midY) < 17) continue; const r = 2.2 + R() * 2.6; push(sk, [{ d: star(x, y, r, i % 3 ? 5 : 4, i % 3 ? 0.45 : 0.3), closed: true, col: i % 4 ? "motif" : "detail" }]); }
        push(bo, [{ d: star(100, (neckBottom + seamC) / 2, 5, 5, 0.42), closed: true }]);
        mirror((s) => push(bo, [{ d: star(100 + s * bw * 0.55, chestY - 2, 2.4, 4, 0.3), closed: true, col: "detail" }, { d: star(100 + s * bw * 0.4, seamC - 12, 1.8, 5), closed: true }]));
        break;
      }
      case "heart": {
        push(sk, [{ d: heart(100, midY, Math.min(11, sH * 0.25)), closed: true }, { d: heart(100, midY - 0.5, Math.min(6, sH * 0.14)), closed: true, col: "detail" }]);
        mirror((s) => { push(sk, scrollS(100 + s * 16, midY + 1, s, 1.3)); push(sk, [{ d: heart(100 + s * at(midY) * 0.68, midY + 6, 5.5), closed: true }]); push(sk, [{ d: heart(100 + s * at(hem) * 0.38, hem - 9, 3.4), closed: true, col: "detail" }]); });
        mirror((s) => push(bo, [{ d: heart(100 + s * bw * 0.5, chestY + 2, 3.8), closed: true }]));
        push(bo, [{ d: heart(100, (neckBottom + seamC) / 2 + 2, 5.5), closed: true }]);
        break;
      }
      case "butterfly": {
        push(sk, butterfly(100 - at(midY) * 0.45, midY - 1, 8, -18)); push(sk, butterfly(100 + at(midY) * 0.32, wSeam + sH * 0.3, 5.5, 15));
        push(sk, butterfly(100 + at(hem) * 0.64, hem - 12, 6.5, 22)); push(sk, butterfly(100 - at(hem) * 0.08, hem - 10, 4, -6));
        push(sk, [{ d: `M${P2(100 - at(midY) * 0.45 + 5, midY + 2)}C${P2(100, midY + 10)} ${P2(100 + at(hem) * 0.3, midY - 6)} ${P2(100 + at(hem) * 0.62 - 5, hem - 9)}`, w: 0.45, col: "detail" }]);
        push(bo, butterfly(100 + bw * 0.45, chestY - 2, 5.5, 20)); push(bo, butterfly(100 - bw * 0.38, seamC - 13, 4, -15));
        break;
      }
      case "shamrock": {
        // A big shamrock in the middle of the skirt and smaller ones tumbling round it.
        push(sk, shamrock(100, midY - 2, Math.min(10, sH * 0.22), 0));
        const R = rng(17); for (let i = 0; i < 14; i++) { const y = wSeam + 5 + R() * (sH - 12), x = 100 + (R() * 2 - 1) * (at(y) - 5); if (Math.hypot(x - 100, y - midY) < 16) continue; push(sk, shamrock(x, y, 2.4 + R() * 2, (R() * 2 - 1) * 35)); }
        push(bo, shamrock(100, (neckBottom + seamC) / 2 + 1, 5, 0));
        mirror((s) => { push(bo, shamrock(100 + s * bw * 0.56, chestY - 3, 2.8, s * 20)); push(bo, shamrock(100 + s * bw * 0.4, seamC - 11, 2.2, -s * 15)); });
        break;
      }
      case "geo": {
        // Art deco: a fan of rays from the waist and rows of diamonds.
        let rays = ""; for (let i = -6; i <= 6; i++) { const a = Math.PI / 2 + (i / 6) * 1.15; rays += `M${P2(100 + Math.cos(a) * 4, seamC + Math.sin(a) * 4)}L${P2(100 + Math.cos(a) * sH * 1.4, seamC + Math.sin(a) * sH * 1.4)}`; }
        push(sk, [{ d: rays, w: 0.55, col: "detail" }]);
        [0.38, 0.66, 0.9].forEach((t, row) => { const y = wSeam + sH * t, n = 3 + row * 2; for (let i = 0; i < n; i++) { const x = 100 + ((i - (n - 1) / 2) / ((n - 1) / 2 || 1)) * at(y) * 0.78; const r = 3.4 - row * 0.5; push(sk, [{ d: `M${P2(x, y - r * 1.4)}L${P2(x + r, y)}L${P2(x, y + r * 1.4)}L${P2(x - r, y)}Z`, closed: true }, { d: `M${P2(x, y - r * 0.6)}L${P2(x + r * 0.45, y)}L${P2(x, y + r * 0.6)}L${P2(x - r * 0.45, y)}Z`, closed: true, col: "detail" }]); } });
        for (let k = 0; k < 3; k++) push(bo, [{ d: `M${P2(100 - bw + 3, chestY - 6 + k * 7)}L100 ${F(chestY + 4 + k * 7)}L${P2(100 + bw - 3, chestY - 6 + k * 7)}`, w: 1.1 - k * 0.2 }]);
        push(bo, [{ d: `M${P2(100, neckBottom + 2)}L${P2(104, neckBottom + 8)}L${P2(100, neckBottom + 14)}L${P2(96, neckBottom + 8)}Z`, closed: true, col: "detail" }]);
        break;
      }
      case "scroll": {
        mirror((s) => { push(sk, scrollS(100 + s * at(midY) * 0.3, midY - 1, s, 1.9)); push(sk, scrollS(100 + s * at(hem) * 0.7, hem - 13, -s, 1.4)); push(sk, scrollS(100 + s * at(midY) * 0.66, wSeam + sH * 0.3, s, 1.1)); });
        push(sk, [{ d: `M${P2(100, wSeam + sH * 0.15)}C${P2(97, midY - 6)} ${P2(103, midY - 3)} ${P2(100, midY + 6)}`, w: 0.9 }], leaf(100, midY + 6, 5, 90, "detail"));
        // Gold that "drips" down the bodice.
        let drip = `M${P2(100 - bw + 2, neckBottom - 1)}`; for (let i = 0; i <= 8; i++) { const x = 100 - bw + 2 + (i / 8) * (bw * 2 - 4); drip += `L${P2(x, neckBottom + (i % 2 ? 4 + ((i * 3) % 5) : 1))}`; }
        push(bo, [{ d: drip, w: 0.8 }]);
        mirror((s) => push(bo, scrollS(100 + s * bw * 0.45, chestY + 5, s, 1.35)));
        push(bo, leaf(100, seamC - 14, 6, 90, "motif"));
        break;
      }
      default: break;
    }
    return { sk, bo };
  }
  // Draw shapes with the chosen technique.
  function paint(items, d, u) {
    const t = d.tech; const out = [];
    items.forEach((it) => {
      const c = it.fill || (it.col === "detail" ? d.c.detail : d.c.motif), cd = shade(c, lum(c) > 0.75 ? -0.35 : -0.45), cl = shade(c, 0.45);
      const thr = `url(#${u}${it.col === "detail" ? "thD" : "thM"})`;
      const w = it.w || 0.8;
      if (it.ink) { out.push(`<path d="${it.d}" fill="none" stroke="${it.col ? c : shade(d.c.motif, -0.45)}" stroke-width="${w}" stroke-linecap="round" opacity=".85"/>`); return; }
      const fillC = it.shadeK ? shade(c, it.shadeK) : c;
      if (t === "crystal") {
        if (it.closed) out.push(`<path d="${it.d}" fill="${fillC}" fill-opacity=".22" stroke="${c}" stroke-width=".45"/>`);
        else out.push(`<path d="${it.d}" fill="none" stroke="${c}" stroke-width="${F(w * 0.6)}" stroke-linecap="round"/>`);
        out.push(stoneLine(it.d, d, it.closed ? 1.25 : Math.max(1.1, w * 1.3)));
        return;
      }
      if (it.closed) {
        if (t === "embroidery") out.push(`<path d="${it.d}" fill="${it.shadeK ? fillC : thr}" stroke="${cd}" stroke-width=".4"/>`);
        else out.push(`<path d="${it.d}" fill="${fillC}" stroke="${cd}" stroke-width=".55"/><path d="${it.d}" fill="none" stroke="${cl}" stroke-width=".3" opacity=".75" stroke-dasharray=".8 .5"/>`);
      } else if (it.cord) {
        out.push(`<path d="${it.d}" fill="none" stroke="${cd}" stroke-width="${F(w + 0.8)}" stroke-linecap="round" stroke-linejoin="round"/><path d="${it.d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>`);
        out.push(`<path d="${it.d}" fill="none" stroke="${cl}" stroke-width="${F(w * 0.3)}" stroke-linecap="round" opacity=".8"${t === "embroidery" ? ` stroke-dasharray=".7 .5"` : ""}/>`);
      } else {
        out.push(`<path d="${it.d}" fill="none" stroke="${cd}" stroke-width="${F(w + 0.6)}" stroke-linecap="round"/><path d="${it.d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"${t === "embroidery" ? ` stroke-dasharray=".9 .35"` : ""}/>`);
      }
      if (t === "both" && it.closed && !it.shadeK) out.push(stoneLine(it.d, d, 0.95, 1.7));
    });
    return out.join("");
  }

  // ---------- crystal layouts ----------
  function sparkle(d, G) {
    const { shY, wSeam, hem, at, bodW, nW, neckD } = G; const sH = hem - wSeam;
    const R = rng(11), bo = [], sk = [], lines = { bo: [], sk: [] };
    const inBod = (x, y) => Math.abs(x - 100) < bodW(y) - 2.5 && !(Math.abs(x - 100) < nW * 1.25 && y < shY + Math.max(neckD, 2) + 3);
    const scatter = (n, fy, rMin, rMax) => {
      for (let i = 0; i < n; i++) {
        const onSk = R() < 0.6;
        if (onSk) { const y = wSeam + 3 + fy(R()) * (sH - 7); sk.push([100 + (R() * 2 - 1) * (at(y) - 3), y, rMin + R() * (rMax - rMin)]); }
        else { const y = shY + 4 + (1 - fy(R())) * (wSeam - shY - 8); const x = 100 + (R() * 2 - 1) * (bodW(y) - 3); if (inBod(x, y)) bo.push([x, y, rMin + R() * (rMax - rMin)]); }
      }
    };
    switch (d.sparkle) {
      case "allover": scatter(240, (r) => r, 0.4, 0.95); scatter(14, (r) => r, 1.3, 1.65); break;
      case "cascade": scatter(190, (r) => Math.pow(r, 2.2), 0.38, 0.95); scatter(8, (r) => Math.pow(r, 2.5), 1.3, 1.6); break;
      case "hem": for (let i = 0; i < 200; i++) { const y = hem - 3 - Math.pow(R(), 2.1) * (sH - 5); sk.push([100 + (R() * 2 - 1) * (at(y) - 3), y, 0.38 + R() * 0.7]); } for (let i = 0; i < 9; i++) { const y = hem - 6 - R() * 7; sk.push([100 + (R() * 2 - 1) * (at(y) - 5), y, 1.3 + R() * 0.35]); } break;
      case "cage": {
        const step = 7; let dd = "";
        for (let k = -16; k <= 16; k++) { dd += `M${P2(100 + k * step - 40, wSeam - 20)}L${P2(100 + k * step + 40, hem + 30)}M${P2(100 + k * step + 40, wSeam - 20)}L${P2(100 + k * step - 40, hem + 30)}`; }
        lines.sk.push(dd);
        for (let i = -12; i <= 12; i++) for (let j = 0; j <= 12; j++) { const y = wSeam - 20 + j * step * 0.875 * 1.143 / 1, x = 100 + i * step + (j % 2 ? step / 2 : 0); if (y > wSeam + 1 && y < hem + 2 && Math.abs(x - 100) < at(y) - 1) sk.push([x, y, (i + j) % 3 ? 0.65 : 1.15]); }
        let db = ""; for (let k = -8; k <= 8; k++) db += `M${P2(100 + k * 6 - 30, shY - 10)}L${P2(100 + k * 6 + 30, wSeam + 25)}M${P2(100 + k * 6 + 30, shY - 10)}L${P2(100 + k * 6 - 30, wSeam + 25)}`;
        lines.bo.push(db);
        for (let i = -8; i <= 8; i++) for (let j = 0; j <= 14; j++) { const y = shY - 10 + j * 6 * 1.0, x = 100 + i * 6 + (j % 2 ? 3 : 0); if (inBod(x, y) && y < wSeam - 1) bo.push([x, y, (i + j) % 3 ? 0.6 : 1]); }
        break;
      }
      case "accents": scatter(36, (r) => Math.pow(r, 3), 0.4, 0.8); break;
      default: break;
    }
    return { bo, sk, lines };
  }

  // ---------- the dress pieces ----------
  // Tiered skirt: four gathered tiers, each flaring wider and overlapping the one below.
  function tierGeo(G) {
    const { wSeam, hem, hemW, bww } = G; const N = 4, h = (hem - wSeam) / N, out = [];
    for (let i = 0; i < N; i++) {
      const yt = i === 0 ? wSeam : wSeam + i * h - h * 0.42, yb = wSeam + (i + 1) * h;
      const wb = bww + (hemW * 1.04 - bww) * Math.pow((i + 1) / N, 0.8) + 2.5;
      const wt = i === 0 ? bww : out[i - 1].wb * 0.86;
      out.push({ yt, yb, wt, wb });
    }
    return out;
  }
  // The ruffled hem of one tier, right to left (for closing a shape) and left to right (a line), plus fold marks.
  function tierHem(t, off) {
    const n = Math.max(8, Math.round(t.wb / 2.6)), y = (x) => t.yb - 4 + off + 8 * (1 - Math.pow((x - 100) / t.wb, 2)) * 0.75;
    let back = "", line = `M${P2(100 - t.wb, y(100 - t.wb))}`, ticks = "";
    for (let k = 0; k < n; k++) { const x0 = 100 - t.wb + (k * 2 * t.wb) / n, x1 = x0 + (2 * t.wb) / n, xm = (x0 + x1) / 2, dip = k % 2 ? 2.4 : 3.1;
      line += `Q${P2(xm, y(xm) + dip)} ${P2(x1, y(x1))}`; ticks += `M${P2(xm, y(xm) + dip * 0.5)}L${P2(xm - 0.2, y(xm) - 3.2)}`; }
    for (let k = n - 1; k >= 0; k--) { const x0 = 100 - t.wb + (k * 2 * t.wb) / n, x1 = x0 + (2 * t.wb) / n, xm = (x0 + x1) / 2, dip = k % 2 ? 2.4 : 3.1;
      back += `Q${P2(xm, y(xm) + dip)} ${P2(x0, y(x0))}`; }
    return { back, line, ticks };
  }
  function skirtOutline(d, G) {
    const { wSeam, hem, hemW, bww, seamC } = G;
    if (d.skirt === "tiers") {
      const T = tierGeo(G); const side = (s) => { const pts = []; T.forEach((t, i) => { pts.push([100 + s * t.wb, t.yb - 4]); const n = T[i + 1]; if (n) { const k = (t.yb - 4 - n.yt) / (n.yb - 4 - n.yt); pts.push([100 + s * (n.wt + (n.wb - n.wt) * k), t.yb - 4]); } }); return pts; };
      const L = side(-1), R = side(1).reverse(), last = T[T.length - 1];
      return `M${P2(100 - bww, wSeam)}` + L.map(([x, y]) => `L${P2(x, y)}`).join("") + `Q100 ${F(last.yb + 8)} ${P2(100 + last.wb, last.yb - 4)}` + R.slice(1).map(([x, y]) => `L${P2(x, y)}`).join("") + `L${P2(100 + bww, wSeam)}L100 ${F(seamC)}Z`;
    }
    if (d.skirt === "puff") return `M${P2(100 - bww, wSeam)}C${P2(100 - hemW * 1.08, wSeam + (hem - wSeam) * 0.3)} ${P2(100 - hemW * 1.08, hem - 6)} ${P2(100 - hemW * 0.78, hem - 2)}Q100 ${F(hem + 6)} ${P2(100 + hemW * 0.78, hem - 2)}C${P2(100 + hemW * 1.08, hem - 6)} ${P2(100 + hemW * 1.08, wSeam + (hem - wSeam) * 0.3)} ${P2(100 + bww, wSeam)}L100 ${F(seamC)}Z`;
    return `M${P2(100 - bww, wSeam)}Q${P2(100 - bww - (hemW - bww) * 0.35, wSeam + (hem - wSeam) * 0.55)} ${P2(100 - hemW, hem - 4)}Q100 ${F(hem + 12)} ${P2(100 + hemW, hem - 4)}Q${P2(100 + bww + (hemW - bww) * 0.35, wSeam + (hem - wSeam) * 0.55)} ${P2(100 + bww, wSeam)}L100 ${F(seamC)}Z`;
  }
  function hemCurve(G, off, wk) { const W = G.hemW * (wk || 1); return `M${P2(100 - W, G.hem - 4 + off)}Q100 ${F(G.hem + 12 + off)} ${P2(100 + W, G.hem - 4 + off)}`; }

  function panelsSkirt(d, G, u) {
    const { wSeam, hem, hemW, bww, vDrop } = G; const c = d.c.panel;
    const wedge = (c0, c1) => `M${P2(100 + c0 * bww, wSeam + (1 - Math.abs(c0)) * vDrop)}L${P2(100 + c0 * hemW * 1.02, hem + 8)}L${P2(100 + c1 * hemW * 1.02, hem + 8)}L${P2(100 + c1 * bww, wSeam + (1 - Math.abs(c1)) * vDrop)}Z`;
    const fab = fabric(u + "pf", d.skirtFabric === "ombre" ? "satin" : d.skirtFabric, c, c);
    const P = (p) => fab.defs + cloth(p, fab, u);
    switch (d.panels) {
      case "centre": return P(wedge(-0.3, 0.3));
      case "trio": return P(wedge(-0.22, 0.22)) + P(wedge(-0.98, -0.7)) + P(wedge(0.7, 0.98));
      case "sides": return P(wedge(-0.92, -0.5)) + P(wedge(0.5, 0.92));
      case "sash": return P(`M${P2(100 + bww * 0.2, wSeam + vDrop * 0.8)}L${P2(100 + bww + 2, wSeam - 1)}L${P2(100 - hemW * 0.2, hem + 8)}L${P2(100 - hemW * 0.75, hem + 8)}Z`);
      case "chevron": {
        // V stripes, one inside the other, in the panel and second panel colours.
        const fab2 = fabric(u + "pf2", d.skirtFabric === "ombre" ? "satin" : d.skirtFabric, d.c.panel2, d.c.panel2);
        const W = hemW * 1.2, sH = hem - wSeam, depth = sH * 0.55, step = sH * 0.17;
        const vee = (k) => `M${P2(100 - W, wSeam + k * step - depth * 0.15)}L${P2(100, wSeam + k * step + depth)}L${P2(100 + W, wSeam + k * step - depth * 0.15)}`;
        let s = fab2.defs;
        for (let k = 0; k < 4; k++) { const a = vee(k * 1.25), b = vee(k * 1.25 + 0.75);
          const band = a + `L${P2(100 + W, wSeam + (k * 1.25 + 0.75) * step - depth * 0.15)}L${P2(100, wSeam + (k * 1.25 + 0.75) * step + depth)}L${P2(100 - W, wSeam + (k * 1.25 + 0.75) * step - depth * 0.15)}Z`;
          s += (k % 2 ? fab2.defs + cloth(band, fab2, u) : P(band)) + `<path d="${a}" stroke="${d.c.trim}" stroke-width=".9" fill="none"/><path d="${b}" stroke="${d.c.trim}" stroke-width=".9" fill="none"/>`; }
        return s;
      }
      case "yoke": { const y = hem - (hem - wSeam) * 0.36; return P(`M${P2(100 - hemW - 4, y + 4)}` + Array.from({ length: 9 }, (_, i) => { const x0 = 100 - hemW - 4 + (i * (hemW * 2 + 8)) / 9, x1 = x0 + (hemW * 2 + 8) / 9; return `Q${P2((x0 + x1) / 2, y - 3 + 7 * Math.pow((((x0 + x1) / 2) - 100) / hemW, 2))} ${P2(x1, y + 4 + 7 * Math.pow((x1 - 100) / hemW, 2) * 0)}`; }).join("") + `L${P2(100 + hemW + 4, hem + 12)}L${P2(100 - hemW - 4, hem + 12)}Z`); }
      default: return "";
    }
  }
  function panelsBodice(d, G, u) {
    const { shY, wSeam, bw, bww, bsw, chestY, seamC, neckD, nW } = G; const c = d.c.panel;
    const fab = fabric(u + "pb", d.fabric === "ombre" ? "satin" : d.fabric, c, c);
    const P = (p) => fab.defs + cloth(p, fab, u);
    const top = shY + Math.max(4, neckD) + 2, pw = Math.min(bw * 0.4, 11);
    const shield = `M${P2(100 - pw, top)}Q100 ${F(top - 3)} ${P2(100 + pw, top)}C${P2(100 + pw * 0.95, top + (seamC - top) * 0.5)} ${P2(100 + pw * 0.6, seamC - 8)} 100 ${F(seamC + 1)}C${P2(100 - pw * 0.6, seamC - 8)} ${P2(100 - pw * 0.95, top + (seamC - top) * 0.5)} ${P2(100 - pw, top)}Z`;
    const princess = (s) => `M${P2(100 + s * (bsw - 2), shY - 4)}C${P2(100 + s * bw * 0.5, chestY - 4)} ${P2(100 + s * bw * 0.62, chestY + 10)} ${P2(100 + s * bww * 0.55, wSeam + 3)}L${P2(100 + s * (bww + 3), wSeam + 3)}L${P2(100 + s * (bw + 3), chestY)}L${P2(100 + s * (bsw + 3), shY - 4)}Z`;
    switch (d.panels) {
      case "centre": return P(shield);
      case "trio": return P(shield) + P(princess(-1)) + P(princess(1));
      case "sides": return P(princess(-1)) + P(princess(1));
      case "sash": return P(`M${P2(100 - bsw - 3, shY - 4)}L${P2(100 - bsw + 9, shY - 4)}L${P2(100 + bww + 4, wSeam - 6)}L${P2(100 + bww + 4, wSeam + 6)}L${P2(100 + bww * 0.2, seamC + 3)}Z`);
      case "chevron": {
        const fab2 = fabric(u + "pb2", d.fabric === "ombre" ? "satin" : d.fabric, d.c.panel2, d.c.panel2);
        const vee = (y) => `M${P2(100 - bw - 4, y - 9)}L${P2(100, y + 4)}L${P2(100 + bw + 4, y - 9)}`;
        const band = (y0, y1) => vee(y0) + `L${P2(100 + bw + 4, y1 - 9)}L${P2(100, y1 + 4)}L${P2(100 - bw - 4, y1 - 9)}Z`;
        const y0 = seamC - 15;
        return P(band(y0, y0 + 4.5)) + fab2.defs + cloth(band(y0 + 7, y0 + 11.5), fab2, u) + [y0, y0 + 4.5, y0 + 7, y0 + 11.5].map((y) => `<path d="${vee(y)}" stroke="${d.c.trim}" stroke-width=".8" fill="none"/>`).join("");
      }
      case "yoke": return P(`M${P2(100 - bsw - 3, shY - 6)}L${P2(100 + bsw + 3, shY - 6)}L${P2(100 + bw + 3, chestY - 6)}` + Array.from({ length: 6 }, (_, i) => { const x1 = 100 + bw + 3 - ((i + 1) * (bw * 2 + 6)) / 6, xm = x1 + (bw * 2 + 6) / 12; return `Q${P2(xm, chestY + 1)} ${P2(x1, chestY - 6)}`; }).join("") + "Z");
      default: return "";
    }
  }

  // The Queen collar: a tall, stand-up fan collar behind the neck, edged with pearls (worn over a V neck).
  function queenCollar(d, G, u) {
    const C = d.c, c = C.collar, { shY, hr, nW } = G;
    const H = hr * 0.72, W = hr * 1.0, b = nW * 1.25, y0 = shY - 1;
    const cub = (p0, p1, p2, p3, t) => { const m = 1 - t; return [0, 1].map((i) => m * m * m * p0[i] + 3 * m * m * t * p1[i] + 3 * m * t * t * p2[i] + t * t * t * p3[i]); };
    // Left side up, a scalloped top edge across, right side down.
    const L = [[100 - b, y0], [100 - W * 0.75, y0 - H * 0.35], [100 - W * 1.08, y0 - H * 0.8], [100 - W, y0 - H]];
    const R = L.map(([x, y]) => [200 - x, y]).reverse();
    const topY = (x) => y0 - H - Math.pow(1 - Math.abs(x - 100) / W, 0.6) * H * 0.28;
    const edge = [];
    for (let i = 0; i <= 10; i++) edge.push(cub(L[0], L[1], L[2], L[3], i / 10));
    for (let i = 1; i < 24; i++) { const x = 100 - W + (2 * W * i) / 24; edge.push([x, topY(x)]); }
    for (let i = 0; i <= 10; i++) edge.push(cub(R[0], R[1], R[2], R[3], i / 10));
    const outline = "M" + edge.map(([x, y]) => P2(x, y)).join("L") + "Z";
    const id = u + "qc";
    let rays = ""; for (let i = 0; i <= 16; i++) { const x = 100 - W + (2 * W * i) / 16; rays += `M100 ${F(y0 + 4)}L${P2(x, topY(x))}`; }
    let s = `<clipPath id="${id}"><path d="${outline}"/></clipPath>
      <path d="${outline}" fill="${c}"/>
      <g clip-path="url(#${id})"><path d="${outline}" fill="url(#${u}lace)" opacity=".55"/><path d="${rays}" stroke="${shade(c, -0.3)}" stroke-width=".45" fill="none" opacity=".7"/>
      <ellipse cx="100" cy="${F(y0)}" rx="${F(W * 0.75)}" ry="${F(H * 0.55)}" fill="#000" opacity=".16"/>
      <path d="${outline}" fill="url(#${u}side)"/></g>
      <path d="${outline}" fill="none" stroke="${shade(c, -0.4)}" stroke-width=".5"/>`;
    // Pearls: big ones along the edge, a row of smaller ones just inside.
    const along = (pts, step) => { const out = []; let acc = step; for (let i = 1; i < pts.length; i++) { const [ax, ay] = pts[i - 1], [bx, by] = pts[i]; const L1 = Math.hypot(bx - ax, by - ay); let t = 0; while (acc <= L1 - t) { t += acc; out.push([ax + (bx - ax) * (t / L1), ay + (by - ay) * (t / L1)]); acc = step; } acc -= L1 - t; } return out; };
    const rim = edge.slice(0, -1);
    const inner = rim.map(([x, y]) => { const dx = 100 - x, dy = y0 + 2 - y, l = Math.hypot(dx, dy) || 1; return [x + (dx / l) * 3.2, y + (dy / l) * 3.2]; });
    s += along(rim, 2.7).map(([x, y]) => pearl(x, y, 1.35, u)).join("") + along(inner, 2.1).map(([x, y]) => pearl(x, y, 0.8, u)).join("");
    return s;
  }
  function pearl(x, y, r, u) { return `<circle cx="${F(x)}" cy="${F(y)}" r="${F(r + 0.2)}" fill="#000" opacity=".18"/><circle cx="${F(x)}" cy="${F(y)}" r="${F(r)}" fill="url(#${u}pearl)"/>`; }

  // Behind the dancer: the back of a tulle skirt.
  function back(look, g) {
    const d = full(look); const G = geo(d, g);
    const q = d.collar === "queen" ? queenCollar(d, G, g.u + "d") : "";
    if (d.skirt !== "tulle") return q;
    return q + `<path d="M${P2(100 - G.bww, G.wSeam)}L${P2(100 - G.hemW * 1.12, G.hem - 8)}Q100 ${F(G.hem - 2)} ${P2(100 + G.hemW * 1.12, G.hem - 8)}L${P2(100 + G.bww, G.wSeam)}Z" fill="${shade(d.c.skirt, -0.25)}" opacity=".55"/>`;
  }

  function art(look, g) {
    const d = full(look); const G = geo(d, g); const u = g.u + "d"; const C = d.c;
    const { shY, wSeam, hem, hemW, bw, bww, bsw, chestY, seamC, nW } = G;
    const front = [], sk = [];
    const M = motifs(d, G), SP = sparkle(d, G);
    front.push(sharedDefs(d, u));

    // Skin shows in the neckline.
    const skin = g.skin || "#f3caa6";
    front.push(`<path d="M${P2(100 - nW * 1.4, shY - 3)}H${F(100 + nW * 1.4)}V${F(shY + 26)}H${F(100 - nW * 1.4)}Z" fill="${skin}"/><path d="M${P2(100 - nW * 0.9, shY + 3)}q${F(nW * 0.45)} 2 ${F(nW * 0.75)} 0.4M${P2(100 + nW * 0.9, shY + 3)}q${F(-nW * 0.45)} 2 ${F(-nW * 0.75)} 0.4" stroke="${g.skinD || shade(skin, -0.16)}" stroke-width=".6" fill="none" opacity=".7"/>`);

    // Bodice outline.
    const bottom = d.waist === "natural" ? `Q100 ${F(wSeam + 5)} ${P2(100 - bww, wSeam)}` : `L100 ${F(seamC)}L${P2(100 - bww, wSeam)}`;
    const bodice = (nk) => `M${P2(100 - bsw, shY + 4)}Q${P2(100 - bsw, shY - 3)} ${P2(100 - bsw + 8, shY - 3)}L${P2(100 - nW, shY - 3)}${neckPath(d, G, nk)}L${P2(100 + bsw - 8, shY - 3)}Q${P2(100 + bsw, shY - 3)} ${P2(100 + bsw, shY + 4)}L${P2(100 + bw, chestY)}L${P2(100 + bww, wSeam)}${bottom}L${P2(100 - bw, chestY)}Z`;
    // An illusion neckline: a sheer yoke up to the neck, sparkling.
    if (d.neck === "illusion") {
      const y = bodice("round").replace(/Q100 [\d.]+ /, `Q100 ${F(shY - 1)} `);
      front.push(`<path d="${y}" fill="${C.sleeve}" fill-opacity=".38"/><path d="${y}" fill="url(#${u}mesh)" opacity=".5"/>`);
      const R = rng(5); const pts = []; for (let i = 0; i < 26; i++) { const x = 100 + (R() * 2 - 1) * nW * 1.5, yy = shY - 3 + R() * 15; pts.push([x, yy, 0.5 + R() * 0.6]); }
      front.push(stones(pts, d, u, false));
    }
    const bp = bodice();
    const bfab = fabric(u + "bf", d.fabric, C.bodice, C.panel);
    front.push(`<clipPath id="${u}bc"><path d="${bp}"/></clipPath>`);
    front.push(bfab.defs + cloth(bp, bfab, u));
    front.push(`<g clip-path="url(#${u}bc)">`);
    front.push(panelsBodice(d, G, u));
    // Princess seams and darts give the bodice shape.
    front.push(`<path d="M${P2(100 - bw * 0.55, shY + 2)}Q${P2(100 - bw * 0.62, chestY + 8)} ${P2(100 - bww * 0.5, wSeam + 2)}M${P2(100 + bw * 0.55, shY + 2)}Q${P2(100 + bw * 0.62, chestY + 8)} ${P2(100 + bww * 0.5, wSeam + 2)}" stroke="${shade(C.bodice, -0.4)}" stroke-width=".5" fill="none" opacity=".5"/>`);
    if (d.motif === "lace") front.push(`<path d="${bp}" fill="url(#${u}lace)" opacity=".8"/>`);
    front.push(paint(M.bo, d, u));
    front.push(emblemArt(d, G, u, "chest"));
    if (SP.lines.bo.length) front.push(`<path d="${SP.lines.bo.join("")}" stroke="${C.trim}" stroke-width=".35" fill="none" opacity=".75"/>`);
    front.push(stones(SP.bo, d, u));
    front.push(`</g><path d="${bp}" fill="none" stroke="${shade(C.bodice, -0.45)}" stroke-width=".9"/>`);
    // Piping along the neckline.
    const np = `M${P2(100 - nW, shY - 3)}${neckPath(d, G)}`;
    front.push(`<path d="${np}" fill="none" stroke="${shade(C.trim, -0.35)}" stroke-width="2.1" stroke-linejoin="round"/><path d="${np}" fill="none" stroke="${C.trim}" stroke-width="1.4" stroke-linejoin="round"/>`);
    if (d.sparkle !== "none" && d.collar !== "crystal") front.push(stoneLine(np, d, 0.9, 1.6));
    if (d.neck === "keyhole") front.push(`<path d="M100 ${F(shY + 4)}C${P2(104, shY + 8)} ${P2(103.5, shY + 16)} 100 ${F(shY + 18)}C${P2(96.5, shY + 16)} ${P2(96, shY + 8)} 100 ${F(shY + 4)}Z" fill="${skin}" stroke="${C.trim}" stroke-width="1.2"/>` + (d.sparkle !== "none" ? stoneLine(`M100 ${F(shY + 4)}C${P2(104, shY + 8)} ${P2(103.5, shY + 16)} 100 ${F(shY + 18)}C${P2(96.5, shY + 16)} ${P2(96, shY + 8)} 100 ${F(shY + 4)}`, d, 0.8, 1.4) : ""));
    if (d.neck === "high") front.push(`<path d="M${P2(100 - nW * 0.92, shY - 3)}L${P2(100 - nW * 0.85, shY - 10)}Q100 ${F(shY - 7)} ${P2(100 + nW * 0.85, shY - 10)}L${P2(100 + nW * 0.92, shY - 3)}Q100 ${F(shY)} ${P2(100 - nW * 0.92, shY - 3)}Z" fill="${C.collar}" stroke="${shade(C.collar, -0.35)}" stroke-width=".6"/>` + (d.sparkle !== "none" || d.collar === "crystal" ? stoneLine(`M${P2(100 - nW * 0.85, shY - 6)}Q100 ${F(shY - 3)} ${P2(100 + nW * 0.85, shY - 6)}`, d, 1.2, 1.7) : ""));
    front.push(collar(d, G, u));
    if (d.collar === "queen") front.push(neckPts(d, G, 14).map(([x, y]) => pearl(x, y + 1.2, 0.95, u)).join(""));
    front.push(emblemArt(d, G, u, "shoulder"));

    // ---- the skirt ----
    const so = skirtOutline(d, G);
    const sfab = fabric(u + "sf", d.skirtFabric, C.skirt, C.panel);
    sk.push(sfab.defs);
    if (d.skirt !== "puff" && d.skirt !== "petal" && d.skirt !== "tiers") sk.push(`<path d="${hemCurve(G, 3.2, 0.985)}" stroke="${C.lining}" stroke-width="4" fill="none"/><path d="${hemCurve(G, 4.6, 0.97)}" stroke="${shade(C.lining, -0.3)}" stroke-width="1" fill="none" opacity=".6"/>`);
    sk.push(`<clipPath id="${u}sc"><path d="${so}"/></clipPath>`);
    const tierTop = []; // tier shading and ruffled hems go over any colour panels
    if (d.skirt === "petal") {
      // Lining underneath, then overlapping petals with piped edges.
      sk.push(`<g transform="translate(100 0) scale(.95 1) translate(-100 0)"><path d="${so}" fill="${C.lining}"/><path d="${so}" fill="url(#${u}side)"/></g>`);
      const n = 7, order = [0, 6, 1, 5, 2, 4, 3];
      order.forEach((i) => {
        const t0 = -1 + (i / n) * 2, t1 = -1 + ((i + 1) / n) * 2, tm = (t0 + t1) / 2, ov = 0.16;
        const ta = Math.max(-1, t0 - ov), tb = Math.min(1, t1 + ov), xa = 100 + ta * bww, xb = 100 + tb * bww, xa2 = 100 + ta * hemW, xb2 = 100 + tb * hemW, xm = 100 + tm * hemW * 1.02;
        const ya = wSeam + (1 - Math.abs(ta)) * G.vDrop, yb = wSeam + (1 - Math.abs(tb)) * G.vDrop, tipY = G.hy(xm) + 2;
        const cy = wSeam + (hem - wSeam) * 0.55, ca = 100 + ta * (bww + (hemW - bww) * 0.35), cb = 100 + tb * (bww + (hemW - bww) * 0.35);
        const pd = `M${P2(xa, ya)}Q${P2(ca, cy)} ${P2(xa2, G.hy(xa2) - 6)}Q${P2(xa2 + (xm - xa2) * 0.2, tipY)} ${P2(xm, tipY)}Q${P2(xb2 - (xb2 - xm) * 0.2, tipY)} ${P2(xb2, G.hy(xb2) - 6)}Q${P2(cb, cy)} ${P2(xb, yb)}Z`;
        sk.push(`${cloth(pd, sfab, u)}<path d="${pd}" fill="none" stroke="${C.trim}" stroke-width="1.1"/><path d="${pd}" fill="none" stroke="${shade(C.trim, -0.4)}" stroke-width=".3"/>`);
      });
    } else if (d.skirt === "tiers") {
      // 1980s-style tiered flounces: each gathered tier flares out and overlaps the one below,
      // with a ruffled, piped hem and a peek of underskirt. Drawn from the bottom tier up.
      const T = tierGeo(G); const N = T.length;
      sk.push(`<linearGradient id="${u}tsh" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#000" stop-opacity=".42"/><stop offset=".5" stop-color="#000" stop-opacity=".1"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient>`);
      for (let i = N - 1; i >= 0; i--) {
        const t = T[i], ruf = tierHem(t, 0), lin = tierHem(t, 1.9);
        const top = i === 0 ? `M${P2(100 - t.wt, t.yt)}L100 ${F(seamC)}L${P2(100 + t.wt, t.yt)}` : `M${P2(100 - t.wt, t.yt)}L${P2(100 + t.wt, t.yt)}`;
        const body = `${top}L${P2(100 + t.wb, t.yb - 4)}${ruf.back}Z`;
        const id = `${u}tr${i}`;
        // underskirt peeking out below the ruffle
        sk.push(`<path d="${top}L${P2(100 + t.wb + 1, t.yb - 3)}${lin.back}Z" fill="${C.lining}"/><path d="${lin.line}" fill="none" stroke="${shade(C.lining, -0.35)}" stroke-width=".4"/>`);
        sk.push(`<clipPath id="${id}"><path d="${body}"/></clipPath>` + cloth(body, sfab, u));
        // gathers: soft folds that fan out towards the hem
        let folds = ""; const nf = Math.round(t.wb * 0.9);
        for (let k = 0; k < nf; k++) { const a = -1 + (k + 0.5) * (2 / nf), b = a + 1 / nf;
          folds += `<path d="M${P2(100 + a * t.wt, t.yt)}L${P2(100 + a * t.wb * 1.02, t.yb + 3)}L${P2(100 + b * t.wb * 1.02, t.yb + 3)}L${P2(100 + (a + 0.45 / nf) * t.wt, t.yt)}Z" fill="${k % 2 ? "#000" : "#fff"}" opacity="${k % 2 ? 0.16 : 0.09}"/>`; }
        // shading only where this tier shows, below the ruffle of the tier above
        const above = i > 0 ? tierHem(T[i - 1], 0).line : "";
        if (i > 0) sk.push(`<clipPath id="${id}v"><path d="${above}L${P2(100 + t.wb + 4, t.yb + 6)}L${P2(100 - t.wb - 4, t.yb + 6)}Z"/></clipPath>`);
        tierTop.unshift((i > 0 ? `<g clip-path="url(#${id}v)">` : "<g>") + `<g clip-path="url(#${id})">${folds}${ruf.ticks ? `<path d="${ruf.ticks}" stroke="${shade(C.skirt, -0.45)}" stroke-width=".35" opacity=".3"/>` : ""}` + (i > 0 ? `<rect x="${F(100 - t.wb - 4)}" y="${F(T[i - 1].yb - 5)}" width="${F(t.wb * 2 + 8)}" height="${F((t.yb - T[i - 1].yb + 5) * 0.6)}" fill="url(#${u}tsh)"/>` : "") + `</g></g>`);
        // ruffle edge: piping and little folds at each scallop
        tierTop.push(`<path d="${ruf.line}" fill="none" stroke="${shade(C.trim, -0.4)}" stroke-width="1.7"/><path d="${ruf.line}" fill="none" stroke="${C.trim}" stroke-width="1.1"/>`);
        if (d.sparkle !== "none") tierTop.push(stoneLine(ruf.line, d, 0.75, 1.5));
      }
    } else {
      sk.push(cloth(so, sfab, u));
    }
    sk.push(`<g clip-path="url(#${u}sc)">`);
    if (d.skirt === "aline" || d.skirt === "tulle") {
      // Stiff panels: alternate light and shade, with seams.
      for (let i = -3; i < 3; i++) { const c0 = i / 3, c1 = (i + 1) / 3;
        sk.push(`<path d="M${P2(100 + c0 * bww, wSeam + (1 - Math.abs(c0)) * G.vDrop)}L${P2(100 + c0 * hemW * 1.06, hem + 10)}L${P2(100 + c1 * hemW * 1.06, hem + 10)}L${P2(100 + c1 * bww, wSeam + (1 - Math.abs(c1)) * G.vDrop)}Z" fill="${i % 2 ? "#fff" : "#000"}" opacity="${i % 2 ? 0.05 : 0.06}"/>`);
        if (i > -3) sk.push(`<path d="M${P2(100 + c0 * bww, wSeam + (1 - Math.abs(c0)) * G.vDrop)}L${P2(100 + c0 * hemW * 1.06, hem + 10)}" stroke="${shade(C.skirt, -0.4)}" stroke-width=".55" opacity=".55"/>`); }
    }
    if (d.skirt === "pleats") {
      const n = 22; for (let i = 0; i < n; i++) { const c0 = -1 + (i / n) * 2, c1 = -1 + ((i + 1) / n) * 2;
        sk.push(`<path d="M${P2(100 + c0 * bww, wSeam + (1 - Math.abs(c0)) * G.vDrop)}L${P2(100 + c0 * hemW * 1.04, hem + 10)}L${P2(100 + c1 * hemW * 1.04, hem + 10)}L${P2(100 + c1 * bww, wSeam + (1 - Math.abs(c1)) * G.vDrop)}Z" fill="${i % 2 ? "#000" : "#fff"}" opacity="${i % 2 ? 0.17 : 0.07}"/>`); }
    }
    if (d.skirt === "puff") {
      let gl = ""; for (let i = -6; i <= 6; i++) { if (!i) continue; const x0 = 100 + (i / 6.5) * bww, x1 = 100 + (i / 6.5) * hemW * 0.8; gl += `M${P2(x0, wSeam + 2)}Q${P2(100 + (i / 6.5) * hemW * 1.12, wSeam + (hem - wSeam) * 0.55)} ${P2(x1, hem)}`; }
      sk.push(`<path d="${gl}" stroke="${shade(C.skirt, -0.4)}" stroke-width=".6" fill="none" opacity=".45"/><path d="${gl}" stroke="#fff" stroke-width=".4" fill="none" opacity=".18" transform="translate(1.2 0)"/><path d="${so}" fill="url(#${u}puffhi)"/>`);
    }
    sk.push(panelsSkirt(d, G, u));
    if (tierTop.length) sk.push(`</g>` + tierTop.join("") + `<g clip-path="url(#${u}sc)">`);
    if (d.motif === "lace") {
      sk.push(`<path d="${so}" fill="url(#${u}lace)" opacity=".85"/>`);
      let sc = ""; const n = 16; for (let i = 0; i < n; i++) { const x0 = 100 - hemW + (i * 2 * hemW) / n, x1 = x0 + (2 * hemW) / n, xm = (x0 + x1) / 2; sc += `M${P2(x0, G.hy(x0) - 1)}Q${P2(xm, G.hy(xm) + 6)} ${P2(x1, G.hy(x1) - 1)}`; }
      sk.push(`<path d="${sc}" stroke="${C.motif}" stroke-width=".8" fill="none"/>`);
    }
    sk.push(paint(M.sk, d, u));
    sk.push(paint(border(d, G), d, u));
    sk.push(emblemArt(d, G, u, "skirt"));
    if (SP.lines.sk.length) sk.push(`<path d="${SP.lines.sk.join("")}" stroke="${C.trim}" stroke-width=".35" fill="none" opacity=".75"/>`);
    sk.push(stones(SP.sk, d, u));
    sk.push(`<path d="${so}" fill="url(#${u}vert)"/>`);
    sk.push(`</g>`);
    if (d.skirt !== "petal" && d.skirt !== "tiers") sk.push(`<path d="${so}" fill="none" stroke="${shade(C.skirt, -0.45)}" stroke-width=".9"/>`);
    // Tulle: soft see-through layers over the top.
    if (d.skirt === "tulle") {
      [1.05, 1.0].forEach((k, li) => {
        let hd = `M${P2(100 - G.bww, wSeam)}Q${P2(100 - G.bww - (hemW * k - G.bww) * 0.3, wSeam + (hem - wSeam) * 0.6)} ${P2(100 - hemW * k, hem - 5 + li)}`; const n = 10;
        for (let i = 0; i < n; i++) { const x0 = 100 - hemW * k + (i * 2 * hemW * k) / n, x1 = x0 + (2 * hemW * k) / n; hd += `Q${P2((x0 + x1) / 2, G.hy((x0 + x1) / 2) + 5 + li + (i % 2 ? 2 : -1))} ${P2(x1, G.hy(x1) + 1 + li)}`; }
        hd += `Q${P2(100 + G.bww + (hemW * k - G.bww) * 0.3, wSeam + (hem - wSeam) * 0.6)} ${P2(100 + G.bww, wSeam)}Z`;
        sk.push(`<path d="${hd}" fill="${mix(C.skirt, "#ffffff", 0.35)}" fill-opacity="${li ? 0.28 : 0.2}" stroke="${mix(C.skirt, "#ffffff", 0.5)}" stroke-width=".4" stroke-opacity=".6"/>`);
      });
      const R = rng(9); const pts = []; for (let i = 0; i < 40; i++) { const y = wSeam + 4 + R() * (hem - wSeam); pts.push([100 + (R() * 2 - 1) * (G.at(y) * 1.05), y, 0.35 + R() * 0.4]); }
      sk.push(pts.map(([x, y, r]) => `<circle cx="${F(x)}" cy="${F(y)}" r="${r.toFixed(2)}" fill="#fff" opacity=".8"/>`).join(""));
    }
    // Hem: a band of trim with stones or beads.
    if (d.skirt === "puff") {
      const hb = `M${P2(100 - hemW * 0.8, hem - 2)}Q100 ${F(hem + 6)} ${P2(100 + hemW * 0.8, hem - 2)}`;
      sk.push(`<path d="${hb}" stroke="${shade(C.trim, -0.35)}" stroke-width="3.6" fill="none"/><path d="${hb}" stroke="${C.trim}" stroke-width="2.6" fill="none"/>`);
      if (d.sparkle !== "none") sk.push(stoneLine(hb, d, 1.1, 1.8));
    } else if (d.skirt !== "petal" && d.skirt !== "tiers") {
      const hb = hemCurve(G, -0.6), hb2 = hemCurve(G, -5);
      sk.push(`<path d="${hb}" stroke="${shade(C.trim, -0.35)}" stroke-width="3.4" fill="none"/><path d="${hb}" stroke="${C.trim}" stroke-width="2.4" fill="none"/><path d="${hb}" stroke="#fff" stroke-width=".5" fill="none" opacity=".45" transform="translate(0 -.6)"/>`);
      sk.push(`<path d="${hb2}" stroke="${C.trim}" stroke-width=".7" fill="none" opacity=".9"/>`);
      if (d.sparkle !== "none") sk.push(stoneLine(hb, d, d.sparkle === "accents" ? 1.6 : 1.15, d.sparkle === "accents" ? 2.3 : 1.8));
      else sk.push(`<path d="${hb}" stroke="${shade(C.trim, 0.6)}" stroke-width="1" stroke-dasharray="0 2.4" stroke-linecap="round" fill="none"/>`);
    }
    // Waist seam with a jewel at the point.
    const ws = d.waist === "natural" ? `M${P2(100 - bww, wSeam)}Q100 ${F(wSeam + 5)} ${P2(100 + bww, wSeam)}` : `M${P2(100 - bww, wSeam)}L100 ${F(seamC)}L${P2(100 + bww, wSeam)}`;
    sk.push(`<path d="${ws}" stroke="${shade(C.trim, -0.35)}" stroke-width="3" fill="none" stroke-linejoin="round"/><path d="${ws}" stroke="${C.trim}" stroke-width="2" fill="none" stroke-linejoin="round"/>`);
    if (d.sparkle !== "none") sk.push(stoneLine(ws, d, 0.9, 1.5));
    const jy = d.waist === "natural" ? wSeam + 2.5 : seamC - 0.5;
    const ring = []; for (let i = 0; i < 10; i++) { const a = (i / 10) * Math.PI * 2; ring.push([100 + Math.cos(a) * 3.6, jy + Math.sin(a) * 3.6, 0.75]); }
    sk.push(`<circle cx="100" cy="${F(jy)}" r="4.6" fill="${shade(C.trim, -0.2)}" stroke="${shade(C.trim, -0.45)}" stroke-width=".4"/>` + stones(ring, d, u, false) + stones([[100, jy, 2.1]], d, u));
    return { front: front.join(""), skirt: sk.join("") };
  }

  function collar(d, G, u) {
    const C = d.c, c = C.collar, cd = shade(c, -0.35); const pts = neckPts(d, G, 14);
    switch (d.collar) {
      case "lace": {
        let s = ""; pts.forEach(([x, y], i) => { if (i % 1) return; s += `<circle cx="${F(x)}" cy="${F(y + 2.2)}" r="2.6" fill="${c}" stroke="${cd}" stroke-width=".4"/><circle cx="${F(x)}" cy="${F(y + 2.4)}" r="1.1" fill="none" stroke="${cd}" stroke-width=".3"/><circle cx="${F(x)}" cy="${F(y + 4.2)}" r=".35" fill="${cd}"/>`; });
        const pl = "M" + pts.map(([x, y]) => P2(x, y)).join("L");
        return s + `<path d="${pl}" stroke="${c}" stroke-width="2.2" fill="none" stroke-linejoin="round"/><path d="${pl}" stroke="${cd}" stroke-width=".35" fill="none" stroke-dasharray=".7 .5"/>`;
      }
      case "peter": {
        const { shY, nW } = G; const y = Math.max(shY - 3, pts[7][1] - 3);
        return [-1, 1].map((s) => { const p = `M${P2(100 + s * 0.6, y + 1)}C${P2(100 + s * nW * 0.3, y + 11)} ${P2(100 + s * nW * 1.5, y + 9)} ${P2(100 + s * nW * 1.35, shY - 3)}Q${P2(100 + s * nW * 0.6, shY - 5)} ${P2(100 + s * 0.6, y + 1)}Z`;
          return `<path d="${p}" fill="${c}" stroke="${cd}" stroke-width=".55"/><path d="${p}" fill="none" stroke="${C.trim}" stroke-width=".5" stroke-dasharray=".8 .5" transform="translate(${F(-s * 0.2)} 0) scale(1)" opacity=".9"/>` + (d.sparkle !== "none" ? stoneLine(`M${P2(100 + s * 1.5, y + 3)}C${P2(100 + s * nW * 0.35, y + 9.5)} ${P2(100 + s * nW * 1.3, y + 7.6)} ${P2(100 + s * nW * 1.2, shY - 2)}`, d, 0.8, 1.4) : ""); }).join("");
      }
      case "ruffle": {
        let s = ""; for (let i = 0; i < pts.length - 1; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1], xm = (x0 + x1) / 2, ym = (y0 + y1) / 2;
          s += `<path d="M${P2(x0, y0)}L${P2(xm - 1, ym - 4.2)}Q${P2(xm, ym - 5.6)} ${P2(xm + 1, ym - 4.2)}L${P2(x1, y1)}Z" fill="${i % 2 ? c : shade(c, -0.18)}" stroke="${cd}" stroke-width=".35"/>`; }
        return s + (d.sparkle !== "none" ? stoneLine("M" + pts.map(([x, y]) => P2(x, y - 3.2)).join("L"), d, 0.8, 1.5) : "");
      }
      case "pleats": {
        // Sculpted 3D pleats fanning out around the neckline.
        let s = ""; const n = pts.length - 1;
        for (let i = 0; i < n; i++) { const [x0, y0] = pts[i], [x1, y1] = pts[i + 1]; const k = 0.18 + 0.82 * Math.sin((i / n) * Math.PI);
          const ox = (i / n - 0.5) * 3.4, oy = -5 * k - 2;
          s += `<path d="M${P2(x0, y0)}L${P2(x0 + ox * 1.6, y0 + oy)}L${P2(x1 + ox * 1.6, y1 + oy)}L${P2(x1, y1)}Z" fill="${i % 2 ? shade(c, 0.28) : shade(c, -0.22)}" stroke="${cd}" stroke-width=".3"/>`; }
        return s + `<path d="M${pts.map(([x, y]) => P2(x, y)).join("L")}" stroke="${shade(C.trim, -0.3)}" stroke-width="1" fill="none"/>`;
      }
      case "crystal": {
        const pl = "M" + pts.map(([x, y]) => P2(x, y + 1.8)).join("L");
        const big = pts.filter((_, i) => i % 2 === 0).map(([x, y]) => [x, y + 2.2, 1.9]);
        return `<path d="${pl}" stroke="${shade(c, -0.25)}" stroke-width="4.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/>` + stones(big, d, u) + stoneLine("M" + pts.map(([x, y]) => P2(x, y + 4.6)).join("L"), d, 0.8, 1.4);
      }
      default: return "";
    }
  }

  // A sleeve on one arm. a: { x0, x1, armW, shY, handY, s }
  function sleeve(look, a, g) {
    const d = full(look); const C = d.c; const u = g.u + "d";
    const { x0, x1, armW, shY, handY, s } = a;
    const longEnd = handY - 2;
    const at = (end) => x0 + (x1 - x0) * ((end - shY) / (handY - shY));
    const shape = (end, wEnd, top) => `M${P2(x0 - armW - 1, shY + 6)}Q${P2(x0 - armW - 1, shY - 5)} ${P2(x0, shY - 4)}Q${P2(x0 + armW + 1, shY - 5)} ${P2(x0 + armW + 1, shY + 6)}L${P2(at(end) + wEnd, end)}L${P2(at(end) - wEnd, end)}Z`;
    const out = [];
    const sheerFill = (p, sparkleN) => {
      out.push(`<path d="${p}" fill="${C.sleeve}" fill-opacity="${lum(C.sleeve) < 0.35 ? 0.62 : 0.32}" stroke="${shade(C.sleeve, -0.25)}" stroke-width=".5"/><path d="${p}" fill="url(#${u}mesh)" opacity=".6"/>`);
      const R = rng(s > 0 ? 21 : 22); const pts = [];
      for (let i = 0; i < sparkleN; i++) { const t = 0.08 + R() * 0.84, y = shY + (longEnd - shY) * t, x = at(y) + (R() * 2 - 1) * armW * 0.75; pts.push([x, y, 0.4 + R() * 0.55]); }
      out.push(stones(pts, d, u, false));
    };
    const cuff = (end, wEnd) => {
      const ce = `M${P2(at(end - 6) - wEnd * 1.02, end - 6)}L${P2(at(end - 6) + wEnd * 1.02, end - 6)}L${P2(at(end) + wEnd, end)}L${P2(at(end) - wEnd, end)}Z`;
      out.push(`<path d="${ce}" fill="${C.trim}" stroke="${shade(C.trim, -0.4)}" stroke-width=".4"/><path d="M${P2(at(end - 5) - wEnd, end - 5)}L${P2(at(end - 5) + wEnd, end - 5)}" stroke="#fff" stroke-width=".4" opacity=".45"/>`);
      if (d.sparkle !== "none") out.push(stoneLine(`M${P2(at(end - 3) - wEnd * 0.85, end - 3)}L${P2(at(end - 3) + wEnd * 0.85, end - 3)}`, d, d.sparkle === "accents" ? 1.5 : 1.1, d.sparkle === "accents" ? 2.1 : 1.7));
    };
    const piping = () => out.push(`<path d="M${P2(x0 - armW - 1, shY + 7)}Q${P2(x0, shY + 3)} ${P2(x0 + armW + 1, shY + 7)}" stroke="${C.trim}" stroke-width="1.5" fill="none"/>`);
    const fab = fabric(u + "lf" + (s > 0 ? "r" : "l"), d.fabric === "ombre" ? "satin" : d.fabric, C.sleeve, C.sleeve);
    // The long part of the sleeve in its fabric: solid (the bodice fabric), sheer, or a fine net.
    const longArm = d.sleeves === "long" || d.sleeves === "puff";
    const fillSleeve = (p) => {
      if (d.sleeveFab === "solid") { out.push(fab.defs + cloth(p, fab, u, ` stroke="${shade(C.sleeve, -0.4)}" stroke-width=".5"`)); return; }
      if (d.sleeveFab === "sheer") { sheerFill(p, d.sparkle === "none" || !longArm ? 0 : 14); return; }
      const id = `${u}net${s > 0 ? "r" : "l"}`; let dd = "";
      for (let k = -14; k <= 40; k++) { const y = shY + k * 2.6; dd += `M${P2(x0 - 16, y - 16)}L${P2(x0 + 16, y + 16)}M${P2(x0 + 16, y - 16)}L${P2(x0 - 16, y + 16)}`; }
      out.push(`<clipPath id="${id}"><path d="${p}"/></clipPath><path d="${p}" fill="${C.sleeve}" fill-opacity=".12"/>
        <g clip-path="url(#${id})"><path d="${dd}" stroke="${shade(C.sleeve, -0.45)}" stroke-width=".55" fill="none" opacity=".55"/><path d="${dd}" stroke="${C.sleeve}" stroke-width=".35" fill="none" opacity=".9"/></g>
        <path d="${p}" fill="none" stroke="${shade(C.sleeve, -0.3)}" stroke-width=".5"/>`);
      if (d.sparkle !== "none" && longArm) { const R = rng(s > 0 ? 31 : 32); const pts = []; for (let i = 0; i < 9; i++) { const y = shY + 6 + (longEnd - shY - 10) * R(); pts.push([at(y) + (R() * 2 - 1) * armW * 0.7, y, 0.45 + R() * 0.35]); } out.push(stones(pts, d, u, false)); }
    };
    switch (d.sleeves) {
      case "puff": {
        fillSleeve(shape(longEnd, armW * 0.95)); cuff(longEnd, armW * 0.95);
        const pw = armW * 1.7, py = shY + 8;
        const pp = `M${P2(x0 - armW - 1, shY + 1)}C${P2(x0 - pw, shY - 7)} ${P2(x0 - pw * 1.12, py + 8)} ${P2(x0 - armW * 0.9, shY + 18)}Q${P2(x0, shY + 21)} ${P2(x0 + armW * 0.9, shY + 18)}C${P2(x0 + pw * 1.12, py + 8)} ${P2(x0 + pw, shY - 7)} ${P2(x0 + armW + 1, shY + 1)}Q${P2(x0, shY - 8)} ${P2(x0 - armW - 1, shY + 1)}Z`;
        out.push(fab.defs + cloth(pp, fab, u, ` stroke="${shade(C.sleeve, -0.4)}" stroke-width=".5"`));
        out.push(`<path d="M${P2(x0 - pw * 0.6, shY)}Q${P2(x0 - pw * 0.8, py + 4)} ${P2(x0 - armW * 0.6, shY + 17)}M${P2(x0, shY - 4)}L${P2(x0, shY + 19)}M${P2(x0 + pw * 0.6, shY)}Q${P2(x0 + pw * 0.8, py + 4)} ${P2(x0 + armW * 0.6, shY + 17)}" stroke="${shade(C.sleeve, -0.35)}" stroke-width=".5" fill="none" opacity=".6"/>`);
        out.push(`<path d="M${P2(x0 - armW * 0.95, shY + 18)}Q${P2(x0, shY + 21)} ${P2(x0 + armW * 0.95, shY + 18)}" stroke="${C.trim}" stroke-width="1.6" fill="none"/>`);
        if (d.sparkle !== "none") out.push(stoneLine(`M${P2(x0 - armW * 0.9, shY + 18)}Q${P2(x0, shY + 21)} ${P2(x0 + armW * 0.9, shY + 18)}`, d, 0.9, 1.5));
        break;
      }
      case "bell": {
        const end = shY + (handY - shY) * 0.72, wE = armW * 1.55;
        const p = `M${P2(x0 - armW - 1, shY + 6)}Q${P2(x0 - armW - 1, shY - 5)} ${P2(x0, shY - 4)}Q${P2(x0 + armW + 1, shY - 5)} ${P2(x0 + armW + 1, shY + 6)}L${P2(at(end - 12) + armW * 0.9, end - 12)}Q${P2(at(end) + wE * 0.7, end - 6)} ${P2(at(end) + wE, end)}L${P2(at(end) - wE, end)}Q${P2(at(end) - wE * 0.7, end - 6)} ${P2(at(end - 12) - armW * 0.9, end - 12)}Z`;
        out.push(`<ellipse cx="${F(at(end))}" cy="${F(end)}" rx="${F(wE)}" ry="2.2" fill="${C.lining}"/>`);
        fillSleeve(p);
        const hb = `M${P2(at(end) - wE, end)}Q${P2(at(end), end + 2.4)} ${P2(at(end) + wE, end)}`;
        out.push(`<path d="${hb}" stroke="${C.trim}" stroke-width="2" fill="none"/>`);
        if (d.sparkle !== "none") out.push(stoneLine(`M${P2(at(end - 2) - wE * 0.85, end - 2)}Q${P2(at(end), end + 0.4)} ${P2(at(end - 2) + wE * 0.85, end - 2)}`, d, 1, 1.6));
        piping(); break;
      }
      case "cap": {
        const end = shY + 17;
        const p = `M${P2(x0 - armW - 2, shY + 6)}Q${P2(x0 - armW - 2, shY - 6)} ${P2(x0, shY - 5)}Q${P2(x0 + armW + 2, shY - 6)} ${P2(x0 + armW + 2, shY + 6)}L${P2(at(end) + armW * 1.15, end)}Q${P2(at(end), end + 3)} ${P2(at(end) - armW * 1.15, end)}Z`;
        fillSleeve(p);
        const hb = `M${P2(at(end) - armW * 1.15, end)}Q${P2(at(end), end + 3)} ${P2(at(end) + armW * 1.15, end)}`;
        out.push(`<path d="${hb}" stroke="${C.trim}" stroke-width="1.8" fill="none"/>`);
        if (d.sparkle !== "none") out.push(stoneLine(hb, d, 1, 1.6));
        break;
      }
      default: { fillSleeve(shape(longEnd, armW * 0.95)); cuff(longEnd, armW * 0.95); piping(); }
    }
    out.push(shoulderArt(d, a, u));
    return out.join("");
  }

  // Shoulder details, drawn over the top of each sleeve.
  function shoulderArt(d, a, u) {
    const C = d.c; const { x0, armW, shY, s } = a; const top = shY - 4;
    switch (d.shoulder) {
      case "crystal": {
        const band = `M${P2(x0 - armW - 2, shY + 7)}Q${P2(x0, top - 3)} ${P2(x0 + armW + 2, shY + 7)}`;
        const pts = []; for (let i = 0; i <= 6; i++) { const t = i / 6, x = x0 - armW * 0.9 + t * armW * 1.8, y = shY + 5 - Math.sin(t * Math.PI) * 8; pts.push([x, y, i % 2 ? 0.9 : 1.2]); }
        const drops = [-0.5, 0, 0.5].map((k) => [x0 + k * armW, shY + 9 + (k ? 0 : 2), k ? 1.1 : 1.6]);
        return `<path d="${band}" stroke="${shade(C.trim, -0.35)}" stroke-width="4.4" fill="none" stroke-linecap="round"/><path d="${band}" stroke="${C.trim}" stroke-width="3.4" fill="none" stroke-linecap="round"/>` + stones(pts, d, u, false) + stones(drops, d, u);
      }
      case "pleats": {
        let o = ""; const n = 9;
        for (let i = 0; i < n; i++) { const a0 = Math.PI * (1 + i / n), a1 = Math.PI * (1 + (i + 1) / n), r0 = armW * 0.5, r1 = armW * 1.55, cx = x0, cy = shY + 6;
          o += `<path d="M${P2(cx + Math.cos(a0) * r0, cy + Math.sin(a0) * r0)}L${P2(cx + Math.cos(a0) * r1, cy + Math.sin(a0) * r1 * 0.9)}L${P2(cx + Math.cos(a1) * r1, cy + Math.sin(a1) * r1 * 0.9)}L${P2(cx + Math.cos(a1) * r0, cy + Math.sin(a1) * r0)}Z" fill="${i % 2 ? shade(C.collar, 0.25) : shade(C.collar, -0.22)}" stroke="${shade(C.collar, -0.4)}" stroke-width=".3"/>`; }
        return o + `<circle cx="${F(x0)}" cy="${F(shY + 5)}" r="1.6" fill="${C.trim}"/>` + stones([[x0, shY + 5, 1.1]], d, u, false);
      }
      case "ruffle": {
        let o = ""; const n = 8;
        for (let i = 0; i < n; i++) { const t0 = i / n, t1 = (i + 1) / n, x1 = x0 - armW * 1.35 + t0 * armW * 2.7, x2 = x0 - armW * 1.35 + t1 * armW * 2.7, f = (t) => shY + 10 - Math.sin(t * Math.PI) * 13;
          o += `<path d="M${P2(x0, shY + 5)}L${P2(x1, f(t0))}Q${P2((x1 + x2) / 2, f((t0 + t1) / 2) - 2.5)} ${P2(x2, f(t1))}Z" fill="${i % 2 ? C.collar : shade(C.collar, -0.15)}" stroke="${shade(C.collar, -0.4)}" stroke-width=".3"/>`; }
        return o + (d.sparkle !== "none" ? stoneLine(`M${P2(x0 - armW * 1.2, shY + 7)}Q${P2(x0, shY - 9)} ${P2(x0 + armW * 1.2, shY + 7)}`, d, 0.7, 1.4) : "");
      }
      case "bows": {
        const c = C.trim, cd = shade(c, -0.4), bx = x0 - s * 1, by = shY + 1, w = armW * 0.95;
        return `<g transform="translate(${F(bx)} ${F(by)}) rotate(${s * 8})"><path d="M0 2L-3 10M0 2L3 10" stroke="${c}" stroke-width="2" stroke-linecap="round"/><path d="M0 0C${F(-w * 0.5)} ${F(-w * 0.8)} ${F(-w * 1.2)} ${F(-w * 0.4)} ${F(-w * 1.05)} ${F(w * 0.25)}C${F(-w * 0.9)} ${F(w * 0.7)} ${F(-w * 0.3)} ${F(w * 0.3)} 0 0ZM0 0C${F(w * 0.5)} ${F(-w * 0.8)} ${F(w * 1.2)} ${F(-w * 0.4)} ${F(w * 1.05)} ${F(w * 0.25)}C${F(w * 0.9)} ${F(w * 0.7)} ${F(w * 0.3)} ${F(w * 0.3)} 0 0Z" fill="${c}" stroke="${cd}" stroke-width=".5"/><path d="M${F(-w * 0.75)} ${F(-w * 0.1)}Q${F(-w * 0.4)} ${F(-w * 0.35)} ${F(-w * 0.15)} 0M${F(w * 0.75)} ${F(-w * 0.1)}Q${F(w * 0.4)} ${F(-w * 0.35)} ${F(w * 0.15)} 0" stroke="${shade(c, 0.45)}" stroke-width=".5" fill="none"/></g>` + stones([[bx, by, 1.5]], d, u);
      }
      case "florals": {
        if (s > 0) return "";
        const items = [].concat(rose(x0 + 1, shY - 1, 4.4), rose(x0 - armW * 0.9, shY + 6, 3.4), rose(x0 + armW * 0.8, shY + 5, 2.8), leaf(x0 - armW * 0.3, shY + 10, 6, 110), leaf(x0 + armW * 1.1, shY - 2, 5.5, -30), leaf(x0 - armW * 1.4, shY, 5, -150));
        return paint(items, Object.assign({}, d, { tech: d.tech === "crystal" ? "both" : d.tech }), u);
      }
      case "cape": {
        const p = `M${P2(x0 - armW - 3, shY + 2)}Q${P2(x0, top - 5)} ${P2(x0 + armW + 3, shY + 2)}L${P2(x0 + armW * 1.7, shY + 26)}Q${P2(x0, shY + 33)} ${P2(x0 - armW * 1.7, shY + 26)}Z`;
        const edge = `M${P2(x0 - armW * 1.7, shY + 26)}Q${P2(x0, shY + 33)} ${P2(x0 + armW * 1.7, shY + 26)}`;
        return `<path d="${p}" fill="${C.panel}" fill-opacity=".45" stroke="${shade(C.panel, -0.3)}" stroke-width=".4"/><path d="${p}" fill="url(#${u}mesh)" opacity=".5"/><path d="M${P2(x0 - armW * 0.5, shY)}L${P2(x0 - armW * 0.9, shY + 27)}M${P2(x0 + armW * 0.5, shY)}L${P2(x0 + armW * 0.9, shY + 27)}" stroke="${shade(C.panel, -0.3)}" stroke-width=".4" opacity=".6"/>` + stoneLine(edge, d, 1, 1.6);
      }
      default: return "";
    }
  }

  // ---------- the studio screen ----------
  const LOCK_KEY = "pid.plus";
  // Unlocked by buying it in the iPhone app (pay.js). A preview switch (#/studio/preview or
  // #/studio/<dancer>/preview) still unlocks it on one phone for testing.
  function open() {
    if (window.PID_PAY && PID_PAY.owns("boutique")) return true;
    try { return localStorage.getItem(LOCK_KEY) === "preview"; } catch (e) { return false; }
  }

  // The steps, in the order a dress is built: collar, shoulders, sleeves, skirt, then the designs on top (Shannon, Dec 2).
  const STEPS = [["looks", "Looks"], ["collar", "Collar"], ["shoulders", "Shoulders"], ["sleeves", "Sleeves"], ["skirt", "Skirt"], ["designs", "Designs"], ["colours", "Colours"]];
  let tab = "looks", part = "bodice", view = "close";
  function init(A, H) {
    const { esc: e, toast } = A;
    const S = () => A.S();
    const dancerOf = (id) => S().dancers.find((x) => x.id === id) || S().dancers[0];
    const chips = (list, key, cur) => `<div class="av-chips">${list.map((x) => `<button type="button" class="${x.id === cur ? "on" : ""}" data-ds="${key}" data-v="${x.id}">${e(x.name)}</button>`).join("")}</div>`;
    const designOf = (dn) => full((dn.avatar && dn.avatar.studio) || BASE);
    // The design sheet (dresssheet.js): the dress drawn large and realistic on a dress form.
    const sheet = (d, uid, lite, label) => (window.PID_SHEET ? window.PID_SHEET.draw(d, { uid, lite, crop: lite, label }) : null);
    const artFor = (dn, d, mode, uid) => (mode === "close" && sheet(d, uid || "ds", false, "Your dress design")) || H.draw(Object.assign({}, dn.avatar || {}, { outfit: "designed", studio: d }), { uid: uid || "ds", body: H.bodyOf(dn), design: d, crop: mode === "close", label: "Your dress design" });

    function lockedScreen(dn) {
      const picks = ["lagoon", "roselace", "phoenix", "starlight"].map((id) => LOOKS.find((l) => l.id === id));
      return {
        title: "Dress boutique", tab: "scores", back: true,
        html: `<div class="ds-hero">
          <div class="ds-hero-row">${picks.map((l, i) => `<div class="ds-hero-art">${sheet(full(l.d), "h" + i, true, l.name) || H.draw(Object.assign({}, (dn && dn.avatar) || {}, { outfit: "designed" }), { uid: "h" + i, body: dn ? H.bodyOf(dn) : {}, design: full(l.d), crop: true, label: l.name })}</div>`).join("")}</div>
          <h2>Design your own solo dress</h2>
          <p class="muted">Choose the neckline, collar, waist, skirt and sleeves. Add Celtic knots, roses, feathers, flames or lace in appliqué, embroidery or crystals. Then pick any colour you like for every part of the dress, and see it on ${dn ? e(dn.name) : "your dancer"}'s avatar.</p>
          ${window.PID_PAY ? PID_PAY.lockHtml("boutique") : ""}</div>
          <a class="btn block" href="${dn ? `#/avatar/${dn.id}` : "#/scores"}" style="margin-top:14px">Back to the avatar</a>`
      };
    }

    function screen(parts) {
      const dn = dancerOf(parts[1]);
      if (parts[1] === "preview" || parts[2] === "preview") { try { localStorage.setItem(LOCK_KEY, "preview"); } catch (x) { /* */ } location.replace(`#/studio/${dn ? dn.id : ""}`); }
      if (!dn) return { title: "Dress boutique", tab: "scores", back: true, html: `<div class="empty">Add your dancer first.<br><a class="btn" href="#/dancer/new" style="margin-top:10px">Add a dancer</a></div>` };
      if (!open()) return lockedScreen(dn);
      const d = designOf(dn); const av = dn.avatar || {};
      const saved = av.designs || [];
      let panel = "";
      if (tab === "looks") panel = `<p class="small muted" style="margin-top:0">Start from a finished look, then change anything.</p>
        <div class="ds-looks">${LOOKS.map((l, i) => `<button type="button" class="ds-look" data-ds="look" data-v="${l.id}"><span class="ds-look-art">${sheet(full(l.d), "l" + i, true, l.name) || H.draw(av, { uid: "l" + i, body: H.bodyOf(dn), design: full(l.d), crop: true, label: l.name })}</span><strong>${e(l.name)}</strong><span class="small muted">${e(l.blurb)}</span></button>`).join("")}</div>`;
      else if (tab === "collar") panel = `<h3>Collar</h3>${chips(COLLARS, "collar", d.collar)}` + (d.collar === "queen"
        ? `<p class="small muted">The Queen collar stands up behind the neck, edged with pearls, over a V neck.</p>` : `<h3>Neckline</h3>${chips(NECKS, "neck", d.neck)}`);
      else if (tab === "shoulders") panel = `<h3>Shoulder details</h3>${chips(SHOULDERS, "shoulder", d.shoulder)}<h3>Bodice fabric</h3>${chips(FABRICS, "fabric", d.fabric)}
        ${d.fabric === "ombre" ? `<p class="small muted">Ombré fades from the main colour into the panel colour.</p>` : ""}`;
      else if (tab === "sleeves") panel = `<h3>Sleeve fabric</h3>${chips(SLEEVE_FABS, "sleeveFab", d.sleeveFab)}<h3>Sleeve shape</h3>${chips(SLEEVES, "sleeves", d.sleeves)}<p class="small muted">Solid sleeves are made in the bodice fabric. The sleeve colour is under Colours.</p>`;
      else if (tab === "skirt") panel = `<h3>Waist</h3>${chips(WAISTS, "waist", d.waist)}<h3>Skirt</h3>${chips(SKIRTS, "skirt", d.skirt)}<h3>Skirt fabric</h3>${chips(FABRICS, "skirtFabric", d.skirtFabric)}
        ${d.skirtFabric === "ombre" ? `<p class="small muted">Ombré fades from the main colour into the panel colour.</p>` : ""}`;
      else if (tab === "designs") panel = `<h3>Designs</h3>${chips(MOTIFS, "motif", d.motif)}<h3>Along the hem</h3>${chips(BORDERS, "border", d.border)}
        <h3>Centre piece</h3>${chips(EMBLEMS, "emblem", d.emblem)}${d.emblem === "none" ? "" : `<h3>Where it goes</h3>${chips(EMBLEM_AT, "emblemAt", d.emblemAt)}`}
        ${d.emblem === "provinces" ? `<h3>Shield colours</h3>${chips(EMBLEM_COLS, "emblemCol", d.emblemCol)}<p class="small muted">Leinster's harp, Ulster's red hand, Munster's three crowns and Connacht's eagle and sword. My dress colours uses your panel colours.</p>` : ""}
        <h3>Made with</h3>${chips(TECHS, "tech", d.tech)}<h3>Colour panels</h3>${chips(PANELS, "panels", d.panels)}
        <h3>Crystals</h3>${chips(SPARKLES, "sparkle", d.sparkle)}<h3>Stones</h3>${chips(STONES, "stone", d.stone)}`;
      else {
        const cur = d.c[part]; const [h, s, l] = toHsl(cur);
        panel = `<h3>Colour stories</h3><div class="ds-stories">${STORIES.map((st, i) => `<button type="button" class="ds-story" data-ds="story" data-v="${i}" title="${e(st.name)}"><span>${st.c.slice(0, 6).map((c) => `<i style="background:${c}"></i>`).join("")}</span>${e(st.name)}</button>`).join("")}</div>
          <h3>Tap a part to colour it</h3>
          <div class="ds-parts">${PARTS.map((p) => `<button type="button" class="${p.id === part ? "on" : ""}" data-ds="part" data-v="${p.id}"><i style="background:${d.c[p.id]}" data-ds-dot="${p.id}"></i>${e(p.name)}</button>`).join("")}</div>
          <div class="ds-picker">
            <label class="ds-big"><input type="color" value="${cur}" data-ds-color aria-label="${e(PARTS.find((p) => p.id === part).name)} colour"><span style="background:${cur}" data-ds-big></span></label>
            <div class="ds-sliders">
              <label><span>Colour</span><input type="range" min="0" max="359" value="${h}" data-ds-hsl="h" class="ds-hue"></label>
              <label><span>Richness</span><input type="range" min="0" max="100" value="${s}" data-ds-hsl="s" class="ds-sat" style="--a:${fromHsl(h, 0, l)};--b:${fromHsl(h, 100, l)}"></label>
              <label><span>Light or dark</span><input type="range" min="4" max="97" value="${l}" data-ds-hsl="l" class="ds-lit" style="--m:${fromHsl(h, s, 50)}"></label>
            </div>
          </div>
          <div class="av-swatches ds-quick">${QUICK.map((c) => `<button type="button" class="av-sw ${c === cur ? "on" : ""}" style="--c:${c}" data-ds="quick" data-v="${c}" aria-label="${c}"></button>`).join("")}</div>
          <button type="button" class="btn ghost sm" data-ds="matchall" style="margin-top:10px">Use this colour for the whole dress</button>`;
      }
      const wearing = av.outfit === "designed";
      const si = STEPS.findIndex((x) => x[0] === tab), next = STEPS[si + 1];
      return {
        title: "Dress boutique", tab: "scores", back: true,
        html: `
        ${S().dancers.length > 1 ? `<nav class="kid-switch" aria-label="Your dancers">${S().dancers.map((x) => `<a href="#/studio/${x.id}" class="${x.id === dn.id ? "on" : ""}">${e(x.name)}</a>`).join("")}</nav>` : ""}
        <div class="ds-stage ${view}"><div class="ds-art" data-ds-art>${artFor(dn, d, view)}</div>
          <div class="ds-viewsw" role="group" aria-label="View"><button type="button" class="${view === "close" ? "on" : ""}" data-ds="view" data-v="close">Design sheet</button><button type="button" class="${view === "whole" ? "on" : ""}" data-ds="view" data-v="whole">Whole dancer</button></div>
          <button type="button" class="btn ghost sm av-dice" data-ds="random">🎲 Surprise me</button>
</div>
        <div class="pill-tabs ds-tabs">${STEPS.map(([k, n], i) => `<button data-ds-tab="${k}" class="${tab === k ? "on" : ""}">${i && i < STEPS.length - 1 ? `<b>${i}</b> ` : ""}${n}</button>`).join("")}</div>
        <div class="card av-panel">${panel}${next ? `<button type="button" class="btn block ds-next" data-ds-tab="${next[0]}">Next: ${e(next[1])} →</button>` : ""}</div>
        <div class="ds-actions">
          <button type="button" class="btn" data-ds="wear">${wearing ? `✓ ${e(dn.name)} is wearing it` : `Put it on ${e(dn.name)}`}</button>
          <button type="button" class="btn ghost" data-ds="save">Save to my designs</button>
        </div>
        ${saved.length ? `<h3 class="ds-h">My designs</h3><div class="ds-saved">${saved.map((x, i) => `<div class="ds-saved-item"><button type="button" data-ds="load" data-v="${i}" aria-label="Open ${e(x.name)}">${sheet(full(x.d), "s" + i, true, x.name) || H.draw(av, { uid: "s" + i, body: H.bodyOf(dn), design: full(x.d), crop: true, label: x.name })}</button><span class="small">${e(x.name)}</span><button type="button" class="ds-del" data-ds="del" data-v="${i}" aria-label="Delete ${e(x.name)}">✕</button></div>`).join("")}</div>` : ""}
        <p class="small muted center" style="margin:12px 8px">Ideas from today's solo dresses. Your designs are saved on this phone only.</p>`
      };
    }

    const dnNow = () => dancerOf(location.hash.split("/")[2] || "");
    function setDesign(dn, d, rerender) {
      const av = H.norm(dn.avatar); av.studio = d; dn.avatar = av; A.save();
      if (rerender) A.rerender(); else paintStage(dn, d);
    }
    function paintStage(dn, d) {
      const el = document.querySelector("[data-ds-art]"); if (el) el.innerHTML = artFor(dn, d, view);
      Object.keys(d.c).forEach((k) => { const dot = document.querySelector(`[data-ds-dot="${k}"]`); if (dot) dot.style.background = d.c[k]; });
      const big = document.querySelector("[data-ds-big]"); if (big) big.style.background = d.c[part];
    }
    function randomDesign() {
      const p = (a) => a[Math.floor(Math.random() * a.length)].id;
      const st = STORIES[Math.floor(Math.random() * STORIES.length)];
      const c = {}; PART_IDS.forEach((k, i) => { c[k] = st.c[i]; });
      return full({ neck: p(NECKS), collar: p(COLLARS), shoulder: p(SHOULDERS), waist: p(WAISTS), skirt: p(SKIRTS), sleeves: p(SLEEVES), sleeveFab: p(SLEEVE_FABS), fabric: p(FABRICS.slice(0, 5)), skirtFabric: p(FABRICS),
        motif: p(MOTIFS.slice(0, -1)), tech: p(TECHS), panels: p(PANELS), sparkle: p(SPARKLES.slice(1)), stone: p(STONES), border: p(BORDERS), emblem: Math.random() < 0.5 ? "none" : p(EMBLEMS), emblemAt: p(EMBLEM_AT), emblemCol: p(EMBLEM_COLS), c });
    }

    const root = document.getElementById("app");
    root.addEventListener("click", (ev) => {
      if (!location.hash.startsWith("#/studio")) return;
      const t = ev.target.closest("[data-ds], [data-ds-tab]"); if (!t) return;
      const dn = dnNow(); if (!dn || !open()) return;
      if (t.dataset.dsTab) { tab = t.dataset.dsTab; A.rerender(); if (t.classList.contains("ds-next")) { const tabs = document.querySelector(".ds-tabs"); if (tabs) tabs.scrollIntoView({ block: "start", behavior: "smooth" }); } return; }
      const k = t.dataset.ds, v = t.dataset.v; let d = designOf(dn);
      switch (k) {
        case "view": view = v; A.rerender(); return;
        case "part": part = v; A.rerender(); return;
        case "look": d = full(JSON.parse(JSON.stringify(LOOKS.find((l) => l.id === v).d))); setDesign(dn, d, true); toast("Look loaded. Change anything you like."); return;
        case "story": { const st = STORIES[Number(v)]; PART_IDS.forEach((p, i) => { d.c[p] = st.c[i]; }); setDesign(dn, d, true); return; }
        case "quick": d.c[part] = v; setDesign(dn, d, true); return;
        case "matchall": { const c = d.c[part]; ["bodice", "skirt", "sleeve"].forEach((p) => { d.c[p] = c; }); setDesign(dn, d, true); return; }
        case "random": setDesign(dn, randomDesign(), true); return;
        case "wear": { const av = H.norm(dn.avatar); av.studio = d; av.outfit = "designed"; dn.avatar = av; A.save(); toast(`${dn.name}'s avatar is wearing your design`); A.rerender(); return; }
        case "save": {
          const av = H.norm(dn.avatar); av.designs = (av.designs || []).slice(0, 23);
          const name = `Design ${av.designs.length + 1}`;
          av.designs.unshift({ name, d: JSON.parse(JSON.stringify(d)) }); dn.avatar = av; A.save(); toast(`Saved as ${name}`); A.rerender(); return;
        }
        case "load": { const x = (dn.avatar.designs || [])[Number(v)]; if (x) setDesign(dn, full(x.d), true); return; }
        case "del": { const av = H.norm(dn.avatar); av.designs = (av.designs || []).filter((_, i) => i !== Number(v)); dn.avatar = av; A.save(); A.rerender(); return; }
        default: if (k in BASE) { d[k] = v; setDesign(dn, d, true); }
      }
    });
    // Colour picker and sliders: redraw only the dress while dragging, save when let go.
    const live = (ev, commit) => {
      if (!location.hash.startsWith("#/studio")) return;
      const t = ev.target.closest("[data-ds-color], [data-ds-hsl]"); if (!t) return;
      const dn = dnNow(); if (!dn) return; const d = designOf(dn);
      if (t.dataset.dsColor !== undefined) d.c[part] = okHex(t.value) || d.c[part];
      else {
        const v = {}; document.querySelectorAll("[data-ds-hsl]").forEach((x) => { v[x.dataset.dsHsl] = Number(x.value); });
        d.c[part] = fromHsl(v.h, v.s, v.l);
        const sat = document.querySelector(".ds-sat"), lit = document.querySelector(".ds-lit");
        if (sat) { sat.style.setProperty("--a", fromHsl(v.h, 0, v.l)); sat.style.setProperty("--b", fromHsl(v.h, 100, v.l)); }
        if (lit) lit.style.setProperty("--m", fromHsl(v.h, v.s, 50));
        const pick = document.querySelector("[data-ds-color]"); if (pick) pick.value = d.c[part];
      }
      const av = H.norm(dn.avatar); av.studio = d; dn.avatar = av;
      if (commit) { A.save(); if (t.dataset.dsColor !== undefined) A.rerender(); } else paintStage(dn, d);
    };
    root.addEventListener("input", (ev) => live(ev, false));
    root.addEventListener("change", (ev) => live(ev, true));
    A.ext.studio = screen;
  }

  window.PID_STUDIO = { _: { shade, mix, lum, motifs, border, sparkle, paint, sharedDefs, emblemArt }, init, open, back, art, sleeve, full, LOOKS, STORIES, NECKS, COLLARS, SHOULDERS, WAISTS, SKIRTS, SLEEVES, SLEEVE_FABS, FABRICS, BORDERS, EMBLEMS, EMBLEM_AT, EMBLEM_COLS, MOTIFS, TECHS, PANELS, SPARKLES, STONES, PARTS, BASE };
})();
