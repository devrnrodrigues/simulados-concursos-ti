import { create } from 'zustand';

export type ExamFormatFilter = 'all' | 'with_discursive' | 'objective_only';

export interface ExamFilters {
  searchQuery: string;
  selectedBoard: string;
  selectedInstitution: string;
  selectedLevel: string;
  selectedYear: string;
  selectedFormat: ExamFormatFilter;
}

const EXAM_FILTERS_STORAGE_KEY = 'simulados-ti:exam-filters';

const DEFAULT_EXAM_FILTERS: ExamFilters = {
  searchQuery: '',
  selectedBoard: 'all',
  selectedInstitution: 'all',
  selectedLevel: 'all',
  selectedYear: 'all',
  selectedFormat: 'all',
};

function sanitizeStringFilter(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback;
}

function sanitizeFormatFilter(value: unknown): ExamFormatFilter {
  if (
    value === 'all' ||
    value === 'with_discursive' ||
    value === 'objective_only'
  ) {
    return value;
  }
  return DEFAULT_EXAM_FILTERS.selectedFormat;
}

function readPersistedExamFilters(): ExamFilters {
  if (typeof window === 'undefined') {
    return DEFAULT_EXAM_FILTERS;
  }

  try {
    const raw = window.localStorage.getItem(EXAM_FILTERS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_EXAM_FILTERS;
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_EXAM_FILTERS;
    }

    const candidate = parsed as Partial<ExamFilters>;

    return {
      searchQuery: sanitizeStringFilter(
        candidate.searchQuery,
        DEFAULT_EXAM_FILTERS.searchQuery
      ),
      selectedBoard: sanitizeStringFilter(
        candidate.selectedBoard,
        DEFAULT_EXAM_FILTERS.selectedBoard
      ),
      selectedInstitution: sanitizeStringFilter(
        candidate.selectedInstitution,
        DEFAULT_EXAM_FILTERS.selectedInstitution
      ),
      selectedLevel: sanitizeStringFilter(
        candidate.selectedLevel,
        DEFAULT_EXAM_FILTERS.selectedLevel
      ),
      selectedYear: sanitizeStringFilter(
        candidate.selectedYear,
        DEFAULT_EXAM_FILTERS.selectedYear
      ),
      selectedFormat: sanitizeFormatFilter(candidate.selectedFormat),
    };
  } catch {
    return DEFAULT_EXAM_FILTERS;
  }
}

function savePersistedExamFilters(filters: ExamFilters): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      EXAM_FILTERS_STORAGE_KEY,
      JSON.stringify(filters)
    );
  } catch {
    return;
  }
}

interface ExamFiltersState extends ExamFilters {
  setSearchQuery: (searchQuery: string) => void;
  setSelectedBoard: (selectedBoard: string) => void;
  setSelectedInstitution: (selectedInstitution: string) => void;
  setSelectedLevel: (selectedLevel: string) => void;
  setSelectedYear: (selectedYear: string) => void;
  setSelectedFormat: (selectedFormat: ExamFormatFilter) => void;
  resetFilters: () => void;
}

const initialFilters = readPersistedExamFilters();

function extractFilters(state: ExamFiltersState): ExamFilters {
  return {
    searchQuery: state.searchQuery,
    selectedBoard: state.selectedBoard,
    selectedInstitution: state.selectedInstitution,
    selectedLevel: state.selectedLevel,
    selectedYear: state.selectedYear,
    selectedFormat: state.selectedFormat,
  };
}

export const useExamFiltersStore = create<ExamFiltersState>((set, get) => {
  const updateFilter = (patch: Partial<ExamFilters>) => {
    const next: ExamFilters = { ...extractFilters(get()), ...patch };
    savePersistedExamFilters(next);
    set(patch);
  };

  return {
    ...initialFilters,
    setSearchQuery: (searchQuery) => updateFilter({ searchQuery }),
    setSelectedBoard: (selectedBoard) => updateFilter({ selectedBoard }),
    setSelectedInstitution: (selectedInstitution) =>
      updateFilter({ selectedInstitution }),
    setSelectedLevel: (selectedLevel) => updateFilter({ selectedLevel }),
    setSelectedYear: (selectedYear) => updateFilter({ selectedYear }),
    setSelectedFormat: (selectedFormat) => updateFilter({ selectedFormat }),
    resetFilters: () => {
      savePersistedExamFilters(DEFAULT_EXAM_FILTERS);
      set({ ...DEFAULT_EXAM_FILTERS });
    },
  };
});
