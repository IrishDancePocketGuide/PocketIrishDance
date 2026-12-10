"""Upload App Review screenshots for the in-app purchases (Dress boutique, Publication\nLibrary) and the Pocket Verified subscription. Runs in GitHub Actions."""
import hashlib, os, sys, time
import jwt, requests

APP_ID = "6845641720"
DISPLAY = "APP_IPHONE_67"  # 6.9" / 6.7" iPhone screenshots (1320 x 2868)
API = "https://api.appstoreconnect.apple.com/v1"

def pem(text):
    # The secret may have lost its line breaks when pasted; rebuild a clean PEM.
    body = "".join(text.replace("-----BEGIN PRIVATE KEY-----", "").replace("-----END PRIVATE KEY-----", "").replace("\\n", "").split())
    return "-----BEGIN PRIVATE KEY-----\n" + "\n".join(body[i:i + 64] for i in range(0, len(body), 64)) + "\n-----END PRIVATE KEY-----\n"

def token():
    now = int(time.time())
    return jwt.encode({"iss": os.environ["ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                      pem(os.environ["KEY"]), algorithm="ES256", headers={"kid": os.environ["KEY_ID"], "typ": "JWT"})

_k = os.environ["KEY"]; print("key check: lines", len(_k.strip().splitlines()), "has header", "BEGIN PRIVATE KEY" in _k, "body chars", len("".join(pem(_k).splitlines()[1:-1])))
H = {"Authorization": "Bearer " + token(), "Content-Type": "application/json"}

def call(method, url, **kw):
    r = requests.request(method, url if url.startswith("http") else API + url, headers=H, **kw)
    if r.status_code >= 300:
        print(method, url, r.status_code, r.text[:1500]); sys.exit(1)
    return r.json() if r.text else {}


def upload(kind, rel_name, rel_type, owner_id, path):
    data = open(path, "rb").read(); name = os.path.basename(path)
    res = call("POST", f"/{kind}", json={"data": {"type": kind, "attributes": {"fileName": name, "fileSize": len(data)},
        "relationships": {rel_name: {"data": {"type": rel_type, "id": owner_id}}}}})["data"]
    for op in res["attributes"]["uploadOperations"]:
        part = data[op["offset"]: op["offset"] + op["length"]]
        hdr = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        r = requests.request(op["method"], op["url"], headers=hdr, data=part)
        if r.status_code >= 300: print("upload failed", r.status_code, r.text[:500]); sys.exit(1)
    call("PATCH", f"/{kind}/{res['id']}", json={"data": {"type": kind, "id": res["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    print("uploaded", name, "for", owner_id)

def existing(url):
    r = requests.get(API + url, headers=H)
    if r.status_code == 200 and r.text:
        d = r.json().get("data")
        return d["id"] if d else None
    return None

# One-time purchases (wigs is not in the app yet, so it is left out).
IAPS = {"com.pocketirishdance.app.boutique": "boutique.png", "com.pocketirishdance.app.library": "library.png"}
iaps = call("GET", f"https://api.appstoreconnect.apple.com/v1/apps/{APP_ID}/inAppPurchasesV2?limit=50")["data"]
for i in iaps:
    pid = i["attributes"]["productId"]; print("IAP", pid, i["id"], i["attributes"].get("state"))
    if pid not in IAPS: continue
    r = requests.get(f"https://api.appstoreconnect.apple.com/v2/inAppPurchases/{i['id']}/appStoreReviewScreenshot", headers=H)
    if r.status_code == 200 and r.json().get("data"):
        oid = r.json()["data"]["id"]; print("removing old", oid); call("DELETE", f"/inAppPurchaseAppStoreReviewScreenshots/{oid}")
    upload("inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", i["id"], "ios-app/iap-review/" + IAPS[pid])

# Pocket Verified yearly subscription.
groups = call("GET", f"/apps/{APP_ID}/subscriptionGroups?include=subscriptions")
for s in [x for x in groups.get("included", []) if x["type"] == "subscriptions"]:
    pid = s["attributes"]["productId"]; print("SUB", pid, s["id"], s["attributes"].get("state"))
    if pid != "com.pocketirishdance.app.verified": continue
    oid = existing(f"/subscriptions/{s['id']}/appStoreReviewScreenshot")
    if oid: print("removing old", oid); call("DELETE", f"/subscriptionAppStoreReviewScreenshots/{oid}")
    upload("subscriptionAppStoreReviewScreenshots", "subscription", "subscriptions", s["id"], "ios-app/iap-review/verified.png")

time.sleep(20)
for i in call("GET", f"https://api.appstoreconnect.apple.com/v1/apps/{APP_ID}/inAppPurchasesV2?limit=50")["data"]:
    print("after: IAP", i["attributes"]["productId"], i["attributes"].get("state"))
for s in [x for x in call("GET", f"/apps/{APP_ID}/subscriptionGroups?include=subscriptions").get("included", []) if x["type"] == "subscriptions"]:
    print("after: SUB", s["attributes"]["productId"], s["attributes"].get("state"))
