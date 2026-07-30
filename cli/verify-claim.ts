import { readFileSync } from "fs";
import { resolve } from "path";
import { parseSections, verifyClaim } from "../packages/verifier/src/index.js";
import type { Claim, SourceDocument } from "../packages/verifier/src/types.js";

function parseArgs(): { doc: string; section: string; quote: string; text?: string } {
  const args = process.argv.slice(2);
  const parsed: Record<string, string> = {};

  for (let i = 0; i < args.length; i += 2) {
    const key = args[i]?.replace(/^--/, "");
    const value = args[i + 1];
    if (key && value) {
      parsed[key] = value;
    }
  }

  if (!parsed.doc || !parsed.section || !parsed.quote) {
    console.error("Usage: npx tsx cli/verify-claim.ts --doc <file> --section <id> --quote <excerpt> [--text <claim>]");
    process.exit(1);
  }

  return {
    doc: parsed.doc,
    section: parsed.section,
    quote: parsed.quote,
    text: parsed.text,
  };
}

function main() {
  const { doc, section, quote, text } = parseArgs();

  const docPath = resolve(doc);
  const rawText = readFileSync(docPath, "utf-8");
  const sections = parseSections(rawText);

  const document: SourceDocument = {
    sections,
    retrievedSectionIds: sections.map((s) => s.id),
  };

  const claim: Claim = {
    text: text ?? `Claim about section ${section}`,
    cited_section: section,
    cited_excerpt: quote,
  };

  const result = verifyClaim(claim, document);

  console.log(JSON.stringify(result, null, 2));
}

main();
