import type {
  ExamMetadata,
  ObjectiveQuestion,
  OptionKey,
  SharedContext,
} from './exam';

export interface CustomSimulatorFilters {
  boards: string[];
  subjects: string[];
  topics: string[];
  subtopics: string[];
  difficulties: string[];
  includeAnnulled?: boolean;
}

export interface CustomQuestionRef {
  examId: string;
  examTitle: string;
  board: string;
  questionId: string;
}

export interface CustomSimulatorConfig {
  id: string;
  title: string;
  createdAt: number;
  sourceExamIds: string[];
  filters: CustomSimulatorFilters;
  requestedCount: number;
  subjectCounts?: Record<string, number>;
  topicCounts?: Record<string, number>;
  durationMinutes: number | null;
  questionRefs: CustomQuestionRef[];
}

export interface BankObjectiveQuestion {
  examId: string;
  examTitle: string;
  board: string;
  metadata: ExamMetadata;
  examPdfUrl: string | null;
  question: ObjectiveQuestion;
  topicKeys?: string[];
  sharedContexts: SharedContext[];
}

export type CustomAttemptStatus =
  | 'not_started'
  | 'in_progress'
  | 'paused'
  | 'completed';

export interface PersistedCustomAttempt {
  attemptId: string;
  customId: string;
  status: CustomAttemptStatus;
  currentIndex: number;
  objectiveAnswers: Record<string, OptionKey>;
  markedForReview: Record<string, boolean>;
  startedAt: number | null;
  lastResumedAt: number | null;
  remainingMs: number | null;
  isTimeUp: boolean;
  isCompleted: boolean;
  completedAt: number | null;
}
