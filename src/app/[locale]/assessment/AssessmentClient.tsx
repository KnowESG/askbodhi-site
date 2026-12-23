"use client";

import { useState, useEffect, useCallback, useRef } from 'react';
import { AnimatePresence, MotionConfig } from 'framer-motion';
import { useTranslations } from 'next-intl';
import { Link } from '@/i18n/navigation';
import { STEPS } from '@/data/assessment-steps';
import type { Answers, ScanResult, PageSpeedResult, SubmitStatus } from '@/types/assessment';
import { STEP_KEY_MAP, computeScore, computeDimensions } from '@/components/assessment/scoring';
import { isEmailAddress, isWebsite } from '@/components/assessment/website';
import LogoMark from '@/components/LogoMark';
import { trackEvent } from '@/lib/events';
import { getSource } from '@/lib/source';
import { IntroStep } from '@/components/assessment/IntroStep';
import { FieldsStep, ChoiceStep, TextStep } from '@/components/assessment/FormSteps';
import { ScanStep } from '@/components/assessment/ScanStep';
import { CompetitorsStep } from '@/components/assessment/CompetitorsStep';
import { ResultStep } from '@/components/assessment/ResultStep';
import '@/components/assessment/assessment.css';

const FAILED_SCAN: ScanResult = {
  domainRating: null, organicKeywords: null, monthlyTraffic: null, backlinks: null, source: 'fallback',
};

