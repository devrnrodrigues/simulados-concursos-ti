export type OptionKey = string;

export type ValidationStatus = 'pending' | 'validated' | 'needs_review';

export type ContentPlacement = 'inline' | 'block';

export interface QuestionImage {
  src: string;
  alt: string;
  placement?: ContentPlacement;
  caption?: string;
  inlineIndex?: number;
}

export interface QuestionTable {
  headers: string[];
  rows: string[][];
  placement?: ContentPlacement;
  caption?: string;
  inlineIndex?: number;
}

export interface CodeBlock {
  language: string;
  content: string;
  placement?: ContentPlacement;
  inlineIndex?: number;
  caption?: string;
}

export interface SharedContext {
  id: string;
  title?: string;
  text?: string;
  images?: QuestionImage[];
  tables?: QuestionTable[];
  codeBlocks?: CodeBlock[];
  questionNumbers?: number[];
}

export interface QuestionOption {
  letter: OptionKey;
  text?: string;
  image?: QuestionImage;
  table?: QuestionTable;
  codeBlock?: CodeBlock;
}

export interface ObjectiveQuestion {
  id: string;
  number: number;
  format?: string;
  sourceFile?: string;
  sourcePage?: number;
  sourcePages?: number[];
  validationStatus: ValidationStatus;
  subjectId?: string;
  subjectName?: string;
  topic?: string;
  subtopic?: string;
  difficulty?: string;
  sharedContextId?: string;
  statement: string;
  images?: QuestionImage[];
  tables?: QuestionTable[];
  codeBlock?: CodeBlock;
  codeBlocks?: CodeBlock[];
  options: QuestionOption[];
  correctOption: OptionKey | null;
  isAnnulled: boolean;
  isRectified?: boolean;
  notes?: string;
}

export interface ObjectiveQuestionsFile {
  examId: string;
  questions: ObjectiveQuestion[];
}

export interface DiscursiveItem {
  letter: string;
  prompt: string;
}

export interface DiscursiveQuestion {
  id: string;
  number: number;
  sourceFile?: string;
  sourcePage?: number;
  sourcePages?: number[];
  validationStatus: ValidationStatus;
  subjectId?: string;
  subjectName?: string;
  topic?: string;
  subtopic?: string;
  difficulty?: string;
  sharedContextId?: string;
  statement: string;
  images?: QuestionImage[];
  tables?: QuestionTable[];
  codeBlock?: CodeBlock;
  codeBlocks?: CodeBlock[];
  items?: DiscursiveItem[];
  minLines?: number;
  maxLines?: number;
  maxCharacters?: number;
  maxWords?: number;
  maxScore?: number;
  expectedAnswer: string | null;
}

export interface DiscursiveQuestionsFile {
  examId: string;
  questions: DiscursiveQuestion[];
}

export interface ExamSubject {
  id: string;
  name: string;
  startQuestion?: number;
  endQuestion?: number;
  questionNumbers?: number[];
  questionCount: number;
  weight?: number;
  pointsPerQuestion?: number;
  minimumScore?: number;
  minimumPercentage?: number;
  minimumNote?: string;
  mustNotZero?: boolean;
}

export interface ScoringRules {
  type: string;
  correctAnswerScore?: number;
  wrongAnswerPenalty?: number;
  blankScore?: number;
  annulledPolicy?: string;
  objectiveMaxScore?: number;
  discursiveMaxScore?: number;
  passingScore?: number;
  passingPercentage?: number;
  discursiveCorrectionRule?: string;
  tieBreakers?: string[];
  notes?: string;
  sourcePages?: string;
}

export interface ExamSources {
  examFile: string;
  basicExamFile?: string | null;
  answerKeyFile?: string | null;
  noticeFile?: string | null;
  answerKeyRoleIdentifier?: string;
  answerKeyPage?: number;
}

export interface ExamFiles {
  objective?: string;
  discursive?: string;
}

export type VacancyModalityValue = number | string | null;

export interface VacancyModalities {
  broadCompetition?: VacancyModalityValue;
  ppp?: VacancyModalityValue;
  pcdAndOthers?: VacancyModalityValue;
  notes?: string;
}

export interface VacancyLocation {
  location: string;
  vacancies: number;
  details?: string;
  modalities?: VacancyModalities;
}

export interface ExamMetadata {
  id: string;
  title: string;
  institution: string;
  institutionAcronym?: string;
  board: string;
  boardAcronym?: string;
  role: string;
  roleCode?: string | null;
  careerClass?: string | null;
  educationLevel?: string | null;
  initialSalary?: string | null;
  totalVacancies?: number | null;
  vacanciesByLocation?: VacancyLocation[];
  vacanciesSource?: string | null;
  roleDuties?: string[];
  roleDutiesSource?: string;
  notice?: string | null;
  noticeYear?: number | null;
  examYear?: number | null;
  durationMinutes?: number | null;
  objectiveCount: number;
  discursiveCount: number;
  discursiveMaxScore?: number;
  noticePublishedAt?: string;
  examAppliedAt?: string;
  annulledQuestions: number[];
  answerKeyStatus: string;
  scoring?: ScoringRules;
  files?: ExamFiles;
  subjects: ExamSubject[];
  sharedContexts?: SharedContext[];
  sources: ExamSources;
}

export interface ExamIndexItem {
  id: string;
  title: string;
  institution: string;
  board: string;
  role: string;
  roleCode?: string | null;
  careerClass?: string | null;
  educationLevel?: string | null;
  initialSalary?: string | null;
  totalVacancies?: number | null;
  roleDuties?: string[];
  roleDutiesSource?: string;
  notice?: string | null;
  noticeYear?: number | null;
  examYear?: number | null;
  objectiveCount: number;
  annulledCount: number;
  discursiveCount: number;
  durationMinutes?: number | null;
  path: string;
}

export interface ExamIndexFile {
  version: string;
  updatedAt: string;
  exams: ExamIndexItem[];
}
