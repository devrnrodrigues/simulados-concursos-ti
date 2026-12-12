import { create } from 'zustand';
import type { CustomAttemptStatus } from '../types/customSimulator';
import type { OptionKey } from '../types/exam';

const STORAGE_KEY_PREFIX = 'simulados-ti:attempt:';

export interface PersistedExamAttempt {
  attemptId: string;
  examId: string;
  status: CustomAttemptStatus;
  currentIndex: number;
  objectiveAnswers: Record<string, OptionKey>;
  discursiveAnswers: Record<string, string>;
  markedForReview: Record<string, boolean>;
  startedAt: number | null;
  lastResumedAt: number | null;
  remainingMs: number | null;
  isTimeUp: boolean;
  isCompleted: boolean;
  completedAt: number | null;
}

interface ExamAttemptState extends Omit<PersistedExamAttempt, 'examId'> {
  examId: string | null;
  initAttempt: (examId: string, durationMinutes?: number | null) => void;
  startNewAttempt: (examId: string, durationMinutes?: number | null) => void;
  setCurrentIndex: (index: number) => void;
  selectObjectiveAnswer: (questionId: string, option: OptionKey) => void;
  clearObjectiveAnswer: (questionId: string) => void;
  setDiscursiveAnswer: (questionId: string, text: string) => void;
  toggleReviewMark: (questionId: string) => void;
  pauseAttempt: () => void;
  markTimeUp: () => void;
  completeAttempt: () => void;
  deleteActiveAttempt: (examId: string) => void;
  clearAttemptIfMatches: (examId: string, attemptId?: string) => void;
}

