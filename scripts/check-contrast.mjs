#!/usr/bin/env node
/*
 * WCAG 2.1 AA contrast check for every text/background and UI pair the site uses.
 * Colours are read from the :root block in src/app/globals.css, so the check follows the palette.
 * Exits with code 1 when a pair in use falls below its threshold. Part of `npm run verify`.
 *
 * Thresholds: normal text 4.5:1; large text (24px+, or 19px+ bold) and UI parts (borders, focus, marks) 3:1.
 * The "banned as text" list documents colours that must never be text on the light background.
 */
import { readFileSync } from "node:fs";

const css = readFileSync(new URL("../src/app/globals.css", import.meta.url), "utf8");
const root = css.slice(css.indexOf(":root {"), css.indexOf("}", css.indexOf(":root {")));
const palette = Object.fromEntries([...root.matchAll(/--color-([a-z0-9-]+):\s*(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));

function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function ratio(fg, bg) {
  const [a, b] = [luminance(fg), luminance(bg)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}
const color = (name) => {
  if (name.startsWith("#")) return name;
  if (!palette[name]) throw new Error(`Unknown colour token: ${name}`);
  return palette[name];
};

// [foreground, background, minimum, where it is used]
const TEXT = 4.5, LARGE = 3, UI = 3;
const PAIRS = [
  // Body text and headings
  ["charcoal", "bg", TEXT, "headings and main text on the page"],
  ["charcoal", "white", TEXT, "headings on white sections, report sheet, inputs"],
  ["charcoal", "stone-100", TEXT, "footer, button hover, pills"],
  ["charcoal", "teal-pale", TEXT, "report call box heading, contact success"],
  ["stone-700", "bg", TEXT, "strong secondary text"],
  ["stone-700", "white", TEXT, "strong secondary text on white"],
  ["stone-700", "teal-pale", TEXT, "report call box text"],
  ["stone-600", "bg", TEXT, "body text"],
  ["stone-600", "white", TEXT, "body text on white"],
  ["stone-600", "stone-100", TEXT, "footer text, report pills"],
  ["stone-500", "bg", TEXT, "small notes and captions (13px+)"],
  ["stone-500", "white", TEXT, "small notes on white, placeholders"],
  // Teal: action and good outcomes
  ["teal", "bg", TEXT, "links, 'u controleert', results"],
  ["teal", "white", TEXT, "links and labels on white"],
  ["teal", "teal-pale", TEXT, "active language, selection"],
  ["white", "teal", TEXT, "primary buttons"],
  ["white", "teal-deep", TEXT, "primary button hover"],
  ["white", "stone-500", TEXT, "contact button while sending"],
  // The dark results band
  ["white", "teal-dark", TEXT, "results band figures and headings"],
  ["teal-line", "teal-dark", TEXT, "results band secondary text"],
  // Ember: problems as text
  ["ember-text", "bg", TEXT, "problem words: 'pagina 2', 'handmatig'"],
  ["ember-text", "white", TEXT, "problem words on white"],
  ["ember-text", "ember-soft", TEXT, "'Pak dit eerst aan' tag, form errors"],
  // UI parts and non-text marks (3:1)
  ["teal", "bg", UI, "focus outline on the page"],
  ["teal", "white", UI, "focus outline on white"],
  ["white", "teal-dark", UI, "focus outline on the results band"],
  ["charcoal", "white", UI, "secondary button border"],
  ["stone-500", "white", UI, "input borders"],
  ["ember", "bg", UI, "problem marks: bars, outlines, dots"],
  ["ember", "white", UI, "problem marks on white"],
  ["teal", "ember-soft", UI, "buyers bar segment (teal) on the non-buyers track"],
];
// Must never be text on the light background (documented, not used as text).
const BANNED_AS_TEXT = [["ember", "bg"], ["teal-bright", "bg"], ["#A8A29E", "bg"], ["white", "ember"]];

let failed = 0;
console.log("Contrast check (WCAG 2.1 AA)\n");
for (const [fg, bg, min, where] of PAIRS) {
  const r = ratio(color(fg), color(bg));
  const ok = r >= min;
  if (!ok) failed++;
  console.log(`${ok ? "ok  " : "FAIL"} ${r.toFixed(2).padStart(5)}:1  (min ${min})  ${fg} on ${bg}  ·  ${where}`);
}
console.log("\nNever used as text on these backgrounds (below 4.5:1):");
for (const [fg, bg] of BANNED_AS_TEXT) {
  console.log(`  ${ratio(color(fg), color(bg)).toFixed(2).padStart(5)}:1  ${fg} on ${bg}`);
}
if (failed) {
  console.error(`\n${failed} pair(s) below the AA threshold.`);
  process.exit(1);
}
console.log(`\nAll ${PAIRS.length} pairs pass.`);
