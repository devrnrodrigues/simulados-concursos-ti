import { create } from 'zustand';
import type { PersistedCustomAttempt } from '../types/customSimulator';
import type { OptionKey } from '../types/exam';

const CUSTOM_ATTEMPT_PREFIX = 'simulados-ti:custom-attempt:';

function generateAttemptId(): string {
  return `custom-attempt-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}

interface CustomAttemptState extends Omit<PersistedCustomAttempt, 'customId'> {
  customId: string | null;
  initCustomAttempt: (
    customId: string,
    durationMinutes?: number | null
  ) => void;
  startNewCustomAttempt: (
    customId: string,
    durationMinutes?: number | null
  ) => void;
  setCurrentIndex: (index: number) => void;
  selectObjectiveAnswer: (questionKey: string, option: OptionKey) => void;
  clearObjectiveAnswer: (questionKey: string) => void;
  toggleReviewMark: (questionKey: string) => void;
  removeQuestionData: (questionKey: string, nextTotalCount: number) => void;
  pauseAttempt: () => void;
  markTimeUp: () => void;
  completeAttempt: () => void;
  clearAttemptIfMatches: (customId: string, attemptId?: string) => void;
}

function getStorageKey(customId: string): string {
  return `${CUSTOM_ATTEMPT_PREFIX}${customId}`;
}

export function readPersistedCustomAttempt(
  customId: string
): PersistedCustomAttempt | null {
  try {
    const raw = window.localStorage.getItem(getStorageKey(customId));
    if (!raw) {
      return null;
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return null;
    }

    const candidate = parsed as Partial<PersistedCustomAttempt>;
    if (candidate.customId !== customId) {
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
          : `${customId}-${candidate.startedAt ?? Date.now()}`,
      customId,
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

function savePersistedCustomAttempt(attempt: PersistedCustomAttempt): void {
  try {
    window.localStorage.setItem(
      getStorageKey(attempt.customId),
      JSON.stringify(attempt)
    );
  } catch {
    return;
  }
}

function extractFields(state: CustomAttemptState): PersistedCustomAttempt {
  return {
    attemptId: state.attemptId,
    customId: state.customId ?? '',
    status: state.status,
    currentIndex: state.currentIndex,
    objectiveAnswers: state.objectiveAnswers,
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

export const useCustomAttemptStore = create<CustomAttemptState>((set, get) => ({
  attemptId: '',
  customId: null,
  status: 'not_started',
  currentIndex: 0,
  objectiveAnswers: {},
  markedForReview: {},
  startedAt: null,
  lastResumedAt: null,
  remainingMs: null,
  isTimeUp: false,
  isCompleted: false,
  completedAt: null,
  initCustomAttempt: (customId, durationMinutes) => {
    const hasDuration =
      durationMinutes !== null &&
      durationMinutes !== undefined &&
      durationMinutes > 0;
    const totalMs = hasDuration ? durationMinutes * 60_000 : null;
    const now = Date.now();

    const current = get();
    if (current.customId === customId && current.status !== 'paused') {
      return;
    }

    const stored = readPersistedCustomAttempt(customId);

    if (stored) {
      if (stored.isCompleted || stored.status === 'completed') {
        set(stored);
        return;
      }

      if (stored.status === 'paused') {
        const nextRemainingMs =
          stored.remainingMs !== null ? stored.remainingMs : totalMs;
        const isExpired = nextRemainingMs !== null && nextRemainingMs <= 0;

        const resumed: PersistedCustomAttempt = {
          ...stored,
          status: isExpired ? 'completed' : 'in_progress',
          lastResumedAt: hasDuration && !isExpired ? now : null,
          remainingMs: nextRemainingMs,
          isTimeUp: isExpired,
          isCompleted: isExpired,
          completedAt: isExpired ? now : null,
        };
        savePersistedCustomAttempt(resumed);
        set(resumed);
        return;
      }

      const effectiveRemaining =
        stored.remainingMs !== null
          ? computeCurrentRemainingMs(stored.remainingMs, stored.lastResumedAt)
          : totalMs;
      const isExpired = effectiveRemaining !== null && effectiveRemaining <= 0;

      const restored: PersistedCustomAttempt = {
        ...stored,
        status: isExpired ? 'completed' : 'in_progress',
        startedAt: stored.startedAt ?? now,
        lastResumedAt: hasDuration && !isExpired ? now : null,
        remainingMs: effectiveRemaining,
        isTimeUp: isExpired,
        isCompleted: isExpired,
        completedAt: isExpired ? now : null,
      };
      savePersistedCustomAttempt(restored);
      set(restored);
      return;
    }

    const initial: PersistedCustomAttempt = {
      attemptId: generateAttemptId(),
      customId,
      status: 'in_progress',
      currentIndex: 0,
      objectiveAnswers: {},
      markedForReview: {},
      startedAt: now,
      lastResumedAt: hasDuration ? now : null,
      remainingMs: totalMs,
      isTimeUp: false,
      isCompleted: false,
      completedAt: null,
    };
    savePersistedCustomAttempt(initial);
    set(initial);
  },
  startNewCustomAttempt: (customId, durationMinutes) => {
    const hasDuration =
      durationMinutes !== null &&
      durationMinutes !== undefined &&
      durationMinutes > 0;
    const totalMs = hasDuration ? durationMinutes * 60_000 : null;
    const now = Date.now();

    const fresh: PersistedCustomAttempt = {
      attemptId: generateAttemptId(),
      customId,
      status: 'in_progress',
      currentIndex: 0,
      objectiveAnswers: {},
      markedForReview: {},
      startedAt: now,
      lastResumedAt: hasDuration ? now : null,
      remainingMs: totalMs,
      isTimeUp: false,
      isCompleted: false,
      completedAt: null,
    };
    savePersistedCustomAttempt(fresh);
    set(fresh);
  },
  setCurrentIndex: (index) =>
    set((state) => {
      if (!state.customId) {
        return state;
      }
      savePersistedCustomAttempt({
        ...extractFields(state),
        currentIndex: index,
      });
      return { currentIndex: index };
    }),
  selectObjectiveAnswer: (questionKey, option) =>
    set((state) => {
      if (!state.customId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const objectiveAnswers = {
        ...state.objectiveAnswers,
        [questionKey]: option,
      };
      savePersistedCustomAttempt({
        ...extractFields(state),
        objectiveAnswers,
      });
      return { objectiveAnswers };
    }),
  clearObjectiveAnswer: (questionKey) =>
    set((state) => {
      if (!state.customId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const objectiveAnswers = { ...state.objectiveAnswers };
      delete objectiveAnswers[questionKey];
      savePersistedCustomAttempt({
        ...extractFields(state),
        objectiveAnswers,
      });
      return { objectiveAnswers };
    }),
  toggleReviewMark: (questionKey) =>
    set((state) => {
      if (!state.customId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const markedForReview = {
        ...state.markedForReview,
        [questionKey]: !state.markedForReview[questionKey],
      };
      savePersistedCustomAttempt({
        ...extractFields(state),
        markedForReview,
      });
      return { markedForReview };
    }),
  removeQuestionData: (questionKey, nextTotalCount) =>
    set((state) => {
      if (!state.customId || state.isTimeUp || state.isCompleted) {
        return state;
      }
      const objectiveAnswers = { ...state.objectiveAnswers };
      const markedForReview = { ...state.markedForReview };
      delete objectiveAnswers[questionKey];
      delete markedForReview[questionKey];

      const maxIndex = Math.max(0, nextTotalCount - 1);
      const currentIndex = Math.min(state.currentIndex, maxIndex);

      savePersistedCustomAttempt({
        ...extractFields(state),
        objectiveAnswers,
        markedForReview,
        currentIndex,
      });

      return { objectiveAnswers, markedForReview, currentIndex };
    }),
  pauseAttempt: () =>
    set((state) => {
      if (!state.customId || state.isCompleted || state.isTimeUp) {
        return state;
      }
      const frozenRemainingMs = computeCurrentRemainingMs(
        state.remainingMs,
        state.lastResumedAt
      );
      const pausedState: PersistedCustomAttempt = {
        ...extractFields(state),
        status: 'paused',
        remainingMs: frozenRemainingMs,
        lastResumedAt: null,
      };
      savePersistedCustomAttempt(pausedState);
      return {
        status: 'paused',
        remainingMs: frozenRemainingMs,
        lastResumedAt: null,
      };
    }),
  markTimeUp: () =>
    set((state) => {
      if (!state.customId || (state.isTimeUp && state.isCompleted)) {
        return state;
      }
      const completedAt = state.completedAt ?? Date.now();
      savePersistedCustomAttempt({
        ...extractFields(state),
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
      if (!state.customId || state.isCompleted) {
        return state;
      }
      const completedAt = Date.now();
      const remainingMs = computeCurrentRemainingMs(
        state.remainingMs,
        state.lastResumedAt
      );
      savePersistedCustomAttempt({
        ...extractFields(state),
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
  clearAttemptIfMatches: (customId, attemptId) => {
    const stored = readPersistedCustomAttempt(customId);
    if (stored && (!attemptId || stored.attemptId === attemptId)) {
      try {
        window.localStorage.removeItem(getStorageKey(customId));
      } catch {
        return;
      }
    }

    set((state) => {
      if (
        state.customId !== customId ||
        (attemptId && state.attemptId !== attemptId)
      ) {
        return state;
      }
      return {
        attemptId: '',
        customId: null,
        status: 'not_started',
        currentIndex: 0,
        objectiveAnswers: {},
        markedForReview: {},
        startedAt: null,
        lastResumedAt: null,
        remainingMs: null,
        isTimeUp: false,
        isCompleted: false,
        completedAt: null,
      };
    });
  },
}));
