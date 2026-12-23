/** One Perplexity Sonar call. Returns null when not configured or on any failure. */
export async function askSonar(
  system: string,
  question: string,
  maxTokens = 400
): Promise<{ text: string; citations: string[] } | null> {
  const apiKey = process.env.PERPLEXITY_API_KEY;
  if (!apiKey) return null;
  try {
    const res = await fetch("https://api.perplexity.ai/chat/completions", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        model: "sonar",
        messages: [
          { role: "system", content: system },
          { role: "user", content: question },
        ],
        max_tokens: maxTokens,
      }),
      signal: AbortSignal.timeout(25000),
    });
    if (!res.ok) return null;
    const data = await res.json();
    const text: string = data.choices?.[0]?.message?.content ?? "";
    const citations: string[] = Array.isArray(data.citations)
      ? data.citations
      : Array.isArray(data.search_results)
        ? data.search_results.map((r: { url?: string }) => r.url).filter(Boolean)
        : [];
    return text ? { text, citations } : null;
  } catch {
    return null;
  }
}
