/** Public fields only. Private sheet columns (emails, phone numbers, nominator details) never enter these types. */
export type AlumnaSummary = {
  slug: string;
  name: string;
  department: string;
  batch: number | null;
  /** Year of Bachelors graduation; left out when the sheet has none. */
  graduationYear?: number;
  areas: string[];
  jobTitle: string;
  company: string;
  /** Portrait image address, or "" when the sheet has no photo link. */
  photoUrl: string;
};

export type AlumnaProfile = AlumnaSummary & {
  country: string;
  bio: string;
  achievements: string;
  links: string[];
};

export const PAGE_SIZE = 20;
export const FEATURED_COUNT = 5;

/** Alphabetical order goes by first name, ignoring a leading title such as "Dr.". */
export const sortKey = (name: string) => name.replace(/^(dr|prof|professor|engr|ar)\.?\s+/i, "");

const byName = (a: { name: string }, b: { name: string }) =>
  sortKey(a.name).localeCompare(sortKey(b.name));

/** The senior-most alumnae: earliest HSC batch first. */
export function getFeatured<T extends AlumnaSummary>(list: T[], count = FEATURED_COUNT): T[] {
  return list
    .filter((a) => typeof a.batch === "number" && Number.isInteger(a.batch))
    .sort((a, b) => (a.batch ?? 0) - (b.batch ?? 0) || byName(a, b))
    .slice(0, count);
}

/** Earliest graduation year first, then alphabetical; alumnae without one come last. */
const byGraduationThenName = (a: AlumnaSummary, b: AlumnaSummary) =>
  (a.graduationYear ?? Number.MAX_SAFE_INTEGER) - (b.graduationYear ?? Number.MAX_SAFE_INTEGER) || byName(a, b);

/** Directory order: earliest graduation year first, then by first name; year filters the HSC batch, and 0 and dept "" mean no filter. */
export function filterAlumnae<T extends AlumnaSummary>(list: T[], filters: { year?: number; gradYear?: number; dept?: string; q?: string } = {}): T[] {
  const { year = 0, gradYear = 0, dept = "", q = "" } = filters;
  const terms = q.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean);
  return list
    .filter((a) => (year === 0 || a.batch === year) && (gradYear === 0 || a.graduationYear === gradYear) && (dept === "" || a.department === dept))
    .filter((a) => {
      const text = [a.name, a.department, a.batch, a.graduationYear ?? "", ...a.areas, a.jobTitle, a.company].join(" ").toLocaleLowerCase();
      return terms.every((term) => text.includes(term));
    })
    .sort(byGraduationThenName);
}

export function paginate<T>(list: T[], page: number, size = PAGE_SIZE) {
  const totalPages = Math.max(1, Math.ceil(list.length / size));
  const current = Math.min(Math.max(1, Math.trunc(page) || 1), totalPages);
  return {
    items: list.slice((current - 1) * size, current * size),
    page: current,
    totalPages,
    total: list.length,
  };
}

export const listYears = (list: AlumnaSummary[]) =>
  [...new Set(list.flatMap((a) => (typeof a.batch === "number" && Number.isInteger(a.batch) ? [a.batch] : [])))].sort((a, b) => a - b);

export const listGraduationYears = (list: AlumnaSummary[]) =>
  [...new Set(list.flatMap((a) => (typeof a.graduationYear === "number" && Number.isInteger(a.graduationYear) ? [a.graduationYear] : [])))].sort((a, b) => a - b);

export const listDepartments = (list: AlumnaSummary[]) =>
  [...new Set(list.map((a) => a.department).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export function initials(name: string): string {
  const parts = sortKey(name).trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}
