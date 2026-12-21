"use client";

import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import ExampleReport from '@/components/ExampleReport';
import { fadeUp } from './AssessmentUI';
import { isWebsite } from './website';

interface Props {
  website: string;
  setWebsite: (value: string) => void;
  goNext: () => void;
}

export function IntroStep({ website, setWebsite, goNext }: Props) {
  const t = useTranslations('assessmentForm.intro');
  const [showError, setShowError] = useState(false);
  const invalid = showError && !isWebsite(website);

  const submit = (e: FormEvent) => {
    e.preventDefault();
    if (isWebsite(website)) goNext();
    else setShowError(true);
  };

  return (
    <motion.div key="intro" {...fadeUp} className="as-intro">
      <div>
        <h1>{t('heading')}</h1>
        <p className="as-intro__lead">
          {t.rich('description', { n: (chunks) => <span className="ab-mono">{chunks}</span> })}
        </p>
        <form onSubmit={submit} noValidate>
          <label className="as-label" htmlFor="website">{t('websiteLabel')}</label>
          <input
            className="as-input" id="website" type="text" inputMode="url" autoComplete="url" autoCapitalize="none"
            spellCheck={false} placeholder={t('websitePlaceholder')} value={website}
            onChange={(e) => setWebsite(e.target.value)}
            aria-invalid={invalid} aria-describedby={invalid ? 'website-error' : undefined}
          />
          {invalid && <p className="as-error" id="website-error" role="alert">{t('websiteError')}</p>}
          <button type="submit" className="ab-btn ab-btn--primary as-start">{t('cta')}</button>
        </form>
        <ul className="as-checks">
          {(t.raw('points') as string[]).map((point) => (
            <li key={point}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 10.5l4 4 8-9" fill="none" stroke="#0F766E" strokeWidth="2.2" />
              </svg>
              {point}
            </li>
          ))}
        </ul>
      </div>
      <div className="as-intro__report">
        <ExampleReport />
      </div>
    </motion.div>
  );
}
