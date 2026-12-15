import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import type { AlumnaProfile, AlumnaSummary } from "./alumnae";
import { loadProfiles } from "./sheet.server";

export const listAlumnae = createServerFn({ method: "GET" }).handler(async (): Promise<AlumnaSummary[]> => {
  const profiles = await loadProfiles();
  return profiles.map(({ slug, name, department, gradYear, areas, jobTitle, company, photoUrl }) => ({
    slug, name, department, gradYear, areas, jobTitle, company, photoUrl,
  }));
});

export const getAlumna = createServerFn({ method: "GET" })
  .inputValidator((d) => z.object({ slug: z.string().min(1).max(200) }).parse(d))
  .handler(async ({ data }): Promise<AlumnaProfile | null> => {
    const profiles = await loadProfiles();
    return profiles.find((p) => p.slug === data.slug) ?? null;
  });
