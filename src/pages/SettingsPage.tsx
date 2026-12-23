import type { LucideIcon } from 'lucide-react';
import {
  AlertCircle,
  AlertTriangle,
  CheckCircle2,
  Database,
  Download,
  FileWarning,
  Monitor,
  Moon,
  SlidersHorizontal,
  Sun,
  Trash2,
  Upload,
} from 'lucide-react';
import { useRef, useState, type ChangeEvent, type FormEvent } from 'react';
import { ConfirmDialog } from '../components/simulator/ConfirmDialog';
import { useCustomAttemptStore } from '../stores/useCustomAttemptStore';
import { useExamAttemptStore } from '../stores/useExamAttemptStore';
import {
  useSettingsStore,
  type ThemePreference,
} from '../stores/useSettingsStore';
import {
  downloadPlatformBackup,
  restorePlatformBackup,
  validatePlatformBackup,
  type PlatformBackupFile,
} from '../utils/localDataBackup';
import {
  clearWrongTopicQuestions,
  downloadWrongTopicQuestionsJson,
  readWrongTopicQuestions,
} from '../utils/wrongTopicQuestionsStorage';

interface ThemeOption {
  value: ThemePreference;
  label: string;
  description: string;
  icon: LucideIcon;
}

interface PendingBackupImport {
  fileName: string;
  keyCount: number;
  backup: PlatformBackupFile;
}

const THEME_OPTIONS: ThemeOption[] = [
  {
    value: 'light',
    label: 'Claro',
    description: 'Mantém a interface sempre com fundo claro.',
    icon: Sun,
  },
  {
    value: 'dark',
    label: 'Escuro',
    description: 'Reduz o brilho da tela com fundo escuro.',
    icon: Moon,
  },
  {
    value: 'system',
    label: 'Automático',
    description: 'Segue automaticamente a preferência do sistema.',
    icon: Monitor,
  },
];

