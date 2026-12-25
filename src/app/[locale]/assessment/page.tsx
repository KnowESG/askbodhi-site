import { unstable_noStore as noStore } from 'next/cache';
import { setRequestLocale } from 'next-intl/server';
import OneScreenScan from '@/components/scan/OneScreenScan';

export const dynamic = 'force-dynamic';

export default async function AssessmentPage({
  params,
  searchParams,
}: {
  params: Promise<{ locale: string }>;
  searchParams: Promise<{ site?: string | string[] }>;
}) {
  noStore();
  const { locale } = await params;
  setRequestLocale(locale);
  // Filled in by the website field on the homepage.
  const { site } = await searchParams;
  const initialWebsite = typeof site === 'string' ? site.slice(0, 200) : '';
  return <OneScreenScan initialWebsite={initialWebsite} />;
}
