import type { AlumnaProfile } from "./alumnae";

/** RFC 4180 CSV: quoted fields may hold commas, quotes ("") and line breaks. */
export function parseCsv(text: string): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (quoted) {
      if (ch === '"') {
        if (text[i + 1] === '"') { field += '"'; i++; } else quoted = false;
      } else field += ch;
    } else if (ch === '"') quoted = true;
    else if (ch === ",") { row.push(field); field = ""; }
    else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(field); rows.push(row); row = []; field = "";
    } else field += ch;
  }
  if (field !== "" || row.length > 0) { row.push(field); rows.push(row); }
  return rows;
}

// Columns are found by the start of their header, so reordering the sheet doesn't break the site.
const COLUMNS = {
  timestamp: "timestamp",
  entry: "entry type",
  first: "first name",
  last: "last name",
  dept: "department",
  year: "year of hsc",
  graduation: "year of bachelors graduation",
  country: "current country",
  title: "current/latest designation",
  org: "current/latest organization",
  areas: "primary areas",
  bio: "brief biography",
  achievements: "significant achievements",
  links: "relevant links",
  consent: "declaration",
  photo: "recent portrait",
} as const;

const DEPARTMENTS: [RegExp, string][] = [
  [/naval|\bname\b/, "Naval Architecture & Marine Engineering"],
  [/arch/, "Architecture"],
  [/urban|\burp\b/, "Urban & Regional Planning"],
  [/water|\bwre\b/, "Water Resources Engineering"],
  [/computer|\bcse\b/, "Computer Science & Engineering"],
  [/electr|\beee\b/, "Electrical & Electronic Engineering"],
  [/chem|\bche\b/, "Chemical Engineering"],
  [/industrial|\bipe\b/, "Industrial & Production Engineering"],
  [/material|metallurg|\bmme\b/, "Materials & Metallurgical Engineering"],
  [/mechanical|^me$/, "Mechanical Engineering"],
  [/civil|^ce$/, "Civil Engineering"],
];

const AREAS = [
  "Engineering, Architecture & Planning",
  "Academia, Research & Education",
  "Science, Technology & Innovation",
  "Social Impact & Community Development",
  "Environment & Sustainability",
  "Government & Public Service",
  "Arts, Culture & Creative Practices",
  "Corporate Leadership",
  "Entrepreneurship & Business",
  "Other",
];

const COUNTRIES: Record<string, string> = {
  usa: "United States", us: "United States", "u.s.": "United States", "u.s.a.": "United States",
  "united states of america": "United States", uk: "United Kingdom", england: "United Kingdom",
};

const clean = (s: string | undefined) => (s ?? "").replace(/[ \t]+/g, " ").trim();

function tidyName(first: string, last: string) {
  const name = clean(`${first} ${last}`);
  if (name !== name.toUpperCase()) return name;
  return name.toLowerCase().replace(/(^|[\s.-])\p{L}/gu, (m) => m.toUpperCase());
}

export function normalizeDepartment(raw: string): string {
  const key = clean(raw).toLowerCase();
  const known = DEPARTMENTS.find(([re]) => re.test(key))?.[1];
  if (known) return known;
  // Not a known alias: publish the sheet's own wording (tidied) so the Department filter, which is built
  // from the published data, picks up new departments without a code change.
  const tidy = clean(raw)
    .replace(/^department of\s+/i, "")
    .replace(/\s*\([^)]*\)\s*$/, "")
    .replace(/\band\b/gi, "&");
  return tidy.replace(/(^|[\s.&-])\p{L}/gu, (m) => m.toUpperCase());
}

/** Google Drive file link -> an image address a page can show (works once the file is viewable by link). */
export function drivePhotoUrl(link: string): string {
  const id = /[?&]id=([\w-]{10,})/.exec(link)?.[1] ?? /\/d\/([\w-]{10,})/.exec(link)?.[1];
  return id ? `https://drive.google.com/thumbnail?id=${id}&sz=w600` : "";
}

const toSlug = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

export const WORD_LIMIT = 350;

/** Keeps the first `limit` words, line breaks included, and marks a cut with "…". */
export function cropWords(text: string, limit = WORD_LIMIT): string {
  const words = [...text.matchAll(/\S+/g)];
  if (words.length <= limit) return text;
  const last = words[limit - 1];
  return `${text.slice(0, last!.index + last![0].length)}…`;
}

