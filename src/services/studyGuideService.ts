import type { ExamStudyGuide } from '../types/studyGuide';

export async function fetchExamStudyGuide(
  basePath: string
): Promise<ExamStudyGuide | null> {
  const url = `${basePath}/study-guide.json`;

  try {
    const response = await fetch(url);
    if (!response.ok) {
      return null;
    }

    const contentType = response.headers.get('content-type') ?? '';
    if (!contentType.includes('application/json')) {
      return null;
    }

    const parsed = (await response.json()) as ExamStudyGuide;
    if (!parsed || typeof parsed !== 'object' || !parsed.examId) {
      return null;
    }

    return parsed;
  } catch {
    return null;
  }
}
