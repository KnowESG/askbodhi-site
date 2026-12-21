import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage({
    a: "Groeien zonder",
    b: "verspilling.",
    sub: "Doe de gratis scan en zie waar uw bedrijf geld lekt.",
    report: {
      for: "Scanrapport voor", domain: "uwbedrijf.nl", example: "Voorbeeld",
      heading: "Dit lek pakt u eerst aan", biggest: "Grootste lek",
      rows: [["Technische basis", 25], ["AI-gereedheid", 30], ["Zoekzichtbaarheid", 50]],
    },
  });
}
