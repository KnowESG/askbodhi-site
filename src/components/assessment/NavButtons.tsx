"use client";

import { useTranslations } from 'next-intl';

interface Props {
  goBack: () => void;
  goNext: () => void;
  canAdvance?: boolean;
}

export function NavButtons({ goBack, goNext, canAdvance = true }: Props) {
  const t = useTranslations('assessmentForm.nav');
  return (
    <div className="as-nav">
      <button type="button" className="ab-btn ab-btn--ghost" onClick={goBack}>{t('back')}</button>
      <button type="button" className="ab-btn ab-btn--primary" onClick={goNext} disabled={!canAdvance}>{t('continue')}</button>
    </div>
  );
}
