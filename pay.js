/* One-time purchases (Dress boutique, wig upgrade, Publication Library).
   In the iPhone app they are bought with Apple's in-app purchase, as Apple requires for
   digital extras (App Review 3.1.1). Each is a one-time "non-consumable" purchase: no
   subscription, and it can be restored on a new phone with the same Apple ID.
   On the website there is no way to pay yet, so the extras still say "coming soon".

   The product IDs below must match the in-app purchases set up in App Store Connect
   (My Apps > Pocket Irish Dance > In-App Purchases), each as a Non-Consumable. */
(function () {
  "use strict";
  const PRODUCTS = {
    boutique: { id: "com.pocketirishdance.app.boutique", name: "Dress boutique", price: "$5.00" },
    wigs: { id: "com.pocketirishdance.app.wigs", name: "Wig upgrade", price: "$3.00" },
    library: { id: "com.pocketirishdance.app.library", name: "Publication Library", price: "$5.00" },
    // Pocket Verified (dress marketplace): pays for the team's check, not a guaranteed badge.
    // Paid once per Apple ID; sending the request again after "we need more" is free.
    verified: { id: "com.pocketirishdance.app.verified", name: "Pocket Verified check", price: "$10.00" }
  };
  const KEY = "pid.owned";
  const N = window.PID_NATIVE || { isApp: false };
  const C = window.Capacitor;
  const P = N.isApp && C && C.Plugins && C.Plugins.NativePurchases;
  const byId = {}; Object.keys(PRODUCTS).forEach((k) => { byId[PRODUCTS[k].id] = k; });

  let owned = {};
  try { owned = JSON.parse(localStorage.getItem(KEY) || "{}") || {}; } catch (e) { owned = {}; }
  function grant(productId, txn) {
    const k = byId[productId]; if (!k || owned[k]) return false;
    owned[k] = txn ? String(txn) : true;
    try { localStorage.setItem(KEY, JSON.stringify(owned)); } catch (e) { /* ignore */ }
    return true;
  }
  const redraw = () => window.dispatchEvent(new HashChangeEvent("hashchange"));
  const toast = (m) => { const t = document.getElementById("toast"); if (!t) return; t.textContent = m; t.classList.add("show"); clearTimeout(toast._t); toast._t = setTimeout(() => t.classList.remove("show"), 2600); };

  // Prices as Apple shows them in the parent's own country and currency.
  const prices = {};
  async function loadPrices() {
    if (!P) return;
    try {
      const { products } = await P.getProducts({ productIdentifiers: Object.values(PRODUCTS).map((p) => p.id), productType: "inapp" });
      (products || []).forEach((p) => { if (byId[p.identifier]) prices[byId[p.identifier]] = p.priceString; });
    } catch (e) { /* offline: the usual price is shown */ }
  }

  async function syncOwned() {
    if (!P) return 0;
    const { purchases } = await P.getPurchases({ productType: "inapp" });
    let n = 0; (purchases || []).forEach((t) => { if (grant(t.productIdentifier, t.transactionId)) n++; });
    return n;
  }

  // quiet: the caller shows its own message and carries on (Pocket Verified sends the request next).
  async function buy(k, quiet) {
    if (!P || !PRODUCTS[k]) return false;
    try {
      const t = await P.purchaseProduct({ productIdentifier: PRODUCTS[k].id, productType: "inapp", quantity: 1 });
      if (t && t.productIdentifier) grant(t.productIdentifier, t.transactionId);
      if (owned[k]) {
        if (N.haptic) N.haptic("success");
        if (!quiet) { toast(PRODUCTS[k].name + " unlocked. Thank you! ☘️"); redraw(); }
        return true;
      }
      return false;
    } catch (e) {
      const msg = String((e && (e.message || e.code)) || "");
      if (!/cancel/i.test(msg)) toast("The purchase didn't go through. Please try again.");
      return false;
    }
  }

  async function restore() {
    if (!P) return;
    try {
      await P.restorePurchases();
      const n = await syncOwned();
      toast(n ? "Purchases restored ☘️" : Object.keys(owned).length ? "Everything you bought is already unlocked" : "No purchases found for this Apple ID");
      redraw();
    } catch (e) { toast("Couldn't reach the App Store. Check your connection and try again."); }
  }

  // The box shown on a locked extra.
  function lockHtml(k) {
    const p = PRODUCTS[k]; if (!p) return "";
    if (!P) return `<span class="chip gold">Coming soon</span>`;
    return `<div class="pay-box">
      <button type="button" class="btn block" data-pay-buy="${k}">Unlock for ${prices[k] || p.price}</button>
      <p class="small muted">One-time purchase through Apple. No subscription.</p>
      <button type="button" class="btn ghost sm" data-pay-restore>Restore purchases</button>
    </div>`;
  }
  // A short price label for links to a locked extra ("$5.00", "Coming soon", or nothing once bought).
  function tag(k) {
    if (owned[k]) return "";
    return P ? (prices[k] || PRODUCTS[k].price) : "Coming soon";
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest && e.target.closest("[data-pay-buy],[data-pay-restore]"); if (!b) return;
    e.preventDefault();
    if (b.disabled) return;
    b.disabled = true;
    (b.dataset.payBuy ? buy(b.dataset.payBuy) : restore()).finally(() => { b.disabled = false; });
  });

  if (P) {
    // Purchases that finish later (Ask to Buy, a payment problem fixed in Settings) arrive here.
    try { P.addListener("transactionUpdated", (t) => { if (t && grant(t.productIdentifier, t.transactionId)) { toast("Purchase complete. Thank you! ☘️"); redraw(); } }); } catch (e) { /* ignore */ }
    loadPrices().then(() => syncOwned()).then((n) => { if (n) redraw(); }).catch(() => { /* offline */ });
  }

  window.PID_PAY = { products: PRODUCTS, canBuy: !!P, owns: (k) => !!owned[k], txn: (k) => (typeof owned[k] === "string" ? owned[k] : ""), price: (k) => prices[k] || (PRODUCTS[k] || {}).price, buy, restore, lockHtml, tag };
})();
