/** Sites that are not a buyer's alternative to the company: directories, platforms, media. */
const GENERIC = [
  "wikipedia.org", "youtube.com", "facebook.com", "instagram.com", "linkedin.com", "x.com", "twitter.com",
  "tiktok.com", "pinterest.com", "reddit.com", "google.com", "google.nl", "bing.com", "apple.com",
  "amazon.com", "amazon.nl", "bol.com", "marktplaats.nl", "trustpilot.com", "kiyoh.com", "feedbackcompany.com",
  "yelp.com", "tripadvisor.com", "tripadvisor.nl", "kvk.nl", "rijksoverheid.nl", "overheid.nl", "government.nl",
  "medium.com", "quora.com", "github.com", "nu.nl", "nos.nl", "ad.nl", "telegraaf.nl", "volkskrant.nl",
  "consumentenbond.nl", "werkspot.nl", "indeed.com", "indeed.nl", "glassdoor.com", "g2.com", "capterra.com",
  "capterra.nl", "openai.com", "chatgpt.com", "perplexity.ai",
];

export function rootDomain(host: string): string {
  return host.toLowerCase().replace(/^www\./, "").replace(/\.$/, "");
}

export function isGeneric(domain: string): boolean {
  const d = rootDomain(domain);
  return GENERIC.some((g) => d === g || d.endsWith(`.${g}`));
}

export function sameSite(a: string, b: string): boolean {
  const x = rootDomain(a);
  const y = rootDomain(b);
  return x === y || x.endsWith(`.${y}`) || y.endsWith(`.${x}`);
}
