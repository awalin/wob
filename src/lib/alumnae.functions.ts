import type { AlumnaProfile, AlumnaSummary } from "./alumnae";
import profiles from "@/data/alumnae.json";

// The site is static (GitHub Pages): profiles are baked in from src/data/alumnae.json, which
// `npm run data` generates from the private sheet export and holds public fields only.
const all = profiles as AlumnaProfile[];

export async function listAlumnae(): Promise<AlumnaSummary[]> {
  return all.map(({ slug, name, department, batch, graduationYear, areas, jobTitle, company, photoUrl }) => ({
    slug, name, department, batch, ...(graduationYear ? { graduationYear } : {}), areas, jobTitle, company, photoUrl,
  }));
}

export async function getAlumna({ data }: { data: { slug: string } }): Promise<AlumnaProfile | null> {
  return all.find((p) => p.slug === data.slug) ?? null;
}
