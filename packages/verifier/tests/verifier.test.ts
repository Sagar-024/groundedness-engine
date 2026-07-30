import { describe, it, expect } from "vitest";
import { verifyClaim } from "../src/index.js";
import { sampleClaims, fullDocument } from "./fixtures.js";

describe("verified claim", () => {
  it("passes all checks for a correct claim", () => {
    const result = verifyClaim(sampleClaims[0], fullDocument());

    expect(result.verdict).toBe("verified");
    expect(result.checks.citationPresent).toBe(true);
    expect(result.checks.sectionExists).toBe(true);
    expect(result.checks.sectionRetrieved).toBe(true);
    expect(result.checks.quoteMatched).toBe(true);
    expect(result.reason).toBeUndefined();
  });

  it("verifies claim with § section notation", () => {
    const result = verifyClaim(sampleClaims[3], fullDocument());

    expect(result.verdict).toBe("verified");
    expect(result.checks.citationPresent).toBe(true);
    expect(result.checks.sectionExists).toBe(true);
    expect(result.checks.sectionRetrieved).toBe(true);
    expect(result.checks.quoteMatched).toBe(true);
  });
});
