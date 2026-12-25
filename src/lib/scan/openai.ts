/**
 * One ChatGPT answer with web search (OpenAI Responses API), the way a buyer gets it in ChatGPT.
 * Without web search it is a fast plain answer, for reading facts from text we already have.
 * Returns null when not configured or on any failure. The model can be changed with OPENAI_SCAN_MODEL.
 */
export async function askChatGpt(
  system: string,
  question: string,
  maxTokens = 1500,
  webSearch = true
): Promise<{ text: string; citations: string[] } | null> {
  const apiKey = process.env.OPENAI_API_KEY;
  if (!apiKey) return null;
  try {
    let res: Response | null = null;
    // A 429 means "too many at once": wait 1 s, then 2 s, instead of losing the answer.
    for (let attempt = 0; attempt < 3; attempt++) {
      if (attempt > 0) await new Promise((r) => setTimeout(r, 1000 * 2 ** (attempt - 1)));
      res = await fetch("https://api.openai.com/v1/responses", {
        method: "POST",
        headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
        body: JSON.stringify({
          model: process.env.OPENAI_SCAN_MODEL || "gpt-5.4-mini",
          tools: webSearch ? [{ type: "web_search" }] : [],
          instructions: system,
          input: question,
          reasoning: { effort: "low" },
          // Reasoning and the web search count towards this limit, so it is higher than the answer itself.
          max_output_tokens: maxTokens,
        }),
        signal: AbortSignal.timeout(35000),
      });
      if (res.status !== 429) break;
    }
    if (!res || !res.ok) return null;
    const data = await res.json();
    let text = "";
    const citations: string[] = [];
    for (const item of data.output ?? []) {
      if (item.type !== "message") continue;
      for (const part of item.content ?? []) {
        if (part.type !== "output_text") continue;
        text += part.text ?? "";
        for (const a of part.annotations ?? []) if (a.url) citations.push(a.url);
      }
    }
    return text ? { text, citations } : null;
  } catch {
    return null;
  }
}
