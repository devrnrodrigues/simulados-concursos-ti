import type { PersistedCustomAttempt } from '../types/customSimulator';
import type { PersistedExamAttempt } from '../stores/useExamAttemptStore';

export interface ResumeSummaryDetails {
  remainingMs: number | null;
  answeredCount: number;
  totalQuestions: number;
  stoppedAtLabel: string;
}

export function computeEffectiveRemainingMs(
  remainingMs: number | null,
  lastResumedAt: number | null,
  status: string,
): number | null {
  if (remainingMs === null) {
    return null;
  }

  if (status === 'in_progress' && lastResumedAt !== null) {
    return Math.max(0, remainingMs - (Date.now() - lastResumedAt));
  }

  return Math.max(0, remainingMs);
}

export function buildExamResumeDetails(
  attempt: PersistedExamAttempt,
  objectiveCount: number,
  discursiveCount: number,
): ResumeSummaryDetails {
  const answeredObjective = Object.keys(attempt.objectiveAnswers).length;
  const answeredDiscursive = Object.values(attempt.discursiveAnswers).filter(
    (value) => value.trim().length > 0,
  ).length;
  const totalQuestions = objectiveCount + discursiveCount;
  const safeTotal = Math.max(1, totalQuestions);
  const clampedIndex = Math.min(
    Math.max(attempt.currentIndex, 0),
    safeTotal - 1,
  );

  let stoppedAtLabel = `Questão ${clampedIndex + 1}`;
  if (clampedIndex >= objectiveCount && discursiveCount > 0) {
    stoppedAtLabel = `Discursiva D${clampedIndex - objectiveCount + 1}`;
  }

  return {
    remainingMs: computeEffectiveRemainingMs(
      attempt.remainingMs,
      attempt.lastResumedAt,
      attempt.status,
    ),
    answeredCount: answeredObjective + answeredDiscursive,
    totalQuestions,
    stoppedAtLabel,
  };
}

export function buildCustomResumeDetails(
  attempt: PersistedCustomAttempt,
  totalQuestions: number,
): ResumeSummaryDetails {
  const answeredCount = Object.keys(attempt.objectiveAnswers).length;
  const safeTotal = Math.max(1, totalQuestions);
  const clampedIndex = Math.min(
    Math.max(attempt.currentIndex, 0),
    safeTotal - 1,
  );

  return {
    remainingMs: computeEffectiveRemainingMs(
      attempt.remainingMs,
      attempt.lastResumedAt,
      attempt.status,
    ),
    answeredCount,
    totalQuestions,
    stoppedAtLabel: `Questão ${clampedIndex + 1} de ${totalQuestions}`,
  };
}