function generateAttemptId(): string {
  return `attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

function getStorageKey(examId: string): string {
  return `${STORAGE_KEY_PREFIX}${examId}`;
}

export function readPersistedAttempt(
  examId: string
): PersistedExamAttempt | null {
  try {
    const raw = window.localStorage.getItem(getStorageKey(examId));
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const candidate = parsed as Partial<PersistedExamAttempt>;
    if (candidate.examId !== examId) {
      return null;
    }

    const isCompleted = Boolean(candidate.isCompleted);
    const status =
      candidate.status === 'paused' ||
      candidate.status === 'completed' ||
      candidate.status === 'in_progress' ||
      candidate.status === 'not_started'
        ? candidate.status
        : isCompleted
          ? 'completed'
          : 'in_progress';

    return {
      attemptId:
        typeof candidate.attemptId === 'string'
          ? candidate.attemptId
          : `${examId}-${candidate.startedAt ?? Date.now()}`,
      examId,
      status,
      currentIndex:
        typeof candidate.currentIndex === 'number' &&
        candidate.currentIndex >= 0
          ? candidate.currentIndex
          : 0,
      objectiveAnswers:
        candidate.objectiveAnswers &&
        typeof candidate.objectiveAnswers === 'object'
          ? candidate.objectiveAnswers
          : {},
      discursiveAnswers:
        candidate.discursiveAnswers &&
        typeof candidate.discursiveAnswers === 'object'
          ? candidate.discursiveAnswers
          : {},
      markedForReview:
        candidate.markedForReview &&
        typeof candidate.markedForReview === 'object'
          ? candidate.markedForReview
          : {},
      startedAt:
        typeof candidate.startedAt === 'number' ? candidate.startedAt : null,
      lastResumedAt:
        typeof candidate.lastResumedAt === 'number'
          ? candidate.lastResumedAt
          : null,
      remainingMs:
        typeof candidate.remainingMs === 'number'
          ? candidate.remainingMs
          : null,
      isTimeUp: Boolean(candidate.isTimeUp),
      isCompleted,
      completedAt:
        typeof candidate.completedAt === 'number' ? candidate.completedAt : null,
    };
  } catch {
    return null;
  }
}

function savePersistedAttempt(attempt: PersistedExamAttempt): void {
  try {
    window.localStorage.setItem(
      getStorageKey(attempt.examId),
      JSON.stringify(attempt)
    );
  } catch {
    return;
  }
}

function removePersistedAttempt(examId: string): void {
  try {
    window.localStorage.removeItem(getStorageKey(examId));
  } catch {
    return;
  }
}

function extractPersistedFields(
  state: ExamAttemptState
): PersistedExamAttempt {
  return {
    attemptId: state.attemptId,
    examId: state.examId ?? '',
    status: state.status,
    currentIndex: state.currentIndex,
    objectiveAnswers: state.objectiveAnswers,
    discursiveAnswers: state.discursiveAnswers,
    markedForReview: state.markedForReview,
    startedAt: state.startedAt,
    lastResumedAt: state.lastResumedAt,
    remainingMs: state.remainingMs,
    isTimeUp: state.isTimeUp,
    isCompleted: state.isCompleted,
    completedAt: state.completedAt,
  };
}

function computeCurrentRemainingMs(
  remainingMs: number | null,
  lastResumedAt: number | null
): number | null {
  if (remainingMs === null) {
    return null;
  }

  if (lastResumedAt === null) {
    return Math.max(0, remainingMs);
  }

  return Math.max(0, remainingMs - (Date.now() - lastResumedAt));
}

export const useExamAttemptStore = create<ExamAttemptState>((set, get) => ({
  attemptId: '',
  examId: null,
  status: 'not_started',
  currentIndex: 0,
  objectiveAnswers: {},
  discursiveAnswers: {},
  markedForReview: {},
  startedAt: null,
  lastResumedAt: null,
  remainingMs: null,
  isTimeUp: false,
  isCompleted: false,
  completedAt: null,
  initAttempt: (examId, durationMinutes) => {
    const hasDuration =
      durationMinutes !== null &&
      durationMinutes !== undefined &&
      durationMinutes > 0;
    const totalMs = hasDuration ? durationMinutes * 60_000 : null;
    const now = Date.now();

    const current = get();
    if (current.examId === examId && current.status !== 'paused') {
      if (
        hasDuration &&
        current.remainingMs === null &&
        !current.isCompleted
      ) {
        const elapsed =
          current.startedAt !== null ? Math.max(0, now - current.startedAt) : 0;
        const remainingMs = Math.max(0, (totalMs ?? 0) - elapsed);
        const isExpired = remainingMs <= 0;
        const next: PersistedExamAttempt = {
          ...extractPersistedFields(current),
          examId,
          status: isExpired ? 'completed' : 'in_progress',
          lastResumedAt: isExpired ? null : now,
          remainingMs,
          isTimeUp: isExpired,
          isCompleted: isExpired,
          completedAt: isExpired ? now : null,
        };
        savePersistedAttempt(next);
        set(next);
      }
      return;
    }

    const stored = readPersistedAttempt(examId);

    if (stored) {
      if (stored.isCompleted || stored.status === 'completed') {
        set(stored);
        return;
      }

      if (stored.status === 'paused') {
        const nextRemainingMs =
          stored.remainingMs !== null ? stored.remainingMs : totalMs;
        const isExpired = nextRemainingMs !== null && nextRemainingMs <= 0;
        const resumed: PersistedExamAttempt = {
          ...stored,
          status: isExpired ? 'completed' : 'in_progress',
          lastResumedAt: hasDuration && !isExpired ? now : null,
          remainingMs: nextRemainingMs,
          isTimeUp: isExpired,
          isCompleted: isExpired,
          completedAt: isExpired ? now : null,
        };
        savePersistedAttempt(resumed);
        set(resumed);
        return;
      }

      let effectiveRemaining = stored.remainingMs;
      if (effectiveRemaining !== null) {
        effectiveRemaining = computeCurrentRemainingMs(
          effectiveRemaining,
          stored.lastResumedAt
        );
      } else if (totalMs !== null) {
        const elapsed =
          stored.startedAt !== null ? Math.max(0, now - stored.startedAt) : 0;
        effectiveRemaining = Math.max(0, totalMs - elapsed);
      }

      const isExpired = effectiveRemaining !== null && effectiveRemaining <= 0;

      const restored: PersistedExamAttempt = {
        ...stored,
        status: isExpired ? 'completed' : 'in_progress',
        startedAt: stored.startedAt ?? now,
        lastResumedAt: hasDuration && !isExpired ? now : null,
        remainingMs: effectiveRemaining,
        isTimeUp: isExpired,
        isCompleted: isExpired,
        completedAt: isExpired ? now : null,
      };
      savePersistedAttempt(restored);
      set(restored);
      return;
    }

    const initial: PersistedExamAttempt = {
      attemptId: generateAttemptId(),
      examId,
      status: 'in_progress',
      currentIndex: 0,
      objectiveAnswers: {},
      discursiveAnswers: {},
      markedForReview: {},
      startedAt: now,
      lastResumedAt: hasDuration ? now : null,
      remainingMs: totalMs,
      isTimeUp: false,
      isCompleted: false,
      completedAt: null,
    };
    savePersistedAttempt(initial);
    set(initial);
  },
  startNewAttempt: (examId, durationMinutes) => {
    const hasDuration =
      durationMinutes !== null &&
      durationMinutes !== undefined &&
      durationMinutes > 0;
    const totalMs = hasDuration ? durationMinutes * 60_000 : null;
    const now = Date.now();

    const fresh: PersistedExamAttempt = {
      attemptId: generateAttemptId(),
      examId,
      status: 'in_progress',
      currentIndex: 0,
      objectiveAnswers: {},
      discursiveAnswers: {},
      markedForReview: {},
      startedAt: now,
      lastResumedAt: hasDuration ? now : null,
      remainingMs: totalMs,
      isTimeUp: false,
      isCompleted: false,
      completedAt: null,
    };
    savePersistedAttempt(fresh);
    set(fresh);
  },
  setCurrentIndex: (index) =>
    set((state) => {
      if (!state.examId) {
        return state;
      }
      const next: PersistedExamAttempt = {
        ...extractPersistedFields(state),
        currentIndex: index,
      };
      savePersistedAttempt(next);
      return { currentIndex: index };
    }),
  selectObjectiveAnswer: (questionId, option) =>
    set((state) => {
      if (!state.examId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const objectiveAnswers = {
        ...state.objectiveAnswers,
        [questionId]: option,
      };
      savePersistedAttempt({
        ...extractPersistedFields(state),
        objectiveAnswers,
      });
      return { objectiveAnswers };
    }),
  clearObjectiveAnswer: (questionId) =>
    set((state) => {
      if (!state.examId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const objectiveAnswers = { ...state.objectiveAnswers };
      delete objectiveAnswers[questionId];
      savePersistedAttempt({
        ...extractPersistedFields(state),
        objectiveAnswers,
      });
      return { objectiveAnswers };
    }),
  setDiscursiveAnswer: (questionId, text) =>
    set((state) => {
      if (!state.examId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const discursiveAnswers = {
        ...state.discursiveAnswers,
        [questionId]: text,
      };
      savePersistedAttempt({
        ...extractPersistedFields(state),
        discursiveAnswers,
      });
      return { discursiveAnswers };
    }),
  toggleReviewMark: (questionId) =>
    set((state) => {
      if (!state.examId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const markedForReview = {
        ...state.markedForReview,
        [questionId]: !state.markedForReview[questionId],
      };
      savePersistedAttempt({
        ...extractPersistedFields(state),
        markedForReview,
      });
      return { markedForReview };
    }),
  pauseAttempt: () =>
    set((state) => {
      if (!state.examId || state.isCompleted || state.isTimeUp) {
        return state;
      }
      const frozenRemainingMs = computeCurrentRemainingMs(
        state.remainingMs,
        state.lastResumedAt
      );
      const pausedState: PersistedExamAttempt = {
        ...extractPersistedFields(state),
        status: 'paused',
        remainingMs: frozenRemainingMs,
        lastResumedAt: null,
      };
      savePersistedAttempt(pausedState);
      return {
        status: 'paused',
        remainingMs: frozenRemainingMs,
        lastResumedAt: null,
      };
    }),
  markTimeUp: () =>
    set((state) => {
      if (!state.examId || (state.isTimeUp && state.isCompleted)) {
        return state;
      }
      const completedAt = state.completedAt ?? Date.now();
      savePersistedAttempt({
        ...extractPersistedFields(state),
        status: 'completed',
        remainingMs: 0,
        lastResumedAt: null,
        isTimeUp: true,
        isCompleted: true,
        completedAt,
      });
      return {
        status: 'completed',
        remainingMs: 0,
        lastResumedAt: null,
        isTimeUp: true,
        isCompleted: true,
        completedAt,
      };
    }),
  completeAttempt: () =>
    set((state) => {
      if (!state.examId || state.isCompleted) {
        return state;
      }
      const completedAt = Date.now();
      const remainingMs = computeCurrentRemainingMs(
        state.remainingMs,
        state.lastResumedAt
      );
      savePersistedAttempt({
        ...extractPersistedFields(state),
        status: 'completed',
        remainingMs,
        lastResumedAt: null,
        isCompleted: true,
        completedAt,
      });
      return {
        status: 'completed',
        remainingMs,
        lastResumedAt: null,
        isCompleted: true,
        completedAt,
      };
    }),
  deleteActiveAttempt: (examId) => {
    removePersistedAttempt(examId);
    if (get().examId === examId) {
      set({
        attemptId: '',
        examId: null,
        status: 'not_started',
        currentIndex: 0,
        objectiveAnswers: {},
        discursiveAnswers: {},
        markedForReview: {},
        startedAt: null,
        lastResumedAt: null,
        remainingMs: null,
        isTimeUp: false,
        isCompleted: false,
        completedAt: null,
      });
    }
  },
  clearAttemptIfMatches: (examId, attemptId) => {
    const stored = readPersistedAttempt(examId);
    if (stored && (!attemptId || stored.attemptId === attemptId)) {
      removePersistedAttempt(examId);
    }

    const current = get();
    if (
      current.examId === examId &&
      (!attemptId || current.attemptId === attemptId)
    ) {
      set({
        attemptId: '',
        examId: null,
        status: 'not_started',
        currentIndex: 0,
        objectiveAnswers: {},
        discursiveAnswers: {},
        markedForReview: {},
        startedAt: null,
        lastResumedAt: null,
        remainingMs: null,
        isTimeUp: false,
        isCompleted: false,
        completedAt: null,
      });
    }
  },
}));
