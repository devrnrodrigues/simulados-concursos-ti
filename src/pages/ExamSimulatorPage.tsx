import {
  AlarmClockOff,
  AlertTriangle,
  ArrowLeft,
  Bookmark,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileText,
  Flag,
  Loader2,
  PauseCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DiscursiveQuestionView } from '../components/simulator/DiscursiveQuestionView';
import { ExamTimer } from '../components/simulator/ExamTimer';
import { ObjectiveQuestionView } from '../components/simulator/ObjectiveQuestionView';
import {
  QuestionNavigationPanel,
  type SimulatorNavItem,
} from '../components/simulator/QuestionNavigationPanel';
import { RichStatement } from '../components/simulator/RichContent';
import { useExamAttemptStore } from '../stores/useExamAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useExamDetailsStore } from '../stores/useExamDetailsStore';
import { useExamQuestionsStore } from '../stores/useExamQuestionsStore';
import type { DiscursiveQuestion, ObjectiveQuestion } from '../types/exam';
import { gradeObjectiveExam } from '../utils/examGrading';
import {
  buildCompletedExamRecord,
  saveCompletedExamResult,
} from '../utils/examResultsStorage';

type SimulatorItem =
  | { kind: 'objective'; question: ObjectiveQuestion; label: string }
  | { kind: 'discursive'; question: DiscursiveQuestion; label: string };

