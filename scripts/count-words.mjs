#!/usr/bin/env node
/*
 * Word count per <section> of the homepage, for the content budget (not part of verify).
 * Usage: node scripts/count-words.mjs [baseUrl]   (default http://localhost:3000; run `npm run dev` or `npm start` first)
 * Counts the visible text in the server HTML: scripts, styles and aria-hidden decoration are ignored.
 */
const base = process.argv[2] || "http://localhost:3000";

function textOf(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<([a-z0-9]+)[^>]*aria-hidden="true"[^>]*>[\s\S]*?<\/\1>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z#0-9]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}
const words = (s) => (s ? s.split(" ").filter((w) => /[\p{L}\p{N}€]/u.test(w)).length : 0);

function label(open) {
  const id = open.match(/\bid="([^"]+)"/)?.[1];
  const cls = open.match(/\bclass="([^"]+)"/)?.[1]?.split(" ").find((c) => c.startsWith("hp-") || c.startsWith("ab-") || c === "sr");
  const aria = open.match(/aria-labelledby="([^"]+)"/)?.[1];
  return id || aria || cls || "section";
}

async function count(locale) {
  const html = await (await fetch(`${base}/${locale}`)).text();
  const main = html.slice(html.indexOf("<main"), html.indexOf("</main>"));
  const rows = [];
  // Top-level and nested <section> elements, each counted on its own text (nested sections are subtracted).
  const re = /<section\b[^>]*>/gi;
  const spans = [];
  let m;
  while ((m = re.exec(main))) {
    let depth = 1, i = re.lastIndex;
    const tag = /<\/?section\b[^>]*>/gi;
    tag.lastIndex = i;
    let t;
    while (depth && (t = tag.exec(main))) depth += t[0][1] === "/" ? -1 : 1;
    spans.push({ start: m.index, end: tag.lastIndex, open: m[0] });
  }
  for (const s of spans) {
    let inner = main.slice(s.start, s.end);
    for (const n of spans) if (n !== s && n.start > s.start && n.end <= s.end) inner = inner.replace(main.slice(n.start, n.end), " ");
    rows.push([label(s.open), words(textOf(inner))]);
  }
  const total = words(textOf(main));
  return { rows, total };
}

for (const locale of ["nl", "en"]) {
  const { rows, total } = await count(locale);
  console.log(`\n/${locale}  (main content: ${total} words)`);
  for (const [name, n] of rows) console.log(`  ${String(n).padStart(4)}  ${name}`);
}
