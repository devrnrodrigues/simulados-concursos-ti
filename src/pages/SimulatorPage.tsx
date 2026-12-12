import {
  AlertTriangle,
  ArrowRight,
  Calendar,
  CheckCircle2,
  ClipboardCheck,
  Clock,
  FileText,
  Filter,
  Loader2,
  PauseCircle,
  Play,
  RotateCcw,
  Shuffle,
  Trash2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { RedoCustomSimulatorModal } from '../components/simulator/RedoCustomSimulatorModal';
import {
  drawRandomQuestionRefs,
  filterQuestionBank,
  loadQuestionBankForExams,
} from '../services/questionBankService';
import {
  readPersistedCustomAttempt,
  useCustomAttemptStore,
} from '../stores/useCustomAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useSettingsStore } from '../stores/useSettingsStore';
import type {
  BankObjectiveQuestion,
  CustomSimulatorConfig,
  CustomSimulatorFilters,
} from '../types/customSimulator';
import {
  deleteCustomSimulatorPermanently,
  readCompletedCustomResults,
  readCustomSimulators,
  saveCustomSimulator,
} from '../utils/customSimulatorStorage';

function toggleSelection(list: string[], value: string): string[] {
  return list.includes(value)
    ? list.filter((item) => item !== value)
    : [...list, value];
}

function formatRemainingMs(ms: number): string {
  const totalSeconds = Math.max(0, Math.ceil(ms / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

export function SimulatorPage() {
  const navigate = useNavigate();
  const {
    exams,
    isLoading: isLoadingCatalog,
    error: catalogError,
    loadExamCatalog,
  } = useExamCatalogStore();

  const defaultQuestionCount = useSettingsStore(
    (state) => state.defaultQuestionCount
  );
  const defaultDurationMinutes = useSettingsStore(
    (state) => state.defaultDurationMinutes
  );

  const [questionPool, setQuestionPool] = useState<BankObjectiveQuestion[]>([]);
  const [isLoadingBank, setIsLoadingBank] = useState(false);
  const [selectedExamIds, setSelectedExamIds] = useState<string[]>([]);
  const [filters, setFilters] = useState<CustomSimulatorFilters>({
    boards: [],
    subjects: [],
    topics: [],
    subtopics: [],
    difficulties: [],
  });
  const [title, setTitle] = useState('');
  const [requestedCount, setRequestedCount] =
    useState<number>(defaultQuestionCount);
  const [durationInput, setDurationInput] = useState<string>(
    defaultDurationMinutes !== null ? String(defaultDurationMinutes) : ''
  );
  const [isInsufficientModalOpen, setIsInsufficientModalOpen] = useState(false);
  const [savedSimulators, setSavedSimulators] = useState<CustomSimulatorConfig[]>(
    () => readCustomSimulators()
  );
  const [simulatorToDelete, setSimulatorToDelete] =
    useState<CustomSimulatorConfig | null>(null);
  const [simulatorToRedo, setSimulatorToRedo] =
    useState<CustomSimulatorConfig | null>(null);
  const completedCustomResults = readCompletedCustomResults();

  const { clearAttemptIfMatches } = useCustomAttemptStore();

  useEffect(() => {
    void loadExamCatalog();
  }, [loadExamCatalog]);

  useEffect(() => {
    if (exams.length === 0) {
      return;
    }

    let isCancelled = false;

    const loadBank = async () => {
      setIsLoadingBank(true);
      const pool = await loadQuestionBankForExams(exams);
      if (!isCancelled) {
        setQuestionPool(pool);
        setSelectedExamIds(exams.map((exam) => exam.id));
        setIsLoadingBank(false);
      }
    };

    void loadBank();

    return () => {
      isCancelled = true;
    };
  }, [exams]);

  const poolForSelectedExams = useMemo(
    () =>
      questionPool.filter((item) => selectedExamIds.includes(item.examId)),
    [questionPool, selectedExamIds]
  );

  const availableBoards = useMemo(
    () =>
      Array.from(
        new Set(poolForSelectedExams.map((item) => item.board).filter(Boolean))
      ).sort(),
    [poolForSelectedExams]
  );

  const availableSubjects = useMemo(
    () =>
      Array.from(
        new Set(
          poolForSelectedExams
            .map((item) => item.question.subjectName)
            .filter((val): val is string => Boolean(val))
        )
      ),
    [poolForSelectedExams]
  );

  const availableTopics = useMemo(
    () =>
      Array.from(
        new Set(
          poolForSelectedExams
            .map((item) => item.question.topic)
            .filter((val): val is string => Boolean(val))
        )
      ).sort(),
    [poolForSelectedExams]
  );

  const availableSubtopics = useMemo(
    () =>
      Array.from(
        new Set(
          poolForSelectedExams
            .map((item) => item.question.subtopic)
            .filter((val): val is string => Boolean(val))
        )
      ).sort(),
    [poolForSelectedExams]
  );

  const availableDifficulties = useMemo(
    () =>
      Array.from(
        new Set(
          poolForSelectedExams
            .map((item) => item.question.difficulty)
            .filter((val): val is string => Boolean(val))
        )
      ).sort(),
    [poolForSelectedExams]
  );

  const filteredPool = useMemo(() => {
    if (selectedExamIds.length === 0) {
      return [];
    }
    return filterQuestionBank(questionPool, selectedExamIds, filters);
  }, [questionPool, selectedExamIds, filters]);

  const availableCount = filteredPool.length;
  const parsedDuration =
    durationInput.trim() === '' ? null : Number(durationInput);
  const validDuration =
    parsedDuration !== null && Number.isFinite(parsedDuration) && parsedDuration > 0
      ? Math.floor(parsedDuration)
      : null;

  const startCustomSimulator = (finalCount: number) => {
    const refs = drawRandomQuestionRefs(filteredPool, finalCount);
    const id = `custom-${Date.now()}`;
    const trimmedTitle = title.trim();

    const config: CustomSimulatorConfig = {
      id,
      title: trimmedTitle || 'Simulado Personalizado',
      createdAt: Date.now(),
      sourceExamIds: selectedExamIds,
      filters,
      requestedCount: finalCount,
      durationMinutes: validDuration,
      questionRefs: refs,
    };

    saveCustomSimulator(config);
    setSavedSimulators(readCustomSimulators());
    setIsInsufficientModalOpen(false);
    navigate(`/simulado/personalizado/${id}`);
  };

  const handleConfirmDelete = () => {
    if (!simulatorToDelete) {
      return;
    }

    deleteCustomSimulatorPermanently(simulatorToDelete.id);
    clearAttemptIfMatches(simulatorToDelete.id);
    setSavedSimulators(readCustomSimulators());
    setSimulatorToDelete(null);
  };

  const handleSubmit = (event: React.FormEvent) => {
    event.preventDefault();

    if (availableCount === 0 || requestedCount < 1) {
      return;
    }

    if (requestedCount > availableCount) {
      setIsInsufficientModalOpen(true);
      return;
    }

    startCustomSimulator(requestedCount);
  };

  if (isLoadingCatalog || isLoadingBank) {
    return (
      <section
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Carregando banco de questões
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Reunindo as questões das provas cadastradas...
        </p>
      </section>
    );
  }

  if (catalogError) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6" role="alert">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <h2 className="text-sm font-semibold text-rose-900">
              Erro ao carregar as provas cadastradas
            </h2>
            <p className="mt-1 text-sm text-rose-700">{catalogError}</p>
          </div>
        </div>
      </section>
    );
  }

  if (exams.length === 0 || questionPool.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <ClipboardCheck className="mx-auto h-8 w-8 text-slate-400" />
        <h2 className="mt-3 text-base font-semibold text-slate-900">
          Nenhuma questão disponível no banco
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Cadastre provas com questões objetivas para montar simulados personalizados.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
      >
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
              <Filter className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-base font-semibold text-slate-900">
                Criar Simulado Personalizado
              </h2>
              <p className="text-xs text-slate-500">
                Sorteio aleatório sem repetição a partir do banco oficial de provas
              </p>
            </div>
          </div>

          <span
            className={`rounded-lg px-3 py-1.5 text-xs font-semibold ${
              availableCount > 0
                ? 'bg-emerald-50 text-emerald-700'
                : 'bg-amber-50 text-amber-800'
            }`}
          >
            {availableCount}{' '}
            {availableCount === 1
              ? 'questão disponível'
              : 'questões disponíveis'}
          </span>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="text-sm font-medium text-slate-800">
              Provas de origem
            </label>
            <div className="flex gap-3 text-xs font-medium">
              <button
                type="button"
                onClick={() => setSelectedExamIds(exams.map((e) => e.id))}
                className="text-indigo-600 hover:text-indigo-700"
              >
                Selecionar todas
              </button>
              <button
                type="button"
                onClick={() => setSelectedExamIds([])}
                className="text-slate-500 hover:text-slate-700"
              >
                Limpar
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {exams.map((exam) => {
              const isChecked = selectedExamIds.includes(exam.id);
              const examAvailableCount = questionPool.filter(
                (item) => item.examId === exam.id
              ).length;
              return (
                <label
                  key={exam.id}
                  className={`flex cursor-pointer items-start gap-3 rounded-lg border p-3 text-sm transition-colors ${
                    isChecked
                      ? 'border-indigo-300 bg-indigo-50/50'
                      : 'border-slate-200 bg-white hover:bg-slate-50'
                  }`}
                >
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={() =>
                      setSelectedExamIds((prev) =>
                        toggleSelection(prev, exam.id)
                      )
                    }
                    className="mt-1 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-600"
                  />
                  <div className="min-w-0">
                    <p className="font-medium text-slate-900">{exam.title}</p>
                    <p className="text-xs text-slate-500">
                      {exam.board} · {examAvailableCount}{' '}
                      {examAvailableCount === 1
                        ? 'questão disponível'
                        : 'questões disponíveis'}
                    </p>
                  </div>
                </label>
              );
            })}
          </div>
        </div>

        {availableBoards.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Bancas (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableBoards.map((board) => {
                const active = filters.boards.includes(board);
                return (
                  <button
                    key={board}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        boards: toggleSelection(prev.boards, board),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {board}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {availableSubjects.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Disciplinas (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSubjects.map((subject) => {
                const active = filters.subjects.includes(subject);
                return (
                  <button
                    key={subject}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        subjects: toggleSelection(prev.subjects, subject),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {subject}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {availableTopics.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Assuntos (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableTopics.map((topic) => {
                const active = filters.topics.includes(topic);
                return (
                  <button
                    key={topic}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        topics: toggleSelection(prev.topics, topic),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {topic}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {availableSubtopics.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Subassuntos (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableSubtopics.map((subtopic) => {
                const active = filters.subtopics.includes(subtopic);
                return (
                  <button
                    key={subtopic}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        subtopics: toggleSelection(prev.subtopics, subtopic),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {subtopic}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        {availableDifficulties.length > 0 && (
          <div className="space-y-2">
            <p className="text-sm font-medium text-slate-800">
              Dificuldade (opcional)
            </p>
            <div className="flex flex-wrap gap-2">
              {availableDifficulties.map((difficulty) => {
                const active = filters.difficulties.includes(difficulty);
                return (
                  <button
                    key={difficulty}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        difficulties: toggleSelection(
                          prev.difficulties,
                          difficulty
                        ),
                      }))
                    }
                    className={`rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                      active
                        ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    {difficulty}
                  </button>
                );
              })}
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <label
              htmlFor="custom-title"
              className="block text-sm font-medium text-slate-800"
            >
              Nome do simulado
            </label>
            <input
              id="custom-title"
              type="text"
              value={title}
              onChange={(event) => setTitle(event.target.value)}
              placeholder="Simulado Personalizado"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="custom-count"
              className="block text-sm font-medium text-slate-800"
            >
              Quantidade de questões
            </label>
            <input
              id="custom-count"
              type="number"
              min={1}
              value={requestedCount}
              onChange={(event) =>
                setRequestedCount(Math.max(1, Number(event.target.value) || 1))
              }
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="custom-duration"
              className="block text-sm font-medium text-slate-800"
            >
              Duração em minutos (opcional)
            </label>
            <input
              id="custom-duration"
              type="number"
              min={1}
              value={durationInput}
              onChange={(event) => setDurationInput(event.target.value)}
              placeholder="Sem limite"
              className="mt-1.5 w-full rounded-lg border border-slate-300 px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>
        </div>

        {availableCount === 0 && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Nenhuma questão disponível para os filtros selecionados. Ajuste as provas ou os filtros acima.
          </div>
        )}

        {availableCount > 0 && requestedCount > availableCount && (
          <div className="rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800">
            Você solicitou {requestedCount} questões, mas apenas {availableCount}{' '}
            estão disponíveis com os filtros selecionados.
          </div>
        )}

        <div className="flex justify-end border-t border-slate-100 pt-4">
          <button
            type="submit"
            disabled={availableCount === 0 || requestedCount < 1}
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:bg-slate-200 disabled:text-slate-500"
          >
            <Shuffle className="h-4 w-4" />
            Gerar e iniciar simulado
          </button>
        </div>
      </form>

      {savedSimulators.length > 0 && (
        <section className="space-y-4">
          <h3 className="text-base font-semibold text-slate-900">
            Simulados Personalizados Salvos ({savedSimulators.length})
          </h3>

          <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
            {savedSimulators.map((sim) => {
              const attempt = readPersistedCustomAttempt(sim.id);
              const simCompletedResults = completedCustomResults.filter(
                (r) => r.customId === sim.id
              );
              const latestCompleted = simCompletedResults[0];
              const answeredCount = attempt
                ? Object.keys(attempt.objectiveAnswers).length
                : 0;

              const status = !attempt
                ? 'not_started'
                : attempt.isCompleted || attempt.status === 'completed'
                  ? 'completed'
                  : attempt.status === 'paused'
                    ? 'paused'
                    : 'in_progress';

              const actionLabel =
                status === 'completed'
                  ? 'Consultar'
                  : status === 'paused'
                    ? 'Retomar'
                    : status === 'in_progress'
                      ? 'Continuar'
                      : 'Iniciar';

              return (
                <article
                  key={sim.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs"
                >
                  <div>
                    <div className="flex items-center justify-between gap-2">
                      <h4 className="font-semibold text-slate-900">
                        {sim.title}
                      </h4>
                      {status === 'completed' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-3.5 w-3.5" />
                          Concluído
                        </span>
                      )}
                      {status === 'paused' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-xs font-medium text-amber-800">
                          <PauseCircle className="h-3.5 w-3.5" />
                          Interrompido
                        </span>
                      )}
                      {status === 'in_progress' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700">
                          Em andamento
                        </span>
                      )}
                      {status === 'not_started' && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700">
                          Não iniciado
                        </span>
                      )}
                    </div>

                    <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(sim.createdAt).toLocaleString('pt-BR')}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <FileText className="h-3.5 w-3.5" />
                        {answeredCount}/{sim.questionRefs.length} respondidas
                      </span>
                      {status === 'paused' &&
                      attempt?.remainingMs !== null &&
                      attempt?.remainingMs !== undefined ? (
                        <span className="inline-flex items-center gap-1 font-medium text-amber-700">
                          <Clock className="h-3.5 w-3.5" />
                          Restante: {formatRemainingMs(attempt.remainingMs)}
                        </span>
                      ) : (
                        sim.durationMinutes && (
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-3.5 w-3.5" />
                            {sim.durationMinutes} min
                          </span>
                        )
                      )}
                    </div>
                  </div>

                  <div className="flex flex-wrap items-center justify-end gap-2 border-t border-slate-100 pt-3">
                    {status !== 'completed' && (
                      <button
                        type="button"
                        onClick={() => setSimulatorToDelete(sim)}
                        className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 text-xs font-semibold text-rose-700 transition-colors hover:text-rose-800"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                        Excluir
                      </button>
                    )}

                    {status === 'completed' && (
                      <>
                        <Link
                          to={
                            latestCompleted
                              ? `/resultado/personalizado/${sim.id}?attemptId=${latestCompleted.attemptId}`
                              : `/resultado/personalizado/${sim.id}`
                          }
                          className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-300 bg-emerald-50 px-3 py-1.5 text-xs font-semibold text-emerald-700 hover:bg-emerald-100"
                        >
                          Ver resultado
                          {latestCompleted
                            ? ` (Tentativa nº ${latestCompleted.attemptNumber})`
                            : ''}
                          <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                        <button
                          type="button"
                          onClick={() => setSimulatorToRedo(sim)}
                          className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          Refazer simulado
                        </button>
                      </>
                    )}

                    {status !== 'completed' && (
                      <Link
                        to={`/simulado/personalizado/${sim.id}`}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        <Play className="h-3.5 w-3.5 fill-current" />
                        {actionLabel}
                      </Link>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {simulatorToRedo && (
        <RedoCustomSimulatorModal
          config={simulatorToRedo}
          onClose={() => setSimulatorToRedo(null)}
        />
      )}

      {simulatorToDelete && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-custom-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-delete-custom-title"
              className="text-lg font-semibold text-slate-900"
            >
              Excluir simulado personalizado?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Esta ação é definitiva. A configuração de{' '}
              <span className="font-semibold text-slate-900">
                {simulatorToDelete.title}
              </span>
              , suas questões sorteadas e todo o progresso salvo serão removidos permanentemente. As questões originais do banco de provas não serão afetadas.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setSimulatorToDelete(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Excluir permanentemente
              </button>
            </div>
          </div>
        </div>
      )}

      {isInsufficientModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="insufficient-questions-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="insufficient-questions-title"
              className="text-lg font-semibold text-slate-900"
            >
              Quantidade insuficiente de questões
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Você solicitou {requestedCount} questões, mas apenas{' '}
              <span className="font-semibold text-slate-900">
                {availableCount}
              </span>{' '}
              estão disponíveis para os filtros selecionados. Deseja iniciar o simulado mesmo assim com {availableCount}{' '}
              {availableCount === 1 ? 'questão' : 'questões'}?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsInsufficientModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Ajustar filtros
              </button>
              <button
                type="button"
                onClick={() => startCustomSimulator(availableCount)}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Iniciar com {availableCount} questões
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
