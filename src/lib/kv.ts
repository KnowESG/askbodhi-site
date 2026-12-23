/*
 * Minimal Upstash Redis REST client (the store from the Vercel Marketplace,
 * the same KV_REST_API_URL / KV_REST_API_TOKEN that lead storage uses).
 * Returns null when the store is not configured or does not answer, so callers
 * can fall back instead of failing.
 */
export async function kv<T = unknown>(command: Array<string | number>): Promise<T | null> {
  const url = process.env.KV_REST_API_URL;
  const token = process.env.KV_REST_API_TOKEN;
  if (!url || !token) return null;
  try {
    const res = await fetch(url, {
      method: "POST",
      headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
      body: JSON.stringify(command),
      signal: AbortSignal.timeout(3000),
    });
    if (!res.ok) return null;
    const data = (await res.json()) as { result?: T };
    return data.result ?? null;
  } catch {
    return null;
  }
}
