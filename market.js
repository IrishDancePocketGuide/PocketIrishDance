/* Dress marketplace: families sell solo dresses and costumes to each other.
   Pocket is the noticeboard: it never holds a dress or the money. The sale is between the two families.
   Anyone signed in can browse. Only real dance families can sell (a dancer at a real school and results
   from at least 1 feis). Pocket Verified is an extra, paid check by the team (photo ID, 2 feiseanna, and the school, checked with the teacher). Buyers and sellers talk in the app, so emails and phone
   numbers stay private. The rules are enforced in supabase/market.sql. */
(function () {
  "use strict";

  const COUNTRIES = ["United States", "Canada", "Mexico", "Ireland", "Northern Ireland", "England", "Scotland", "Wales", "Australia", "New Zealand", "Other"];
  const CURRENCY_FOR = { "United States": "USD", Canada: "CAD", Mexico: "MXN", Ireland: "EUR", "Northern Ireland": "GBP", England: "GBP", Scotland: "GBP", Wales: "GBP", Australia: "AUD", "New Zealand": "NZD" };
  const CURRENCIES = ["USD", "CAD", "MXN", "GBP", "EUR", "AUD", "NZD"];
  const UK = ["England", "Scotland", "Wales", "Northern Ireland"];
  const customsArea = (c) => (UK.includes(c) ? "UK" : c);
  const CATS = [{ id: "solo", name: "Solo dress" }, { id: "boys", name: "Boys' costume" }, { id: "other", name: "Other" }];
  const CONDITIONS = [{ id: "new", name: "New, never worn" }, { id: "like_new", name: "Like new" }, { id: "good", name: "Good" }, { id: "fair", name: "Fair, some wear" }];
  const SHIPPING = [{ id: "extra", name: "Buyer pays shipping" }, { id: "included", name: "Shipping included" }, { id: "pickup", name: "Pick up only" }];
  const RETURNS = [{ id: "none", name: "No returns" }, { id: "3_days", name: "Returns within 3 days of arrival" }, { id: "7_days", name: "Returns within 7 days of arrival" }];
  const REASONS = [{ id: "scam", name: "Looks like a scam" }, { id: "off_app_payment", name: "Asked me to pay an unsafe way" }, { id: "not_real", name: "Photos or dress don't look real" }, { id: "wrong_info", name: "Wrong information" }, { id: "rude", name: "Rude or unkind" }, { id: "other", name: "Something else" }];
  const nameOf = (list, id) => (list.find((x) => x.id === id) || {}).name || "";

  // The measurements, in the order of the "How to measure" guide. The same ones are used for
  // dancers (buyers) and dresses (sellers), so the fit check compares like with like.
  // fit: how much bigger the dress should be than the dancer, in inches [lo, hi]. Length ones are ±.
  const MEASURES = [
    { k: "chest", name: "Chest", how: "Around the fullest part of the chest, under the arms and across the back.", dress: "All the way around the bodice at the fullest part, under the arms.", fit: [0.5, 2.5], width: true },
    { k: "waist", name: "Waist", how: "Around the narrowest part, usually just above the belly button. Breathe out first.", dress: "All the way around the bodice at the waist seam.", fit: [0.5, 2.5], width: true },
    { k: "hips", name: "Hips", how: "Around the fullest part of the hips, at the hip bones or a little below.", dress: "Around the dress at the hips, if the bodice comes down that far." },
    { k: "bodice", name: "Back neck to waist", how: "From the knobbly bone at the base of the neck, straight down the spine to the waist. Tie a string or elastic around the waist to find it.", dress: "From the back neckline straight down to the waist seam.", fit: [-0.75, 0.75], length: true },
    { k: "shoulders", name: "Shoulder width", how: "Across the back, from where one sleeve would join to the other, or just below the shoulder blades.", dress: "Across the back, from one sleeve seam to the other.", fit: [-0.75, 0.75] },
    { k: "sleeve", name: "Sleeve length", how: "From the top of the shoulder, where a sleeve joins, down to about a third of the way down the back of the hand.", dress: "From the shoulder seam to the end of the cuff." },
    { k: "skirt", name: "Skirt length", how: "From the waist down to where the dancer wants the hem, at the front.", dress: "From the waist seam to the hem, at the front." },
    { k: "front_length", name: "Front length", how: "From the base of the neck at the front, down to where the hem should be.", dress: "From the base of the neck at the front, down to the hem." }
  ];
  const IN = 2.54;

  // Words that often come up in scams. Seeing one isn't proof, but it's worth a second look.
  const RED_FLAGS = [
    [/\bzelle\b/i, "Zelle"], [/\bvenmo\b/i, "Venmo"], [/cash\s*app/i, "Cash App"], [/friends?\s*(and|&|n)\s*family/i, "Friends & Family"],
    [/western\s*union|money\s*gram|moneygram|wire\s*transfer/i, "money transfer"], [/gift\s*card/i, "gift cards"],
    [/\bcheque\b|\bcheck\b.*\b(more|extra|over)\b|cashier'?s?\s*check|money\s*order/i, "a cheque or money order"],
    [/\bshipping\s*agent\b|\bmy\s*agent\b|\bcourier\s*will\s*(collect|pick)/i, "a shipping agent"],
    [/\bcrypto|bitcoin|usdt\b/i, "crypto"], [/whats\s*app|telegram|text\s*me\s*at|\+?\d[\d\s().-]{8,}\d/i, "moving off the app"],
    [/@[a-z0-9-]+\.[a-z]{2,}/i, "an email address"], [/bank\s*(transfer|details|account)|\biban\b|routing\s*number/i, "bank transfer"]
  ];
  const redFlags = (text) => RED_FLAGS.filter(([re]) => re.test(text || "")).map(([, n]) => n);

  const ls = {
    get(k) { try { return localStorage.getItem(k); } catch (e) { return null; } },
    set(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, v); } catch (e) { /* private mode */ } }
  };

  window.PID_MARKET = function (A) {
    const { ext, esc, toast, rerender, fmtDate } = A;
    const acct = A.acct;
    if (!acct) return;
    const sb = acct.sb;
    const S = () => A.S();
    const myId = () => (acct.user() || {}).id;
    const BUCKET = "dress-photos";
    const ID_BUCKET = "verify-ids";

    const M = {
      me: null, feed: null, listings: {}, mine: null, inbox: null, threads: {}, admin: null,
      cat: "all", sort: "new", maxPrice: "", onlyFits: false, onlyPV: false, err: "", busy: false,
      draft: null,        // listing being written: { id, photos: [{path}|{blob,url}], proof, ... }
      sellerForm: null
    };
    const unit = () => ls.get("pid.market.unit") === "cm" ? "cm" : "in";
    const myCountry = () => ls.get("pid.market.country") || "";
    const fits = () => (S().fit = S().fit || {});
    const fitDancer = () => {
      const st = S(); const id = ls.get("pid.market.dancer");
      return st.dancers.find((d) => d.id === id) || st.dancers.find((d) => fits()[d.id]) || st.dancers[0] || null;
    };

    // ---------- small pieces ----------
    const page = (title, html, after, back) => ({ title, tab: "home", back: back !== false, html, after: () => { hydrate(); if (after) after(); } });
    const loading = (title) => page(title, `<div class="empty"><span class="spinner" aria-hidden="true"></span><p>Loading…</p></div>`);
    const errPage = (title) => page(title, `<div class="banner">${esc(M.err)}<button class="btn sm" data-m="retry">Try again</button></div>`);
    const money = (n, cur) => { try { return new Intl.NumberFormat(undefined, { style: "currency", currency: cur, maximumFractionDigits: Number(n) % 1 ? 2 : 0 }).format(n); } catch (e) { return cur + " " + n; } };
    const len = (inches) => {
      if (inches == null || inches === "") return "";
      const i = Number(inches), c = Math.round(i * IN);
      return unit() === "cm" ? `${c} cm (${+i.toFixed(1)} in)` : `${+i.toFixed(1)} in (${c} cm)`;
    };
    const inputVal = (inches) => (inches == null || inches === "" ? "" : unit() === "cm" ? String(Math.round(Number(inches) * IN * 2) / 2) : String(+Number(inches).toFixed(1)));
    const toInches = (v) => { const x = parseFloat(String(v || "").replace(",", ".")); if (!(x > 0)) return null; return Math.round((unit() === "cm" ? x / IN : x) * 10) / 10; };
    const ago = (iso) => {
      const s = (Date.now() - new Date(iso).getTime()) / 1000;
      if (s < 60) return "just now"; if (s < 3600) return Math.floor(s / 60) + " min ago";
      if (s < 86400) return Math.floor(s / 3600) + " h ago"; if (s < 7 * 86400) return Math.floor(s / 86400) + " d ago";
      return new Date(iso).toLocaleDateString(undefined, { day: "numeric", month: "short" });
    };
    const monthYear = (iso) => new Date(iso).toLocaleDateString(undefined, { month: "short", year: "numeric" });
    const daysLeft = (iso) => Math.max(0, Math.ceil((new Date(iso).getTime() - Date.now()) / 86400000));
    const uuid = () => (crypto.randomUUID ? crypto.randomUUID() : "10000000-1000-4000-8000-100000000000".replace(/[018]/g, (c) => (c ^ (crypto.getRandomValues(new Uint8Array(1))[0] & (15 >> (c / 4)))).toString(16)));
    const unitSwitch = () => `<div class="pill-tabs mk-units" role="group" aria-label="Units"><button type="button" data-m="unit" data-u="in" class="${unit() === "in" ? "on" : ""}">Inches</button><button type="button" data-m="unit" data-u="cm" class="${unit() === "cm" ? "on" : ""}">Centimetres</button></div>`;
    function call(promise) { return promise.then(({ data, error }) => { if (error) throw error; return data; }); }
    // Starts a load once. If it fails, the page shows the error with "Try again" instead of
    // starting the same load again on every redraw (that used to spin on "Loading…" forever).
    function loadThen(key, start) {
      if (M.busy === key) return;
      if (M.failed === key + location.hash) return;
      M.busy = key; M.err = ""; M.failed = "";
      const hash = location.hash;
      Promise.resolve().then(start).then(() => { M.busy = false; rerender(); }, (err) => {
        M.busy = false; console.warn(err);
        M.failed = key + hash;
        M.err = (err && err.message && !/fetch|network/i.test(err.message)) ? err.message : "Couldn't reach the marketplace. Check your connection and try again.";
        rerender();
      });
    }

    // ---------- photos (private bucket, short-lived links) ----------
    const urls = {};
    function hydrate() {
      const imgs = [...document.querySelectorAll("img[data-mpath]")];
      const need = [...new Set(imgs.map((i) => i.dataset.mpath).filter((p) => !urls[p]))];
      const fill = () => imgs.forEach((i) => { const u = urls[i.dataset.mpath]; if (u && i.src !== u) i.src = u; });
      fill();
      if (!need.length || !sb) return;
      sb.storage.from(BUCKET).createSignedUrls(need, 3600).then(({ data }) => {
        (data || []).forEach((x) => { if (x.signedUrl) urls[x.path] = x.signedUrl; });
        fill();
      }).catch((e) => console.warn(e));
    }
    // Photo IDs for Pocket Verified: a separate private bucket only the family and the team can open.
    function hydrateIds() {
      document.querySelectorAll("img[data-idpath]").forEach((i) => {
        if (i.src) return;
        sb.storage.from(ID_BUCKET).createSignedUrl(i.dataset.idpath, 600).then(({ data }) => { if (data && data.signedUrl) { i.src = data.signedUrl; i.closest("a") && (i.closest("a").href = data.signedUrl); } }).catch((e) => console.warn(e));
      });
    }
    const img = (path, cls, alt) => path ? `<img class="${cls || ""}" data-mpath="${esc(path)}" alt="${esc(alt || "")}" loading="lazy">` : `<span class="${cls || ""} mk-noimg">👗</span>`;

    // Phone photos are big and can hold the location. Re-drawing them makes them small and strips that.
    async function shrink(file, max) {
      const bmp = await createImageBitmap(file).catch(() => null);
      let w, h, src;
      if (bmp) { w = bmp.width; h = bmp.height; src = bmp; }
      else {
        src = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = URL.createObjectURL(file); });
        w = src.naturalWidth; h = src.naturalHeight;
      }
      const k = Math.min(1, (max || 1600) / Math.max(w, h));
      const c = document.createElement("canvas"); c.width = Math.round(w * k); c.height = Math.round(h * k);
      c.getContext("2d").drawImage(src, 0, 0, c.width, c.height);
      return new Promise((res) => c.toBlob(res, "image/jpeg", 0.82));
    }

    // ---------- loading ----------
    const loadMe = () => call(sb.rpc("market_me")).then((d) => { M.me = d || {}; });
    const loadFeed = () => Promise.all([loadMe(), call(sb.rpc("market_feed")).then((d) => { M.feed = d || []; M.feed.forEach((l) => { M.listings[l.id] = l; }); M.feedAt = Date.now(); })]);
    const loadListing = (id) => call(sb.rpc("market_listing", { lid: id })).then((d) => { M.listings[id] = d || { missing: true }; M.listings[id].full = true; });
    const loadMine = () => Promise.all([loadMe(), call(sb.rpc("market_my_listings")).then((d) => { M.mine = d || []; })]);
    const loadInbox = () => Promise.all([loadMe(), call(sb.rpc("market_inbox")).then((d) => { M.inbox = d || []; })]);
    const loadThread = (id) => call(sb.rpc("market_thread", { tid: id })).then((d) => { M.threads[id] = d || { missing: true }; M.threads[id].at = Date.now(); });
    const loadAdmin = () => Promise.all([loadMe(), call(sb.rpc("market_admin_queue")).then((d) => { M.admin = d; })]);

    // ---------- the fit check ----------
    // Compares the dancer's measurements with the dress's, using let-outs and let-downs.
    function fitCheck(l, body) {
      if (!body) return null;
      const rows = [];
      MEASURES.filter((m) => m.fit).forEach((m) => {
        const b = Number(body[m.k]), d = Number(l[m.k]);
        if (!(b > 0) || !(d > 0)) return;
        const diff = d - b, [lo, hi] = m.fit;
        const spare = m.width ? Number(l.let_out) || 0 : m.length ? Number(l.let_down) || 0 : 0;
        let v;
        if (diff >= lo && diff <= hi) v = "good";
        else if (diff < lo && diff + spare >= lo) v = "alter";
        else if (diff < lo - 1 || diff > hi + 2) v = diff < lo ? "small" : "big";
        else v = "close";
        rows.push({ m, b, d, diff, v });
      });
      if (rows.length < 2) return { rows, overall: "unknown" };
      const vs = rows.map((r) => r.v);
      const overall = vs.includes("small") ? "small" : vs.includes("big") ? "big" : vs.includes("close") ? "close" : vs.includes("alter") ? "alter" : "good";
      return { rows, overall };
    }
    const FIT_LABEL = { good: ["✓ Likely fits", "fit-good"], alter: ["Fits with letting out", "fit-close"], close: ["Close: check with seller", "fit-close"], small: ["Probably too small", "fit-no"], big: ["Probably too big", "fit-no"] };
    const fitChip = (f) => (f && FIT_LABEL[f.overall] ? `<span class="chip ${FIT_LABEL[f.overall][1]}">${FIT_LABEL[f.overall][0]}</span>` : "");
    const bodyFor = () => { const d = fitDancer(); return d ? fits()[d.id] || null : null; };

    // ---------- seller badges ----------
    function sellerBadges(s, full) {
      if (!s) return "";
      const b = [];
      if (s.pocket_verified) b.push(`<span class="chip mk-pv">🛡️ Pocket Verified</span>`);
      b.push(`<span class="chip">✓ Dance family</span>`);
      if (s.school_verified) b.push(`<span class="chip">🎓 Teacher confirmed</span>`);
      else if (s.school_official) b.push(`<span class="chip grey">🏫 School on official list</span>`);
      if (s.reviews) b.push(`<span class="chip gold">★ ${esc(s.stars)} (${esc(s.reviews)})</span>`);
      if (full && s.sold) b.push(`<span class="chip grey">${esc(s.sold)} sold</span>`);
      return `<div class="chips">${b.join("")}</div>`;
    }
    function sellerCard(s, reviews) {
      return `<div class="card">
        <div class="row" style="align-items:flex-start"><span class="judge-avatar" aria-hidden="true">${esc((s.first_name || "?").slice(0, 1).toUpperCase())}</span>
          <div style="flex:1;min-width:0"><strong>${esc(s.first_name)}</strong>
            <span class="small muted" style="display:block">${esc(s.school)}${s.school_town ? ", " + esc(s.school_town) : ""}</span>
            <span class="small muted" style="display:block">${esc([s.region, s.country].filter(Boolean).join(", "))} · on Pocket since ${esc(monthYear(s.since))}</span></div></div>
        ${sellerBadges(s, true)}
        <details class="small" style="margin-top:8px"><summary style="cursor:pointer;font-weight:700">What the badges mean</summary>
          <ul style="margin:6px 0 0;padding-left:18px;line-height:1.6">
            ${s.pocket_verified ? `<li><strong>Pocket Verified:</strong> a paid check where our team confirmed by hand this parent's photo ID, this family's results from at least 2 feiseanna, and, with the teacher, their dancer's place at ${esc(s.school)}.</li>` : ""}
            <li><strong>Dance family:</strong> signed in, with a dancer at ${esc(s.school)}, and results from ${esc(s.feis_count)} ${s.feis_count === 1 ? "feis" : "feiseanna"} saved in Pocket.</li>
            ${s.school_verified ? `<li><strong>Teacher confirmed:</strong> the school's teacher, checked by our team, can see this family's dancer in Pocket.</li>` : ""}
            ${s.school_official ? `<li><strong>School on official list:</strong> the school is on its dance organization's public list.</li>` : ""}
            <li>Badges tell you about the family, not the dress. They aren't a promise about the sale, so still follow the safety steps below.</li>
          </ul></details>
        ${reviews && reviews.length ? `<h3 style="margin:12px 0 4px">Reviews</h3>${reviews.map((r) => `<p class="small" style="margin:6px 0"><span class="mk-stars">${"★".repeat(r.stars)}${"☆".repeat(5 - r.stars)}</span> ${esc(r.body || "")} <span class="muted">· ${esc(monthYear(r.created_at))}</span></p>`).join("")}` : ""}
      </div>`;
    }

    // ---------- browse ----------
    function marketTop() {
      const me = M.me || {}, seller = me.seller;
      return `<section class="hero mk-hero">
          <h2>Dress marketplace</h2>
          <p>Solo dresses and costumes from verified Irish dance families. Every seller has a dancer at a real school and feis results in Pocket.</p>
        </section>
        <div class="mk-actions">
          <a class="btn" href="#/market/${seller && seller.status === "approved" ? "new" : "sell"}">＋ Sell a dress</a>
          <a class="btn ghost" href="#/market/inbox">💬 Messages${me.unread ? ` <span class="mk-dot">${esc(me.unread)}</span>` : ""}</a>
          ${seller && seller.status === "approved" ? `<a class="btn ghost" href="#/market/mine">👗 My dresses</a>` : ""}
          ${me.admin ? `<a class="btn ghost" href="#/market/admin">🛡️ Checks</a>` : ""}
        </div>`;
    }

    function fitBox() {
      const dn = fitDancer(), body = bodyFor();
      if (!dn) return `<a class="card group-link" href="#/market/fit"><strong>📏 Will it fit?</strong><span class="small muted" style="display:block">Add your dancer's measurements to see which dresses might fit.</span></a>`;
      const have = body ? MEASURES.filter((m) => body[m.k]).map((m) => `${m.name.toLowerCase()} ${len(body[m.k])}`) : [];
      return `<div class="card mk-fitbox">
        <div class="row between"><strong>📏 Will it fit ${esc(dn.name)}?</strong><a class="btn plain sm" href="#/market/fit">${body ? "Edit" : "Add measurements"}</a></div>
        ${body && have.length ? `<p class="small muted" style="margin:4px 0 0">${esc(have.slice(0, 4).join(" · "))}</p>
          <label class="toggle" style="margin:8px 0 0"><input type="checkbox" data-m="onlyfits" ${M.onlyFits ? "checked" : ""}> <span>Only show dresses that might fit</span></label>`
          : `<p class="small muted" style="margin:4px 0 0">Add ${esc(dn.name)}'s measurements and each dress shows whether it's likely to fit.</p>`}
      </div>`;
    }

    function listingRow(l, body) {
      const f = fitCheck(l, body);
      const sizes = [["Chest", l.chest], ["Waist", l.waist], ["Neck to waist", l.bodice]].filter((x) => x[1]).map((x) => `${x[0]} ${len(x[1]).replace(/ \(.*\)/, "")}`).join(" · ");
      return `<a class="card mk-row" href="#/market/l/${esc(l.id)}">
        ${img(l.photos && l.photos[0], "mk-thumb")}
        <div class="mk-row-body">
          <div class="row between" style="align-items:flex-start"><strong class="mk-title">${esc(l.title)}</strong><strong class="mk-price">${esc(money(l.price, l.currency))}</strong></div>
          <span class="small muted" style="display:block">${esc([l.designer, nameOf(CONDITIONS, l.condition), l.age_guide].filter(Boolean).join(" · "))}</span>
          ${sizes ? `<span class="small" style="display:block">${esc(sizes)}</span>` : ""}
          <span class="small muted" style="display:block">📍 ${esc(l.ships_from)} · ${esc(l.seller.first_name)}, ${esc(l.seller.school)}${l.seller.pocket_verified ? " 🛡️" : l.seller.school_verified ? " 🎓" : ""}</span>
          <div class="chips">${fitChip(f)}${l.ships_abroad ? "" : `<span class="chip grey">${esc(l.ships_from)} only</span>`}</div>
        </div></a>`;
    }

    function browse() {
      if (!M.feed || Date.now() - (M.feedAt || 0) > 120000) {
        loadThen("feed", () => loadFeed());
        if (!M.feed) return M.err ? errPage("Dress marketplace") : loading("Dress marketplace");
      }
      const body = bodyFor(), country = myCountry(), max = parseFloat(M.maxPrice);
      let list = M.feed.filter((l) => !l.mine);
      if (M.cat !== "all") list = list.filter((l) => l.category === M.cat);
      if (country) list = list.filter((l) => l.ships_abroad || customsArea(l.ships_from) === customsArea(country));
      if (max > 0) list = list.filter((l) => Number(l.price) <= max);
      if (M.onlyPV) list = list.filter((l) => l.seller.pocket_verified);
      if (M.onlyFits && body) list = list.filter((l) => { const f = fitCheck(l, body); return f && ["good", "alter", "close"].includes(f.overall); });
      if (M.sort === "low") list.sort((a, b) => a.price - b.price);
      else if (M.sort === "high") list.sort((a, b) => b.price - a.price);
      else if (M.sort === "fit" && body) {
        const rank = { good: 0, alter: 1, close: 2, unknown: 3, big: 4, small: 5 };
        list.sort((a, b) => rank[(fitCheck(a, body) || {}).overall || "unknown"] - rank[(fitCheck(b, body) || {}).overall || "unknown"]);
      }
      const mineCount = M.feed.filter((l) => l.mine).length;
      return page("Dress marketplace", `
        ${marketTop()}
        ${fitBox()}
        <div class="pill-tabs" style="margin-top:12px">${[{ id: "all", name: "All" }, { id: "solo", name: "Solo dresses" }, { id: "boys", name: "Boys' costumes" }, { id: "other", name: "Other" }].map((c) => `<button data-m="cat" data-c="${c.id}" class="${M.cat === c.id ? "on" : ""}">${esc(c.name)}</button>`).join("")}</div>
        <div class="mk-filters">
          <label class="field"><span>Ships to</span><select data-m="country"><option value="">Anywhere</option>${COUNTRIES.filter((c) => c !== "Other").map((c) => `<option ${c === country ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
          <label class="field"><span>Max price</span><input data-m="max" inputmode="decimal" value="${esc(M.maxPrice)}" placeholder="Any"></label>
          <label class="field"><span>Sort</span><select data-m="sort"><option value="new">Newest</option><option value="low" ${M.sort === "low" ? "selected" : ""}>Price: low to high</option><option value="high" ${M.sort === "high" ? "selected" : ""}>Price: high to low</option>${body ? `<option value="fit" ${M.sort === "fit" ? "selected" : ""}>Best fit</option>` : ""}</select></label>
        </div>
        <label class="toggle" style="margin:2px 4px 6px"><input type="checkbox" data-m="onlypv" ${M.onlyPV ? "checked" : ""}> <span>🛡️ Only Pocket Verified sellers</span></label>
        <p class="small muted" style="margin:4px 4px 8px">${list.length} ${list.length === 1 ? "dress" : "dresses"}${mineCount ? ` · plus ${mineCount} of yours (<a href="#/market/mine">see them</a>)` : ""}</p>
        ${list.length ? list.map((l) => listingRow(l, body)).join("") : `<div class="empty"><div class="big">👗</div>No dresses match yet. Try fewer filters, or check back soon: new dresses are added all the time.</div>`}
        <div class="grid" style="margin-top:16px">
          <a class="tile" href="#/market/measure"><span class="ico">📏</span><strong>How to measure</strong><span>Your dancer, or a dress you're selling</span></a>
          <a class="tile" href="#/market/safety"><span class="ico">🛡️</span><strong>Buy and sell safely</strong><span>How to pay, and scams to watch for</span></a>
        </div>
        <p class="small muted center" style="margin-top:14px">Pocket lists dresses and lets families talk. The sale is between you and the other family. <a href="#/terms">Marketplace terms</a></p>`);
    }

    // ---------- one listing ----------
    function measureTable(l) {
      const rows = MEASURES.filter((m) => l[m.k]).map((m) => `<dt>${esc(m.name)}</dt><dd>${esc(len(l[m.k]))}</dd>`).join("");
      const lo = Number(l.let_out_times) || 0, ld = Number(l.let_down_times) || 0;
      const lets = `<dt>Let out</dt><dd>${lo ? `${lo} ${lo === 1 ? "time" : "times"}` : "Never"} · ${l.let_out ? `${esc(len(l.let_out))} left` : "none left"}</dd>
        <dt>Let down</dt><dd>${ld ? `${ld} ${ld === 1 ? "time" : "times"}` : "Never"} · ${l.let_down ? `${esc(len(l.let_down))} left` : "none left"}</dd>`;
      return `<div class="card"><div class="row between"><h3 style="margin:0">Measurements</h3>${unitSwitch()}</div>
        <dl class="facts">${rows || `<dt>Sizes</dt><dd class="muted">Not given. Ask the seller.</dd>`}${lets}</dl>
        <p class="small muted" style="margin:8px 0 0">Measured on the dress by the seller. <a href="#/market/measure">How to measure</a></p></div>`;
    }

    function fitCard(l) {
      const dn = fitDancer(), body = bodyFor();
      if (!dn) return "";
      if (!body) return `<a class="card group-link" href="#/market/fit"><strong>📏 Will it fit ${esc(dn.name)}?</strong><span class="small muted" style="display:block">Add ${esc(dn.name)}'s measurements to compare.</span></a>`;
      const f = fitCheck(l, body);
      if (!f || f.overall === "unknown") return `<div class="card small muted">📏 Not enough measurements to compare with ${esc(dn.name)}'s. Ask the seller for chest, waist and back neck to waist.</div>`;
      const say = { good: "about right", alter: "a bit small, but there's enough to let out", close: "close, ask the seller", small: "too small", big: "too big" };
      return `<div class="card"><div class="row between"><h3 style="margin:0">Will it fit ${esc(dn.name)}?</h3>${fitChip(f)}</div>
        <dl class="facts">${f.rows.map((r) => `<dt>${esc(r.m.name)}</dt><dd>Dress ${esc(len(r.d).replace(/ \(.*\)/, ""))}, ${esc(dn.name)} ${esc(len(r.b).replace(/ \(.*\)/, ""))}: ${say[r.v]}</dd>`).join("")}</dl>
        <p class="small muted" style="margin:8px 0 0">A rough guide only. A dress should be a little bigger than the dancer around the chest and waist. Ask your teacher or dressmaker before you buy.</p></div>`;
    }

    // ---------- See it on your dancer (avatar try-on) ----------
    // Puts this dress, in the seller's colours and at its measured size, on the dancer's cartoon avatar,
    // with the fit check drawn on. A paid Pocket Plus extra later; free while we test it.
    function tryOnCard(l) {
      const AV = window.PID_AVATAR; if (!AV || !AV.draw) return "";
      const dn = fitDancer(); if (!dn) return "";
      const look = AV.lookOf(l), body = Object.assign({}, bodyFor() || {}, dn.avatar && dn.avatar.height ? { height: dn.avatar.height } : {});
      const f = bodyFor() ? fitCheck(l, bodyFor()) : null;
      const say = { good: "fits", alter: "let out", close: "check", small: "too small", big: "too big" };
      const legend = f && f.rows.length ? `<ul class="av-legend">${f.rows.map((r) => `<li class="v-${r.v}"><span></span>${esc(r.m.name)}: ${say[r.v]}</li>`).join("")}</ul>` : "";
      const art = AV.draw(dn.avatar, { uid: "try", body, dress: look, dressMeasure: l, fit: f, label: `${dn.name}'s avatar wearing this dress` });
      return `<div class="card av-try">
        <div class="row between"><h3 style="margin:0">👗 See it on ${esc(dn.name)}</h3><span class="chip av-plus">Pocket Plus</span></div>
        <div class="av-try-row"><div class="av-try-art">${art}</div>
          <div class="av-try-side">${f ? fitChip(f) : ""}${legend}
            ${!dn.avatar ? `<p class="small" style="margin:8px 0 0"><a href="#/avatar/${esc(dn.id)}">Make ${esc(dn.name)}'s avatar</a> so it looks like them.</p>` : ""}
            ${!bodyFor() ? `<p class="small" style="margin:8px 0 0"><a href="#/market/fit">Add ${esc(dn.name)}'s measurements</a> to see the dress at its real size.</p>` : ""}</div></div>
        <p class="small muted" style="margin:8px 0 0">${look.guessed ? "Colours guessed from the listing. " : ""}A cartoon guide, not a photo: the real dress will look different. Free while we test it.</p></div>`;
    }

    function safetyBox(l) {
      const country = myCountry();
      const abroad = country && customsArea(country) !== customsArea(l.ships_from);
      return `<div class="card mk-safe">
        <h3 style="margin-top:0">🛡️ Before you pay</h3>
        <ol class="small" style="margin:0;padding-left:20px;line-height:1.6">
          <li><strong>Ask your teacher.</strong> Many schools have rules about dress colours and styles.</li>
          <li><strong>Check the measurements</strong> against your dancer, and ask for anything missing.</li>
          <li><strong>Ask for a video call</strong> or a new photo with today's date, to see the dress is real and as described.</li>
          <li><strong>Pay with PayPal Goods &amp; Services or a credit card</strong>, which can get your money back if something goes wrong. <strong>Never</strong> use Zelle, Venmo, Cash App, PayPal Friends &amp; Family, bank transfer, gift cards or money transfer.</li>
          <li><strong>Keep talking in the app</strong>, so there's a record if you need to report a problem.</li>
          <li><strong>Ask for tracked, insured shipping.</strong></li>
        </ol>
        ${abroad ? `<p class="small" style="margin:10px 0 0">🌍 <strong>This dress is in ${esc(l.ships_from)}.</strong> You may have to pay import duty and tax when it arrives in ${esc(country)}, and shipping can take longer. Ask the seller how they'll mark the parcel.</p>` : ""}
        <p class="small" style="margin:8px 0 0"><a href="#/market/safety">More about buying safely</a></p></div>`;
    }

    function listing(id) {
      const l = M.listings[id];
      if (!l || !l.full) { loadThen("l" + id, () => loadListing(id)); if (!l) return M.err ? errPage("Dress") : loading("Dress"); }
      if (l.missing) return page("Dress", `<div class="empty"><div class="big">👗</div>This dress isn't listed any more. It may have sold.<br><a href="#/market">Back to the marketplace</a></div>`);
      const status = l.status !== "active" ? { sold: "Sold", removed: "Taken down", hidden: "Hidden while we check it" }[l.status] : new Date(l.expires_at) < new Date() ? "Listing ended" : "";
      const photos = (l.photos || []).map((p, i) => `<figure>${img(p, "", `Photo ${i + 1}`)}</figure>`).join("")
        + `<figure class="mk-proof">${img(l.proof_photo, "", "Dated photo from the seller")}<figcaption>📝 Taken for this listing, with "Pocket" and the date</figcaption></figure>`;
      let actions = "";
      if (l.mine) {
        const buyers = l.buyers || [];
        actions = `<div class="card">
          <h3 style="margin-top:0">Your listing</h3>
          ${l.status === "active" ? `<p class="small muted" style="margin-top:0">${new Date(l.expires_at) < new Date() ? "This listing has ended. Renew it to show it again." : `Showing for ${daysLeft(l.expires_at)} more days. Renew it any time to keep it up.`}</p>` : ""}
          <div class="stack">
            ${l.status === "active" || l.status === "sold" ? `<button class="btn ghost block" data-m="renew" data-id="${esc(l.id)}">${l.status === "sold" ? "Not sold after all: list it again" : "Renew for 60 days"}</button>` : ""}
            ${l.status === "active" ? `<a class="btn ghost block" href="#/market/edit/${esc(l.id)}">Edit</a>
              <details class="card" style="margin:0"><summary style="cursor:pointer;font-weight:700">Mark as sold</summary>
                <p class="small muted">Who bought it? Choosing them lets them leave you a review.</p>
                ${buyers.map((b) => `<button class="btn ghost block" style="margin-top:6px" data-m="sold" data-id="${esc(l.id)}" data-buyer="${esc(b.user_id)}">${esc(b.name)}</button>`).join("")}
                <button class="btn plain block" data-m="sold" data-id="${esc(l.id)}">Someone else, or sold outside Pocket</button>
              </details>
              <button class="btn plain block" data-m="remove" data-id="${esc(l.id)}">Take it down</button>` : ""}
          </div></div>`;
      } else if (l.status === "active") {
        actions = `<button class="btn block mk-cta" data-m="message" data-id="${esc(l.id)}">${l.my_thread ? "💬 Open your conversation" : "💬 Message " + esc(l.seller.first_name)}</button>`;
      } else if (l.my_thread) actions = `<a class="btn ghost block" href="#/market/chat/${esc(l.my_thread)}">💬 Open your conversation</a>`;
      if (l.sold_to_me) {
        actions += l.my_review ? `<div class="card small">You reviewed this sale: <span class="mk-stars">${"★".repeat(l.my_review.stars)}</span> <a href="#/market/review/${esc(l.id)}">Change</a></div>`
          : `<a class="btn block" href="#/market/review/${esc(l.id)}">⭐ Review your purchase</a>`;
      }
      return page("Dress", `
        ${status ? `<div class="banner">${esc(status)}</div>` : ""}
        <div class="mk-photos">${photos}</div>
        <div class="card">
          <div class="row between" style="align-items:flex-start"><h2 style="margin:0">${esc(l.title)}</h2><strong class="mk-price big">${esc(money(l.price, l.currency))}</strong></div>
          <div class="chips">${[nameOf(CATS, l.category), nameOf(CONDITIONS, l.condition), l.age_guide].filter(Boolean).map((c) => `<span class="chip grey">${esc(c)}</span>`).join("")}</div>
          <dl class="facts">
            ${l.designer ? `<dt>Dressmaker</dt><dd>${esc(l.designer)}</dd>` : ""}
            ${l.colours ? `<dt>Colours</dt><dd>${esc(l.colours)}</dd>` : ""}
            ${l.includes ? `<dt>Comes with</dt><dd>${esc(l.includes)}</dd>` : ""}
            <dt>Shipping</dt><dd>From ${esc(l.ships_from)} · ${esc(nameOf(SHIPPING, l.shipping))}${l.shipping !== "pickup" ? (l.ships_abroad ? " · ships abroad" : ` · ${esc(l.ships_from)} only`) : ""}</dd>
            <dt>Returns</dt><dd>${esc(nameOf(RETURNS, l.returns))}</dd>
            <dt>Listed</dt><dd>${esc(fmtDate(l.created_at.slice(0, 10)))}${l.updated_at && l.updated_at.slice(0, 10) !== l.created_at.slice(0, 10) ? ` · updated ${esc(fmtDate(l.updated_at.slice(0, 10)))}` : ""}</dd>
          </dl>
          ${l.description ? `<p style="white-space:pre-line;margin:10px 0 0">${esc(l.description)}</p>` : ""}
        </div>
        ${actions}
        ${l.mine ? "" : tryOnCard(l)}
        ${l.mine ? "" : fitCard(l)}
        ${measureTable(l)}
        <h2 style="margin:18px 4px 6px">Seller</h2>
        ${sellerCard(l.seller, l.reviews)}
        ${l.mine ? "" : safetyBox(l)}
        ${l.mine ? "" : `<button class="btn plain block" data-m="report" data-id="${esc(l.id)}">🚩 Report this listing</button>`}`);
    }

    // ---------- the dancer's measurements (for the fit check) ----------
    function fitForm() {
      const st = S(); const dn = fitDancer();
      if (!dn) return page("Will it fit?", `<div class="empty">Add your dancer first, then their measurements.<br><a class="btn" href="#/dancer/new" style="margin-top:10px">Add a dancer</a></div>`);
      const body = fits()[dn.id] || {};
      return page("Will it fit?", `
        <form class="card" data-mform="fit" data-dancer="${esc(dn.id)}">
          ${st.dancers.length > 1 ? `<label class="field"><span>Dancer</span><select data-m="fitdancer">${st.dancers.map((d) => `<option value="${esc(d.id)}" ${d.id === dn.id ? "selected" : ""}>${esc(d.name)}</option>`).join("")}</select></label>` : ""}
          <div class="row between"><h3 style="margin:0">${esc(dn.name)}'s measurements</h3>${unitSwitch()}</div>
          <p class="small muted" style="margin:6px 0 0">Measure over a leotard or close-fitting top, with a soft tape. Chest, waist and back neck to waist matter most. <a href="#/market/measure">How to measure</a></p>
          <div class="two">${MEASURES.map((m) => `<label class="field"><span>${esc(m.name)} (${unit()})</span><input name="${m.k}" inputmode="decimal" value="${esc(inputVal(body[m.k]))}"></label>`).join("")}</div>
          <button class="btn block">Save</button>
          <p class="small muted" style="margin:8px 0 0">Saved only on this phone. Never shared with sellers.</p>
        </form>`);
    }

    // ---------- how to measure ----------
    function measureGuide() {
      return page("How to measure", `
        <section class="hero"><h2>How to measure</h2><p>Good measurements are the difference between a dress that fits and one that doesn't. Use them to check a dress for your dancer, or to list one you're selling.</p></section>
        ${unitSwitch()}
        <div class="card small"><h3 style="margin-top:0">Before you start</h3>
          <ul style="margin:0;padding-left:18px;line-height:1.6">
            <li>Use a soft, bendy tape measure. Centimetres are more precise, and the app converts for you.</li>
            <li>Your dancer stands up straight and relaxed, arms down, not slouching or holding their breath.</li>
            <li>Measure over a leotard or close-fitting top.</li>
            <li>Measure twice. If the two don't match, measure a third time. Better still, have someone else check.</li>
          </ul></div>
        <h2 style="margin:18px 4px 6px">The measurements</h2>
        ${MEASURES.map((m, i) => `<div class="card mk-measure"><span class="mk-num">${i + 1}</span><div>
          <h3 style="margin:0">${esc(m.name)}</h3>
          <p class="small" style="margin:4px 0 0"><strong>Dancer:</strong> ${esc(m.how)}</p>
          <p class="small" style="margin:4px 0 0"><strong>Dress:</strong> ${esc(m.dress)}</p></div></div>`).join("")}
        <h2 style="margin:18px 4px 6px">Let-outs and let-downs</h2>
        <div class="card small">
          <p style="margin-top:0"><strong>Let-out:</strong> spare fabric left inside the seams, by the zip or at the shoulders, so a dressmaker can make the dress wider as a dancer grows. Measure how much is left, and add it up if there's some in more than one place.</p>
          <p><strong>Let-down:</strong> spare fabric at the bottom of the bodice and the top of the skirt, so the dress can be made longer. Measure both and add them together.</p>
          <p style="margin-bottom:0">Each time a dress is let out or down, some spare is used up. Sellers say how many times it's been done and how much is left, so you know how long it could last.</p></div>
        <h2 style="margin:18px 4px 6px">For sellers</h2>
        <div class="card small"><ul style="margin:0;padding-left:18px;line-height:1.6">
          <li>Lay the dress flat and zipped. Measure all the way around for chest and waist, not just across the front.</li>
          <li>Measure the dress itself, not the dancer who wore it.</li>
          <li>Leave a measurement blank rather than guess.</li>
        </ul></div>
        <p class="small muted" style="margin:12px 4px">Ordering a new dress? Dressmakers often have their own form, and some ask for a photo of each measurement being taken.</p>
        <div class="stack"><a class="btn block" href="#/market/fit">Save my dancer's measurements</a><a class="btn ghost block" href="#/market">Back to the marketplace</a></div>`);
    }

    // ---------- safety guide ----------
    function safety() {
      return page("Buy and sell safely", `
        <section class="hero"><h2>Buy and sell safely</h2><p>Most dress sales go smoothly. These steps help keep it that way.</p></section>
        <div class="card small"><h3 style="margin-top:0">How Pocket helps</h3><ul style="margin:0;padding-left:18px;line-height:1.6">
          <li>Every seller is a signed-in parent or guardian with a dancer at a real school and results from at least one feis in Pocket.</li>
          <li>Each listing has a fresh photo with "Pocket" and the date written on a note, so photos can't be copied from somewhere else.</li>
          <li>You talk in the app, so nobody needs your email or phone number.</li>
          <li>Listings end after 60 days unless the seller renews them.</li>
          <li>Reports come straight to our team. A listing reported by 3 families is hidden until we check it.</li>
        </ul></div>
        <div class="card small"><h3 style="margin-top:0">Paying</h3>
          <p style="margin-top:0">Pocket doesn't handle payments. Pay the seller directly, with a method that protects you:</p>
          <ul style="padding-left:18px;line-height:1.6">
            <li>✅ <strong>PayPal Goods &amp; Services</strong> (it has buyer protection; the seller pays a small fee, so some ask the buyer to cover it)</li>
            <li>✅ <strong>A credit card</strong>, for example through a payment link</li>
            <li>❌ Zelle, Venmo, Cash App, PayPal Friends &amp; Family, bank transfer, gift cards, crypto, Western Union or MoneyGram. Once sent, that money can't be got back.</li>
          </ul></div>
        <div class="card small"><h3 style="margin-top:0">Red flags</h3><ul style="margin:0;padding-left:18px;line-height:1.6">
          <li>A buyer who sends a cheque for more than the price and asks for the difference back. The cheque bounces weeks later.</li>
          <li>Someone who wants a "shipping agent" or courier to collect the dress.</li>
          <li>A buyer who doesn't ask a single question about the dress, size or school.</li>
          <li>Pressure to move to WhatsApp, text or email, or to pay "a friend".</li>
          <li>A price far below what similar dresses sell for, with a rush to pay now.</li>
        </ul>
        <p style="margin:8px 0 0">A good test: ask which school they dance with and who their teacher is. Real dance families answer easily.</p></div>
        <div class="card small"><h3 style="margin-top:0">For sellers</h3><ul style="margin:0;padding-left:18px;line-height:1.6">
          <li>Don't ship until the money is in your account, and never refund an "overpayment".</li>
          <li>Say up front whether you accept returns, and for how long.</li>
          <li>Use tracked shipping, and keep the receipt. For expensive dresses, add insurance.</li>
          <li>Sending abroad? Mark the parcel honestly. The buyer may have to pay import duty and tax.</li>
        </ul></div>
        <div class="card small"><h3 style="margin-top:0">If something goes wrong</h3>
          <p style="margin:0">Tap "Report" on the listing or conversation. If you paid with PayPal Goods &amp; Services or a card, open a claim with them too. They, not Pocket, can get your money back.</p></div>
        <a class="btn ghost block" href="#/market">Back to the marketplace</a>`);
    }

    // ---------- becoming a seller ----------
    // What the phone knows: the best dancer for selling, and the feiseanna they have results from.
    function evidence() {
      const st = S();
      const per = st.dancers.map((dn) => {
        const seen = {};
        st.results.filter((r) => r.dancerId === dn.id && r.feis && r.feis.trim().length >= 3 && /^\d{4}-\d{2}-\d{2}$/.test(r.date || "") && r.date <= new Date().toISOString().slice(0, 10))
          .forEach((r) => { const k = r.feis.trim().toLowerCase() + "|" + r.date; seen[k] = { feis: r.feis.trim().slice(0, 80), date: r.date, photo: !!(r.photoId || (seen[k] && seen[k].photo)) }; });
        return { dn, feis: Object.values(seen) };
      });
      per.sort((a, b) => (!!b.dn.school - !!a.dn.school) || (b.feis.length - a.feis.length));
      return per[0] || null;
    }

    function sell() {
      if (!M.me) { loadThen("me", () => loadMe()); return M.err ? errPage("Sell a dress") : loading("Sell a dress"); }
      const seller = M.me.seller;
      if (seller && seller.status === "approved") { location.replace("#/market/new"); return loading("Sell a dress"); }
      if (seller && seller.status === "pending") return page("Sell a dress", `<div class="card"><h2 style="margin-top:0">⏳ We're checking your school</h2>
        <p class="small" style="margin:0">Your school was added by a parent rather than coming from an organization's official list, so our team checks it by hand. This usually takes a day or two. You can still browse and message sellers in the meantime.</p></div>
        <a class="btn ghost block" href="#/market">Back to the marketplace</a>`);
      if (seller && seller.status === "banned") return page("Sell a dress", `<div class="card small">This account can't sell on Pocket. Questions: <a href="mailto:${esc(A.contactEmail)}">${esc(A.contactEmail)}</a></div>`);
      const ev = evidence();
      const dn = ev && ev.dn, school = dn && dn.school, n = ev ? ev.feis.length : 0;
      const ok1 = !!school, ok2 = n >= 1;
      const step = (done, title, body, link) => `<div class="mk-step ${done ? "done" : ""}"><span class="mk-tick">${done ? "✓" : ""}</span><div><strong>${title}</strong><span class="small muted" style="display:block">${body}</span>${!done && link ? link : ""}</div></div>`;
      const declined = seller && seller.status === "declined" ? `<div class="banner">We couldn't verify your last request${seller.note ? `: ${esc(seller.note)}` : "."} You can try again below, or email <a href="mailto:${esc(A.contactEmail)}">${esc(A.contactEmail)}</a>.</div>` : "";
      const f = M.sellerForm || {};
      return page("Sell a dress", `
        ${declined}
        <section class="hero"><h2>Sell on Pocket</h2><p>Only real dance families can sell. It's what makes buyers trust what they see here.</p></section>
        <div class="card">
          ${step(true, "Signed in", "You're signed in to Pocket.")}
          ${step(ok1, "A dancer at a real school", ok1 ? `${esc(dn.name)} dances with ${esc(school.name)}.` : dn ? `Choose ${esc(dn.name)}'s school from the school list.` : "Add your dancer, then choose their school.", dn ? `<a class="btn sm" href="#/school/${esc(dn.id)}" style="margin-top:6px">Choose school</a>` : `<a class="btn sm" href="#/dancer/new" style="margin-top:6px">Add a dancer</a>`)}
          ${step(ok2, "Results from a feis", ok2 ? `Results from ${n} ${n === 1 ? "feis" : "feiseanna"} in the Score tracker.` : "Add your dancer's results from at least one feis in the Score tracker. A screenshot or photo of the results fills it in for you.", `<a class="btn sm" href="#/scores" style="margin-top:6px">Open Score tracker</a>`)}
        </div>
        ${ok1 && ok2 ? `<form class="card" data-mform="seller" data-school="${esc(school.id)}" data-dancer="${esc(dn.id)}">
          <h3 style="margin-top:0">What buyers will see</h3>
          <label class="field"><span>Your first name</span><input name="fname" maxlength="30" required value="${esc(f.fname || "")}" autocomplete="given-name"></label>
          <div class="two">
            <label class="field"><span>State, province or county</span><input name="region" maxlength="60" required value="${esc(f.region || "")}"></label>
            <label class="field"><span>Country</span><select name="country" required>${COUNTRIES.map((c) => `<option ${c === (f.country || myCountry()) ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
          </div>
          <p class="small muted" style="margin-top:0">Buyers see your first name, ${esc(dn.name)}'s school (${esc(school.name)}), your region, and how long you've been on Pocket. Never your email, surname or your dancer's name.</p>
          <label class="toggle top"><input type="checkbox" name="adult" required> <span>I'm a parent or guardian aged 18 or over.</span></label>
          <label class="toggle top"><input type="checkbox" name="rules" required> <span>I've read the <a href="#/terms">marketplace terms</a>. I'm selling my own family's things, not as a business. I'll describe dresses honestly, and I understand the sale is between me and the buyer, not Pocket.</span></label>
          <button class="btn block">Start selling</button>
          <p class="small muted" style="margin:8px 0 0">To check, we keep the names and dates of ${n === 1 ? "the feis" : `the ${n} feiseanna`} (not the placings or photos), and ${esc(dn.name)}'s school.</p>
        </form>` : ""}`);
    }

    // ---------- the listing form ----------
    function draftFrom(l) {
      const d = Object.assign({}, l || {});
      d.id = (l && l.id) || uuid();
      d.photos = ((l && l.photos) || []).map((p) => ({ path: p }));
      d.proof = l && l.proof_photo ? { path: l.proof_photo } : null;
      d.removed = [];
      if (!l) {
        const sel = (M.me && M.me.seller) || {};
        d.ships_from = sel.country || myCountry() || "United States";
        d.currency = CURRENCY_FOR[d.ships_from] || "USD";
        d.category = "solo"; d.condition = "good"; d.shipping = "extra"; d.returns = "none"; d.ships_abroad = false;
        d.let_out_times = 0; d.let_down_times = 0;
      }
      return d;
    }
    function readForm(f) {
      const d = M.draft; if (!f || !d) return;
      ["category", "title", "designer", "colours", "condition", "age_guide", "price", "currency", "shipping", "ships_from", "returns", "includes", "description", "let_out_times", "let_down_times"]
        .forEach((k) => { if (f[k]) d[k] = f[k].value; });
      d.ships_abroad = !!(f.ships_abroad && f.ships_abroad.checked);
      MEASURES.forEach((m) => { if (f[m.k]) d[m.k] = toInches(f[m.k].value); });
      const lk = readLook(f); if (lk) d.look = lk;
      ["let_out", "let_down"].forEach((k) => { if (f[k]) d[k] = f[k].value === "" ? null : toInches(f[k].value) || 0; });
    }
    const photoThumb = (p, i, proof) => `<div class="mk-ph">${p.url ? `<img src="${esc(p.url)}" alt="">` : img(p.path, "", "")}<button type="button" class="mk-x" data-m="${proof ? "unproof" : "unphoto"}" data-i="${i}" aria-label="Remove photo">×</button></div>`;

    function listingForm(id) {
      if (!M.me) { loadThen("me", () => loadMe()); return M.err ? errPage("Sell a dress") : loading("Sell a dress"); }
      if (!M.me.seller || M.me.seller.status !== "approved") { location.replace("#/market/sell"); return loading("Sell a dress"); }
      if (id) {
        const l = M.listings[id];
        if (!l || !l.full) { loadThen("l" + id, () => loadListing(id)); return M.err ? errPage("Edit dress") : loading("Edit dress"); }
        if (!M.draft || M.draft.id !== id) M.draft = draftFrom(l);
      } else if (!M.draft || M.listings[M.draft.id]) M.draft = draftFrom(null);
      const d = M.draft;
      const sel = (opts, name, v) => `<select name="${name}">${opts.map((o) => `<option value="${o.id}" ${o.id === v ? "selected" : ""}>${esc(o.name)}</option>`).join("")}</select>`;
      const times = (name, v) => `<select name="${name}">${[0, 1, 2, 3, 4, 5].map((n) => `<option value="${n}" ${Number(v) === n ? "selected" : ""}>${n === 0 ? "Never" : n === 1 ? "Once" : n + " times"}</option>`).join("")}</select>`;
      const today = new Date().toLocaleDateString(undefined, { day: "numeric", month: "short", year: "numeric" });
      return page(id ? "Edit dress" : "Sell a dress", `
        <form data-mform="listing" novalidate>
          <div class="card">
            <h3 style="margin-top:0">Photos</h3>
            <p class="small muted" style="margin-top:0">At least 3: the front, the back and a close-up. Good light, no filters. Up to 8. Keep children private: no faces, names or anything that shows who your dancer is.</p>
            <div class="mk-phs">${d.photos.map((p, i) => photoThumb(p, i)).join("")}
              ${d.photos.length < 8 ? `<label class="mk-ph mk-add">＋<span>Add</span><input type="file" accept="image/*" multiple hidden data-m="addphoto"></label>` : ""}</div>
            <h3>Dated photo</h3>
            <p class="small" style="margin-top:0">Write <strong>Pocket</strong> and today's date (<strong>${esc(today)}</strong>) on a piece of paper. Put it on the dress and take a photo of both together. It shows buyers the dress is really yours, right now.</p>
            <div class="mk-phs">${d.proof ? photoThumb(d.proof, 0, true) : `<label class="mk-ph mk-add">📝<span>Add</span><input type="file" accept="image/*" hidden data-m="addproof"></label>`}</div>
          </div>

          <div class="card">
            <h3 style="margin-top:0">The dress</h3>
            <label class="field"><span>What is it?</span>${sel(CATS, "category", d.category)}</label>
            <label class="field"><span>Title</span><input name="title" maxlength="80" value="${esc(d.title || "")}" placeholder="For example: Teal and gold solo dress with cape"></label>
            <div class="two">
              <label class="field"><span>Dressmaker (if known)</span><input name="designer" maxlength="60" value="${esc(d.designer || "")}"></label>
              <label class="field"><span>Colours</span><input name="colours" maxlength="80" value="${esc(d.colours || "")}"></label>
              <label class="field"><span>Condition</span>${sel(CONDITIONS, "condition", d.condition)}</label>
              <label class="field"><span>Roughly fits age</span><input name="age_guide" maxlength="20" value="${esc(d.age_guide || "")}" placeholder="For example: 10 to 12"></label>
            </div>
            <label class="field"><span>Comes with</span><input name="includes" maxlength="200" value="${esc(d.includes || "")}" placeholder="For example: cape, bloomers, tiara, spare crystals"></label>
            <label class="field"><span>Description</span><textarea name="description" maxlength="1500" placeholder="Anything a buyer should know: any wear, marks or repairs, missing crystals, alterations, smoke-free home…">${esc(d.description || "")}</textarea></label>
          </div>

          ${lookCard(d)}

          <div class="card">
            <div class="row between"><h3 style="margin:0">Measurements of the dress</h3>${unitSwitch()}</div>
            <p class="small muted" style="margin:6px 0 0">Lay it flat and zipped. Measure the dress, not the dancer. Chest, waist and back neck to waist matter most. <a href="#/market/measure">How to measure</a></p>
            <div class="two">${MEASURES.map((m) => `<label class="field"><span>${esc(m.name)} (${unit()})</span><input name="${m.k}" inputmode="decimal" value="${esc(inputVal(d[m.k]))}"></label>`).join("")}</div>
            <h3>Let-outs and let-downs</h3>
            <div class="two">
              <label class="field"><span>Times let out</span>${times("let_out_times", d.let_out_times)}</label>
              <label class="field"><span>Let-out left (${unit()})</span><input name="let_out" inputmode="decimal" value="${esc(inputVal(d.let_out))}" placeholder="0 if none"></label>
              <label class="field"><span>Times let down</span>${times("let_down_times", d.let_down_times)}</label>
              <label class="field"><span>Let-down left (${unit()})</span><input name="let_down" inputmode="decimal" value="${esc(inputVal(d.let_down))}" placeholder="0 if none"></label>
            </div>
          </div>

          <div class="card">
            <h3 style="margin-top:0">Price and shipping</h3>
            <div class="two">
              <label class="field"><span>Price</span><input name="price" inputmode="decimal" value="${esc(d.price || "")}" required></label>
              <label class="field"><span>Currency</span><select name="currency">${CURRENCIES.map((c) => `<option ${c === d.currency ? "selected" : ""}>${c}</option>`).join("")}</select></label>
              <label class="field"><span>Dress is in</span><select name="ships_from">${COUNTRIES.map((c) => `<option ${c === d.ships_from ? "selected" : ""}>${esc(c)}</option>`).join("")}</select></label>
              <label class="field"><span>Shipping</span>${sel(SHIPPING, "shipping", d.shipping)}</label>
            </div>
            <label class="toggle"><input type="checkbox" name="ships_abroad" ${d.ships_abroad ? "checked" : ""}> <span>I'll ship to other countries</span></label>
            <label class="field"><span>Returns</span>${sel(RETURNS, "returns", d.returns)}</label>
            <p class="small muted" style="margin-top:0">Buyers see this before they message you, so there are no surprises.</p>
          </div>

          <div class="card small">
            <label class="toggle top"><input type="checkbox" name="honest" required ${d.honest ? "checked" : ""}> <span>This dress is mine to sell, the photos are of this dress and show no child's face or name, and I've described any wear, damage or alterations honestly.</span></label>
          </div>
          <button class="btn block" id="mkSave">${id ? "Save changes" : "List my dress"}</button>
          ${id ? "" : `<p class="small muted center">Free to list. Your listing shows for 60 days, and you can renew it.</p>`}
        </form>`);
    }

    // The seller picks the dress's style and colours, so buyers can see it on their dancer's avatar.
    function lookCard(d) {
      const AV = window.PID_AVATAR; if (!AV || !AV.draw) return "";
      const look = d.look && d.look.main ? d.look : AV.lookOf(d);
      const opt = (list, v) => list.map((o) => `<option value="${o.id}" ${o.id === v ? "selected" : ""}>${esc(o.name)}</option>`).join("");
      return `<div class="card">
        <h3 style="margin-top:0">How it looks on a dancer</h3>
        <p class="small muted" style="margin-top:0">Buyers can see your dress on their own dancer's cartoon avatar. Pick the style and colours that match it best.</p>
        <div class="av-look"><div class="av-look-art" id="mkLookArt">${lookPreview(look)}</div>
          <div class="av-look-fields">
            <label class="field"><span>Style</span><select name="look_style">${opt(AV.STYLES, look.style)}</select></label>
            <label class="field"><span>Main colour</span><select name="look_main">${opt(AV.COLOURS, look.main)}</select></label>
            <label class="field"><span>Second colour</span><select name="look_accent">${opt(AV.COLOURS, look.accent)}</select></label>
            <label class="field"><span>Trim and crystals</span><select name="look_trim">${opt(AV.COLOURS, look.trim)}</select></label>
            <label class="field"><span>Pattern</span><select name="look_pattern">${opt(AV.PATTERNS, look.pattern)}</select></label>
            <label class="field"><span>Sleeves</span><select name="look_sleeves">${opt(AV.SLEEVES, look.sleeves)}</select></label>
            <label class="field"><span>Neckline</span><select name="look_collar">${opt(AV.COLLARS, look.collar)}</select></label>
            <label class="field"><span>Crystals</span><select name="look_bling">${opt(AV.BLING, look.bling)}</select></label>
          </div></div></div>`;
    }
    const lookPreview = (look) => window.PID_AVATAR.draw({ skin: "s3", hair: "bun", hairColor: "brown", head: "none" }, { uid: "lk", dress: look, label: "Preview of the dress" });
    function readLook(f) {
      if (!f || !f.look_main) return null;
      return { style: f.look_style.value, main: f.look_main.value, accent: f.look_accent.value, trim: f.look_trim.value, pattern: f.look_pattern.value,
        sleeves: f.look_sleeves.value, collar: f.look_collar.value, bling: f.look_bling.value };
    }

    async function saveListing(f) {
      readForm(f);
      const d = M.draft;
      d.honest = f.honest.checked;
      const problems = [];
      if (d.photos.length < 3) problems.push("at least 3 photos");
      if (!d.proof) problems.push("the dated photo");
      if (!d.title || d.title.trim().length < 3) problems.push("a title");
      if (!(parseFloat(d.price) > 0)) problems.push("a price");
      if (!d.chest && !d.waist && !d.bodice) problems.push("at least the chest, waist or back neck to waist");
      if (!d.honest) problems.push("the tick to say the description is honest");
      if (problems.length) { toast("Please add " + problems.join(", ")); return; }
      const btn = document.getElementById("mkSave"); if (btn) { btn.disabled = true; btn.textContent = "Uploading photos…"; }
      try {
        const up = async (p) => {
          if (p.path) return p.path;
          const path = `${myId()}/${d.id}/${uuid()}.jpg`;
          const { error } = await sb.storage.from(BUCKET).upload(path, p.blob, { contentType: "image/jpeg", upsert: false });
          if (error) throw error;
          p.path = path; delete p.blob; return path;
        };
        const photos = []; for (const p of d.photos) photos.push(await up(p));
        const proof = await up(d.proof);
        if (btn) btn.textContent = "Saving…";
        const body = { photos, proof_photo: proof };
        ["category", "title", "designer", "colours", "condition", "age_guide", "currency", "shipping", "ships_from", "returns", "includes", "description", "ships_abroad", "let_out_times", "let_down_times", "let_out", "let_down"].forEach((k) => { body[k] = d[k]; });
        MEASURES.forEach((m) => { body[m.k] = d[m.k] || null; });
        body.price = Math.round(parseFloat(String(d.price).replace(",", ".")) * 100) / 100;
        await call(sb.rpc("market_save_listing", { lid: d.id, d: body }));
        // The look is saved separately, so listing still works before supabase/avatar-look.sql is run.
        if (d.look) await call(sb.rpc("market_set_look", { lid: d.id, look: d.look })).catch((err) => console.warn("look not saved", err));
        if (d.removed.length) sb.storage.from(BUCKET).remove(d.removed).catch(() => {});
        const id = d.id; const isNew = !M.listings[id];
        M.draft = null; M.feed = null; M.mine = null; delete M.listings[id];
        toast(isNew ? "Your dress is listed! 🎉" : "Saved");
        location.hash = "#/market/l/" + id;
      } catch (err) { acct.fail(err); if (btn) { btn.disabled = false; btn.textContent = "Try again"; } }
    }

    // ---------- Pocket Verified ----------
    function pvCard() {
      const v = (M.me || {}).verification;
      if (v && v.status === "verified") return `<div class="card small"><strong>🛡️ You're Pocket Verified.</strong> The badge shows on all your listings.</div>`;
      const line = !v ? "A paid check: our team checks your ID and your results from 2 feiseanna, and checks with your dancer's teacher. Your listings get a badge buyers look for."
        : v.status === "requested" ? "⏳ We're checking your details. We'll email you."
        : v.status === "needs_info" ? "✉️ We need a little more information. Tap to see what."
        : "We couldn't verify your details last time. Tap to see why, or try again.";
      return `<a class="card group-link mk-pvcard" href="#/market/verify"><strong>🛡️ Get Pocket Verified</strong><span class="small muted" style="display:block">${line}</span></a>`;
    }

    // Which school the dancer is with, and the teacher our team will check with by hand.
    // If it isn't the school already in the app, the family types its name, city and country.
    function verifySchool(v, ev) {
      const sel = M.me.seller || {};
      const app = sel.school ? { name: sel.school, town: sel.school_town, country: sel.school_country }
        : ev && ev.dn && ev.dn.school ? { name: ev.dn.school.name, town: ev.dn.school.town } : null;
      const other = !!(v && v.other_school) || !app;
      const o = v || {};
      return `<h3>Your dancer's school</h3>
          <p class="small muted" style="margin-top:0">Before we verify, our team checks with your dancer's teacher ourselves. We only ask whether your dancer takes class with them.</p>
          ${app ? `<label class="toggle top"><input type="radio" name="same" value="1" data-m="vsame" ${other ? "" : "checked"}> <span><strong>${esc(app.name)}</strong>${app.town ? `<span class="small muted" style="display:block">${esc([app.town, app.country].filter(Boolean).join(", "))}</span>` : ""}</span></label>
          <label class="toggle top"><input type="radio" name="same" value="0" data-m="vsame" ${other ? "checked" : ""}> <span>A different school, or one that isn't in Pocket yet</span></label>` : `<input type="hidden" name="same" value="0">`}
          <div id="mkOtherSchool" ${other ? "" : "hidden"}>
            <label class="field"><span>School name</span><input name="sname" maxlength="80" ${other ? "required" : ""} value="${esc(o.other_school || "")}" placeholder="For example: Kavanagh Porter Academy"></label>
            <div class="two">
              <label class="field"><span>City or town</span><input name="stown" maxlength="60" ${other ? "required" : ""} value="${esc(o.other_town || "")}"></label>
              <label class="field"><span>Country</span><input name="sctry" maxlength="40" list="mkCountries" ${other ? "required" : ""} value="${esc(o.other_country || "")}"></label>
            </div>
            <datalist id="mkCountries">${COUNTRIES.filter((c) => c !== "Other").map((c) => `<option value="${esc(c)}">`).join("")}</datalist>
          </div>
          <label class="field"><span>Teacher's name</span><input name="tname" maxlength="60" required value="${esc(o.teacher_name || "")}" placeholder="Your dancer's main teacher"></label>
          <label class="field"><span>Teacher's email or phone (optional)</span><input name="tcontact" maxlength="120" value="${esc(o.teacher_contact || "")}"></label>
          <p class="small muted" style="margin-top:-4px">Only our team sees these. If you leave the email or phone empty, we use the school's public contact details.</p>`;
    }

    // A photo of the seller's own driver's licence or passport. Only the team can open it, and the
    // app deletes it once the team verifies or declines.
    function verifyId(v) {
      return `<h3>Your photo ID</h3>
          <p class="small muted" style="margin-top:0">A clear photo of your own driver's licence or passport (the parent or guardian selling, not your dancer). Only our team sees it, and we delete it as soon as we've made our decision.</p>
          <div id="mkIdWrap">${idBox(v)}</div>`;
    }
    function idBox(v) {
      const kept = v && v.has_id && !M.vid;
      return `<div class="mk-phs">${M.vid ? `<div class="mk-ph mk-idph"><img src="${esc(M.vid.url)}" alt="Your photo ID"><button type="button" class="mk-x" data-m="unid" aria-label="Remove photo">×</button></div>`
            : `<label class="mk-ph mk-add mk-idph">🪪<span>${kept ? "Replace" : "Add"}</span><input type="file" accept="image/*" hidden data-m="addid"></label>`}</div>
          ${kept ? `<p class="small" style="margin:6px 0 0">✓ We have the ID from your last request. Only add a new one if we asked.</p>` : ""}`;
    }

    function verify() {
      if (!M.me) { loadThen("me", () => loadMe()); return M.err ? errPage("Pocket Verified") : loading("Pocket Verified"); }
      if (!M.me.seller || M.me.seller.status !== "approved") { location.replace("#/market/sell"); return loading("Pocket Verified"); }
      const v = M.me.verification || null;
      const what = `<div class="card small"><h3 style="margin-top:0">What we check</h3><ul style="margin:0;padding-left:18px;line-height:1.6">
          <li>Your dancer's results from at least 2 feiseanna, against the published results.</li>
          <li>Your photo ID (driver's licence or passport), so we know a real parent or guardian is selling.</li>
          <li>Your dancer's school: we check with their teacher ourselves.</li>
          <li>Your details and listings, by hand.</li>
          <li>If anything's missing, we'll email you and ask.</li></ul>
        <p style="margin:8px 0 0" class="muted">The badge tells buyers a real person checked who you are. It isn't a promise about any dress or sale.</p></div>`;
      if (v && v.status === "verified") return page("Pocket Verified", `<div class="card"><h2 style="margin-top:0">🛡️ You're Pocket Verified</h2><p class="small" style="margin:0">Checked ${esc(fmtDate((v.decided_at || "").slice(0, 10)))}. The badge shows on all your listings.</p></div>${what}`);
      const ev = evidence();
      if (!ev || ev.feis.length < 2) return page("Pocket Verified", `<section class="hero"><h2>🛡️ Pocket Verified</h2><p>An extra, paid check by our team.</p></section>${what}
        <div class="card small"><strong>First, add results from 2 feiseanna.</strong> You have ${ev ? ev.feis.length : 0} so far in the Score tracker.<a class="btn sm block" href="#/scores" style="margin-top:8px">Open Score tracker</a></div>`);
      const prev = {}; ((v && v.items) || []).forEach((x) => { prev[(x.feis || "").toLowerCase() + "|" + x.date] = x; });
      const rows = (ev ? ev.feis : []).map((x) => Object.assign({}, x, prev[x.feis.toLowerCase() + "|" + x.date] || {}));
      const status = !v ? "" : v.status === "requested" ? `<div class="banner">⏳ We're checking your details. We'll email you when it's done. You can still change them below.</div>`
        : v.status === "needs_info" ? `<div class="card" style="border:2px solid var(--gold)"><strong>✉️ We need a little more</strong><p class="small" style="margin:4px 0 0;white-space:pre-line">${esc(v.team_note || "")}</p><p class="small muted" style="margin:6px 0 0">Add it below and send again.</p></div>`
        : `<div class="banner">We couldn't verify your details last time${v.team_note ? ": " + esc(v.team_note) : "."} You can update them and try again.</div>`;
      return page("Pocket Verified", `
        <section class="hero"><h2>🛡️ Pocket Verified</h2><p>An extra check by our team. Buyers can choose to see only Pocket Verified sellers.</p></section>
        ${status}${what}
        <form class="card" data-mform="verify">
          <label class="field"><span>Your dancer's name, as it appears in feis results</span><input name="dname" maxlength="60" required value="${esc((v && v.dancer_name) || "")}" placeholder="First name and surname"></label>
          <p class="small muted" style="margin-top:-4px">Only our team sees this. It's never shown to buyers.</p>
          <h3>Feiseanna</h3>
          <p class="small muted" style="margin-top:0">From your Score tracker. The competitor number and a link to the online results help us check quickly.</p>
          ${rows.map((x, i) => `<div class="mk-vrow" data-i="${i}" data-feis="${esc(x.feis)}" data-date="${esc(x.date)}">
            <strong class="small">${esc(x.feis)}</strong> <span class="small muted">${esc(fmtDate(x.date))}</span>
            <div class="two"><label class="field"><span>Competitor number</span><input name="num${i}" maxlength="10" value="${esc(x.number || "")}"></label>
            <label class="field"><span>Results link (optional)</span><input name="link${i}" type="url" maxlength="300" value="${esc(x.link || "")}" placeholder="https://"></label></div></div>`).join("")}
          ${verifySchool(v, ev)}
          ${verifyId(v)}
          <label class="field"><span>Anything else that helps (optional)</span><textarea name="note" maxlength="1000" placeholder="For example: she competed under a different surname">${esc(((v && v.note) || "").replace(/\s*\[Paid [^\]]*\]\s*$/, ""))}</textarea></label>
          ${(() => {
            // iPhone app: a yearly Apple subscription, started when the request is first sent (pay.js).
            // Website: no checkout yet, so the team emails how to pay.
            // Apple asks for the price, length, auto-renewal and links to the terms next to the button (App Review 3.1.2).
            const P = window.PID_PAY; const app = P && P.canBuy; const paid = app && P.owns("verified");
            return `<button class="btn block">${paid || !app ? (v ? "Send again" : "Ask to be verified") : `Subscribe for ${esc(P.price("verified"))} a year and ask`}</button>
          <p class="small muted" style="margin:8px 0 0">${app
            ? (paid ? "Your Pocket Verified subscription is active. Sending again is free."
              : `Pocket Verified is ${esc(P.price("verified"))} a year, paid through your Apple ID. It renews each year unless you cancel at least 24 hours before the renewal date, in your iPhone Settings › your name › Subscriptions. Paying gets our check, not a guaranteed badge, and the badge stays while you're subscribed. <a href="#/terms">Terms of use</a> · <a href="#/privacy">Privacy policy</a>`)
            : "Pocket Verified costs $10 a year. We'll email you how to pay before we start, and you only pay if you want to go ahead. Paying gets our check, not a guaranteed badge."}</p>
          ${paid ? `<button type="button" class="btn ghost sm" data-m="pv-manage" style="margin-top:6px">Manage subscription</button>` : ""}`;
          })()}
        </form>`);
    }

    // ---------- my listings ----------
    function mine() {
      if (!M.mine) { loadThen("mine", () => loadMine()); return M.err ? errPage("My dresses") : loading("My dresses"); }
      const st = (l) => l.status === "sold" ? `<span class="chip">Sold</span>` : l.status === "hidden" ? `<span class="chip gold">Being checked</span>`
        : new Date(l.expires_at) < new Date() ? `<span class="chip gold">Ended: renew it</span>` : `<span class="chip grey">${daysLeft(l.expires_at)} days left</span>`;
      return page("My dresses", `
        <a class="btn block" href="#/market/new">＋ Sell another dress</a>
        ${pvCard()}
        <div style="margin-top:12px">${M.mine.length ? M.mine.map((l) => `<a class="card mk-row" href="#/market/l/${esc(l.id)}">${img(l.photos[0], "mk-thumb")}
          <div class="mk-row-body"><div class="row between" style="align-items:flex-start"><strong class="mk-title">${esc(l.title)}</strong><strong class="mk-price">${esc(money(l.price, l.currency))}</strong></div>
          <div class="chips">${st(l)}${l.chats ? `<span class="chip grey">💬 ${esc(l.chats)}</span>` : ""}</div></div></a>`).join("")
          : `<div class="empty"><div class="big">👗</div>You haven't listed a dress yet.</div>`}</div>`);
    }

    // ---------- messages ----------
    function inbox() {
      if (!M.inbox) { loadThen("inbox", () => loadInbox()); return M.err ? errPage("Messages") : loading("Messages"); }
      return page("Messages", M.inbox.length ? M.inbox.map((t) => `<a class="card mk-row${t.unread ? " mk-unread" : ""}" href="#/market/chat/${esc(t.id)}">${img(t.photo, "mk-thumb sm")}
          <div class="mk-row-body"><div class="row between"><strong class="mk-title">${esc(t.other_name)}</strong><span class="small muted">${esc(ago(t.last_at))}</span></div>
          <span class="small muted" style="display:block">${t.i_am === "seller" ? "Asking about your" : "About"} ${esc(t.title)}</span>
          ${t.last ? `<span class="small" style="display:block">${t.unread ? "<strong>" : ""}${esc(t.last)}${t.unread ? "</strong>" : ""}</span>` : ""}</div></a>`).join("")
        : `<div class="empty"><div class="big">💬</div>No messages yet. When you message a seller, or a buyer messages you, it shows here.</div><a class="btn ghost block" href="#/market">Browse dresses</a>`);
    }

    let pollTimer = null;
    function chat(id) {
      const t = M.threads[id];
      if (!t) { loadThen("t" + id, () => loadThread(id)); return M.err ? errPage("Messages") : loading("Messages"); }
      if (t.missing) return page("Messages", `<div class="empty">This conversation isn't available.</div>`);
      const other = t.i_am === "seller" ? t.buyer_name : t.seller.first_name;
      const l = t.listing;
      const msgs = t.messages.map((m) => {
        const flags = m.mine ? [] : redFlags(m.body);
        return `<div class="mk-bubble ${m.mine ? "me" : ""}"><p>${esc(m.body)}</p><span>${esc(ago(m.at))}</span></div>
          ${flags.length ? `<div class="mk-flag">⚠️ This message mentions ${esc(flags.join(", "))}. That's often a sign of a scam. <a href="#/market/safety">Why?</a></div>` : ""}`;
      }).join("");
      return page(other, `
        <a class="card mk-row" href="#/market/l/${esc(l.id)}">${img(l.photo, "mk-thumb sm")}<div class="mk-row-body"><strong class="mk-title">${esc(l.title)}</strong>
          <span class="small muted" style="display:block">${esc(money(l.price, l.currency))} · ${esc(l.ships_from)}${l.status !== "active" ? " · " + esc(l.status === "sold" ? "Sold" : "No longer listed") : ""}</span></div></a>
        ${t.i_am === "buyer" ? sellerBadges(t.seller) : ""}
        <div class="banner small" style="margin:10px 0">🛡️ Keep chatting here. Pay only with PayPal Goods &amp; Services or a credit card. ${t.i_am === "seller" ? "Don't ship until the money is in your account." : "Never Zelle, Venmo, Friends &amp; Family or bank transfer."}</div>
        <div class="mk-msgs" id="mkMsgs">${msgs || `<p class="small muted center">${t.i_am === "buyer" ? `Say hello to ${esc(other)}. Good first questions: is it still available, any let-out left, and could you do a quick video call?` : "No messages yet."}</p>`}</div>
        <form class="mk-compose" data-mform="send" data-id="${esc(t.id)}">
          <textarea name="msg" maxlength="1000" rows="2" placeholder="Write a message" required></textarea>
          <button class="btn">Send</button>
        </form>
        <div id="mkWarn"></div>
        <button class="btn plain block" data-m="report" data-thread="${esc(t.id)}" data-id="${esc(l.id)}">🚩 Report this conversation</button>`,
      () => {
        const box = document.getElementById("mkMsgs"); if (box) box.lastElementChild && box.lastElementChild.scrollIntoView({ block: "end" });
        clearInterval(pollTimer);
        pollTimer = setInterval(() => {
          if (!location.hash.startsWith("#/market/chat/" + id) || document.hidden) { if (!location.hash.startsWith("#/market/chat/")) clearInterval(pollTimer); return; }
          const before = (M.threads[id].messages || []).length;
          const ta = document.querySelector('[data-mform="send"] textarea');
          if (ta && ta.value) return; // don't wipe what they're typing
          loadThread(id).then(() => { if (M.threads[id].messages.length !== before) rerender(); }).catch(() => {});
        }, 15000);
      });
    }

    // ---------- reviews ----------
    function review(id) {
      const l = M.listings[id];
      if (!l || !l.full) { loadThen("l" + id, () => loadListing(id)); return M.err ? errPage("Review") : loading("Review"); }
      if (!l.sold_to_me) return page("Review", `<div class="empty">Only the family who bought this dress can review it.</div>`);
      const cur = l.my_review || {};
      return page("Review", `<form class="card" data-mform="review" data-id="${esc(l.id)}">
        <h2 style="margin-top:0">How did it go with ${esc(l.seller.first_name)}?</h2>
        <p class="small muted">${esc(l.title)}</p>
        <div class="mk-starpick">${[5, 4, 3, 2, 1].map((n) => `<label><input type="radio" name="stars" value="${n}" ${cur.stars === n ? "checked" : ""} required><span>★</span></label>`).join("")}</div>
        <label class="field"><span>A few words for other families (optional)</span><textarea name="body" maxlength="300">${esc(cur.body || "")}</textarea></label>
        <p class="small muted" style="margin-top:0">Shown with the seller's listings, without your name.</p>
        <button class="btn block">Post review</button></form>`);
    }

    // ---------- the app team ----------
    const PV_CHECKS = [["paid", "Payment received"], ["results", "Results from 2 feiseanna checked"], ["id", "Photo ID checked"], ["school", "Checked with the teacher"], ["review", "Full profile review done"]];
    function admin() {
      if (!M.admin) {
        loadThen("admin", () => loadAdmin());
        if (M.err && /app team/i.test(M.err)) {
          const who = (acct.user() || {}).email || "another account";
          return page("Marketplace checks", `<div class="card"><p style="margin-top:0"><strong>This account can't open the checks.</strong></p>
            <p>You're signed in as <strong>${esc(who)}</strong>. Only the app team account can approve sellers.</p>
            <p>Sign out below, then sign in with the app team email and open this page again.</p>
            <a class="btn block" href="#/friends/account">Go to sign out</a></div>`);
        }
        return M.err ? errPage("Marketplace checks") : loading("Marketplace checks");
      }
      const a = M.admin;
      return page("Marketplace checks", `
        <h2>Sellers to check (${a.sellers.length})</h2>
        ${a.sellers.length ? a.sellers.map((s) => `<div class="card small">
          <strong>${esc(s.first_name)}</strong> · ${esc([s.region, s.country].join(", "))}
          <dl class="facts"><dt>School</dt><dd>${esc(s.school)}<div class="muted">${esc([s.school_town, s.school_country].join(", "))} · ${esc(s.school_source || "")}</div>${s.school_website ? `<a href="${esc(s.school_website)}" target="_blank" rel="noopener">School website ↗</a>` : ""}</dd>
          <dt>Feiseanna</dt><dd>${(s.evidence || []).map((e) => `${esc(e.feis)} (${esc(fmtDate(e.date))})`).join("<br>")}</dd>
          <dt>Email</dt><dd>${esc(s.email || "")}</dd></dl>
          <p class="muted">Check the school is a real Irish dance school and the feiseanna happened.</p>
          <div class="row" style="gap:8px"><button class="btn" style="flex:1" data-m="adm" data-what="approve" data-id="${esc(s.user_id)}">Approve</button><button class="btn ghost" style="flex:1" data-m="adm" data-what="decline" data-id="${esc(s.user_id)}" data-ask="Reason the family will see">Decline</button></div></div>`).join("") : `<p class="muted">Nothing waiting.</p>`}
        <h2 style="margin-top:22px">Pocket Verified requests (${(a.verifications || []).length})</h2>
        ${(a.verifications || []).length ? a.verifications.map((v) => `<div class="card small">
          <strong>${esc(v.first_name)}</strong> · ${esc([v.region, v.country].join(", "))} · ${esc(v.email || "")}
          <dl class="facts"><dt>Dancer</dt><dd>${esc(v.dancer_name)}</dd>
          ${v.other_school ? `<dt>School now</dt><dd><strong>${esc(v.other_school)}</strong><div class="muted">${esc([v.other_town, v.other_country].filter(Boolean).join(", "))} · typed by the family, not in Pocket's list</div></dd>
          <dt>School in Pocket</dt><dd>${esc(v.school)}<div class="muted">${esc([v.school_town, v.school_country].filter(Boolean).join(", "))}</div></dd>`
          : `<dt>School</dt><dd>${esc(v.school)}<div class="muted">${esc([v.school_town, v.school_country].filter(Boolean).join(", "))} · ${esc(v.school_source || "")}</div>${v.school_website ? `<a href="${esc(v.school_website)}" target="_blank" rel="noopener">School website ↗</a>` : ""}${v.school_email ? `<div>School email: <a href="mailto:${esc(v.school_email)}">${esc(v.school_email)}</a></div>` : ""}${v.listed_teachers ? `<div class="muted">Teachers listed: ${esc(v.listed_teachers)}</div>` : ""}</dd>`}
          <dt>Teacher</dt><dd>${v.teacher_name ? `<strong>${esc(v.teacher_name)}</strong>` : `<span class="muted">Not given</span>`}${v.teacher_contact ? `<div>${/@/.test(v.teacher_contact) ? `<a href="mailto:${esc(v.teacher_contact)}">${esc(v.teacher_contact)}</a>` : esc(v.teacher_contact)}</div>` : ""}
            ${v.pocket_teacher && !v.other_school ? `<div class="muted">Teacher on Pocket for this school: ${esc(v.pocket_teacher.name)}${v.pocket_teacher.email ? ` · <a href="mailto:${esc(v.pocket_teacher.email)}">${esc(v.pocket_teacher.email)}</a>` : ""}</div>` : ""}</dd>
          <dt>Photo ID</dt><dd>${v.id_path ? `<a target="_blank" rel="noopener" class="mk-idlink"><img class="mk-idimg" data-idpath="${esc(v.id_path)}" alt="Photo ID"></a><div class="muted">Check the name matches the account and it's the parent or guardian. Deleted when you verify or decline.</div>` : `<span class="muted">No ID yet</span>`}</dd>
          <dt>Feiseanna</dt><dd>${(v.items || []).map((x) => `${esc(x.feis)} (${esc(fmtDate(x.date))})${x.number ? " · #" + esc(x.number) : ""}${x.link && /^https?:\/\//.test(x.link) ? ` · <a href="${esc(x.link)}" target="_blank" rel="noopener">results ↗</a>` : ""}`).join("<br>")}</dd>
          ${v.note ? `<dt>Their note</dt><dd>${esc(v.note)}</dd>` : ""}
          ${v.team_note ? `<dt>You asked</dt><dd>${esc(v.team_note)}</dd>` : ""}</dl>
          <p class="muted">Look up the dancer in each feis's published results (QuickFeis, iFeis, FeisWorx…), then contact the teacher yourself to ask if the dancer takes class with them. Nothing is sent to the teacher automatically.</p>
          <div class="mk-checks">${PV_CHECKS.map(([k, n]) => `<label class="toggle"><input type="checkbox" data-m="admcheck" data-id="${esc(v.user_id)}" data-k="${k}" ${(v.checks || {})[k] ? "checked" : ""}> <span>${n}</span></label>`).join("")}</div>
          <div class="row" style="gap:6px;flex-wrap:wrap"><button class="btn sm" data-m="adm" data-what="verify" data-id="${esc(v.user_id)}" ${PV_CHECKS.every(([k]) => (v.checks || {})[k]) ? "" : "disabled"} data-idpath="${esc(v.id_path || "")}">Verify</button>
            <button class="btn sm ghost" data-m="adm" data-what="ask" data-id="${esc(v.user_id)}" data-ask="What do you need from them? (they'll get this by email)">Ask for more</button>
            <button class="btn sm plain" data-m="adm" data-what="refuse" data-id="${esc(v.user_id)}" data-idpath="${esc(v.id_path || "")}" data-ask="Reason (they'll see this)">Decline</button></div></div>`).join("") : `<p class="muted">Nothing waiting.</p>`}
        <h2 style="margin-top:22px">Reports (${a.reports.length})</h2>
        ${a.reports.length ? a.reports.map((r) => `<div class="card small">
          <div class="row between"><strong>${esc(nameOf(REASONS, r.reason))}</strong><span class="muted">${esc(ago(r.created_at))}</span></div>
          ${r.listing_id ? `<p style="margin:4px 0"><a href="#/market/l/${esc(r.listing_id)}">${esc(r.title || "Listing")}</a> by ${esc(r.seller_name || "?")} · ${esc(r.listing_status || "")}</p>` : ""}
          ${r.details ? `<p style="margin:4px 0">"${esc(r.details)}"</p>` : ""}
          ${r.messages ? `<details><summary style="cursor:pointer">Conversation (${r.messages.length})</summary>${r.messages.map((m) => `<p style="margin:4px 0"><strong>${esc(m.from)}:</strong> ${esc(m.body)}</p>`).join("")}</details>` : ""}
          <div class="row" style="gap:6px;flex-wrap:wrap;margin-top:8px">
            ${r.listing_id && r.listing_status === "active" ? `<button class="btn sm" data-m="adm" data-what="hide" data-id="${esc(r.listing_id)}">Hide listing</button>` : ""}
            ${r.seller_id ? `<button class="btn sm ghost" data-m="adm" data-what="ban" data-id="${esc(r.seller_id)}" data-confirm="Stop this seller selling and hide all their listings?">Ban seller</button>` : ""}
            <button class="btn sm plain" data-m="adm" data-what="close" data-id="${esc(r.id)}">Close report</button></div></div>`).join("") : `<p class="muted">No open reports.</p>`}
        <h2 style="margin-top:22px">Hidden listings (${a.hidden.length})</h2>
        ${a.hidden.length ? a.hidden.map((h) => `<div class="card small row between"><span><a href="#/market/l/${esc(h.id)}">${esc(h.title)}</a><span class="muted" style="display:block">${esc(h.why || "")}</span></span><button class="btn sm ghost" data-m="adm" data-what="show" data-id="${esc(h.id)}">Show again</button></div>`).join("") : `<p class="muted">None.</p>`}`, hydrateIds);
    }

    // ---------- route ----------
    const intro = { title: "Dress marketplace", html: `<section class="hero mk-hero"><h2>Dress marketplace</h2><p>Buy and sell solo dresses and costumes with verified Irish dance families.</p></section>
      <div class="card"><ul class="small" style="margin:0;padding-left:18px;line-height:1.7">
        <li>Every seller has a dancer at a real school and feis results in Pocket.</li>
        <li>Find dresses by your dancer's measurements, not just age.</li>
        <li>Message sellers in the app. Your email and phone number stay private.</li>
        <li>Free to list.</li>
      </ul></div>
      <p class="small center"><a href="#/market/measure">How to measure</a> · <a href="#/market/safety">Buy and sell safely</a></p>` };

    ext.market = (parts) => {
      // The guides work without signing in.
      if (parts[1] === "measure") return measureGuide();
      if (parts[1] === "safety") return safety();
      if (parts[1] === "fit") return fitForm();
      const g = acct.need("Dress marketplace", intro); if (g) { g.tab = "home"; return g; }
      switch (parts[1]) {
        case "l": return listing(parts[2]);
        case "sell": return sell();
        case "new": return listingForm();
        case "edit": return listingForm(parts[2]);
        case "mine": return mine();
        case "inbox": return inbox();
        case "chat": return chat(parts[2]);
        case "review": return review(parts[2]);
        case "admin": return admin();
        case "verify": return verify();
        default: return browse();
      }
    };

    // ---------- buttons and inputs ----------
    document.addEventListener("change", async (e) => {
      const t = e.target.closest("[data-m]"); if (!t) return;
      switch (t.dataset.m) {
        case "onlyfits": M.onlyFits = t.checked; rerender(); break;
        case "onlypv": M.onlyPV = t.checked; rerender(); break;
        case "admcheck":
          call(sb.rpc("market_admin", { what: "check", target: t.dataset.id, why: t.dataset.k }))
            .then(() => { const v = (M.admin.verifications || []).find((x) => x.user_id === t.dataset.id); if (v) { v.checks = Object.assign({}, v.checks, { [t.dataset.k]: t.checked }); } rerender(); })
            .catch((err) => { t.checked = !t.checked; acct.fail(err); });
          break;
        case "country": ls.set("pid.market.country", t.value || null); rerender(); break;
        case "sort": M.sort = t.value; rerender(); break;
        case "max": M.maxPrice = t.value; rerender(); break;
        case "fitdancer": ls.set("pid.market.dancer", t.value); rerender(); break;
        case "vsame": {
          const f = t.closest("form"), box = document.getElementById("mkOtherSchool"), other = t.value === "0";
          if (box) box.hidden = !other;
          ["sname", "stown", "sctry"].forEach((k) => { if (f[k]) f[k].required = other; });
          break;
        }
        case "addid": {
          const file = t.files[0]; if (!file) break;
          try {
            const blob = await shrink(file, 2000);
            M.vid = { blob, url: URL.createObjectURL(blob) };
            const w = document.getElementById("mkIdWrap"); if (w) w.innerHTML = idBox((M.me || {}).verification);
          } catch (err) { toast("Couldn't read that photo. Try another."); }
          break;
        }
        case "addphoto": case "addproof": {
          const f = t.closest("form"); readForm(f);
          const files = [...t.files].slice(0, t.dataset.m === "addproof" ? 1 : 8 - M.draft.photos.length);
          for (const file of files) {
            try {
              const blob = await shrink(file);
              const p = { blob, url: URL.createObjectURL(blob) };
              if (t.dataset.m === "addproof") M.draft.proof = p; else M.draft.photos.push(p);
            } catch (err) { toast("Couldn't read that photo. Try another."); }
          }
          rerender(); break;
        }
      }
    });

    document.addEventListener("click", async (e) => {
      const t = e.target.closest("[data-m]"); if (!t || !sb) return;
      if (t.tagName === "SELECT" || t.tagName === "INPUT") return;
      const m = t.dataset.m;
      try {
        if (m === "retry") { M.err = ""; M.failed = ""; rerender(); }
        else if (m === "unid") { M.vid = null; const w = document.getElementById("mkIdWrap"); if (w) w.innerHTML = idBox((M.me || {}).verification); }
        else if (m === "pv-manage") { if (window.PID_PAY) PID_PAY.manage(); }
        else if (m === "cat") { M.cat = t.dataset.c; rerender(); }
        else if (m === "unit") { const f = t.closest("form"); if (f && f.dataset.mform === "listing") readForm(f); ls.set("pid.market.unit", t.dataset.u); rerender(); }
        else if (m === "unphoto" || m === "unproof") {
          const f = t.closest("form"); readForm(f);
          const p = m === "unproof" ? M.draft.proof : M.draft.photos[+t.dataset.i];
          if (p && p.path) M.draft.removed.push(p.path);
          if (m === "unproof") M.draft.proof = null; else M.draft.photos.splice(+t.dataset.i, 1);
          rerender();
        } else if (m === "message") {
          t.disabled = true;
          const l = M.listings[t.dataset.id];
          const tid = l.my_thread || await call(sb.rpc("market_start_thread", { lid: t.dataset.id }));
          l.my_thread = tid; M.inbox = null;
          location.hash = "#/market/chat/" + tid;
        } else if (m === "renew" || m === "remove" || m === "sold") {
          if (m === "remove" && !confirm("Take this dress down? Buyers won't see it any more.")) return;
          t.disabled = true;
          await call(sb.rpc("market_set_status", { lid: t.dataset.id, what: m === "remove" ? "removed" : m, buyer: t.dataset.buyer || null }));
          M.feed = null; M.mine = null; await loadListing(t.dataset.id);
          toast({ renew: "Renewed for 60 days", remove: "Taken down", sold: "Marked as sold. Congratulations! 🎉" }[m]);
          if (m === "remove") location.hash = "#/market/mine"; else rerender();
        } else if (m === "report") {
          const why = prompt("What's wrong? Type a number:\n" + REASONS.map((r, i) => `${i + 1}. ${r.name}`).join("\n"), "1");
          if (why == null) return;
          const r = REASONS[parseInt(why, 10) - 1] || REASONS[REASONS.length - 1];
          const more = prompt("Anything else our team should know? (optional)") || "";
          await call(sb.rpc("market_report", { lid: t.dataset.id || null, tid: t.dataset.thread || null, why: r.id, more }));
          toast("Thanks. Our team will look at it.");
        } else if (m === "adm") {
          if (t.dataset.confirm && !confirm(t.dataset.confirm)) return;
          let why = null;
          if (t.dataset.ask) { why = prompt(t.dataset.ask); if (why == null) return; }
          t.disabled = true;
          // Verifying or declining: delete the photo ID first. We don't keep it after deciding.
          if (t.dataset.idpath && (t.dataset.what === "verify" || t.dataset.what === "refuse")) {
            const { error } = await sb.storage.from(ID_BUCKET).remove([t.dataset.idpath]);
            if (error) throw error;
          }
          await call(sb.rpc("market_admin", { what: t.dataset.what, target: t.dataset.id, why }));
          M.admin = null; M.feed = null; toast("Done"); rerender();
        }
      } catch (err) { acct.fail(err); t.disabled = false; }
    });

    // Redraw the dress preview as the seller changes the style or colours.
    document.addEventListener("change", (e) => {
      if (!e.target.matches('[data-mform="listing"] select[name^="look_"]')) return;
      const box = document.getElementById("mkLookArt"); const lk = readLook(e.target.form);
      if (box && lk) { box.innerHTML = lookPreview(lk); if (M.draft) M.draft.look = lk; }
    });

    // Warn before sending a message that mentions an unsafe way to pay.
    document.addEventListener("input", (e) => {
      if (!e.target.matches('[data-mform="send"] textarea')) return;
      const w = document.getElementById("mkWarn"); if (!w) return;
      const f = redFlags(e.target.value).filter((x) => x !== "an email address" && x !== "moving off the app");
      w.innerHTML = f.length ? `<div class="mk-flag">⚠️ ${esc(f.join(", "))} doesn't protect buyers. Please use PayPal Goods &amp; Services or a credit card.</div>` : "";
    });

    document.addEventListener("submit", async (e) => {
      const f = e.target.closest("[data-mform]"); if (!f) return;
      e.preventDefault();
      const kind = f.dataset.mform;
      if (kind === "listing") { saveListing(f); return; }
      if (kind === "fit") {
        const o = {}; MEASURES.forEach((m) => { const v = toInches(f[m.k].value); if (v) o[m.k] = v; });
        fits()[f.dataset.dancer] = o; ls.set("pid.market.dancer", f.dataset.dancer); A.save();
        toast("Saved"); M.onlyFits = false; location.hash = "#/market"; return;
      }
      if (!sb) return;
      const btn = f.querySelector("button:not([type=button])"); if (btn) btn.disabled = true;
      try {
        if (kind === "seller") {
          M.sellerForm = { fname: f.fname.value, region: f.region.value, country: f.country.value };
          const ev = evidence();
          const st = await call(sb.rpc("market_become_seller", { fname: f.fname.value.trim(), sid: f.dataset.school, reg: f.region.value.trim(), ctry: f.country.value, feis: ev.feis.slice(0, 60), adult: f.adult.checked }));
          if (!myCountry()) ls.set("pid.market.country", f.country.value);
          await loadMe();
          if (st === "approved") { toast("You're verified! Now list your dress."); location.hash = "#/market/new"; } else rerender();
        } else if (kind === "verify") {
          const items = [...f.querySelectorAll(".mk-vrow")].map((r) => {
            const i = r.dataset.i;
            return { feis: r.dataset.feis, date: r.dataset.date, number: f["num" + i].value.trim().slice(0, 10), link: f["link" + i].value.trim().slice(0, 300) };
          });
          const v0 = (M.me || {}).verification;
          if (!M.vid && !(v0 && v0.has_id)) { toast("Please add a photo of your driver's licence or passport"); if (btn) btn.disabled = false; return; }
          const same = !f.same || f.same.value !== "0";
          const school = { same, teacher: f.tname.value.trim(), contact: f.tcontact.value.trim() };
          if (!same) Object.assign(school, { name: f.sname.value.trim(), town: f.stown.value.trim(), country: f.sctry.value.trim() });
          // In the iPhone app, pay for the check through Apple first (once). The team sees the
          // Apple transaction number in the note and ticks "paid" after checking it.
          let msg = f.note.value;
          const P = window.PID_PAY;
          if (P && P.canBuy) {
            if (!P.owns("verified") && !(await P.buy("verified", true))) { if (btn) btn.disabled = false; return; }
            msg = (msg ? msg + "\n\n" : "") + "[Paid " + P.price("verified") + " a year through Apple" + (P.txn("verified") ? ", transaction " + P.txn("verified") : "") + "]";
          }
          // The photo ID goes into its own private folder. Older ID photos are removed once the new one is saved.
          if (M.vid) {
            const path = `${myId()}/id-${uuid()}.jpg`;
            const { error } = await sb.storage.from(ID_BUCKET).upload(path, M.vid.blob, { contentType: "image/jpeg", upsert: false });
            if (error) throw error;
            school.id = path;
          }
          await call(sb.rpc("market_request_verification", { dname: f.dname.value.trim(), items, msg, school }));
          if (school.id) {
            sb.storage.from(ID_BUCKET).list(myId(), { limit: 100 }).then(({ data }) => {
              const old = (data || []).map((x) => `${myId()}/${x.name}`).filter((x) => x !== school.id);
              if (old.length) sb.storage.from(ID_BUCKET).remove(old);
            }).catch(() => {});
          }
          M.vid = null;
          await loadMe(); toast("Sent. We'll email you when it's checked."); rerender();
        } else if (kind === "send") {
          const msg = f.msg.value.trim(); if (!msg) return;
          await call(sb.rpc("market_send", { tid: f.dataset.id, msg }));
          f.msg.value = "";
          await loadThread(f.dataset.id); M.inbox = null; rerender();
        } else if (kind === "review") {
          await call(sb.rpc("market_review", { lid: f.dataset.id, n: parseInt(f.stars.value, 10), msg: f.body.value }));
          await loadListing(f.dataset.id); toast("Thanks for your review!"); location.hash = "#/market/l/" + f.dataset.id;
        }
      } catch (err) { acct.fail(err); }
      if (btn && document.body.contains(btn)) btn.disabled = false;
    });
  };
})();
