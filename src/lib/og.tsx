import { ImageResponse } from "next/og";

/*
 * Brand images rendered at build time (no binary files in the repo).
 * Fonts are fetched from Google Fonts; if that fails the image still renders
 * with the default font rather than breaking the build.
 */

async function googleFont(family: string, weight: number, text: string): Promise<ArrayBuffer | null> {
  try {
    const url = `https://fonts.googleapis.com/css2?family=${family.replace(/ /g, "+")}:wght@${weight}&text=${encodeURIComponent(text)}`;
    const css = await (await fetch(url)).text();
    const src = css.match(/src: url\((.+?)\) format\('(opentype|truetype)'\)/);
    if (!src) return null;
    const res = await fetch(src[1]);
    return res.ok ? await res.arrayBuffer() : null;
  } catch {
    return null;
  }
}

export function Mark({ size }: { size: number }) {
  return (
    <svg width={size} height={Math.round(size * 0.85)} viewBox="0 0 315.2 267.6">
      <circle cx="110" cy="110" r="100" fill="#0F766E" fillOpacity="0.08" stroke="#0F766E" strokeOpacity="0.22" strokeWidth="5" />
      <circle cx="205.2" cy="110" r="100" fill="#0F766E" fillOpacity="0.08" stroke="#0F766E" strokeOpacity="0.22" strokeWidth="5" />
      <circle cx="157.6" cy="157.6" r="100" fill="#0F766E" fillOpacity="0.08" stroke="#0F766E" strokeOpacity="0.22" strokeWidth="5" />
      <circle cx="157.6" cy="125.9" r="25.7" fill="none" stroke="#14B8A6" strokeWidth="6" />
      <circle cx="157.6" cy="125.9" r="14" fill="#0F766E" />
    </svg>
  );
}

export async function ogImage(copy: {
  a: string;
  b: string;
  sub: string;
  report: { for: string; domain: string; example: string; heading: string; biggest: string; rows: Array<[label: string, value: number]> };
}) {
  const { report } = copy;
  const display = `AskBodhi.ai${copy.a}${copy.b}${report.heading}`;
  const body = [copy.sub, report.for, " ", report.domain, report.example, report.biggest, ...report.rows.map(([label]) => label)].join("");
  const mono = "0123456789/";
  const [lora, sans, geist] = await Promise.all([
    googleFont("Lora", 700, display),
    googleFont("Instrument Sans", 500, body),
    googleFont("Geist Mono", 500, mono),
  ]);
  const fonts = [
    lora && { name: "Lora", data: lora, weight: 700 as const, style: "normal" as const },
    sans && { name: "Instrument Sans", data: sans, weight: 500 as const, style: "normal" as const },
    geist && { name: "Geist Mono", data: geist, weight: 500 as const, style: "normal" as const },
  ].filter(Boolean) as Array<{ name: string; data: ArrayBuffer; weight: 500 | 700; style: "normal" }>;

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%", height: "100%", display: "flex", alignItems: "center", justifyContent: "space-between",
          background: "#FAFAF9", padding: "0 64px", borderBottom: "10px solid #0F766E",
        }}
      >
        <div style={{ display: "flex", flexDirection: "column", width: 530 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 14, fontFamily: "Lora", fontSize: 38, color: "#1C1917" }}>
            <Mark size={62} />
            <div style={{ display: "flex" }}>
              AskBodhi<span style={{ color: "#0F766E" }}>.ai</span>
            </div>
          </div>
          <div style={{ display: "flex", flexDirection: "column", marginTop: 36, fontFamily: "Lora", fontSize: 54, lineHeight: 1.1, letterSpacing: -1.5, color: "#1C1917" }}>
            {/* "\n" in a or b marks a fixed line break, so the headline never breaks mid-phrase */}
            {copy.a.split("\n").map((line) => <span key={line}>{line}</span>)}
            {copy.b && copy.b.split("\n").map((line) => <span key={line} style={{ color: "#0F766E" }}>{line}</span>)}
          </div>
          <div style={{ display: "flex", marginTop: 26, fontFamily: "Instrument Sans", fontSize: 28, lineHeight: 1.4, color: "#44403C" }}>{copy.sub}</div>
        </div>
        <div
          style={{
            display: "flex", flexDirection: "column", width: 500, background: "#FFFFFF", border: "1px solid #E7E5E4",
            borderRadius: 20, padding: "30px 32px", fontFamily: "Instrument Sans", color: "#1C1917",
          }}
        >
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", fontSize: 20, color: "#57534E" }}>
            <span>{`${report.for} ${report.domain}`}</span>
            <span style={{ fontSize: 18, border: "1px solid #A8A29E", borderRadius: 999, padding: "2px 12px" }}>{report.example}</span>
          </div>
          <div style={{ display: "flex", marginTop: 14, fontFamily: "Lora", fontSize: 35 }}>{report.heading}</div>
          {report.rows.map(([label, value], i) => (
            <div key={label} style={{ display: "flex", flexDirection: "column", marginTop: 24 }}>
              <div style={{ display: "flex", alignItems: "center", fontSize: 22 }}>
                <span style={{ whiteSpace: "nowrap" }}>{label}</span>
                {i === 0 && (
                  <span style={{ marginLeft: 10, fontSize: 16, whiteSpace: "nowrap", color: "#C2410C", background: "#FFF7ED", borderRadius: 6, padding: "2px 8px" }}>
                    {report.biggest}
                  </span>
                )}
                <span style={{ marginLeft: "auto", fontFamily: "Geist Mono", color: i === 0 ? "#C2410C" : "#1C1917" }}>{`${value}/100`}</span>
              </div>
              <div style={{ display: "flex", marginTop: 10, height: 12, borderRadius: 6, background: "#E7E5E4" }}>
                <div style={{ width: `${value}%`, height: 12, borderRadius: 6, background: i === 0 ? "#EA580C" : "#78716C" }} />
              </div>
            </div>
          ))}
        </div>
      </div>
    ),
    { width: 1200, height: 630, fonts }
  );
}
