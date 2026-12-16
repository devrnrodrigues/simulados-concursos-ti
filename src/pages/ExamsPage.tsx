import {
  AlertTriangle,
  BookOpen,
  FilterX,
  Loader2,
  RefreshCw,
  Search,
} from 'lucide-react';
import { useEffect, useMemo } from 'react';
import { ExamCard } from '../components/exams/ExamCard';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import { normalizeSearchQuery } from '../services/studyContentsService';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import {
  type ExamFormatFilter,
  useExamFiltersStore,
} from '../stores/useExamFiltersStore';
import type { ExamIndexItem } from '../types/exam';

function getFilterSelectClassName(isActive: boolean): string {
  const baseClassName =
    'rounded-lg border px-3 py-2 text-xs transition-colors focus:border-indigo-600 focus:outline-none';

  if (isActive) {
    return `${baseClassName} border-indigo-200 bg-indigo-50 font-semibold text-indigo-700 ring-1 ring-indigo-500/20`;
  }

  return `${baseClassName} border-slate-200 bg-white font-medium text-slate-700`;
}

function getExamSearchableText(exam: ExamIndexItem): string {
  return normalizeSearchQuery(
    [
      exam.title,
      exam.institution,
      exam.board,
      exam.role,
      exam.roleCode ?? '',
      exam.careerClass ?? '',
      exam.educationLevel ?? '',
      exam.notice ?? '',
      exam.examYear !== null && exam.examYear !== undefined
        ? String(exam.examYear)
        : '',
      exam.noticeYear !== null && exam.noticeYear !== undefined
        ? String(exam.noticeYear)
        : '',
    ].join(' ')
  );
}

