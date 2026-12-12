import type { OptionKey } from '../types/exam';
import type { ExamGradingSummary } from './examGrading';

const COMPLETED_RESULTS_KEY = 'simulados-ti:completed-results';

export interface CompletedExamResultRecord {
  attemptId: string;
  examId: string;
  examTitle: string;
  completedAt: number;
  isTimeUp: boolean;
  totalObjective: number;
  correctCount: number;
  incorrectCount: number;
  blankCount: number;
  annulledCount: number;
  accuracyPercentage: number | null;
  score: number | null;
  maxScore: number | null;
  discursiveCount: number;
  discursiveAnsweredCount: number;
  objectiveAnswers: Record<string, OptionKey>;
  discursiveAnswers: Record<string, string>;
}

export function readCompletedExamResults(): CompletedExamResultRecord[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_RESULTS_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed
      .filter(
        (item): item is CompletedExamResultRecord =>
          typeof item === 'object' &&
          item !== null &&
          typeof (item as CompletedExamResultRecord).examId === 'string'
      )
      .map((item) => ({
        ...item,
        attemptId: item.attemptId ?? `${item.examId}-${item.completedAt}`,
        objectiveAnswers: item.objectiveAnswers ?? {},
        discursiveAnswers: item.discursiveAnswers ?? {},
      }))
      .sort((a, b) => b.completedAt - a.completedAt);
  } catch {
    return [];
  }
}

export function getCompletedExamResult(
  examId: string,
  attemptId?: string | null
): CompletedExamResultRecord | null {
  const all = readCompletedExamResults().filter(
    (item) => item.examId === examId
  );

  if (attemptId) {
    return all.find((item) => item.attemptId === attemptId) ?? null;
  }

  return all[0] ?? null;
}

export function saveCompletedExamResult(
  record: CompletedExamResultRecord
): void {
  try {
    const existing = readCompletedExamResults().filter(
      (item) => item.attemptId !== record.attemptId
    );
    const updated = [record, ...existing];
    window.localStorage.setItem(COMPLETED_RESULTS_KEY, JSON.stringify(updated));
  } catch {
    return;
  }
}

export function deleteCompletedExamResult(attemptId: string): void {
  try {
    const remaining = readCompletedExamResults().filter(
      (item) => item.attemptId !== attemptId
    );
    window.localStorage.setItem(
      COMPLETED_RESULTS_KEY,
      JSON.stringify(remaining)
    );
  } catch {
    return;
  }
}

export function buildCompletedExamRecord(
  attemptId: string,
  examId: string,
  examTitle: string,
  completedAt: number,
  isTimeUp: boolean,
  summary: ExamGradingSummary,
  discursiveCount: number,
  objectiveAnswers: Record<string, OptionKey>,
  discursiveAnswers: Record<string, string>
): CompletedExamResultRecord {
  const discursiveAnsweredCount = Object.values(discursiveAnswers).filter(
    (text) => text.trim().length > 0
  ).length;

  return {
    attemptId,
    examId,
    examTitle,
    completedAt,
    isTimeUp,
    totalObjective: summary.totalObjective,
    correctCount: summary.correctCount,
    incorrectCount: summary.incorrectCount,
    blankCount: summary.blankCount,
    annulledCount: summary.annulledCount,
    accuracyPercentage: summary.accuracyPercentage,
    score: summary.score,
    maxScore: summary.maxScore,
    discursiveCount,
    discursiveAnsweredCount,
    objectiveAnswers: { ...objectiveAnswers },
    discursiveAnswers: { ...discursiveAnswers },
  };
}
