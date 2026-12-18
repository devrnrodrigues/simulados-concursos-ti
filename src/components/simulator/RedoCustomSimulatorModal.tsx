import { Loader2, RotateCcw, Shuffle } from 'lucide-react';
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  clampCounts,
  countQuestionsBySubject,
  countQuestionsByTopic,
  drawRandomQuestionRefs,
  drawRandomQuestionRefsBySubject,
  drawRandomQuestionRefsByTopic,
  filterQuestionBank,
  loadQuestionBankForExams,
  sumCounts,
} from '../../services/questionBankService';
import { useCustomAttemptStore } from '../../stores/useCustomAttemptStore';
import { useExamCatalogStore } from '../../stores/useExamCatalogStore';
import type {
  BankObjectiveQuestion,
  CustomSimulatorConfig,
} from '../../types/customSimulator';
import { saveCustomSimulator } from '../../utils/customSimulatorStorage';

interface RedoCustomSimulatorModalProps {
  config: CustomSimulatorConfig;
  onClose: () => void;
}

export function RedoCustomSimulatorModal({
  config,
  onClose,
}: RedoCustomSimulatorModalProps) {
  const navigate = useNavigate();
  const [isDrawing, setIsDrawing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [pendingPool, setPendingPool] = useState<
    BankObjectiveQuestion[] | null
  >(null);
  const [pendingSubjectCounts, setPendingSubjectCounts] = useState<
    Record<string, number> | null
  >(null);
  const [pendingTopicCounts, setPendingTopicCounts] = useState<
    Record<string, number> | null
  >(null);
  const { exams, loadExamCatalog } = useExamCatalogStore();
  const { startNewCustomAttempt } = useCustomAttemptStore();

  const handleKeepQuestions = () => {
    startNewCustomAttempt(config.id, config.durationMinutes);
    onClose();
    navigate(`/simulado/personalizado/${config.id}`);
  };

  const finalizeRedraw = (
    pool: BankObjectiveQuestion[],
    count: number,
    subjectCounts?: Record<string, number>,
    topicCounts?: Record<string, number>
  ) => {
    const newRefs = topicCounts
      ? drawRandomQuestionRefsByTopic(pool, topicCounts)
      : subjectCounts
        ? drawRandomQuestionRefsBySubject(pool, subjectCounts)
        : drawRandomQuestionRefs(pool, count);
    const newId = `custom-${Date.now()}`;

    const newConfig: CustomSimulatorConfig = {
      ...config,
      id: newId,
      createdAt: Date.now(),
      requestedCount: topicCounts
        ? sumCounts(topicCounts)
        : subjectCounts
          ? sumCounts(subjectCounts)
          : count,
      subjectCounts,
      topicCounts,
      questionRefs: newRefs,
    };

    saveCustomSimulator(newConfig);
    onClose();
    navigate(`/simulado/personalizado/${newId}`);
  };

  const handleRedrawQuestions = async () => {
    setIsDrawing(true);
    setErrorMessage(null);

    try {
      let currentExams = exams;
      if (currentExams.length === 0) {
        await loadExamCatalog();
        currentExams = useExamCatalogStore.getState().exams;
      }

      const sourceExams = currentExams.filter((exam) =>
        config.sourceExamIds.includes(exam.id)
      );
      const pool = await loadQuestionBankForExams(sourceExams);
      const filtered = filterQuestionBank(
        pool,
        config.sourceExamIds,
        config.filters
      );

      if (filtered.length === 0) {
        setErrorMessage(
          'Não há questões válidas disponíveis com os filtros originais deste simulado.'
        );
        setIsDrawing(false);
        return;
      }

      if (config.topicCounts) {
        const clampedCounts = clampCounts(
          config.topicCounts,
          countQuestionsByTopic(filtered)
        );
        const clampedTotal = sumCounts(clampedCounts);

        if (clampedTotal === 0) {
          setErrorMessage(
            'Não há questões válidas disponíveis nos tópicos originais deste simulado.'
          );
          setIsDrawing(false);
          return;
        }

        if (clampedTotal < sumCounts(config.topicCounts)) {
          setPendingPool(filtered);
          setPendingTopicCounts(clampedCounts);
          setIsDrawing(false);
          return;
        }

        finalizeRedraw(filtered, clampedTotal, undefined, clampedCounts);
        return;
      }

      if (config.subjectCounts) {
        const clampedCounts = clampCounts(
          config.subjectCounts,
          countQuestionsBySubject(filtered)
        );
        const clampedTotal = sumCounts(clampedCounts);

        if (clampedTotal === 0) {
          setErrorMessage(
            'Não há questões válidas disponíveis nas disciplinas originais deste simulado.'
          );
          setIsDrawing(false);
          return;
        }

        if (clampedTotal < sumCounts(config.subjectCounts)) {
          setPendingPool(filtered);
          setPendingSubjectCounts(clampedCounts);
          setIsDrawing(false);
          return;
        }

        finalizeRedraw(filtered, clampedTotal, clampedCounts);
        return;
      }

      if (config.requestedCount > filtered.length) {
        setPendingPool(filtered);
        setIsDrawing(false);
        return;
      }

      finalizeRedraw(filtered, config.requestedCount);
    } catch {
      setErrorMessage('Erro ao sortear novas questões para o simulado.');
      setIsDrawing(false);
    }
  };

  const pendingCount = pendingTopicCounts
    ? sumCounts(pendingTopicCounts)
    : pendingSubjectCounts
      ? sumCounts(pendingSubjectCounts)
      : (pendingPool?.length ?? 0);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="redo-custom-simulator-title"
    >
      <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
        {pendingPool ? (
          <>
            <h3
              id="redo-custom-simulator-title"
              className="text-lg font-semibold text-slate-900"
            >
              Quantidade insuficiente de questões
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              A configuração original solicitava {config.requestedCount} questões,
              mas apenas{' '}
              <span className="font-semibold text-slate-900">
                {pendingCount}
              </span>{' '}
              questões válidas estão disponíveis (desconsiderando questões anuladas). Deseja iniciar o novo simulado com {pendingCount}{' '}
              {pendingCount === 1 ? 'questão' : 'questões'}?
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => {
                  setPendingPool(null);
                  setPendingSubjectCounts(null);
                  setPendingTopicCounts(null);
                }}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Voltar
              </button>
              <button
                type="button"
                onClick={() =>
                  finalizeRedraw(
                    pendingPool,
                    pendingCount,
                    pendingSubjectCounts ?? undefined,
                    pendingTopicCounts ?? undefined
                  )
                }
                className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-700"
              >
                Iniciar com {pendingCount} questões
              </button>
            </div>
          </>
        ) : (
          <>
            <h3
              id="redo-custom-simulator-title"
              className="text-lg font-semibold text-slate-900"
            >
              Refazer simulado personalizado
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              Escolha como deseja iniciar uma nova tentativa independente de{' '}
              <span className="font-semibold text-slate-900">{config.title}</span>.
              O histórico anterior será preservado.
            </p>

            {errorMessage && (
              <p className="mt-3 rounded-lg bg-rose-50 px-3 py-2 text-xs text-rose-700">
                {errorMessage}
              </p>
            )}

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                disabled={isDrawing}
                onClick={handleKeepQuestions}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 disabled:opacity-50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
                  <RotateCcw className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Manter questões originais
                  </p>
                  <p className="text-xs text-slate-500">
                    Repete as mesmas {config.questionRefs.length} questões com respostas em branco
                  </p>
                </div>
              </button>

              <button
                type="button"
                disabled={isDrawing}
                onClick={() => void handleRedrawQuestions()}
                className="flex w-full items-center gap-3 rounded-xl border border-slate-200 bg-white p-3.5 text-left transition-colors hover:border-indigo-300 hover:bg-indigo-50/40 disabled:opacity-50"
              >
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-emerald-50 text-emerald-600">
                  {isDrawing ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <Shuffle className="h-4 w-4" />
                  )}
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    Sortear novas questões
                  </p>
                  <p className="text-xs text-slate-500">
                    Gera novo sorteio mantendo os filtros e a quantidade originais
                  </p>
                </div>
              </button>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                type="button"
                disabled={isDrawing}
                onClick={onClose}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
