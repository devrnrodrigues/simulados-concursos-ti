import { create } from 'zustand';
import { fetchExamCatalog } from '../services/examCatalogService';
import type { ExamIndexItem } from '../types/exam';

interface ExamCatalogState {
  exams: ExamIndexItem[];
  updatedAt: string | null;
  isLoading: boolean;
  error: string | null;
  hasLoaded: boolean;
  loadExamCatalog: (force?: boolean) => Promise<void>;
}

export const useExamCatalogStore = create<ExamCatalogState>((set, get) => ({
  exams: [],
  updatedAt: null,
  isLoading: false,
  error: null,
  hasLoaded: false,
  loadExamCatalog: async (force = false) => {
    const { isLoading, hasLoaded } = get();
    if (isLoading || (hasLoaded && !force)) {
      return;
    }

    set({ isLoading: true, error: null });

    try {
      const catalog = await fetchExamCatalog();
      set({
        exams: catalog.exams,
        updatedAt: catalog.updatedAt,
        isLoading: false,
        hasLoaded: true,
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro desconhecido ao carregar o catálogo de provas.';
      set({
        isLoading: false,
        error: message,
      });
    }
  },
}));
