// Simplified, hand-drawn continent outlines as [longitude, latitude] pairs. Decorative, not survey data.
const LAND: string[] = [
  // North and Central America
  "-168,66 -156,71 -128,70 -110,68 -95,68 -94,60 -92,57 -82,55 -80,51 -78,55 -78,62 -70,61 -65,60 -56,52 -60,47 -66,44 -70,42 -74,40 -76,35 -81,31 -80,25 -82,28 -84,30 -90,29 -97,27 -97,22 -94,18 -90,21 -87,21 -88,16 -83,15 -83,10 -79,9 -77,8 -81,7 -86,11 -92,14 -105,20 -110,23 -115,30 -118,34 -124,40 -124,48 -132,55 -140,60 -150,61 -158,57 -165,55 -158,59 -166,62 -161,64",
  // Greenland
  "-73,78 -60,82 -35,83 -20,80 -20,70 -32,68 -43,60 -50,64 -55,70 -58,76",
  // Arctic islands and Baffin
  "-120,72 -105,73 -90,74 -80,73 -68,68 -64,66 -74,64 -80,70 -95,72 -110,69",
  // Cuba
  "-85,22 -80,23 -74,20 -78,20",
  // South America
  "-77,8 -72,12 -62,10 -52,5 -50,0 -35,-5 -39,-13 -41,-22 -48,-26 -53,-34 -58,-38 -65,-41 -65,-47 -69,-52 -68,-55 -75,-52 -73,-42 -71,-30 -70,-18 -76,-14 -81,-5 -80,0 -77,4",
  // Africa
  "-17,15 -17,21 -10,29 -6,36 10,37 11,33 20,31 32,31 35,28 37,19 43,12 51,12 48,5 40,-3 40,-15 35,-22 32,-29 27,-34 18,-34 12,-17 14,-6 9,-1 9,4 -8,4 -13,9",
  // Madagascar
  "44,-16 50,-15 47,-25 44,-22",
  // Europe and Asia
  "-9,37 -9,43 -2,44 -4,48 2,51 8,54 8,57 11,56 11,54 20,54 24,58 30,60 22,60 22,65 18,63 18,59 13,55 5,59 5,62 12,66 18,70 28,71 41,67 33,66 40,65 44,68 60,69 70,73 90,76 105,78 115,74 140,72 160,70 180,69 180,65 170,60 162,58 162,55 156,51 155,57 163,62 150,59 140,54 141,48 135,43 130,42 129,35 126,35 125,39 121,40 118,39 122,37 119,35 122,31 120,26 114,22 108,21 106,19 109,12 105,9 100,13 99,9 103,2 100,3 98,9 98,16 94,16 90,22 87,21 80,15 80,10 77,8 73,17 72,21 67,25 57,25 49,30 48,29 51,24 56,26 60,23 55,17 43,13 39,21 35,28 34,31 36,36 30,36 26,39 29,41 23,40 23,37 20,40 13,45 18,40 16,38 11,43 7,44 3,43 0,39 -5,36",
  // British Isles
  "-5,50 1,51 2,53 -2,56 -3,58 -6,58 -5,55 -3,54 -5,52",
  "-10,52 -6,52 -6,55 -8,55 -10,54",
  // Iceland
  "-24,66 -14,66 -14,64 -19,63 -23,64",
  // Sri Lanka
  "80,10 82,7 80,6",
  // Japan
  "130,31 136,34 141,35 142,40 141,45 145,44 140,41 139,38 133,35 130,34",
  // South-East Asian islands, Philippines, New Guinea
  "95,5 104,-2 106,-6 103,-5 98,1",
  "105,-6 114,-7 114,-9 106,-7",
  "109,1 117,7 119,1 116,-4 110,-3",
  "119,1 125,1 121,-1 123,-5 120,-3",
  "120,18 122,18 124,13 126,7 122,7 124,11 120,15",
  "131,-1 141,-3 150,-10 141,-9 137,-5",
  // Australia
  "114,-22 122,-18 131,-12 137,-12 136,-15 140,-17 142,-11 146,-19 153,-26 150,-37 146,-39 140,-38 132,-32 124,-34 115,-34",
  "145,-41 148,-41 147,-43",
  // New Zealand
  "173,-35 178,-38 175,-41 174,-39",
  "173,-41 174,-42 168,-47 167,-45",
];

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

/** A closed curve through every point (Catmull-Rom as cubic Béziers), so coastlines have no sharp corners. */
function smoothPath(points: (readonly [number, number])[]) {
  const at = (i: number) => points[(i + points.length) % points.length]!;
  const round = (n: number) => Math.round(n * 10) / 10;
  const curves = points.map((_, i) => {
    const [p0, p1, p2, p3] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    return `C${[
      p1[0] + (p2[0] - p0[0]) / 6, p1[1] + (p2[1] - p0[1]) / 6,
      p2[0] - (p3[0] - p1[0]) / 6, p2[1] - (p3[1] - p1[1]) / 6,
      p2[0], p2[1],
    ].map(round).join(" ")}`;
  });
  return `M${at(0).join(" ")}${curves.join("")}Z`;
}

export const LAND_PATH = LAND.map((shape) =>
  smoothPath(
    shape.split(" ").map((pair) => {
      const [lon, lat] = pair.split(",").map(Number);
      return project(lon!, lat!);
    }),
  ),
).join("");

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
