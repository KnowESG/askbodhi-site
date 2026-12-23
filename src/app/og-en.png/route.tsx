import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage({
    a: "More customers and\nless manual work,",
    b: "with AI built for\nyour business.",
    sub: "Free scan: do buyers find you in Google and ChatGPT?",
    report: {
      for: "Scan report for", domain: "yourcompany.com", example: "Example",
      heading: "Where buyers miss you", biggest: "Tackle this first",
      rows: [["Google", "Top 3: you 4 keywords, competitor 31"], ["AI answers", "Named in 0 of 5 questions"], ["Mobile website", "Loads in 4.8 seconds"]],
    },
  });
}
