import type {
  DiscursiveQuestion,
  DiscursiveQuestionsFile,
  ExamMetadata,
  ObjectiveQuestion,
  ObjectiveQuestionsFile,
  SharedContext,
} from '../types/exam';

export type QuestionFileStatus =
  | 'not_configured'
  | 'loaded'
  | 'missing'
  | 'error';

export interface QuestionFileLoadResult<T> {
  status: QuestionFileStatus;
  fileName: string | null;
  questions: T[];
  error: string | null;
}

export interface ExamQuestionsPayload {
  examId: string;
  objective: QuestionFileLoadResult<ObjectiveQuestion>;
  discursive: QuestionFileLoadResult<DiscursiveQuestion>;
  sharedContexts: SharedContext[];
}

async function fetchQuestionFile<T>(
  basePath: string,
  fileName: string | undefined,
  expectedExamId: string
): Promise<QuestionFileLoadResult<T>> {
  if (!fileName) {
    return {
      status: 'not_configured',
      fileName: null,
      questions: [],
      error: null,
    };
  }

  const url = `${basePath}/${fileName}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      return {
        status: 'missing',
        fileName,
        questions: [],
        error: `Arquivo "${fileName}" não encontrado (HTTP ${response.status}).`,
      };
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return {
        status: 'missing',
        fileName,
        questions: [],
        error: `Arquivo "${fileName}" não está disponível em formato JSON.`,
      };
    }

    const data: unknown = await response.json();

    if (
      typeof data !== 'object' ||
      data === null ||
      !('questions' in data) ||
      !Array.isArray((data as { questions: unknown }).questions)
    ) {
      return {
        status: 'error',
        fileName,
        questions: [],
        error: `O formato do arquivo "${fileName}" é inválido.`,
      };
    }

    const parsed = data as ObjectiveQuestionsFile | DiscursiveQuestionsFile;

    if (parsed.examId && parsed.examId !== expectedExamId) {
      return {
        status: 'error',
        fileName,
        questions: [],
        error: `O arquivo "${fileName}" pertence a outra prova (${parsed.examId}).`,
      };
    }

    return {
      status: 'loaded',
      fileName,
      questions: parsed.questions as T[],
      error: null,
    };
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : `Erro inesperado ao carregar "${fileName}".`;
    return {
      status: 'error',
      fileName,
      questions: [],
      error: message,
    };
  }
}

export async function fetchExamQuestions(
  metadata: ExamMetadata,
  basePath?: string
): Promise<ExamQuestionsPayload> {
  const resolvedBasePath = basePath ?? `/data/exams/${metadata.id}`;

  const [objective, discursive] = await Promise.all([
    fetchQuestionFile<ObjectiveQuestion>(
      resolvedBasePath,
      metadata.files?.objective,
      metadata.id
    ),
    fetchQuestionFile<DiscursiveQuestion>(
      resolvedBasePath,
      metadata.files?.discursive,
      metadata.id
    ),
  ]);

  return {
    examId: metadata.id,
    objective,
    discursive,
    sharedContexts: metadata.sharedContexts ?? [],
  };
}
