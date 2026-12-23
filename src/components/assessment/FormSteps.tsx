"use client";

import { motion } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { fadeUp } from './AssessmentUI';
import { NavButtons } from './NavButtons';
import { INDUSTRY_SUGGESTIONS, COUNTRY_SUGGESTIONS } from '@/data/assessment-steps';
import Autocomplete from './Autocomplete';
import type { FieldConfig } from '@/types/assessment';
import type { ChoiceStepProps } from './StepProps';

const SUGGESTIONS: Record<string, string[]> = {
  industry: INDUSTRY_SUGGESTIONS,
  country: COUNTRY_SUGGESTIONS,
};

const AUTOCOMPLETE: Record<string, string> = {
  name: 'name',
  role: 'organization-title',
  email: 'email',
  company: 'organization',
};

function StepHeader({ title, hint }: { title: string; hint?: string }) {
  return (
    <div className="as-head">
      <h1 id="step-title">{title}</h1>
      {hint && <p>{hint}</p>}
    </div>
  );
}

export function FieldsStep({ step, answers, canAdvance, setAnswer, goNext, goBack }: ChoiceStepProps) {
  const t = useTranslations('assessmentForm');
  if (step.type !== 'fields') return null;
  const base = `steps.q${step.num}`;
  const hasEmail = step.fields.some((g) => (g.row || (g.single ? [g.single] : [])).some((f) => f.type === 'email'));

  const renderField = (f: FieldConfig) => {
    const label = t(`${base}.fields.${f.id}.label`);
    const placeholder = t(`${base}.fields.${f.id}.placeholder`);
    return (
      <div key={f.id}>
        <label className="as-label" htmlFor={f.id}>{label}</label>
        {SUGGESTIONS[f.id] ? (
          <Autocomplete
            id={f.id} items={SUGGESTIONS[f.id]} value={answers[f.id] || ''}
            onChange={(val) => setAnswer(f.id, val)} placeholder={placeholder} required={f.required}
          />
        ) : (
          <input
            className="as-input" type={f.type || 'text'} id={f.id} placeholder={placeholder}
            autoComplete={AUTOCOMPLETE[f.id]} value={answers[f.id] || ''}
            onChange={(e) => setAnswer(f.id, e.target.value)} required={f.required}
          />
        )}
      </div>
    );
  };

  return (
    <motion.div key={`fields-${step.num}`} {...fadeUp} className="as-step">
      <StepHeader title={t(`${base}.title`)} hint={t(`${base}.hint`)} />
      {step.fields.map((group, idx) => (
        <div key={idx} className="as-fields">
          {(group.row || (group.single ? [group.single] : [])).map(renderField)}
        </div>
      ))}
      {hasEmail && (
        <p className="as-privacy">
          {t.rich('privacyNote', { link: (chunks) => <Link href="/privacy">{chunks}</Link> })}
        </p>
      )}
      <NavButtons goBack={goBack} goNext={goNext} canAdvance={canAdvance} />
    </motion.div>
  );
}

export function ChoiceStep({ step, answers, answerKey, canAdvance, selectOption, goNext, goBack }: ChoiceStepProps) {
  const t = useTranslations('assessmentForm');
  if (step.type !== 'choice') return null;
  const base = `steps.q${step.num}`;

  return (
    <motion.div key={`choice-${step.num}`} {...fadeUp} className="as-step">
      <StepHeader title={t(`${base}.title`)} hint={t.has(`${base}.hint`) ? t(`${base}.hint`) : undefined} />
      <div className="as-options" role="group" aria-labelledby="step-title">
        {step.options.map((opt) => (
          <button
            key={opt.key} type="button" className="as-option"
            aria-pressed={answers[answerKey] === opt.value}
            onClick={() => selectOption(step.num!, opt.value)}
          >
            <span className="as-option__dot" aria-hidden="true" />
            {t(`${base}.options.${opt.value}`)}
          </button>
        ))}
      </div>
      <NavButtons goBack={goBack} goNext={goNext} canAdvance={canAdvance} />
    </motion.div>
  );
}

export function TextStep({ step, answers, canAdvance, setAnswer, goNext, goBack }: ChoiceStepProps) {
  const t = useTranslations('assessmentForm');
  if (step.type !== 'text') return null;
  const base = `steps.q${step.num}`;

  return (
    <motion.div key={`text-${step.num}`} {...fadeUp} className="as-step">
      <StepHeader title={t(`${base}.title`)} hint={t.has(`${base}.hint`) ? t(`${base}.hint`) : undefined} />
      <textarea
        className="as-input" aria-labelledby="step-title" placeholder={t(`${base}.placeholder`)}
        value={answers[step.field.id] || ''} onChange={(e) => setAnswer(step.field.id, e.target.value)}
      />
      <NavButtons goBack={goBack} goNext={goNext} canAdvance={canAdvance} />
    </motion.div>
  );
}
