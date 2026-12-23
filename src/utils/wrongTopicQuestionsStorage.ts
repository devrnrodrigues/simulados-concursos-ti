import type {
  BankObjectiveQuestion,
  CustomSimulatorConfig,
  CustomSimulatorFilters,
} from '../types/customSimulator';

export const WRONG_TOPIC_QUESTIONS_KEY = 'simulados-ti:wrong-topic-questions';

export interface WrongTopicQuestionOption {
  letter: string;
  text?: string;
}

export interface WrongTopicQuestionRecord {
  key: string;
  examId: string;
  examTitle: string;
  board: string;
  questionId: string;
  questionNumber: number;
  subjectId?: string;
  subjectName?: string;
  currentTopic?: string;
  currentSubtopic?: string;
  currentTopicKeys?: string[];
  simulatorId: string;
  simulatorTitle: string;
  simulatorFilters: CustomSimulatorFilters;
  statement: string;
  options: WrongTopicQuestionOption[];
  correctOption: string | null;
  suggestedTopicKey?: string;
  suggestedTopicTitle?: string;
  note?: string;
  markedAt: string;
}

export function buildWrongTopicQuestionRecord(
  item: BankObjectiveQuestion,
  config: CustomSimulatorConfig,
  options?: {
    suggestedTopicKey?: string;
    suggestedTopicTitle?: string;
    note?: string;
  }
): WrongTopicQuestionRecord {
  const trimmedNote = options?.note?.trim();
  const trimmedTopicKey = options?.suggestedTopicKey?.trim();
  const trimmedTopicTitle = options?.suggestedTopicTitle?.trim();

  return {
    key: `${item.examId}::${item.question.id}`,
    examId: item.examId,
    examTitle: item.examTitle,
    board: item.board,
    questionId: item.question.id,
    questionNumber: item.question.number,
    subjectId: item.question.subjectId,
    subjectName: item.question.subjectName,
    currentTopic: item.question.topic,
    currentSubtopic: item.question.subtopic,
    currentTopicKeys: item.topicKeys,
    simulatorId: config.id,
    simulatorTitle: config.title,
    simulatorFilters: config.filters,
    statement: item.question.statement,
    options: item.question.options.map((option) => ({
      letter: option.letter,
      ...(option.text !== undefined ? { text: option.text } : {}),
    })),
    correctOption: item.question.correctOption,
    ...(trimmedTopicKey ? { suggestedTopicKey: trimmedTopicKey } : {}),
    ...(trimmedTopicTitle ? { suggestedTopicTitle: trimmedTopicTitle } : {}),
    ...(trimmedNote ? { note: trimmedNote } : {}),
    markedAt: new Date().toISOString(),
  };
}

export function readWrongTopicQuestions(): WrongTopicQuestionRecord[] {
  try {
    const raw = window.localStorage.getItem(WRONG_TOPIC_QUESTIONS_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is WrongTopicQuestionRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as WrongTopicQuestionRecord).key === 'string' &&
        typeof (item as WrongTopicQuestionRecord).examId === 'string' &&
        typeof (item as WrongTopicQuestionRecord).questionId === 'string'
    );
  } catch {
    return [];
  }
}

export function saveWrongTopicQuestion(
  record: WrongTopicQuestionRecord
): void {
  try {
    const existing = readWrongTopicQuestions().filter(
      (item) => item.key !== record.key
    );
    window.localStorage.setItem(
      WRONG_TOPIC_QUESTIONS_KEY,
      JSON.stringify([record, ...existing])
    );
  } catch {
    return;
  }
}

export function clearWrongTopicQuestions(): void {
  try {
    window.localStorage.removeItem(WRONG_TOPIC_QUESTIONS_KEY);
  } catch {
    return;
  }
}

export function downloadWrongTopicQuestionsJson(now = new Date()): number {
  const items = readWrongTopicQuestions();
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');

  const payload = {
    exportedAt: now.toISOString(),
    totalQuestions: items.length,
    questions: items,
  };

  const serialized = JSON.stringify(payload, null, 2);
  const blob = new Blob([serialized], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = `questoes-topico-incorreto-${year}-${month}-${day}.json`;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return items.length;
}
