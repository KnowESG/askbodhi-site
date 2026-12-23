import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage({
    a: "Meer klanten en\nminder handwerk,",
    b: "met AI die voor uw\nbedrijf is gebouwd.",
    sub: "Gratis scan: vinden kopers u in Google en ChatGPT?",
    report: {
      for: "Scanrapport voor", domain: "uwbedrijf.nl", example: "Voorbeeld",
      heading: "Hier missen kopers u", biggest: "Pak dit eerst aan",
      rows: [["Google", "Top 3: u 4 zoekwoorden, concurrent 31"], ["AI-antwoorden", "Genoemd bij 0 van 5 vragen"], ["Mobiele website", "Laadt in 4,8 seconden"]],
    },
  });
}