export function ExamsPage() {
  const { exams, isLoading, error, loadExamCatalog } = useExamCatalogStore();

  usePersistedScroll(!isLoading && exams.length > 0);
  const {
    searchQuery,
    selectedBoard,
    selectedInstitution,
    selectedLevel,
    selectedYear,
    selectedFormat,
    setSearchQuery,
    setSelectedBoard,
    setSelectedInstitution,
    setSelectedLevel,
    setSelectedYear,
    setSelectedFormat,
    resetFilters,
  } = useExamFiltersStore();

  useEffect(() => {
    void loadExamCatalog();
  }, [loadExamCatalog]);

  const availableBoards = useMemo(() => {
    return Array.from(new Set(exams.map((exam) => exam.board))).sort((a, b) =>
      a.localeCompare(b, 'pt-BR')
    );
  }, [exams]);

  const availableInstitutions = useMemo(() => {
    return Array.from(new Set(exams.map((exam) => exam.institution))).sort(
      (a, b) => a.localeCompare(b, 'pt-BR')
    );
  }, [exams]);

  const availableLevels = useMemo(() => {
    return Array.from(
      new Set(
        exams
          .map((exam) => exam.educationLevel)
          .filter((level): level is string => Boolean(level))
      )
    ).sort((a, b) => a.localeCompare(b, 'pt-BR'));
  }, [exams]);

  const availableYears = useMemo(() => {
    return Array.from(
      new Set(
        exams
          .map((exam) => exam.noticeYear ?? exam.examYear)
          .filter((year): year is number => year !== null && year !== undefined)
      )
    ).sort((a, b) => b - a);
  }, [exams]);

  const hasActiveFilters =
    searchQuery.trim() !== '' ||
    selectedBoard !== 'all' ||
    selectedInstitution !== 'all' ||
    selectedLevel !== 'all' ||
    selectedYear !== 'all' ||
    selectedFormat !== 'all';


  const filteredExams = useMemo(() => {
    const normalizedQuery = normalizeSearchQuery(searchQuery);

    return exams
      .filter((exam) => {
        if (selectedBoard !== 'all' && exam.board !== selectedBoard) {
          return false;
        }

        if (
          selectedInstitution !== 'all' &&
          exam.institution !== selectedInstitution
        ) {
          return false;
        }

        if (selectedLevel !== 'all' && exam.educationLevel !== selectedLevel) {
          return false;
        }

        if (selectedYear !== 'all') {
          const yearValue = exam.noticeYear ?? exam.examYear;
          if (String(yearValue) !== selectedYear) {
            return false;
          }
        }

        if (selectedFormat === 'with_discursive' && exam.discursiveCount === 0) {
          return false;
        }

        if (selectedFormat === 'objective_only' && exam.discursiveCount > 0) {
          return false;
        }

        if (normalizedQuery && !getExamSearchableText(exam).includes(normalizedQuery)) {
          return false;
        }

        return true;
      })
      .sort((a, b) => {
        const yearA = a.noticeYear ?? a.examYear ?? 0;
        const yearB = b.noticeYear ?? b.examYear ?? 0;
        if (yearB !== yearA) {
          return yearB - yearA;
        }

        const examYearA = a.examYear ?? a.noticeYear ?? 0;
        const examYearB = b.examYear ?? b.noticeYear ?? 0;
        if (examYearB !== examYearA) {
          return examYearB - examYearA;
        }

        return a.title.localeCompare(b.title, 'pt-BR');
      });
  }, [
    exams,
    searchQuery,
    selectedBoard,
    selectedInstitution,
    selectedLevel,
    selectedYear,
    selectedFormat,
  ]);

  if (isLoading) {
    return (
      <section
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Carregando catálogo de provas
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          Buscando as provas cadastradas na plataforma...
        </p>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="rounded-xl border border-rose-200 bg-rose-50 p-6 shadow-xs"
        role="alert"
      >
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
            <div>
              <h2 className="text-sm font-semibold text-rose-900">
                Erro ao carregar o catálogo de provas
              </h2>
              <p className="mt-1 text-sm text-rose-700">{error}</p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadExamCatalog(true)}
            className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700"
          >
            <RefreshCw className="h-4 w-4" />
            Tentar novamente
          </button>
        </div>
      </section>
    );
  }

  if (exams.length === 0) {
    return (
      <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
        <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
          <BookOpen className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Nenhuma prova cadastrada
        </h2>
        <p className="mt-1 text-sm text-slate-500">
          O catálogo de provas ainda não possui itens registrados.
        </p>
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="space-y-3">
          <div className="relative">
            <Search
              className={`pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 ${
                searchQuery.trim() !== '' ? 'text-indigo-600' : 'text-slate-400'
              }`}
            />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar"
              aria-label="Buscar provas no catálogo"
              className={`w-full rounded-lg border py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 transition-colors focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none ${
                searchQuery.trim() !== ''
                  ? 'border-indigo-200 bg-indigo-50 ring-1 ring-indigo-500/20'
                  : 'border-slate-200 bg-white'
              }`}
            />
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-5">
            <select
              value={selectedBoard}
              onChange={(event) => setSelectedBoard(event.target.value)}
              aria-label="Filtrar por banca"
              className={getFilterSelectClassName(selectedBoard !== 'all')}
            >
              <option value="all">Todas as bancas</option>
              {availableBoards.map((board) => (
                <option key={board} value={board}>
                  {board}
                </option>
              ))}
            </select>

            <select
              value={selectedInstitution}
              onChange={(event) => setSelectedInstitution(event.target.value)}
              aria-label="Filtrar por instituição"
              className={getFilterSelectClassName(selectedInstitution !== 'all')}
            >
              <option value="all">Todas as instituições</option>
              {availableInstitutions.map((institution) => (
                <option key={institution} value={institution}>
                  {institution}
                </option>
              ))}
            </select>

            <select
              value={selectedLevel}
              onChange={(event) => setSelectedLevel(event.target.value)}
              aria-label="Filtrar por nível"
              className={getFilterSelectClassName(selectedLevel !== 'all')}
            >
              <option value="all">Todos os níveis</option>
              {availableLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            <select
              value={selectedYear}
              onChange={(event) => setSelectedYear(event.target.value)}
              aria-label="Filtrar por ano"
              className={getFilterSelectClassName(selectedYear !== 'all')}
            >
              <option value="all">Todos os anos</option>
              {availableYears.map((year) => (
                <option key={year} value={String(year)}>
                  {year}
                </option>
              ))}
            </select>

            <select
              value={selectedFormat}
              onChange={(event) =>
                setSelectedFormat(event.target.value as ExamFormatFilter)
              }
              aria-label="Filtrar por formato da prova"
              className={getFilterSelectClassName(selectedFormat !== 'all')}
            >
              <option value="all">Todos os formatos</option>
              <option value="with_discursive">Com discursiva</option>
              <option value="objective_only">Somente objetivas</option>
            </select>
          </div>
        </div>

        {hasActiveFilters && (
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
            <p className="text-sm text-slate-600">
              Exibindo{' '}
              <span className="font-semibold text-slate-900">
                {filteredExams.length}
              </span>{' '}
              de {exams.length} {exams.length === 1 ? 'prova' : 'provas'}
            </p>

            <button
              type="button"
              onClick={resetFilters}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-50"
            >
              <FilterX className="h-3.5 w-3.5 text-slate-500" />
              Limpar filtros
            </button>
          </div>
        )}
      </section>

      {filteredExams.length === 0 ? (
        <section className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-slate-100 text-slate-500">
            <Search className="h-6 w-6" />
          </div>
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Nenhuma prova encontrada
          </h2>
          <p className="mt-1 max-w-md text-sm text-slate-500">
            Nenhuma prova corresponde aos critérios de busca e filtros selecionados.
          </p>
          <button
            type="button"
            onClick={resetFilters}
            className="mt-4 inline-flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-indigo-700"
          >
            <FilterX className="h-4 w-4" />
            Limpar filtros
          </button>
        </section>
      ) : (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {filteredExams.map((exam) => (
            <ExamCard key={exam.id} exam={exam} />
          ))}
        </div>
      )}
    </div>
  );
}
