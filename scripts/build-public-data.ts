// Turns the private sheet export into the public-only JSON the site is built from, and saves each
// profile photo into public/photos so the static site doesn't hotlink Google Drive.
// Usage: put the full CSV export at data/private/alumnae.csv (gitignored), then `npm run data`.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";

import { parseCsv, rowsToProfiles } from "../src/lib/sheet-normalize.ts";

const input = process.argv[2] ?? "data/private/alumnae.csv";
const output = "src/data/alumnae.json";
const photoDir = "public/photos";

const profiles = rowsToProfiles(parseCsv(readFileSync(input, "utf8")));
mkdirSync(photoDir, { recursive: true });

let saved = 0;
for (const p of profiles) {
  if (!p.photoUrl) continue;
  const file = `${p.slug}.jpg`;
  if (!existsSync(`${photoDir}/${file}`)) {
    try {
      const res = await fetch(p.photoUrl, { redirect: "follow" });
      if (!res.ok || !(res.headers.get("content-type") ?? "").startsWith("image/")) throw new Error(`HTTP ${res.status}`);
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
