import { ogImage } from "@/lib/og";

export const dynamic = "force-static";

export function GET() {
  return ogImage({
    a: "Word gevonden in\nGoogle én ChatGPT.",
    b: "Groei zonder\nverspilling.",
    sub: "Doe de gratis scan en zie waar kopers u missen.",
    report: {
      for: "Scanrapport voor", domain: "uwbedrijf.nl", example: "Voorbeeld",
      heading: "Dit lek pakt u eerst aan", biggest: "Grootste lek",
      rows: [["Zoekzichtbaarheid", 25], ["Technische basis", 40], ["Contentstrategie", 55]],
    },
  });
}
