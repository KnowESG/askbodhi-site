import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage({
    a: "Grow without",
    b: "the waste.",
    sub: "Take the free scan and see where your company leaks money.",
    report: {
      for: "Scan report for", domain: "yourcompany.com", example: "Example",
      heading: "Fix this leak first", biggest: "Biggest leak",
      rows: [["Technical Foundation", 25], ["AI Readiness", 30], ["Search Visibility", 50]],
    },
  });
}
