import type { AlumnaProfile, AlumnaSummary } from "./alumnae";

// The site is static (GitHub Pages). `npm run data` generates src/data/generated/ (gitignored) from the
// private sheet export: summaries.json for the list pages, and one small file per profile that is only
// loaded when that profile is opened. Both globs are empty when the data hasn't been generated yet.
const summaries = Object.values(
  import.meta.glob<AlumnaSummary[]>("../data/generated/summaries.json", { eager: true, import: "default" }),
)[0] ?? [];
const profileFiles = import.meta.glob<AlumnaProfile>("../data/generated/profiles/*.json", { import: "default" });

export async function listAlumnae(): Promise<AlumnaSummary[]> {
  return summaries;
}

export async function getAlumna({ data }: { data: { slug: string } }): Promise<AlumnaProfile | null> {
  const load = profileFiles[`../data/generated/profiles/${data.slug}.json`];
  return load ? load() : null;
}
