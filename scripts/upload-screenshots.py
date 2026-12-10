"""Upload the App Store screenshots in ios-app/store-screenshots/ to the
1.0 version (English U.S.) in App Store Connect, iPhone 6.9" display.
Runs in GitHub Actions with the App Store Connect API key secrets."""
import hashlib, os, sys, time, glob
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

vers = call("GET", f"/apps/{APP_ID}/appStoreVersions?filter[platform]=IOS")["data"]
ver = next(v for v in vers if v["attributes"]["appStoreState"] in ("PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED"))
print("version", ver["attributes"]["versionString"], ver["id"])
locs = call("GET", f"/appStoreVersions/{ver['id']}/appStoreVersionLocalizations")["data"]
loc = next(l for l in locs if l["attributes"]["locale"] == "en-US")
sets = call("GET", f"/appStoreVersionLocalizations/{loc['id']}/appScreenshotSets")["data"]
sset = next((s for s in sets if s["attributes"]["screenshotDisplayType"] == DISPLAY), None)
if sset:
    for shot in call("GET", f"/appScreenshotSets/{sset['id']}/appScreenshots")["data"]:
        print("removing old", shot["attributes"].get("fileName")); call("DELETE", f"/appScreenshots/{shot['id']}")
else:
    sset = call("POST", "/appScreenshotSets", json={"data": {"type": "appScreenshotSets", "attributes": {"screenshotDisplayType": DISPLAY},
        "relationships": {"appStoreVersionLocalization": {"data": {"type": "appStoreVersionLocalizations", "id": loc["id"]}}}}})["data"]

for path in sorted(glob.glob("ios-app/store-screenshots/*.png")):
    data = open(path, "rb").read(); name = os.path.basename(path)
    res = call("POST", "/appScreenshots", json={"data": {"type": "appScreenshots", "attributes": {"fileName": name, "fileSize": len(data)},
        "relationships": {"appScreenshotSet": {"data": {"type": "appScreenshotSets", "id": sset["id"]}}}}})["data"]
    for op in res["attributes"]["uploadOperations"]:
        part = data[op["offset"]: op["offset"] + op["length"]]
        hdr = {h["name"]: h["value"] for h in op.get("requestHeaders", [])}
        r = requests.request(op["method"], op["url"], headers=hdr, data=part)
        if r.status_code >= 300: print("upload failed", r.status_code, r.text[:500]); sys.exit(1)
    call("PATCH", f"/appScreenshots/{res['id']}", json={"data": {"type": "appScreenshots", "id": res["id"],
        "attributes": {"uploaded": True, "sourceFileChecksum": hashlib.md5(data).hexdigest()}}})
    print("uploaded", name)

time.sleep(15)
for shot in call("GET", f"/appScreenshotSets/{sset['id']}/appScreenshots")["data"]:
    print(shot["attributes"]["fileName"], (shot["attributes"].get("assetDeliveryState") or {}).get("state"))
