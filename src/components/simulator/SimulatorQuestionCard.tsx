import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
} from 'lucide-react';
import type { ReactNode } from 'react';
import type { SimulatorViewMode } from '../../hooks/useSimulatorSession';
import type { SharedContext } from '../../types/exam';
import { RichStatement } from './RichContent';

interface SimulatorQuestionCardProps {
  index: number;
  totalCount: number;
  questionBadgeLabel: string;
  subjectName?: string;
  originLabel?: string;
  pdfUrl?: string | null;
  isMarkedForReview: boolean;
  isLocked: boolean;
  isActive: boolean;
  viewMode: SimulatorViewMode;
  onToggleReviewMark: () => void;
  onFocusQuestion?: () => void;
  onPrevious: () => void;
  onNext: () => void;
  sharedContext?: SharedContext;
  children: ReactNode;
}

export function SimulatorQuestionCard({
  index,
  totalCount,
  questionBadgeLabel,
  subjectName,
  originLabel,
  pdfUrl,
  isMarkedForReview,
  isLocked,
  isActive,
  viewMode,
  onToggleReviewMark,
  onFocusQuestion,
  onPrevious,
  onNext,
  sharedContext,
  children,
}: SimulatorQuestionCardProps) {
  return (
    <article
      id={`question-card-${index}`}
      className={`scroll-mt-24 rounded-2xl border bg-white p-5 shadow-xs transition-colors sm:p-8 ${
        isActive ? 'border-indigo-300 ring-1 ring-indigo-200' : 'border-slate-200'
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex flex-wrap items-center gap-2">
          <span className="rounded-md bg-slate-900 px-3 py-1 text-sm font-semibold text-white">
            {questionBadgeLabel}
          </span>

          {subjectName && (
            <span className="rounded-md bg-slate-100 px-3 py-1 text-sm font-medium text-slate-700">
              {subjectName}
            </span>
          )}

          {originLabel && (
            <span className="rounded-md bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              {originLabel}
            </span>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {pdfUrl ? (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50 hover:text-slate-900"
            >
              <ExternalLink className="h-3.5 w-3.5" />
              Ver no PDF da prova
            </a>
          ) : null}

          <button
            type="button"
            disabled={isLocked}
            onClick={() => {
              onFocusQuestion?.();
              onToggleReviewMark();
            }}
            className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors disabled:cursor-not-allowed disabled:opacity-60 ${
              isMarkedForReview
                ? 'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100'
                : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50 hover:text-slate-900'
            }`}
          >
            <Bookmark
              className={`h-3.5 w-3.5 ${isMarkedForReview ? 'fill-current' : ''}`}
            />
            {isMarkedForReview ? 'Marcada para revisão' : 'Marcar para revisão'}
          </button>
        </div>
      </div>

      {sharedContext && (
        <div className="mt-6 rounded-xl border border-indigo-100 bg-indigo-50/40 p-5">
          <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-indigo-700">
            {sharedContext.title ?? 'Texto de Apoio'}
          </p>
          {sharedContext.text && (
            <RichStatement
              statement={sharedContext.text}
              images={sharedContext.images}
              tables={sharedContext.tables}
              codeBlocks={sharedContext.codeBlocks}
              isLarge
            />
          )}
        </div>
      )}

      <div className="mt-6">{children}</div>

      {viewMode === 'single' && (
        <div className="mt-8 flex items-center justify-between border-t border-slate-100 pt-5">
          <button
            type="button"
            disabled={index === 0}
            onClick={onPrevious}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <ChevronLeft className="h-4 w-4" />
            Anterior
          </button>

          <span className="text-sm text-slate-500">
            {index + 1} de {totalCount}
          </span>

          <button
            type="button"
            disabled={index >= totalCount - 1}
            onClick={onNext}
            className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            Próxima
            <ChevronRight className="h-4 w-4" />
          </button>
        </div>
      )}
    </article>
  );
}
