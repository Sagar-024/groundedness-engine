import { describe, it, expect } from "vitest";
import { verifyClaim } from "../src/index.js";
import type { Claim } from "../src/index.js";
import { fullDocument } from "./fixtures.js";

describe("section_not_found", () => {
  it("fails when cited_section does not exist in the document", () => {
    const claim: Claim = {
      text: "The bill requires registration of all watercraft.",
      cited_section: "Section 999",
      cited_excerpt: "All watercraft must be registered within 30 days.",
    };

    const result = verifyClaim(claim, fullDocument());

    expect(result.verdict).toBe("section_not_found");
    expect(result.checks.citationPresent).toBe(true);
    expect(result.checks.sectionExists).toBe(false);
    expect(result.checks.sectionRetrieved).toBe(false);
    expect(result.checks.quoteMatched).toBe(false);
    expect(result.detail).toContain("Section 999");
  });
});
