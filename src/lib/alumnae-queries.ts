import { queryOptions } from "@tanstack/react-query";

import { getAlumna, listAlumnae } from "./alumnae.functions";

// Five minutes: sheet edits show up soon without re-reading the sheet on every click.
const staleTime = 5 * 60_000;

export const alumnaeListQuery = () =>
  queryOptions({ queryKey: ["alumnae"], queryFn: () => listAlumnae(), staleTime });

export const alumnaQuery = (slug: string) =>
  queryOptions({ queryKey: ["alumnae", slug], queryFn: () => getAlumna({ data: { slug } }), staleTime });
