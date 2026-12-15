import type { AlumnaProfile } from "./alumnae";
import { parseCsv, rowsToProfiles } from "./sheet-normalize";

/** Reads the live Google Sheet. The sheet URL is a secret because the sheet also holds private contact details. */
export async function loadProfiles(): Promise<AlumnaProfile[]> {
  const url = process.env["ALUMNAE_SHEET_CSV_URL"];
  if (!url) throw new Error("The alumnae sheet is not configured.");
  const response = await fetch(url, { redirect: "follow" });
  const type = response.headers.get("content-type") ?? "";
  if (!response.ok || !type.includes("text/csv")) {
    console.error(`Alumnae sheet request failed [${response.status}] ${type}`);
    throw new Error("The alumnae sheet could not be read.");
  }
  return rowsToProfiles(parseCsv(await response.text()));
}
