import { Claim, DocumentSection, SourceDocument, VerificationChecks, VerificationResult } from "./types.js";

function normalizeWhitespace(text: string): string {
  return text.replace(/\s+/g, " ").trim();
}

function normalizeId(id: string): string {
  return id.replace(/[^\w]/g, "").toUpperCase();
}

function findSection(
  sectionId: string,
  sections: DocumentSection[]
): DocumentSection | undefined {
  const normalized = normalizeId(sectionId);
  const numericOnly = sectionId.replace(/[^\d]/g, "");

  for (const section of sections) {
    const normalizedSection = normalizeId(section.id);
    if (normalizedSection === normalized) return section;
    if (numericOnly && normalizedSection.endsWith(numericOnly)) return section;
  }

  return undefined;
}

function wasSectionRetrieved(
  sectionId: string,
  retrievedIds: string[]
): boolean {
  const normalized = normalizeId(sectionId);
  const numericOnly = sectionId.replace(/[^\d]/g, "");

  return retrievedIds.some((id) => {
    const normalizedId = normalizeId(id);
    if (normalizedId === normalized) return true;
    if (numericOnly && normalizedId.endsWith(numericOnly)) return true;
    return false;
  });
}

export function verifyClaim(
  claim: Claim,
  document: SourceDocument
): VerificationResult {
  const checks: VerificationChecks = {
    citationPresent: false,
    sectionExists: false,
    sectionRetrieved: false,
    quoteMatched: false,
  };

  const section = claim.cited_section?.trim() ?? "";
  const excerpt = claim.cited_excerpt?.trim() ?? "";

  if (!section || !excerpt) {
    return {
      claim,
      verdict: "claim_unsupported",
      reason: "claim_unsupported",
      detail: section
        ? "cited_excerpt is empty"
        : excerpt
        ? "cited_section is empty"
        : "both cited_section and cited_excerpt are empty",
      checks,
    };
  }
  checks.citationPresent = true;

  const foundSection = findSection(section, document.sections);

  if (!foundSection) {
    return {
      claim,
      verdict: "section_not_found",
      reason: "section_not_found",
      detail: `no section with id "${section}" found in document`,
      checks,
    };
  }
  checks.sectionExists = true;

  const sectionWasRetrieved = wasSectionRetrieved(
    section,
    document.retrievedSectionIds
  );

  if (!sectionWasRetrieved) {
    return {
      claim,
      verdict: "section_not_retrieved",
      reason: "section_not_retrieved",
      detail: `section "${section}" exists but was not in retrievedSectionIds`,
      checks,
    };
  }
  checks.sectionRetrieved = true;

  const normalizedQuote = normalizeWhitespace(excerpt);
  const normalizedSectionText = normalizeWhitespace(foundSection.text);

  if (!normalizedSectionText.includes(normalizedQuote)) {
    return {
      claim,
      verdict: "quote_mismatch",
      reason: "quote_mismatch",
      detail: `excerpt not found as exact substring of section "${section}"`,
      checks,
    };
  }
  checks.quoteMatched = true;

  return {
    claim,
    verdict: "verified",
    detail: "all checks passed",
    checks,
  };
}
