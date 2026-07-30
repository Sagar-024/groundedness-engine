import express from "express";
import { join } from "path";
import { readFileSync } from "fs";
import { parseSections, verifyClaims } from "../../../packages/verifier/src/index.js";
import type { SourceDocument } from "../../../packages/verifier/src/types.js";
import { buildSourceDocument, simulatePartialRetrieval } from "./fetch-document.js";
import { generateMemo } from "./generate-memo.js";

const FIXTURES_DIR = join(
  import.meta.dirname,
  "../../../packages/verifier/fixtures"
);

const app = express();
app.use(express.json());
app.use(express.static(join(import.meta.dirname, "../public")));

app.post("/memo", async (req, res) => {
  try {
    const { documentNumber, useLocalSample = true } = req.body;

    let document: SourceDocument;
    let documentTitle: string;
    let fullText: string;

    if (useLocalSample || !documentNumber) {
      fullText = readFileSync(join(FIXTURES_DIR, "sample-bill.txt"), "utf-8");
      const sections = parseSections(fullText);
      document = {
        sections,
        retrievedSectionIds: sections.map((s) => s.id),
      };
      documentTitle = "Clean Water Protection Act of 2026 (Sample)";
    } else {
      const { document: fetchedDoc, metadata } =
        await buildSourceDocument(documentNumber);
      document = fetchedDoc;
      documentTitle = metadata.title;
      fullText = document.sections.map((s) => s.text).join("\n\n");
    }

    const partialDoc = simulatePartialRetrieval(document, 0.8);
    const memo = await generateMemo(fullText, documentTitle);
    const verificationReport = verifyClaims(memo.claims, partialDoc);

    res.json({
      memo: {
        title: documentTitle,
        summary: memo.summary,
        claims: memo.claims,
      },
      verificationReport,
      document: {
        totalSections: document.sections.length,
        retrievedSections: partialDoc.retrievedSectionIds.length,
        retrievedIds: partialDoc.retrievedSectionIds,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    console.error("Pipeline error:", message);
    res.status(500).json({ error: message });
  }
});

app.post("/memo/local", async (_req, res) => {
  try {
    const fullText = readFileSync(join(FIXTURES_DIR, "sample-bill.txt"), "utf-8");
    const claims = JSON.parse(
      readFileSync(join(FIXTURES_DIR, "sample-claims.json"), "utf-8")
    );

    const sections = parseSections(fullText);
    const document: SourceDocument = {
      sections,
      retrievedSectionIds: sections.map((s) => s.id),
    };

    const verificationReport = verifyClaims(claims, document);

    res.json({
      memo: {
        title: "Clean Water Protection Act of 2026 (Sample)",
        summary:
          "This bill establishes water quality standards, permit requirements, and enforcement mechanisms for protecting the nation's waters. It authorizes $500 million annually for monitoring, permit administration, and enforcement.",
        claims,
      },
      verificationReport,
      document: {
        totalSections: document.sections.length,
        retrievedSections: document.retrievedSectionIds.length,
        retrievedIds: document.retrievedSectionIds,
      },
    });
  } catch (error) {
    const message =
      error instanceof Error ? error.message : "Unknown error";
    res.status(500).json({ error: message });
  }
});

const PORT = process.env.PORT ?? 3000;

app.listen(PORT, () => {
  console.log(`Legislative Demo running at http://localhost:${PORT}`);
});
