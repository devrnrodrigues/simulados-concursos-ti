import { create } from 'zustand';
import type { SimulatorViewMode } from '../hooks/useSimulatorSession';

export type PersistentSectionId =
  | 'exams'
  | 'contents'
  | 'simulator'
  | 'performance';

const SECTION_ROUTES_STORAGE_KEY = 'simulados-ti:section-routes';
const SCROLL_POSITIONS_STORAGE_KEY = 'simulados-ti:scroll-positions';
const RESULT_FILTERS_STORAGE_KEY = 'simulados-ti:result-filters';
const SIMULATOR_VIEW_MODE_STORAGE_KEY = 'simulados-ti:simulator-view-mode';

const DEFAULT_SECTION_ROUTES: Record<PersistentSectionId, string> = {
  exams: '/provas',
  contents: '/conteudos',
  simulator: '/simulado',
  performance: '/desempenho',
};

export function getSectionForPathname(
  pathname: string
): PersistentSectionId | null {
  if (pathname.startsWith('/provas')) {
    return 'exams';
  }
  if (pathname.startsWith('/conteudos')) {
    return 'contents';
  }
  if (pathname.startsWith('/simulado')) {
    return 'simulator';
  }
  if (pathname.startsWith('/desempenho') || pathname.startsWith('/resultado')) {
    return 'performance';
  }
  return null;
}

function readPersistedSectionRoutes(): Record<PersistentSectionId, string> {
  if (typeof window === 'undefined') {
    return { ...DEFAULT_SECTION_ROUTES };
  }

  try {
    const raw = window.localStorage.getItem(SECTION_ROUTES_STORAGE_KEY);
    if (!raw) {
      return { ...DEFAULT_SECTION_ROUTES };
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return { ...DEFAULT_SECTION_ROUTES };
    }

    const candidate = parsed as Partial<Record<PersistentSectionId, unknown>>;
    return {
      exams:
        typeof candidate.exams === 'string' &&
        candidate.exams.startsWith('/provas')
          ? candidate.exams
          : DEFAULT_SECTION_ROUTES.exams,
      contents:
        typeof candidate.contents === 'string' &&
        candidate.contents.startsWith('/conteudos')
          ? candidate.contents
          : DEFAULT_SECTION_ROUTES.contents,
      simulator:
        typeof candidate.simulator === 'string' &&
        candidate.simulator.startsWith('/simulado')
          ? candidate.simulator
          : DEFAULT_SECTION_ROUTES.simulator,
      performance:
        typeof candidate.performance === 'string' &&
        (candidate.performance.startsWith('/desempenho') ||
          candidate.performance.startsWith('/resultado'))
          ? candidate.performance
          : DEFAULT_SECTION_ROUTES.performance,
    };
  } catch {
    return { ...DEFAULT_SECTION_ROUTES };
  }
}

function savePersistedSectionRoutes(
  routes: Record<PersistentSectionId, string>
): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(
      SECTION_ROUTES_STORAGE_KEY,
      JSON.stringify(routes)
    );
  } catch {
    return;
  }
}

function readSessionMap<T>(key: string): Record<string, T> {
  if (typeof window === 'undefined') {
    return {};
  }

  try {
    const raw = window.sessionStorage.getItem(key);
    if (!raw) {
      return {};
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
      return {};
    }

    return parsed as Record<string, T>;
  } catch {
    return {};
  }
}

function saveSessionMap<T>(key: string, data: Record<string, T>): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.sessionStorage.setItem(key, JSON.stringify(data));
  } catch {
    return;
  }
}

function readPersistedViewMode(): SimulatorViewMode {
  if (typeof window === 'undefined') {
    return 'single';
  }

  try {
    const raw = window.localStorage.getItem(SIMULATOR_VIEW_MODE_STORAGE_KEY);
    return raw === 'list' ? 'list' : 'single';
  } catch {
    return 'single';
  }
}

function savePersistedViewMode(mode: SimulatorViewMode): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(SIMULATOR_VIEW_MODE_STORAGE_KEY, mode);
  } catch {
    return;
  }
}

interface SectionPersistenceState {
  lastRoutes: Record<PersistentSectionId, string>;
  scrollPositions: Record<string, number>;
  resultFilters: Record<string, string>;
  simulatorViewMode: SimulatorViewMode;
  setLastRoute: (section: PersistentSectionId, route: string) => void;
  setScrollPosition: (routeKey: string, scrollY: number) => void;
  setResultFilter: (routeKey: string, filter: string) => void;
  setSimulatorViewMode: (mode: SimulatorViewMode) => void;
}

export const useSectionPersistenceStore = create<SectionPersistenceState>(
  (set, get) => ({
    lastRoutes: readPersistedSectionRoutes(),
    scrollPositions: readSessionMap<number>(SCROLL_POSITIONS_STORAGE_KEY),
    resultFilters: readSessionMap<string>(RESULT_FILTERS_STORAGE_KEY),
    simulatorViewMode: readPersistedViewMode(),
    setLastRoute: (section, route) => {
      const current = get().lastRoutes;
      if (current[section] === route) {
        return;
      }
      const next = { ...current, [section]: route };
      savePersistedSectionRoutes(next);
      set({ lastRoutes: next });
    },
    setScrollPosition: (routeKey, scrollY) => {
      const current = get().scrollPositions;
      const normalizedY = Math.max(0, Math.round(scrollY));
      if (current[routeKey] === normalizedY) {
        return;
      }
      const next = { ...current, [routeKey]: normalizedY };
      saveSessionMap(SCROLL_POSITIONS_STORAGE_KEY, next);
      set({ scrollPositions: next });
    },
    setResultFilter: (routeKey, filter) => {
      const current = get().resultFilters;
      if (current[routeKey] === filter) {
        return;
      }
      const next = { ...current, [routeKey]: filter };
      saveSessionMap(RESULT_FILTERS_STORAGE_KEY, next);
      set({ resultFilters: next });
    },
    setSimulatorViewMode: (mode) => {
      savePersistedViewMode(mode);
      set({ simulatorViewMode: mode });
    },
  })
);
