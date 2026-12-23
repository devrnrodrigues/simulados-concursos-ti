import type { CustomExerciseStorageState } from '../types/customExercise';

const STORAGE_KEY = 'simulados-concursos-ti:custom-exercises:v1';

const EMPTY_STATE: CustomExerciseStorageState = {
  sets: [],
  activeSession: null,
  history: [],
};

export function loadCustomExerciseState(): CustomExerciseStorageState {
  if (typeof window === 'undefined' || !window.localStorage) {
    return EMPTY_STATE;
  }

  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return EMPTY_STATE;
    }
    const parsed = JSON.parse(raw) as Partial<CustomExerciseStorageState>;
    return {
      sets: Array.isArray(parsed.sets) ? parsed.sets : [],
      activeSession: parsed.activeSession ?? null,
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return EMPTY_STATE;
  }
}

export function saveCustomExerciseState(state: CustomExerciseStorageState): void {
  if (typeof window === 'undefined' || !window.localStorage) {
    return;
  }

  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    return;
  }
}
