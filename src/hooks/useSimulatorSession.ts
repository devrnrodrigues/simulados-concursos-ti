import { useEffect, useState } from 'react';
import { useSectionPersistenceStore } from '../stores/useSectionPersistenceStore';

export type SimulatorViewMode = 'single' | 'list';

export const SIMULATOR_QUESTIONS_PER_PAGE = 10;

interface UseSimulatorSessionOptions {
  totalCount: number;
  currentIndex: number;
  isCompleted: boolean;
  isTimeUp: boolean;
  onSelectIndex: (index: number) => void;
}

export function useSimulatorSession({
  totalCount,
  currentIndex,
  isCompleted,
  isTimeUp,
  onSelectIndex,
}: UseSimulatorSessionOptions) {
  const viewMode = useSectionPersistenceStore(
    (state) => state.simulatorViewMode
  );
  const setSimulatorViewMode = useSectionPersistenceStore(
    (state) => state.setSimulatorViewMode
  );
  const [scrollTargetIndex, setScrollTargetIndex] = useState<number | null>(
    null
  );

  const safeIndex =
    totalCount > 0 ? Math.min(Math.max(currentIndex, 0), totalCount - 1) : 0;

  const pageStart =
    Math.floor(safeIndex / SIMULATOR_QUESTIONS_PER_PAGE) *
    SIMULATOR_QUESTIONS_PER_PAGE;
  const pageEnd = Math.min(pageStart + SIMULATOR_QUESTIONS_PER_PAGE, totalCount);

  useEffect(() => {
    if (scrollTargetIndex === null) {
      return;
    }

    const element = document.getElementById(
      `question-card-${scrollTargetIndex}`
    );
    element?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    setScrollTargetIndex(null);
  }, [scrollTargetIndex]);

  useEffect(() => {
    if (isCompleted || isTimeUp) {
      return;
    }

    const currentUrl = window.location.href;
    if (!window.history.state?.simulatorLock) {
      window.history.pushState({ simulatorLock: true }, '', currentUrl);
    }

    const handlePopState = () => {
      window.history.pushState({ simulatorLock: true }, '', currentUrl);
    };

    const handleBeforeUnload = (event: BeforeUnloadEvent) => {
      event.preventDefault();
      event.returnValue = '';
    };

    window.addEventListener('popstate', handlePopState);
    window.addEventListener('beforeunload', handleBeforeUnload);
    return () => {
      window.removeEventListener('popstate', handlePopState);
      window.removeEventListener('beforeunload', handleBeforeUnload);
    };
  }, [isCompleted, isTimeUp]);

  const handleSelectIndex = (index: number) => {
    onSelectIndex(index);
    setScrollTargetIndex(index);
  };

  const handleChangePage = (startIndex: number) => {
    onSelectIndex(startIndex);
    setScrollTargetIndex(startIndex);
  };

  const handleToggleViewMode = () => {
    setSimulatorViewMode(viewMode === 'single' ? 'list' : 'single');
    setScrollTargetIndex(safeIndex);
  };

  return {
    viewMode,
    safeIndex,
    pageStart,
    pageEnd,
    handleSelectIndex,
    handleChangePage,
    handleToggleViewMode,
  };
}
