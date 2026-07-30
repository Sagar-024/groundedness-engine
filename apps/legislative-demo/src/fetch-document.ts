import { parseSections } from "../../../packages/verifier/src/index.js";
import type { SourceDocument } from "../../../packages/verifier/src/types.js";

const FR_API_BASE = "https://www.federalregister.gov/api/v1";

interface FRDocument {
  document_number: string;
  title: string;
  abstract: string | null;
  html_url: string;
  publication_date: string;
  agencies: Array<{ name: string }>;
}

async function fetchDocumentText(htmlUrl: string): Promise<string> {
  const response = await fetch(htmlUrl);
  if (!response.ok) {
    throw new Error(`Failed to fetch document HTML: ${response.status}`);
  }

  const html = await response.text();

  let text = html
    .replace(/<script[^>]*>[\s\S]*?<\/script>/gi, "")
    .replace(/<style[^>]*>[\s\S]*?<\/style>/gi, "")
    .replace(/<\/?(div|p|br|h[1-6]|li|tr|td|th)[^>]*>/gi, "\n")
    .replace(/<[^>]+>/g, "")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/[ \t]+/g, " ")
    .replace(/\n\s*\n/g, "\n\n")
    .trim();

  return text;
}

export async function buildSourceDocument(
  documentNumber: string
): Promise<{ document: SourceDocument; metadata: FRDocument }> {
  const url = `${FR_API_BASE}/documents/${documentNumber}.json`;
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Federal Register API error: ${response.status}`);
  }

  const metadata: FRDocument = await response.json();
  const text = await fetchDocumentText(metadata.html_url);
  const sections = parseSections(text);

  const document: SourceDocument = {
    sections,
    retrievedSectionIds: sections.map((s) => s.id),
  };

  return { document, metadata };
}

export function simulatePartialRetrieval(
  document: SourceDocument,
  fraction: number = 0.6
): SourceDocument {
  const shuffled = [...document.sections].sort(() => Math.random() - 0.5);
  const count = Math.max(1, Math.floor(shuffled.length * fraction));
  const retrievedIds = shuffled.slice(0, count).map((s) => s.id);

  return {
    ...document,
    retrievedSectionIds: retrievedIds,
  };
}
