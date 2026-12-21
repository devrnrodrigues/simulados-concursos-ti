import { create } from 'zustand';

export type StudyContentsTab =
  | 'pre_edital'
  | 'pcctae_e_sistemas'
  | 'all_exams'
  | 'compare'
  | 'duties';

export interface StudyContentsUiSnapshot {
  activeTab: StudyContentsTab;
  searchQuery: string;
  selectedBoard: string;
  selectedLevel: string;
  compareLeftId: string;
  compareRightId: string;
  expandedSections: Record<string, boolean>;
  ignoreEventualInProgress: boolean;
  includePostEditalInCompare: boolean;
}

const STUDY_CONTENTS_UI_STORAGE_KEY = 'simulados-ti:study-contents-ui';

const DEFAULT_STUDY_CONTENTS_UI: StudyContentsUiSnapshot = {
  activeTab: 'pcctae_e_sistemas',
  searchQuery: '',
  selectedBoard: 'all',
  selectedLevel: 'all',
  compareLeftId: '',
  compareRightId: 'pre_edital',
  expandedSections: {},
  ignoreEventualInProgress: true,
  includePostEditalInCompare: false,
};

function sanitizeTab(value: unknown): StudyContentsTab {
  if (
    value === 'pre_edital' ||
    value === 'pcctae_e_sistemas' ||
    value === 'all_exams' ||
    value === 'compare' ||
    value === 'duties'
  ) {
    return value;
  }
  return DEFAULT_STUDY_CONTENTS_UI.activeTab;
}

function sanitizeExpandedSections(value: unknown): Record<string, boolean> {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) {
    return {};
  }

  const sanitized: Record<string, boolean> = {};
  for (const [key, val] of Object.entries(value)) {
    if (typeof val === 'boolean') {
      sanitized[key] = val;
    }
  }
  return sanitized;
}

function readPersistedStudyContentsUi(): StudyContentsUiSnapshot {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_STUDY_CONTENTS_UI };
  }

  try {
    const raw = window.localStorage.getItem(STUDY_CONTENTS_UI_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_STUDY_CONTENTS_UI };
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { ...DEFAULT_STUDY_CONTENTS_UI };
    }

    const candidate = parsed as Partial<StudyContentsUiSnapshot>;
    return {
      activeTab: sanitizeTab(candidate.activeTab),
      searchQuery:
        typeof candidate.searchQuery === 'string'
          ? candidate.searchQuery
          : DEFAULT_STUDY_CONTENTS_UI.searchQuery,
      selectedBoard:
        typeof candidate.selectedBoard === 'string'
          ? candidate.selectedBoard
          : DEFAULT_STUDY_CONTENTS_UI.selectedBoard,
      selectedLevel:
        typeof candidate.selectedLevel === 'string'
          ? candidate.selectedLevel
          : DEFAULT_STUDY_CONTENTS_UI.selectedLevel,
      compareLeftId:
        typeof candidate.compareLeftId === 'string'
          ? candidate.compareLeftId
          : DEFAULT_STUDY_CONTENTS_UI.compareLeftId,
      compareRightId:
        typeof candidate.compareRightId === 'string'
          ? candidate.compareRightId
          : DEFAULT_STUDY_CONTENTS_UI.compareRightId,
      expandedSections: sanitizeExpandedSections(candidate.expandedSections),
      ignoreEventualInProgress:
        typeof candidate.ignoreEventualInProgress === 'boolean'
          ? candidate.ignoreEventualInProgress
          : DEFAULT_STUDY_CONTENTS_UI.ignoreEventualInProgress,
      includePostEditalInCompare:
        typeof candidate.includePostEditalInCompare === 'boolean'
          ? candidate.includePostEditalInCompare
          : DEFAULT_STUDY_CONTENTS_UI.includePostEditalInCompare,
    };
  } catch {
    return { ...DEFAULT_STUDY_CONTENTS_UI };
  }
}

function savePersistedStudyContentsUi(snapshot: StudyContentsUiSnapshot): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      STUDY_CONTENTS_UI_STORAGE_KEY,
      JSON.stringify(snapshot)
    );
  } catch {
    return;
  }
}

interface StudyContentsUiState extends StudyContentsUiSnapshot {
  setActiveTab: (activeTab: StudyContentsTab) => void;
  setSearchQuery: (searchQuery: string) => void;
  setSelectedBoard: (selectedBoard: string) => void;
  setSelectedLevel: (selectedLevel: string) => void;
  setCompareLeftId: (compareLeftId: string) => void;
  setCompareRightId: (compareRightId: string) => void;
  setExpandedSection: (key: string, isOpen: boolean) => void;
  setIgnoreEventualInProgress: (ignoreEventualInProgress: boolean) => void;
  setIncludePostEditalInCompare: (includePostEditalInCompare: boolean) => void;
}

function extractSnapshot(
  state: StudyContentsUiState
): StudyContentsUiSnapshot {
  return {
    activeTab: state.activeTab,
    searchQuery: state.searchQuery,
    selectedBoard: state.selectedBoard,
    selectedLevel: state.selectedLevel,
    compareLeftId: state.compareLeftId,
    compareRightId: state.compareRightId,
    expandedSections: state.expandedSections,
    ignoreEventualInProgress: state.ignoreEventualInProgress,
    includePostEditalInCompare: state.includePostEditalInCompare,
  };
}

const initialState = readPersistedStudyContentsUi();

export const useStudyContentsUiStore = create<StudyContentsUiState>(
  (set, get) => {
    const update = (patch: Partial<StudyContentsUiSnapshot>) => {
      const next = { ...extractSnapshot(get()), ...patch };
      savePersistedStudyContentsUi(next);
      set(patch);
    };

    return {
      ...initialState,
      setActiveTab: (activeTab) => update({ activeTab }),
      setSearchQuery: (searchQuery) => update({ searchQuery }),
      setSelectedBoard: (selectedBoard) => update({ selectedBoard }),
      setSelectedLevel: (selectedLevel) => update({ selectedLevel }),
      setCompareLeftId: (compareLeftId) => update({ compareLeftId }),
      setCompareRightId: (compareRightId) => update({ compareRightId }),
      setExpandedSection: (key, isOpen) => {
        const current = get().expandedSections;
        if (current[key] === isOpen) {
          return;
        }
        update({
          expandedSections: {
            ...current,
            [key]: isOpen,
          },
        });
      },
      setIgnoreEventualInProgress: (ignoreEventualInProgress) =>
        update({ ignoreEventualInProgress }),
      setIncludePostEditalInCompare: (includePostEditalInCompare) =>
        update({ includePostEditalInCompare }),
    };
  }
);
