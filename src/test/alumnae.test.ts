import { describe, expect, it } from "vitest";

import { filterAlumnae, getFeatured, paginate, type AlumnaSummary } from "@/lib/alumnae";
import { drivePhotoUrl, parseCsv, rowsToProfiles } from "@/lib/sheet-normalize";

const make = (name: string, gradYear: number | null, department = "Civil Engineering"): AlumnaSummary => ({
  slug: name.toLowerCase().replace(/\s+/g, "-"), name, department, gradYear, areas: [], jobTitle: "", company: "", photoUrl: "",
});

const list = [
  make("Zara Ali", 1990), make("Bina Roy", 1970, "Architecture"), make("Mita Das", 2001),
  make("Asha Khan", 1965), make("Rima Sen", 1980), make("Tania Haq", 1975), make("Lima Nur", 2010),
  make("Nila Bose", null),
];

describe("alumnae rules", () => {
  it("features the 5 senior-most alumnae by graduation year", () => {
    expect(getFeatured(list).map((a) => a.gradYear)).toEqual([1965, 1970, 1975, 1980, 1990]);
  });

  it("lists everyone alphabetically by first name when no filter is set", () => {
    expect(filterAlumnae([...list, make("Dr. Carol Aziz", 1999)]).map((a) => a.name)).toEqual([
      "Asha Khan", "Bina Roy", "Dr. Carol Aziz", "Lima Nur", "Mita Das", "Nila Bose", "Rima Sen", "Tania Haq", "Zara Ali",
    ]);
  });

  it("filters by year and by department", () => {
    expect(filterAlumnae(list, { year: 1990 }).map((a) => a.name)).toEqual(["Zara Ali"]);
    expect(filterAlumnae(list, { dept: "Architecture" }).map((a) => a.name)).toEqual(["Bina Roy"]);
  });

  it("shows 20 profiles per page", () => {
    const many = Array.from({ length: 45 }, (_, i) => i);
    expect(paginate(many, 1).items).toHaveLength(20);
    expect(paginate(many, 3).items).toHaveLength(5);
    expect(paginate(many, 1).totalPages).toBe(3);
    expect(paginate(many, 99).page).toBe(3);
  });
});

const PUBLISH = "I confirm that the information provided is accurate., For self-submissions only: I consent to publication of my profile and photographs as part of the BUET 150 initiative, if selected.";
const header = [
  "Timestamp", "First name(s)", "Last name", "Department at BUET ", "Year of Bachelors graduation from BUET",
  "Email address (will not be shared publicly)", "Contact number (optional, will not be shared publicly)",
  "Current/latest designation", "Primary areas of contribution", "Relevant links", "Declaration & Consent",
];
const row = (first: string, last: string, dept: string, year: string, consent: string, title = "Engineer") => [
  "1/1/2026", first, last, dept, year, "private@example.com", "+15550100", title,
  "Engineering, Architecture & Planning, Corporate Leadership", "Mail me: private@example.com https://example.org/me.", consent,
];

describe("sheet rules", () => {
  it("reads quoted CSV cells with commas and line breaks", () => {
    expect(parseCsv('a,"b, ""c""\nd"\r\ne,f\n')).toEqual([["a", 'b, "c"\nd'], ["e", "f"]]);
  });

  it("publishes only rows with consent to publication", () => {
    const out = rowsToProfiles([header, row("Amina", "Rahman", "CE", "2002", PUBLISH), row("Bela", "Khan", "CE", "2003", "I confirm that the information provided is accurate.")]);
    expect(out.map((p) => p.name)).toEqual(["Amina Rahman"]);
  });

  it("never exposes email addresses or phone numbers", () => {
    const out = JSON.stringify(rowsToProfiles([header, row("Amina", "Rahman", "CE", "2002", PUBLISH)]));
    expect(out).not.toContain("private@example.com");
    expect(out).not.toContain("+15550100");
    expect(out).toContain("https://example.org/me");
  });

  it("skips test rows, merges department spellings and keeps the latest submission", () => {
    const out = rowsToProfiles([
      header,
      row("cc", "", "cc", "cc", PUBLISH),
      row("Amina ", "Rahman", "Civil Engineering (CE)", "2002", PUBLISH, "Old title"),
      row("Amina", "Rahman", "civil", "2002", PUBLISH, "New title"),
      row("RUBINA", "AHMED", "URP", "2010", PUBLISH),
    ]);
    expect(out.map((p) => [p.name, p.department, p.jobTitle])).toEqual([
      ["Amina Rahman", "Civil Engineering", "New title"],
      ["Rubina Ahmed", "Urban & Regional Planning", "Engineer"],
    ]);
    expect(out[0]?.areas).toEqual(["Engineering, Architecture & Planning", "Corporate Leadership"]);
  });

  it("uses the portrait link when the sheet has one, and none otherwise", () => {
    expect(drivePhotoUrl("https://drive.google.com/open?id=1UOzsDQNsPVraOEqHabcdef")).toBe(
      "https://drive.google.com/thumbnail?id=1UOzsDQNsPVraOEqHabcdef&sz=w600",
    );
    expect(drivePhotoUrl("")).toBe("");
  });
});