export function SettingsPage() {
  const {
    theme,
    defaultQuestionCount,
    defaultDurationMinutes,
    setTheme,
    setStudyPreferences,
    reloadFromStorage,
  } = useSettingsStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [questionCountInput, setQuestionCountInput] = useState<string>(
    String(defaultQuestionCount)
  );
  const [durationInput, setDurationInput] = useState<string>(
    defaultDurationMinutes !== null ? String(defaultDurationMinutes) : ''
  );
  const [studyFeedback, setStudyFeedback] = useState<string | null>(null);
  const [pendingImport, setPendingImport] =
    useState<PendingBackupImport | null>(null);
  const [storageFeedback, setStorageFeedback] = useState<string | null>(null);
  const [storageError, setStorageError] = useState<string | null>(null);
  const [wrongTopicCount, setWrongTopicCount] = useState<number>(
    () => readWrongTopicQuestions().length
  );
  const [wrongTopicFeedback, setWrongTopicFeedback] = useState<string | null>(
    null
  );
  const [isClearWrongTopicModalOpen, setIsClearWrongTopicModalOpen] =
    useState(false);

  const syncStudyInputsFromStore = () => {
    const current = useSettingsStore.getState();
    setQuestionCountInput(String(current.defaultQuestionCount));
    setDurationInput(
      current.defaultDurationMinutes !== null
        ? String(current.defaultDurationMinutes)
        : ''
    );
  };

  const handleSaveStudyPreferences = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const parsedCount = Number(questionCountInput);
    const trimmedDuration = durationInput.trim();
    const parsedDuration =
      trimmedDuration === '' ? null : Number(trimmedDuration);

    setStudyPreferences(
      Number.isFinite(parsedCount) ? parsedCount : 10,
      parsedDuration !== null && Number.isFinite(parsedDuration)
        ? parsedDuration
        : null
    );

    syncStudyInputsFromStore();
    setStudyFeedback(
      'Preferências salvas para os próximos simulados personalizados.'
    );
  };

  const handleExportData = () => {
    setStorageError(null);
    const exportedCount = downloadPlatformBackup();
    setStorageFeedback(
      exportedCount > 0
        ? `Backup exportado com sucesso (${exportedCount} registro(s) incluído(s)).`
        : 'Backup exportado com sucesso (nenhum dado salvo no momento).'
    );
  };

  const handleSelectImportFile = async (
    event: ChangeEvent<HTMLInputElement>
  ) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) {
      return;
    }

    setStorageFeedback(null);
    setStorageError(null);

    try {
      const rawContent = await file.text();
      const validation = validatePlatformBackup(rawContent);
      if (!validation.ok) {
        setStorageError(validation.error);
        return;
      }

      setPendingImport({
        fileName: file.name,
        keyCount: validation.keyCount,
        backup: validation.backup,
      });
    } catch {
      setStorageError(
        'Não foi possível ler o arquivo selecionado. Tente novamente.'
      );
    }
  };

  const handleConfirmImport = () => {
    if (!pendingImport) {
      return;
    }

    restorePlatformBackup(pendingImport.backup);
    reloadFromStorage();
    syncStudyInputsFromStore();
    setWrongTopicCount(readWrongTopicQuestions().length);
    setWrongTopicFeedback(null);
    useExamAttemptStore.setState({ examId: null });
    useCustomAttemptStore.setState({ customId: null });
    setStudyFeedback(null);
    setStorageError(null);
    setStorageFeedback(
      `Backup importado com sucesso (${pendingImport.keyCount} registro(s) restaurado(s)).`
    );
    setPendingImport(null);
  };

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="space-y-1">
          <h2 className="text-base font-semibold text-slate-900">Aparência</h2>
          <p className="text-sm text-slate-500">
            Escolha o tema visual aplicado em toda a plataforma. A preferência é
            salva automaticamente no navegador.
          </p>
        </div>

        <div className="mt-4 grid gap-3 sm:grid-cols-3">
          {THEME_OPTIONS.map((option) => {
            const Icon = option.icon;
            const isSelected = theme === option.value;

            return (
              <button
                key={option.value}
                type="button"
                onClick={() => setTheme(option.value)}
                aria-pressed={isSelected}
                className={`flex flex-col items-start rounded-xl border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <Icon className="h-5 w-5" />
                  {isSelected && (
                    <span className="rounded-full bg-indigo-600 px-2 py-0.5 text-[11px] font-medium text-white">
                      Ativo
                    </span>
                  )}
                </div>
                <span className="mt-3 text-sm font-semibold text-slate-900">
                  {option.label}
                </span>
                <span className="mt-1 text-xs text-slate-500">
                  {option.description}
                </span>
              </button>
            );
          })}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <SlidersHorizontal className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Preferências de estudo
            </h2>
            <p className="text-sm text-slate-500">
              Valores iniciais aplicados ao formulário de criação de novos
              simulados personalizados. Simulados já criados não são alterados.
            </p>
          </div>
        </div>

        <form onSubmit={handleSaveStudyPreferences} className="mt-5 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="default-question-count"
                className="block text-sm font-medium text-slate-700"
              >
                Quantidade padrão de questões
              </label>
              <input
                id="default-question-count"
                type="number"
                min={1}
                max={100}
                value={questionCountInput}
                onChange={(event) => {
                  setQuestionCountInput(event.target.value);
                  setStudyFeedback(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Valor entre 1 e 100 questões objetivas.
              </p>
            </div>

            <div>
              <label
                htmlFor="default-duration-minutes"
                className="block text-sm font-medium text-slate-700"
              >
                Tempo padrão (minutos)
              </label>
              <input
                id="default-duration-minutes"
                type="number"
                min={1}
                max={600}
                placeholder="Sem limite de tempo"
                value={durationInput}
                onChange={(event) => {
                  setDurationInput(event.target.value);
                  setStudyFeedback(null);
                }}
                className="mt-1.5 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none"
              />
              <p className="mt-1 text-xs text-slate-500">
                Deixe em branco para iniciar novos simulados sem cronômetro.
              </p>
            </div>
          </div>

          {studyFeedback && (
            <div className="flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 shrink-0" />
              <span>{studyFeedback}</span>
            </div>
          )}

          <div>
            <button
              type="submit"
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
            >
              Salvar preferências
            </button>
          </div>
        </form>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-slate-700">
            <Database className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Armazenamento e dados
            </h2>
            <p className="text-sm text-slate-500">
              Seu progresso nas provas, simulados personalizados, histórico de
              resultados e preferências são armazenados localmente no
              navegador (LocalStorage). Você pode exportar um backup em JSON
              para transferir seus dados entre dispositivos ou restaurá-los
              quando precisar.
            </p>
          </div>
        </div>

        {storageFeedback && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{storageFeedback}</span>
          </div>
        )}

        {storageError && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-sm text-rose-700">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>{storageError}</span>
          </div>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept=".json,application/json"
          onChange={handleSelectImportFile}
          className="hidden"
        />

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={handleExportData}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <Download className="h-4 w-4" />
            Exportar dados
          </button>

          <button
            type="button"
            onClick={() => {
              setStorageError(null);
              fileInputRef.current?.click();
            }}
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <Upload className="h-4 w-4" />
            Importar dados
          </button>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
            <FileWarning className="h-4 w-4" />
          </div>
          <div className="space-y-1">
            <h2 className="text-base font-semibold text-slate-900">
              Questões com tópico incorreto
            </h2>
            <p className="text-sm text-slate-500">
              Questões marcadas ao remover de simulados personalizados ficam
              salvas com enunciado, alternativas e tópicos atuais para exportar
              em JSON e reclassificar com IA.
            </p>
            <p className="text-xs font-medium text-slate-700">
              {wrongTopicCount === 0
                ? 'Nenhuma questão registrada no momento.'
                : `${wrongTopicCount} ${
                    wrongTopicCount === 1
                      ? 'questão registrada'
                      : 'questões registradas'
                  } para revisão de tópico.`}
            </p>
          </div>
        </div>

        {wrongTopicFeedback && (
          <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-3.5 py-2.5 text-sm text-emerald-700">
            <CheckCircle2 className="h-4 w-4 shrink-0" />
            <span>{wrongTopicFeedback}</span>
          </div>
        )}

        <div className="mt-5 flex flex-wrap gap-3">
          <button
            type="button"
            disabled={wrongTopicCount === 0}
            onClick={() => {
              const exportedCount = downloadWrongTopicQuestionsJson();
              setWrongTopicFeedback(
                `JSON exportado com ${exportedCount} ${
                  exportedCount === 1 ? 'questão' : 'questões'
                }.`
              );
            }}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Download className="h-4 w-4" />
            Exportar JSON para IA
          </button>

          <button
            type="button"
            disabled={wrongTopicCount === 0}
            onClick={() => setIsClearWrongTopicModalOpen(true)}
            className="inline-flex items-center gap-2 rounded-lg border border-rose-200 bg-white px-4 py-2 text-sm font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
          >
            <Trash2 className="h-4 w-4" />
            Limpar lista
          </button>
        </div>
      </section>

      <ConfirmDialog
        isOpen={isClearWrongTopicModalOpen}
        title="Limpar lista de tópicos incorretos?"
        description="Todas as questões salvas para revisão de tópico serão removidas do navegador. Certifique-se de ter exportado o JSON antes."
        cancelLabel="Cancelar"
        confirmLabel="Limpar lista"
        confirmVariant="danger"
        onCancel={() => setIsClearWrongTopicModalOpen(false)}
        onConfirm={() => {
          clearWrongTopicQuestions();
          setWrongTopicCount(0);
          setIsClearWrongTopicModalOpen(false);
          setWrongTopicFeedback('Lista de questões com tópico incorreto limpa.');
        }}
      />

      {pendingImport && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4">
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="import-backup-title"
            className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg"
          >
            <div className="flex items-start gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-amber-50 text-amber-700">
                <AlertTriangle className="h-5 w-5" />
              </div>
              <div className="space-y-2">
                <h3
                  id="import-backup-title"
                  className="text-base font-semibold text-slate-900"
                >
                  Confirmar importação de backup
                </h3>
                <p className="text-sm text-slate-600">
                  Os dados locais atuais da plataforma serão substituídos pelos
                  dados do arquivo{' '}
                  <strong className="font-semibold text-slate-900">
                    {pendingImport.fileName}
                  </strong>
                  .
                </p>
                <p className="text-xs text-slate-500">
                  Backup gerado em{' '}
                  {new Date(pendingImport.backup.exportedAt).toLocaleString(
                    'pt-BR'
                  )}{' '}
                  · {pendingImport.keyCount} registro(s).
                </p>
              </div>
            </div>

            <div className="mt-6 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingImport(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmImport}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
              >
                Confirmar importação
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
