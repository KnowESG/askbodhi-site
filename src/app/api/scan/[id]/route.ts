import { NextResponse } from "next/server";
import { getScan } from "@/lib/scan/store";

/** GET /api/scan/[id]: the scan so far. Polled by the form (pre-fill) and the report page. */
export async function GET(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const scan = await getScan(id);
  if (!scan) return NextResponse.json({ error: "not_found" }, { status: 404 });
  return NextResponse.json(scan, { headers: { "Cache-Control": "no-store", "X-Robots-Tag": "noindex" } });
}
