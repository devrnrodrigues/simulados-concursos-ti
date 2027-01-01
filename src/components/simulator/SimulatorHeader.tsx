import {
  CheckCircle2,
  ExternalLink,
  FileText,
  Flag,
  List,
  PauseCircle,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { SimulatorViewMode } from '../../hooks/useSimulatorSession';
import { ExamTimer } from './ExamTimer';

interface SimulatorHeaderProps {
  title: string;
  startedAt: number | null;
  durationMinutes?: number | null;
  timerEndAt: number | null;
  isTimeUp: boolean;
  onTimeUp: () => void;
  alwaysStartTimerHidden?: boolean;
  examPdfUrl?: string | null;
  viewMode: SimulatorViewMode;
  onToggleViewMode: () => void;
  isCompleted: boolean;
  onOpenPauseModal: () => void;
  onOpenFinishModal: () => void;
  pauseLabel?: string;
  finishLabel?: string;
  resultUrl: string;
}

export function SimulatorHeader({
  title,
  startedAt,
  durationMinutes,
  timerEndAt,
  isTimeUp,
  onTimeUp,
  alwaysStartTimerHidden = false,
  examPdfUrl,
  viewMode,
  onToggleViewMode,
  isCompleted,
  onOpenPauseModal,
  onOpenFinishModal,
  pauseLabel = 'Parar prova',
  finishLabel = 'Finalizar prova',
  resultUrl,
}: SimulatorHeaderProps) {
  return (
    <header className="sticky top-0 z-20 -mx-4 -mt-4 flex flex-col gap-3 border-b border-slate-200 bg-white/95 px-4 py-3 backdrop-blur-xs sm:-mx-6 sm:-mt-6 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:-mx-8 lg:-mt-8 lg:px-8">
      <div className="min-w-0">
        <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
          {title}
        </h1>
      </div>

      <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
        <ExamTimer
          startedAt={startedAt}
          durationMinutes={durationMinutes}
          endAt={timerEndAt}
          isTimeUp={isTimeUp}
          onTimeUp={onTimeUp}
          alwaysStartHidden={alwaysStartTimerHidden}
        />

        {examPdfUrl ? (
          <a
            href={examPdfUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
          >
            <ExternalLink className="h-3.5 w-3.5" />
            Ver PDF da prova
          </a>
        ) : null}

        <button
          type="button"
          onClick={onToggleViewMode}
          className="inline-flex items-center gap-1.5 rounded-lg border border-indigo-200 bg-indigo-50 px-3.5 py-1.5 text-xs font-semibold text-indigo-700 shadow-xs transition-colors hover:bg-indigo-100"
        >
          {viewMode === 'single' ? (
            <>
              <List className="h-3.5 w-3.5" />
              Ver 10 por vez
            </>
          ) : (
            <>
              <FileText className="h-3.5 w-3.5" />
              Ver uma por vez
            </>
          )}
        </button>

        {!isCompleted ? (
          <>
            <button
              type="button"
              onClick={onOpenPauseModal}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-1.5 text-xs font-semibold text-slate-700 shadow-xs transition-colors hover:bg-slate-50"
            >
              <PauseCircle className="h-3.5 w-3.5" />
              {pauseLabel}
            </button>
            <button
              type="button"
              onClick={onOpenFinishModal}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
            >
              <Flag className="h-3.5 w-3.5" />
              {finishLabel}
            </button>
          </>
        ) : (
          <Link
            to={resultUrl}
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-600 px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-emerald-700"
          >
            <CheckCircle2 className="h-3.5 w-3.5" />
            Ver resultado
          </Link>
        )}
      </div>
    </header>
  );
}
