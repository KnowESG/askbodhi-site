import { useLocale, useTranslations } from 'next-intl';
import type { PageSpeedResult, ScanResult } from '@/types/assessment';

/** Formats the measured values. A failed lookup reads "not measured", never 0. */
export function useMeasurements(scanResult: ScanResult | null, pageSpeed: PageSpeedResult | null) {
  const t = useTranslations('report');
  const locale = useLocale();
  const num = (value: number | null, suffix = '') =>
    value === null ? t('notMeasured') : `${value.toLocaleString(locale)}${suffix}`;

  return {
    domainRating: num(scanResult?.domainRating ?? null, '/100'),
    organicKeywords: num(scanResult?.organicKeywords ?? null),
    monthlyTraffic: num(scanResult?.monthlyTraffic ?? null),
    backlinks: num(scanResult?.backlinks ?? null),
    pageSpeed: num(pageSpeed?.performanceScore ?? null, '/100'),
    loadTime: pageSpeed?.lcp
      ? t('seconds', { value: (pageSpeed.lcp / 1000).toLocaleString(locale, { maximumFractionDigits: 1 }) })
      : t('notMeasured'),
  };
}
