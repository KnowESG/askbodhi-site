"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import CallLink from '@/components/CallLink';
import WhatsAppLink from '@/components/WhatsAppLink';
import ScanReport from '@/components/ScanReport';
import { fadeUp } from './AssessmentUI';
import { useMeasurements } from './useMeasurements';
import { displayDomain } from './website';
import type { ResultStepProps } from './StepProps';

export function ResultStep({ dimensions, scanResult, pageSpeed, answers, submitStatus, onRetry }: ResultStepProps) {
  const t = useTranslations('assessmentForm');
  const r = useTranslations('report');
  const values = useMeasurements(scanResult, pageSpeed);
  const domain = displayDomain(answers.website || '');

  // Lowest score first: that is the leak to fix first.
  const scores = [...dimensions]
    .sort((a, b) => a.value - b.value)
    .map((d, idx) => ({ label: t(`dimensions.${d.label}`), value: d.value, biggest: idx === 0 }));

  return (
    <motion.div key="result" {...fadeUp} className="as-step">
      <ScanReport
        headingLevel="h1"
        domain={domain}
        labels={{ for: r('for'), heading: r('heading'), biggest: r('biggest'), basis: r('basis'), measured: r('measured') }}
        scores={scores}
        measurements={[
          { label: r('keywords'), value: values.organicKeywords },
          { label: r('visits'), value: values.monthlyTraffic },
          { label: r('speed'), value: values.pageSpeed },
          { label: r('loadTime'), value: values.loadTime },
        ]}
      />

      {/* Delivery status: only confirm once the lead has really arrived */}
      <div aria-live="polite">
        {submitStatus === 'sent' && <p className="as-status">{t('result.cta')}</p>}
        {submitStatus === 'failed' && (
          <div className="as-status as-status--failed">
            <p>{t('result.submitError')}</p>
            <button type="button" className="ab-btn ab-btn--primary" onClick={onRetry}>{t('result.submitRetry')}</button>
          </div>
        )}
      </div>

      <div className="as-next">
        <h2>{t('result.nextHeading')}</h2>
        <p>{t.rich('result.nextIntro', { domain, strong: (chunks) => <strong>{chunks}</strong> })}</p>
        <ul>
          {(t.raw('result.nextItems') as string[]).map((item) => <li key={item}>{item}</li>)}
        </ul>
        <div className="as-next__btns">
          <CallLink place="result" className="ab-btn ab-btn--primary">{t('result.ctaButton')}</CallLink>
          <WhatsAppLink place="result" className="ab-btn ab-btn--ghost ab-btn--wa" label={t('result.whatsapp')} message={t('result.whatsappMessage', { domain })}>
            {t('result.whatsapp')}
          </WhatsAppLink>
        </div>
      </div>
    </motion.div>
  );
}
