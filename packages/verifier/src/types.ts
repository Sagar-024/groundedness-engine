/**
 * Core types for the groundedness verification engine.
 *
 * These types model the pipeline: a source document is parsed into sections,
 * an LLM generates claims with citations, and the verifier checks each claim
 * against the document.
 */

/** A single section extracted from a source document. */
export interface DocumentSection {
  id: string;
  text: string;
}

/**
 * A parsed source document.
 * `retrievedSectionIds` tracks which sections were actually passed to the LLM
 * — this is critical for detecting retrieval failures.
 */
export interface SourceDocument {
  sections: DocumentSection[];
  retrievedSectionIds: string[];
}

/** A single claim produced by an LLM. */
export interface Claim {
  text: string;
  cited_excerpt: string;
  cited_section: string;
}

/**
 * Deterministic failure reasons, checked in order.
 * Each claim can only fail for one reason — the first one hit.
 */
export type FailureReason =
  | "claim_unsupported"
  | "section_not_found"
  | "section_not_retrieved"
  | "quote_mismatch";

/**
 * The granular check results for a single claim.
 * Each boolean represents whether that specific check passed.
 */
export interface VerificationChecks {
  citationPresent: boolean;
  sectionExists: boolean;
  sectionRetrieved: boolean;
  quoteMatched: boolean;
}

/**
 * Verification result for a single claim.
 * `verdict` is "verified" if all checks pass, otherwise the first failure reason.
 */
export interface VerificationResult {
  claim: Claim;
  verdict: "verified" | FailureReason;
  reason?: FailureReason;
  detail: string;
  checks: VerificationChecks;
}

/**
 * Aggregate report over all claims.
 * `score` is the groundedness ratio: verified / total.
 */
export interface VerificationReport {
  results: VerificationResult[];
  verified_count: number;
  total_count: number;
  score: number;
}
