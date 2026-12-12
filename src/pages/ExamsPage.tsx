import { AlertTriangle, BookOpen, Loader2, RefreshCw } from 'lucide-react';
import { useEffect } from 'react';
import { ExamCard } from '../components/exams/ExamCard';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';

export function ExamsPage() {
  const { exams, isLoading, error, loadExamCatalog } = useExamCatalogStore();

  useEffect(() => {
    void loadExamCatalog();
  }, [loadExamCatalog]);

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
      <div className="flex items-center justify-between">
        <p className="text-sm text-slate-600">
          {exams.length}{' '}
          {exams.length === 1 ? 'prova cadastrada' : 'provas cadastradas'}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {exams.map((exam) => (
          <ExamCard key={exam.id} exam={exam} />
        ))}
      </div>
    </div>
  );
}
