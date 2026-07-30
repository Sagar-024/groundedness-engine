import { describe, it, expect } from "vitest";
import { verifyClaim, verifyClaims } from "../src/index.js";
import type { Claim } from "../src/index.js";
import { allSections, partialDocument } from "./fixtures.js";

describe("section_not_retrieved", () => {
  it("fails when section exists but was not retrieved", () => {
    const claim: Claim = {
      text: "Violations can result in up to $25,000 per day.",
      cited_section: "Section 302",
      cited_excerpt:
        "Any person who violates any provision of this Act shall be subject to a civil penalty of not more than $25,000 per day of violation.",
    };

    const document = partialDocument(["SEC101", "SEC102", "SEC103"]);
    const result = verifyClaim(claim, document);

    expect(result.verdict).toBe("section_not_retrieved");
    expect(result.checks.citationPresent).toBe(true);
    expect(result.checks.sectionExists).toBe(true);
    expect(result.checks.sectionRetrieved).toBe(false);
    expect(result.checks.quoteMatched).toBe(false);
    expect(result.detail).toContain("Section 302");
    expect(result.detail).toContain("not in retrievedSectionIds");
  });

  it("retrieval trace detects partial retrieval failures", () => {
    const claims: Claim[] = [
      {
        text: "EPA must respond within 180 days.",
        cited_section: "Section 301",
        cited_excerpt:
          "The Administrator shall act on all permit applications within 180 days of receipt.",
      },
      {
        text: "Penalties up to $25,000 per day.",
        cited_section: "Section 302",
        cited_excerpt:
          "Any person who violates any provision of this Act shall be subject to a civil penalty of not more than $25,000 per day of violation.",
      },
      {
        text: "Budget of $500 million per year.",
        cited_section: "Section 303",
        cited_excerpt:
          "There are authorized to be appropriated to the Administrator $500,000,000 for each of fiscal years 2027 through 2031.",
      },
    ];

    const document = partialDocument(["SECTION301", "SECTION303"]);
    const report = verifyClaims(claims, document);

    expect(report.results[0].verdict).toBe("verified");
    expect(report.results[1].verdict).toBe("section_not_retrieved");
    expect(report.results[2].verdict).toBe("verified");
    expect(report.verified_count).toBe(2);
    expect(report.total_count).toBe(3);
    expect(report.score).toBeCloseTo(2 / 3);
  });
});
