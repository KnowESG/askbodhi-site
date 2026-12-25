import { lookup } from "node:dns/promises";
import { isIP } from "node:net";

/*
 * Fetches a visitor's homepage without letting the scan reach private networks
 * (SSRF): only http(s) on default ports, every redirect re-checked, no private,
 * loopback or link-local addresses, a size cap and a timeout.
 */
const MAX_BYTES = 600_000;
const MAX_REDIRECTS = 3;

function isPrivate(ip: string): boolean {
  if (isIP(ip) === 4) {
    const [a, b] = ip.split(".").map(Number);
    return (
      a === 10 || a === 127 || a === 0 || (a === 169 && b === 254) || (a === 172 && b >= 16 && b <= 31) ||
      (a === 192 && b === 168) || (a === 100 && b >= 64 && b <= 127) || a >= 224
    );
  }
  const v6 = ip.toLowerCase();
  return v6 === "::1" || v6 === "::" || v6.startsWith("fc") || v6.startsWith("fd") || v6.startsWith("fe80") || v6.startsWith("::ffff:");
}

async function assertPublic(url: URL) {
  if (!["http:", "https:"].includes(url.protocol)) throw new Error("protocol");
  if (url.port && !["80", "443"].includes(url.port)) throw new Error("port");
  if (url.username || url.password) throw new Error("credentials");
  const host = url.hostname.replace(/^\[|\]$/g, "");
  if (host === "localhost" || host.endsWith(".local") || host.endsWith(".internal")) throw new Error("host");
  const addresses = isIP(host) ? [{ address: host }] : await lookup(host, { all: true });
  if (!addresses.length || addresses.some((a) => isPrivate(a.address))) throw new Error("private address");
}

export async function fetchSite(start: string): Promise<{ html: string; finalUrl: string } | null> {
  try {
    let url = new URL(start);
    for (let i = 0; i <= MAX_REDIRECTS; i++) {
      await assertPublic(url);
      const res = await fetch(url, {
        redirect: "manual",
        headers: { "User-Agent": "AskBodhiScan/1.0 (+https://askbodhi.ai)", Accept: "text/html" },
        signal: AbortSignal.timeout(8000),
      });
      if (res.status >= 300 && res.status < 400 && res.headers.get("location")) {
        url = new URL(res.headers.get("location")!, url);
        continue;
      }
      if (!res.ok || !(res.headers.get("content-type") || "").includes("html") || !res.body) return null;
      const reader = res.body.getReader();
      const chunks: Uint8Array[] = [];
      let size = 0;
      while (size < MAX_BYTES) {
        const { done, value } = await reader.read();
        if (done) break;
        chunks.push(value);
        size += value.length;
      }
      reader.cancel().catch(() => {});
      return { html: new TextDecoder().decode(Buffer.concat(chunks)), finalUrl: url.toString() };
    }
    return null;
  } catch {
    return null;
  }
}
