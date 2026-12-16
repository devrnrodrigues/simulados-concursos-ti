import {
  ArrowRight,
  Banknote,
  Briefcase,
  Building2,
  Calendar,
  Clock,
  FileText,
  GraduationCap,
  Landmark,
  MapPin,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import type { ExamIndexItem } from '../../types/exam';

interface ExamCardProps {
  exam: ExamIndexItem;
}

function formatYearLabel(exam: ExamIndexItem): string {
  if (exam.noticeYear !== null && exam.noticeYear !== undefined) {
    return `${exam.noticeYear}`;
  }

  if (exam.examYear !== null && exam.examYear !== undefined) {
    return `${exam.examYear}`;
  }

  return 'Não informado';
}

function formatDuration(minutes?: number | null): string | null {
  if (minutes === null || minutes === undefined) {
    return null;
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

function formatCardTitle(title: string): string {
  return title
    .replace(/\s*-\s*Edital\b[^-]*\s*-\s*/gi, ' - ')
    .replace(/\s*-\s*Edital\b[^-]*$/gi, '')
    .trim();
}

export function ExamCard({ exam }: ExamCardProps) {
  const yearLabel = formatYearLabel(exam);
  const durationLabel = formatDuration(exam.durationMinutes);
  const cardTitle = formatCardTitle(exam.title);

  return (
    <Link
      to={`/provas/${exam.id}`}
      className="group flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-6 shadow-xs transition-all hover:border-indigo-300 hover:shadow-sm"
    >
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
            <Landmark className="h-3.5 w-3.5" />
            {exam.board}
          </span>

          <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
            <Calendar className="h-3.5 w-3.5" />
            {yearLabel}
          </span>
        </div>

        <h2 className="mt-4 text-base font-semibold text-slate-900 transition-colors group-hover:text-indigo-700">
          {cardTitle}
        </h2>

        <dl className="mt-4 space-y-2.5 text-sm">
          <div className="flex items-start gap-2.5 text-slate-600">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <dt className="sr-only">Instituição</dt>
              <dd>{exam.institution}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5 text-slate-600">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div className="flex flex-wrap items-center gap-2">
              <dt className="sr-only">Cargo</dt>
              <dd>{exam.role}</dd>
              {exam.roleCode && (
                <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-xs text-slate-600">
                  {exam.roleCode}
                </span>
              )}
            </div>
          </div>

          {(exam.careerClass || exam.educationLevel) && (
            <div className="flex items-start gap-2.5 text-slate-600">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="sr-only">Classe e nível</dt>
                <dd>
                  {[exam.careerClass, exam.educationLevel]
                    .filter(Boolean)
                    .join(' · ')}
                </dd>
              </div>
            </div>
          )}

          {(exam.initialSalary ||
            (exam.totalVacancies !== null &&
              exam.totalVacancies !== undefined)) && (
            <div className="flex flex-wrap items-center gap-x-4 gap-y-1.5 text-slate-600">
              {exam.initialSalary && (
                <div className="flex items-center gap-1.5">
                  <Banknote className="h-4 w-4 shrink-0 text-slate-400" />
                  <span className="font-medium text-slate-700">
                    {exam.initialSalary}
                  </span>
                </div>
              )}
              {exam.totalVacancies !== null &&
                exam.totalVacancies !== undefined && (
                  <div className="flex items-center gap-1.5">
                    <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                    <span>
                      {exam.totalVacancies}{' '}
                      {exam.totalVacancies === 1 ? 'vaga' : 'vagas'}
                    </span>
                  </div>
                )}
            </div>
          )}
        </dl>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-4 text-xs text-slate-500">
        <div className="flex flex-wrap items-center gap-3">
          {exam.objectiveCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              {exam.objectiveCount} objetivas
            </span>
          )}

          {exam.discursiveCount > 0 && (
            <span className="inline-flex items-center gap-1">
              <FileText className="h-3.5 w-3.5 text-slate-400" />
              {exam.discursiveCount} discursivas
            </span>
          )}

          {durationLabel && (
            <span className="inline-flex items-center gap-1">
              <Clock className="h-3.5 w-3.5 text-slate-400" />
              {durationLabel}
            </span>
          )}
        </div>

        <span className="inline-flex items-center gap-1 font-medium text-indigo-600 transition-transform group-hover:translate-x-0.5">
          Ver detalhes
          <ArrowRight className="h-3.5 w-3.5" />
        </span>
      </div>
    </Link>
  );
}
