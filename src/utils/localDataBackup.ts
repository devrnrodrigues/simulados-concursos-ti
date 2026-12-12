export const PLATFORM_STORAGE_PREFIX = 'simulados-ti:';
export const BACKUP_FORMAT_ID = 'simulados-ti-backup';
export const CURRENT_BACKUP_VERSION = 1;

export interface PlatformBackupFile {
  format: typeof BACKUP_FORMAT_ID;
  version: number;
  exportedAt: string;
  data: Record<string, string>;
}

export type BackupValidationResult =
  | { ok: true; backup: PlatformBackupFile; keyCount: number }
  | { ok: false; error: string };

export function collectPlatformStorageData(): Record<string, string> {
  const data: Record<string, string> = {};
  if (typeof window === 'undefined') {
    return data;
  }

  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (!key || !key.startsWith(PLATFORM_STORAGE_PREFIX)) {
      continue;
    }
    const value = window.localStorage.getItem(key);
    if (value !== null) {
      data[key] = value;
    }
  }

  return data;
}

export function createPlatformBackup(now = new Date()): PlatformBackupFile {
  return {
    format: BACKUP_FORMAT_ID,
    version: CURRENT_BACKUP_VERSION,
    exportedAt: now.toISOString(),
    data: collectPlatformStorageData(),
  };
}

export function buildBackupFilename(now = new Date()): string {
  const year = String(now.getFullYear());
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `simulados-ti-backup-${year}-${month}-${day}.json`;
}

export function downloadPlatformBackup(): number {
  const backup = createPlatformBackup();
  const keyCount = Object.keys(backup.data).length;
  const serialized = JSON.stringify(backup, null, 2);
  const blob = new Blob([serialized], { type: 'application/json' });
  const url = URL.createObjectURL(blob);

  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = buildBackupFilename();
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);

  return keyCount;
}

export function validatePlatformBackup(
  rawContent: string
): BackupValidationResult {
  let parsed: unknown;
  try {
    parsed = JSON.parse(rawContent);
  } catch {
    return {
      ok: false,
      error: 'O arquivo selecionado não contém um JSON válido.',
    };
  }

  if (typeof parsed !== 'object' || parsed === null || Array.isArray(parsed)) {
    return {
      ok: false,
      error: 'A estrutura do arquivo de backup é inválida.',
    };
  }

  const candidate = parsed as Partial<PlatformBackupFile>;

  if (candidate.format !== BACKUP_FORMAT_ID) {
    return {
      ok: false,
      error:
        'Arquivo incompatível. Selecione um arquivo de backup gerado por esta plataforma.',
    };
  }

  if (typeof candidate.version !== 'number' || !Number.isInteger(candidate.version)) {
    return {
      ok: false,
      error: 'A versão do arquivo de backup está ausente ou inválida.',
    };
  }

  if (candidate.version !== CURRENT_BACKUP_VERSION) {
    return {
      ok: false,
      error: `Versão de backup incompatível (versão ${candidate.version}). Esta versão da plataforma aceita apenas backups na versão ${CURRENT_BACKUP_VERSION}.`,
    };
  }

  if (
    typeof candidate.exportedAt !== 'string' ||
    candidate.exportedAt.trim() === '' ||
    Number.isNaN(Date.parse(candidate.exportedAt))
  ) {
    return {
      ok: false,
      error: 'A data de exportação do backup é inválida.',
    };
  }

  if (
    typeof candidate.data !== 'object' ||
    candidate.data === null ||
    Array.isArray(candidate.data)
  ) {
    return {
      ok: false,
      error: 'Os dados do backup estão ausentes ou em formato inválido.',
    };
  }

  const validatedData: Record<string, string> = {};
  const entries = Object.entries(candidate.data as Record<string, unknown>);

  for (const [key, value] of entries) {
    if (!key.startsWith(PLATFORM_STORAGE_PREFIX)) {
      return {
        ok: false,
        error: `O backup contém uma chave não pertencente à plataforma (${key}).`,
      };
    }

    if (typeof value !== 'string') {
      return {
        ok: false,
        error: `O valor armazenado para a chave ${key} é inválido.`,
      };
    }

    try {
      JSON.parse(value);
    } catch {
      return {
        ok: false,
        error: `O conteúdo JSON da chave ${key} está corrompido.`,
      };
    }

    validatedData[key] = value;
  }

  return {
    ok: true,
    keyCount: entries.length,
    backup: {
      format: BACKUP_FORMAT_ID,
      version: candidate.version,
      exportedAt: candidate.exportedAt,
      data: validatedData,
    },
  };
}

export function restorePlatformBackup(backup: PlatformBackupFile): void {
  if (typeof window === 'undefined') {
    return;
  }

  const keysToRemove: string[] = [];
  for (let i = 0; i < window.localStorage.length; i += 1) {
    const key = window.localStorage.key(i);
    if (key && key.startsWith(PLATFORM_STORAGE_PREFIX)) {
      keysToRemove.push(key);
    }
  }

  keysToRemove.forEach((key) => {
    window.localStorage.removeItem(key);
  });

  Object.entries(backup.data).forEach(([key, value]) => {
    if (key.startsWith(PLATFORM_STORAGE_PREFIX)) {
      window.localStorage.setItem(key, value);
    }
  });
}
