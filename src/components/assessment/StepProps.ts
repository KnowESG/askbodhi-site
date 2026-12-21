import type { Answers, ScanResult, DimensionScore, PageSpeedResult, SubmitStatus, Step } from '@/types/assessment';

export interface BaseStepProps {
  step: Step;
  answers: Answers;
  answerKey: string;
  canAdvance: boolean;
  setAnswer: (key: string, val: string) => void;
  goNext: () => void;
  goBack: () => void;
}

export interface ChoiceStepProps extends BaseStepProps {
  selectOption: (num: string, value: string) => void;
}

export interface ScanStepProps {
  scanPhase: 'scanning' | 'results';
  scanResult: ScanResult | null;
  pageSpeed: PageSpeedResult | null;
  goNext: () => void;
  goBack: () => void;
}

export interface ResultStepProps {
  dimensions: DimensionScore[];
  scanResult: ScanResult | null;
  pageSpeed: PageSpeedResult | null;
  answers: Answers;
  submitStatus: SubmitStatus;
  onRetry: () => void;
}
