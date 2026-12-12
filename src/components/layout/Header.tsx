import { Menu } from 'lucide-react';
import { useLocation } from 'react-router-dom';
import { NAVIGATION_ITEMS } from '../../config/navigation';
import { useUiStore } from '../../stores/useUiStore';

export function Header() {
  const location = useLocation();
  const { toggleSidebar } = useUiStore();

  const isExamDetailsRoute =
    location.pathname !== '/provas' &&
    location.pathname.startsWith('/provas/');

  const isCustomSimulatorRoute = location.pathname.startsWith(
    '/simulado/personalizado/'
  );

  const isCustomResultRoute = location.pathname.startsWith(
    '/resultado/personalizado/'
  );

  const isExamSimulatorRoute =
    !isCustomSimulatorRoute &&
    location.pathname !== '/simulado' &&
    location.pathname.startsWith('/simulado/');

  const isExamResultRoute =
    !isCustomResultRoute && location.pathname.startsWith('/resultado/');

  const currentRoute = NAVIGATION_ITEMS.find((item) =>
    item.path === '/'
      ? location.pathname === '/'
      : location.pathname.startsWith(item.path)
  );

  const pageTitle = isExamDetailsRoute
    ? 'Detalhes da Prova'
    : isCustomSimulatorRoute
      ? 'Simulado Personalizado'
      : isCustomResultRoute
        ? 'Resultado do Simulado Personalizado'
        : isExamSimulatorRoute
          ? 'Simulado da Prova'
          : isExamResultRoute
            ? 'Resultado do Simulado'
            : (currentRoute?.title ?? 'Página não encontrada');
  const pageSubtitle = isExamDetailsRoute
    ? 'Metadados, disciplinas, arquivos configurados e documentos originais'
    : isCustomSimulatorRoute
      ? 'Questões sorteadas a partir do banco oficial de provas'
      : isCustomResultRoute
        ? 'Correção e revisão com identificação da prova de origem'
        : isExamSimulatorRoute
          ? 'Resolução das questões na ordem original da prova'
          : isExamResultRoute
            ? 'Correção pelo gabarito oficial e revisão das questões'
            : (currentRoute?.subtitle ??
              'O endereço acessado não existe na aplicação');

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur-xs sm:px-6">
      <div className="flex min-w-0 items-center gap-3">
        <button
          type="button"
          onClick={toggleSidebar}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 lg:hidden"
          aria-label="Abrir menu lateral"
        >
          <Menu className="h-5 w-5" />
        </button>

        <div className="min-w-0">
          <h1 className="truncate text-base font-semibold text-slate-900 sm:text-lg">
            {pageTitle}
          </h1>
          <p className="hidden truncate text-xs text-slate-500 sm:block">
            {pageSubtitle}
          </p>
        </div>
      </div>
    </header>
  );
}
