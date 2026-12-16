import { ChevronLeft, ChevronRight, Terminal, X } from 'lucide-react';
import { NavLink, useLocation } from 'react-router-dom';
import { NAVIGATION_ITEMS } from '../../config/navigation';
import {
  getSectionForPathname,
  type PersistentSectionId,
  useSectionPersistenceStore,
} from '../../stores/useSectionPersistenceStore';
import { useUiStore } from '../../stores/useUiStore';

function isPersistentSectionId(id: string): id is PersistentSectionId {
  return (
    id === 'exams' ||
    id === 'contents' ||
    id === 'simulator' ||
    id === 'performance'
  );
}

export function Sidebar() {
  const { pathname } = useLocation();
  const lastRoutes = useSectionPersistenceStore((state) => state.lastRoutes);
  const activeSection = getSectionForPathname(pathname);
  const {
    isSidebarOpen,
    isSidebarCollapsed,
    setSidebarOpen,
    toggleSidebarCollapsed,
  } = useUiStore();

  return (
    <>
      {isSidebarOpen && (
        <div
          className="fixed inset-0 z-30 bg-slate-900/50 backdrop-blur-xs lg:hidden"
          onClick={() => setSidebarOpen(false)}
          aria-hidden="true"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-40 flex flex-col border-r border-slate-200 bg-white transition-all duration-200 lg:sticky lg:top-0 lg:h-screen lg:shrink-0 ${
          isSidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${isSidebarCollapsed ? 'lg:w-20' : 'w-64'}`}
      >
        <div className="flex h-16 items-center justify-between border-b border-slate-200 px-4">
          <div className="flex items-center gap-3 overflow-hidden">
            <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white shadow-xs">
              <Terminal className="h-5 w-5" />
            </div>
            {!isSidebarCollapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-slate-900">
                  Simulados TI
                </p>
                <p className="truncate text-xs text-slate-500">
                  Concursos para Devs
                </p>
              </div>
            )}
          </div>

          <button
            type="button"
            onClick={() => setSidebarOpen(false)}
            className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-700 lg:hidden"
            aria-label="Fechar menu lateral"
          >
            <X className="h-5 w-5" />
          </button>

          <button
            type="button"
            onClick={toggleSidebarCollapsed}
            className="hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 lg:inline-flex"
            aria-label={
              isSidebarCollapsed ? 'Expandir menu lateral' : 'Recolher menu lateral'
            }
          >
            {isSidebarCollapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </button>
        </div>

        <nav
          className="flex-1 space-y-1 overflow-y-auto p-3"
          aria-label="Navegação principal"
        >
          {NAVIGATION_ITEMS.map((item) => {
            const Icon = item.icon;
            const persistentId = isPersistentSectionId(item.id)
              ? item.id
              : null;
            const targetPath = persistentId
              ? lastRoutes[persistentId]
              : item.path;

            return (
              <NavLink
                key={item.id}
                to={targetPath}
                end={item.path === '/'}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) => {
                  const isSectionActive = persistentId
                    ? activeSection === persistentId
                    : isActive;

                  return `flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-colors ${
                    isSectionActive
                      ? 'bg-indigo-50 text-indigo-700'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                  } ${isSidebarCollapsed ? 'lg:justify-center lg:px-2' : ''}`;
                }}
                title={isSidebarCollapsed ? item.label : undefined}
              >
                <Icon className="h-5 w-5 shrink-0" />
                {!isSidebarCollapsed && <span className="truncate">{item.label}</span>}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-slate-200 p-4">
          {!isSidebarCollapsed ? (
            <div className="rounded-lg bg-slate-50 px-3 py-2.5">
              <p className="text-xs font-medium text-slate-700">
                Foco: Sistemas &amp; Dev
              </p>
              <p className="mt-0.5 text-xs text-slate-500">
                Uso gratuito e educacional
              </p>
            </div>
          ) : (
            <div className="flex justify-center">
              <span
                className="h-2.5 w-2.5 rounded-full bg-indigo-500"
                title="Foco: Sistemas & Dev · Uso gratuito e educacional"
              />
            </div>
          )}
        </div>
      </aside>
    </>
  );
}