/** Sheet timestamp ("12/16/2026 2:53:37", month first) as a sortable number; 0 when unreadable. */
function submittedAt(raw: string): number {
  const m = /^(\d{1,2})\/(\d{1,2})\/(\d{4}) (\d{1,2}):(\d{2}):(\d{2})$/.exec(raw.trim());
  return m ? Date.UTC(+m[3]!, +m[1]! - 1, +m[2]!, +m[4]!, +m[5]!, +m[6]!) : 0;
}

/**
 * Turns sheet rows into public profiles. A row is published only when it has a first and last name,
 * and the "information provided is accurate" confirmation (unless requireConsent is off). Department
 * and HSC year are optional. Submissions with the same first name, last name, department, HSC year and
 * graduation year are duplicates and only the latest is kept. Profiles are returned newest first.
 */
export function rowsToProfiles(rows: string[][], options: { requireConsent?: boolean } = {}): AlumnaProfile[] {
  const { requireConsent = true } = options;
  const header = (rows[0] ?? []).map((h) => h.trim().toLowerCase());
  const index = (prefix: string) => header.findIndex((h) => h.startsWith(prefix));
  const col = Object.fromEntries(Object.entries(COLUMNS).map(([k, p]) => [k, index(p)])) as Record<keyof typeof COLUMNS, number>;
  const cell = (row: string[], key: keyof typeof COLUMNS) => (col[key] < 0 ? "" : (row[col[key]] ?? ""));

  const byPerson = new Map<string, { at: number; profile: AlumnaProfile }>();
  for (const row of rows.slice(1)) {
    // Both a first and a last name are required; rows missing either are skipped.
    if (clean(cell(row, "first")) === "" || clean(cell(row, "last")) === "") continue;
    const name = tidyName(cell(row, "first"), cell(row, "last"));
    const department = normalizeDepartment(cell(row, "dept"));
    const yearText = clean(cell(row, "year"));
    const batch = /^(19|20)\d{2}$/.test(yearText) ? Number(yearText) : null;
    if (name === "") continue;
    // Every entry needs the "information provided is accurate" confirmation. Self-submissions are
    // not also required to tick "consent to publication" (the form does not reliably record it).
    if (requireConsent && !/information provided is accurate/i.test(cell(row, "consent"))) continue;

    const areaText = cell(row, "areas");
    const country = clean(cell(row, "country"));
    const graduationText = clean(cell(row, "graduation"));
    const graduationYear = /^(19|20)\d{2}$/.test(graduationText) ? Number(graduationText) : null;
    const links = (cell(row, "links").match(/https?:\/\/[^\s,;)]+/g) ?? [])
      .map((u) => u.replace(/[.]+$/, ""))
      .filter((u) => !u.includes("/public-profile/settings"));

    const key = [clean(cell(row, "first")), clean(cell(row, "last")), department, yearText, graduationText]
      .join("|")
      .toLowerCase();
    const at = submittedAt(cell(row, "timestamp"));
    // On equal (or unreadable) timestamps the row lower in the sheet wins.
    if (at < (byPerson.get(key)?.at ?? 0)) continue;

    byPerson.set(key, { at, profile: {
      slug: "",
      name,
      department,
      batch,
      areas: AREAS.filter((a) => areaText.includes(a)),
      jobTitle: clean(cell(row, "title")),
      company: clean(cell(row, "org")),
      photoUrl: drivePhotoUrl(cell(row, "photo")),
      country: COUNTRIES[country.toLowerCase()] ?? country,
      ...(graduationYear === null ? {} : { graduationYear }),
      bio: cropWords(cell(row, "bio").trim()),
      achievements: cropWords(cell(row, "achievements").trim()),
      links: [...new Set(links)],
    } });
  }

  const used = new Set<string>();
  // Slugs are assigned in sheet order, so a new namesake never takes over an existing URL.
  const slugged = [...byPerson.values()].map(({ at, profile: p }) => {
    let slug = toSlug(p.name) || "alumna";
    if (used.has(slug) && p.batch !== null) slug = `${slug}-${p.batch}`;
    for (let n = 2; used.has(slug); n++) slug = `${toSlug(p.name)}-${n}`;
    used.add(slug);
    return { at, profile: { ...p, slug } };
  });
  return slugged.sort((a, b) => b.at - a.at).map((s) => s.profile);
}
