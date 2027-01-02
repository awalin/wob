import { describe, expect, it } from "vitest";

import { countryDots } from "@/lib/world-map";

describe("countryDots", () => {
  it("gives one dot per country, understanding short names and combined entries", () => {
    const list = "Current country of residence\r\nUSA\r\nUSA and Canada\nUS and Bangladesh\n\nNetherlands\n";
    expect(countryDots(list).map((d) => d.country)).toEqual(["United States", "Canada", "Bangladesh", "Netherlands"]);
  });
});
