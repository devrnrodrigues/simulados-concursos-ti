import {
  AlarmClockOff,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  Loader2,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ConfirmDialog } from '../components/simulator/ConfirmDialog';
import { ObjectiveQuestionView } from '../components/simulator/ObjectiveQuestionView';
import type { SimulatorNavItem } from '../components/simulator/QuestionNavigationPanel';
import { SimulatorHeader } from '../components/simulator/SimulatorHeader';
import { SimulatorQuestionCard } from '../components/simulator/SimulatorQuestionCard';
import { SimulatorWorkspaceLayout } from '../components/simulator/SimulatorWorkspaceLayout';
import { PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES } from '../data/pcctaeLevelESystemsPlan';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import { useSimulatorSession } from '../hooks/useSimulatorSession';
import { resolveCustomSimulatorQuestions } from '../services/questionBankService';
import { useCustomAttemptStore } from '../stores/useCustomAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useSectionPersistenceStore } from '../stores/useSectionPersistenceStore';
import type { BankObjectiveQuestion } from '../types/customSimulator';
import {
  getCustomSimulatorById,
  removeQuestionFromCustomSimulator,
  saveCompletedCustomResult,
} from '../utils/customSimulatorStorage';
import { gradeCustomObjectiveQuestions } from '../utils/examGrading';
import { formatQuestionOriginLabel } from '../utils/questionOrigin';
import {
  buildWrongTopicQuestionRecord,
  saveWrongTopicQuestion,
} from '../utils/wrongTopicQuestionsStorage';

function getQuestionKey(item: BankObjectiveQuestion): string {
  return `${item.examId}::${item.question.id}`;
}

function getQuestionPdfUrl(item: BankObjectiveQuestion): string | null {
  if (!item.examPdfUrl) {
    return null;
  }

  const page = item.question.sourcePage ?? item.question.sourcePages?.[0];
  return page ? `${item.examPdfUrl}#page=${page}` : item.examPdfUrl;
}

