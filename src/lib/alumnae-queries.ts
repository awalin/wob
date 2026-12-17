import { queryOptions } from "@tanstack/react-query";

import { getAlumna, listAlumnae } from "./alumnae.functions";

// Five minutes: sheet edits show up soon without re-reading the sheet on every click.
const staleTime = 5 * 60_000;
// Separate HSC batch data from cached responses using the former graduation-year shape.
const profileKey = ["alumnae", "hsc-batch-v3"] as const;

export const alumnaeListQuery = () =>
  queryOptions({ queryKey: profileKey, queryFn: () => listAlumnae(), staleTime });

export const alumnaQuery = (slug: string) =>
  queryOptions({ queryKey: [...profileKey, slug], queryFn: () => getAlumna({ data: { slug } }), staleTime });
