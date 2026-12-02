/* Feis bag sort: a sorting puzzle. Feis gear is jumbled across bags; tap a bag to pick up its top
   item(s), then tap another bag to drop them on the same kind of item or into an empty bag.
   Fill every bag with one kind of item to pack it. Levels are made from the level number, so
   everyone gets the same Level 5, and every level is checked to be solvable before it's shown.
   Progress stays on this phone. */
(function () {
  "use strict";

  const CAP = 4; // items per bag
  const ITEMS = [
    { e: "👟", svg: '<svg viewBox="0 0 64 62" width="1em" height="1em"><path d="M23.5 19C18 14 22 8 32 6.5M26.5 18C28 13 30 9 32 6.5M41 18C46 13 42 8 32 6.5M38 18C36 13 34 9 32 6.5" stroke="#111" stroke-width="1.8" fill="none" stroke-linecap="round"/><path d="M32 6.5C28 2 23 1.5 23.5 4.5C24 7.5 28.5 7 32 6.5C36 2 41 1.5 40.5 4.5C40 7.5 35.5 7 32 6.5" stroke="#111" stroke-width="1.8" fill="none" stroke-linecap="round"/><circle cx="32" cy="6.5" r="1.5" fill="#111"/><g transform="translate(27 17) rotate(30) scale(.95)"><clipPath id="ghL"><path d="M0 -2C-3 2 -6 10 -7.5 20C-9 30 -8.5 38 -4 41.5C-1 43.5 3 43.5 5.5 41C9 37.5 9.5 30 8.5 20C7.5 10 4 3 0 -2Z"/></clipPath><g clip-path="url(#ghL)"><path d="M-4.2 3 L6 10 L-6.8 17 L7 24 L-6.6 31 M4.2 3 L-6 10 L6.8 17 L-7 24 L6.6 31" stroke="#111" stroke-width="1.9" fill="none" stroke-linejoin="miter"/><path d="M-10 32Q0 30 10 33V46H-10Z" fill="#111"/><path d="M-9 0L-4.5 0Q-7 18 -7.5 46H-12Z" fill="#111"/></g><path d="M0 -2C-3 2 -6 10 -7.5 20C-9 30 -8.5 38 -4 41.5C-1 43.5 3 43.5 5.5 41C9 37.5 9.5 30 8.5 20C7.5 10 4 3 0 -2Z" fill="none" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/></g><g transform="translate(37.5 16) rotate(-12) scale(.95) scale(-1 1)"><clipPath id="ghR"><path d="M0 -2C-3 2 -6 10 -7.5 20C-9 30 -8.5 38 -4 41.5C-1 43.5 3 43.5 5.5 41C9 37.5 9.5 30 8.5 20C7.5 10 4 3 0 -2Z"/></clipPath><g clip-path="url(#ghR)"><path d="M-4.2 3 L6 10 L-6.8 17 L7 24 L-6.6 31 M4.2 3 L-6 10 L6.8 17 L-7 24 L6.6 31" stroke="#111" stroke-width="1.9" fill="none" stroke-linejoin="miter"/><path d="M-10 32Q0 30 10 33V46H-10Z" fill="#111"/><path d="M-9 0L-4.5 0Q-7 18 -7.5 46H-12Z" fill="#111"/></g><path d="M0 -2C-3 2 -6 10 -7.5 20C-9 30 -8.5 38 -4 41.5C-1 43.5 3 43.5 5.5 41C9 37.5 9.5 30 8.5 20C7.5 10 4 3 0 -2Z" fill="none" stroke="#111" stroke-width="2.4" stroke-linejoin="round"/></g></svg>', n: "Ghillies", t: "Soft shoes that lace up, worn by girls for reels and jigs.", c: "#fde6e1" },
    { e: "👞", black: true, n: "Hard shoes", t: "Their tips and heels make the beats in treble jigs and hornpipes.", c: "#e7dccf" },
    { e: "🧦", svg: '<svg viewBox="0 0 64 64" width="1em" height="1em"><path d="M10 9H22V38Q22 43 27 45H31V57H17Q10 57 10 50Z" fill="#fff" stroke="#8fa0a0" stroke-width="2" stroke-linejoin="round"/><rect x="9" y="8" width="14" height="5" rx="2" fill="#fff" stroke="#8fa0a0" stroke-width="2"/><path d="M26 5H39V36Q39 41 44 43H52Q58 43 58 50Q58 57 51 57H33Q26 57 26 49Z" fill="#fff" stroke="#8fa0a0" stroke-width="2" stroke-linejoin="round"/><rect x="25" y="4" width="15" height="5" rx="2" fill="#fff" stroke="#8fa0a0" stroke-width="2"/><path d="M28 12q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M33 12q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28 19q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M33 19q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28 26q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M33 26q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M28 33q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M33 33q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M31 40q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M36 46q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M41 50q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M46 50q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M51 50q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/><path d="M31 51q2.2-2.4 4.4 0" stroke="#c3cfcf" stroke-width="1.6" fill="none" stroke-linecap="round"/></svg>', n: "Poodle socks", t: "The white, bumpy socks. Always pack a spare pair!", c: "#cfe2e6" },
    { e: "🥇", n: "Medals", t: "Prizes for placing well at a feis.", c: "#fbefc4" },
    { e: "👑", n: "Tiaras", t: "Sparkly headpieces some solo dancers wear on stage.", c: "#efe3fb" },
    { e: "☘️", svg: '<svg viewBox="4 4 56 56" width="1em" height="1em"><path d="M32 30Q34 44 44 54" stroke="#2b7a35" stroke-width="3.2" fill="none" stroke-linecap="round"/><path d="M32 30C27 26 20 24 18.5 18C17 12 24 9.5 27.5 13.5C26.5 8 34 5 36.5 10.5C39 15 36 22 32 30Z" fill="#2f9e44" transform="rotate(-8 32 30)"/><path d="M32 30C27 26 20 24 18.5 18C17 12 24 9.5 27.5 13.5C26.5 8 34 5 36.5 10.5C39 15 36 22 32 30Z" fill="#2f9e44" transform="rotate(112 32 30)"/><path d="M32 30C27 26 20 24 18.5 18C17 12 24 9.5 27.5 13.5C26.5 8 34 5 36.5 10.5C39 15 36 22 32 30Z" fill="#2f9e44" transform="rotate(232 32 30)"/><path d="M32 30L28 21M32 30L40 33M32 30L24 35" stroke="#7cc98a" stroke-width="1" opacity=".8"/></svg>', n: "Shamrocks", t: "The three-leaf clover of Ireland, a lucky charm for feis day.", c: "#d8f1d9" },
    { e: "🧴", svg: '<svg viewBox="0 0 64 64" width="1em" height="1em"><rect x="15" y="22" width="34" height="32" rx="4" fill="#f7f7f7" stroke="#8fa0a0" stroke-width="1.6"/><path d="M15 31H49V45H15Z" fill="#f3836e"/><text x="32" y="41.5" font-size="9" font-weight="800" text-anchor="middle" fill="#fff" font-family="Arial,sans-serif">GLUE</text><ellipse cx="32" cy="54" rx="17" ry="4.5" fill="#e6ecec" stroke="#8fa0a0" stroke-width="1.6"/><ellipse cx="32" cy="10" rx="17" ry="4" fill="#eef3f3" stroke="#8fa0a0" stroke-width="1.6"/><path d="M15 14Q15 9 20 9H44Q49 9 49 14V22H15Z" fill="#dfe9ea" stroke="#8fa0a0" stroke-width="1.6"/><ellipse cx="32" cy="22" rx="17" ry="4" fill="#eef3f3" stroke="#8fa0a0" stroke-width="1.6"/><path d="M19 26V51" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".9"/></svg>', n: "Sock glue", t: "A twist-up glue stick that keeps poodle socks from slipping down.", c: "#dbe9fb" },
    { e: "🏆", n: "Trophies", t: "Big prizes for top placings.", c: "#f7e1c6" },
    { e: "🎻", n: "Fiddles", t: "A classic Irish dance instrument, often heard at a feis.", c: "#f3d6d0" },
    { e: "🥨", n: "Snacks", t: "Every feis bag needs some for the long waits between dances.", c: "#f6e8d6" },
    { e: "⬛", svg: '<svg viewBox="4 10 56 48" width="1em" height="1em"><path d="M41 44L49 56L43 58.5L35 46Z" fill="#111" stroke="#000" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 28V40A24 10 0 0 0 56 40V28Z" fill="#111" stroke="#000" stroke-width="1.5"/><ellipse cx="32" cy="28" rx="24" ry="10" fill="#2a2a2a" stroke="#000" stroke-width="1.5"/><ellipse cx="32" cy="28" rx="18" ry="7.5" fill="none" stroke="#000" stroke-width=".7" opacity=".5"/><ellipse cx="32" cy="28" rx="12" ry="5" fill="#d9c7a7" stroke="#b49a6e" stroke-width="1.2"/><ellipse cx="32" cy="28.6" rx="9.5" ry="3.8" fill="#e4e8ea"/></svg>', n: "Black electrical tape", t: "Handy for quick fixes on feis day, like keeping hard shoe straps and buckles in place.", c: "#e4e8ea" },
    { e: "⬜", svg: '<svg viewBox="4 10 56 48" width="1em" height="1em"><path d="M41 44L49 56L43 58.5L35 46Z" fill="#e9eeee" stroke="#8fa0a0" stroke-width="1.3" stroke-linejoin="round"/><path d="M8 28V40A24 10 0 0 0 56 40V28Z" fill="#e9eeee" stroke="#8fa0a0" stroke-width="1.5"/><ellipse cx="32" cy="28" rx="24" ry="10" fill="#ffffff" stroke="#8fa0a0" stroke-width="1.5"/><ellipse cx="32" cy="28" rx="18" ry="7.5" fill="none" stroke="#8fa0a0" stroke-width=".7" opacity=".5"/><ellipse cx="32" cy="28" rx="12" ry="5" fill="#d9c7a7" stroke="#b49a6e" stroke-width="1.2"/><ellipse cx="32" cy="28.6" rx="9.5" ry="3.8" fill="#ece6f7"/></svg>', n: "White electrical tape", t: "For quick fixes that blend in with white poodle socks.", c: "#ece6f7" },
    { e: "🥤", svg: '<svg viewBox="0 0 64 64" width="1em" height="1em"><rect x="26" y="3" width="12" height="8" rx="2" fill="#1f2d3d"/><rect x="29" y="0.5" width="6" height="4" rx="1.5" fill="#f3836e"/><path d="M24 11H40L43 17V58Q43 62 39 62H25Q21 62 21 58V17Z" fill="#3aa0f0" stroke="#1f6fb0" stroke-width="1.6" stroke-linejoin="round"/><path d="M21 26H43V44H21Z" fill="#fff"/><text x="32" y="38.6" font-size="7" font-weight="900" text-anchor="middle" fill="#e2563e" font-family="Arial,Helvetica,sans-serif" textLength="19.5" lengthAdjust="spacingAndGlyphs">SPORTS</text><path d="M25 47V57" stroke="#fff" stroke-width="2.4" stroke-linecap="round" opacity=".6"/></svg>', n: "Sports drinks", t: "Dancing is thirsty work! A drink between rounds helps.", c: "#d8ecf8" },
    { e: "🖌️", svg: '<svg viewBox="0 0 64 64" width="1em" height="1em"><g transform="rotate(35 32 32)"><path d="M25 6Q32 -4 39 6Q43 13 39 20H25Q21 13 25 6Z" fill="#e8b4a6" stroke="#b98276" stroke-width="1.2"/><path d="M28 6Q32 2 36 6" stroke="#fff" stroke-width="1.6" fill="none" opacity=".7"/><rect x="26" y="19" width="12" height="8" rx="1.5" fill="#c9ccd1" stroke="#8b9096" stroke-width="1.2"/><path d="M27.5 27H36.5L35 60Q32 63 29 60Z" fill="#1a1a1a"/></g></svg>', n: "Makeup brushes", t: "For stage makeup touch-ups before going on.", c: "#f5e1ea" },
    { e: "💄", n: "Lipstick", t: "A little color so faces don't wash out under the stage lights.", c: "#fbe0e6" }
  ];
  const KEY = "pid.sort";

  // ---------- small helpers ----------
  function hash(str) { let h = 2166136261; for (let i = 0; i < str.length; i++) { h ^= str.charCodeAt(i); h = Math.imul(h, 16777619); } return h >>> 0; }
  function rng(seed) { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
  const top = (b) => b[b.length - 1];
  const done = (b) => b.length === CAP && b.every((x) => x === b[0]);
  const solved = (bags) => bags.every((b) => !b.length || done(b));
  const clone = (bags) => bags.map((b) => b.slice());
  // How many of the same item sit together on top of a bag.
  function run(b) { let k = 0; for (let i = b.length - 1; i >= 0 && b[i] === top(b); i--) k++; return k; }
  function canMove(bags, f, t) {
    const a = bags[f], b = bags[t];
    if (f === t || !a.length || b.length >= CAP || done(a)) return false;
    return !b.length || top(b) === top(a);
  }
  function doMove(bags, f, t) {
    const a = bags[f], b = bags[t];
    const k = Math.min(run(a), CAP - b.length);
    for (let i = 0; i < k; i++) b.push(a.pop());
    return k;
  }

  // Levels get harder by adding more kinds of gear. There are always two empty bags to start.
  function kindsFor(level) { return Math.min(10, ITEMS.length, 3 + Math.floor((level - 1) / 2)); } // at most 10 kinds so the bags fit on a phone

  // Depth-first search for a way to finish. Returns the moves, or null if none found within the limit.
  function solve(start, limit) {
    const seen = new Set();
    const key = (bags) => bags.map((b) => b.join(".")).sort().join("|");
    let nodes = 0;
    const path = [];
    function go(bags) {
      if (solved(bags)) return true;
      if (++nodes > (limit || 40000)) return false;
      const k = key(bags); if (seen.has(k)) return false; seen.add(k);
      const moves = [];
      for (let f = 0; f < bags.length; f++) {
        const a = bags[f]; if (!a.length || done(a)) continue;
        const uniform = run(a) === a.length;
        let emptyTried = false;
        for (let t = 0; t < bags.length; t++) {
          if (!canMove(bags, f, t)) continue;
          if (!bags[t].length) { if (uniform || emptyTried) continue; emptyTried = true; } // pointless or repeat moves
          // Prefer moves that build on a matching item over moves into an empty bag.
          moves.push([f, t, bags[t].length ? 0 : 1]);
        }
      }
      moves.sort((x, y) => x[2] - y[2]);
      for (const [f, t] of moves) {
        const nb = clone(bags); doMove(nb, f, t); path.push([f, t]);
        if (go(nb)) return true;
        path.pop();
      }
      return false;
    }
    return go(clone(start)) ? path.slice() : null;
  }

  function makeLevel(level) {
    const kinds = kindsFor(level);
    for (let attempt = 0; attempt < 60; attempt++) {
      const r = rng(hash("bagsort|" + level + "|" + attempt));
      // Which gear shows up changes from level to level.
      const pick = ITEMS.map((_, i) => i);
      for (let i = pick.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [pick[i], pick[j]] = [pick[j], pick[i]]; }
      const use = pick.slice(0, kinds);
      const all = [];
      use.forEach((k) => { for (let i = 0; i < CAP; i++) all.push(k); });
      for (let i = all.length - 1; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [all[i], all[j]] = [all[j], all[i]]; }
      const bags = [];
      for (let i = 0; i < kinds; i++) bags.push(all.slice(i * CAP, i * CAP + CAP));
      bags.push([], []);
      // No bag should start packed or nearly packed, so every bag needs some work.
      if (bags.some((b) => b.length && run(b) >= 3)) continue;
      if (solve(bags, 30000)) return bags;
    }
    // Fallback (shouldn't happen): a gentle shuffle that is always solvable.
    const bags = [];
    for (let i = 0; i < kinds; i++) bags.push([i, i, i, (i + 1) % kinds]);
    bags.push([], []);
    return bags;
  }

  const ls = {
    load() { try { return Object.assign({ level: 1, best: {}, cur: null }, JSON.parse(localStorage.getItem(KEY) || "{}")); } catch (e) { return { level: 1, best: {}, cur: null }; } },
    save(N) { try { localStorage.setItem(KEY, JSON.stringify(N)); } catch (e) { /* still playable */ } }
  };

  window.PID_SORT = function (A) {
    const { esc } = A;
    let N = ls.load();
    let G = null; // { level, bags, kinds, moves, spare, hist: [], sel: -1, hint: null, won }

    function begin(level) {
      const bags = makeLevel(level);
      G = { level, bags, moves: 0, spare: false, hist: [], sel: -1, hint: null, won: false };
      N.cur = { level, bags, moves: 0, spare: false };
      ls.save(N);
    }
    function ensure() {
      N = ls.load();
      if (G) return;
      const c = N.cur;
      if (c && c.level && Array.isArray(c.bags)) G = { level: c.level, bags: c.bags, moves: c.moves || 0, spare: !!c.spare, hist: [], sel: -1, hint: null, won: false };
      else begin(N.level);
    }
    function persist() { N.cur = { level: G.level, bags: G.bags, moves: G.moves, spare: G.spare }; ls.save(N); }

    // Ghillies, poodle socks, sock glue, shamrocks, tape, sports drinks and makeup brushes are drawn for the app. Hard shoes are the shoe emoji turned black; the rest are emoji.
    const art = (it) => it.svg || (it.black ? `<span class="bs-black">${it.e}</span>` : it.e);
    function itemHtml(k, extra) {
      const it = ITEMS[k];
      return `<span class="bs-item${extra || ""}" style="--c:${it.c}" title="${esc(it.n)}"><span aria-hidden="true">${art(it)}</span></span>`;
    }
    function bagHtml(b, i) {
      const lifted = G.sel === i ? run(b) : 0;
      const hint = G.hint && (G.hint[0] === i ? " hint-from" : G.hint[1] === i ? " hint-to" : "");
      const items = b.map((k, j) => itemHtml(k, j >= b.length - lifted ? " up" : "")).join("");
      const label = b.length ? b.map((k) => ITEMS[k].n).join(", ") : "empty";
      return `<button type="button" class="bs-bag${done(b) ? " packed" : ""}${G.sel === i ? " sel" : ""}${hint || ""}" data-bs-bag="${i}" aria-label="Bag ${i + 1}: ${esc(label)}${done(b) ? ", packed" : ""}">
        <span class="bs-handle" aria-hidden="true"></span>
        <span class="bs-stack">${items}</span>
        ${done(b) ? `<span class="bs-tick" aria-hidden="true">✓</span>` : ""}
      </button>`;
    }
    function boardHtml() {
      const n = G.bags.length;
      const cols = n <= 6 ? n : Math.ceil(n / 2);
      return `<div class="bs-board${n > 6 ? " two" : ""}" id="bsBoard" style="--cols:${cols}">${G.bags.map(bagHtml).join("")}</div>`;
    }
    function statsHtml() {
      const packed = G.bags.filter(done).length;
      return `<span>Level ${G.level}</span><span>${packed} of ${kindsFor(G.level)} packed · ${G.moves} move${G.moves === 1 ? "" : "s"}</span>`;
    }
    function paint() {
      const bd = document.getElementById("bsBoard"); if (!bd) return;
      bd.outerHTML = boardHtml();
      const st = document.getElementById("bsStats"); if (st) st.innerHTML = statsHtml();
      const u = document.querySelector("[data-bs-undo]"); if (u) u.disabled = !G.hist.length;
      const s = document.querySelector("[data-bs-spare]"); if (s) s.disabled = G.spare;
    }
    function say(html) { const el = document.getElementById("bsTip"); if (el) { el.hidden = !html; el.innerHTML = html || ""; } }

    function screen() {
      ensure();
      const head = { title: "Feis bag sort", tab: "home", back: true };
      if (G.won) {
        const best = N.best[G.level];
        return Object.assign(head, { html: `
          <section class="card tq-done bs-won">
            <div class="tq-big">🎒✨</div>
            <h3>Level ${G.level} packed!</h3>
            <p class="muted">Every bag is ready for the feis, in ${G.moves} moves.${best && best < G.moves ? ` Your best for this level is ${best}.` : ""}</p>
            <button type="button" class="btn block" data-bs-next>Next level</button>
            <button type="button" class="btn ghost block" data-bs-replay style="margin-top:8px">Play level ${G.level} again</button>
          </section>
          <h3 class="tq-review-h">What you packed</h3>
          ${Array.from(new Set(G.bags.filter((b) => b.length).map((b) => b[0]))).map((k) => `<div class="card tq-review bs-review">${itemHtml(k)}<div><strong>${esc(ITEMS[k].n)}</strong><div class="small muted">${esc(ITEMS[k].t)}</div></div></div>`).join("")}` });
      }
      return Object.assign(head, { html: `
        <div class="ws-top"><div class="small muted ws-note">${G.level <= 2 ? "Tap a bag to pick up the top item, then tap another bag to drop it on the same item or into an empty bag. Fill each bag with one kind of gear to pack it!" : "Fill each bag with one kind of gear. Drop items on the same item or into an empty bag."}</div></div>
        <div class="row between ws-stats small" id="bsStats">${statsHtml()}</div>
        ${boardHtml()}
        <div class="card ws-hint" id="bsTip" hidden></div>
        <div class="bs-tools">
          <button type="button" class="btn ghost sm" data-bs-undo ${G.hist.length ? "" : "disabled"}>↶ Undo</button>
          <button type="button" class="btn ghost sm" data-bs-hint>💡 Hint</button>
          <button type="button" class="btn ghost sm" data-bs-spare ${G.spare ? "disabled" : ""}>＋ Spare bag</button>
          <button type="button" class="btn ghost sm" data-bs-restart>⟲ Restart</button>
        </div>
        ${G.level > 1 ? `<p class="small muted" style="text-align:center">You've reached level ${N.level}. Levels add more kinds of gear as you go.</p>` : `<p class="small muted" style="text-align:center">Stuck? Undo as much as you like, ask for a hint, or add one spare bag per level.</p>`}` });
    }

    function tap(i) {
      if (!G || G.won) return;
      G.hint = null;
      const b = G.bags[i];
      if (G.sel < 0) {
        if (!b.length || done(b)) { buzz(i); return; }
        G.sel = i; paint(); return;
      }
      if (G.sel === i) { G.sel = -1; paint(); return; }
      const f = G.sel;
      if (!canMove(G.bags, f, i)) {
        // Tapping another bag that can be picked up switches to it.
        if (b.length && !done(b)) { G.sel = i; paint(); } else { G.sel = -1; paint(); buzz(i); }
        return;
      }
      G.hist.push(clone(G.bags));
      if (G.hist.length > 200) G.hist.shift();
      doMove(G.bags, f, i);
      G.moves++; G.sel = -1;
      persist(); paint();
      const el = document.querySelector(`[data-bs-bag="${i}"]`);
      if (el) el.classList.add("drop");
      if (navigator.vibrate) try { navigator.vibrate(12); } catch (e) { /* ignore */ }
      if (done(G.bags[i])) {
        const it = ITEMS[G.bags[i][0]];
        say(`<strong>${esc(it.n)} packed!</strong> <span class="muted">· ${esc(it.t)}</span>`);
      }
      if (solved(G.bags)) win();
    }
    function buzz(i) {
      const el = document.querySelector(`[data-bs-bag="${i}"]`);
      if (el) { el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); }
    }
    function win() {
      G.won = true;
      const prev = N.best[G.level];
      if (!prev || G.moves < prev) N.best[G.level] = G.moves;
      if (G.level >= N.level) N.level = G.level + 1;
      N.cur = null; ls.save(N);
      setTimeout(() => {
        if (window.PID_CELEBRATE) window.PID_CELEBRATE("All packed!", `Level ${G.level} done in ${G.moves} moves. Ready for the feis! ☘️`, { shamrocks: true });
        A.rerender();
      }, 350);
    }
    function hint() {
      G.sel = -1;
      const path = solve(G.bags, 30000);
      if (!path || !path.length) { G.hint = null; paint(); say(`<strong>Hmm, these bags are stuck.</strong> <span class="muted">Try Undo${G.spare ? "" : ", a spare bag"} or Restart.</span>`); return; }
      G.hint = path[0]; paint();
      say(`<strong>Hint:</strong> <span class="muted">move from the bag that's glowing coral to the one glowing teal.</span>`);
    }

    document.getElementById("app").addEventListener("click", (e) => {
      const t = e.target.closest("[data-bs-bag], [data-bs-undo], [data-bs-hint], [data-bs-spare], [data-bs-restart], [data-bs-next], [data-bs-replay]"); if (!t || !G) return;
      if (t.dataset.bsBag !== undefined) { tap(Number(t.dataset.bsBag)); return; }
      if (t.dataset.bsUndo !== undefined) { if (G.hist.length) { G.bags = G.hist.pop(); G.moves = Math.max(0, G.moves - 1); G.sel = -1; G.hint = null; persist(); paint(); say(""); } return; }
      if (t.dataset.bsHint !== undefined) { hint(); return; }
      if (t.dataset.bsSpare !== undefined) { if (!G.spare) { G.spare = true; G.hist.push(clone(G.bags)); G.bags.push([]); G.sel = -1; G.hint = null; persist(); paint(); } return; }
      if (t.dataset.bsRestart !== undefined) { begin(G.level); A.rerender(); return; }
      if (t.dataset.bsNext !== undefined) { N = ls.load(); begin(N.level); A.rerender(); try { window.scrollTo(0, 0); } catch (err) { /* ignore */ } return; }
      if (t.dataset.bsReplay !== undefined) { begin(G.level); A.rerender(); }
    });
    window.PID_SORT.current = () => G; // for tests

    return {
      screen,
      status() { N = ls.load(); return N.level > 1 ? `Level ${N.level} · ${N.level - 1} packed` : `${ITEMS.length} kinds of feis gear to pack`; }
    };
  };
  window.PID_SORT.GHILLIE = ITEMS[0].svg; // games.js uses it on the bingo card
  window.PID_SORT.makeLevel = makeLevel; // for tests
  window.PID_SORT.solve = solve;
})();
