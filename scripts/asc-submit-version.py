"""Make a new App Store version, attach its build, fill in "What's new" and send it to App Review.
Runs in GitHub Actions (workflow ios-submit-version.yml). Settings are environment variables:
VERSION (e.g. 1.0.1), BUILD (build number), WHATS_NEW (text), SUBMIT ("yes" to send for review)."""
import os, sys, time
import jwt, requests

APP_ID = "6845641720"
API = "https://api.appstoreconnect.apple.com/v1"
DEFAULT_WHATS_NEW = """• Wig upgrade: competition wigs for your dancer's avatar
• A more realistic Dress boutique design sheet
• Quick fill every dance when adding a dancer, with Open Championship per dance
• Contemporary set fix
• Marketplace checks no longer load forever
• Small fixes and wording updates"""
VERSION, BUILD = os.environ["VERSION"], os.environ["BUILD"]
WHATS_NEW = os.environ.get("WHATS_NEW", "").strip() or DEFAULT_WHATS_NEW

def pem(text):
    body = "".join(text.replace("-----BEGIN PRIVATE KEY-----", "").replace("-----END PRIVATE KEY-----", "").replace("\\n", "").split())
    return "-----BEGIN PRIVATE KEY-----\n" + "\n".join(body[i:i + 64] for i in range(0, len(body), 64)) + "\n-----END PRIVATE KEY-----\n"

