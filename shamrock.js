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
    { at: 1200, name: "Shamrock legend", line: "Rainbows and sparkles. A legend!" }
  ];
  const MINS = [10, 15, 20, 30, 45, 60];
  const WHAT = ["Reel", "Light jig", "Slip jig", "Single jig", "Treble jig", "Hornpipe", "Set dance", "Drills", "Stretch & strength", "Class"];

  const LEAF = "M32 30C27 26 20 24 18.5 18C17 12 24 9.5 27.5 13.5C26.5 8 34 5 36.5 10.5C39 15 36 22 32 30Z";

  const stageOf = (mins) => { let i = 0; STAGES.forEach((s, k) => { if (mins >= s.at) i = k; }); return i; };
  const hm = (m) => { m = Math.round(m); const h = Math.floor(m / 60), r = m % 60; return h ? `${h}h${r ? " " + r + "m" : ""}` : `${r} min`; };

  // The shamrock picture. stage 0-7, mood: "happy" | "good" | "sleepy" | "nap". uid keeps ids apart.
  function art(stage, mood, opts) {
    opts = opts || {};
    const u = opts.uid || "s";
    const gold = stage >= 5;
    const fill = gold ? `url(#${u}g)` : "#2f9e44";
    const vein = gold ? "#fff3c4" : "#7cc98a";
    const stemH = [0, 24, 38, 52, 58, 60, 62, 64][stage];
    const sc = [0, 0.55, 0.95, 1.35, 1.45, 1.55, 1.6, 1.68][stage];
    const top = 150 - stemH;
    const vbTop = opts.small ? 0 : [96, 82, 58, 36, 30, 22, 8, 4][stage];
    const angles = stage === 1 ? [-62, 62] : stage >= 4 ? [-45, 45, -135, 135] : [0, 118, -118];
    const leaf = (a) => `<g transform="translate(100 ${top}) rotate(${a}) scale(${sc})"><path d="${LEAF}" transform="rotate(15) translate(-32 -30)" fill="${fill}" stroke="${gold ? "#c8930c" : "#237a33"}" stroke-width="0.9"/><path d="M0 0L-2 -14" transform="rotate(15)" stroke="${vein}" stroke-width="1" opacity=".8"/></g>`;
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
    const rainbow = stage >= 7 ? `<g fill="none" stroke-width="7" opacity=".55">${["#ff6b6b", "#ffa94d", "#ffd43b", "#69db7c", "#4dabf7", "#9775fa"].map((c, i) => `<path d="M${22 + i * 7} 150A${78 - i * 7} ${78 - i * 7} 0 0 1 ${178 - i * 7} 150" stroke="${c}"/>`).join("")}</g>` : "";
    const glow = stage >= 5 ? `<circle cx="100" cy="${top}" r="${30 + sc * 14}" fill="url(#${u}r)"/>` : "";
    const crown = stage >= 6 ? `<g transform="translate(100 ${top - sc * 24 - 6})"><path d="M-14 6L-16 -8L-7 -1L0 -12L7 -1L16 -8L14 6Z" fill="#ffd43b" stroke="#c8930c" stroke-width="1.4" stroke-linejoin="round"/><circle cx="0" cy="-12" r="2.4" fill="#f3836e"/><circle cx="-16" cy="-8" r="2" fill="#4dabf7"/><circle cx="16" cy="-8" r="2" fill="#4dabf7"/></g>` : "";
    const bonus = Math.min(12, opts.bonus || 0);
    const stars = (stage >= 5 ? [[48, 70, 6, 0], [154, 62, 5, 0.6], [140, 112, 4, 1.1], [58, 118, 4, 1.5]] : [])
      .concat(Array.from({ length: bonus }, (_, i) => { const a = (i / 12) * Math.PI * 2; return [100 + Math.cos(a) * 88, 96 + Math.sin(a) * 62, 3.5, i * 0.25]; }))
      .map((s) => sparkle(...s)).join("");
    const seed = stage === 0 ? `<g transform="translate(100 146)"><ellipse rx="9" ry="7" fill="#a0703c" stroke="#6b4720" stroke-width="1.4"/><path d="M-3 -2q3 -3 6 0" stroke="#d9a86c" stroke-width="1.4" fill="none" stroke-linecap="round"/><path d="M1 -7q2 -8 8 -9" stroke="#2f9e44" stroke-width="2.2" fill="none" stroke-linecap="round"/></g>` : "";
    const stem = stage > 0 ? `<path d="M100 152Q${stage >= 3 ? 96 : 98} ${152 - stemH / 2} 100 ${top}" stroke="#2b7a35" stroke-width="${stage >= 3 ? 4 : 3}" fill="none" stroke-linecap="round"/>` : "";
    const centre = stage >= 2 ? `<circle cx="100" cy="${top}" r="${2.4 + sc}" fill="${gold ? "#f5c542" : "#237a33"}"/>` : "";
    return `<svg class="sh-art ${mood}${opts.small ? " small" : ""}" viewBox="${opts.small ? "28 4 144 211" : `0 ${vbTop} 200 ${215 - vbTop}`}" role="img" aria-label="${esc(opts.label || STAGES[stage].name)}">
      <defs><linearGradient id="${u}g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#ffe066"/><stop offset=".55" stop-color="#f5b82e"/><stop offset="1" stop-color="#d48c0a"/></linearGradient>
      <radialGradient id="${u}r"><stop offset="0" stop-color="#ffe9a3" stop-opacity=".9"/><stop offset="1" stop-color="#ffe9a3" stop-opacity="0"/></radialGradient></defs>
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
    const newId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);

    // Add practice for a dancer, then bounce the shamrock (and celebrate if it reached a new stage).
    function feed(dn, items) {
      const name = petName(dn), before = stageOf(total(dn.id));
      items.forEach((x) => log().push(Object.assign({ id: newId(), dancerId: dn.id, what: [] }, x)));
      A.save();
      const after = stageOf(total(dn.id)), mins = items.reduce((a, x) => a + x.mins, 0);
      fedJust = true; A.rerender();
      if (after > before && window.PID_CELEBRATE) {
        setTimeout(() => window.PID_CELEBRATE(`${name} grew!`, `Now a ${STAGES[after].name}. ${STAGES[after].line}`, { shamrocks: true }), 700);
      } else A.toast(`Yum! +${hm(mins)} for ${name} ☘️`);
    }

    // ---- Strava import ----
    // Strava's sign-in code is swapped for tokens by the "strava" Supabase function (it holds the
    // client secret). Tokens stay on this phone in their own key, so they're not in the backup file.
    // Apple Watch, Garmin, Fitbit, Wahoo, COROS and Polar can all send workouts to Strava.
    const strava = (function () {
      const C = window.PID_CONFIG || {};
      const KEY = "pid.strava";
      const st = { list: null, busy: false, err: "" };
      const get = () => { try { return JSON.parse(localStorage.getItem(KEY) || "null"); } catch (e) { return null; } };
      const put = (v) => { try { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); } catch (e) { /* ignore */ } };
      const on = () => !!(C.stravaClientId && C.supabaseUrl);
      const fnUrl = () => C.supabaseUrl.replace(/\/$/, "") + "/functions/v1/strava";
      const back = () => location.origin + location.pathname;
      async function call(body) {
        const r = await fetch(fnUrl(), { method: "POST", headers: { "content-type": "application/json", apikey: C.supabaseKey || "" }, body: JSON.stringify(body) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { const e = new Error(j.error || "strava"); e.code = j.error; throw e; }
        return j;
      }
      function connect(dn) {
        const u = new URL("https://www.strava.com/oauth/authorize");
        u.search = new URLSearchParams({ client_id: C.stravaClientId, redirect_uri: back(), response_type: "code", approval_prompt: "auto", scope: "activity:read_all", state: "strava:" + dn.id }).toString();
        location.href = u.toString();
      }
      // Coming back from Strava's sign-in page: ?code=…&state=strava:<dancerId>
      async function finish() {
        const q = new URLSearchParams(location.search); const state = q.get("state") || "";
        if (!state.startsWith("strava:")) return;
        const id = state.slice(7), code = q.get("code");
        history.replaceState(null, "", back() + "#/practice/" + encodeURIComponent(id));
        if (!code || !on()) { A.toast(q.get("error") ? "Strava wasn't connected" : "Couldn't connect Strava"); A.rerender(); return; }
        st.busy = true; A.rerender();
        try {
          const j = await call({ code });
          if (j.tokens) put({ refresh: j.tokens.refresh, name: (j.athlete && j.athlete.firstname) || "" });
          st.list = j.activities || []; A.toast("Strava connected");
        } catch (e) { st.err = "Couldn't connect Strava. Please try again."; }
        st.busy = false; A.rerender();
      }
      async function load() {
        const t = get(); if (!t) return;
        st.busy = true; st.err = ""; A.rerender();
        try {
          const j = await call({ refresh: t.refresh });
          if (j.tokens) put(Object.assign(t, { refresh: j.tokens.refresh }));
          st.list = j.activities || [];
        } catch (e) {
          if (e.code === "strava_sign_in") { put(null); st.err = "Strava asked to sign in again. Tap Connect with Strava."; }
          else st.err = e.code === "busy" ? "Strava is busy right now. Try again in 15 minutes." : "Couldn't reach Strava. Check your connection and try again.";
        }
        st.busy = false; A.rerender();
      }
      async function disconnect() {
        const t = get(); put(null); st.list = null;
        if (t) call({ refresh: t.refresh, deauth: true }).catch(() => {});
        A.toast("Strava disconnected"); A.rerender();
      }
      const DANCY = /danc|irish|feis|reel|jig|hornpipe|ceili|céilí|step|practi|class|treble|hard ?shoe|soft ?shoe|drill/i;
      const imported = () => { const m = {}; log().forEach((p) => { if (p.ext) m[p.ext] = 1; }); return m; };
      const minsOf = (a) => Math.max(1, Math.min(300, Math.round(a.secs / 60)));
      function card(dn) {
        if (!on()) return `<section class="card sh-sync"><h3 style="margin:0 0 4px">⌚ Fitness trackers</h3><p class="small muted" style="margin:0">Importing practice from Strava (and the Apple Watch, Garmin and Fitbit through it) is coming soon.</p></section>`;
        const t = get();
        if (!t) return `<section class="card sh-sync"><h3 style="margin:0 0 4px">⌚ Use a fitness tracker?</h3>
          <p class="small muted" style="margin:0 0 10px">Connect Strava to bring in practice from an Apple Watch, Garmin, Fitbit or the Strava app. You pick which workouts count.</p>
          <button type="button" class="btn block sh-strava" data-sh-strava="connect">Connect with Strava</button>
          ${st.err ? `<p class="small" style="color:var(--warn);margin:8px 0 0">${esc(st.err)}</p>` : ""}</section>`;
        const done = imported();
        const list = (st.list || []).filter((a) => !done[a.id] && a.secs >= 60);
        return `<section class="card sh-sync"><div class="row between"><h3 style="margin:0">⌚ Strava${t.name ? ` <span class="small muted">· ${esc(t.name)}</span>` : ""}</h3><button type="button" class="btn plain sm" data-sh-strava="off">Disconnect</button></div>
          ${st.busy ? `<p class="small muted">Checking Strava…</p>` : st.err ? `<p class="small" style="color:var(--warn)">${esc(st.err)}</p><button type="button" class="btn ghost block" data-sh-strava="load">Try again</button>`
          : st.list == null ? `<p class="small muted" style="margin:4px 0 10px">See workouts from the last 60 days and add the dance ones to ${esc(petName(dn))}.</p><button type="button" class="btn block sh-strava" data-sh-strava="load">Import from Strava</button>`
          : !list.length ? `<p class="small muted">No new workouts from the last 60 days. Everything's been added.</p><button type="button" class="btn ghost block" data-sh-strava="load">Check again</button>`
          : `<form id="shStrava"><p class="small muted" style="margin:4px 0 6px">Tick the workouts that were dance practice for ${esc(dn.name)}.</p>
            ${list.map((a) => `<label class="dance-row sh-act"><input type="checkbox" name="act" value="${esc(a.id)}" ${DANCY.test(a.name + " " + a.type) ? "checked" : ""}><span class="name">${esc(a.name || a.type || "Workout")}<br><span class="small muted">${esc(A.fmtDate(a.start.slice(0, 10)))} · ${esc(hm(minsOf(a)))}${a.type ? " · " + esc(a.type.replace(/([a-z])([A-Z])/g, "$1 $2")) : ""}</span></span></label>`).join("")}
            <button class="btn block" style="margin-top:10px">Feed the shamrock 💧</button></form>`}
          <p class="small muted sh-powered">Powered by Strava</p></section>`;
      }
      function wire(dn) {
        const f = document.getElementById("shStrava"); if (!f) return;
        f.addEventListener("submit", (e) => {
          e.preventDefault();
          const ids = Array.from(f.querySelectorAll('input[name="act"]:checked')).map((x) => x.value);
          if (!ids.length) { A.toast("Tick at least one workout"); return; }
          const td = today();
          const items = (st.list || []).filter((a) => ids.includes(a.id)).map((a) => {
            const d = /^\d{4}-\d{2}-\d{2}/.test(a.start) ? a.start.slice(0, 10) : td;
            return { date: d > td ? td : d, mins: minsOf(a), what: [], src: "strava", ext: a.id, title: a.name.slice(0, 80) };
          });
          feed(dn, items);
        });
      }
      return { on, get, card, wire, connect, load, disconnect, finish };
    })();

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
      const bonus = st === 7 ? Math.floor((mins - STAGES[7].at) / 600) : 0;
      const pct = next ? Math.round(((mins - STAGES[st].at) / (next.at - STAGES[st].at)) * 100) : 100;
      return { mins, st, next, pct, bonus };
    }

    // Monday-first week of dates
    function thisWeek() {
      const d = new Date(today() + "T12:00:00"); const dow = (d.getDay() + 6) % 7;
      return Array.from({ length: 7 }, (_, i) => { const x = new Date(d); x.setDate(d.getDate() - dow + i); x.setMinutes(x.getMinutes() - x.getTimezoneOffset()); return x.toISOString().slice(0, 10); });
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
          ${art(I.st, md.m, { uid: "m", bonus: I.bonus, label: `${name}, ${STAGES[I.st].name}, ${md.t}` })}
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

        ${strava.card(dn)}

        <section class="card">
          <div class="row between"><h3 style="margin:0">This week</h3><span class="small muted">${wkDays} day${wkDays === 1 ? "" : "s"} · ${esc(hm(wkTotal))}</span></div>
          <div class="sh-week">${wk.map((d) => { const m = wkMins(d); return `<div class="${m ? "on" : ""}${d === td ? " today" : ""}"><span class="dot">${m ? "☘️" : ""}</span><span class="small">${new Date(d + "T12:00:00").toLocaleDateString(undefined, { weekday: "narrow" })}</span></div>`; }).join("")}</div>
          <p class="small muted" style="margin:8px 0 0">All time: <strong>${esc(hm(I.mins))}</strong> of practice</p>
        </section>

        <section class="card">
          <h3 style="margin:0 0 8px">Shamrock garden</h3>
          <div class="sh-garden">${STAGES.map((st, i) => `<div class="${i <= I.st ? "got" : "locked"}">${i <= I.st ? art(i, "good", { uid: "g" + i, small: true }) : `<span class="sh-lock" aria-hidden="true">🔒</span>`}<span class="small"><strong>${esc(st.name)}</strong><br>${i <= I.st ? esc(st.line) : esc(hm(st.at)) + " of practice"}</span></div>`).join("")}</div>
        </section>

        ${recent.length ? `<section class="card"><h3 style="margin:0 0 6px">Recent practice</h3>
          ${recent.map((p) => `<div class="dance-row"><span class="name">${esc(A.fmtDate(p.date))} · <strong>${esc(hm(p.mins))}</strong>${p.src === "strava" ? `<br><span class="small muted">${esc(p.title || "Workout")} · from Strava</span>` : p.what && p.what.length ? `<br><span class="small muted">${esc(p.what.join(", "))}</span>` : ""}</span><button type="button" class="btn plain sm" data-sh-del="${esc(p.id)}" aria-label="Delete this practice">✕</button></div>`).join("")}</section>` : ""}

        <p class="small muted center" style="margin:14px 8px">${esc(name)} never wilts. If it's been a while, it just naps until the next practice. Practice is saved only on this phone.</p>`,
        after() {
          const f = document.getElementById("shFeed");
          const other = f.querySelector(".sh-other-field");
          f.addEventListener("change", () => { other.hidden = f.mins.value !== "other"; if (!other.hidden) f.otherMins.focus(); });
          f.addEventListener("submit", (e) => {
            e.preventDefault();
            const mins = f.mins.value === "other" ? parseInt(f.otherMins.value, 10) : parseInt(f.mins.value, 10);
            if (!(mins > 0 && mins <= 300)) { A.toast("How many minutes? (1 to 300)"); return; }
            const date = /^\d{4}-\d{2}-\d{2}$/.test(f.date.value) && f.date.value <= today() ? f.date.value : today();
            const what = Array.from(f.querySelectorAll('input[name="what"]:checked')).map((x) => x.value);
            feed(dn, [{ date, mins, what }]);
          });
          if (strava.on()) strava.wire(dn);
        }
      };
    }

    document.getElementById("app").addEventListener("click", (e) => {
      const t = e.target.closest("[data-sh-del], [data-sh-rename], [data-sh-strava]"); if (!t) return;
      const s = S();
      if (t.dataset.shStrava) {
        const id = (location.hash.split("/")[2] || "");
        const dn = s.dancers.find((d) => d.id === id) || s.dancers[0]; if (!dn) return;
        const a = t.dataset.shStrava;
        if (a === "connect") strava.connect(dn);
        else if (a === "load") strava.load();
        else if (a === "off" && confirm("Disconnect Strava? Practice you already added stays.")) strava.disconnect();
        return;
      }
      if (t.dataset.shDel) {
        if (!confirm("Delete this practice?")) return;
        s.practice = log().filter((p) => p.id !== t.dataset.shDel); A.save(); A.rerender(); return;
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
    strava.finish();
    // A small card for the home screen and the dancer page.
    A.ext.shamrockTile = function (dn) {
      const s = S(); dn = dn || s.dancers[0];
      if (!dn) return `<a class="tile wide sh-tile" href="#/practice">${art(0, "good", { uid: "t", small: true })}<span><strong>Feed your shamrock</strong><span>Log practice and watch a shamrock grow from a seed to a golden champion</span></span></a>`;
      const I = info(dn.id), md = moodOf(dn.id);
      return `<a class="tile wide sh-tile" href="#/practice/${dn.id}">${art(I.st, md.m, { uid: "t", small: true, bonus: I.bonus })}<span><strong>Feed ${esc(petName(dn))}</strong><span>${esc(dn.name)}'s shamrock · ${esc(STAGES[I.st].name)} · ${esc(md.t)}</span></span></a>`;
    };
    A.ext.forgetPractice = (id) => { const s = S(); s.practice = log().filter((p) => p.dancerId !== id); };
  };
  window.PID_SHAMROCK.STAGES = STAGES; // for tests
})();
