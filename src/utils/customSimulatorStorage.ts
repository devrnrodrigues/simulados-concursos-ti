import type { CustomSimulatorConfig } from '../types/customSimulator';
import type { OptionKey } from '../types/exam';

const CUSTOM_SIMULATORS_KEY = 'simulados-ti:custom-simulators';
const COMPLETED_CUSTOM_RESULTS_KEY = 'simulados-ti:completed-custom-results';
const CUSTOM_ATTEMPT_SEQ_KEY = 'simulados-ti:custom-attempt-seq';

export interface CompletedCustomResultRecord {
  attemptId: string;
  attemptNumber: number;
  customId: string;
  title: string;
  completedAt: number;
  isTimeUp: boolean;
  totalQuestions: number;
  correctCount: number;
  incorrectCount: number;
  blankCount: number;
  annulledCount: number;
  accuracyPercentage: number | null;
  objectiveAnswers: Record<string, OptionKey>;
}

function readAttemptSequenceMap(): Record<string, number> {
  try {
    const raw = window.localStorage.getItem(CUSTOM_ATTEMPT_SEQ_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }
    return parsed as Record<string, number>;
  } catch {
    return {};
  }
}

function saveAttemptSequenceMap(map: Record<string, number>): void {
  try {
    window.localStorage.setItem(CUSTOM_ATTEMPT_SEQ_KEY, JSON.stringify(map));
  } catch {
    return;
  }
}

export function readCustomSimulators(): CustomSimulatorConfig[] {
  try {
    const raw = window.localStorage.getItem(CUSTOM_SIMULATORS_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    return parsed.filter(
      (item): item is CustomSimulatorConfig =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CustomSimulatorConfig).id === 'string' &&
        Array.isArray((item as CustomSimulatorConfig).questionRefs)
    );
  } catch {
    return [];
  }
}

export function getCustomSimulatorById(
  customId: string
): CustomSimulatorConfig | null {
  return readCustomSimulators().find((item) => item.id === customId) ?? null;
}

export function saveCustomSimulator(config: CustomSimulatorConfig): void {
  try {
    const existing = readCustomSimulators().filter(
      (item) => item.id !== config.id
    );
    window.localStorage.setItem(
      CUSTOM_SIMULATORS_KEY,
      JSON.stringify([config, ...existing])
    );
  } catch {
    return;
  }
}

export function renameCustomSimulator(
  customId: string,
  newTitle: string
): void {
  const trimmedTitle = newTitle.trim();
  if (!trimmedTitle) {
    return;
  }

  try {
    const simulators = readCustomSimulators();
    const updatedSimulators = simulators.map((item) =>
      item.id === customId ? { ...item, title: trimmedTitle } : item
    );
    window.localStorage.setItem(
      CUSTOM_SIMULATORS_KEY,
      JSON.stringify(updatedSimulators)
    );

    const results = readCompletedCustomResults();
    const updatedResults = results.map((item) =>
      item.customId === customId ? { ...item, title: trimmedTitle } : item
    );
    window.localStorage.setItem(
      COMPLETED_CUSTOM_RESULTS_KEY,
      JSON.stringify(updatedResults)
    );
  } catch {
    return;
  }
}

export function removeQuestionFromCustomSimulator(
  customId: string,
  examId: string,
  questionId: string
): CustomSimulatorConfig | null {
  try {
    const simulators = readCustomSimulators();
    let updatedConfig: CustomSimulatorConfig | null = null;

    const updatedSimulators = simulators.map((item) => {
      if (item.id !== customId) {
        return item;
      }

      const nextRefs = item.questionRefs.filter(
        (ref) => !(ref.examId === examId && ref.questionId === questionId)
      );

      if (nextRefs.length === 0) {
        updatedConfig = item;
        return item;
      }

      updatedConfig = {
        ...item,
        questionRefs: nextRefs,
        requestedCount: nextRefs.length,
      };
      return updatedConfig;
    });

    if (updatedConfig) {
      window.localStorage.setItem(
        CUSTOM_SIMULATORS_KEY,
        JSON.stringify(updatedSimulators)
      );
    }

    return updatedConfig;
  } catch {
    return null;
  }
}

