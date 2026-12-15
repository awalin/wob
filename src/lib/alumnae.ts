/** Public fields only. Private sheet columns (emails, phone numbers, nominator details) never enter these types. */
export type AlumnaSummary = {
  slug: string;
  name: string;
  department: string;
  gradYear: number | null;
  areas: string[];
  jobTitle: string;
  company: string;
  /** Portrait image address, or "" when the sheet has no photo link. */
  photoUrl: string;
};

export type AlumnaProfile = AlumnaSummary & {
  country: string;
  experience: string;
  degree: string;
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

/** The senior-most alumnae: earliest graduation year first. */
export function getFeatured<T extends AlumnaSummary>(list: T[], count = FEATURED_COUNT): T[] {
  return list
    .filter((a) => a.gradYear !== null)
    .sort((a, b) => (a.gradYear ?? 0) - (b.gradYear ?? 0) || byName(a, b))
    .slice(0, count);
}

/** Directory order: alphabetical by first name; year 0 and dept "" mean no filter. */
export function filterAlumnae<T extends AlumnaSummary>(list: T[], filters: { year?: number; dept?: string } = {}): T[] {
  const { year = 0, dept = "" } = filters;
  return list
    .filter((a) => (year === 0 || a.gradYear === year) && (dept === "" || a.department === dept))
    .sort(byName);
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
  [...new Set(list.flatMap((a) => (a.gradYear === null ? [] : [a.gradYear])))].sort((a, b) => a - b);

export const listDepartments = (list: AlumnaSummary[]) =>
  [...new Set(list.map((a) => a.department).filter(Boolean))].sort((a, b) => a.localeCompare(b));

export function initials(name: string): string {
  const parts = sortKey(name).trim().split(/\s+/);
  const first = parts[0]?.[0] ?? "";
  const last = parts.length > 1 ? (parts[parts.length - 1]?.[0] ?? "") : "";
  return (first + last).toUpperCase();
}
