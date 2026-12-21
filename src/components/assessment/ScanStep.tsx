"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { fadeUp, ScanLine } from './AssessmentUI';
import { NavButtons } from './NavButtons';
import { useMeasurements } from './useMeasurements';
import type { ScanStepProps } from './StepProps';

export function ScanStep({ scanPhase, scanResult, pageSpeed, goNext, goBack }: ScanStepProps) {
  const t = useTranslations('assessmentForm.scan');
  const values = useMeasurements(scanResult, pageSpeed);
  const lines = t.raw('lines') as string[];

  if (scanPhase === 'scanning') {
    return (
      <motion.div key="scan" {...fadeUp} className="as-step" role="status">
        <div className="as-head">
          <h1>{t('scanning')}</h1>
          <p>{t('wait')}</p>
        </div>
        <ul className="as-lines">
          {lines.map((line, idx) => <ScanLine key={line} text={line} delay={idx * 0.8} />)}
        </ul>
      </motion.div>
    );
  }

  // The AI check is left out on purpose: the API marks a company as "visible" even when
  // the AI answer describes a different company with the same name.
  const metrics = [
    { label: t('metrics.organicKeywords'), value: values.organicKeywords },
    { label: t('metrics.monthlyTraffic'), value: values.monthlyTraffic },
    { label: t('metrics.liveBacklinks'), value: values.backlinks },
    { label: t('metrics.domainRating'), value: values.domainRating },
    { label: t('metrics.pageSpeed'), value: values.pageSpeed },
  ];

  return (
    <motion.div key="scan" {...fadeUp} className="as-step">
      <div className="as-head">
        <h1>{t('complete')}</h1>
        {scanResult?.source !== 'live' && <p>{t('fallback')}</p>}
      </div>
      {scanResult?.source === 'live' && (
        <>
          <dl className="as-metrics">
            {metrics.map((m) => (
              <div key={m.label}>
                <dt>{m.label}</dt>
                <dd>{m.value}</dd>
              </div>
            ))}
          </dl>
          <p className="as-note">{t('dataSource')}</p>
        </>
      )}
      <NavButtons goBack={goBack} goNext={goNext} />
    </motion.div>
  );
}