/** The free scan: website first, then the questions, then the report. */
export default function AssessmentClient({ initialWebsite = '' }: { initialWebsite?: string }) {
  const t = useTranslations('assessmentForm');
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState<Answers>({ website: initialWebsite });
  const [scanResult, setScanResult] = useState<ScanResult | null>(null);
  const [scanPhase, setScanPhase] = useState<'scanning' | 'results'>('scanning');
  const [pageSpeed, setPageSpeed] = useState<PageSpeedResult | null>(null);
  const [submitStatus, setSubmitStatus] = useState<SubmitStatus>('sending');
  const submittedRef = useRef(false);
  const scannedRef = useRef('');
  const startedRef = useRef(false);
  const autoAdvanceRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const step = STEPS[current];
  // The result is the outcome, not a step, so it is left out of the count.
  const totalSteps = STEPS.length - 1;
  const isResult = step.type === 'result';
  const pct = isResult ? 100 : Math.round(((current + 1) / (totalSteps + 1)) * 100);

  // Navigate
  const goNext = useCallback(() => {
    if (current >= STEPS.length - 1) return;
    setCurrent((c) => c + 1);
  }, [current]);

  const goBack = useCallback(() => {
    if (current <= 0) return;
    setCurrent((c) => c - 1);
  }, [current]);

  const setAnswer = useCallback((key: string, val: string) => {
    setAnswers((prev) => ({ ...prev, [key]: val }));
  }, []);

  const selectOption = useCallback(
    (num: string, value: string) => {
      const key = STEP_KEY_MAP[num] || num;
      setAnswer(key, value);
      if (autoAdvanceRef.current) clearTimeout(autoAdvanceRef.current);
      autoAdvanceRef.current = setTimeout(goNext, 400);
    },
    [setAnswer, goNext]
  );

  // Field completeness checks
  const fieldsComplete = useCallback(() => {
    if (step.type !== 'fields') return true;
    for (const f of step.fields) {
      const items = f.row || (f.single ? [f.single] : []);
      for (const r of items) {
        if (r.required && !answers[r.id]?.trim()) return false;
        if (r.type === 'email' && !isEmailAddress(answers[r.id])) return false;
      }
    }
    return true;
  }, [step, answers]);

  const textComplete = useCallback(() => {
    if (step.type !== 'text') return true;
    if (step.optional) return true;
    return !!answers[step.field.id];
  }, [step, answers]);

  const answerKey = step.num ? (STEP_KEY_MAP[step.num] || step.num) : '';

  const canAdvance =
    (step.type === 'intro' && isWebsite(answers.website || '')) ||
    (step.type === 'scan' && scanPhase === 'results') ||
    step.type === 'competitors_ai' || step.type === 'result' ||
    (step.type === 'choice' && !!answers[answerKey]) ||
    (step.type === 'fields' && fieldsComplete()) ||
    (step.type === 'text' && textComplete());

  // Keyboard shortcuts
  useEffect(() => {
    const handler = (e: KeyboardEvent) => {
      if (e.metaKey || e.ctrlKey || e.altKey) return;
      if (e.key === 'Enter' && !e.shiftKey) {
        const target = e.target as HTMLElement;
        // Buttons, links and the intro form handle Enter themselves.
        if (target.closest('button, a, form')) return;
        if (target.tagName === 'TEXTAREA') return;
        if (target.closest('.ac-group')) return;
        if (canAdvance && step.type !== 'result') {
          e.preventDefault();
          goNext();
        }
      }
      if (step.type === 'choice' && step.options) {
        const k = e.key.toLowerCase();
        const opt = step.options.find((o) => o.key.toLowerCase() === k);
        if (opt) selectOption(step.num!, opt.value);
      }
    };
    window.addEventListener('keydown', handler);
    return () => window.removeEventListener('keydown', handler);
  }, [step, canAdvance, goNext, selectOption]);

  // Measure the website once. Going back and forth must not start a second scan:
  // the API allows one per visitor every five minutes.
  const website = answers.website || '';
  const company = answers.company || '';
  useEffect(() => {
    if (step.type !== 'scan' || scannedRef.current === website) return;
    scannedRef.current = website;
    trackEvent('scan_started');
    // Keep the lead the moment the scan starts, even if the visitor leaves before the end.
    if (!startedRef.current) {
      startedRef.current = true;
      fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ stage: 'started', answers, source: getSource() }),
        keepalive: true,
      }).catch(() => {
        // The full lead is sent again at the end; this is only the safety net.
      });
    }
    const runScan = async () => {
      setScanPhase('scanning');
      let result = FAILED_SCAN;
      let speed: PageSpeedResult | null = null;
      try {
        const res = await fetch('/api/scan', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ domain: website, companyName: company }),
        });
        const data = await res.json();
        if (!data.error && (data.ahrefs || data.pageSpeed)) {
          result = { ...FAILED_SCAN, ...data.ahrefs, source: 'live' };
          speed = data.pageSpeed ?? null;
        }
      } catch {
        // Keep the failed result: the visitor sees that nothing was measured.
      }
      setScanResult(result);
      setPageSpeed(speed);
      setScanPhase('results');
    };
    runScan();
    // `answers` is read once, when the scan starts; later changes must not start a new scan.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [step, website, company]);

  // Submit to API on result step. The visitor sees whether it arrived and can retry.
  const submitLead = useCallback(async () => {
    setSubmitStatus('sending');
    try {
      const res = await fetch('/api/assessment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ answers, score: computeScore(answers), scanResult, pageSpeed, source: getSource() }),
      });
      setSubmitStatus(res.ok ? 'sent' : 'failed');
      if (res.ok) trackEvent('scan_completed');
    } catch {
      setSubmitStatus('failed');
    }
  }, [answers, scanResult, pageSpeed]);

  useEffect(() => {
    if (step.type !== 'result' || submittedRef.current) return;
    submittedRef.current = true;
    submitLead();
  }, [step, submitLead]);

  // Shared props
  const formProps = { step, answers, answerKey, canAdvance, setAnswer, selectOption, goNext, goBack };

  const renderStep = () => {
    switch (step.type) {
      case 'intro': return <IntroStep website={website} setWebsite={(val) => setAnswer('website', val)} goNext={goNext} />;
      case 'fields': return <FieldsStep {...formProps} />;
      case 'choice': return <ChoiceStep {...formProps} />;
      case 'text': return <TextStep {...formProps} />;
      case 'scan': return <ScanStep scanPhase={scanPhase} scanResult={scanResult} pageSpeed={pageSpeed} goNext={goNext} goBack={goBack} />;
      case 'competitors_ai': return <CompetitorsStep answers={answers} setAnswer={setAnswer} goNext={goNext} goBack={goBack} />;
      case 'result': return <ResultStep dimensions={computeDimensions(answers)} scanResult={scanResult} pageSpeed={pageSpeed} answers={answers} submitStatus={submitStatus} onRetry={submitLead} />;
      default: return null;
    }
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="as-page">
        <header className="as-header">
          <div className="ab-wrap as-header__bar">
            <Link href="/" className="ab-logo" aria-label={t('nav.home')}>
              <LogoMark />
              <span className="ab-logo__word">AskBodhi<span>.ai</span></span>
            </Link>
            <p className="as-count" aria-live="polite">
              {isResult
                ? t('done')
                : t.rich('counter', {
                    current: current + 1,
                    total: totalSteps,
                    n: (chunks) => <span className="ab-mono">{chunks}</span>,
                  })}
            </p>
            <Link href="/" className="as-close" aria-label={t('nav.close')}>
              <svg width="20" height="20" viewBox="0 0 20 20" aria-hidden="true">
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="2" />
              </svg>
            </Link>
          </div>
          <div className="as-progress" aria-hidden="true"><span style={{ width: `${pct}%` }} /></div>
        </header>
        <main id="main" className="ab-wrap as-main">
          <AnimatePresence mode="wait">{renderStep()}</AnimatePresence>
        </main>
      </div>
    </MotionConfig>
  );
}
