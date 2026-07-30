# Groundedness Engine

A deterministic verification engine for checking whether AI-generated claims are actually grounded in a source document.

## The Problem

Large language models generate text that sounds authoritative but often fabricates citations, misquotes sources, or references sections that don't exist. When an LLM produces a legal memo, research summary, or policy brief, there's no automatic way to know which claims are real and which are hallucinated.

Current solutions use semantic similarity or embeddings to check grounding. These approaches are slow, expensive, non-deterministic, and can be fooled by semantically similar but factually incorrect text.

## Why This Exists

You need to know if an AI's output is trustworthy — quickly, cheaply, and deterministically.

This engine does exactly one thing: it checks whether a claim's citation and quoted excerpt actually appear in the source document. No LLM calls. No embeddings. No fuzzy matching. Just exact string verification with normalized whitespace.

If the AI quoted the source correctly, the claim passes. If it hallucinated, paraphrased, or cited the wrong section, the claim fails. That's the guarantee.

## How It Works

```
Government Document
        ↓
Section Parser
        ↓
Structured Sections
        ↓
AI Generated Memo (demo only — you provide claims)
        ↓
Groundedness Engine
        ↓
Verification Report
```

The engine runs four ordered checks on each claim:

1. **Citation present** — Are `cited_section` and `cited_excerpt` non-empty?
2. **Section exists** — Does the cited section appear in the document?
3. **Section retrieved** — Was this section actually passed to the LLM?
4. **Quote matched** — Is the excerpt an exact substring of the section text?

Checks run in strict order. The first failure determines the verdict.

## Example

**Claim:**
> "Criminal penalties include imprisonment of up to 5 years."

**Actual text in Section 302:**
> "...shall be subject to imprisonment for not more than **3** years..."

**Result:**
```
verdict: quote_mismatch
checks:
  citationPresent: true
  sectionExists: true
  sectionRetrieved: true
  quoteMatched: false
```

The claim cited the correct section and was retrieved, but the quoted excerpt doesn't appear in the text. The AI changed "3 years" to "5 years" — a hallucination the engine caught deterministically.

## Features

- **Zero LLM calls** — The verifier never calls an LLM. All checks are string-based.
- **Deterministic** — Same inputs always produce the same output.
- **Retrieval tracing** — Detects when an AI cites a section it never saw.
- **Flexible section matching** — Handles "Section 302", "SEC. 302.", "§ 302", etc.
- **Whitespace normalization** — Tolerates formatting differences without fuzzy matching.
- **Clean API** — Two functions: `verifyClaim()` and `verifyClaims()`.

## Running the Project

```bash
npm install
npm test
```

To run the demo server:

```bash
npm run dev --prefix apps/legislative-demo
```

Then open `http://localhost:3000`.

## Project Structure

```
packages/verifier/    Core verification engine (reusable npm package)
cli/                  Standalone CLI for verifying claims
apps/legislative-demo Demo application (Express + Federal Register API)
```

## CLI Usage

```bash
npx tsx cli/verify-claim.ts \
  --doc packages/verifier/fixtures/sample-bill.txt \
  --section 301 \
  --quote "The Administrator shall act on all permit applications within 180 days of receipt."
```

## Known Limitations

**This engine verifies structural groundedness, not semantic correctness.**

It answers: "Did the AI actually quote this text from this section?"

It does not answer: "Is this quote taken out of context?" or "Does this claim logically follow from the source?"

Semantic evaluation is intentionally outside the scope of this project. The engine is designed to be the first layer of verification — fast, cheap, and deterministic. Semantic analysis can be layered on top.

**Other limitations:**

- Section parsing handles common legislative formats (SEC., §, Section, TITLE) but not all document types.
- The engine requires `retrievedSectionIds` to detect retrieval failures. If you don't track what was sent to the LLM, that check is skipped.

## Why This Architecture

The verifier is a standalone npm package (`@groundedness-engine/verifier`), not coupled to the demo application.

This means you can import it into any AI pipeline — legal, medical, financial, technical — without pulling in Express, Federal Register APIs, or DeepSeek. The demo is just one way to use it.

## Future Work

- Hybrid semantic evaluation for context and logical consistency
- Support for additional document formats (markdown, JSON, XML)
- Batch verification with parallel processing
- Integration hooks for popular LLM frameworks
