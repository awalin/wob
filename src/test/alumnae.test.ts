import { describe, expect, it } from "vitest";

import { filterAlumnae, getFeatured, listYears, paginate, type AlumnaSummary } from "@/lib/alumnae";
import { drivePhotoUrl, parseCsv, rowsToProfiles } from "@/lib/sheet-normalize";

const make = (name: string, batch: number | null, department = "Civil Engineering"): AlumnaSummary => ({
  slug: name.toLowerCase().replace(/\s+/g, "-"), name, department, batch, areas: [], jobTitle: "", company: "", photoUrl: "",
});

const list = [
  make("Zara Ali", 1990), make("Bina Roy", 1970, "Architecture"), make("Mita Das", 2001),
  make("Asha Khan", 1965), make("Rima Sen", 1980), make("Tania Haq", 1975), make("Lima Nur", 2010),
  make("Nila Bose", null),
];

describe("alumnae rules", () => {
  it("lists unique HSC batches in order and skips missing batch values", () => {
    const legacy = { ...make("Legacy profile", null), batch: undefined } as unknown as AlumnaSummary;
    expect(listYears([...list, make("Same batch", 1970), legacy])).toEqual([1965, 1970, 1975, 1980, 1990, 2001, 2010]);
    expect(getFeatured([legacy, make("Known batch", 1990)]).map((a) => a.name)).toEqual(["Known batch"]);
  });
  it("features the 5 senior-most alumnae by HSC batch", () => {
    expect(getFeatured(list).map((a) => a.batch)).toEqual([1965, 1970, 1975, 1980, 1990]);
  });

  it("lists everyone by batch ascending, then by first name, with no batch last", () => {
    const out = filterAlumnae([...list, make("Dr. Carol Aziz", 1990), make("No Batch", null)]);
    expect(out.map((a) => a.batch)).toEqual([...out.map((a) => a.batch)].sort((x, y) => (x ?? Infinity) - (y ?? Infinity)));
    expect(out[out.length - 1]?.name).toBe("No Batch");
    const b1990 = out.filter((a) => a.batch === 1990).map((a) => a.name);
    expect(b1990).toEqual(["Dr. Carol Aziz", "Zara Ali"]);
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

  it("searches all preview text fields without case sensitivity", () => {
    const profiles = [{ ...make("Amina Rahman", 1998), areas: ["Research"], jobTitle: "Director", company: "Example Institute" }];
    for (const q of ["AMINA", "civil", "1998", "research", "director", "institute", "  Amina   Research "]) {
      expect(filterAlumnae(profiles, { q })).toEqual(profiles);
    }
    expect(filterAlumnae(profiles, { q: "missing" })).toEqual([]);
    expect(filterAlumnae(profiles, { q: "   " })).toEqual(profiles);
  });

  it("combines search with batch and department filters", () => {
    expect(filterAlumnae(list, { q: "Roy", year: 1970, dept: "Architecture" }).map((a) => a.name)).toEqual(["Bina Roy"]);
    expect(filterAlumnae(list, { q: "Roy", year: 1990 })).toEqual([]);
    expect(filterAlumnae(list, { q: "Roy", dept: "Civil Engineering" })).toEqual([]);
  });
});

const PUBLISH = "I confirm that the information provided is accurate., For self-submissions only: I consent to publication of my profile and photographs as part of the BUET 150 initiative, if selected.";
const header = [
  "Timestamp", "First name(s)", "Last name", "Department at BUET ", "Year of HSC",
  "Email address (will not be shared publicly)", "Contact number (optional, will not be shared publicly)",
  "Current/latest designation", "Primary areas of contribution", "Relevant links", "Declaration & Consent",
];
const row = (first: string, last: string, dept: string, year: string, consent: string, title = "Engineer") => [
  "1/1/2026", first, last, dept, year, "private@example.com", "+15550100", title,
  "Engineering, Architecture & Planning, Corporate Leadership", "Mail me: private@example.com https://example.org/me.", consent,
];

describe("sheet rules", () => {
  it("uses Year of HSC as batch instead of bachelors graduation year", () => {
    const out = rowsToProfiles([
      [...header, "Year of Bachelors graduation from BUET"],
      [...row("Amina", "Rahman", "CE", "1998", PUBLISH), "2004"],
      [...row("Bela", "Khan", "CE", "", PUBLISH), "2005"],
    ]);
    expect(out.map((p) => p.batch)).toEqual([1998, null]);
    expect(filterAlumnae(out, { year: 1998 }).map((p) => p.name)).toEqual(["Amina Rahman"]);
    expect(filterAlumnae(out, { year: 2004 })).toEqual([]);
    expect(out[0]?.graduationYear).toBe(2004);
    expect(out[1] && "graduationYear" in out[1]).toBe(true);
    expect(filterAlumnae(out, { gradYear: 2004 }).map((p) => p.name)).toEqual(["Amina Rahman"]);
  });

  it("keeps rows without an HSC year or a recognised department", () => {
    const out = rowsToProfiles([header, row("Nadia", "Islam", "", "", PUBLISH)]);
    expect(out.map((p) => [p.name, p.batch, p.department])).toEqual([["Nadia Islam", null, ""]]);
  });

  it("reads quoted CSV cells with commas and line breaks", () => {
    expect(parseCsv('a,"b, ""c""\nd"\r\ne,f\n')).toEqual([["a", 'b, "c"\nd'], ["e", "f"]]);
  });

  it("publishes self-submissions and nominations on the accuracy confirmation, with or without publication consent", () => {
    const ACCURATE = "I confirm that the information provided is accurate to the best of my knowledge., I consent to being contacted by the organizing committee for further information and verification.";
    const withEntry = (entry: string, r: string[]) => [entry, ...r];
    const out = rowsToProfiles([
      ["Entry type", ...header],
      withEntry("Another BUET alumna whom you found inspiring", row("Homaira", "Khatun", "Architecture", "1977", ACCURATE)),
      withEntry("Self", row("Bela", "Khan", "CE", "2003", ACCURATE)),
      withEntry("Self", row("Amina", "Rahman", "CE", "2002", PUBLISH)),
      withEntry("Self", row("Nora", "Ali", "CE", "2004", "I consent to being contacted.")),
    ]);
    expect(out.map((p) => p.name).sort()).toEqual(["Amina Rahman", "Bela Khan", "Homaira Khatun"]);
  });

  it("skips rows missing a first or last name", () => {
    const out = rowsToProfiles([header, row("Amina", "", "CE", "2002", PUBLISH), row("", "Rahman", "CE", "2002", PUBLISH), row("Bela", "Khan", "CE", "2003", PUBLISH)]);
    expect(out.map((p) => p.name)).toEqual(["Bela Khan"]);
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
