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
  XCircle,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import {
  CodeBlockView,
  QuestionTableView,
  RichStatement,
  SafeQuestionImage,
} from '../components/simulator/RichContent';
import { useExamAttemptStore } from '../stores/useExamAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useExamDetailsStore } from '../stores/useExamDetailsStore';
import { useExamQuestionsStore } from '../stores/useExamQuestionsStore';
import {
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
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const attemptIdParam = searchParams.get('attemptId');
  const [filter, setFilter] = useState<ResultFilter>('all');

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

  const handleRestartExam = () => {
    if (!examId || !details) {
      return;
    }
    startNewAttempt(examId, details.metadata.durationMinutes);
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
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-xs">
        <h2 className="text-lg font-semibold text-slate-900">
          Simulado ainda não finalizado
        </h2>
        <p className="mt-1 text-sm text-slate-600">
          Finalize o simulado para visualizar a correção e o gabarito oficial.
        </p>
        <Link
          to={`/simulado/${examId}`}
          className="mt-5 inline-flex items-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Ir para o simulado
        </Link>
      </section>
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
            className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Ver histórico em Desempenho
          </Link>
          <button
            type="button"
            onClick={handleRestartExam}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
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
                {details.metadata.scoring
                  ? `Sobre ${summary.maxScore} pontos possíveis`
                  : `Sobre ${summary.evaluatedCount} questões válidas com gabarito`}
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
                      {!question.isAnnulled && question.correctOption && (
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
    </div>
  );
}
