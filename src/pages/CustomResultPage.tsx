import {
  AlertTriangle,
  ArrowLeft,
  Ban,
  CheckCircle2,
  Loader2,
  MinusCircle,
  Percent,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import {
  Link,
  useLocation,
  useNavigate,
  useParams,
  useSearchParams,
} from 'react-router-dom';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import { useSectionPersistenceStore } from '../stores/useSectionPersistenceStore';
import { AttemptConfirmationModal } from '../components/simulator/AttemptConfirmationModal';
import { RedoCustomSimulatorModal } from '../components/simulator/RedoCustomSimulatorModal';
import { ResultAnswerToggleButton } from '../components/simulator/ResultAnswerToggleButton';
import {
  CodeBlockView,
  QuestionTableView,
  RichStatement,
  SafeQuestionImage,
} from '../components/simulator/RichContent';
import { resolveCustomSimulatorQuestions } from '../services/questionBankService';
import {
  readPersistedCustomAttempt,
  useCustomAttemptStore,
} from '../stores/useCustomAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import type { BankObjectiveQuestion } from '../types/customSimulator';
import { buildCustomResumeDetails } from '../utils/attemptConfirmation';
import {
  getCompletedCustomResult,
  getCustomSimulatorById,
  saveCompletedCustomResult,
} from '../utils/customSimulatorStorage';
import {
  gradeCustomObjectiveQuestions,
  type QuestionCorrectionStatus,
} from '../utils/examGrading';
import { formatQuestionOriginLabel } from '../utils/questionOrigin';

type ResultFilter = 'all' | QuestionCorrectionStatus;

const STATUS_BADGE_MAP: Record<
  QuestionCorrectionStatus,
  { label: string; className: string }
> = {
  correct: {
    label: 'Acerto',
    className: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  },
  incorrect: {
    label: 'Erro',
    className: 'bg-rose-50 text-rose-700 border-rose-200',
  },
  blank: {
    label: 'Em branco',
    className: 'bg-slate-100 text-slate-700 border-slate-200',
  },
  annulled: {
    label: 'Anulada',
    className: 'bg-amber-50 text-amber-800 border-amber-200',
  },
  no_answer_key: {
    label: 'Sem gabarito',
    className: 'bg-slate-100 text-slate-600 border-slate-200',
  },
};

export function CustomResultPage() {
  const { customId } = useParams<{ customId: string }>();
  const { pathname, search } = useLocation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const attemptIdParam = searchParams.get('attemptId');
  const routeKey = `${pathname}${search}`;
  const persistedFilter = useSectionPersistenceStore(
    (state) => state.resultFilters[routeKey]
  );
  const setResultFilter = useSectionPersistenceStore(
    (state) => state.setResultFilter
  );
  const filter: ResultFilter =
    persistedFilter === 'correct' ||
    persistedFilter === 'incorrect' ||
    persistedFilter === 'blank' ||
    persistedFilter === 'annulled'
      ? persistedFilter
      : 'all';
  const setFilter = (nextFilter: ResultFilter) => {
    setResultFilter(routeKey, nextFilter);
  };
  const [isRedoModalOpen, setIsRedoModalOpen] = useState(false);
  const [revealedQuestionKeys, setRevealedQuestionKeys] = useState<
    Record<string, boolean>
  >({});

  const toggleRevealQuestion = (key: string) => {
    setRevealedQuestionKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };
  const [resolvedQuestions, setResolvedQuestions] = useState<
    BankObjectiveQuestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);

  usePersistedScroll(!isLoading);

  const { exams, hasLoaded: hasLoadedCatalog, loadExamCatalog } =
    useExamCatalogStore();
  const {
    attemptId: storeAttemptId,
    objectiveAnswers: storeObjectiveAnswers,
    isTimeUp: storeIsTimeUp,
    isCompleted: storeIsCompleted,
    completedAt: storeCompletedAt,
    initCustomAttempt,
  } = useCustomAttemptStore();

  const config = customId ? getCustomSimulatorById(customId) : null;
  const storedRecord = customId
    ? getCompletedCustomResult(customId, attemptIdParam)
    : null;
  const isCompleted = Boolean(storedRecord) || storeIsCompleted;
  const effectiveObjectiveAnswers =
    storedRecord?.objectiveAnswers ?? storeObjectiveAnswers;
  const effectiveCompletedAt = storedRecord?.completedAt ?? storeCompletedAt;
  const effectiveIsTimeUp = storedRecord?.isTimeUp ?? storeIsTimeUp;

  useEffect(() => {
    if (!hasLoadedCatalog) {
      void loadExamCatalog();
    }
  }, [hasLoadedCatalog, loadExamCatalog]);

  useEffect(() => {
    if (!customId || !config) {
      setIsLoading(false);
      return;
    }

    const existingAttempt = readPersistedCustomAttempt(customId);
    if (existingAttempt?.isCompleted) {
      initCustomAttempt(customId, config.durationMinutes);
    }

    let isCancelled = false;

    const resolve = async () => {
      setIsLoading(true);
      setLoadError(null);
      try {
        const items = await resolveCustomSimulatorQuestions(
          config.questionRefs,
          exams
        );
        if (!isCancelled) {
          setResolvedQuestions(items);
          setIsLoading(false);
        }
      } catch (err) {
        if (!isCancelled) {
          setLoadError(
            err instanceof Error
              ? err.message
              : 'Erro ao carregar os dados das questões.'
          );
          setIsLoading(false);
        }
      }
    };

    void resolve();

    return () => {
      isCancelled = true;
    };
  }, [customId, config?.id, exams, initCustomAttempt]);

  const graded = useMemo(
    () =>
      gradeCustomObjectiveQuestions(
        resolvedQuestions,
        effectiveObjectiveAnswers
      ),
    [resolvedQuestions, effectiveObjectiveAnswers]
  );

  useEffect(() => {
    if (
      !customId ||
      !config ||
      !storeAttemptId ||
      !storeIsCompleted ||
      !storeCompletedAt ||
      attemptIdParam ||
      resolvedQuestions.length === 0
    ) {
      return;
    }

    saveCompletedCustomResult({
      attemptId: storeAttemptId,
      customId,
      title: config.title,
      completedAt: storeCompletedAt,
      isTimeUp: storeIsTimeUp,
      totalQuestions: graded.total,
      correctCount: graded.correctCount,
      incorrectCount: graded.incorrectCount,
      blankCount: graded.blankCount,
      annulledCount: graded.annulledCount,
      accuracyPercentage: graded.accuracyPercentage,
      objectiveAnswers: { ...storeObjectiveAnswers },
    });
  }, [
    customId,
    attemptIdParam,
    config,
    storeAttemptId,
    storeIsCompleted,
    storeCompletedAt,
    storeIsTimeUp,
    storeObjectiveAnswers,
    resolvedQuestions.length,
    graded,
  ]);

  if (!customId || !config) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-sm font-medium text-rose-800">
          Simulado personalizado não encontrado.
        </p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <section
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Calculando resultado
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Conferindo as respostas sorteadas com o gabarito oficial...
        </p>
      </section>
    );
  }

  if (loadError) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6" role="alert">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <p className="text-sm text-rose-800">{loadError}</p>
        </div>
      </section>
    );
  }

  if (!isCompleted) {
    const persisted = customId ? readPersistedCustomAttempt(customId) : null;
    const isResume = Boolean(persisted && !persisted.isCompleted);

    return (
      <>
        <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
          <h2 className="text-lg font-semibold text-slate-900">
            Simulado ainda não finalizado
          </h2>
          <p className="mt-1 text-sm text-slate-600">
            Finalize o simulado personalizado para consultar a correção.
          </p>
          <button
            type="button"
            onClick={() => setIsConfirmModalOpen(true)}
            className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
          >
            Ir para o simulado
          </button>
        </section>

        <AttemptConfirmationModal
          isOpen={isConfirmModalOpen}
          mode={isResume ? 'resume' : 'start'}
          examTitle={config.title}
          startDetails={{
            objectiveCount: config.questionRefs.length,
            discursiveCount: 0,
            durationMinutes: config.durationMinutes,
          }}
          resumeDetails={
            persisted
              ? buildCustomResumeDetails(persisted, config.questionRefs.length)
              : undefined
          }
          onCancel={() => setIsConfirmModalOpen(false)}
          onConfirm={() => {
            setIsConfirmModalOpen(false);
            navigate(`/simulado/personalizado/${customId}`);
          }}
        />
      </>
    );
  }

  const filteredItems =
    filter === 'all'
      ? graded.items
      : graded.items.filter((entry) => entry.status === filter);

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to="/simulado"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar aos simulados personalizados
          </Link>
          <div className="mt-1 flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-semibold text-slate-900">
              {config.title}
            </h2>
            {storedRecord?.attemptNumber && (
              <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                Tentativa nº {storedRecord.attemptNumber}
              </span>
            )}
          </div>
          {effectiveCompletedAt && (
            <p className="mt-1 text-xs text-slate-500">
              Concluído em {new Date(effectiveCompletedAt).toLocaleString('pt-BR')}
              {effectiveIsTimeUp ? ' (tempo esgotado)' : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/desempenho"
            className="inline-flex shrink-0 items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Ver histórico em Desempenho
          </Link>
          <button
            type="button"
            onClick={() => setIsRedoModalOpen(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Refazer simulado
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-5">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Acertos
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-900">
            {graded.correctCount}
          </p>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-rose-700">
            <XCircle className="h-4 w-4" />
            Erros
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-900">
            {graded.incorrectCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <MinusCircle className="h-4 w-4" />
            Em branco
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {graded.blankCount}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
            <Ban className="h-4 w-4" />
            Anuladas
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-900">
            {graded.annulledCount}
          </p>
        </div>

        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-5 shadow-xs lg:col-span-1">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Percent className="h-4 w-4 text-indigo-600" />
            Aproveitamento
          </div>
          {graded.accuracyPercentage !== null ? (
            <>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {graded.accuracyPercentage}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Sobre {graded.evaluatedCount} respondidas
              </p>
            </>
          ) : (
            <p className="mt-2 text-xs text-slate-500">Não calculável</p>
          )}
        </div>
      </section>

      <section className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <h3 className="text-base font-semibold text-slate-900">
            Revisão das Questões ({graded.total})
          </h3>

          <div className="flex flex-wrap gap-2 text-xs font-medium">
            {(
              [
                { id: 'all', label: `Todas (${graded.total})` },
                { id: 'correct', label: `Acertos (${graded.correctCount})` },
                { id: 'incorrect', label: `Erros (${graded.incorrectCount})` },
                { id: 'blank', label: `Em branco (${graded.blankCount})` },
                { id: 'annulled', label: `Anuladas (${graded.annulledCount})` },
                ...(graded.withoutKeyCount > 0
                  ? ([
                      {
                        id: 'no_answer_key',
                        label: `Sem gabarito (${graded.withoutKeyCount})`,
                      },
                    ] as const)
                  : []),
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setFilter(tab.id)}
                className={`rounded-lg border px-3 py-1.5 transition-colors ${
                  filter === tab.id
                    ? 'border-indigo-600 bg-indigo-50 text-indigo-700'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4">
          {filteredItems.map(
            ({ index, item, selectedOption, status, pointsEarned, maxPoints }) => {
            const badge = STATUS_BADGE_MAP[status];
            const { question } = item;
            const questionKey = `${item.examId}::${question.id}`;
            const canRevealAnswer =
              status !== 'correct' &&
              status !== 'no_answer_key' &&
              !question.isAnnulled &&
              Boolean(question.correctOption);
            const isRevealed = Boolean(revealedQuestionKeys[questionKey]);
            const shouldRevealAnswer = status === 'correct' || isRevealed;
            const sharedContext = question.sharedContextId
              ? item.sharedContexts.find(
                  (ctx) => ctx.id === question.sharedContextId
                )
              : undefined;

            return (
              <article
                key={`${item.examId}::${question.id}`}
                className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                      Questão {index + 1}
                    </span>
                    <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                      {formatQuestionOriginLabel(item)}
                    </span>
                    {question.subjectName && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {question.subjectName}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {pointsEarned !== null && maxPoints !== null && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {pointsEarned} / {maxPoints} pts
                      </span>
                    )}
                    {canRevealAnswer && (
                      <ResultAnswerToggleButton
                        showCorrectAnswers={isRevealed}
                        onToggle={() => toggleRevealQuestion(questionKey)}
                      />
                    )}
                    {shouldRevealAnswer &&
                      !question.isAnnulled &&
                      question.correctOption &&
                      status !== 'no_answer_key' && (
                        <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                          Gabarito: {question.correctOption}
                        </span>
                      )}
                    <span
                      className={`rounded-full border px-2.5 py-1 text-xs font-semibold ${badge.className}`}
                    >
                      {badge.label}
                    </span>
                  </div>
                </div>

                {sharedContext?.text && (
                  <div className="mt-4 rounded-lg border border-indigo-100 bg-indigo-50/40 p-3 text-xs">
                    <p className="mb-1 font-semibold uppercase text-indigo-700">
                      {sharedContext.title ?? 'Texto de Apoio'}
                    </p>
                    <RichStatement
                      statement={sharedContext.text}
                      images={sharedContext.images}
                      tables={sharedContext.tables}
                      codeBlocks={sharedContext.codeBlocks}
                    />
                  </div>
                )}

                <div className="mt-4">
                  <RichStatement
                    statement={question.statement}
                    images={question.images}
                    tables={question.tables}
                    codeBlock={question.codeBlock}
                    codeBlocks={question.codeBlocks}
                  />
                </div>

                <div className="mt-5 space-y-2.5">
                  {question.options.map((option) => {
                    const isSelected = selectedOption === option.letter;
                    const isOfficialCorrect =
                      shouldRevealAnswer &&
                      status !== 'no_answer_key' &&
                      !question.isAnnulled &&
                      question.correctOption === option.letter;

                    let rowClass = 'border-slate-200 bg-white';
                    if (isOfficialCorrect) {
                      rowClass = 'border-emerald-300 bg-emerald-50/60';
                    } else if (
                      isSelected &&
                      !isOfficialCorrect &&
                      !question.isAnnulled
                    ) {
                      rowClass = 'border-rose-300 bg-rose-50/60';
                    } else if (isSelected && question.isAnnulled) {
                      rowClass = 'border-amber-300 bg-amber-50/60';
                    }

                    return (
                      <div
                        key={option.letter}
                        className={`flex items-start gap-3 rounded-lg border p-3.5 text-sm ${rowClass}`}
                      >
                        <span className="mt-0.5 flex h-6 w-6 shrink-0 items-center justify-center rounded bg-slate-100 text-xs font-semibold text-slate-800">
                          {option.letter}
                        </span>

                        <div className="min-w-0 flex-1 space-y-2">
                          {(option.text || option.image) && (
                            <div className="flex flex-wrap items-center gap-2 text-slate-800">
                              {option.text && (
                                <span className="whitespace-pre-line">
                                  {option.text}
                                </span>
                              )}
                              {option.image && (
                                <SafeQuestionImage
                                  image={option.image}
                                  inline={option.image.placement !== 'block'}
                                />
                              )}
                            </div>
                          )}
                          {option.table && (
                            <QuestionTableView table={option.table} />
                          )}
                          {option.codeBlock && (
                            <CodeBlockView block={option.codeBlock} />
                          )}
                        </div>

                        <div className="flex shrink-0 flex-wrap gap-1.5">
                          {isSelected && (
                            <span className="rounded bg-slate-800 px-2 py-0.5 text-xs font-medium text-white">
                              Sua resposta
                            </span>
                          )}
                          {isOfficialCorrect && (
                            <span className="rounded bg-emerald-600 px-2 py-0.5 text-xs font-medium text-white">
                              Gabarito oficial
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {isRedoModalOpen && (
        <RedoCustomSimulatorModal
          config={config}
          onClose={() => setIsRedoModalOpen(false)}
        />
      )}
    </div>
  );
}
