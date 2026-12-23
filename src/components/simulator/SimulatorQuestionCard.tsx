import {
  Bookmark,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Eye,
  EyeOff,
  Trash2,
} from 'lucide-react';
import { useState, type ReactNode } from 'react';
import type { SimulatorViewMode } from '../../hooks/useSimulatorSession';
import type { SharedContext } from '../../types/exam';
import { RichStatement } from './RichContent';

interface SimulatorQuestionCardProps {
  index: number;
  totalCount: number;
  questionBadgeLabel: string;
  subjectName?: string;
  originLabel?: string;
  isOriginVisible?: boolean;
  onToggleOriginVisibility?: () => void;
  pdfUrl?: string | null;
  pdfLabel?: string;
  isMarkedForReview: boolean;
  isLocked: boolean;
  isActive: boolean;
  viewMode: SimulatorViewMode;
  onToggleReviewMark: () => void;
  onRemoveQuestion?: () => void;
  canRemoveQuestion?: boolean;
  removeQuestionTitle?: string;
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
  isOriginVisible,
  onToggleOriginVisibility,
  pdfUrl,
  pdfLabel = 'Ver no PDF da prova',
  isMarkedForReview,
  isLocked,
  isActive,
  viewMode,
  onToggleReviewMark,
  onRemoveQuestion,
  canRemoveQuestion = true,
  removeQuestionTitle,
  onFocusQuestion,
  onPrevious,
  onNext,
  sharedContext,
  children,
}: SimulatorQuestionCardProps) {
  const [localOriginVisible, setLocalOriginVisible] = useState(false);
  const showOrigin = isOriginVisible ?? localOriginVisible;
  const handleToggleOrigin =
    onToggleOriginVisibility ?? (() => setLocalOriginVisible((prev) => !prev));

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
            <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-3 py-1 text-sm font-medium text-indigo-700">
              <span>{showOrigin ? originLabel : 'Origem oculta'}</span>
              <button
                type="button"
                onClick={handleToggleOrigin}
                aria-label={
                  showOrigin
                    ? 'Ocultar origem da questão'
                    : 'Mostrar origem da questão'
                }
                title={
                  showOrigin
                    ? 'Ocultar origem da questão'
                    : 'Mostrar origem da questão'
                }
                className="rounded p-0.5 text-indigo-600 transition-colors hover:bg-indigo-100 hover:text-indigo-800"
              >
                {showOrigin ? (
                  <EyeOff className="h-3.5 w-3.5" />
                ) : (
                  <Eye className="h-3.5 w-3.5" />
                )}
              </button>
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
              {pdfLabel}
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

          {onRemoveQuestion ? (
            <button
              type="button"
              disabled={isLocked || !canRemoveQuestion}
              title={
                removeQuestionTitle ??
                (!canRemoveQuestion
                  ? 'O simulado precisa manter pelo menos uma questão'
                  : 'Remover esta questão do simulado')
              }
              onClick={() => {
                onFocusQuestion?.();
                onRemoveQuestion();
              }}
              className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-1.5 text-xs font-medium text-rose-700 transition-colors hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-50"
            >
              <Trash2 className="h-3.5 w-3.5" />
              Remover questão
            </button>
          ) : null}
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
