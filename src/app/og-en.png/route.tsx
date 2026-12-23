import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage({
    a: "Get found in Google\nand ChatGPT.",
    b: "Grow without\nthe waste.",
    sub: "Take the free scan and see where buyers miss you.",
    report: {
      for: "Scan report for", domain: "yourcompany.com", example: "Example",
      heading: "Fix this leak first", biggest: "Biggest leak",
      rows: [["Search visibility", 25], ["Technical foundation", 40], ["Content strategy", 55]],
    },
  });
}
