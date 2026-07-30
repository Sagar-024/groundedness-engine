import { readFileSync } from "fs";
import { join } from "path";
import { parseSections } from "../src/index.js";
import type { Claim, DocumentSection, SourceDocument } from "../src/index.js";

const sampleBill = readFileSync(
  join(__dirname, "../fixtures/sample-bill.txt"),
  "utf-8"
);

export const sampleClaims: Claim[] = JSON.parse(
  readFileSync(
    join(__dirname, "../fixtures/sample-claims.json"),
    "utf-8"
  )
);

export const allSections: DocumentSection[] = parseSections(sampleBill);

export function fullDocument(): SourceDocument {
  return {
    sections: allSections,
    retrievedSectionIds: allSections.map((s) => s.id),
  };
}

export function partialDocument(retrievedIds: string[]): SourceDocument {
  return {
    sections: allSections,
    retrievedSectionIds: retrievedIds,
  };
}