export function ExamSimulatorPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);
  const [isPauseModalOpen, setIsPauseModalOpen] = useState(false);
  const { exams } = useExamCatalogStore();
  const {
    details,
    isLoading: isLoadingDetails,
    error: detailsError,
    loadExamDetails,
  } = useExamDetailsStore();
  const {
    examId: loadedQuestionsExamId,
    objectiveQuestions,
    discursiveQuestions,
    sharedContexts,
    isLoading: isLoadingQuestions,
    error: questionsError,
    loadExamQuestions,
  } = useExamQuestionsStore();

  const {
    attemptId,
    currentIndex,
    objectiveAnswers,
    discursiveAnswers,
    markedForReview,
    startedAt,
    lastResumedAt,
    remainingMs,
    isTimeUp,
    isCompleted,
    completedAt,
    initAttempt,
    setCurrentIndex,
    selectObjectiveAnswer,
    clearObjectiveAnswer,
    setDiscursiveAnswer,
    toggleReviewMark,
    pauseAttempt,
    markTimeUp,
    completeAttempt,
  } = useExamAttemptStore();

  const catalogItem = exams.find((item) => item.id === examId);

  useEffect(() => {
    if (!examId) {
      return;
    }

    if (!details || details.metadata.id !== examId) {
      initAttempt(examId);
      void loadExamDetails(examId, catalogItem?.path);
      return;
    }

    initAttempt(examId, details.metadata.durationMinutes);
  }, [examId, catalogItem?.path, details, initAttempt, loadExamDetails]);

  useEffect(() => {
    if (
      details &&
      examId &&
      details.metadata.id === examId &&
      loadedQuestionsExamId !== examId
    ) {
      void loadExamQuestions(details.metadata, details.basePath);
    }
  }, [details, examId, loadedQuestionsExamId, loadExamQuestions]);

  const items: SimulatorItem[] = useMemo(() => {
    const objectiveItems: SimulatorItem[] = objectiveQuestions.map(
      (question) => ({
        kind: 'objective',
        question,
        label: String(question.number),
      })
    );

    const discursiveItems: SimulatorItem[] = discursiveQuestions.map(
      (question) => ({
        kind: 'discursive',
        question,
        label: `D${question.number}`,
      })
    );

    return [...objectiveItems, ...discursiveItems];
  }, [objectiveQuestions, discursiveQuestions]);

  const navItems: SimulatorNavItem[] = useMemo(
    () =>
      items.map((item, index) => {
        const isAnswered =
          item.kind === 'objective'
            ? Boolean(objectiveAnswers[item.question.id])
            : (discursiveAnswers[item.question.id]?.trim().length ?? 0) > 0;

        return {
          id: item.question.id,
          index,
          label: item.label,
          kind: item.kind,
          isAnswered,
          isMarkedForReview: Boolean(markedForReview[item.question.id]),
        };
      }),
    [items, objectiveAnswers, discursiveAnswers, markedForReview]
  );

  const safeIndex =
    items.length > 0 ? Math.min(Math.max(currentIndex, 0), items.length - 1) : 0;
  const currentItem = items[safeIndex];
  const answeredCount = navItems.filter((item) => item.isAnswered).length;
  const unansweredCount = items.length - answeredCount;
  const reviewCount = navItems.filter((item) => item.isMarkedForReview).length;
  const isLocked = isTimeUp || isCompleted;

  useEffect(() => {
    if (!examId || !details || !isCompleted || !completedAt || !attemptId) {
      return;
    }

    const summary = gradeObjectiveExam(
      objectiveQuestions,
      objectiveAnswers,
      details.metadata
    );
    const record = buildCompletedExamRecord(
      attemptId,
      examId,
      details.metadata.title,
      completedAt,
      isTimeUp,
      summary,
      discursiveQuestions.length,
      objectiveAnswers,
      discursiveAnswers
    );
    saveCompletedExamResult(record);
  }, [
    attemptId,
    examId,
    details,
    isCompleted,
    completedAt,
    isTimeUp,
    objectiveQuestions,
    objectiveAnswers,
    discursiveQuestions.length,
    discursiveAnswers,
  ]);

  const handleConfirmFinish = () => {
    completeAttempt();
    setIsConfirmModalOpen(false);
    if (examId) {
      navigate(`/resultado/${examId}`);
    }
  };

  const handleConfirmPause = () => {
    pauseAttempt();
    setIsPauseModalOpen(false);
    if (examId) {
      navigate(`/provas/${examId}`);
    }
  };

  const timerEndAt =
    lastResumedAt !== null && remainingMs !== null
      ? lastResumedAt + remainingMs
      : null;

  if (!examId) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-sm font-medium text-rose-800">
          Identificador da prova não informado na rota.
        </p>
      </section>
    );
  }

  if (isLoadingDetails || isLoadingQuestions) {
    return (
      <section
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Preparando simulado
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Carregando enunciados e alternativas da prova...
        </p>
      </section>
    );
  }

  if (detailsError || !details) {
    return (
      <div className="space-y-4">
        <Link
          to={`/provas/${examId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar aos detalhes
        </Link>

        <section className="rounded-xl border border-rose-200 bg-rose-50 p-6" role="alert">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-sm font-semibold text-rose-900">
                Não foi possível carregar a prova
              </h2>
              <p className="mt-1 text-sm text-rose-700">
                {detailsError ?? 'Metadados indisponíveis.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (items.length === 0 || !currentItem) {
    return (
      <div className="space-y-4">
        <Link
          to={`/provas/${examId}`}
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar aos detalhes
        </Link>

        <section className="rounded-xl border border-amber-200 bg-amber-50 p-6">
          <div className="flex items-start gap-3">
            <FileText className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" />
            <div>
              <h2 className="text-sm font-semibold text-amber-900">
                Nenhuma questão disponível para este simulado
              </h2>
              <p className="mt-1 text-sm text-amber-800">
                {questionsError ??
                  'Os arquivos de questões configurados não retornaram questões.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  const currentQuestion = currentItem.question;
  const isCurrentMarked = Boolean(markedForReview[currentQuestion.id]);
  const sharedContext = currentQuestion.sharedContextId
    ? sharedContexts.find((ctx) => ctx.id === currentQuestion.sharedContextId)
    : undefined;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:flex-row sm:items-center sm:justify-between sm:px-6">
        <div className="min-w-0">
          <Link
            to={`/provas/${examId}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar aos detalhes da prova
          </Link>
          <h2 className="mt-1 truncate text-base font-semibold text-slate-900 sm:text-lg">
            {details.metadata.title}
          </h2>
        </div>

        <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
          <ExamTimer
            startedAt={startedAt}
            durationMinutes={details.metadata.durationMinutes}
            endAt={timerEndAt}
            isTimeUp={isTimeUp}
            onTimeUp={markTimeUp}
          />
          <span className="rounded-lg bg-indigo-50 px-3 py-1.5 text-indigo-700">
            Questão {safeIndex + 1} de {items.length}
          </span>
          <span className="rounded-lg bg-emerald-50 px-3 py-1.5 text-emerald-700">
            Respondidas: {answeredCount} de {items.length}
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
                Parar prova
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
              to={`/resultado/${examId}`}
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
                O tempo da prova terminou e a tentativa foi finalizada automaticamente.
              </p>
              <p className="text-xs text-rose-700">
                Novas alterações nas respostas e nas marcações para revisão estão bloqueadas.
              </p>
            </div>
          </div>

          <Link
            to={`/resultado/${examId}`}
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
              <p className="font-semibold">Prova finalizada.</p>
              <p className="text-xs text-emerald-700">
                Suas respostas foram registradas e bloqueadas contra novas alterações.
              </p>
            </div>
          </div>

          <Link
            to={`/resultado/${examId}`}
            className="inline-flex shrink-0 items-center justify-center rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white transition-colors hover:bg-emerald-700"
          >
            Ver resultado e gabarito
          </Link>
        </div>
      )}

      {questionsError && (
        <div
          className="rounded-xl border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-800"
          role="status"
        >
          {questionsError}
        </div>
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="space-y-6 lg:col-span-8">
          <div className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                  {currentItem.kind === 'objective'
                    ? `Questão ${currentQuestion.number}`
                    : `Questão Discursiva ${currentQuestion.number}`}
                </span>

                {currentQuestion.subjectName && (
                  <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                    {currentQuestion.subjectName}
                  </span>
                )}
              </div>

              <button
                type="button"
                disabled={isLocked}
                onClick={() => toggleReviewMark(currentQuestion.id)}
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
              {currentItem.kind === 'objective' ? (
                <ObjectiveQuestionView
                  question={currentItem.question}
                  selectedOption={objectiveAnswers[currentItem.question.id]}
                  isDisabled={isLocked}
                  onSelectOption={(option) =>
                    selectObjectiveAnswer(currentItem.question.id, option)
                  }
                  onClearOption={() =>
                    clearObjectiveAnswer(currentItem.question.id)
                  }
                />
              ) : (
                <DiscursiveQuestionView
                  question={currentItem.question}
                  answerText={discursiveAnswers[currentItem.question.id] ?? ''}
                  isDisabled={isLocked}
                  onChangeAnswer={(text) =>
                    setDiscursiveAnswer(currentItem.question.id, text)
                  }
                />
              )}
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
                disabled={safeIndex >= items.length - 1}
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
          aria-labelledby="confirm-pause-exam-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-pause-exam-title"
              className="text-lg font-semibold text-slate-900"
            >
              Parar prova?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Suas respostas, marcações para revisão, questão atual e tempo restante serão preservados com o status interrompido, sem gerar resultado definitivo. Você poderá retomar exatamente de onde parou.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsPauseModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Continuar prova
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
          aria-labelledby="confirm-finish-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-finish-title"
              className="text-lg font-semibold text-slate-900"
            >
              Finalizar prova?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Ao confirmar, sua tentativa será encerrada e não será mais possível alterar as respostas.
            </p>

            <dl className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3.5 text-sm">
              <div className="flex justify-between">
                <dt className="text-slate-600">Questões respondidas</dt>
                <dd className="font-semibold text-emerald-700">
                  {answeredCount} de {items.length}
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
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
              >
                Continuar respondendo
              </button>
              <button
                type="button"
                onClick={handleConfirmFinish}
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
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
