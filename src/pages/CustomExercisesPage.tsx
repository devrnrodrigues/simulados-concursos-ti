import { useEffect, useMemo, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  Code2,
  Copy,
  Download,
  Eye,
  EyeOff,
  FileJson,
  Flag,
  Pause,
  Play,
  RotateCcw,
  Shuffle,
  Trash2,
  Upload,
  XCircle,
} from 'lucide-react';
import { useCustomExerciseStore } from '../stores/useCustomExerciseStore';
import type {
  CustomExerciseDifficulty,
  CustomExerciseQuestion,
  CustomExerciseSet,
} from '../types/customExercise';
import {
  CUSTOM_EXERCISE_JSON_EXAMPLE,
  parseCustomExerciseJson,
} from '../utils/customExerciseParser';

type PageView = 'library' | 'setup' | 'exam' | 'result';
type QuestionNavFilter = 'all' | 'answered' | 'unanswered' | 'flagged';
type ResultFilter = 'all' | 'wrong' | 'correct' | 'blank';

function formatSeconds(totalSeconds: number): string {
  const safe = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const seconds = safe % 60;
  if (hours > 0) {
    return `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
  }
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

function formatDateTime(iso: string): string {
  try {
    return new Intl.DateTimeFormat('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit',
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

function getDifficultyLabel(difficulty: CustomExerciseDifficulty): string {
  if (difficulty === 'facil') {
    return 'Fácil';
  }
  if (difficulty === 'dificil') {
    return 'Difícil';
  }
  return 'Média';
}

function getDifficultyClasses(difficulty: CustomExerciseDifficulty): string {
  if (difficulty === 'facil') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-200';
  }
  if (difficulty === 'dificil') {
    return 'bg-rose-50 text-rose-700 border-rose-200';
  }
  return 'bg-amber-50 text-amber-800 border-amber-200';
}

function downloadJsonFile(filename: string, content: string): void {
  const blob = new Blob([content], { type: 'application/json;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement('a');
  anchor.href = url;
  anchor.download = filename;
  document.body.appendChild(anchor);
  anchor.click();
  document.body.removeChild(anchor);
  URL.revokeObjectURL(url);
}

function sanitizeFilename(title: string): string {
  return (
    title
      .toLowerCase()
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '') || 'exercicios-personalizados'
  );
}

export function CustomExercisesPage() {
  const {
    sets,
    activeSession,
    history,
    addSet,
    deleteSet,
    startSession,
    setAnswer,
    toggleFlag,
    setCurrentIndex,
    setElapsedSeconds,
    finishSession,
    discardActiveSession,
    deleteHistoryItem,
    clearHistory,
  } = useCustomExerciseStore();

  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const [view, setView] = useState<PageView>(() => {
    if (activeSession?.status === 'completed') {
      return 'result';
    }
    return 'library';
  });
  const [selectedSetId, setSelectedSetId] = useState<string | null>(null);

  const [importMode, setImportMode] = useState<'file' | 'paste'>('file');
  const [pastedJson, setPastedJson] = useState('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importSuccess, setImportSuccess] = useState<string | null>(null);
  const [isExampleVisible, setIsExampleVisible] = useState(false);
  const [copiedExample, setCopiedExample] = useState(false);

  const [questionCount, setQuestionCount] = useState(10);
  const [useTimeLimit, setUseTimeLimit] = useState(false);
  const [timeLimitMinutes, setTimeLimitMinutes] = useState(30);
  const [shuffleQuestions, setShuffleQuestions] = useState(false);
  const [shuffleOptions, setShuffleOptions] = useState(false);

  const [isPaused, setIsPaused] = useState(false);
  const [navFilter, setNavFilter] = useState<QuestionNavFilter>('all');
  const [confirmModal, setConfirmModal] = useState<
    null | 'finish' | 'exit' | 'discard'
  >(null);
  const [pendingDeleteSetId, setPendingDeleteSetId] = useState<string | null>(
    null
  );

  const [resultFilter, setResultFilter] = useState<ResultFilter>('all');
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [revealedDifficultyIds, setRevealedDifficultyIds] = useState<
    Record<string, boolean>
  >({});

  const selectedSet = useMemo<CustomExerciseSet | null>(
    () => sets.find((item) => item.id === selectedSetId) ?? null,
    [sets, selectedSetId]
  );

  useEffect(() => {
    if (view !== 'exam' || !activeSession || activeSession.status !== 'in_progress' || isPaused) {
      return;
    }

    const timer = window.setInterval(() => {
      const current = useCustomExerciseStore.getState().activeSession;
      if (!current || current.status !== 'in_progress') {
        return;
      }
      const nextElapsed = current.elapsedSeconds + 1;
      setElapsedSeconds(nextElapsed);

      if (current.config.timeLimitMinutes !== null) {
        const limitSeconds = current.config.timeLimitMinutes * 60;
        if (nextElapsed >= limitSeconds) {
          finishSession();
          setRevealedIds({});
          setResultFilter('all');
          setView('result');
        }
      }
    }, 1000);

    return () => {
      window.clearInterval(timer);
    };
  }, [view, activeSession?.id, activeSession?.status, isPaused, setElapsedSeconds, finishSession]);

  function handleImportRaw(rawText: string, fallbackTitle?: string) {
    setImportError(null);
    setImportSuccess(null);
    const result = parseCustomExerciseJson(rawText, fallbackTitle);
    if (!result.ok) {
      setImportError(result.error);
      return;
    }
    addSet(result.data);
    setPastedJson('');
    setImportSuccess(
      `Caderno "${result.data.title}" importado com ${result.data.questions.length} ${result.data.questions.length === 1 ? 'questão' : 'questões'}.`
    );
  }

  function handleFileChange(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }
    const baseName = file.name.replace(/\.json$/i, '');
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      handleImportRaw(content, baseName);
    };
    reader.onerror = () => {
      setImportError('Não foi possível ler o arquivo selecionado.');
    };
    reader.readAsText(file, 'utf-8');
    event.target.value = '';
  }

  function handleDrop(event: React.DragEvent<HTMLDivElement>) {
    event.preventDefault();
    const file = event.dataTransfer.files?.[0];
    if (!file) {
      return;
    }
    const baseName = file.name.replace(/\.json$/i, '');
    const reader = new FileReader();
    reader.onload = () => {
      const content = typeof reader.result === 'string' ? reader.result : '';
      handleImportRaw(content, baseName);
    };
    reader.onerror = () => {
      setImportError('Não foi possível ler o arquivo arrastado.');
    };
    reader.readAsText(file, 'utf-8');
  }

  async function handleCopyExample() {
    try {
      await navigator.clipboard.writeText(CUSTOM_EXERCISE_JSON_EXAMPLE);
      setCopiedExample(true);
      window.setTimeout(() => setCopiedExample(false), 2000);
    } catch {
      setImportError('Não foi possível copiar o modelo automaticamente.');
    }
  }

  function openSetupForSet(target: CustomExerciseSet) {
    setSelectedSetId(target.id);
    setQuestionCount(target.questions.length);
    setUseTimeLimit(false);
    setTimeLimitMinutes(Math.max(10, target.questions.length * 2));
    setShuffleQuestions(false);
    setShuffleOptions(false);
    setView('setup');
  }

  function handleStartSession() {
    if (!selectedSet) {
      return;
    }
    const safeLimit = useTimeLimit
      ? Math.max(1, Math.min(360, Number(timeLimitMinutes) || 1))
      : null;

    const session = startSession(selectedSet.id, {
      questionCount: Math.max(1, Math.min(questionCount, selectedSet.questions.length)),
      timeLimitMinutes: safeLimit,
      shuffleQuestions,
      shuffleOptions,
    });

    if (session) {
      setIsPaused(false);
      setNavFilter('all');
      setRevealedDifficultyIds({});
      setView('exam');
    }
  }

  function handleResumeSession() {
    if (!activeSession || activeSession.status !== 'in_progress') {
      return;
    }
    setIsPaused(false);
    setNavFilter('all');
    setRevealedDifficultyIds({});
    setView('exam');
  }

  function handleConfirmFinish() {
    finishSession();
    setConfirmModal(null);
    setIsPaused(false);
    setRevealedIds({});
    setRevealedDifficultyIds({});
    setResultFilter('all');
    setView('result');
  }

  function handleConfirmExit() {
    setConfirmModal(null);
    setIsPaused(true);
    setView('library');
  }

  function handleConfirmDiscard() {
    discardActiveSession();
    setConfirmModal(null);
    setIsPaused(false);
    setRevealedDifficultyIds({});
    setView('library');
  }

  function handleExportSet(target: CustomExerciseSet) {
    const payload = {
      title: target.title,
      ...(target.description ? { description: target.description } : {}),
      questions: target.questions,
    };
    downloadJsonFile(
      `${sanitizeFilename(target.title)}.json`,
      JSON.stringify(payload, null, 2)
    );
  }

  function getUniqueTopics(questions: CustomExerciseQuestion[]): string[] {
    const set = new Set<string>();
    for (const question of questions) {
      if (question.topic) {
        set.add(question.topic);
      }
    }
    return Array.from(set);
  }

  if (view === 'setup' && selectedSet) {
    const maxQuestions = selectedSet.questions.length;
    const topics = getUniqueTopics(selectedSet.questions);

    return (
      <div className="mx-auto max-w-3xl space-y-6">
        <button
          type="button"
          onClick={() => setView('library')}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para meus cadernos
        </button>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="border-b border-slate-200 pb-4">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
              <FileJson className="h-3.5 w-3.5" />
              Caderno isolado (LocalStorage)
            </span>
            <h2 className="mt-3 text-xl font-semibold text-slate-900">
              {selectedSet.title}
            </h2>
            {selectedSet.description && (
              <p className="mt-1 text-sm text-slate-600">
                {selectedSet.description}
              </p>
            )}
            <p className="mt-2 text-xs text-slate-500">
              {maxQuestions} {maxQuestions === 1 ? 'questão disponível' : 'questões disponíveis'}
              {topics.length > 0 ? ` · ${topics.length} ${topics.length === 1 ? 'tópico' : 'tópicos'}` : ''}
            </p>
          </div>

          <div className="mt-6 space-y-6">
            <div>
              <label
                htmlFor="custom-question-count"
                className="block text-sm font-medium text-slate-800"
              >
                Quantidade de questões
              </label>
              <div className="mt-2 flex flex-wrap items-center gap-3">
                <input
                  id="custom-question-count"
                  type="number"
                  min={1}
                  max={maxQuestions}
                  value={questionCount}
                  onChange={(event) => {
                    const value = Number(event.target.value);
                    if (!Number.isNaN(value)) {
                      setQuestionCount(Math.max(1, Math.min(maxQuestions, value)));
                    }
                  }}
                  className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                />
                <span className="text-sm text-slate-500">de {maxQuestions}</span>
                <div className="flex flex-wrap gap-1.5">
                  {[5, 10, 15, 20, maxQuestions]
                    .filter(
                      (value, index, array) =>
                        value <= maxQuestions && array.indexOf(value) === index
                    )
                    .map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setQuestionCount(preset)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          questionCount === preset
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {preset === maxQuestions ? 'Todas' : preset}
                      </button>
                    ))}
                </div>
              </div>
            </div>

            <div>
              <span className="block text-sm font-medium text-slate-800">
                Controle de tempo
              </span>
              <div className="mt-2 grid gap-3 sm:grid-cols-2">
                <button
                  type="button"
                  onClick={() => setUseTimeLimit(false)}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                    !useTimeLimit
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Clock
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      !useTimeLimit ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Tempo livre
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Cronômetro progressivo, sem encerramento automático.
                    </p>
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => setUseTimeLimit(true)}
                  className={`flex items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                    useTimeLimit
                      ? 'border-indigo-500 bg-indigo-50'
                      : 'border-slate-200 hover:bg-slate-50'
                  }`}
                >
                  <Clock
                    className={`mt-0.5 h-4 w-4 shrink-0 ${
                      useTimeLimit ? 'text-indigo-600' : 'text-slate-400'
                    }`}
                  />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Tempo limite
                    </p>
                    <p className="mt-0.5 text-xs text-slate-500">
                      Contagem regressiva com finalização automática.
                    </p>
                  </div>
                </button>
              </div>

              {useTimeLimit && (
                <div className="mt-3 flex flex-wrap items-center gap-3">
                  <label
                    htmlFor="custom-time-limit"
                    className="text-sm text-slate-600"
                  >
                    Duração (minutos):
                  </label>
                  <input
                    id="custom-time-limit"
                    type="number"
                    min={1}
                    max={360}
                    value={timeLimitMinutes}
                    onChange={(event) => {
                      const value = Number(event.target.value);
                      if (!Number.isNaN(value)) {
                        setTimeLimitMinutes(Math.max(1, Math.min(360, value)));
                      }
                    }}
                    className="w-24 rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm font-medium text-slate-900 focus:border-indigo-500 focus:outline-hidden"
                  />
                  <div className="flex flex-wrap gap-1.5">
                    {[15, 30, 45, 60, 90].map((preset) => (
                      <button
                        key={preset}
                        type="button"
                        onClick={() => setTimeLimitMinutes(preset)}
                        className={`rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                          timeLimitMinutes === preset
                            ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {preset} min
                      </button>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="space-y-3">
              <span className="block text-sm font-medium text-slate-800">
                Ordem de exibição
              </span>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3.5 hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <Shuffle className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Embaralhar questões
                    </p>
                    <p className="text-xs text-slate-500">
                      Sorteia uma ordem diferente a cada tentativa.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={shuffleQuestions}
                  onChange={(event) => setShuffleQuestions(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                />
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-lg border border-slate-200 p-3.5 hover:bg-slate-50">
                <div className="flex items-center gap-3">
                  <Shuffle className="h-4 w-4 text-slate-500" />
                  <div>
                    <p className="text-sm font-medium text-slate-900">
                      Embaralhar alternativas
                    </p>
                    <p className="text-xs text-slate-500">
                      Reorganiza as alternativas mantendo o gabarito correto.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={shuffleOptions}
                  onChange={(event) => setShuffleOptions(event.target.checked)}
                  className="h-4 w-4 rounded border-slate-300 accent-indigo-600"
                />
              </label>
            </div>
          </div>

          {activeSession?.status === 'in_progress' && (
            <div className="mt-6 flex items-start gap-2.5 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <p>
                Você possui uma prova personalizada em andamento ({activeSession.setTitle}).
                Iniciar uma nova substituirá a tentativa atual.
              </p>
            </div>
          )}

          <div className="mt-6 flex flex-wrap justify-end gap-3 border-t border-slate-200 pt-5">
            <button
              type="button"
              onClick={() => setView('library')}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              Cancelar
            </button>
            <button
              type="button"
              onClick={handleStartSession}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Play className="h-4 w-4" />
              Iniciar exercícios
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (view === 'exam' && activeSession && activeSession.status === 'in_progress') {
    const questions = activeSession.questions;
    const currentIndex = Math.max(
      0,
      Math.min(activeSession.currentIndex, questions.length - 1)
    );
    const currentQuestion = questions[currentIndex];
    const selectedAnswer = activeSession.answers[currentQuestion.id];
    const isFlagged = activeSession.flaggedIds.includes(currentQuestion.id);
    const isDifficultyRevealed = Boolean(
      revealedDifficultyIds[currentQuestion.id]
    );

    const answeredCount = questions.filter(
      (item) => Boolean(activeSession.answers[item.id])
    ).length;

    const remainingSeconds =
      activeSession.config.timeLimitMinutes !== null
        ? Math.max(
            0,
            activeSession.config.timeLimitMinutes * 60 - activeSession.elapsedSeconds
          )
        : null;
    const isLowTime = remainingSeconds !== null && remainingSeconds <= 300;

    const filteredIndices = questions
      .map((item, idx) => ({ item, idx }))
      .filter(({ item }) => {
        const hasAnswer = Boolean(activeSession.answers[item.id]);
        const flagged = activeSession.flaggedIds.includes(item.id);
        if (navFilter === 'answered') {
          return hasAnswer;
        }
        if (navFilter === 'unanswered') {
          return !hasAnswer;
        }
        if (navFilter === 'flagged') {
          return flagged;
        }
        return true;
      });

    return (
      <div className="space-y-5">
        <div className="sticky top-16 z-10 rounded-xl border border-slate-200 bg-white/95 p-3.5 shadow-xs backdrop-blur-xs sm:px-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-slate-900">
                {activeSession.setTitle}
              </p>
              <p className="text-xs text-slate-500">
                Respondidas: {answeredCount} de {questions.length} · Questão{' '}
                {currentIndex + 1}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-sm font-semibold tabular-nums ${
                  isLowTime
                    ? 'border-rose-200 bg-rose-50 text-rose-700'
                    : 'border-slate-200 bg-slate-50 text-slate-700'
                }`}
              >
                <Clock className="h-4 w-4" />
                {remainingSeconds !== null
                  ? formatSeconds(remainingSeconds)
                  : formatSeconds(activeSession.elapsedSeconds)}
              </span>

              <button
                type="button"
                onClick={() => setIsPaused((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                {isPaused ? (
                  <>
                    <Play className="h-3.5 w-3.5" />
                    Retomar
                  </>
                ) : (
                  <>
                    <Pause className="h-3.5 w-3.5" />
                    Pausar
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => setConfirmModal('exit')}
                className="rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Sair
              </button>

              <button
                type="button"
                onClick={() => setConfirmModal('finish')}
                className="rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Finalizar
              </button>
            </div>
          </div>
        </div>

        {isPaused ? (
          <div className="mx-auto max-w-lg rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
            <Pause className="mx-auto h-10 w-10 text-indigo-600" />
            <h2 className="mt-4 text-lg font-semibold text-slate-900">
              Prova pausada
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Seu progresso está salvo localmente no navegador. Retome quando estiver pronto.
            </p>
            <button
              type="button"
              onClick={() => setIsPaused(false)}
              className="mt-5 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Play className="h-4 w-4" />
              Continuar prova
            </button>
          </div>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_290px]">
            <div className="space-y-4">
              <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                      Questão {currentIndex + 1} / {questions.length}
                    </span>
                    {currentQuestion.topic && (
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {currentQuestion.topic}
                      </span>
                    )}
                    {currentQuestion.difficulty && (
                      <button
                        type="button"
                        onClick={() =>
                          setRevealedDifficultyIds((prev) => ({
                            ...prev,
                            [currentQuestion.id]: !prev[currentQuestion.id],
                          }))
                        }
                        title={
                          isDifficultyRevealed
                            ? 'Ocultar dificuldade'
                            : 'Mostrar dificuldade'
                        }
                        aria-label={
                          isDifficultyRevealed
                            ? 'Ocultar dificuldade'
                            : 'Mostrar dificuldade'
                        }
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 text-xs font-medium transition-colors ${
                          isDifficultyRevealed
                            ? getDifficultyClasses(currentQuestion.difficulty)
                            : 'border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100'
                        }`}
                      >
                        {isDifficultyRevealed ? (
                          <>
                            <span>
                              {getDifficultyLabel(currentQuestion.difficulty)}
                            </span>
                            <EyeOff className="h-3.5 w-3.5" />
                          </>
                        ) : (
                          <>
                            <Eye className="h-3.5 w-3.5" />
                            <span>Dificuldade</span>
                          </>
                        )}
                      </button>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleFlag(currentQuestion.id)}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                      isFlagged
                        ? 'border-amber-300 bg-amber-50 text-amber-800'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    <Flag className="h-3.5 w-3.5" />
                    {isFlagged ? 'Marcada para revisão' : 'Marcar revisão'}
                  </button>
                </div>

                <p className="mt-5 whitespace-pre-line text-sm leading-relaxed text-slate-800 sm:text-base">
                  {currentQuestion.statement}
                </p>

                {currentQuestion.code && (
                  <div className="mt-4 overflow-hidden rounded-lg border border-slate-800 bg-slate-950">
                    {currentQuestion.codeLanguage && (
                      <div className="flex items-center gap-1.5 border-b border-slate-800 px-3 py-1.5 text-xs font-medium uppercase tracking-wide text-slate-400">
                        <Code2 className="h-3.5 w-3.5" />
                        {currentQuestion.codeLanguage}
                      </div>
                    )}
                    <pre className="overflow-x-auto p-4 text-xs leading-relaxed text-slate-100 sm:text-sm">
                      <code>{currentQuestion.code}</code>
                    </pre>
                  </div>
                )}

                <div className="mt-6 space-y-2.5">
                  {currentQuestion.options.map((option) => {
                    const isSelected = selectedAnswer === option.key;
                    return (
                      <button
                        key={option.key}
                        type="button"
                        onClick={() =>
                          setAnswer(
                            currentQuestion.id,
                            isSelected ? null : option.key
                          )
                        }
                        className={`flex w-full items-start gap-3 rounded-lg border p-3.5 text-left transition-colors ${
                          isSelected
                            ? 'border-indigo-500 bg-indigo-50'
                            : 'border-slate-200 hover:bg-slate-50'
                        }`}
                      >
                        <span
                          className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full border text-xs font-semibold ${
                            isSelected
                              ? 'border-indigo-600 bg-indigo-600 text-white'
                              : 'border-slate-300 text-slate-600'
                          }`}
                        >
                          {option.key}
                        </span>
                        <span className="text-sm leading-relaxed text-slate-800">
                          {option.text}
                        </span>
                      </button>
                    );
                  })}
                </div>

                <div className="mt-6 flex items-center justify-between gap-3 border-t border-slate-200 pt-4">
                  <button
                    type="button"
                    disabled={currentIndex === 0}
                    onClick={() => setCurrentIndex(currentIndex - 1)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3.5 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:opacity-40"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Anterior
                  </button>

                  {currentIndex < questions.length - 1 ? (
                    <button
                      type="button"
                      onClick={() => setCurrentIndex(currentIndex + 1)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
                    >
                      Próxima
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={() => setConfirmModal('finish')}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-emerald-700"
                    >
                      <CheckCircle2 className="h-4 w-4" />
                      Finalizar prova
                    </button>
                  )}
                </div>
              </div>
            </div>

            <aside className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs lg:sticky lg:top-36 lg:self-start">
              <h3 className="text-sm font-semibold text-slate-900">
                Navegação das questões
              </h3>

              <div className="mt-3 flex flex-wrap gap-1.5">
                {(
                  [
                    ['all', 'Todas'],
                    ['answered', 'Respondidas'],
                    ['unanswered', 'Em branco'],
                    ['flagged', 'Revisão'],
                  ] as const
                ).map(([filterKey, label]) => (
                  <button
                    key={filterKey}
                    type="button"
                    onClick={() => setNavFilter(filterKey)}
                    className={`rounded-md border px-2 py-1 text-xs font-medium transition-colors ${
                      navFilter === filterKey
                        ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>

              <div className="mt-4 grid grid-cols-5 gap-2">
                {filteredIndices.map(({ item, idx }) => {
                  const isCurrent = idx === currentIndex;
                  const isAnswered = Boolean(activeSession.answers[item.id]);
                  const flagged = activeSession.flaggedIds.includes(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setCurrentIndex(idx)}
                      className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-semibold transition-colors ${
                        isCurrent
                          ? 'border-indigo-600 bg-indigo-600 text-white'
                          : isAnswered
                            ? 'border-emerald-300 bg-emerald-50 text-emerald-700'
                            : 'border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100'
                      }`}
                    >
                      {idx + 1}
                      {flagged && (
                        <span className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-white bg-amber-500" />
                      )}
                    </button>
                  );
                })}
              </div>

              {filteredIndices.length === 0 && (
                <p className="mt-4 text-center text-xs text-slate-500">
                  Nenhuma questão neste filtro.
                </p>
              )}

              <div className="mt-4 space-y-1 border-t border-slate-200 pt-3 text-xs text-slate-500">
                <p>Em branco: {questions.length - answeredCount}</p>
                <p>Marcadas para revisão: {activeSession.flaggedIds.length}</p>
              </div>
            </aside>
          </div>
        )}

        {confirmModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
            <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
              <h3 className="text-base font-semibold text-slate-900">
                {confirmModal === 'finish'
                  ? 'Finalizar prova personalizada?'
                  : 'Sair da prova em andamento?'}
              </h3>
              <p className="mt-2 text-sm text-slate-600">
                {confirmModal === 'finish'
                  ? `Você respondeu ${answeredCount} de ${questions.length} questões.${
                      answeredCount < questions.length
                        ? ` Restam ${questions.length - answeredCount} em branco.`
                        : ''
                    } Deseja encerrar e ver a correção?`
                  : 'Seu progresso ficará salvo localmente para você retomar depois.'}
              </p>
              <div className="mt-5 flex justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setConfirmModal(null)}
                  className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
                >
                  Continuar na prova
                </button>
                <button
                  type="button"
                  onClick={
                    confirmModal === 'finish'
                      ? handleConfirmFinish
                      : handleConfirmExit
                  }
                  className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
                >
                  {confirmModal === 'finish' ? 'Finalizar e corrigir' : 'Salvar e sair'}
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  if (view === 'result' && activeSession && activeSession.status === 'completed') {
    const questions = activeSession.questions;
    let correctCount = 0;
    let wrongCount = 0;
    let blankCount = 0;

    const topicStatsMap = new Map<string, { total: number; correct: number }>();

    for (const question of questions) {
      const chosen = activeSession.answers[question.id];
      const topicName = question.topic ?? 'Geral';
      const entry = topicStatsMap.get(topicName) ?? { total: 0, correct: 0 };
      entry.total += 1;

      if (!chosen) {
        blankCount += 1;
      } else if (chosen === question.correctAnswer) {
        correctCount += 1;
        entry.correct += 1;
      } else {
        wrongCount += 1;
      }
      topicStatsMap.set(topicName, entry);
    }

    const total = questions.length;
    const percentage = total > 0 ? Math.round((correctCount / total) * 100) : 0;
    const topicStats = Array.from(topicStatsMap.entries()).sort((a, b) =>
      a[0].localeCompare(b[0], 'pt-BR')
    );

    const reviewedQuestions = questions
      .map((question, index) => ({
        question,
        index,
        chosen: activeSession.answers[question.id] ?? null,
      }))
      .filter(({ question, chosen }) => {
        if (resultFilter === 'correct') {
          return chosen === question.correctAnswer;
        }
        if (resultFilter === 'wrong') {
          return Boolean(chosen) && chosen !== question.correctAnswer;
        }
        if (resultFilter === 'blank') {
          return !chosen;
        }
        return true;
      });

    const allNonCorrectRevealed = reviewedQuestions
      .filter(({ question, chosen }) => chosen !== question.correctAnswer)
      .every(({ question }) => Boolean(revealedIds[question.id]));

    function toggleAllRevealed() {
      const next: Record<string, boolean> = { ...revealedIds };
      const targetValue = !allNonCorrectRevealed;
      for (const { question, chosen } of reviewedQuestions) {
        if (chosen !== question.correctAnswer) {
          next[question.id] = targetValue;
        }
      }
      setRevealedIds(next);
    }

    const matchingSet = sets.find((item) => item.id === activeSession.setId);

    return (
      <div className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <button
            type="button"
            onClick={() => setView('library')}
            className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-slate-900"
          >
            <ArrowLeft className="h-4 w-4" />
            Voltar para meus cadernos
          </button>

          {matchingSet && (
            <button
              type="button"
              onClick={() => openSetupForSet(matchingSet)}
              className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <RotateCcw className="h-4 w-4" />
              Refazer caderno
            </button>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h2 className="text-xl font-semibold text-slate-900">
            Resultado: {activeSession.setTitle}
          </h2>
          <p className="mt-1 text-xs text-slate-500">
            Tempo gasto: {formatSeconds(activeSession.elapsedSeconds)}
            {activeSession.config.timeLimitMinutes !== null
              ? ` (limite de ${activeSession.config.timeLimitMinutes} min)`
              : ' (tempo livre)'}
          </p>

          <div className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
            <div className="rounded-lg border border-indigo-200 bg-indigo-50 p-4">
              <p className="text-xs font-medium text-indigo-700">Aproveitamento</p>
              <p className="mt-1 text-2xl font-bold text-indigo-700">
                {percentage}%
              </p>
            </div>
            <div className="rounded-lg border border-emerald-200 bg-emerald-50 p-4">
              <p className="text-xs font-medium text-emerald-700">Acertos</p>
              <p className="mt-1 text-2xl font-bold text-emerald-700">
                {correctCount}
              </p>
            </div>
            <div className="rounded-lg border border-rose-200 bg-rose-50 p-4">
              <p className="text-xs font-medium text-rose-700">Erros</p>
              <p className="mt-1 text-2xl font-bold text-rose-700">
                {wrongCount}
              </p>
            </div>
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-600">Em branco</p>
              <p className="mt-1 text-2xl font-bold text-slate-900">
                {blankCount}
              </p>
            </div>
          </div>

          {topicStats.length > 1 && (
            <div className="mt-6 border-t border-slate-200 pt-5">
              <h3 className="text-sm font-semibold text-slate-900">
                Desempenho por tópico
              </h3>
              <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
                {topicStats.map(([topic, stat]) => {
                  const pct = Math.round((stat.correct / stat.total) * 100);
                  return (
                    <div
                      key={topic}
                      className="rounded-lg border border-slate-200 bg-slate-50 p-3"
                    >
                      <div className="flex items-center justify-between gap-2 text-xs font-medium text-slate-800">
                        <span className="truncate">{topic}</span>
                        <span className="shrink-0 tabular-nums">
                          {stat.correct}/{stat.total} ({pct}%)
                        </span>
                      </div>
                      <div className="mt-2 h-1.5 overflow-hidden rounded-full bg-slate-200">
                        <div
                          className="h-full rounded-full bg-indigo-600 transition-all"
                          style={{ width: `${pct}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        <div className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap gap-1.5">
              {(
                [
                  ['all', `Todas (${total})`],
                  ['wrong', `Erradas (${wrongCount})`],
                  ['correct', `Acertadas (${correctCount})`],
                  ['blank', `Em branco (${blankCount})`],
                ] as const
              ).map(([filterKey, label]) => (
                <button
                  key={filterKey}
                  type="button"
                  onClick={() => setResultFilter(filterKey)}
                  className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                    resultFilter === filterKey
                      ? 'border-indigo-500 bg-indigo-50 text-indigo-700'
                      : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {reviewedQuestions.some(
              ({ question, chosen }) => chosen !== question.correctAnswer
            ) && (
              <button
                type="button"
                onClick={toggleAllRevealed}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                {allNonCorrectRevealed ? (
                  <>
                    <EyeOff className="h-3.5 w-3.5" />
                    Ocultar gabaritos das não acertadas
                  </>
                ) : (
                  <>
                    <Eye className="h-3.5 w-3.5" />
                    Exibir todos os gabaritos
                  </>
                )}
              </button>
            )}
          </div>

          {reviewedQuestions.map(({ question, index, chosen }) => {
            const isCorrect = chosen === question.correctAnswer;
            const isBlank = !chosen;
            const isRevealed = isCorrect || Boolean(revealedIds[question.id]);

            return (
              <div
                key={question.id}
                className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-100 px-2.5 py-0.5 text-xs font-semibold text-slate-700">
                      Questão {index + 1}
                    </span>
                    {question.topic && (
                      <span className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-xs text-slate-600">
                        {question.topic}
                      </span>
                    )}
                    {isCorrect ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-emerald-200 bg-emerald-50 px-2 py-0.5 text-xs font-medium text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        Correta
                      </span>
                    ) : isBlank ? (
                      <span className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        Em branco
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-md border border-rose-200 bg-rose-50 px-2 py-0.5 text-xs font-medium text-rose-700">
                        <XCircle className="h-3.5 w-3.5" />
                        Incorreta
                      </span>
                    )}
                  </div>

                  {!isCorrect && (
                    <button
                      type="button"
                      onClick={() =>
                        setRevealedIds((prev) => ({
                          ...prev,
                          [question.id]: !prev[question.id],
                        }))
                      }
                      className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                    >
                      {isRevealed ? (
                        <>
                          <EyeOff className="h-3.5 w-3.5" />
                          Ocultar gabarito
                        </>
                      ) : (
                        <>
                          <Eye className="h-3.5 w-3.5" />
                          Ver gabarito
                        </>
                      )}
                    </button>
                  )}
                </div>

                <p className="mt-4 whitespace-pre-line text-sm leading-relaxed text-slate-800">
                  {question.statement}
                </p>

                {question.code && (
                  <pre className="mt-3 overflow-x-auto rounded-lg border border-slate-800 bg-slate-950 p-3.5 text-xs leading-relaxed text-slate-100">
                    <code>{question.code}</code>
                  </pre>
                )}

                <div className="mt-4 space-y-2">
                  {question.options.map((option) => {
                    const isUserChoice = chosen === option.key;
                    const isRightOption = option.key === question.correctAnswer;

                    let styleClass = 'border-slate-200 text-slate-700';
                    if (isRevealed && isRightOption) {
                      styleClass =
                        'border-emerald-300 bg-emerald-50 text-emerald-700';
                    } else if (isUserChoice && !isCorrect) {
                      styleClass = 'border-rose-300 bg-rose-50 text-rose-700';
                    }

                    return (
                      <div
                        key={option.key}
                        className={`flex items-start gap-2.5 rounded-lg border p-3 text-sm ${styleClass}`}
                      >
                        <span className="font-semibold">{option.key})</span>
                        <span className="flex-1">{option.text}</span>
                        {isRevealed && isRightOption && (
                          <Check className="mt-0.5 h-4 w-4 shrink-0" />
                        )}
                      </div>
                    );
                  })}
                </div>

                {isRevealed && question.explanation && (
                  <div className="mt-4 rounded-lg border border-indigo-200 bg-indigo-50 p-3.5 text-xs leading-relaxed text-indigo-700">
                    <span className="font-semibold">Comentário: </span>
                    {question.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Exercícios personalizados via JSON
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Espaço independente do catálogo oficial: importe arquivos JSON com suas questões,
              configure tempo e ordem, e treine sem alterar suas estatísticas principais.
              Tudo fica salvo apenas neste navegador.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() => setIsExampleVisible((prev) => !prev)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
            >
              <FileJson className="h-3.5 w-3.5" />
              {isExampleVisible ? 'Ocultar modelo JSON' : 'Ver modelo JSON'}
            </button>
          </div>
        </div>

        {isExampleVisible && (
          <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-xs font-medium text-slate-700">
                Estrutura aceita (também aceita apenas o array de questões ou alternativas como lista de textos):
              </p>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={handleCopyExample}
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  {copiedExample ? (
                    <>
                      <Check className="h-3.5 w-3.5 text-emerald-600" />
                      Copiado
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      Copiar
                    </>
                  )}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    downloadJsonFile(
                      'modelo-exercicios-personalizados.json',
                      CUSTOM_EXERCISE_JSON_EXAMPLE
                    )
                  }
                  className="inline-flex items-center gap-1 rounded-md border border-slate-300 bg-white px-2.5 py-1 text-xs font-medium text-slate-700 hover:bg-slate-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  Baixar modelo
                </button>
              </div>
            </div>
            <pre className="mt-3 max-h-64 overflow-auto rounded-lg border border-slate-800 bg-slate-950 p-3 text-xs leading-relaxed text-slate-100">
              <code>{CUSTOM_EXERCISE_JSON_EXAMPLE}</code>
            </pre>
          </div>
        )}

        <div className="mt-5 flex gap-2 border-b border-slate-200">
          <button
            type="button"
            onClick={() => setImportMode('file')}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              importMode === 'file'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Enviar arquivo .json
          </button>
          <button
            type="button"
            onClick={() => setImportMode('paste')}
            className={`border-b-2 px-3 py-2 text-sm font-medium transition-colors ${
              importMode === 'paste'
                ? 'border-indigo-600 text-indigo-700'
                : 'border-transparent text-slate-500 hover:text-slate-800'
            }`}
          >
            Colar JSON
          </button>
        </div>

        {importMode === 'file' ? (
          <div
            onDragOver={(event) => event.preventDefault()}
            onDrop={handleDrop}
            className="mt-4 flex flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 text-center transition-colors hover:border-indigo-400"
          >
            <Upload className="h-8 w-8 text-indigo-600" />
            <p className="mt-3 text-sm font-medium text-slate-800">
              Arraste um arquivo .json aqui ou clique para selecionar
            </p>
            <p className="mt-1 text-xs text-slate-500">
              O caderno ficará salvo localmente apenas nesta aba.
            </p>
            <input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
            >
              <Upload className="h-4 w-4" />
              Selecionar arquivo JSON
            </button>
          </div>
        ) : (
          <div className="mt-4 space-y-3">
            <textarea
              value={pastedJson}
              onChange={(event) => setPastedJson(event.target.value)}
              rows={8}
              placeholder='Cole aqui o JSON com "title" e "questions"...'
              className="w-full rounded-lg border border-slate-300 bg-white p-3 font-mono text-xs text-slate-900 focus:border-indigo-500 focus:outline-hidden"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleImportRaw(pastedJson)}
                className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                <FileJson className="h-4 w-4" />
                Importar questões
              </button>
            </div>
          </div>
        )}

        {importError && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-700">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{importError}</span>
          </div>
        )}

        {importSuccess && (
          <div className="mt-4 flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-sm text-emerald-700">
            <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{importSuccess}</span>
          </div>
        )}
      </section>

      {activeSession && activeSession.status === 'in_progress' && (
        <section className="rounded-xl border border-indigo-200 bg-indigo-50 p-4 sm:p-5">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-indigo-700">
                Tentativa em andamento
              </p>
              <p className="mt-0.5 text-sm font-semibold text-slate-900">
                {activeSession.setTitle}
              </p>
              <p className="text-xs text-slate-600">
                {Object.keys(activeSession.answers).length} de{' '}
                {activeSession.questions.length} respondidas · Tempo:{' '}
                {formatSeconds(activeSession.elapsedSeconds)}
              </p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setConfirmModal('discard')}
                className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
              >
                Descartar
              </button>
              <button
                type="button"
                onClick={handleResumeSession}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
              >
                <Play className="h-3.5 w-3.5" />
                Retomar prova
              </button>
            </div>
          </div>
        </section>
      )}

      <section className="space-y-3">
        <h3 className="text-base font-semibold text-slate-900">
          Meus cadernos salvos ({sets.length})
        </h3>

        {sets.length === 0 ? (
          <div className="rounded-xl border border-slate-200 bg-white p-8 text-center">
            <FileJson className="mx-auto h-9 w-9 text-slate-400" />
            <p className="mt-3 text-sm font-medium text-slate-700">
              Nenhum caderno importado ainda
            </p>
            <p className="mt-1 text-xs text-slate-500">
              Envie ou cole um arquivo JSON acima para começar a treinar.
            </p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {sets.map((item) => {
              const topics = getUniqueTopics(item.questions);
              const lastAttempt = history.find((h) => h.setId === item.id);

              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <h4 className="text-sm font-semibold text-slate-900">
                        {item.title}
                      </h4>
                      <span className="shrink-0 rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700">
                        {item.questions.length}{' '}
                        {item.questions.length === 1 ? 'questão' : 'questões'}
                      </span>
                    </div>

                    {item.description && (
                      <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
                        {item.description}
                      </p>
                    )}

                    {topics.length > 0 && (
                      <div className="mt-3 flex flex-wrap gap-1.5">
                        {topics.slice(0, 5).map((topic) => (
                          <span
                            key={topic}
                            className="rounded-md border border-slate-200 bg-slate-50 px-2 py-0.5 text-[11px] font-medium text-slate-600"
                          >
                            {topic}
                          </span>
                        ))}
                        {topics.length > 5 && (
                          <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-500">
                            +{topics.length - 5}
                          </span>
                        )}
                      </div>
                    )}

                    <p className="mt-3 text-[11px] text-slate-500">
                      Importado em {formatDateTime(item.createdAt)}
                      {lastAttempt
                        ? ` · Último resultado: ${lastAttempt.correctCount}/${lastAttempt.totalQuestions} (${lastAttempt.percentage}%)`
                        : ''}
                    </p>
                  </div>

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-200 pt-3">
                    <div className="flex gap-1.5">
                      <button
                        type="button"
                        onClick={() => handleExportSet(item)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-50"
                        title="Baixar arquivo JSON"
                      >
                        <Download className="h-3.5 w-3.5" />
                        JSON
                      </button>
                      <button
                        type="button"
                        onClick={() => setPendingDeleteSetId(item.id)}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-rose-700 hover:bg-rose-50"
                        title="Excluir caderno"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => openSetupForSet(item)}
                      className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                    >
                      <Play className="h-3.5 w-3.5" />
                      Configurar e iniciar
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {history.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-3">
            <h3 className="text-sm font-semibold text-slate-900">
              Histórico desta aba ({history.length})
            </h3>
            <button
              type="button"
              onClick={clearHistory}
              className="text-xs font-medium text-rose-700 hover:underline"
            >
              Limpar histórico
            </button>
          </div>
          <div className="mt-3 divide-y divide-slate-200">
            {history.slice(0, 10).map((entry) => (
              <div
                key={entry.id}
                className="flex flex-wrap items-center justify-between gap-3 py-2.5 text-sm"
              >
                <div className="min-w-0">
                  <p className="truncate font-medium text-slate-800">
                    {entry.setTitle}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatDateTime(entry.completedAt)} · Tempo:{' '}
                    {formatSeconds(entry.elapsedSeconds)}
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <span className="rounded-md border border-indigo-200 bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700 tabular-nums">
                    {entry.correctCount}/{entry.totalQuestions} ({entry.percentage}%)
                  </span>
                  <button
                    type="button"
                    onClick={() => deleteHistoryItem(entry.id)}
                    className="rounded-md p-1 text-slate-400 hover:bg-slate-100 hover:text-rose-700"
                    aria-label="Excluir registro do histórico"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </section>
      )}

      {confirmModal === 'discard' && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 className="text-base font-semibold text-slate-900">
              Descartar tentativa em andamento?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              As respostas desta tentativa serão apagadas. Seu caderno de questões continuará salvo.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setConfirmModal(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDiscard}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Descartar
              </button>
            </div>
          </div>
        </div>
      )}

      {pendingDeleteSetId && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs">
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3 className="text-base font-semibold text-slate-900">
              Excluir caderno de exercícios?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Esta ação remove o caderno salvo localmente neste navegador.
            </p>
            <div className="mt-5 flex justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPendingDeleteSetId(null)}
                className="rounded-lg border border-slate-300 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={() => {
                  deleteSet(pendingDeleteSetId);
                  setPendingDeleteSetId(null);
                }}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Excluir
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
