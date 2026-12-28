// iPhone app extras. In a normal browser everything here quietly does nothing,
// so the website keeps working exactly as before. Inside the App Store app
// (built from ios-app/ with Capacitor) it adds: feis and shamrock reminders, the iPhone
// share sheet, haptic taps, and saving backup files.
(function () {
  "use strict";
  const C = window.Capacitor;
  const isApp = !!(C && C.isNativePlatform && C.isNativePlatform());
  const P = (isApp && C.Plugins) || {};
  // Where the live website lives. Used for invite links and fresh feis listings,
  // because inside the app the page address is the phone itself.
  const publicUrl = ((window.PID_CONFIG && window.PID_CONFIG.publicUrl) || "https://pocketirishdance.com/").replace(/\/?$/, "/");

  function haptic(kind) {
    if (!P.Haptics) return;
    try { kind === "success" ? P.Haptics.notification({ type: "SUCCESS" }) : P.Haptics.impact({ style: "LIGHT" }); } catch (e) { /* ignore */ }
  }

  // Game music and sounds: stay quiet when the phone's silent switch is on, and play
  // alongside someone's own music instead of stopping it (iOS 17 and later).
  try { if (navigator.audioSession) navigator.audioSession.type = "ambient"; } catch (e) { /* older iPhones */ }

  // iPhones ignore the web's vibrate(), which the games and celebrations use.
  // In the app, turn those calls into real iPhone haptics: a long pattern is a
  // win (success), a short double tap is a wrong answer (warning), anything else a light tap.
  if (isApp && P.Haptics && !navigator.vibrate) {
    try {
      navigator.vibrate = function (p) {
        try {
          if (Array.isArray(p)) P.Haptics.notification({ type: p[0] >= 40 ? "SUCCESS" : "WARNING" });
          else if (p) P.Haptics.impact({ style: "LIGHT" });
        } catch (e) { /* ignore */ }
        return true;
      };
    } catch (e) { /* ignore */ }
  }

  // Returns true when the share sheet opened (or was closed by the parent).
  async function share(opts) {
    if (P.Share) {
      try { await P.Share.share({ title: opts.title, text: opts.text, url: opts.url, dialogTitle: opts.title }); } catch (e) { /* closed */ }
      return true;
    }
    if (navigator.share) { try { await navigator.share(opts); } catch (e) { /* closed */ } return true; }
    return false;
  }

  // Backup files: a browser download on the web, the share sheet in the app
  // (so parents can save to Files, AirDrop it, or email it to themselves).
  async function saveFile(name, text) {
    if (P.Filesystem && P.Share) {
      const res = await P.Filesystem.writeFile({ path: name, data: text, directory: "CACHE", encoding: "utf8" });
      try { await P.Share.share({ title: "Pocket Irish Dance backup", files: [res.uri], dialogTitle: "Save your backup" }); } catch (e) { /* closed */ }
      return;
    }
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: "application/json" })); a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
  }

  // ---------- feis reminders ----------
  // Two gentle reminders per feis: a week before (entries, hotel, costume),
  // and the evening before (pack the feis bag).
  function idFor(key, n) {
    let h = 0; for (let i = 0; i < key.length; i++) h = (h * 31 + key.charCodeAt(i)) | 0;
    return (Math.abs(h) % 100000000) * 10 + n; // stays inside the 32-bit range iOS needs
  }
  function at(dateStr, daysBefore, hour) {
    const d = new Date(dateStr + "T00:00:00"); d.setDate(d.getDate() - daysBefore); d.setHours(hour, 0, 0, 0); return d;
  }
  async function remind(feis) {
    const LN = P.LocalNotifications; if (!LN) return { ok: false };
    let perm = await LN.checkPermissions();
    if (perm.display !== "granted") perm = await LN.requestPermissions();
    if (perm.display !== "granted") return { ok: false, denied: true };
    const key = feis.name + "|" + feis.start; const now = Date.now();
    const list = [
      { id: idFor(key, 1), title: `${feis.name} is one week away`, body: "Check your entries, travel and costume, and look at the feis checklist.", at: at(feis.start, 7, 18) },
      { id: idFor(key, 2), title: `${feis.name} is tomorrow`, body: "Time to pack the feis bag. Open the checklist so nothing gets left behind. Good luck! ☘️", at: at(feis.start, 1, 18) }
    ].filter((n) => n.at.getTime() > now + 60000);
    if (!list.length) return { ok: false, tooLate: true };
    await LN.schedule({ notifications: list.map((n) => ({ id: n.id, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, extra: { open: "#/guide" } })) });
    return { ok: true, count: list.length };
  }
  async function cancelReminder(feis) {
    const LN = P.LocalNotifications; if (!LN) return;
    const key = feis.name + "|" + feis.start;
    await LN.cancel({ notifications: [{ id: idFor(key, 1) }, { id: idFor(key, 2) }] });
  }

  // ---------- shamrock reminders ----------
  // shamrock.js works out which reminders should be waiting. Each sync replaces the waiting
  // ones, so feeding the shamrock moves its reminder. Ids sit above the feis reminder ids.
  const SHAMROCK_ID = 2000000000;
  let shamrockQueue = Promise.resolve();
  async function canNotify(ask) {
    const LN = P.LocalNotifications; if (!LN) return false;
    let perm = await LN.checkPermissions();
    if (ask && perm.display !== "granted") perm = await LN.requestPermissions();
    return perm.display === "granted";
  }
  function syncShamrock(list) {
    const LN = P.LocalNotifications; if (!LN) return shamrockQueue;
    // One at a time, so two quick saves can't leave a doubled or stale reminder.
    shamrockQueue = shamrockQueue.then(async () => {
      const old = (await LN.getPending()).notifications.filter((n) => n.id >= SHAMROCK_ID).map((n) => ({ id: n.id }));
      if (old.length) await LN.cancel({ notifications: old });
      const due = list.filter((n) => n.at.getTime() > Date.now() + 1000);
      if (!due.length || !(await canNotify(false))) return;
      await LN.schedule({ notifications: due.map((n, i) => ({ id: SHAMROCK_ID + i, title: n.title, body: n.body, schedule: { at: n.at, allowWhileIdle: true }, extra: { open: n.open } })) });
    }).catch((e) => console.warn("Shamrock reminders", e));
    return shamrockQueue;
  }
  // For "Erase everything on this phone": no reminder should name a feis or dancer afterwards.
  async function cancelAllReminders() {
    const LN = P.LocalNotifications; if (!LN) return;
    const notifications = (await LN.getPending()).notifications.map((n) => ({ id: n.id }));
    if (notifications.length) await LN.cancel({ notifications });
  }
  if (P.LocalNotifications) {
    // Tapping a reminder opens its page: the parent checklists, or the shamrock.
    try { P.LocalNotifications.addListener("localNotificationActionPerformed", (a) => { const to = a && a.notification && a.notification.extra && a.notification.extra.open; if (to) location.hash = to; }); } catch (e) { /* ignore */ }
  }

  // ---------- rating request ----------
  // Apple's own "Enjoying the app?" stars, shown a moment after a new result is saved, whatever
  // the placing was. Only once a family has saved a few results, at most every 4 months, and after any
  // fireworks are closed. Apple decides whether it really appears (3 times a year at most).
  const RATE_KEY = "pid.rateAsked", RATE_MIN = 3, RATE_GAP = 120 * 86400000;
  let rateTimer = 0;
  function rateSoon(saved) {
    if (!P.InAppReview || saved < RATE_MIN) return;
    try { if (Date.now() - Number(localStorage.getItem(RATE_KEY) || 0) < RATE_GAP) return; } catch (e) { return; }
    clearInterval(rateTimer);
    const started = Date.now(); let clearSince = Date.now();
    rateTimer = setInterval(() => {
      // Skip it this time if they have moved on or are away: never interrupt.
      if (!/^#\/dancer\//.test(location.hash) || document.hidden || Date.now() - started > 60000) { clearInterval(rateTimer); return; }
      if (document.getElementById("celebrate")) { clearSince = Date.now(); return; }
      if (Date.now() - clearSince < 1500) return;
      clearInterval(rateTimer);
      try { localStorage.setItem(RATE_KEY, String(Date.now())); P.InAppReview.requestReview().catch(() => {}); } catch (e) { /* ignore */ }
    }, 250);
  }

  // Links that open the app at one screen, like pocketirishdance://games/gaelic/patrick
  // (App Store events need one). Only plain screen names are accepted.
  if (P.App) {
    try { P.App.addListener("appUrlOpen", (e) => { const m = /^pocketirishdance:\/\/([a-z0-9/-]+)$/i.exec((e && e.url) || ""); if (m) location.hash = "#/" + m[1].replace(/\/+$/, ""); }); } catch (e) { /* ignore */ }
  }

  if (isApp) {
    document.documentElement.classList.add("native-app");
    // Hide the launch picture as soon as the first screen is drawn (Apple: launch instantly),
    // without waiting for every picture on the page to finish loading.
    if (P.SplashScreen) {
      const hide = () => { try { P.SplashScreen.hide({ fadeOutDuration: 150 }); } catch (e) { /* ignore */ } };
      if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", () => requestAnimationFrame(hide)); else requestAnimationFrame(hide);
    }
  }

  window.PID_NATIVE = { isApp, publicUrl, haptic, share, saveFile, remind, cancelReminder, cancelAllReminders, rateSoon, canNotify, syncShamrock, canRemind: !!P.LocalNotifications };
})();
