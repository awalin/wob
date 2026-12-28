// Turns the private sheet export into the public-only data the site is built from, and saves each
// profile photo (resized, re-encoded as WebP, metadata stripped) into public/photos so the static
// site doesn't hotlink Google Drive. Everything written here is generated and gitignored: CI rebuilds
// it on every deploy, so a profile removed from the sheet disappears from the site (and its photo is deleted).
// Usage: put the full CSV export at data/private/alumnae.csv (gitignored), then `npm run data`.
import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readdirSync, readFileSync, rmSync, unlinkSync, writeFileSync } from "node:fs";

import sharp from "sharp";

import { parseCsv, rowsToProfiles } from "../src/lib/sheet-normalize.ts";

const input = process.argv.slice(2).find((a) => !a.startsWith("--")) ?? "data/private/alumnae.csv";
// summaries.json feeds the list pages; profiles/<slug>.json holds the full profile, loaded only when it is opened.
const outDir = "src/data/generated";
const photoDir = "public/photos";
const PHOTO_WIDTH = 480;
const MAX_PHOTO_BYTES = 25 * 1024 * 1024;
// Maps photo file base name -> hash of the sheet's photo URL it was downloaded from, so a changed link re-downloads.
// Pass --refresh-photos to re-download everything (e.g. someone replaced the Drive file behind the same link).
const manifestPath = "data/photo-sources.json";
const refreshAll = process.argv.includes("--refresh-photos");
const manifest: Record<string, string> = existsSync(manifestPath) ? JSON.parse(readFileSync(manifestPath, "utf8")) : {};
const sha = (v: string | Buffer) => createHash("sha1").update(v).digest("hex");

const profiles = rowsToProfiles(parseCsv(readFileSync(input, "utf8")));
mkdirSync(photoDir, { recursive: true });

const toSlug = (v: string) => v.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

// Photo files are named firstname-lastname-hscyear-dept.webp so people with the same name never collide.
// Namesakes who differ only in graduation year also get that year, so they never share a file.
const nameBase = (p: (typeof profiles)[number]) =>
  [toSlug(p.name), p.batch ?? "", toSlug(p.department ?? "")].filter((x) => x !== "").join("-");
const baseCounts = new Map<string, number>();
for (const p of profiles) baseCounts.set(nameBase(p), (baseCounts.get(nameBase(p)) ?? 0) + 1);
const photoBase = (p: (typeof profiles)[number]) =>
  (baseCounts.get(nameBase(p)) ?? 0) > 1 ? `${nameBase(p)}-${p.graduationYear ?? p.slug}` : nameBase(p);

// Resizing and re-encoding drops EXIF data (camera, GPS location) from the published image.
const toWebp = (buf: Buffer) => sharp(buf).rotate().resize({ width: PHOTO_WIDTH, withoutEnlargement: true }).webp({ quality: 80 }).toBuffer();

const keep = new Set<string>();
let saved = 0;
for (const p of profiles) {
  if (!p.photoUrl) continue;
  const base = photoBase(p);
  const file = `${base}.webp`;
  const path = `${photoDir}/${file}`;
  const srcHash = sha(p.photoUrl);
  if (refreshAll || !existsSync(path) || manifest[base] !== srcHash) {
    // A photo saved by the earlier pipeline (original JPEG/PNG, or under the old name-only slug) is converted from disk.
    const findLegacy = () =>
      readdirSync(photoDir).find((f) => !f.endsWith(".webp") && [base, p.slug].includes(f.slice(0, f.lastIndexOf("."))));
    let legacy = refreshAll || (manifest[base] !== undefined && manifest[base] !== srcHash) ? undefined : findLegacy();
    try {
      let source: Buffer;
      if (legacy) {
        source = readFileSync(`${photoDir}/${legacy}`);
      } else {
        try {
          const res = await fetch(p.photoUrl, { redirect: "follow" });
          const type = (res.headers.get("content-type") ?? "").split(";")[0].trim();
          if (!res.ok || !type.startsWith("image/")) throw new Error(`HTTP ${res.status}`);
          source = Buffer.from(await res.arrayBuffer());
          if (source.length > MAX_PHOTO_BYTES) throw new Error("image too large");
        } catch (e) {
          // Download failed: fall back to a photo saved earlier rather than losing the portrait.
          legacy = findLegacy();
          if (!legacy) throw e;
          source = readFileSync(`${photoDir}/${legacy}`);
        }
      }
      writeFileSync(path, await toWebp(source));
      if (legacy) unlinkSync(`${photoDir}/${legacy}`);
      manifest[base] = srcHash;
    } catch (e) {
      console.warn(`${existsSync(path) ? "Keeping existing photo" : "No photo"} for ${p.slug}: ${e instanceof Error ? e.message : e}`);
      if (!existsSync(path)) {
        p.photoUrl = "";
        continue;
      }
    }
  }
  keep.add(file);
  // Content hash in the URL busts browser/CDN caches when the image changes.
  p.photoUrl = `/photos/${file}?v=${sha(readFileSync(path)).slice(0, 8)}`;
  saved++;
}

// Delete photos nobody references any more, so removing a profile from the sheet removes its photo too.
for (const f of readdirSync(photoDir)) if (!keep.has(f)) unlinkSync(`${photoDir}/${f}`);
for (const k of Object.keys(manifest)) if (!keep.has(`${k}.webp`)) delete manifest[k];

writeFileSync(manifestPath, JSON.stringify(manifest, null, 2) + "\n");

rmSync(outDir, { recursive: true, force: true });
mkdirSync(`${outDir}/profiles`, { recursive: true });
const summaries = profiles.map(({ slug, name, department, batch, graduationYear, areas, jobTitle, company, photoUrl }) => ({
  slug, name, department, batch, ...(graduationYear ? { graduationYear } : {}), areas, jobTitle, company, photoUrl,
}));
writeFileSync(`${outDir}/summaries.json`, JSON.stringify(summaries) + "\n");
for (const p of profiles) writeFileSync(`${outDir}/profiles/${p.slug}.json`, JSON.stringify(p) + "\n");
console.log(`Wrote ${profiles.length} public profiles (${saved} with photos) to ${outDir}`);
