import { AlarmClockOff, Clock, Eye, EyeOff } from 'lucide-react';
import { useEffect, useState } from 'react';

interface ExamTimerProps {
  startedAt: number | null;
  durationMinutes?: number | null;
  endAt?: number | null;
  isTimeUp: boolean;
  onTimeUp: () => void;
  alwaysStartHidden?: boolean;
}

const TIMER_HIDDEN_STORAGE_KEY = 'exam-timer-hidden';

function calculateRemainingSeconds(
  startedAt: number | null,
  durationMinutes?: number | null,
  endAt?: number | null
): number {
  if (endAt !== null && endAt !== undefined) {
    return Math.max(0, Math.ceil((endAt - Date.now()) / 1000));
  }

  if (
    startedAt === null ||
    durationMinutes === null ||
    durationMinutes === undefined ||
    durationMinutes <= 0
  ) {
    return 0;
  }

  const targetEndAt = startedAt + durationMinutes * 60_000;
  return Math.max(0, Math.ceil((targetEndAt - Date.now()) / 1000));
}

function formatRemainingTime(totalSeconds: number): string {
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  return [hours, minutes, seconds]
    .map((unit) => String(unit).padStart(2, '0'))
    .join(':');
}

export function ExamTimer({
  startedAt,
  durationMinutes,
  endAt,
  isTimeUp,
  onTimeUp,
  alwaysStartHidden = false,
}: ExamTimerProps) {
  const hasDuration =
    (endAt !== null && endAt !== undefined) ||
    (durationMinutes !== null &&
      durationMinutes !== undefined &&
      durationMinutes > 0 &&
      startedAt !== null);

  const [remainingSeconds, setRemainingSeconds] = useState<number>(() =>
    calculateRemainingSeconds(startedAt, durationMinutes, endAt)
  );
  const [isHidden, setIsHidden] = useState<boolean>(() =>
    alwaysStartHidden
      ? true
      : window.localStorage.getItem(TIMER_HIDDEN_STORAGE_KEY) === 'true'
  );

  const handleToggleHidden = () => {
    setIsHidden((current) => {
      const next = !current;
      if (!alwaysStartHidden) {
        window.localStorage.setItem(TIMER_HIDDEN_STORAGE_KEY, String(next));
      }
      return next;
    });
  };

  useEffect(() => {
    if (!hasDuration) {
      return;
    }

    const syncRemaining = () => {
      const next = calculateRemainingSeconds(startedAt, durationMinutes, endAt);
      setRemainingSeconds(next);
      if (next <= 0 && !isTimeUp) {
        onTimeUp();
      }
    };

    syncRemaining();

    if (isTimeUp) {
      return;
    }

    const intervalId = window.setInterval(syncRemaining, 1000);
    return () => window.clearInterval(intervalId);
  }, [hasDuration, startedAt, durationMinutes, endAt, isTimeUp, onTimeUp]);

  if (!hasDuration) {
    return null;
  }

  const expired = isTimeUp || remainingSeconds <= 0;
  const isWarning = !expired && remainingSeconds <= 15 * 60;

  if (expired) {
    return (
      <div
        className="inline-flex items-center gap-1.5 rounded-lg border border-rose-300 bg-rose-50 px-3 py-1.5 text-xs font-semibold text-rose-700"
        role="status"
      >
        <AlarmClockOff className="h-4 w-4 shrink-0" />
        <span>Tempo esgotado</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-mono text-xs font-semibold ${
        isWarning
          ? 'border-amber-300 bg-amber-50 text-amber-800'
          : 'border-slate-200 bg-slate-100 text-slate-800'
      }`}
      aria-label={isHidden ? 'Tempo restante oculto' : 'Tempo restante'}
    >
      <Clock className="h-3.5 w-3.5 shrink-0" />
      <span className="min-w-16 text-center">
        {isHidden ? '••:••:••' : formatRemainingTime(remainingSeconds)}
      </span>
      <button
        type="button"
        onClick={handleToggleHidden}
        className="-mr-1 rounded p-0.5 opacity-70 transition-opacity hover:opacity-100"
        aria-label={isHidden ? 'Mostrar temporizador' : 'Ocultar temporizador'}
        title={isHidden ? 'Mostrar temporizador' : 'Ocultar temporizador'}
      >
        {isHidden ? (
          <EyeOff className="h-3.5 w-3.5" />
        ) : (
          <Eye className="h-3.5 w-3.5" />
        )}
      </button>
    </div>
  );
}
