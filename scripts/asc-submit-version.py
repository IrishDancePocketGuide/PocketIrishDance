"""Make a new App Store version, attach its build, fill in the store listing and send it to App Review.
Runs in GitHub Actions (workflow ios-submit-version.yml). The listing (name, subtitle, keywords, categories,
"What's new") comes from ios-app/store-listing.json. Settings are environment variables:
MODE   status  = only report what Apple has now
       prepare = make the version and fill everything in, but don't send it
       submit  = the same, then send it to App Review
VERSION (e.g. 1.0.3) and BUILD (the run number of "send to Apple") are needed for prepare and submit."""
import json, os, sys, time
import jwt, requests

APP_ID = "6845641720"
API = "https://api.appstoreconnect.apple.com/v1"
MODE = os.environ.get("MODE", "status")
VERSION, BUILD = os.environ.get("VERSION", ""), os.environ.get("BUILD", "")
LISTING = json.load(open("ios-app/store-listing.json", encoding="utf-8"))
COPY_FROM = "en-US"  # new languages start with this one's description, links and promo text
EDITABLE = {"PREPARE_FOR_SUBMISSION", "DEVELOPER_REJECTED", "REJECTED", "METADATA_REJECTED", "INVALID_BINARY"}

for loc, t in LISTING["locales"].items():
    for field, limit in (("name", 30), ("subtitle", 30), ("keywords", 100)):
        if len(t[field]) > limit: sys.exit(f"{loc} {field} is {len(t[field])} characters, the limit is {limit}")


def pem(text):
    body = "".join(text.replace("-----BEGIN PRIVATE KEY-----", "").replace("-----END PRIVATE KEY-----", "").replace("\\n", "").split())
    return "-----BEGIN PRIVATE KEY-----\n" + "\n".join(body[i:i + 64] for i in range(0, len(body), 64)) + "\n-----END PRIVATE KEY-----\n"


def call(method, path, **kw):
    now = int(time.time())
    token = jwt.encode({"iss": os.environ["ISSUER_ID"], "iat": now, "exp": now + 1100, "aud": "appstoreconnect-v1"},
                       pem(os.environ["KEY"]), algorithm="ES256", headers={"kid": os.environ["KEY_ID"], "typ": "JWT"})
    r = requests.request(method, API + path, headers={"Authorization": "Bearer " + token}, timeout=60, **kw)
    if r.status_code >= 300:
        print(method, path, r.status_code, r.text[:3000]); sys.exit(1)
    return r.json() if r.text else {}


def body(kind, id=None, attributes=None, **rels):
    d = {"type": kind}
    if id: d["id"] = id
    if attributes: d["attributes"] = attributes
    if rels: d["relationships"] = {k: {"data": {"type": t, "id": i}} for k, (t, i) in rels.items()}
    return {"data": d}


def by_locale(path):
    return {l["attributes"]["locale"]: l for l in call("GET", path, params={"limit": 50})["data"]}


# What Apple has now
versions = call("GET", f"/apps/{APP_ID}/appStoreVersions", params={"filter[platform]": "IOS", "limit": 20})["data"]
for v in versions: print("version", v["attributes"]["versionString"], v["attributes"]["appStoreState"])
infos = call("GET", f"/apps/{APP_ID}/appInfos")["data"]
for i in infos:
    print("listing", i["id"], i["attributes"].get("appStoreState"))
    for loc, l in by_locale(f"/appInfos/{i['id']}/appInfoLocalizations").items():
        print("  ", loc, "|", l["attributes"]["name"], "|", l["attributes"].get("subtitle"))
if versions:
    for loc, l in by_locale(f"/appStoreVersions/{versions[0]['id']}/appStoreVersionLocalizations").items():
        print("   keywords", versions[0]["attributes"]["versionString"], loc, l["attributes"].get("keywords"))
if MODE == "status": sys.exit(0)
if not (VERSION and BUILD): sys.exit("VERSION and BUILD are needed")

# 1. The version
ver = next((v for v in versions if v["attributes"]["versionString"] == VERSION), None)
if ver and ver["attributes"]["appStoreState"] not in EDITABLE: sys.exit(f"{VERSION} is already {ver['attributes']['appStoreState']}")
if not ver:
    ver = call("POST", "/appStoreVersions", json=body("appStoreVersions", attributes={
        "platform": "IOS", "versionString": VERSION, "releaseType": "AFTER_APPROVAL"}, app=("apps", APP_ID)))["data"]
    print("created version", VERSION)
vid = ver["id"]