export function readCompletedCustomResults(): CompletedCustomResultRecord[] {
  try {
    const raw = window.localStorage.getItem(COMPLETED_CUSTOM_RESULTS_KEY);
    if (!raw) {
      return [];
    }

    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }

    const valid = parsed.filter(
      (item): item is CompletedCustomResultRecord =>
        typeof item === 'object' &&
        item !== null &&
        typeof (item as CompletedCustomResultRecord).customId === 'string'
    );

    const chronological = [...valid].sort(
      (a, b) => a.completedAt - b.completedAt
    );
    const fallbackCounter: Record<string, number> = {};

    const normalized = chronological.map((item) => {
      const nextFallback = (fallbackCounter[item.customId] ?? 0) + 1;
      const attemptNumber =
        typeof item.attemptNumber === 'number' && item.attemptNumber > 0
          ? item.attemptNumber
          : nextFallback;
      fallbackCounter[item.customId] = Math.max(nextFallback, attemptNumber);

      return {
        ...item,
        attemptId: item.attemptId ?? `${item.customId}-${item.completedAt}`,
        attemptNumber,
        objectiveAnswers: item.objectiveAnswers ?? {},
      };
    });

    return normalized.sort((a, b) => b.completedAt - a.completedAt);
  } catch {
    return [];
  }
}

export function getCompletedCustomResult(
  customId: string,
  attemptId?: string | null
): CompletedCustomResultRecord | null {
  const all = readCompletedCustomResults().filter(
    (item) => item.customId === customId
  );

  if (attemptId) {
    return all.find((item) => item.attemptId === attemptId) ?? null;
  }

  return all[0] ?? null;
}

export function saveCompletedCustomResult(
  record: Omit<CompletedCustomResultRecord, 'attemptNumber'> & {
    attemptNumber?: number;
  }
): CompletedCustomResultRecord | null {
  try {
    const all = readCompletedCustomResults();
    const existingRecord = all.find(
      (item) => item.attemptId === record.attemptId
    );

    let assignedNumber: number;
    if (existingRecord) {
      assignedNumber = existingRecord.attemptNumber;
    } else if (
      typeof record.attemptNumber === 'number' &&
      record.attemptNumber > 0
    ) {
      assignedNumber = record.attemptNumber;
    } else {
      const seqMap = readAttemptSequenceMap();
      const maxExistingForCustom = all
        .filter((item) => item.customId === record.customId)
        .reduce((max, item) => Math.max(max, item.attemptNumber), 0);
      const currentSeq = seqMap[record.customId] ?? 0;
      assignedNumber = Math.max(currentSeq, maxExistingForCustom) + 1;
      seqMap[record.customId] = assignedNumber;
      saveAttemptSequenceMap(seqMap);
    }

    const completeRecord: CompletedCustomResultRecord = {
      ...record,
      attemptNumber: assignedNumber,
    };

    const others = all.filter((item) => item.attemptId !== record.attemptId);
    const updated = [completeRecord, ...others].sort(
      (a, b) => b.completedAt - a.completedAt
    );

    window.localStorage.setItem(
      COMPLETED_CUSTOM_RESULTS_KEY,
      JSON.stringify(updated)
    );

    return completeRecord;
  } catch {
    return null;
  }
}

export function deleteCompletedCustomResult(attemptId: string): void {
  try {
    const remaining = readCompletedCustomResults().filter(
      (item) => item.attemptId !== attemptId
    );
    window.localStorage.setItem(
      COMPLETED_CUSTOM_RESULTS_KEY,
      JSON.stringify(remaining)
    );
  } catch {
    return;
  }
}

export function deleteCustomSimulatorPermanently(customId: string): void {
  try {
    const remainingSimulators = readCustomSimulators().filter(
      (item) => item.id !== customId
    );
    window.localStorage.setItem(
      CUSTOM_SIMULATORS_KEY,
      JSON.stringify(remainingSimulators)
    );

    window.localStorage.removeItem(`simulados-ti:custom-attempt:${customId}`);

    const remainingResults = readCompletedCustomResults().filter(
      (item) => item.customId !== customId
    );
    window.localStorage.setItem(
      COMPLETED_CUSTOM_RESULTS_KEY,
      JSON.stringify(remainingResults)
    );

    const seqMap = readAttemptSequenceMap();
    delete seqMap[customId];
    saveAttemptSequenceMap(seqMap);
  } catch {
    return;
  }
}
