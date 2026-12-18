import type {
  BankObjectiveQuestion,
  CustomQuestionRef,
  CustomSimulatorFilters,
} from '../types/customSimulator';
import type { ExamIndexItem, ObjectiveQuestion } from '../types/exam';
import { fetchExamDetails, type ExamDetailsPayload } from './examDetailsService';
import { fetchExamQuestions } from './examQuestionsService';

function resolveQuestionPdfUrl(
  details: ExamDetailsPayload,
  question: ObjectiveQuestion
): string | null {
  const examPdfUrl = details.pdfFiles.exam.isAvailable
    ? details.pdfFiles.exam.url
    : null;
  const basicExamPdfUrl = details.pdfFiles.basicExam?.isAvailable
    ? details.pdfFiles.basicExam.url
    : null;
  const basicFileName = details.metadata.sources?.basicExamFile;
  const useBasicPdf =
    Boolean(basicExamPdfUrl) &&
    (Boolean(basicFileName && question.sourceFile === basicFileName) ||
      (!question.sourceFile && question.subjectId !== 'especificos'));
  return useBasicPdf ? basicExamPdfUrl : examPdfUrl;
}

const QUESTION_TOPICS_URL = '/data/question-topics.json';
let cachedQuestionTopicsMap: Record<string, string[]> | null = null;

async function fetchQuestionTopicsMap(): Promise<Record<string, string[]>> {
  if (cachedQuestionTopicsMap) {
    return cachedQuestionTopicsMap;
  }

  try {
    const response = await fetch(QUESTION_TOPICS_URL);
    if (!response.ok) {
      return {};
    }
    const data: unknown = await response.json();
    if (typeof data !== 'object' || data === null || Array.isArray(data)) {
      return {};
    }
    cachedQuestionTopicsMap = data as Record<string, string[]>;
    return cachedQuestionTopicsMap;
  } catch {
    return {};
  }
}

export async function loadQuestionBankForExams(
  exams: ExamIndexItem[]
): Promise<BankObjectiveQuestion[]> {
  const questionTopicsMap = await fetchQuestionTopicsMap();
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

        return questionsPayload.objective.questions.map((question) => ({
          examId: exam.id,
          examTitle: details.metadata.title,
          board: details.metadata.boardAcronym ?? exam.board,
          metadata: details.metadata,
          examPdfUrl: resolveQuestionPdfUrl(details, question),
          question,
          topicKeys: questionTopicsMap[`${exam.id}::${question.id}`] ?? [],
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

      for (const question of questionsPayload.objective.questions) {
        examMap.set(`${examId}::${question.id}`, {
          examId,
          examTitle: details.metadata.title,
          board: details.metadata.boardAcronym ?? catalogItem?.board ?? '',
          metadata: details.metadata,
          examPdfUrl: resolveQuestionPdfUrl(details, question),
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

function getQuestionTopicKeys(item: BankObjectiveQuestion): string[] {
  if (item.topicKeys && item.topicKeys.length > 0) {
    return item.topicKeys;
  }
  return item.question.topic ? [item.question.topic] : [];
}

export function filterQuestionBank(
  pool: BankObjectiveQuestion[],
  selectedExamIds: string[],
  filters: CustomSimulatorFilters
): BankObjectiveQuestion[] {
  return pool.filter((item) => {
    if (!filters.includeAnnulled && item.question.isAnnulled) {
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

    if (filters.topics.length > 0) {
      const questionTopics = getQuestionTopicKeys(item);
      if (!questionTopics.some((topic) => filters.topics.includes(topic))) {
        return false;
      }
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

export function countQuestionsByTopic(
  pool: BankObjectiveQuestion[]
): Record<string, number> {
  return pool.reduce<Record<string, number>>((counts, item) => {
    for (const key of getQuestionTopicKeys(item)) {
      counts[key] = (counts[key] ?? 0) + 1;
    }
    return counts;
  }, {});
}

export function clampCounts(
  counts: Record<string, number>,
  availableByKey: Record<string, number>
): Record<string, number> {
  return Object.fromEntries(
    Object.entries(counts).map(([key, count]) => [
      key,
      Math.min(count, availableByKey[key] ?? 0),
    ])
  );
}

export function sumCounts(counts: Record<string, number>): number {
  return Object.values(counts).reduce((total, count) => total + count, 0);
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

export function drawRandomQuestionRefsByTopic(
  pool: BankObjectiveQuestion[],
  topicCounts: Record<string, number>
): CustomQuestionRef[] {
  const usedKeys = new Set<string>();
  const availableByTopic = countQuestionsByTopic(pool);
  const sortedEntries = Object.entries(topicCounts)
    .filter(([, count]) => count > 0)
    .sort(
      ([topicA], [topicB]) =>
        (availableByTopic[topicA] ?? 0) - (availableByTopic[topicB] ?? 0)
    );

  const selected: BankObjectiveQuestion[] = [];

  for (const [topicKey, count] of sortedEntries) {
    const candidates = shuffleItems(
      pool.filter((item) => {
        const key = `${item.examId}::${item.question.id}`;
        return (
          !usedKeys.has(key) && getQuestionTopicKeys(item).includes(topicKey)
        );
      })
    ).slice(0, count);

    for (const item of candidates) {
      usedKeys.add(`${item.examId}::${item.question.id}`);
      selected.push(item);
    }
  }

  return shuffleItems(selected).map(toQuestionRef);
}
