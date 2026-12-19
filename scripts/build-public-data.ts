// Turns the private sheet export into the public-only JSON the site is built from, and saves each
// profile photo into public/photos so the static site doesn't hotlink Google Drive.
// Usage: put the full CSV export at data/private/alumnae.csv (gitignored), then `npm run data`.
import { mkdirSync, readdirSync, readFileSync, renameSync, writeFileSync } from "node:fs";

import { parseCsv, rowsToProfiles } from "../src/lib/sheet-normalize.ts";

const input = process.argv[2] ?? "data/private/alumnae.csv";
const output = "src/data/alumnae.json";
const photoDir = "public/photos";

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
  if (!file) {
    try {
      const res = await fetch(p.photoUrl, { redirect: "follow" });
      const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
      if (!res.ok || !type.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
      file = `${base}.${EXT[type] ?? "jpg"}`;
      writeFileSync(`${photoDir}/${file}`, Buffer.from(await res.arrayBuffer()));
    } catch (e) {
      console.warn(`No photo for ${p.slug}: ${e instanceof Error ? e.message : e}`);
      p.photoUrl = "";
      continue;
    }
  }
  p.photoUrl = `/photos/${file}`;
  saved++;
}

writeFileSync(output, JSON.stringify(profiles, null, 2) + "\n");
console.log(`Wrote ${profiles.length} public profiles (${saved} with photos) to ${output}`);