# 2. The build (wait for Apple to finish processing it)
for _ in range(60):
    found = call("GET", "/builds", params={"filter[app]": APP_ID, "filter[version]": BUILD, "filter[preReleaseVersion.version]": VERSION})["data"]
    state = found[0]["attributes"]["processingState"] if found else "NOT FOUND"
    print("build", BUILD, state, flush=True)
    if state == "VALID": break
    if state in ("FAILED", "INVALID"): sys.exit(1)
    time.sleep(30)
else:
    sys.exit("build not ready")
build = found[0]
if build["attributes"].get("usesNonExemptEncryption") is None:
    call("PATCH", f"/builds/{build['id']}", json=body("builds", build["id"], {"usesNonExemptEncryption": False}))
call("PATCH", f"/appStoreVersions/{vid}/relationships/build", json={"data": {"type": "builds", "id": build["id"]}})
print("attached build", BUILD)

# 3. Name, subtitle and categories (kept on the app's editable listing, not on the version)
info = next((i for i in call("GET", f"/apps/{APP_ID}/appInfos")["data"] if i["attributes"].get("appStoreState") in EDITABLE), None)
if not info: sys.exit("no editable listing found")
cats = LISTING["categories"]
call("PATCH", f"/appInfos/{info['id']}", json=body("appInfos", info["id"],
     primaryCategory=("appCategories", cats["primary"]), secondaryCategory=("appCategories", cats["secondary"])))
print("categories set", cats)
path = f"/appInfos/{info['id']}/appInfoLocalizations"
privacy = by_locale(path)[COPY_FROM]["attributes"].get("privacyPolicyUrl")
for loc, t in LISTING["locales"].items():
    attrs = {"name": t["name"], "subtitle": t["subtitle"], "privacyPolicyUrl": privacy}
    have = by_locale(path).get(loc)
    if have: call("PATCH", f"/appInfoLocalizations/{have['id']}", json=body("appInfoLocalizations", have["id"], attrs))
    else: call("POST", "/appInfoLocalizations", json=body("appInfoLocalizations", attributes={"locale": loc, **attrs}, appInfo=("appInfos", info["id"])))

# 4. Keywords and "What's new" on the version
path = f"/appStoreVersions/{vid}/appStoreVersionLocalizations"
base = by_locale(path)[COPY_FROM]["attributes"]
for loc, t in LISTING["locales"].items():
    attrs = {"keywords": t["keywords"], "whatsNew": LISTING["whatsNew"]}
    have = by_locale(path).get(loc)
    if loc != COPY_FROM:
        attrs.update({k: base[k] for k in ("description", "supportUrl", "marketingUrl", "promotionalText") if base.get(k)})
    if have: call("PATCH", f"/appStoreVersionLocalizations/{have['id']}", json=body("appStoreVersionLocalizations", have["id"], attrs))
    else: call("POST", "/appStoreVersionLocalizations", json=body("appStoreVersionLocalizations", attributes={"locale": loc, **attrs}, appStoreVersion=("appStoreVersions", vid)))

# 5. Read it all back
for loc, l in by_locale(f"/appInfos/{info['id']}/appInfoLocalizations").items(): print("CHECK", loc, l["attributes"]["name"], "|", l["attributes"].get("subtitle"))
for loc, l in by_locale(path).items():
    a = l["attributes"]
    shots = call("GET", f"/appStoreVersionLocalizations/{l['id']}/appScreenshotSets")["data"]
    print("CHECK", loc, a["keywords"], "| description", len(a.get("description") or ""), "| own screenshot sets", len(shots))

# 6. Send for review
if MODE != "submit": print("READY, not sent"); sys.exit(0)
q = {"filter[app]": APP_ID, "filter[platform]": "IOS", "filter[state]": "READY_FOR_REVIEW"}
subs = call("GET", "/reviewSubmissions", params=q)["data"]
sub = subs[0] if subs else call("POST", "/reviewSubmissions", json=body("reviewSubmissions", attributes={"platform": "IOS"}, app=("apps", APP_ID)))["data"]
if not call("GET", f"/reviewSubmissions/{sub['id']}/items")["data"]:
    call("POST", "/reviewSubmissionItems", json=body("reviewSubmissionItems", reviewSubmission=("reviewSubmissions", sub["id"]), appStoreVersion=("appStoreVersions", vid)))
call("PATCH", f"/reviewSubmissions/{sub['id']}", json=body("reviewSubmissions", sub["id"], {"submitted": True}))
print("SUBMITTED", VERSION, "build", BUILD, "to App Review")