export function CustomSimulatorPage() {
  const { customId } = useParams<{ customId: string }>();
  const navigate = useNavigate();
  const { exams, hasLoaded: hasLoadedCatalog, loadExamCatalog } =
    useExamCatalogStore();

  const [resolvedQuestions, setResolvedQuestions] = useState<
    BankObjectiveQuestion[]
  >([]);
  const [isLoading, setIsLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const [questionToRemove, setQuestionToRemove] =
    useState<BankObjectiveQuestion | null>(null);
  const [shouldLogWrongTopic, setShouldLogWrongTopic] = useState(true);
  const [suggestedTopicKey, setSuggestedTopicKey] = useState('');
  const [removedFeedback, setRemovedFeedback] = useState<string | null>(null);
  const [isOriginVisible, setIsOriginVisible] = useState(false);

  const topicTitleByKey = useMemo(() => {
    const map = new Map<string, string>();
    PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.forEach((discipline) => {
      discipline.topics.forEach((topic) => {
        map.set(topic.key, topic.title);
      });
    });
    return map;
  }, []);
  const [configVersion, setConfigVersion] = useState(0);

  usePersistedScroll(!isLoading);

  const {
    attemptId,
    currentIndex,
    objectiveAnswers,
    markedForReview,
    startedAt,
    lastResumedAt,
    remainingMs,
    isTimeUp,
    isCompleted,
    completedAt,
    initCustomAttempt,
    setCurrentIndex,
    selectObjectiveAnswer,
    clearObjectiveAnswer,
    toggleReviewMark,
    removeQuestionData,
    pauseAttempt,
    markTimeUp,
    completeAttempt,
  } = useCustomAttemptStore();

  const config = useMemo(
    () => (customId ? getCustomSimulatorById(customId) : null),
    [customId, configVersion]
  );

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

    initCustomAttempt(customId, config.durationMinutes);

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
              : 'Erro ao carregar as questões do simulado personalizado.'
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

  const navItems: SimulatorNavItem[] = useMemo(
    () =>
      resolvedQuestions.map((item, index) => {
        const key = getQuestionKey(item);
        return {
          id: key,
          index,
          label: String(index + 1),
          kind: 'objective',
          isAnswered: Boolean(objectiveAnswers[key]),
          isMarkedForReview: Boolean(markedForReview[key]),
        };
      }),
    [resolvedQuestions, objectiveAnswers, markedForReview]
  );

  const isLocked = isTimeUp || isCompleted;

  const {
    viewMode,
    safeIndex,
    pageStart,
    pageEnd,
    handleSelectIndex,
    handleChangePage,
    handleToggleViewMode,
  } = useSimulatorSession({
    totalCount: resolvedQuestions.length,
    currentIndex,
    isCompleted,
    isTimeUp,
    onSelectIndex: setCurrentIndex,
  });

  const currentItem = resolvedQuestions[safeIndex];
  const answeredCount = navItems.filter((item) => item.isAnswered).length;
  const unansweredCount = resolvedQuestions.length - answeredCount;
  const reviewCount = navItems.filter((item) => item.isMarkedForReview).length;

  useEffect(() => {
    if (
      !customId ||
      !config ||
      !attemptId ||
      !isCompleted ||
      !completedAt ||
      resolvedQuestions.length === 0
    ) {
      return;
    }

    const summary = gradeCustomObjectiveQuestions(
      resolvedQuestions,
      objectiveAnswers
    );

    saveCompletedCustomResult({
      attemptId,
      customId,
      title: config.title,
      completedAt,
      isTimeUp,
      totalQuestions: summary.total,
      correctCount: summary.correctCount,
      incorrectCount: summary.incorrectCount,
      blankCount: summary.blankCount,
      annulledCount: summary.annulledCount,
      accuracyPercentage: summary.accuracyPercentage,
      objectiveAnswers: { ...objectiveAnswers },
    });
  }, [
    attemptId,
    customId,
    config,
    isCompleted,
    completedAt,
    isTimeUp,
    resolvedQuestions,
    objectiveAnswers,
  ]);

  const handleConfirmFinish = () => {
    completeAttempt();
    useSectionPersistenceStore.getState().setLastRoute('simulator', '/simulado');
    setIsConfirmModalOpen(false);
    if (customId) {
      navigate(`/resultado/personalizado/${customId}`);
    }
  };

  const handleConfirmPause = () => {
    pauseAttempt();
    setIsPauseModalOpen(false);
    navigate('/simulado');
  };

  const handleConfirmRemoveQuestion = () => {
    if (!customId || !config || !questionToRemove || resolvedQuestions.length <= 1) {
      setQuestionToRemove(null);
      return;
    }

    if (shouldLogWrongTopic) {
      const record = buildWrongTopicQuestionRecord(questionToRemove, config, {
        suggestedTopicKey: suggestedTopicKey || undefined,
        suggestedTopicTitle: suggestedTopicKey
          ? topicTitleByKey.get(suggestedTopicKey)
          : undefined,
      });
      saveWrongTopicQuestion(record);
    }

    const updatedConfig = removeQuestionFromCustomSimulator(
      customId,
      questionToRemove.examId,
      questionToRemove.question.id
    );

    if (!updatedConfig) {
      setQuestionToRemove(null);
      return;
    }

    const removedKey = getQuestionKey(questionToRemove);
    const removedOrigin = formatQuestionOriginLabel(questionToRemove);
    const nextQuestions = resolvedQuestions.filter(
      (item) => getQuestionKey(item) !== removedKey
    );

    removeQuestionData(removedKey, nextQuestions.length);
    setResolvedQuestions(nextQuestions);
    setConfigVersion((prev) => prev + 1);
    setRemovedFeedback(
      shouldLogWrongTopic
        ? `Questão removida e registrada para revisão de tópico (${removedOrigin}).`
        : `Questão removida do simulado (${removedOrigin}).`
    );
    setQuestionToRemove(null);
    setSuggestedTopicKey('');
    setShouldLogWrongTopic(true);
  };

  const timerEndAt =
    lastResumedAt !== null && remainingMs !== null
      ? lastResumedAt + remainingMs
      : null;

  if (!customId || !config) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-sm font-medium text-rose-800">
          Simulado personalizado não encontrado no armazenamento local.
        </p>
        <Link
          to="/simulado"
          className="mt-3 inline-flex items-center gap-1.5 text-sm font-medium text-rose-700 underline"
        >
          Voltar para configuração de simulados
        </Link>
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
          Preparando simulado personalizado
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Carregando questões sorteadas do banco oficial...
        </p>
      </section>
    );
  }

  if (loadError || resolvedQuestions.length === 0 || !currentItem) {
    return (
      <div className="space-y-4">
        <Link
          to="/simulado"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para simulados
        </Link>

        <section className="rounded-xl border border-rose-200 bg-rose-50 p-6" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-sm font-semibold text-rose-900">
                Não foi possível carregar as questões
              </h2>
              <p className="mt-1 text-sm text-rose-700">
                {loadError ?? 'Nenhuma questão encontrada para este simulado.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const visibleEntries =
    viewMode === 'single'
      ? [{ item: currentItem, index: safeIndex }]
      : resolvedQuestions
          .slice(pageStart, pageEnd)
          .map((item, offset) => ({ item, index: pageStart + offset }));

  const renderQuestionCard = (entry: {
    item: BankObjectiveQuestion;
    index: number;
  }) => {
    const { item, index } = entry;
    const key = getQuestionKey(item);
    const isMarked = Boolean(markedForReview[key]);
    const isActive = viewMode === 'list' && index === safeIndex;
    const sharedContext = item.question.sharedContextId
      ? item.sharedContexts.find(
          (ctx) => ctx.id === item.question.sharedContextId
        )
      : undefined;
    const focusQuestion = () => {
      if (viewMode === 'list' && index !== safeIndex) {
        setCurrentIndex(index);
      }
    };

    return (
      <SimulatorQuestionCard
        key={key}
        index={index}
        totalCount={resolvedQuestions.length}
        questionBadgeLabel={`Questão ${index + 1}`}
        subjectName={item.question.subjectName}
        originLabel={formatQuestionOriginLabel(item)}
        isOriginVisible={isOriginVisible}
        onToggleOriginVisibility={() => setIsOriginVisible((prev) => !prev)}
        pdfUrl={getQuestionPdfUrl(item)}
        pdfLabel={`Ver no PDF da prova (Q${item.question.number})`}
        isMarkedForReview={isMarked}
        isLocked={isLocked}
        isActive={isActive}
        viewMode={viewMode}
        onToggleReviewMark={() => toggleReviewMark(key)}
        onRemoveQuestion={() => setQuestionToRemove(item)}
        canRemoveQuestion={resolvedQuestions.length > 1}
        onFocusQuestion={focusQuestion}
        onPrevious={() => setCurrentIndex(safeIndex - 1)}
        onNext={() => setCurrentIndex(safeIndex + 1)}
        sharedContext={sharedContext}
      >
        <ObjectiveQuestionView
          question={item.question}
          selectedOption={objectiveAnswers[key]}
          isDisabled={isLocked}
          isLarge
          onSelectOption={(option) => {
            focusQuestion();
            selectObjectiveAnswer(key, option);
          }}
          onClearOption={() => clearObjectiveAnswer(key)}
        />
      </SimulatorQuestionCard>
    );
  };

  return (
    <div className="space-y-6">
      <SimulatorHeader
        title={config.title}
        startedAt={startedAt}
        durationMinutes={config.durationMinutes}
        timerEndAt={timerEndAt}
        isTimeUp={isTimeUp}
        onTimeUp={markTimeUp}
        alwaysStartTimerHidden
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        isCompleted={isCompleted}
        onOpenPauseModal={() => setIsPauseModalOpen(true)}
        onOpenFinishModal={() => setIsConfirmModalOpen(true)}
        pauseLabel="Parar simulado"
        finishLabel="Finalizar prova"
        resultUrl={`/resultado/personalizado/${customId}`}
      />

      {isTimeUp && (
        <div
          className="flex flex-col justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 sm:flex-row sm:items-center"
          role="alert"
        >
          <div className="flex items-start gap-3">
            <AlarmClockOff className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <p className="font-semibold">
                O tempo do simulado terminou e a tentativa foi finalizada automaticamente.
              </p>
              <p className="text-xs text-rose-700">
                Novas alterações nas respostas e marcações estão bloqueadas.
              </p>
            </div>
          </div>

          <Link
            to={`/resultado/personalizado/${customId}`}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-rose-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-rose-700"
          >
            Ver resultado e gabarito
          </Link>
        </div>
      )}

      {!isTimeUp && isCompleted && (
        <div
          className="flex flex-col justify-between gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-900 sm:flex-row sm:items-center"
          role="status"
        >
          <div className="flex items-start gap-3">
            <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-600" />
            <div>
              <p className="font-semibold">Simulado personalizado finalizado.</p>
              <p className="text-xs text-emerald-700">
                Suas respostas foram registradas e bloqueadas contra novas alterações.
              </p>
            </div>
          </div>

          <Link
            to={`/resultado/personalizado/${customId}`}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Ver resultado e gabarito
          </Link>
        </div>
      )}

      {removedFeedback && (
        <div
          className="flex items-center justify-between gap-3 rounded-xl border border-indigo-200 bg-indigo-50 px-4 py-3 text-sm text-indigo-900"
          role="status"
        >
          <p>{removedFeedback}</p>
          <button
            type="button"
            onClick={() => setRemovedFeedback(null)}
            className="rounded-lg p-1 text-indigo-700 transition-colors hover:bg-indigo-100"
            aria-label="Fechar aviso"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      <SimulatorWorkspaceLayout
        viewMode={viewMode}
        pageStart={pageStart}
        pageEnd={pageEnd}
        totalCount={resolvedQuestions.length}
        onChangePage={handleChangePage}
        navItems={navItems}
        currentIndex={safeIndex}
        onSelectIndex={handleSelectIndex}
      >
        {visibleEntries.map((entry) => renderQuestionCard(entry))}
      </SimulatorWorkspaceLayout>

      {isPauseModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-custom-pause-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-custom-pause-title"
              className="text-lg font-semibold text-slate-900"
            >
              Parar simulado?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Suas respostas, marcações para revisão, questão atual e tempo restante serão preservados com o status interrompido, sem gerar resultado definitivo.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsPauseModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Continuar simulado
              </button>
              <button
                type="button"
                onClick={handleConfirmPause}
                className="rounded-lg bg-amber-600 px-4 py-2 text-sm font-semibold text-white hover:bg-amber-700"
              >
                Confirmar interrupção
              </button>
            </div>
          </div>
        </div>
      )}

      {isConfirmModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-custom-finish-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-custom-finish-title"
              className="text-lg font-semibold text-slate-900"
            >
              Finalizar simulado personalizado?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Ao confirmar, sua tentativa será encerrada e não será mais possível alterar as respostas.
            </p>

            <dl className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Questões respondidas</dt>
                <dd className="font-semibold text-emerald-700">
                  {answeredCount} de {resolvedQuestions.length}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Questões em branco</dt>
                <dd className="font-semibold text-slate-800">
                  {unansweredCount}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-slate-600">Marcadas para revisão</dt>
                <dd className="font-semibold text-amber-700">{reviewCount}</dd>
              </div>
            </dl>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Continuar respondendo
              </button>
              <button
                type="button"
                onClick={handleConfirmFinish}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Confirmar finalização
              </button>
            </div>
          </div>
        </div>
      )}

      <ConfirmDialog
        isOpen={questionToRemove !== null}
        title="Remover questão do simulado?"
        cancelLabel="Cancelar"
        confirmLabel="Remover questão"
        confirmVariant="danger"
        onCancel={() => {
          setQuestionToRemove(null);
          setSuggestedTopicKey('');
          setShouldLogWrongTopic(true);
        }}
        onConfirm={handleConfirmRemoveQuestion}
      >
        <div className="mt-4 space-y-3 rounded-lg border border-slate-200 bg-slate-50 p-3.5">
          <label className="flex cursor-pointer items-start gap-2.5 text-sm text-slate-700">
            <input
              type="checkbox"
              checked={shouldLogWrongTopic}
              onChange={(event) => setShouldLogWrongTopic(event.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-indigo-600 focus:ring-indigo-500"
            />
            <span>
              Registrar no JSON de questões com tópico incorreto (com enunciado e alternativas)
            </span>
          </label>

          {shouldLogWrongTopic && (
            <div className="space-y-1">
              <label
                htmlFor="wrong-topic-suggested"
                className="block text-xs font-medium text-slate-600"
              >
                Tópico correto sugerido (opcional)
              </label>
              <select
                id="wrong-topic-suggested"
                value={suggestedTopicKey}
                onChange={(event) => setSuggestedTopicKey(event.target.value)}
                className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20"
              >
                <option value="">Não informado / Outro</option>
                {PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.map((discipline) => (
                  <optgroup key={discipline.id} label={discipline.title}>
                    {discipline.topics.map((topic) => (
                      <option key={topic.key} value={topic.key}>
                        {topic.title}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
            </div>
          )}
        </div>
      </ConfirmDialog>
    </div>
  );
}
