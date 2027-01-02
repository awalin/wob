import { countryDots, LAND_PATH, VIEW_BOX } from "@/lib/world-map";

export function WorldMap({ countryList }: { countryList: string }) {
  const dots = countryDots(countryList);
  return (
    <svg
      viewBox={VIEW_BOX}
      role="img"
      aria-label={`World map with dots in ${dots.map((d) => d.country).join(", ")}`}
      className="h-auto w-full"
    >
      <path d={LAND_PATH} className="fill-orange" />
      {dots.map((d) => (
        <circle
          key={d.country}
          cx={d.x}
          cy={d.y}
          r={2}
          className="fill-chart-2 stroke-background"
          strokeWidth={0.6}
        />
      ))}
    </svg>
  );
}