def headers():
    now = int(time.time())
    t = jwt.encode({"iss": os.environ["ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                   pem(os.environ["KEY"]), algorithm="ES256", headers={"kid": os.environ["KEY_ID"], "typ": "JWT"})
    return {"Authorization": "Bearer " + t, "Content-Type": "application/json"}

def call(method, url, **kw):
    r = requests.request(method, url if url.startswith("http") else API + url, headers=headers(), **kw)
    if r.status_code >= 300:
        print(method, url, r.status_code, r.text[:2000]); sys.exit(1)
    return r.json() if r.text else {}


import hashlib

def upload(kind, rel_name, rel_type, owner_id, path):
    data = open(path, "rb").read(); name = os.path.basename(path)
    res = call("POST", f"/{kind}", json={"data": {"type": kind, "attributes": {"fileName": name, "fileSize": len(data)},
        "relationships": {rel_name: {"data": {"type": rel_type, "id": owner_id}}}}})["data"]
    for op in res["attributes"]["uploadOperations"]:
        hdr = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        r = requests.request(op["method"], op["url"], headers=hdr, data=data[op["offset"]: op["offset"] + op["length"]])
        if r.status_code >= 300: print("upload failed", r.status_code, r.text[:500]); sys.exit(1)
    call("PATCH", f"/{kind}/{res['id']}", json={"data": {"type": kind, "id": res["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    print("uploaded", name)

def get(url):
    r = requests.get(url if url.startswith("http") else API + url, headers=headers())
    return r.json() if r.status_code == 200 and r.text else {}

V2 = "https://api.appstoreconnect.apple.com/v2"
WIG_ID, WIG_PRICE = "com.pocketirishdance.app.wigs", os.environ.get("WIG_PRICE", "2.0")

def wigs_ready():
    """Wig upgrade purchase: name, $2 price, review screenshot. Returns its id."""
    iaps = call("GET", f"/apps/{APP_ID}/inAppPurchasesV2", params={"limit": 50})["data"]
    w = next(i for i in iaps if i["attributes"]["productId"] == WIG_ID)
    wid = w["id"]; print("wigs IAP", wid, w["attributes"].get("state"), w["attributes"].get("name"))
    if w["attributes"].get("state") in ("READY_TO_SUBMIT", "WAITING_FOR_REVIEW", "IN_REVIEW", "APPROVED"): return wid
    locs = get(f"{V2}/inAppPurchases/{wid}/inAppPurchaseLocalizations").get("data", [])
    for l in locs: print(" localization", l["attributes"])
    if not any(l["attributes"]["locale"] == "en-US" for l in locs):
        call("POST", "/inAppPurchaseLocalizations", json={"data": {"type": "inAppPurchaseLocalizations",
            "attributes": {"locale": "en-US", "name": "Wig upgrade", "description": "Competition wigs for your dancer's avatar"},
            "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": wid}}}}})
        print(" added en-US name and description")
    pts = []; url = f"{V2}/inAppPurchases/{wid}/pricePoints?filter[territory]=USA&limit=200"
    while url:
        d = call("GET", url); pts += d["data"]; url = d.get("links", {}).get("next")
    pt = next(p for p in pts if abs(float(p["attributes"]["customerPrice"]) - float(WIG_PRICE)) < 0.001)
    print(" price point", pt["attributes"]["customerPrice"], pt["id"])
    call("POST", "/inAppPurchasePriceSchedules", json={"data": {"type": "inAppPurchasePriceSchedules", "relationships": {
        "inAppPurchase": {"data": {"type": "inAppPurchases", "id": wid}},
        "baseTerritory": {"data": {"type": "territories", "id": "USA"}},
        "manualPrices": {"data": [{"type": "inAppPurchasePrices", "id": "${p0}"}]}}},
        "included": [{"type": "inAppPurchasePrices", "id": "${p0}", "attributes": {"startDate": None},
            "relationships": {"inAppPurchasePricePoint": {"data": {"type": "inAppPurchasePricePoints", "id": pt["id"]}}}}]})
    print(" price set to", pt["attributes"]["customerPrice"])
    old = get(f"{V2}/inAppPurchases/{wid}/appStoreReviewScreenshot").get("data")
    if old: call("DELETE", f"/inAppPurchaseAppStoreReviewScreenshots/{old['id']}")
    upload("inAppPurchaseAppStoreReviewScreenshots", "inAppPurchaseV2", "inAppPurchases", wid, "ios-app/iap-review/wigs.png")
    av = get(f"{V2}/inAppPurchases/{wid}/inAppPurchaseAvailability")
    print(" availability", (av.get("data") or {}).get("attributes"))
    n = 0
    if av.get("data"):
        n = len(get(f"/inAppPurchaseAvailabilities/{av['data']['id']}/availableTerritories?limit=200").get("data", []))
    print(" territories", n)
    if n < 100:
        terr = []; url = "/territories?limit=200"
        while url:
            d = call("GET", url); terr += [t["id"] for t in d["data"]]; url = d.get("links", {}).get("next")
        terr = [t for t in terr if t != "CHN"]
        call("POST", "/inAppPurchaseAvailabilities", json={"data": {"type": "inAppPurchaseAvailabilities",
            "attributes": {"availableInNewTerritories": True}, "relationships": {
            "inAppPurchase": {"data": {"type": "inAppPurchases", "id": wid}},
            "availableTerritories": {"data": [{"type": "territories", "id": t} for t in terr]}}}})
        print(" made available in", len(terr), "territories")
    time.sleep(20)
    shot = get(f"{V2}/inAppPurchases/{wid}/appStoreReviewScreenshot").get("data") or {}
    print(" screenshot", (shot.get("attributes") or {}).get("assetDeliveryState"))
    w = call("GET", f"{V2}/inAppPurchases/{wid}")["data"]; print(" state now", w["attributes"].get("state"))
    return wid

if os.environ.get("WIGS") == "yes":
    WIGS_IAP = wigs_ready()
    if os.environ.get("WIGS_ONLY") == "yes": sys.exit(0)

# 1. The version
vers = call("GET", f"/apps/{APP_ID}/appStoreVersions", params={"filter[platform]": "IOS", "limit": 20})["data"]
for v in vers: print("version", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
subs_all = call("GET", "/reviewSubmissions", params={"filter[app]": APP_ID, "filter[platform]": "IOS", "limit": 10})["data"]
for x in subs_all: print("review submission", x["id"], x["attributes"].get("state"), x["attributes"].get("submittedDate"))
if os.environ.get("STATUS_ONLY") == "yes": sys.exit(0)
ver = next((v for v in vers if v["attributes"]["versionString"] == VERSION), None)
if not ver:
    ver = call("POST", "/appStoreVersions", json={"data": {"type": "appStoreVersions",
        "attributes": {"platform": "IOS", "versionString": VERSION, "releaseType": "AFTER_APPROVAL"},
        "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
    print("created version", VERSION, ver["id"])
vid = ver["id"]

# 2. The build (wait for Apple to finish processing it)
for attempt in range(40):
    b = call("GET", "/builds", params={"filter[app]": APP_ID, "filter[version]": BUILD, "filter[preReleaseVersion.version]": VERSION})["data"]
    state = b[0]["attributes"]["processingState"] if b else "NOT FOUND"
    print("build", BUILD, state)
    if state == "VALID": break
    if state in ("FAILED", "INVALID"): sys.exit(1)
    time.sleep(30)
else:
    sys.exit("build not ready")
build = b[0]
if build["attributes"].get("usesNonExemptEncryption") is None:
    call("PATCH", f"/builds/{build['id']}", json={"data": {"type": "builds", "id": build["id"], "attributes": {"usesNonExemptEncryption": False}}})
call("PATCH", f"/appStoreVersions/{vid}/relationships/build", json={"data": {"type": "builds", "id": build["id"]}})
print("attached build", build["id"])

# 3. What's new
for loc in call("GET", f"/appStoreVersions/{vid}/appStoreVersionLocalizations")["data"]:
    call("PATCH", f"/appStoreVersionLocalizations/{loc['id']}", json={"data": {"type": "appStoreVersionLocalizations",
        "id": loc["id"], "attributes": {"whatsNew": WHATS_NEW}}})
    print("what's new set for", loc["attributes"]["locale"])

# 4. Send for review
if os.environ.get("SUBMIT") != "yes":
    print("Ready. Not submitted (SUBMIT is not yes)."); sys.exit(0)
subs = call("GET", "/reviewSubmissions", params={"filter[app]": APP_ID, "filter[platform]": "IOS", "filter[state]": "READY_FOR_REVIEW"})["data"]
sub = subs[0] if subs else call("POST", "/reviewSubmissions", json={"data": {"type": "reviewSubmissions",
    "attributes": {"platform": "IOS"}, "relationships": {"app": {"data": {"type": "apps", "id": APP_ID}}}}})["data"]
items = call("GET", f"/reviewSubmissions/{sub['id']}/items")["data"]
if not items:
    call("POST", "/reviewSubmissionItems", json={"data": {"type": "reviewSubmissionItems", "relationships": {
        "reviewSubmission": {"data": {"type": "reviewSubmissions", "id": sub["id"]}},
        "appStoreVersion": {"data": {"type": "appStoreVersions", "id": vid}}}}})
call("PATCH", f"/reviewSubmissions/{sub['id']}", json={"data": {"type": "reviewSubmissions", "id": sub["id"], "attributes": {"submitted": True}}})
print("SUBMITTED", VERSION, "build", BUILD, "for App Review")
if os.environ.get("WIGS") == "yes":
    call("POST", "/inAppPurchaseSubmissions", json={"data": {"type": "inAppPurchaseSubmissions",
        "relationships": {"inAppPurchaseV2": {"data": {"type": "inAppPurchases", "id": WIGS_IAP}}}}})
    print("SUBMITTED wig upgrade purchase for review")
