/*
 * Where a visitor came from: the first referrer and campaign tags of this visit,
 * kept in sessionStorage (cleared when the tab closes, no cookie). Sent along with
 * a lead so we no longer have to ask "how did you find us".
 */
const KEY = "ab_source";
const TAGS = ["utm_source", "utm_medium", "utm_campaign", "utm_term", "utm_content", "gclid"] as const;

export type LeadSourceInfo = Partial<Record<(typeof TAGS)[number] | "referrer" | "landing", string>>;

/** Call once per page load. Keeps the first values of the visit. */
export function captureSource() {
  try {
    if (sessionStorage.getItem(KEY)) return;
    const url = new URL(window.location.href);
    const info: LeadSourceInfo = { landing: url.pathname };
    for (const tag of TAGS) {
      const value = url.searchParams.get(tag);
      if (value) info[tag] = value.slice(0, 120);
    }
    const ref = document.referrer;
    if (ref && new URL(ref).host !== url.host) info.referrer = new URL(ref).host;
    sessionStorage.setItem(KEY, JSON.stringify(info));
  } catch {
    // Storage blocked: the lead simply arrives without a source.
  }
}

export function getSource(): LeadSourceInfo {
  try {
    return JSON.parse(sessionStorage.getItem(KEY) || "{}");
  } catch {
    return {};
  }
}
