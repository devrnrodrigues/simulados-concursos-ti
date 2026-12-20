import { useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import {
  getSectionForPathname,
  useSectionPersistenceStore,
} from '../../stores/useSectionPersistenceStore';
import { Header } from './Header';
import { Sidebar } from './Sidebar';

export function AppLayout() {
  const { pathname, search, hash } = useLocation();
  const setLastRoute = useSectionPersistenceStore((state) => state.setLastRoute);
  const isSimulatorRoute = pathname.startsWith('/simulado/');
  const containerWidth = isSimulatorRoute ? 'w-full' : 'max-w-6xl';

  useEffect(() => {
    const section = getSectionForPathname(pathname);
    if (!section) {
      return;
    }
    setLastRoute(section, `${pathname}${search}${hash}`);
  }, [pathname, search, hash, setLastRoute]);

  return (
    <div className="flex min-h-screen bg-slate-50 text-slate-900">
      {!isSimulatorRoute && <Sidebar />}
      <div className="flex min-w-0 flex-1 flex-col">
        {!isSimulatorRoute && <Header />}
        <main className="flex-1 p-4 sm:p-6 lg:p-8">
          <div className={`mx-auto ${containerWidth}`}>
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
}
