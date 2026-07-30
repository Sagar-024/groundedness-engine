import { describe, it, expect } from "vitest";
import { verifyClaim } from "../src/index.js";
import type { Claim } from "../src/index.js";
import { fullDocument } from "./fixtures.js";

describe("quote_mismatch", () => {
  it("fails when excerpt does not match section text", () => {
    const claim: Claim = {
      text: "Criminal penalties include imprisonment of up to 5 years.",
      cited_section: "Section 302",
      cited_excerpt: "shall be subject to imprisonment for not more than 5 years",
    };

    const result = verifyClaim(claim, fullDocument());

    expect(result.verdict).toBe("quote_mismatch");
    expect(result.checks.citationPresent).toBe(true);
    expect(result.checks.sectionExists).toBe(true);
    expect(result.checks.sectionRetrieved).toBe(true);
    expect(result.checks.quoteMatched).toBe(false);
    expect(result.detail).toContain("excerpt not found");
  });

  it("handles whitespace differences gracefully", () => {
    const claim: Claim = {
      text: "The EPA must respond within 180 days.",
      cited_section: "Section 301",
      cited_excerpt:
        "The Administrator  shall  act  on  all  permit  applications  within  180  days  of  receipt.",
    };

    const result = verifyClaim(claim, fullDocument());

    expect(result.verdict).toBe("verified");
    expect(result.checks.quoteMatched).toBe(true);
  });
});
