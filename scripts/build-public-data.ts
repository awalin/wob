// Turns the private sheet export into the public-only JSON the site is built from, and saves each
// profile photo into public/photos so the static site doesn't hotlink Google Drive.
// Usage: put the full CSV export at data/private/alumnae.csv (gitignored), then `npm run data`.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, renameSync, unlinkSync, writeFileSync } from "node:fs";

import { parseCsv, rowsToProfiles } from "../src/lib/sheet-normalize.ts";

const input = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "data/private/alumnae.csv";
const output = "src/data/alumnae.json";
const photoDir = "public/photos";
// Maps photo file base name -> hash of the sheet's photo URL it was downloaded from, so a changed link re-downloads.
// Pass --refresh-photos to re-download everything (e.g. someone replaced the Drive file behind the same link).
const manifestPath = "data/photo-sources.json";
const refreshAll = process.argv.includes("--refresh-photos");
const manifest: Record<string, string> = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const sha = (v: string | Buffer) => createHash("sha1").update(v).digest("hex");

const profiles = rowsToProfiles(parseCsv(readFileSync(input, "utf8")));
mkdirSync(photoDir, { recursive: true });

const toSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const EXT: Record<string, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

// Photo files are named firstname-lastname-hscyear-dept.ext so people with the same name never collide.
const photoBase = (p: (typeof profiles)[number]) =>
  [toSlug(p.name), p.batch ?? "", toSlug(p.department ?? "")].filter((x) => x !== "").join("-");

let saved = 0;
for (const p of profiles) {
  if (!p.photoUrl) continue;
  const base = photoBase(p);
  const findFile = (b: string) => readdirSync(photoDir).find((f) => f.slice(0, f.lastIndexOf(".")) === b);
  let file = findFile(base);
  if (!file) {
    // Migrate a photo saved under the old name-only slug.
    const legacy = findFile(p.slug);
    if (legacy) {
      file = `${base}${legacy.slice(legacy.lastIndexOf("."))}`;
      renameSync(`${photoDir}/${legacy}`, `${photoDir}/${file}`);
    }
  }
  const srcHash = sha(p.photoUrl);
  if (file && manifest[base] === undefined && !refreshAll) manifest[base] = srcHash; // adopt existing file as current
  if (!file || refreshAll || manifest[base] !== srcHash) {
    try {
      const res = await fetch(p.photoUrl, { redirect: "follow" });
      const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
      if (!res.ok || !type.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
      const next = `${base}.${EXT[type] ?? "jpg"}`;
      writeFileSync(`${photoDir}/${next}`, Buffer.from(await res.arrayBuffer()));
      if (file && file !== next) unlinkSync(`${photoDir}/${file}`);
      file = next;
      manifest[base] = srcHash;
    } catch (e) {
      console.warn(`${file ? "Keeping existing photo" : "No photo"} for ${p.slug}: ${e instanceof Error ? e.message : e}`);
      if (!file) {
        p.photoUrl = "";
        continue;
      }
    }
  }
  // Content hash in the URL busts browser/CDN caches when the image changes.
  p.photoUrl = `/photos/${file}?v=${sha(readFileSync(`${photoDir}/${file}`)).slice(0, 8)}`;
  saved++;
}

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");
writeFileSync(output, JSON.stringify(profiles, null, 2) + "\n");
console.log(`Wrote ${profiles.length} public profiles (${saved} with photos) to ${output}`);
