const STUDY_CHECKLIST_KEY = 'simulados-ti:study-checklist';
const STUDY_SUBTOPIC_CHECKLIST_KEY = 'simulados-ti:study-subtopic-checklist';

export type StudyChecklistStatus = 'not_started' | 'studying' | 'completed';

export function readStudyChecklist(): Record<string, StudyChecklistStatus> {
  try {
    const raw = window.localStorage.getItem(STUDY_CHECKLIST_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }
    return parsed as Record<string, StudyChecklistStatus>;
  } catch {
    return {};
  }
}

export function saveStudyChecklist(
  checklist: Record<string, StudyChecklistStatus>
): void {
  try {
    window.localStorage.setItem(STUDY_CHECKLIST_KEY, JSON.stringify(checklist));
  } catch {
    return;
  }
}

export function readSubtopicChecklist(): Record<string, boolean> {
  try {
    const raw = window.localStorage.getItem(STUDY_SUBTOPIC_CHECKLIST_KEY);
    if (!raw) {
      return {};
    }
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return {};
    }
    return parsed as Record<string, boolean>;
  } catch {
    return {};
  }
}

export function saveSubtopicChecklist(
  checklist: Record<string, boolean>
): void {
  try {
    window.localStorage.setItem(
      STUDY_SUBTOPIC_CHECKLIST_KEY,
      JSON.stringify(checklist)
    );
  } catch {
    return;
  }
}

export function getNextChecklistStatus(
  current: StudyChecklistStatus | undefined
): StudyChecklistStatus {
  if (!current || current === 'not_started') {
    return 'studying';
  }
  if (current === 'studying') {
    return 'completed';
  }
  return 'not_started';
}
