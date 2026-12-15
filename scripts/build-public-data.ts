// Turns the private sheet export into the public-only JSON the site is built from.
// Usage: put the full CSV export at data/private/alumnae.csv (gitignored), then `npm run data`.
import { readFileSync, writeFileSync } from "node:fs";

import { parseCsv, rowsToProfiles } from "../src/lib/sheet-normalize.ts";

const input = process.argv[2] ?? "data/private/alumnae.csv";
const output = "src/data/alumnae.json";

const profiles = rowsToProfiles(parseCsv(readFileSync(input, "utf8")));
writeFileSync(output, JSON.stringify(profiles, null, 2) + "\n");
console.log(`Wrote ${profiles.length} public profiles to ${output}`);
