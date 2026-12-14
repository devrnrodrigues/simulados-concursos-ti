import { AlertTriangle, Clock } from 'lucide-react';
import { ConfirmDialog } from './ConfirmDialog';

export type AttemptConfirmationMode = 'start' | 'resume';

interface StartDetails {
  objectiveCount: number;
  discursiveCount?: number;
  durationMinutes?: number | null;
}

interface ResumeDetails {
  remainingMs: number | null;
  answeredCount: number;
  totalQuestions: number;
  stoppedAtLabel: string;
}

interface AttemptConfirmationModalProps {
  isOpen: boolean;
  mode: AttemptConfirmationMode;
  examTitle: string;
  startDetails?: StartDetails;
  resumeDetails?: ResumeDetails;
  onCancel: () => void;
  onConfirm: () => void;
}

function formatDurationMinutes(minutes?: number | null): string {
  if (minutes === null || minutes === undefined || minutes <= 0) {
    return 'Sem limite de tempo';
  }

  const hours = Math.floor(minutes / 60);
  const remainingMinutes = minutes % 60;

  if (hours > 0 && remainingMinutes > 0) {
    return `${hours}h ${remainingMinutes}min`;
  }

  if (hours > 0) {
    return `${hours}h`;
  }

  return `${remainingMinutes}min`;
}

function formatRemainingTime(remainingMs: number | null): string {
  if (remainingMs === null) {
    return 'Sem limite de tempo';
  }

  const totalSeconds = Math.max(0, Math.floor(remainingMs / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;

  const pad = (value: number) => String(value).padStart(2, '0');

  if (hours > 0) {
    return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
  }

  return `${pad(minutes)}:${pad(seconds)}`;
}

export function AttemptConfirmationModal({
  isOpen,
  mode,
  examTitle,
  startDetails,
  resumeDetails,
  onCancel,
  onConfirm,
}: AttemptConfirmationModalProps) {
  const isStart = mode === 'start';
  const hasDuration =
    startDetails?.durationMinutes !== null &&
    startDetails?.durationMinutes !== undefined &&
    startDetails.durationMinutes > 0;

  return (
    <ConfirmDialog
      isOpen={isOpen}
      title={isStart ? 'Iniciar prova?' : 'Retomar prova?'}
      confirmLabel={isStart ? 'Iniciar prova' : 'Retomar prova'}
      onCancel={onCancel}
      onConfirm={onConfirm}
    >
      <p className="mt-2 text-sm font-medium text-slate-800">{examTitle}</p>

      {isStart && startDetails && (
        <>
          <dl className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3.5 text-sm">
            <div className="flex justify-between gap-4">
              <dt className="text-slate-600">Questões objetivas</dt>
              <dd className="font-semibold text-slate-900">
                {startDetails.objectiveCount}
              </dd>
            </div>
            {(startDetails.discursiveCount ?? 0) > 0 && (
              <div className="flex justify-between gap-4">
                <dt className="text-slate-600">Questões discursivas</dt>
                <dd className="font-semibold text-slate-900">
                  {startDetails.discursiveCount}
                </dd>
              </div>
            )}
            <div className="flex justify-between gap-4">
              <dt className="text-slate-600">Duração</dt>
              <dd className="font-semibold text-slate-900">
                {formatDurationMinutes(startDetails.durationMinutes)}
              </dd>
            </div>
          </dl>

          {hasDuration ? (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-900">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-600" />
              <span>
                O cronômetro começa a contar imediatamente ao confirmar o início da prova.
              </span>
            </div>
          ) : (
            <div className="mt-3 flex items-start gap-2 rounded-lg border border-slate-200 bg-slate-50 p-3 text-xs text-slate-600">
              <Clock className="mt-0.5 h-4 w-4 shrink-0 text-slate-500" />
              <span>
                Esta prova não possui limite de tempo configurado. O registro de início será salvo ao confirmar.
              </span>
            </div>
          )}
        </>
      )}

      {!isStart && resumeDetails && (
        <dl className="mt-4 space-y-2 rounded-lg bg-slate-50 p-3.5 text-sm">
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Tempo restante</dt>
            <dd className="font-semibold text-amber-700">
              {formatRemainingTime(resumeDetails.remainingMs)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Questões respondidas</dt>
            <dd className="font-semibold text-emerald-700">
              {resumeDetails.answeredCount} de {resumeDetails.totalQuestions}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt className="text-slate-600">Onde parou</dt>
            <dd className="font-semibold text-slate-900">
              {resumeDetails.stoppedAtLabel}
            </dd>
          </div>
        </dl>
      )}
    </ConfirmDialog>
  );
}
