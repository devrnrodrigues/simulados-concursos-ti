import { create } from 'zustand';
import {
  fetchExamQuestions,
  type QuestionFileLoadResult,
} from '../services/examQuestionsService';
import type {
  DiscursiveQuestion,
  ExamMetadata,
  ObjectiveQuestion,
  SharedContext,
} from '../types/exam';

interface ExamQuestionsState {
  examId: string | null;
  metadata: ExamMetadata | null;
  objectiveQuestions: ObjectiveQuestion[];
  discursiveQuestions: DiscursiveQuestion[];
  sharedContexts: SharedContext[];
  objectiveFileResult: QuestionFileLoadResult<ObjectiveQuestion> | null;
  discursiveFileResult: QuestionFileLoadResult<DiscursiveQuestion> | null;
  isLoading: boolean;
  error: string | null;
  loadExamQuestions: (
    metadata: ExamMetadata,
    basePath?: string,
    force?: boolean
  ) => Promise<void>;
  clearExamQuestions: () => void;
}

export const useExamQuestionsStore = create<ExamQuestionsState>((set, get) => ({
  examId: null,
  metadata: null,
  objectiveQuestions: [],
  discursiveQuestions: [],
  sharedContexts: [],
  objectiveFileResult: null,
  discursiveFileResult: null,
  isLoading: false,
  error: null,
  loadExamQuestions: async (metadata, basePath, force = false) => {
    const { examId, isLoading, objectiveFileResult, discursiveFileResult } =
      get();

    if (isLoading && examId === metadata.id) {
      return;
    }

    const alreadyLoaded =
      examId === metadata.id &&
      (objectiveFileResult !== null || discursiveFileResult !== null);

    if (!force && alreadyLoaded) {
      return;
    }

    set({
      examId: metadata.id,
      metadata,
      isLoading: true,
      error: null,
    });

    try {
      const payload = await fetchExamQuestions(metadata, basePath);
      const errors = [
        payload.objective.error,
        payload.discursive.error,
      ].filter((msg): msg is string => Boolean(msg));

      set({
        examId: payload.examId,
        metadata,
        objectiveQuestions: payload.objective.questions,
        discursiveQuestions: payload.discursive.questions,
        sharedContexts: payload.sharedContexts,
        objectiveFileResult: payload.objective,
        discursiveFileResult: payload.discursive,
        isLoading: false,
        error: errors.length > 0 ? errors.join(' ') : null,
      });
    } catch (err) {
      const message =
        err instanceof Error
          ? err.message
          : 'Erro desconhecido ao carregar as questões da prova.';
      set({
        objectiveQuestions: [],
        discursiveQuestions: [],
        sharedContexts: [],
        objectiveFileResult: null,
        discursiveFileResult: null,
        isLoading: false,
        error: message,
      });
    }
  },
  clearExamQuestions: () =>
    set({
      examId: null,
      metadata: null,
      objectiveQuestions: [],
      discursiveQuestions: [],
      sharedContexts: [],
      objectiveFileResult: null,
      discursiveFileResult: null,
      isLoading: false,
      error: null,
    }),
}));
