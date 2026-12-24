/*
 * A product description too vague to ask AI assistants about. "Best providers of service in the
 * Netherlands" returns random organisations, which would make the scan look wrong. Used by the form
 * (to ask for something more specific) and by the server (to skip the AI questions).
 */
const VAGUE = new Set([
  "service", "services", "dienst", "diensten", "dienstverlening", "product", "products", "producten",
  "company", "companies", "bedrijf", "bedrijven", "business", "solution", "solutions", "oplossing",
  "oplossingen", "software", "consultancy", "advies", "advice", "online", "website", "shop", "webshop",
  "it", "ict", "marketing", "sales", "b2b", "b2c", "other", "anders", "overig", "alles", "everything",
]);

export function isVagueProduct(product: string): boolean {
  const words = product.toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, " ").split(/\s+/).filter(Boolean);
  if (words.length === 0) return true;
  return words.every((w) => VAGUE.has(w) || w.length < 3);
}
