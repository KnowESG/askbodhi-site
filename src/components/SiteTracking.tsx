"use client";

import { useEffect } from "react";
import { Analytics } from "@vercel/analytics/next";
import { captureSource } from "@/lib/source";

/** Vercel Web Analytics (cookieless) plus the lead source of this visit. */
export default function SiteTracking() {
  useEffect(() => {
    captureSource();
  }, []);
  return <Analytics />;
}
