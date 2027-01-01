export interface CustomExerciseOption {
  key: string;
  text: string;
}

export type CustomExerciseDifficulty =
  | 'facil'
  | 'media'
  | 'dificil'
  | 'muito_dificil';

export interface CustomExerciseQuestion {
  id: string;
  statement: string;
  code?: string;
  codeLanguage?: string;
  topic?: string;
  difficulty?: CustomExerciseDifficulty;
  options: CustomExerciseOption[];
  correctAnswer: string;
  explanation?: string;
}

export interface CustomExerciseSet {
  id: string;
  title: string;
  description?: string;
  createdAt: string;
  questions: CustomExerciseQuestion[];
}

export interface CustomExerciseSessionConfig {
  questionCount: number;
  timeLimitMinutes: number | null;
  shuffleQuestions: boolean;
  shuffleOptions: boolean;
}

export interface CustomExerciseSession {
  id: string;
  setId: string;
  setTitle: string;
  config: CustomExerciseSessionConfig;
  questions: CustomExerciseQuestion[];
  answers: Record<string, string>;
  flaggedIds: string[];
  currentIndex: number;
  startedAt: string;
  elapsedSeconds: number;
  status: 'in_progress' | 'completed';
  completedAt?: string;
}

export interface CustomExerciseAttemptSummary {
  id: string;
  setId: string;
  setTitle: string;
  completedAt: string;
  totalQuestions: number;
  correctCount: number;
  wrongCount: number;
  blankCount: number;
  percentage: number;
  elapsedSeconds: number;
  timeLimitMinutes: number | null;
}

export interface CustomExerciseStorageState {
  sets: CustomExerciseSet[];
  activeSession: CustomExerciseSession | null;
  history: CustomExerciseAttemptSummary[];
}
