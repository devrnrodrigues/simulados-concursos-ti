import {
  AlarmClockOff,
  AlertTriangle,
  ArrowLeft,
  CheckCircle2,
  FileText,
  Loader2,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { DiscursiveQuestionView } from '../components/simulator/DiscursiveQuestionView';
import { ObjectiveQuestionView } from '../components/simulator/ObjectiveQuestionView';
import type { SimulatorNavItem } from '../components/simulator/QuestionNavigationPanel';
import { SimulatorHeader } from '../components/simulator/SimulatorHeader';
import { SimulatorQuestionCard } from '../components/simulator/SimulatorQuestionCard';
import { SimulatorWorkspaceLayout } from '../components/simulator/SimulatorWorkspaceLayout';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import { useSimulatorSession } from '../hooks/useSimulatorSession';
import { useExamAttemptStore } from '../stores/useExamAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useExamDetailsStore } from '../stores/useExamDetailsStore';
import { useExamQuestionsStore } from '../stores/useExamQuestionsStore';
import { useSectionPersistenceStore } from '../stores/useSectionPersistenceStore';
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

  usePersistedScroll(!isLoadingDetails && !isLoadingQuestions);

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
    totalCount: items.length,
    currentIndex,
    isCompleted,
    isTimeUp,
    onSelectIndex: setCurrentIndex,
  });

  const currentItem = items[safeIndex];
  const answeredCount = navItems.filter((item) => item.isAnswered).length;
  const unansweredCount = items.length - answeredCount;
  const reviewCount = navItems.filter((item) => item.isMarkedForReview).length;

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
    useSectionPersistenceStore.getState().setLastRoute('simulator', '/simulado');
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

  const visibleEntries =
    viewMode === 'single'
      ? [{ item: currentItem, index: safeIndex }]
      : items
          .slice(pageStart, pageEnd)
          .map((item, offset) => ({ item, index: pageStart + offset }));

  const baseExamPdfUrl =
    details?.pdfFiles.exam.isAvailable && details.pdfFiles.exam.url
      ? details.pdfFiles.exam.url
      : null;

  const basicExamPdfUrl =
    details?.pdfFiles.basicExam?.isAvailable && details.pdfFiles.basicExam.url
      ? details.pdfFiles.basicExam.url
      : null;

  const getQuestionPdfUrl = (
    question: SimulatorItem['question']
  ): string | null => {
    const basicFileName = details?.metadata.sources?.basicExamFile;
    const useBasicPdf =
      Boolean(basicExamPdfUrl) &&
      (Boolean(basicFileName && question.sourceFile === basicFileName) ||
        (!question.sourceFile && question.subjectId !== 'especificos'));

    const targetPdfUrl = useBasicPdf ? basicExamPdfUrl : baseExamPdfUrl;
    if (!targetPdfUrl) {
      return null;
    }

    const page = question.sourcePage ?? question.sourcePages?.[0];
    return page ? `${targetPdfUrl}#page=${page}` : targetPdfUrl;
  };

  const renderQuestionCard = (
    entry: { item: SimulatorItem; index: number },
    previousEntry?: { item: SimulatorItem; index: number }
  ) => {
    const { item, index } = entry;
    const question = item.question;
    const isMarked = Boolean(markedForReview[question.id]);
    const isActive = viewMode === 'list' && index === safeIndex;
    const sharedContext = question.sharedContextId
      ? sharedContexts.find((ctx) => ctx.id === question.sharedContextId)
      : undefined;
    const shouldShowSharedContext =
      sharedContext !== undefined &&
      (viewMode === 'single' ||
        previousEntry?.item.question.sharedContextId !== question.sharedContextId);
    const focusQuestion = () => {
      if (viewMode === 'list' && index !== safeIndex) {
        setCurrentIndex(index);
      }
    };

    return (
      <SimulatorQuestionCard
        key={question.id}
        index={index}
        totalCount={items.length}
        questionBadgeLabel={
          item.kind === 'objective'
            ? `Questão ${question.number}`
            : `Questão Discursiva ${question.number}`
        }
        subjectName={question.subjectName}
        pdfUrl={getQuestionPdfUrl(question)}
        isMarkedForReview={isMarked}
        isLocked={isLocked}
        isActive={isActive}
        viewMode={viewMode}
        onToggleReviewMark={() => toggleReviewMark(question.id)}
        onFocusQuestion={focusQuestion}
        onPrevious={() => setCurrentIndex(safeIndex - 1)}
        onNext={() => setCurrentIndex(safeIndex + 1)}
        sharedContext={shouldShowSharedContext ? sharedContext : undefined}
      >
        {item.kind === 'objective' ? (
          <ObjectiveQuestionView
            question={item.question}
            selectedOption={objectiveAnswers[item.question.id]}
            isDisabled={isLocked}
            isLarge
            onSelectOption={(option) => {
              focusQuestion();
              selectObjectiveAnswer(item.question.id, option);
            }}
            onClearOption={() => clearObjectiveAnswer(item.question.id)}
          />
        ) : (
          <DiscursiveQuestionView
            question={item.question}
            answerText={discursiveAnswers[item.question.id] ?? ''}
            isDisabled={isLocked}
            isLarge
            onChangeAnswer={(text) => {
              focusQuestion();
              setDiscursiveAnswer(item.question.id, text);
            }}
          />
        )}
      </SimulatorQuestionCard>
    );
  };

  const examPdfUrl = items[safeIndex]
    ? getQuestionPdfUrl(items[safeIndex].question)
    : baseExamPdfUrl;

  return (
    <div className="space-y-6">
      <SimulatorHeader
        title={details.metadata.title}
        startedAt={startedAt}
        durationMinutes={details.metadata.durationMinutes}
        timerEndAt={timerEndAt}
        isTimeUp={isTimeUp}
        onTimeUp={markTimeUp}
        examPdfUrl={examPdfUrl}
        viewMode={viewMode}
        onToggleViewMode={handleToggleViewMode}
        isCompleted={isCompleted}
        onOpenPauseModal={() => setIsPauseModalOpen(true)}
        onOpenFinishModal={() => setIsConfirmModalOpen(true)}
        pauseLabel="Parar prova"
        finishLabel="Finalizar prova"
        resultUrl={`/resultado/${examId}`}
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

      <SimulatorWorkspaceLayout
        viewMode={viewMode}
        pageStart={pageStart}
        pageEnd={pageEnd}
        totalCount={items.length}
        onChangePage={handleChangePage}
        navItems={navItems}
        currentIndex={safeIndex}
        onSelectIndex={handleSelectIndex}
      >
        {visibleEntries.map((entry, position) =>
          renderQuestionCard(entry, visibleEntries[position - 1])
        )}
      </SimulatorWorkspaceLayout>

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
