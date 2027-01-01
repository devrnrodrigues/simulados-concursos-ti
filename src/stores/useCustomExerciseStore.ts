import { create } from 'zustand';
import type {
  CustomExerciseAttemptSummary,
  CustomExerciseQuestion,
  CustomExerciseSession,
  CustomExerciseSessionConfig,
  CustomExerciseSet,
} from '../types/customExercise';
import { remapShuffledOptions } from '../utils/customExerciseParser';
import {
  loadCustomExerciseState,
  saveCustomExerciseState,
} from '../utils/customExerciseStorage';

interface CustomExerciseStore {
  sets: CustomExerciseSet[];
  activeSession: CustomExerciseSession | null;
  history: CustomExerciseAttemptSummary[];
  addSet: (set: CustomExerciseSet) => void;
  deleteSet: (setId: string) => void;
  startSession: (setId: string, config: CustomExerciseSessionConfig) => CustomExerciseSession | null;
  setAnswer: (questionId: string, answerKey: string | null) => void;
  toggleFlag: (questionId: string) => void;
  setCurrentIndex: (index: number) => void;
  setElapsedSeconds: (seconds: number) => void;
  finishSession: () => CustomExerciseSession | null;
  discardActiveSession: () => void;
  deleteHistoryItem: (attemptId: string) => void;
  clearHistory: () => void;
}

function shuffleArray<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

function createAttemptId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `custom-attempt-${crypto.randomUUID()}`;
  }
  return `custom-attempt-${Date.now()}-${Math.random().toString(36).slice(2, 10)}`;
}

function persist(
  sets: CustomExerciseSet[],
  activeSession: CustomExerciseSession | null,
  history: CustomExerciseAttemptSummary[]
) {
  saveCustomExerciseState({ sets, activeSession, history });
}

const initialState = loadCustomExerciseState();

export const useCustomExerciseStore = create<CustomExerciseStore>((set, get) => ({
  sets: initialState.sets,
  activeSession: initialState.activeSession,
  history: initialState.history,

  addSet: (newSet) => {
    const sets = [newSet, ...get().sets];
    const { activeSession, history } = get();
    set({ sets });
    persist(sets, activeSession, history);
  },

  deleteSet: (setId) => {
    const sets = get().sets.filter((item) => item.id !== setId);
    const currentActive = get().activeSession;
    const activeSession =
      currentActive && currentActive.setId === setId ? null : currentActive;
    const { history } = get();
    set({ sets, activeSession });
    persist(sets, activeSession, history);
  },

  startSession: (setId, config) => {
    const targetSet = get().sets.find((item) => item.id === setId);
    if (!targetSet || targetSet.questions.length === 0) {
      return null;
    }

    const orderedQuestions: CustomExerciseQuestion[] = config.shuffleQuestions
      ? shuffleArray(targetSet.questions)
      : [...targetSet.questions];

    const safeCount = Math.max(
      1,
      Math.min(config.questionCount, orderedQuestions.length)
    );
    const sliced = orderedQuestions.slice(0, safeCount);
    const preparedQuestions = config.shuffleOptions
      ? sliced.map((question) => remapShuffledOptions(question))
      : sliced.map((question) => ({
          ...question,
          options: question.options.map((option) => ({ ...option })),
        }));

    const session: CustomExerciseSession = {
      id: createAttemptId(),
      setId: targetSet.id,
      setTitle: targetSet.title,
      config: {
        ...config,
        questionCount: safeCount,
      },
      questions: preparedQuestions,
      answers: {},
      flaggedIds: [],
      currentIndex: 0,
      startedAt: new Date().toISOString(),
      elapsedSeconds: 0,
      status: 'in_progress',
    };

    const { sets, history } = get();
    set({ activeSession: session });
    persist(sets, session, history);
    return session;
  },

  setAnswer: (questionId, answerKey) => {
    const current = get().activeSession;
    if (!current || current.status !== 'in_progress') {
      return;
    }

    const answers = { ...current.answers };
    if (answerKey === null) {
      delete answers[questionId];
    } else {
      answers[questionId] = answerKey;
    }

    const updated: CustomExerciseSession = {
      ...current,
      answers,
    };
    const { sets, history } = get();
    set({ activeSession: updated });
    persist(sets, updated, history);
  },

  toggleFlag: (questionId) => {
    const current = get().activeSession;
    if (!current || current.status !== 'in_progress') {
      return;
    }

    const exists = current.flaggedIds.includes(questionId);
    const flaggedIds = exists
      ? current.flaggedIds.filter((id) => id !== questionId)
      : [...current.flaggedIds, questionId];

    const updated: CustomExerciseSession = {
      ...current,
      flaggedIds,
    };
    const { sets, history } = get();
    set({ activeSession: updated });
    persist(sets, updated, history);
  },

  setCurrentIndex: (index) => {
    const current = get().activeSession;
    if (!current || current.status !== 'in_progress') {
      return;
    }

    const clamped = Math.max(0, Math.min(index, current.questions.length - 1));
    if (clamped === current.currentIndex) {
      return;
    }

    const updated: CustomExerciseSession = {
      ...current,
      currentIndex: clamped,
    };
    const { sets, history } = get();
    set({ activeSession: updated });
    persist(sets, updated, history);
  },

  setElapsedSeconds: (seconds) => {
    const current = get().activeSession;
    if (!current || current.status !== 'in_progress') {
      return;
    }

    const updated: CustomExerciseSession = {
      ...current,
      elapsedSeconds: Math.max(0, Math.floor(seconds)),
    };
    const { sets, history } = get();
    set({ activeSession: updated });
    persist(sets, updated, history);
  },

  finishSession: () => {
    const current = get().activeSession;
    if (!current) {
      return null;
    }
    if (current.status === 'completed') {
      return current;
    }

    let correctCount = 0;
    let wrongCount = 0;
    let blankCount = 0;

    for (const question of current.questions) {
      const selected = current.answers[question.id];
      if (!selected) {
        blankCount += 1;
      } else if (selected === question.correctAnswer) {
        correctCount += 1;
      } else {
        wrongCount += 1;
      }
    }

    const totalQuestions = current.questions.length;
    const answeredQuestions = correctCount + wrongCount;
    const percentage =
      answeredQuestions > 0
        ? Math.round((correctCount / answeredQuestions) * 100)
        : 0;
    const completedAt = new Date().toISOString();

    const completedSession: CustomExerciseSession = {
      ...current,
      status: 'completed',
      completedAt,
    };

    const summary: CustomExerciseAttemptSummary = {
      id: completedSession.id,
      setId: completedSession.setId,
      setTitle: completedSession.setTitle,
      completedAt,
      totalQuestions,
      correctCount,
      wrongCount,
      blankCount,
      percentage,
      elapsedSeconds: completedSession.elapsedSeconds,
      timeLimitMinutes: completedSession.config.timeLimitMinutes,
    };

    const history = [summary, ...get().history].slice(0, 50);
    const { sets } = get();
    set({ activeSession: completedSession, history });
    persist(sets, completedSession, history);
    return completedSession;
  },

  discardActiveSession: () => {
    const { sets, history } = get();
    set({ activeSession: null });
    persist(sets, null, history);
  },

  deleteHistoryItem: (attemptId) => {
    const history = get().history.filter((item) => item.id !== attemptId);
    const { sets, activeSession } = get();
    set({ history });
    persist(sets, activeSession, history);
  },

  clearHistory: () => {
    const { sets, activeSession } = get();
    set({ history: [] });
    persist(sets, activeSession, []);
  },
}));
