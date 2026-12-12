import { create } from 'zustand';

export type ThemePreference = 'light' | 'dark' | 'system';

export interface AppSettings {
  theme: ThemePreference;
  defaultQuestionCount: number;
  defaultDurationMinutes: number | null;
}

const SETTINGS_STORAGE_KEY = 'simulados-ti:settings';

const DEFAULT_SETTINGS: AppSettings = {
  theme: 'system',
  defaultQuestionCount: 10,
  defaultDurationMinutes: null,
};

function sanitizeQuestionCount(value: unknown): number {
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return DEFAULT_SETTINGS.defaultQuestionCount;
  }
  const rounded = Math.round(value);
  if (rounded < 1) {
    return 1;
  }
  if (rounded > 100) {
    return 100;
  }
  return rounded;
}

function sanitizeDurationMinutes(value: unknown): number | null {
  if (value === null || value === undefined || value === '') {
    return null;
  }
  if (typeof value !== 'number' || !Number.isFinite(value)) {
    return null;
  }
  const rounded = Math.round(value);
  if (rounded < 1) {
    return null;
  }
  if (rounded > 600) {
    return 600;
  }
  return rounded;
}

function readPersistedSettings(): AppSettings {
  if (typeof window === 'undefined') {
    return DEFAULT_SETTINGS;
  }

  try {
    const raw = window.localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) {
      return DEFAULT_SETTINGS;
    }

    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== 'object' || parsed === null) {
      return DEFAULT_SETTINGS;
    }

    const candidate = parsed as Partial<AppSettings>;
    const theme: ThemePreference =
      candidate.theme === 'light' ||
      candidate.theme === 'dark' ||
      candidate.theme === 'system'
        ? candidate.theme
        : DEFAULT_SETTINGS.theme;

    return {
      theme,
      defaultQuestionCount: sanitizeQuestionCount(
        candidate.defaultQuestionCount
      ),
      defaultDurationMinutes: sanitizeDurationMinutes(
        candidate.defaultDurationMinutes
      ),
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

function savePersistedSettings(settings: AppSettings): void {
  if (typeof window === 'undefined') {
    return;
  }

  try {
    window.localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
  } catch {
    return;
  }
}

export function resolveTheme(theme: ThemePreference): 'light' | 'dark' {
  if (theme === 'dark' || theme === 'light') {
    return theme;
  }
  if (
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-color-scheme: dark)').matches
  ) {
    return 'dark';
  }
  return 'light';
}

export function applyThemeToDocument(theme: ThemePreference): void {
  if (typeof document === 'undefined') {
    return;
  }

  const resolved = resolveTheme(theme);
  const root = document.documentElement;
  root.classList.toggle('dark', resolved === 'dark');
  root.style.colorScheme = resolved;
}

export function clearAllPlatformLocalData(): void {
  if (typeof window === 'undefined') {
    return;
  }

  const keysToRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith('simulados-ti:')) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => {
    window.localStorage.removeItem(key);
  });
}

interface SettingsState extends AppSettings {
  setTheme: (theme: ThemePreference) => void;
  setStudyPreferences: (
    defaultQuestionCount: number,
    defaultDurationMinutes: number | null
  ) => void;
  reloadFromStorage: () => void;
  resetSettings: () => void;
}

const initialSettings = readPersistedSettings();
applyThemeToDocument(initialSettings.theme);

export const useSettingsStore = create<SettingsState>((set, get) => ({
  ...initialSettings,

  setTheme: (theme) => {
    const next: AppSettings = {
      theme,
      defaultQuestionCount: get().defaultQuestionCount,
      defaultDurationMinutes: get().defaultDurationMinutes,
    };
    savePersistedSettings(next);
    applyThemeToDocument(theme);
    set({ theme });
  },

  setStudyPreferences: (defaultQuestionCount, defaultDurationMinutes) => {
    const sanitizedCount = sanitizeQuestionCount(defaultQuestionCount);
    const sanitizedDuration = sanitizeDurationMinutes(defaultDurationMinutes);
    const next: AppSettings = {
      theme: get().theme,
      defaultQuestionCount: sanitizedCount,
      defaultDurationMinutes: sanitizedDuration,
    };
    savePersistedSettings(next);
    set({
      defaultQuestionCount: sanitizedCount,
      defaultDurationMinutes: sanitizedDuration,
    });
  },

  reloadFromStorage: () => {
    const reloaded = readPersistedSettings();
    applyThemeToDocument(reloaded.theme);
    set({ ...reloaded });
  },

  resetSettings: () => {
    applyThemeToDocument(DEFAULT_SETTINGS.theme);
    set({ ...DEFAULT_SETTINGS });
  },
}));
