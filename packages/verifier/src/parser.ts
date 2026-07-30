/**
 * Document parser for legislative text.
 *
 * Converts raw legislative text into structured DocumentSection[].
 * Handles common legislative heading patterns:
 *   SEC. 102.  — US Code style
 *   § 205      — Section symbol style
 *   Section 310 — Plain text style
 *   TITLE III   — Title-based style
 *
 * Section IDs are normalized to uppercase alphanumeric strings
 * (e.g., "SEC. 102." → "SEC102", "§ 205" → "205").
 */

import { DocumentSection } from "./types.js";

/**
 * Regex patterns that match legislative section headings.
 * Each pattern captures the type and number for ID generation.
 */
const SECTION_PATTERNS = [
  /^(SEC\.)\s*(\d+[A-Z]?)\./im, // SEC. 102. or SEC. 102A.
  /^(§)\s*(\d+[A-Z]?)\./im, // § 205. or § 205A.
  /^(Section)\s+(\d+[A-Z]?)/im, // Section 310 or Section 310.
  /^(TITLE)\s+([IVXLCDM]+)/im, // TITLE III. or TITLE III
  /^(Chapter)\s+(\d+[A-Z]?)/im, // Chapter 5.
];

/**
 * Extract a clean section ID from a heading line.
 * Extracts just the type and number, ignoring the title text.
 *
 * Examples:
 *   "SEC. 101. SHORT TITLE; PURPOSE." → "SEC101"
 *   "§ 201. WATER QUALITY STANDARDS." → "201"
 *   "Section 310. PERMITS." → "SECTION310"
 *   "TITLE IV. MISCELLANEOUS" → "TITLEIV"
 */
function extractSectionId(heading: string): string {
  for (const pattern of SECTION_PATTERNS) {
    const match = heading.match(pattern);
    if (match) {
      // Combine type and number, strip non-alphanumeric, uppercase
      const raw = match[1] + match[2];
      return raw.replace(/[^\w]/g, "").toUpperCase();
    }
  }
  // Fallback: strip everything after first word-like sequence
  const fallback = heading.match(/^(\S+)/);
  return fallback
    ? fallback[1].replace(/[^\w]/g, "").toUpperCase()
    : heading.replace(/[^\w]/g, "").toUpperCase();
}

/**
 * Check if a line matches any known legislative section heading pattern.
 */
function isSectionHeading(line: string): boolean {
  const trimmed = line.trim();
  if (!trimmed) return false;
  return SECTION_PATTERNS.some((pattern) => pattern.test(trimmed));
}

/**
 * Parse raw legislative text into DocumentSection[].
 *
 * Splits on section headings and assigns each section an ID.
 * Text before the first heading is skipped (it's typically preamble).
 */
export function parseSections(rawText: string): DocumentSection[] {
  const lines = rawText.split("\n");
  const sections: DocumentSection[] = [];
  let currentHeading: string | null = null;
  let currentText: string[] = [];

  for (const line of lines) {
    if (isSectionHeading(line)) {
      // Save previous section if it exists
      if (currentHeading !== null) {
        sections.push({
          id: extractSectionId(currentHeading),
          text: currentText.join("\n").trim(),
        });
      }
      currentHeading = line.trim();
      currentText = [];
    } else if (currentHeading !== null) {
      currentText.push(line);
    }
  }

  // Save the last section
  if (currentHeading !== null) {
    sections.push({
      id: extractSectionId(currentHeading),
      text: currentText.join("\n").trim(),
    });
  }

  return sections;
}
