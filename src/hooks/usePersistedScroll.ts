import { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { useSectionPersistenceStore } from '../stores/useSectionPersistenceStore';

export function usePersistedScroll(isReady = true): void {
  const { pathname, search } = useLocation();
  const routeKey = `${pathname}${search}`;
  const setScrollPosition = useSectionPersistenceStore(
    (state) => state.setScrollPosition
  );
  const savedScrollY = useSectionPersistenceStore(
    (state) => state.scrollPositions[routeKey] ?? 0
  );
  const hasRestoredRef = useRef<string | null>(null);

  useEffect(() => {
    hasRestoredRef.current = null;
  }, [routeKey]);

  useEffect(() => {
    if (!isReady || hasRestoredRef.current === routeKey) {
      return;
    }

    hasRestoredRef.current = routeKey;
    if (savedScrollY > 0) {
      const frameId = window.requestAnimationFrame(() => {
        window.scrollTo({ top: savedScrollY, behavior: 'auto' });
      });
      return () => {
        window.cancelAnimationFrame(frameId);
      };
    }
  }, [isReady, routeKey, savedScrollY]);

  useEffect(() => {
    let timeoutId: number | null = null;

    const persistCurrentScroll = () => {
      setScrollPosition(routeKey, window.scrollY);
    };

    const handleScroll = () => {
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      timeoutId = window.setTimeout(persistCurrentScroll, 120);
    };

    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', handleScroll);
      if (timeoutId !== null) {
        window.clearTimeout(timeoutId);
      }
      if (hasRestoredRef.current === routeKey) {
        persistCurrentScroll();
      }
    };
  }, [routeKey, setScrollPosition]);
}
