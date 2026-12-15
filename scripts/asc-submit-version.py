"""Make a new App Store version, attach its build, fill in "What's new" and send it to App Review.
Runs in GitHub Actions (workflow ios-submit-version.yml). Settings are environment variables:
VERSION (e.g. 1.0.1), BUILD (build number), WHATS_NEW (text), SUBMIT ("yes" to send for review)."""
import os, sys, time
import jwt, requests

APP_ID = "6845641720"
API = "https://api.appstoreconnect.apple.com/v1"
VERSION, BUILD, WHATS_NEW = os.environ["VERSION"], os.environ["BUILD"], os.environ["WHATS_NEW"]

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
