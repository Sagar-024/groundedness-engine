import type { Claim } from "../packages/verifier/src/types.js";

interface MemoGenerationResult {
  summary: string;
  claims: Claim[];
}

export async function generateMemo(
  documentText: string,
  documentTitle: string
): Promise<MemoGenerationResult> {
  const apiKey = process.env.DEEPSEEK_API_KEY;
  if (!apiKey) {
    throw new Error(
      "DEEPSEEK_API_KEY environment variable is required"
    );
  }

  const prompt = `You are a legislative analyst. Given the following government document, produce a memo with a summary and a list of factual claims.

RULES:
- Every factual claim MUST include an exact quoted excerpt from the document.
- Every claim MUST reference the specific section it comes from.
- Do NOT paraphrase the excerpt — copy it verbatim.
- Do NOT make claims that aren't supported by the text.
- If a section is ambiguous, note the ambiguity in the claim.

DOCUMENT TITLE: ${documentTitle}

DOCUMENT TEXT:
${documentText}

OUTPUT FORMAT (JSON only, no markdown):
{
  "summary": "A 2-3 sentence summary of the document.",
  "claims": [
    {
      "text": "A factual claim about the document.",
      "cited_section": "Section number or identifier",
      "cited_excerpt": "Exact quote from the document supporting this claim"
    }
  ]
}`;

  const response = await fetch(
    "https://api.deepseek.com/v1/chat/completions",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${apiKey}`,
      },
      body: JSON.stringify({
        model: "deepseek-chat",
        messages: [
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.1,
        max_tokens: 2000,
      }),
    }
  );

  if (!response.ok) {
    const error = await response.text();
    throw new Error(`DeepSeek API error: ${response.status}: ${error}`);
  }

  const data = await response.json();
  const content = data.choices[0]?.message?.content;

  if (!content) {
    throw new Error("No content in DeepSeek response");
  }

  let jsonStr = content;
  if (content.includes("```json")) {
    jsonStr = content.replace(/```json\n?/, "").replace(/\n?```/, "");
  } else if (content.includes("```")) {
    jsonStr = content.replace(/```\n?/, "").replace(/\n?```/, "");
  }

  const result: MemoGenerationResult = JSON.parse(jsonStr);

  result.claims = result.claims.filter(
    (c) => c.cited_section && c.cited_excerpt && c.text
  );

  return result;
}
