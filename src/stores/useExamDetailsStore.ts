import { create } from 'zustand';
import {
  fetchExamDetails,
  type ExamDetailsPayload,
} from '../services/examDetailsService';

interface ExamDetailsState {
  currentExamId: string | null;
  details: ExamDetailsPayload | null;
  isLoading: boolean;
  error: string | null;
  loadExamDetails: (
    examId: string,
    catalogPath?: string,
    force?: boolean
  ) => Promise<void>;
}

export const useExamDetailsStore = create<ExamDetailsState>((set, get) => ({
  currentExamId: null,
  details: null,
  isLoading: false,
  error: null,
  loadExamDetails: async (examId, catalogPath, force = false) => {
    const { currentExamId, details, isLoading } = get();
    if (isLoading && currentExamId === examId) {
      return;
    }

    if (!force && currentExamId === examId && details !== null) {
      return;
    }

    set({
      currentExamId: examId,
      details: null,
      isLoading: true,
      error: null,
    });

    try {
      const payload = await fetchExamDetails(examId, catalogPath);
      set({
        details: payload,
        isLoading: false,
        error: null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro desconhecido ao carregar os detalhes da prova.';
      set({
        details: null,
        isLoading: false,
        error: message,
      });
    }
  },
}));
