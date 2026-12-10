// Copies the web app (the folder above) into www/, which is what goes inside the iPhone app.
// Run it before every iPhone build: npm run sync
// The app page is app.html on the website; inside the iPhone app it becomes index.html.
// Every script next to it comes along, so new features need no change here.
import { cpSync, rmSync, mkdirSync, existsSync, readdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url));
const site = join(here, "..");
const out = join(here, "www");
// Website-only files that the app never loads.
const skip = new Set(["sw.js"]);
const files = readdirSync(site).filter((f) => f.endsWith(".js") && !skip.has(f))
  .concat(["styles.css", "manifest.webmanifest", "feis.json", "feis-found.json"]);
const folders = ["icons", "vendor", "audio"];

rmSync(out, { recursive: true, force: true });
mkdirSync(out, { recursive: true });
cpSync(join(site, "app.html"), join(out, "index.html"));
for (const f of files) if (existsSync(join(site, f))) cpSync(join(site, f), join(out, f));
for (const d of folders) if (existsSync(join(site, d))) cpSync(join(site, d), join(out, d), { recursive: true });
console.log("Copied the web app into ios-app/www (" + files.length + " files)");
