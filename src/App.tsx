import { useEffect } from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AppLayout } from './components/layout/AppLayout';
import { CustomExercisesPage } from './pages/CustomExercisesPage';
import { CustomResultPage } from './pages/CustomResultPage';
import { CustomSimulatorPage } from './pages/CustomSimulatorPage';
import { ExamDetailsPage } from './pages/ExamDetailsPage';
import { ExamResultPage } from './pages/ExamResultPage';
import { ExamSimulatorPage } from './pages/ExamSimulatorPage';
import { ExamsPage } from './pages/ExamsPage';
import { HomePage } from './pages/HomePage';
import { NotFoundPage } from './pages/NotFoundPage';
import { NoticesPage } from './pages/NoticesPage';
import { PerformancePage } from './pages/PerformancePage';
import { SettingsPage } from './pages/SettingsPage';
import { SimulatorPage } from './pages/SimulatorPage';
import { StudyContentsPage } from './pages/StudyContentsPage';
import {
  applyThemeToDocument,
  useSettingsStore,
} from './stores/useSettingsStore';

export function App() {
  const theme = useSettingsStore((state) => state.theme);

  useEffect(() => {
    applyThemeToDocument(theme);

    if (theme !== 'system' || typeof window.matchMedia !== 'function') {
      return;
    }

    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleChange = () => {
      applyThemeToDocument('system');
    };

    mediaQuery.addEventListener('change', handleChange);
    return () => {
      mediaQuery.removeEventListener('change', handleChange);
    };
  }, [theme]);

  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route index element={<Navigate to="/conteudos" replace />} />
          <Route path="inicio" element={<HomePage />} />
          <Route path="provas" element={<ExamsPage />} />
          <Route path="provas/:examId" element={<ExamDetailsPage />} />
          <Route path="conteudos" element={<StudyContentsPage />} />
          <Route path="simulado" element={<SimulatorPage />} />
          <Route
            path="personalizar-exercicios"
            element={<CustomExercisesPage />}
          />
          <Route
            path="simulado/personalizado/:customId"
            element={<CustomSimulatorPage />}
          />
          <Route path="simulado/:examId" element={<ExamSimulatorPage />} />
          <Route
            path="resultado/personalizado/:customId"
            element={<CustomResultPage />}
          />
          <Route path="resultado/:examId" element={<ExamResultPage />} />
          <Route path="desempenho" element={<PerformancePage />} />
          <Route path="editais" element={<NoticesPage />} />
          <Route path="configuracoes" element={<SettingsPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
