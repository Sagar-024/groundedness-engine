import { Claim, SourceDocument, VerificationReport, VerificationResult } from "./types.js";
import { verifyClaim } from "./verify.js";

export function verifyClaims(
  claims: Claim[],
  document: SourceDocument
): VerificationReport {
  const results: VerificationResult[] = claims.map((claim) =>
    verifyClaim(claim, document)
  );

  const verified_count = results.filter(
    (r) => r.verdict === "verified"
  ).length;

  const total_count = results.length;
  const score = total_count > 0 ? verified_count / total_count : 0;

  return {
    results,
    verified_count,
    total_count,
    score,
  };
}
