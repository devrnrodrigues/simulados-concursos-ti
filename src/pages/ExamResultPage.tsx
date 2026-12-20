import {
  AlertTriangle,
  ArrowLeft,
  Award,
  Ban,
  CheckCircle2,
  FileText,
  HelpCircle,
  Loader2,
  MinusCircle,
  Percent,
  RotateCcw,
  Scale,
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
import { InfoPopoverButton } from '../components/common/InfoPopoverButton';
import { AttemptConfirmationModal } from '../components/simulator/AttemptConfirmationModal';
import { ResultAnswerToggleButton } from '../components/simulator/ResultAnswerToggleButton';
import {
  CodeBlockView,
  QuestionTableView,
  RichStatement,
  SafeQuestionImage,
} from '../components/simulator/RichContent';
import {
  readPersistedAttempt,
  useExamAttemptStore,
} from '../stores/useExamAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useExamDetailsStore } from '../stores/useExamDetailsStore';
import { useExamQuestionsStore } from '../stores/useExamQuestionsStore';
import { buildExamResumeDetails } from '../utils/attemptConfirmation';
import {
  evaluateExamByNoticeRules,
  gradeObjectiveExam,
  type QuestionCorrectionStatus,
} from '../utils/examGrading';
import {
  buildCompletedExamRecord,
  getCompletedExamResult,
  saveCompletedExamResult,
} from '../utils/examResultsStorage';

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

export function ExamResultPage() {
  const { examId } = useParams<{ examId: string }>();
  const { pathname, search } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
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
    loadExamQuestions,
  } = useExamQuestionsStore();

  usePersistedScroll(!isLoadingDetails && !isLoadingQuestions);
  const {
    attemptId: storeAttemptId,
    objectiveAnswers: storeObjectiveAnswers,
    discursiveAnswers: storeDiscursiveAnswers,
    isTimeUp: storeIsTimeUp,
    isCompleted: storeIsCompleted,
    completedAt: storeCompletedAt,
    initAttempt,
    startNewAttempt,
  } = useExamAttemptStore();

  const catalogItem = exams.find((item) => item.id === examId);

  useEffect(() => {
    if (!examId) {
      return;
    }

    const existingAttempt = readPersistedAttempt(examId);

    if (!details || details.metadata.id !== examId) {
      if (existingAttempt?.isCompleted) {
        initAttempt(examId);
      }
      void loadExamDetails(examId, catalogItem?.path);
      return;
    }

    if (existingAttempt?.isCompleted) {
      initAttempt(examId, details.metadata.durationMinutes);
    }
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

  const storedRecord = examId
    ? getCompletedExamResult(examId, attemptIdParam)
    : null;

  const isCompleted = Boolean(storedRecord) || storeIsCompleted;
  const effectiveObjectiveAnswers =
    storedRecord?.objectiveAnswers ?? storeObjectiveAnswers;
  const effectiveDiscursiveAnswers =
    storedRecord?.discursiveAnswers ?? storeDiscursiveAnswers;
  const effectiveCompletedAt = storedRecord?.completedAt ?? storeCompletedAt;
  const effectiveIsTimeUp = storedRecord?.isTimeUp ?? storeIsTimeUp;

  const summary = useMemo(() => {
    if (!details) {
      return null;
    }
    return gradeObjectiveExam(
      objectiveQuestions,
      effectiveObjectiveAnswers,
      details.metadata
    );
  }, [details, objectiveQuestions, effectiveObjectiveAnswers]);

  const noticeEvaluation = useMemo(() => {
    if (!details) {
      return null;
    }
    return evaluateExamByNoticeRules(
      objectiveQuestions,
      effectiveObjectiveAnswers,
      details.metadata
    );
  }, [details, objectiveQuestions, effectiveObjectiveAnswers]);

  useEffect(() => {
    if (
      !examId ||
      !details ||
      !summary ||
      !storeIsCompleted ||
      !storeCompletedAt ||
      !storeAttemptId ||
      attemptIdParam
    ) {
      return;
    }

    const record = buildCompletedExamRecord(
      storeAttemptId,
      examId,
      details.metadata.title,
      storeCompletedAt,
      storeIsTimeUp,
      summary,
      discursiveQuestions.length,
      storeObjectiveAnswers,
      storeDiscursiveAnswers
    );
    saveCompletedExamResult(record);
  }, [
    examId,
    attemptIdParam,
    details,
    summary,
    storeAttemptId,
    storeIsCompleted,
    storeCompletedAt,
    storeIsTimeUp,
    discursiveQuestions.length,
    storeObjectiveAnswers,
    storeDiscursiveAnswers,
  ]);

  const [confirmAction, setConfirmAction] = useState<
    'start' | 'restart' | 'resume' | null
  >(null);
  const [revealedQuestionKeys, setRevealedQuestionKeys] = useState<
    Record<string, boolean>
  >({});

  const toggleRevealQuestion = (key: string) => {
    setRevealedQuestionKeys((prev) => ({
      ...prev,
      [key]: !prev[key],
    }));
  };

  const persistedAttempt = examId ? readPersistedAttempt(examId) : null;

  const handleConfirmAction = () => {
    if (!examId || !details || !confirmAction) {
      return;
    }

    if (confirmAction === 'restart') {
      startNewAttempt(examId, details.metadata.durationMinutes);
    }

    setConfirmAction(null);
    navigate(`/simulado/${examId}`);
  };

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
          Calculando resultados
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Conferindo respostas com o gabarito oficial...
        </p>
      </section>
    );
  }

  if (detailsError || !details || !summary) {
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
                Não foi possível carregar os resultados
              </h2>
              <p className="mt-1 text-sm text-rose-700">
                {detailsError ?? 'Dados da prova indisponíveis.'}
              </p>
            </div>
          </div>
        </section>
      </div>
    );
  }

  if (!isCompleted) {
    return (
      <>
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          Simulado ainda não finalizado
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Finalize o simulado para visualizar a correção e o gabarito oficial.
        </p>
        <button
          type="button"
          onClick={() =>
            setConfirmAction(
              persistedAttempt && !persistedAttempt.isCompleted
                ? 'resume'
                : 'start',
            )
          }
          className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Ir para o simulado
        </button>
      </section>

      <AttemptConfirmationModal
        isOpen={confirmAction !== null}
        mode={confirmAction === 'resume' ? 'resume' : 'start'}
        examTitle={details.metadata.title}
        startDetails={{
          objectiveCount:
            objectiveQuestions.length > 0
              ? objectiveQuestions.length
              : details.metadata.objectiveCount,
          discursiveCount:
            discursiveQuestions.length > 0
              ? discursiveQuestions.length
              : details.metadata.discursiveCount,
          durationMinutes: details.metadata.durationMinutes,
        }}
        resumeDetails={
          persistedAttempt
            ? buildExamResumeDetails(
                persistedAttempt,
                objectiveQuestions.length > 0
                  ? objectiveQuestions.length
                  : details.metadata.objectiveCount,
                discursiveQuestions.length > 0
                  ? discursiveQuestions.length
                  : details.metadata.discursiveCount,
              )
            : undefined
        }
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
      />
      </>
    );
  }

  const filteredQuestions =
    filter === 'all'
      ? summary.questions
      : summary.questions.filter((q) => q.status === filter);

  const formattedCompletedAt = effectiveCompletedAt
    ? new Date(effectiveCompletedAt).toLocaleString('pt-BR')
    : null;

  return (
    <div className="space-y-6">
      <section className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-white p-6 shadow-xs sm:flex-row sm:items-center sm:justify-between">
        <div>
          <Link
            to={`/provas/${examId}`}
            className="inline-flex items-center gap-1.5 text-xs font-medium text-slate-500 transition-colors hover:text-indigo-700"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Voltar aos detalhes da prova
          </Link>
          <h2 className="mt-1 text-xl font-semibold text-slate-900">
            {details.metadata.title}
          </h2>
          {formattedCompletedAt && (
            <p className="mt-1 text-xs text-slate-500">
              Concluído em {formattedCompletedAt}
              {effectiveIsTimeUp ? ' (tempo esgotado)' : ''}
            </p>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Link
            to="/desempenho"
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
          >
            Ver histórico em Desempenho
          </Link>
          <button
            type="button"
            onClick={() => setConfirmAction('restart')}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            <RotateCcw className="h-4 w-4" />
            Refazer prova
          </button>
        </div>
      </section>

      <section className="grid grid-cols-2 gap-4 lg:grid-cols-3">
        <div className="rounded-xl border border-emerald-200 bg-emerald-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-emerald-700">
            <CheckCircle2 className="h-4 w-4" />
            Acertos
          </div>
          <p className="mt-2 text-2xl font-bold text-emerald-900">
            {summary.correctCount}
          </p>
        </div>

        <div className="rounded-xl border border-rose-200 bg-rose-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-rose-700">
            <XCircle className="h-4 w-4" />
            Erros
          </div>
          <p className="mt-2 text-2xl font-bold text-rose-900">
            {summary.incorrectCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <MinusCircle className="h-4 w-4" />
            Em branco
          </div>
          <p className="mt-2 text-2xl font-bold text-slate-900">
            {summary.blankCount}
          </p>
        </div>

        <div className="rounded-xl border border-amber-200 bg-amber-50/50 p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-amber-800">
            <Ban className="h-4 w-4" />
            Anuladas
          </div>
          <p className="mt-2 text-2xl font-bold text-amber-900">
            {summary.annulledCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Percent className="h-4 w-4 text-indigo-600" />
            Aproveitamento
          </div>
          {summary.accuracyPercentage !== null ? (
            <>
              <p className="mt-2 text-2xl font-bold text-slate-900">
                {summary.accuracyPercentage}%
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Sobre {summary.evaluatedCount} questões válidas com gabarito
              </p>
            </>
          ) : (
            <p className="mt-2 text-sm text-slate-500">
              Não calculável sem gabarito válido
            </p>
          )}
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Award className="h-4 w-4 text-indigo-600" />
            Pontuação
          </div>
          {summary.score !== null && summary.maxScore !== null ? (
            <p className="mt-2 text-2xl font-bold text-slate-900">
              {summary.score}{' '}
              <span className="text-sm font-normal text-slate-500">
                / {summary.maxScore}
              </span>
            </p>
          ) : (
            <p className="mt-2 text-xs text-slate-500">
              Não calculada: critérios de pontuação não definidos nos metadados desta prova.
            </p>
          )}
        </div>
      </section>

      {noticeEvaluation && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <h2 className="flex items-center gap-2 text-lg font-bold text-slate-900">
                <Scale className="h-5 w-5 text-indigo-600" />
                Resultado pelas regras do edital
              </h2>
              <InfoPopoverButton
                title="Referência no edital"
                items={[
                  details.metadata.scoring?.sourcePages,
                  details.metadata.scoring?.notes,
                ]}
                ariaLabel="Ver páginas do edital e observações"
              />
            </div>

            {noticeEvaluation.status === 'passed' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                Aprovado nos critérios mínimos
              </span>
            )}
            {noticeEvaluation.status === 'eliminated' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-rose-200 bg-rose-50 px-3 py-1 text-xs font-semibold text-rose-700">
                <XCircle className="h-4 w-4" />
                Eliminado
              </span>
            )}
            {noticeEvaluation.status === 'incomplete_rules' && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-200 bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-800">
                <AlertTriangle className="h-4 w-4" />
                Critérios numéricos incompletos no edital
              </span>
            )}
          </div>

          {noticeEvaluation.hasDiscursive && (
            <div className="mt-4 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 px-4 py-3 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <p>
                Esta prova possui questões discursivas, que não contam com correção automática. A pontuação e a situação exibidas abaixo consideram apenas a parte objetiva.
              </p>
            </div>
          )}

          <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-3">
            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Nota na objetiva (edital)
              </p>
              {noticeEvaluation.objectiveScore !== null &&
              noticeEvaluation.objectiveMaxScore !== null ? (
                <p className="mt-1 text-xl font-bold text-slate-900">
                  {noticeEvaluation.objectiveScore}{' '}
                  <span className="text-sm font-normal text-slate-500">
                    / {noticeEvaluation.objectiveMaxScore} pts
                  </span>
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-600">
                  Não calculável: pesos ou pontos por questão não constam no PDF do edital.
                </p>
              )}
              {(noticeEvaluation.passingScore !== undefined ||
                noticeEvaluation.passingPercentage !== undefined) && (
                <p className="mt-1 text-xs text-slate-500">
                  Mínimo total:{' '}
                  {noticeEvaluation.passingScore !== undefined
                    ? `${noticeEvaluation.passingScore} pts`
                    : ''}
                  {noticeEvaluation.passingScore !== undefined &&
                  noticeEvaluation.passingPercentage !== undefined
                    ? ' · '
                    : ''}
                  {noticeEvaluation.passingPercentage !== undefined
                    ? `${noticeEvaluation.passingPercentage}%`
                    : ''}
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Desempenho real sem anuladas
              </p>
              {noticeEvaluation.realPerformanceWithoutAnnulled
                .accuracyPercentage !== null ? (
                <>
                  <p className="mt-1 text-xl font-bold text-slate-900">
                    {
                      noticeEvaluation.realPerformanceWithoutAnnulled
                        .accuracyPercentage
                    }
                    %
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {
                      noticeEvaluation.realPerformanceWithoutAnnulled
                        .correctCount
                    }{' '}
                    de{' '}
                    {
                      noticeEvaluation.realPerformanceWithoutAnnulled
                        .evaluatedCount
                    }{' '}
                    questões válidas
                    {noticeEvaluation.annulledCount > 0
                      ? ` (${noticeEvaluation.annulledCount} anulada(s) excluída(s))`
                      : ''}
                  </p>
                </>
              ) : (
                <p className="mt-1 text-xs text-slate-600">
                  Sem questões válidas avaliáveis.
                </p>
              )}
            </div>

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <p className="text-xs font-medium text-slate-500">
                Observações da situação
              </p>
              {noticeEvaluation.status === 'eliminated' &&
              noticeEvaluation.eliminationReasons.length > 0 ? (
                <ul className="mt-1 list-disc space-y-1 pl-4 text-xs text-rose-700">
                  {noticeEvaluation.eliminationReasons.map((reason) => (
                    <li key={reason}>{reason}</li>
                  ))}
                </ul>
              ) : noticeEvaluation.status === 'passed' ? (
                <p className="mt-1 text-xs text-emerald-700">
                  Todos os critérios mínimos definidos no edital para a prova objetiva foram atingidos.
                </p>
              ) : (
                <p className="mt-1 text-xs text-slate-600">
                  {details.metadata.scoring?.notes ??
                    'Verifique os critérios disponíveis na tabela por disciplina.'}
                </p>
              )}
            </div>
          </div>

          {noticeEvaluation.subjectResults.length > 0 && (
            <div className="mt-5 overflow-x-auto">
              <table className="w-full min-w-[580px] border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-slate-200 text-xs font-semibold uppercase text-slate-500">
                    <th className="py-2 pr-4">Disciplina / Parte</th>
                    <th className="px-3 py-2 text-right">Acertos</th>
                    <th className="px-3 py-2 text-right">Nota obtida</th>
                    <th className="px-3 py-2 text-right">Mínimo exigido</th>
                    <th className="py-2 pl-3 text-right">Situação</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {noticeEvaluation.subjectResults.map((subject) => {
                    const minimumParts: string[] = [];
                    if (
                      subject.minimumScore !== undefined &&
                      subject.minimumScore !== null
                    ) {
                      minimumParts.push(`${subject.minimumScore} pts`);
                    }
                    if (
                      subject.minimumPercentage !== undefined &&
                      subject.minimumPercentage !== null
                    ) {
                      minimumParts.push(`${subject.minimumPercentage}%`);
                    }
                    if (subject.mustNotZero) {
                      minimumParts.push('Não zerar');
                    }

                    return (
                      <tr key={subject.id}>
                        <td className="py-2.5 pr-4 font-medium text-slate-900">
                          {subject.name}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700">
                          {subject.correctCount}/{subject.questionCount}
                          {subject.annulledCount > 0 && (
                            <span className="ml-1 text-xs text-slate-400">
                              (+{subject.annulledCount} anul.)
                            </span>
                          )}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700">
                          {subject.score !== null && subject.maxScore !== null
                            ? `${subject.score} / ${subject.maxScore}`
                            : 'Não calculada'}
                        </td>
                        <td className="px-3 py-2.5 text-right text-slate-700">
                          {minimumParts.length > 0
                            ? minimumParts.join(' · ')
                            : 'Sem mínimo específico'}
                        </td>
                        <td className="py-2.5 pl-3 text-right">
                          {subject.passed === true && (
                            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold text-emerald-700">
                              Atingido
                            </span>
                          )}
                          {subject.passed === false && (
                            <span
                              title={subject.failureReason ?? undefined}
                              className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-xs font-semibold text-rose-700"
                            >
                              {subject.failureReason ?? 'Eliminado'}
                            </span>
                          )}
                          {subject.passed === null && (
                            <span className="text-xs text-slate-400">
                              Não avaliável
                            </span>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>
      )}

      {summary.totalObjective > 0 && (
        <section className="space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-base font-semibold text-slate-900">
              Revisão das Questões Objetivas ({summary.totalObjective})
            </h3>

            <div className="flex flex-wrap gap-2 text-xs font-medium">
              {(
                [
                  { id: 'all', label: `Todas (${summary.totalObjective})` },
                  { id: 'correct', label: `Acertos (${summary.correctCount})` },
                  { id: 'incorrect', label: `Erros (${summary.incorrectCount})` },
                  { id: 'blank', label: `Em branco (${summary.blankCount})` },
                  { id: 'annulled', label: `Anuladas (${summary.annulledCount})` },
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
            {filteredQuestions.map(({ question, selectedOption, status }) => {
              const badge = STATUS_BADGE_MAP[status];
              const canRevealAnswer =
                status !== 'correct' &&
                status !== 'no_answer_key' &&
                !question.isAnnulled &&
                Boolean(question.correctOption);
              const isRevealed = Boolean(revealedQuestionKeys[question.id]);
              const shouldRevealAnswer = status === 'correct' || isRevealed;
              const sharedContext = question.sharedContextId
                ? sharedContexts.find((ctx) => ctx.id === question.sharedContextId)
                : undefined;

              return (
                <article
                  key={question.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-4">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                        Questão {question.number}
                      </span>
                      {question.subjectName && (
                        <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                          {question.subjectName}
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
                      {canRevealAnswer && (
                        <ResultAnswerToggleButton
                          showCorrectAnswers={isRevealed}
                          onToggle={() => toggleRevealQuestion(question.id)}
                        />
                      )}
                      {shouldRevealAnswer &&
                        !question.isAnnulled &&
                        question.correctOption && (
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
                        !question.isAnnulled &&
                        question.correctOption === option.letter;

                      let rowClass = 'border-slate-200 bg-white';
                      if (isOfficialCorrect) {
                        rowClass = 'border-emerald-300 bg-emerald-50/60';
                      } else if (isSelected && !isOfficialCorrect && !question.isAnnulled) {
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

                  {question.notes && (
                    <p className="mt-4 rounded-lg bg-slate-50 px-3 py-2 text-xs text-slate-600">
                      {question.notes}
                    </p>
                  )}
                </article>
              );
            })}
          </div>
        </section>
      )}

      {discursiveQuestions.length > 0 && (
        <section className="space-y-4 border-t border-slate-200 pt-6">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              Questões Discursivas ({discursiveQuestions.length})
            </h3>
            <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-700">
              <HelpCircle className="h-3.5 w-3.5" />
              Sem correção automática
            </span>
          </div>

          <div className="space-y-4">
            {discursiveQuestions.map((question) => {
              const userAnswer = effectiveDiscursiveAnswers[question.id] ?? '';

              return (
                <article
                  key={question.id}
                  className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs"
                >
                  <div className="flex flex-wrap items-center gap-2 border-b border-slate-100 pb-4">
                    <span className="rounded-md bg-slate-900 px-2.5 py-1 text-xs font-semibold text-white">
                      Questão Discursiva {question.number}
                    </span>
                    {question.subjectName && (
                      <span className="rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                        {question.subjectName}
                      </span>
                    )}
                  </div>

                  <div className="mt-4">
                    <RichStatement
                      statement={question.statement}
                      images={question.images}
                      tables={question.tables}
                      codeBlock={question.codeBlock}
                      codeBlocks={question.codeBlocks}
                    />
                  </div>

                  {question.items && question.items.length > 0 && (
                    <div className="mt-4 space-y-2 rounded-lg border border-slate-200 bg-slate-50 p-4 text-sm">
                      {question.items.map((item) => (
                        <div key={item.letter} className="flex gap-2">
                          <span className="font-semibold text-indigo-700">
                            {item.letter})
                          </span>
                          <span className="text-slate-800">{item.prompt}</span>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="mt-4 rounded-lg border border-slate-200 bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Sua resposta registrada
                    </p>
                    {userAnswer.trim().length > 0 ? (
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-800">
                        {userAnswer}
                      </p>
                    ) : (
                      <p className="mt-2 text-sm italic text-slate-500">
                        Nenhuma resposta registrada.
                      </p>
                    )}
                  </div>

                  <div className="mt-3 rounded-lg border border-slate-200 bg-white p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Padrão de resposta
                    </p>
                    {question.expectedAnswer ? (
                      <p className="mt-2 whitespace-pre-line text-sm text-slate-800">
                        {question.expectedAnswer}
                      </p>
                    ) : (
                      <p className="mt-2 flex items-center gap-1.5 text-xs text-slate-500">
                        <FileText className="h-3.5 w-3.5" />
                        Sem padrão de resposta oficial cadastrado para esta questão.
                      </p>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      <AttemptConfirmationModal
        isOpen={confirmAction !== null}
        mode={confirmAction === 'resume' ? 'resume' : 'start'}
        examTitle={details.metadata.title}
        startDetails={{
          objectiveCount:
            objectiveQuestions.length > 0
              ? objectiveQuestions.length
              : details.metadata.objectiveCount,
          discursiveCount:
            discursiveQuestions.length > 0
              ? discursiveQuestions.length
              : details.metadata.discursiveCount,
          durationMinutes: details.metadata.durationMinutes,
        }}
        resumeDetails={
          persistedAttempt
            ? buildExamResumeDetails(
                persistedAttempt,
                objectiveQuestions.length > 0
                  ? objectiveQuestions.length
                  : details.metadata.objectiveCount,
                discursiveQuestions.length > 0
                  ? discursiveQuestions.length
                  : details.metadata.discursiveCount,
              )
            : undefined
        }
        onCancel={() => setConfirmAction(null)}
        onConfirm={handleConfirmAction}
      />
    </div>
  );
}
