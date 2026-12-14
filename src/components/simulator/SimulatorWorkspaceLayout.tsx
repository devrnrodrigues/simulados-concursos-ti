import { ChevronLeft, ChevronRight } from 'lucide-react';
import type { ReactNode } from 'react';
import {
  SIMULATOR_QUESTIONS_PER_PAGE,
  type SimulatorViewMode,
} from '../../hooks/useSimulatorSession';
import {
  QuestionNavigationPanel,
  type SimulatorNavItem,
} from './QuestionNavigationPanel';

interface SimulatorWorkspaceLayoutProps {
  viewMode: SimulatorViewMode;
  pageStart: number;
  pageEnd: number;
  totalCount: number;
  onChangePage: (startIndex: number) => void;
  navItems: SimulatorNavItem[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
  children: ReactNode;
}

export function SimulatorWorkspaceLayout({
  viewMode,
  pageStart,
  pageEnd,
  totalCount,
  onChangePage,
  navItems,
  currentIndex,
  onSelectIndex,
  children,
}: SimulatorWorkspaceLayoutProps) {
  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_18rem] 2xl:grid-cols-[minmax(18rem,1fr)_minmax(0,56rem)_minmax(18rem,1fr)]">
      <section className="mx-auto w-full max-w-4xl min-w-0 space-y-6 2xl:col-start-2 2xl:max-w-none">
        {children}

        {viewMode === 'list' && totalCount > 0 && (
          <div className="flex items-center justify-between rounded-2xl border border-slate-200 bg-white px-5 py-4 shadow-xs">
            <button
              type="button"
              disabled={pageStart === 0}
              onClick={() => onChangePage(pageStart - SIMULATOR_QUESTIONS_PER_PAGE)}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition-colors hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40"
            >
              <ChevronLeft className="h-4 w-4" />
              10 anteriores
            </button>

            <span className="text-sm text-slate-500">
              Questões {pageStart + 1} a {pageEnd} de {totalCount}
            </span>

            <button
              type="button"
              disabled={pageEnd >= totalCount}
              onClick={() => onChangePage(pageEnd)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-40"
            >
              Próximas 10
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        )}
      </section>

      <div className="w-full 2xl:col-start-3 2xl:max-w-xs 2xl:justify-self-end">
        <div className="lg:sticky lg:top-22">
          <QuestionNavigationPanel
            items={navItems}
            currentIndex={currentIndex}
            onSelectIndex={onSelectIndex}
          />
        </div>
      </div>
    </div>
  );
}
