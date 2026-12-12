import {
  AlarmClockOff,
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Flag,
  Loader2,
  PauseCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExamTimer } from '../components/simulator/ExamTimer';
import { ObjectiveQuestionView } from '../components/simulator/ObjectiveQuestionView';
import {
  QuestionNavigationPanel,
  type SimulatorNavItem,
} from '../components/simulator/QuestionNavigationPanel';
import { RichStatement } from '../components/simulator/RichContent';
import { resolveCustomSimulatorQuestions } from '../services/questionBankService';
import { useCustomAttemptStore } from '../stores/useCustomAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import type { BankObjectiveQuestion } from '../types/customSimulator';
import {
  getCustomSimulatorById,
  saveCompletedCustomResult,
} from '../utils/customSimulatorStorage';
import { gradeCustomObjectiveQuestions } from '../utils/examGrading';

function getQuestionKey(item: BankObjectiveQuestion): string {
  return `${item.examId}::${item.question.id}`;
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
    pauseAttempt,
    markTimeUp,
    completeAttempt,
  } = useCustomAttemptStore();

  const config = customId ? getCustomSimulatorById(customId) : null;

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

  const safeIndex =
    resolvedQuestions.length > 0
      ? Math.min(Math.max(currentIndex, 0), resolvedQuestions.length - 1)
      : 0;
  const currentItem = resolvedQuestions[safeIndex];
  const answeredCount = navItems.filter((item) => item.isAnswered).length;
  const unansweredCount = resolvedQuestions.length - answeredCount;
  const reviewCount = navItems.filter((item) => item.isMarkedForReview).length;
  const isLocked = isTimeUp || isCompleted;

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

  const currentKey = getQuestionKey(currentItem);
  const isCurrentMarked = Boolean(markedForReview[currentKey]);
  const sharedContext = currentItem.question.sharedContextId
    ? currentItem.sharedContexts.find(
        (ctx) => ctx.id === currentItem.question.sharedContextId
      )
    : undefined;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <Link
            to="/simulado"
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar aos simulados personalizados
          </Link>
          <h2 className="mt-1 truncate text-base font-semibold text-slate-900 sm:text-lg">
            {config.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <ExamTimer
            startedAt={startedAt}
            durationMinutes={config.durationMinutes}
            endAt={timerEndAt}
            isTimeUp={isTimeUp}
            onTimeUp={markTimeUp}
          />
          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-700">
            Questão {safeIndex + 1} de {resolvedQuestions.length}
          </span>
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-700">
            Respondidas: {answeredCount} de {resolvedQuestions.length}
          </span>
          <span className="rounded-lg bg-amber-50 px-3 py-1.5 text-amber-700">
            Revisão: {reviewCount}
          </span>
          {!isCompleted ? (
            <>
              <button
                type="button"
                onClick={() => setIsPauseModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
              >
                <PauseCircle className="h-3.5 w-3.5" />
                Parar simulado
              </button>
              <button
                type="button"
                onClick={() => setIsConfirmModalOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
              >
                <Flag className="h-3.5 w-3.5" />
                Finalizar prova
              </button>
            </>
          ) : (
            <Link
              to={`/resultado/personalizado/${customId}`}
              className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
            >
              <CheckCircle2 className="h-3.5 w-3.5" />
              Ver resultado
            </Link>
          )}
        </div>
      </section>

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

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                  Questão {safeIndex + 1}
                </span>

                {currentItem.question.subjectName && (
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {currentItem.question.subjectName}
                  </span>
                )}

                <span className="rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
                  Origem: {currentItem.board} · {currentItem.examTitle} (Q
                  {currentItem.question.number})
                </span>
              </div>

              <button
                type="button"
                disabled={isLocked}
                onClick={() => toggleReviewMark(currentKey)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
                  isCurrentMarked
                    ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                    : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
                }`}
              >
                <Bookmark
                  className={`h-3.5 w-3.5 ${isCurrentMarked ? 'fill-current' : ''}`}
                />
                {isCurrentMarked ? 'Marcada para revisão' : 'Marcar para revisão'}
              </button>
            </div>

            {sharedContext && (
              <div className="mt-5 rounded-xl border border-indigo-100 bg-indigo-50/40 p-4">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                  {sharedContext.title ?? 'Texto de Apoio'}
                </p>
                {sharedContext.text && (
                  <RichStatement
                    statement={sharedContext.text}
                    images={sharedContext.images}
                    tables={sharedContext.tables}
                    codeBlocks={sharedContext.codeBlocks}
                  />
                )}
              </div>
            )}

            <div className="mt-5">
              <ObjectiveQuestionView
                question={currentItem.question}
                selectedOption={objectiveAnswers[currentKey]}
                isDisabled={isLocked}
                onSelectOption={(option) =>
                  selectObjectiveAnswer(currentKey, option)
                }
                onClearOption={() => clearObjectiveAnswer(currentKey)}
              />
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
              <button
                type="button"
                disabled={safeIndex === 0}
                onClick={() => setCurrentIndex(safeIndex - 1)}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
              >
                <ChevronLeft className="h-4 w-4" />
                Anterior
              </button>

              <button
                type="button"
                disabled={safeIndex >= resolvedQuestions.length - 1}
                onClick={() => setCurrentIndex(safeIndex + 1)}
                className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
              >
                Próxima
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        <div className="lg:col-span-4">
          <div className="lg:sticky lg:top-22">
            <QuestionNavigationPanel
              items={navItems}
              currentIndex={safeIndex}
              onSelectIndex={setCurrentIndex}
            />
          </div>
        </div>
      </div>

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
    </div>
  );
}
