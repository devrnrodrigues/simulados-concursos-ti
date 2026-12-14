import type {
  BankObjectiveQuestion,
  CustomQuestionRef,
  CustomSimulatorFilters,
} from '../types/customSimulator';
import type { ExamIndexItem } from '../types/exam';
import { fetchExamDetails } from './examDetailsService';
import { fetchExamQuestions } from './examQuestionsService';

export async function loadQuestionBankForExams(
  exams: ExamIndexItem[]
): Promise<BankObjectiveQuestion[]> {
  const results = await Promise.all(
    exams.map(async (exam): Promise<BankObjectiveQuestion[]> => {
      try {
        const details = await fetchExamDetails(exam.id, exam.path);
        const questionsPayload = await fetchExamQuestions(
          details.metadata,
          details.basePath
        );

        if (questionsPayload.objective.status !== 'loaded') {
          return [];
        }

        const examPdfUrl = details.pdfFiles.exam.isAvailable
          ? details.pdfFiles.exam.url
          : null;

        return questionsPayload.objective.questions
          .filter((question) => !question.isAnnulled)
          .map((question) => ({
            examId: exam.id,
            examTitle: details.metadata.title,
            board: details.metadata.boardAcronym ?? exam.board,
            metadata: details.metadata,
            examPdfUrl,
            question,
            sharedContexts: questionsPayload.sharedContexts,
          }));
      } catch {
        return [];
      }
    })
  );

  return results.flat();
}

export async function resolveCustomSimulatorQuestions(
  refs: CustomQuestionRef[],
  catalog: ExamIndexItem[]
): Promise<BankObjectiveQuestion[]> {
  const uniqueExamIds = Array.from(new Set(refs.map((ref) => ref.examId)));

  const examMap = new Map<string, BankObjectiveQuestion>();

  await Promise.all(
    uniqueExamIds.map(async (examId) => {
      const catalogItem = catalog.find((item) => item.id === examId);
      const details = await fetchExamDetails(examId, catalogItem?.path);
      const questionsPayload = await fetchExamQuestions(
        details.metadata,
        details.basePath
      );

      if (questionsPayload.objective.status !== 'loaded') {
        return;
      }

      const examPdfUrl = details.pdfFiles.exam.isAvailable
        ? details.pdfFiles.exam.url
        : null;

      for (const question of questionsPayload.objective.questions) {
        examMap.set(`${examId}::${question.id}`, {
          examId,
          examTitle: details.metadata.title,
          board: details.metadata.boardAcronym ?? catalogItem?.board ?? '',
          metadata: details.metadata,
          examPdfUrl,
          question,
          sharedContexts: questionsPayload.sharedContexts,
        });
      }
    })
  );

  const resolved: BankObjectiveQuestion[] = [];
  for (const ref of refs) {
    const found = examMap.get(`${ref.examId}::${ref.questionId}`);
    if (found) {
      resolved.push(found);
    }
  }

  return resolved;
}

export function filterQuestionBank(
  pool: BankObjectiveQuestion[],
  selectedExamIds: string[],
  filters: CustomSimulatorFilters
): BankObjectiveQuestion[] {
  return pool.filter((item) => {
    if (item.question.isAnnulled) {
      return false;
    }

    if (
      selectedExamIds.length > 0 &&
      !selectedExamIds.includes(item.examId)
    ) {
      return false;
    }

    if (
      filters.boards.length > 0 &&
      !filters.boards.includes(item.board)
    ) {
      return false;
    }

    if (
      filters.subjects.length > 0 &&
      (!item.question.subjectName ||
        !filters.subjects.includes(item.question.subjectName))
    ) {
      return false;
    }

    if (
      filters.topics.length > 0 &&
      (!item.question.topic || !filters.topics.includes(item.question.topic))
    ) {
      return false;
    }

    if (
      filters.subtopics.length > 0 &&
      (!item.question.subtopic ||
        !filters.subtopics.includes(item.question.subtopic))
    ) {
      return false;
    }

    if (
      filters.difficulties.length > 0 &&
      (!item.question.difficulty ||
        !filters.difficulties.includes(item.question.difficulty))
    ) {
      return false;
    }

    return true;
  });
}

function shuffleItems<T>(items: T[]): T[] {
  const copy = [...items];
  for (let i = copy.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    const temp = copy[i];
    copy[i] = copy[j];
    copy[j] = temp;
  }
  return copy;
}

function toQuestionRef(item: BankObjectiveQuestion): CustomQuestionRef {
  return {
    examId: item.examId,
    examTitle: item.examTitle,
    board: item.board,
    questionId: item.question.id,
  };
}

export function drawRandomQuestionRefs(
  pool: BankObjectiveQuestion[],
  count: number
): CustomQuestionRef[] {
  return shuffleItems(pool).slice(0, count).map(toQuestionRef);
}

export function countQuestionsBySubject(
  pool: BankObjectiveQuestion[]
): Record<string, number> {
  return pool.reduce<Record<string, number>>((counts, item) => {
    const subject = item.question.subjectName;
    if (subject) {
      counts[subject] = (counts[subject] ?? 0) + 1;
    }
    return counts;
  }, {});
}

export function clampSubjectCounts(
  subjectCounts: Record<string, number>,
  availableBySubject: Record<string, number>
): Record<string, number> {
  return Object.fromEntries(
    Object.entries(subjectCounts).map(([subject, count]) => [
      subject,
      Math.min(count, availableBySubject[subject] ?? 0),
    ])
  );
}

export function sumSubjectCounts(subjectCounts: Record<string, number>): number {
  return Object.values(subjectCounts).reduce((total, count) => total + count, 0);
}

export function drawRandomQuestionRefsBySubject(
  pool: BankObjectiveQuestion[],
  subjectCounts: Record<string, number>
): CustomQuestionRef[] {
  const selected = Object.entries(subjectCounts).flatMap(([subject, count]) =>
    shuffleItems(
      pool.filter((item) => item.question.subjectName === subject)
    ).slice(0, count)
  );

  return shuffleItems(selected).map(toQuestionRef);
}
