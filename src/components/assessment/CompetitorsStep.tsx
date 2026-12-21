"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { fadeUp } from './AssessmentUI';
import { NavButtons } from './NavButtons';
import type { BaseStepProps } from './StepProps';

type Props = Pick<BaseStepProps, 'answers' | 'setAnswer' | 'goNext' | 'goBack'>;

export function CompetitorsStep({ answers, setAnswer, goNext, goBack }: Props) {
  const t = useTranslations('assessmentForm.competitors');

  return (
    <motion.div key="competitors" {...fadeUp} className="as-step">
      <div className="as-head">
        <h1 id="step-title">{t('heading')}</h1>
        <p>{t('description')}</p>
      </div>
      <textarea
        className="as-input" aria-labelledby="step-title" aria-describedby="competitors-note"
        value={answers.competitorList || ''} onChange={(e) => setAnswer('competitorList', e.target.value)}
        placeholder={t('placeholder')}
      />
      <p className="as-note" id="competitors-note">{t('note')}</p>
      <NavButtons goBack={goBack} goNext={goNext} />
    </motion.div>
  );
}
