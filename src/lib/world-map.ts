export { LAND_PATH } from "@/lib/land-path";

/** Dot position per country, placed near where most people live. */
const POINTS: Record<string, [number, number]> = {
  "United States": [-98, 39],
  Canada: [-102, 55],
  Bangladesh: [90.4, 23.8],
  "United Kingdom": [-1.5, 52.8],
  Australia: [134, -26],
  Germany: [10.4, 51.1],
  Netherlands: [5.3, 52.2],
  Belgium: [4.5, 50.6],
  Switzerland: [8.2, 46.8],
  Denmark: [9.5, 56],
  Sweden: [16, 62],
  Kazakhstan: [67, 48],
  Thailand: [101, 15],
  Malaysia: [102, 4],
  Philippines: [122, 13],
  Ireland: [-8, 53.2],
  France: [2.5, 46.6],
  Spain: [-3.7, 40.3],
  Portugal: [-8, 39.6],
  Italy: [12.6, 42.8],
  Austria: [14.5, 47.5],
  Norway: [9, 61],
  Finland: [26, 62.5],
  Poland: [19.4, 52],
  Turkey: [35, 39],
  Russia: [40, 56],
  "Saudi Arabia": [45, 24],
  "United Arab Emirates": [54.4, 24.2],
  Qatar: [51.2, 25.3],
  Kuwait: [47.6, 29.3],
  Oman: [56, 21],
  Bahrain: [50.55, 26],
  India: [78.9, 22],
  Pakistan: [70, 30],
  Nepal: [84, 28.3],
  Bhutan: [90.5, 27.4],
  "Sri Lanka": [80.7, 7.8],
  China: [104, 35],
  "Hong Kong": [114.2, 22.3],
  Japan: [138, 36.5],
  "South Korea": [127.8, 36.3],
  Singapore: [103.8, 1.35],
  Indonesia: [110, -7],
  Vietnam: [106, 16],
  "New Zealand": [174, -41],
  Egypt: [30.8, 27],
  "South Africa": [25, -30],
  Nigeria: [8, 9.5],
  Kenya: [38, 0.5],
  Brazil: [-48, -15],
  Argentina: [-64, -35],
  Mexico: [-102, 23],
};

/** Other spellings people use, in lower case. */
const ALIASES: Record<string, string> = {
  usa: "United States", us: "United States", "u.s.": "United States", "u.s.a.": "United States",
  "united states of america": "United States", uk: "United Kingdom", england: "United Kingdom",
  scotland: "United Kingdom", uae: "United Arab Emirates", korea: "South Korea",
};

/** Equirectangular projection into the viewBox below. */
const project = (lon: number, lat: number) => [lon + 180, 90 - lat] as const;

export const VIEW_BOX = "0 5 360 143";

/** One dot per known country in a list with a country per line; "USA and Canada" counts for both. */
export function countryDots(list: string) {
  const named = new Set(
    list
      .split(/\r?\n|,|\/|&|\band\b/i)
      .map((entry) => entry.trim().toLowerCase())
      .map((entry) => (ALIASES[entry] ?? entry).toLowerCase()),
  );
  return Object.entries(POINTS)
    .filter(([country]) => named.has(country.toLowerCase()))
    .map(([country, [lon, lat]]) => {
      const [x, y] = project(lon, lat);
      return { country, x, y };
    });
}
