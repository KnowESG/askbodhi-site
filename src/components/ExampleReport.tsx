import { useTranslations } from "next-intl";
import ScanReport from "./ScanReport";

/** Example card with values the scan can really produce. Always marked as an example. */
export default function ExampleReport() {
  const t = useTranslations("report");
  const dim = useTranslations("assessmentForm.dimensions");

  return (
    <ScanReport
      ariaLabel={t("aria")}
      exampleLabel={t("example")}
      domain={t("domain")}
      labels={{ for: t("for"), heading: t("heading"), biggest: t("biggest"), basis: t("basis"), measured: t("measured") }}
      scores={[
        { label: dim("technicalFoundation"), value: 25, biggest: true },
        { label: dim("aiReadiness"), value: 30 },
        { label: dim("searchVisibility"), value: 50 },
      ]}
      measurements={[
        { label: t("keywords"), value: "48" },
        { label: t("speed"), value: "45/100" },
      ]}
    />
  );
}
