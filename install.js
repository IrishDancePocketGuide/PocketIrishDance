// Install helper for the website and the app.
// Phones can't install a web app from a button alone (iPhone never allows it), so the
// Install button either opens the browser's own install prompt (Android, desktop Chrome)
// or shows a short picture guide for this exact phone and browser.
(function () {
  var deferred = null;
  window.addEventListener("beforeinstallprompt", function (e) { e.preventDefault(); deferred = e; });
  window.addEventListener("appinstalled", function () { deferred = null; close(); if (window.PID_COUNT && PID_COUNT.installed) PID_COUNT.installed(); });

  var ua = navigator.userAgent || "";
  var ios = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  var android = /Android/.test(ua);
  var inApp = /FBAN|FBAV|Instagram|Line\/|GSA\/|Snapchat|TikTok|musical_ly|Pinterest|LinkedInApp|Twitter/i.test(ua);
  var iosChrome = ios && /CriOS/.test(ua), iosOther = ios && /FxiOS|EdgiOS|OPiOS/.test(ua);
  var samsung = /SamsungBrowser/.test(ua);
  function installed() { return (window.matchMedia && matchMedia("(display-mode: standalone)").matches) || navigator.standalone === true; }

  var I = {
    share: '<svg viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4M6 11H5a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-1"/></svg>',
    add: '<svg viewBox="0 0 24 24"><rect x="4" y="4" width="16" height="16" rx="4"/><path d="M12 8v8M8 12h8"/></svg>',
    more: '<svg viewBox="0 0 24 24"><circle cx="5" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="19" cy="12" r="1.6" fill="currentColor"/></svg>',
    dots: '<svg viewBox="0 0 24 24"><circle cx="12" cy="5" r="1.6" fill="currentColor"/><circle cx="12" cy="12" r="1.6" fill="currentColor"/><circle cx="12" cy="19" r="1.6" fill="currentColor"/></svg>',
    ok: '<svg viewBox="0 0 24 24"><path d="M5 12.5l4.5 4.5L19 7.5"/></svg>',
    down: '<svg viewBox="0 0 24 24"><path d="M12 4v11M7 10l5 5 5-5M5 20h14"/></svg>',
    safari: '<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M15.5 8.5l-2 5-5 2 2-5z"/></svg>',
    link: '<svg viewBox="0 0 24 24"><path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1"/></svg>'
  };
  function step(n, icon, html) { return '<li><span class="pidi-n">' + n + '</span><span class="pidi-ic">' + icon + '</span><span>' + html + '</span></li>'; }

  function guide() {
    if (installed()) return { title: "You already have it", steps: [step(1, I.ok, "Pocket Irish Dance is on your Home Screen. Open it from there.")] };
    if (inApp) return {
      title: "Open in your browser first",
      lead: "Apps like Instagram and Gmail open links in their own window, which can't install apps.",
      steps: [
        step(1, ios ? I.more : I.dots, "Tap the <b>menu</b> in the corner of this window"),
        step(2, ios ? I.safari : I.link, ios ? "Tap <b>Open in Safari</b>" : "Tap <b>Open in browser</b>"),
        step(3, I.add, "Then tap <b>Install</b> again")
      ], copy: true
    };
    if (iosChrome || iosOther) return {
      title: "Add it to your Home Screen",
      steps: [
        step(1, I.share, "Tap <b>Share</b> " + I.share + " at the <b>top right</b>, next to the web address"),
        step(2, I.add, "Scroll down and tap <b>Add to Home Screen</b>"),
        step(3, I.ok, "Tap <b>Add</b>. The shamrock icon appears on your Home Screen")
      ], arrow: "up"
    };
    if (ios) return {
      title: "Add it to your Home Screen",
      steps: [
        step(1, I.share, "Tap <b>Share</b> " + I.share + " in Safari's bar. Don't see it? Tap <b>•••</b> first"),
        step(2, I.add, "Scroll down and tap <b>Add to Home Screen</b>"),
        step(3, I.ok, "Tap <b>Add</b>. The shamrock icon appears on your Home Screen")
      ], arrow: "down"
    };
    if (android) return {
      title: "Install the app",
      steps: samsung ? [
        step(1, I.more, "Tap the <b>menu</b> ≡ at the bottom"),
        step(2, I.add, "Tap <b>Add page to</b>, then <b>Home screen</b>"),
        step(3, I.ok, "Tap <b>Add</b>")
      ] : [
        step(1, I.dots, "Tap the <b>menu</b> ⋮ at the top right"),
        step(2, I.down, "Tap <b>Install app</b> or <b>Add to Home screen</b>"),
        step(3, I.ok, "Tap <b>Install</b>")
      ], arrow: samsung ? "down" : "up"
    };
    return {
      title: "Best on your phone",
      lead: "Open pocketirishdance.com on your phone, then tap Install. On a computer, use the install icon in Chrome's or Edge's address bar.",
      steps: [], computer: true
    };
  }

  function css() {
    if (document.getElementById("pidi-css")) return;
    var s = document.createElement("style"); s.id = "pidi-css";
    s.textContent =
      ".pidi{position:fixed;inset:0;z-index:9999;display:flex;align-items:flex-end;justify-content:center;background:rgba(10,30,30,.45);-webkit-backdrop-filter:blur(3px);backdrop-filter:blur(3px);animation:pidi-f .18s ease}" +
      ".pidi-s{--pc:#fff;--pi:#16302e;--pm:#5d706e;--pt:#0f7c78;--pk:#ef6f5e;--pl:#e4ecea;background:var(--pc);color:var(--pi);width:100%;max-width:440px;border-radius:26px 26px 0 0;padding:22px 20px calc(22px + env(safe-area-inset-bottom));box-shadow:0 -10px 40px rgba(0,0,0,.2);animation:pidi-u .22s ease;font:16px/1.4 -apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,sans-serif}" +
      "@media (prefers-color-scheme:dark){.pidi-s{--pc:#14201f;--pi:#eef5f4;--pm:#9bb0ad;--pl:#24403d;--pt:#3fbab3}}" +
      ".pidi.top{align-items:flex-start}.pidi.top .pidi-s{border-radius:0 0 26px 26px;padding-top:calc(22px + env(safe-area-inset-top))}" +
      "@media (min-width:600px){.pidi{align-items:center}.pidi .pidi-s{border-radius:26px}}" +
      ".pidi-h{display:flex;align-items:center;gap:12px;margin-bottom:6px}.pidi-h img{width:46px;height:46px;border-radius:11px}" +
      ".pidi-h b{font-size:19px;flex:1}.pidi-x{border:0;background:var(--pl);color:var(--pi);width:32px;height:32px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer}" +
      ".pidi-lead{color:var(--pm);margin:6px 0 4px;font-size:15px}" +
      ".pidi ol{list-style:none;margin:14px 0 0;padding:0;display:grid;gap:10px}" +
      ".pidi li{display:flex;align-items:center;gap:12px;background:var(--pl);border-radius:16px;padding:12px 14px;font-size:15px}" +
      ".pidi-n{flex:none;width:22px;height:22px;border-radius:50%;background:var(--pk);color:#fff;font-size:13px;font-weight:700;display:grid;place-items:center}" +
      ".pidi-ic{flex:none;width:40px;height:40px;border-radius:11px;background:var(--pc);display:grid;place-items:center;color:var(--pt)}" +
      ".pidi svg{width:22px;height:22px;fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round;stroke-linejoin:round}" +
      ".pidi li>span:last-child svg{width:17px;height:17px;vertical-align:-3px;color:var(--pt)}" +
      ".pidi-btn{display:block;width:100%;margin-top:14px;border:0;border-radius:999px;padding:13px;background:var(--pt);color:#fff;font:600 16px/1 inherit;cursor:pointer;text-align:center;text-decoration:none}" +
      ".pidi-ar{display:flex;justify-content:center;color:var(--pk);margin-top:10px}.pidi-ar svg{width:34px;height:34px;stroke-width:2.6;animation:pidi-b 1s ease-in-out infinite}" +
      ".pidi.top .pidi-ar{justify-content:flex-end;margin:0 0 6px}.pidi.top .pidi-ar svg{transform:rotate(180deg);animation:none}" +
      "@keyframes pidi-u{from{transform:translateY(30px);opacity:0}}@keyframes pidi-f{from{opacity:0}}@keyframes pidi-b{50%{transform:translateY(6px)}}" +
      "@media (prefers-reduced-motion:reduce){.pidi,.pidi-s,.pidi-ar svg{animation:none}}";
    document.head.appendChild(s);
  }

  var el = null;
  function close() { if (el) { el.remove(); el = null; document.removeEventListener("keydown", onKey); } }
  function onKey(e) { if (e.key === "Escape") close(); }

  function open() {
    if (deferred && !installed()) {
      var p = deferred; deferred = null;
      p.prompt();
      if (p.userChoice) p.userChoice.catch(function () {});
      return;
    }
    css(); close();
    var g = guide();
    var arrow = '<div class="pidi-ar" aria-hidden="true">' + I.down.replace("M5 20h14", "") + "</div>";
    el = document.createElement("div");
    el.className = "pidi" + (g.arrow === "up" ? " top" : "");
    el.setAttribute("role", "dialog"); el.setAttribute("aria-modal", "true"); el.setAttribute("aria-label", g.title);
    el.innerHTML = '<div class="pidi-s">' + (g.arrow === "up" ? arrow : "") +
      '<div class="pidi-h"><img src="icons/apple-touch-icon.png" alt=""><b>' + g.title + '</b><button class="pidi-x" aria-label="Close">×</button></div>' +
      (g.lead ? '<p class="pidi-lead">' + g.lead + "</p>" : "") +
      (g.steps.length ? "<ol>" + g.steps.join("") + "</ol>" : "") +
      (g.copy ? '<button class="pidi-btn" data-copy>Copy link</button>' : "") +
      (g.computer ? '<a class="pidi-btn" href="app.html">Use it here instead</a>' : "") +
      (g.arrow === "down" ? arrow : "") + "</div>";
    el.addEventListener("click", function (e) { if (e.target === el || e.target.closest(".pidi-x")) close(); });
    var c = el.querySelector("[data-copy]");
    if (c) c.addEventListener("click", function () {
      var url = location.origin + "/";
      (navigator.clipboard ? navigator.clipboard.writeText(url) : Promise.reject()).then(function () { c.textContent = "Copied. Paste it in your browser"; }, function () { c.textContent = url; });
    });
    document.body.appendChild(el);
    document.addEventListener("keydown", onKey);
    var x = el.querySelector(".pidi-x"); if (x) x.focus();
  }

  window.PID_INSTALL = { open: open, close: close, installed: installed, canPrompt: function () { return !!deferred; } };
})();
