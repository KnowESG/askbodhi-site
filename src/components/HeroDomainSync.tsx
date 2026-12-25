"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";
import { displayDomain, isWebsite } from "@/lib/website";

const MAX_BUTTON_DOMAIN = 22;

/**
 * Makes the hero example feel like the visitor's own report: while they type their website,
 * the example report's header, the scan button and the report's "see this for your own website" link
 * switch to their domain. Renders nothing;
 * without JavaScript the hero simply keeps the example domain and the plain button label.
 */
export default function HeroDomainSync() {
  const t = useTranslations("scanForm");
  const exampleDomain = useTranslations("reportOneScreen")("domain");
  const defaultLabel = t("submit");
  const template = t.raw("submitFor") as string;

  useEffect(() => {
    const input = document.getElementById("hero-site") as HTMLInputElement | null;
    const button = document.querySelector<HTMLButtonElement>(".ab-hero .ab-site button[type=submit]");
    const reportDomain = document.getElementById("hero-report-domain");
    const unlock = document.querySelector<HTMLAnchorElement>(".sr__unlock");
    const unlockBase = unlock?.getAttribute("href") ?? "";
    if (!input || !button) return;

    const update = () => {
      const value = input.value.trim();
      const domain = isWebsite(value) ? displayDomain(value).toLowerCase() : "";
      if (reportDomain) reportDomain.textContent = domain || exampleDomain;
      button.textContent = domain && domain.length <= MAX_BUTTON_DOMAIN ? template.replace("{domain}", domain) : defaultLabel;
      document.querySelector(".sr--sheet")?.classList.toggle("is-yours", Boolean(domain));
      // "See this for your own website" then opens the scan with their site already filled in.
      if (unlock && unlockBase) unlock.href = domain ? `${unlockBase}?site=${encodeURIComponent(domain)}` : unlockBase;
    };
    input.addEventListener("input", update);
    update();
    return () => input.removeEventListener("input", update);
  }, [exampleDomain, defaultLabel, template]);

  return null;
}
