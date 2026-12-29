import {
  ArrowRight,
  BarChart3,
  Calendar,
  CheckCircle2,
  Trash2,
} from 'lucide-react';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import { useCustomAttemptStore } from '../stores/useCustomAttemptStore';
import { useCustomExerciseStore } from '../stores/useCustomExerciseStore';
import { useExamAttemptStore } from '../stores/useExamAttemptStore';
import type { CustomExerciseAttemptSummary } from '../types/customExercise';
import {
  deleteCompletedCustomResult,
  readCompletedCustomResults,
  type CompletedCustomResultRecord,
} from '../utils/customSimulatorStorage';
import {
  deleteCompletedExamResult,
  readCompletedExamResults,
  type CompletedExamResultRecord,
} from '../utils/examResultsStorage';

type ResultDeleteTarget =
  | { kind: 'exam'; record: CompletedExamResultRecord }
  | { kind: 'custom'; record: CompletedCustomResultRecord }
  | { kind: 'exercise'; record: CustomExerciseAttemptSummary };

export function PerformancePage() {
  usePersistedScroll(true);

  const [examResults, setExamResults] = useState<CompletedExamResultRecord[]>(
    () => readCompletedExamResults()
  );
  const [customResults, setCustomResults] = useState<
    CompletedCustomResultRecord[]
  >(() => readCompletedCustomResults());
  const [deleteTarget, setDeleteTarget] = useState<ResultDeleteTarget | null>(
    null
  );

  const { clearAttemptIfMatches: clearExamAttemptIfMatches } =
    useExamAttemptStore();
  const { clearAttemptIfMatches: clearCustomAttemptIfMatches } =
    useCustomAttemptStore();
  const {
    history: exerciseResults,
    activeSession: activeExerciseSession,
    deleteHistoryItem: deleteExerciseHistoryItem,
  } = useCustomExerciseStore();

  const totalCount =
    examResults.length + customResults.length + exerciseResults.length;

  const handleConfirmDelete = () => {
    if (!deleteTarget) {
      return;
    }

    if (deleteTarget.kind === 'exam') {
      deleteCompletedExamResult(deleteTarget.record.attemptId);
      clearExamAttemptIfMatches(
        deleteTarget.record.examId,
        deleteTarget.record.attemptId
      );
      setExamResults(readCompletedExamResults());
    } else if (deleteTarget.kind === 'custom') {
      deleteCompletedCustomResult(deleteTarget.record.attemptId);
      clearCustomAttemptIfMatches(
        deleteTarget.record.customId,
        deleteTarget.record.attemptId
      );
      setCustomResults(readCompletedCustomResults());
    } else {
      deleteExerciseHistoryItem(deleteTarget.record.id);
    }

    setDeleteTarget(null);
  };

  if (totalCount === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-indigo-50 text-indigo-600">
          <BarChart3 className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Nenhuma tentativa concluída
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Finalize um simulado original ou personalizado para consultar seu histórico de acertos, erros e gabarito oficial.
        </p>
        <div className="mt-5 flex flex-wrap justify-center gap-3">
          <Link
            to="/provas"
            className="inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            Explorar provas
            <ArrowRight className="h-4 w-4" />
          </Link>
          <Link
            to="/simulado"
            className="inline-flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50"
          >
            Criar simulado personalizado
          </Link>
        </div>
      </section>
    );
  }

  return (
    <div className="space-y-8">
      {examResults.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Provas Originais Concluídas ({examResults.length})
          </h2>

          <div className="space-y-3">
            {examResults.map((record) => (
              <article
                key={record.attemptId}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <h3 className="text-base font-semibold text-slate-900">
                    {record.examTitle}
                  </h3>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(record.completedAt).toLocaleString('pt-BR')}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {record.correctCount} acertos · {record.incorrectCount}{' '}
                      erros · {record.blankCount} em branco ·{' '}
                      {record.annulledCount} anuladas
                    </span>
                    {record.accuracyPercentage !== null && (
                      <span className="font-semibold text-indigo-700">
                        {record.accuracyPercentage}% de aproveitamento
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={`/resultado/${record.examId}?attemptId=${record.attemptId}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                  >
                    Ver resultado
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ kind: 'exam', record })}
                    aria-label={`Excluir resultado de ${record.examTitle}`}
                    title="Excluir resultado"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {customResults.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Simulados Personalizados Concluídos ({customResults.length})
          </h2>

          <div className="space-y-3">
            {customResults.map((record) => (
              <article
                key={record.attemptId}
                className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="text-base font-semibold text-slate-900">
                      {record.title}
                    </h3>
                    <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-semibold text-indigo-700">
                      Tentativa nº {record.attemptNumber}
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                    <span className="inline-flex items-center gap-1">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(record.completedAt).toLocaleString('pt-BR')}
                    </span>
                    <span>
                      {record.totalQuestions}{' '}
                      {record.totalQuestions === 1 ? 'questão' : 'questões'}
                    </span>
                    <span className="inline-flex items-center gap-1 text-emerald-700">
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      {record.correctCount} acertos · {record.incorrectCount}{' '}
                      erros · {record.blankCount} em branco ·{' '}
                      {record.annulledCount} anuladas
                    </span>
                    {record.accuracyPercentage !== null && (
                      <span className="font-semibold text-indigo-700">
                        {record.accuracyPercentage}% de acertos
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex shrink-0 items-center gap-2">
                  <Link
                    to={`/resultado/personalizado/${record.customId}?attemptId=${record.attemptId}`}
                    className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                  >
                    Ver resultado
                    <ArrowRight className="h-4 w-4" />
                  </Link>

                  <button
                    type="button"
                    onClick={() => setDeleteTarget({ kind: 'custom', record })}
                    aria-label={`Excluir resultado de ${record.title}`}
                    title="Excluir resultado"
                    className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:text-rose-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </article>
            ))}
          </div>
        </section>
      )}

      {exerciseResults.length > 0 && (
        <section className="space-y-3">
          <h2 className="text-base font-semibold text-slate-900">
            Exercícios Personalizados Concluídos ({exerciseResults.length})
          </h2>

          <div className="space-y-3">
            {exerciseResults.map((record) => {
              const canOpenDetail =
                activeExerciseSession?.status === 'completed' &&
                activeExerciseSession.id === record.id;

              return (
                <article
                  key={record.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:flex-row sm:items-center"
                >
                  <div className="space-y-1.5">
                    <h3 className="text-base font-semibold text-slate-900">
                      {record.setTitle}
                    </h3>

                    <div className="flex flex-wrap items-center gap-3 text-xs text-slate-500">
                      <span className="inline-flex items-center gap-1">
                        <Calendar className="h-3.5 w-3.5" />
                        {new Date(record.completedAt).toLocaleString('pt-BR')}
                      </span>
                      <span>
                        {record.totalQuestions}{' '}
                        {record.totalQuestions === 1 ? 'questão' : 'questões'}
                      </span>
                      <span className="inline-flex items-center gap-1 text-emerald-700">
                        <CheckCircle2 className="h-3.5 w-3.5" />
                        {record.correctCount} acertos · {record.wrongCount}{' '}
                        erros · {record.blankCount} em branco
                      </span>
                      <span className="font-semibold text-indigo-700">
                        {record.percentage}% de acertos
                      </span>
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    {canOpenDetail && (
                      <Link
                        to="/personalizar-exercicios"
                        state={{ openResult: true }}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
                      >
                        Ver resultado
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    )}

                    <button
                      type="button"
                      onClick={() => setDeleteTarget({ kind: 'exercise', record })}
                      aria-label={`Excluir resultado de ${record.setTitle}`}
                      title="Excluir resultado"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg text-slate-500 transition-colors hover:text-rose-600"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {deleteTarget && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-result-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-delete-result-title"
              className="text-lg font-semibold text-slate-900"
            >
              Excluir resultado?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              O registro concluído de{' '}
              <span className="font-semibold text-slate-900">
                {deleteTarget.kind === 'exam'
                  ? deleteTarget.record.examTitle
                  : deleteTarget.kind === 'custom'
                    ? deleteTarget.record.title
                    : deleteTarget.record.setTitle}
              </span>{' '}
              e os dados dessa tentativa serão removidos permanentemente. Outras tentativas, questões e arquivos originais não serão afetados.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Excluir resultado
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
