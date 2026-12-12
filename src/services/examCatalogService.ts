import type { ExamIndexFile } from '../types/exam';

const EXAM_INDEX_URL = '/data/exams/index.json';

export async function fetchExamCatalog(): Promise<ExamIndexFile> {
  const response = await fetch(EXAM_INDEX_URL);

  if (!response.ok) {
    throw new Error(
      `Não foi possível carregar o catálogo de provas (HTTP ${response.status}).`
    );
  }

  const data: unknown = await response.json();

  if (
    typeof data !== 'object' ||
    data === null ||
    !('exams' in data) ||
    !Array.isArray((data as ExamIndexFile).exams)
  ) {
    throw new Error('O formato do arquivo index.json do catálogo é inválido.');
  }

  return data as ExamIndexFile;
}
