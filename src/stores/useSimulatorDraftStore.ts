import { create } from 'zustand';
import type { CustomSimulatorFilters } from '../types/customSimulator';

export type ReviewFilterOption =
  | 'unanswered'
  | 'incorrect'
  | 'correct'
  | 'annulled';

export type ExamEducationLevelFilter = 'all' | 'Nível Superior' | 'Nível Médio';

export interface SimulatorDraftSnapshot {
  selectedExamIds: string[] | null;
  educationLevel: ExamEducationLevelFilter;
  filters: CustomSimulatorFilters;
  reviewFilter: ReviewFilterOption[];
  title: string;
  requestedCount: number | null;
  subjectCounts: Record<string, number>;
  topicCounts: Record<string, number>;
  durationInput: string | null;
}

const SIMULATOR_DRAFT_STORAGE_KEY = 'simulados-ti:simulator-draft';

const DEFAULT_FILTERS: CustomSimulatorFilters = {
  boards: [],
  subjects: [],
  topics: [],
  subtopics: [],
  difficulties: [],
};

const DEFAULT_REVIEW_FILTER: ReviewFilterOption[] = ['unanswered', 'incorrect'];

const DEFAULT_DRAFT: SimulatorDraftSnapshot = {
  selectedExamIds: null,
  educationLevel: 'all',
  filters: DEFAULT_FILTERS,
  reviewFilter: DEFAULT_REVIEW_FILTER,
  title: '',
  requestedCount: null,
  subjectCounts: {},
  topicCounts: {},
  durationInput: null,
};

function sanitizeStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) {
    return [];
  }
  return value.filter((item): item is string => typeof item === 'string');
}

function sanitizeReviewFilter(value: unknown): ReviewFilterOption[] {
  if (!Array.isArray(value)) {
    return [...DEFAULT_REVIEW_FILTER];
  }
  return value.filter(
    (item): item is ReviewFilterOption =>
      item === 'unanswered' ||
      item === 'incorrect' ||
      item === 'correct' ||
      item === 'annulled'
  );
}

function sanitizeEducationLevel(value: unknown): ExamEducationLevelFilter {
  if (value === 'Nível Superior' || value === 'Nível Médio') {
    return value;
  }
  return 'all';
}

function sanitizeFilters(value: unknown): CustomSimulatorFilters {
  if (typeof value !== 'object' || value === null) {
    return { ...DEFAULT_FILTERS };
  }
  const candidate = value as Partial<CustomSimulatorFilters>;
  return {
    boards: sanitizeStringArray(candidate.boards),
    subjects: sanitizeStringArray(candidate.subjects),
    topics: sanitizeStringArray(candidate.topics),
    subtopics: sanitizeStringArray(candidate.subtopics),
    difficulties: sanitizeStringArray(candidate.difficulties),
  };
}

function sanitizeCounts(value: unknown): Record<string, number> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }
  const sanitized: Record<string, number> = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === 'number' && Number.isFinite(val) && val >= 0) {
      sanitized[key] = val;
    }
  }
  return sanitized;
}

function readPersistedDraft(): SimulatorDraftSnapshot {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_DRAFT };
  }

  try {
    const raw = window.localStorage.getItem(SIMULATOR_DRAFT_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_DRAFT };
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { ...DEFAULT_DRAFT };
    }

    const candidate = parsed as Partial<SimulatorDraftSnapshot>;
    return {
      selectedExamIds: Array.isArray(candidate.selectedExamIds)
        ? sanitizeStringArray(candidate.selectedExamIds)
        : null,
      educationLevel: sanitizeEducationLevel(candidate.educationLevel),
      filters: sanitizeFilters(candidate.filters),
      reviewFilter: sanitizeReviewFilter(candidate.reviewFilter),
      title: typeof candidate.title === 'string' ? candidate.title : '',
      requestedCount:
        typeof candidate.requestedCount === 'number' &&
        Number.isFinite(candidate.requestedCount) &&
        candidate.requestedCount >= 1
          ? candidate.requestedCount
          : null,
      subjectCounts: sanitizeCounts(candidate.subjectCounts),
      topicCounts: sanitizeCounts(candidate.topicCounts),
      durationInput:
        typeof candidate.durationInput === 'string'
          ? candidate.durationInput
          : null,
    };
  } catch {
    return { ...DEFAULT_DRAFT };
  }
}

function savePersistedDraft(snapshot: SimulatorDraftSnapshot): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      SIMULATOR_DRAFT_STORAGE_KEY,
      JSON.stringify(snapshot)
    );
  } catch {
    return;
  }
}

type Updater<T> = T | ((prev: T) => T);

interface SimulatorDraftState extends SimulatorDraftSnapshot {
  setSelectedExamIds: (updater: Updater<string[] | null>) => void;
  setEducationLevel: (level: ExamEducationLevelFilter) => void;
  setFilters: (updater: Updater<CustomSimulatorFilters>) => void;
  setReviewFilter: (updater: Updater<ReviewFilterOption[]>) => void;
  setTitle: (title: string) => void;
  setRequestedCount: (count: number) => void;
  setSubjectCounts: (updater: Updater<Record<string, number>>) => void;
  setTopicCounts: (updater: Updater<Record<string, number>>) => void;
  setDurationInput: (durationInput: string) => void;
}

function extractDraft(state: SimulatorDraftState): SimulatorDraftSnapshot {
  return {
    selectedExamIds: state.selectedExamIds,
    educationLevel: state.educationLevel,
    filters: state.filters,
    reviewFilter: state.reviewFilter,
    title: state.title,
    requestedCount: state.requestedCount,
    subjectCounts: state.subjectCounts,
    topicCounts: state.topicCounts,
    durationInput: state.durationInput,
  };
}

const initialDraft = readPersistedDraft();

export const useSimulatorDraftStore = create<SimulatorDraftState>((set, get) => {
  const update = (patch: Partial<SimulatorDraftSnapshot>) => {
    const next = { ...extractDraft(get()), ...patch };
    savePersistedDraft(next);
    set(patch);
  };

  return {
    ...initialDraft,
    setSelectedExamIds: (updater) => {
      const prev = get().selectedExamIds;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      update({ selectedExamIds: next });
    },
    setEducationLevel: (educationLevel) => update({ educationLevel }),
    setFilters: (updater) => {
      const prev = get().filters;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      update({ filters: next });
    },
    setReviewFilter: (updater) => {
      const prev = get().reviewFilter;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      update({ reviewFilter: next });
    },
    setTitle: (title) => update({ title }),
    setRequestedCount: (requestedCount) => update({ requestedCount }),
    setSubjectCounts: (updater) => {
      const prev = get().subjectCounts;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      update({ subjectCounts: next });
    },
    setTopicCounts: (updater) => {
      const prev = get().topicCounts;
      const next = typeof updater === 'function' ? updater(prev) : updater;
      update({ topicCounts: next });
    },
    setDurationInput: (durationInput) => update({ durationInput }),
  };
});
