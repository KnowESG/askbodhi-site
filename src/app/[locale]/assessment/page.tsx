import { unstable_noStore as noStore } from 'next/cache';
import { setRequestLocale } from 'next-intl/server';
import AssessmentClient from './AssessmentClient';
import OneScreenScan from '@/components/scan/OneScreenScan';
import { ONE_SCREEN_SCAN } from '@/lib/flags';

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
  return ONE_SCREEN_SCAN
    ? <OneScreenScan initialWebsite={initialWebsite} />
    : <AssessmentClient initialWebsite={initialWebsite} />;
}
