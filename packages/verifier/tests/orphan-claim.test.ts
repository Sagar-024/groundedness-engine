import { describe, it, expect } from "vitest";
import { verifyClaim } from "../src/index.js";
import type { Claim } from "../src/index.js";
import { fullDocument } from "./fixtures.js";

describe("claim_unsupported", () => {
  it("fails when cited_section is empty", () => {
    const claim: Claim = {
      text: "The bill requires registration.",
      cited_section: "",
      cited_excerpt: "All watercraft must be registered.",
    };

    const result = verifyClaim(claim, fullDocument());

    expect(result.verdict).toBe("claim_unsupported");
    expect(result.checks.citationPresent).toBe(false);
    expect(result.detail).toContain("cited_section is empty");
  });

  it("fails when cited_excerpt is empty", () => {
    const claim: Claim = {
      text: "The EPA must respond within 180 days.",
      cited_section: "Section 301",
      cited_excerpt: "",
    };

    const result = verifyClaim(claim, fullDocument());

    expect(result.verdict).toBe("claim_unsupported");
    expect(result.checks.citationPresent).toBe(false);
    expect(result.detail).toContain("cited_excerpt is empty");
  });

  it("fails when both fields are empty", () => {
    const claim: Claim = {
      text: "The bill requires registration.",
      cited_section: "",
      cited_excerpt: "",
    };

    const result = verifyClaim(claim, fullDocument());

    expect(result.verdict).toBe("claim_unsupported");
    expect(result.checks.citationPresent).toBe(false);
    expect(result.detail).toContain("both cited_section and cited_excerpt are empty");
  });
});
