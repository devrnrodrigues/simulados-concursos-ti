import {
  AlertTriangle,
  ArrowLeft,
  Banknote,
  BookOpen,
  Briefcase,
  Building2,
  Calendar,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  Clock,
  ExternalLink,
  FileCheck2,
  FileText,
  FileX2,
  GraduationCap,
  Landmark,
  Loader2,
  MapPin,
  PauseCircle,
  Play,
  RefreshCw,
  RotateCcw,
  Trash2,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ExamStudyGuideSection } from '../components/exams/ExamStudyGuideSection';
import type { ResourceAvailability } from '../services/examDetailsService';
import type { QuestionFileLoadResult } from '../services/examQuestionsService';
import { fetchExamStudyGuide } from '../services/studyGuideService';
import {
  readPersistedAttempt,
  useExamAttemptStore,
} from '../stores/useExamAttemptStore';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useExamDetailsStore } from '../stores/useExamDetailsStore';
import { useExamQuestionsStore } from '../stores/useExamQuestionsStore';
import type { ExamSubject } from '../types/exam';
import type { ExamStudyGuide } from '../types/studyGuide';
import { getCompletedExamResult } from '../utils/examResultsStorage';

const ANSWER_KEY_STATUS_LABELS: Record<string, string> = {
  preliminary: 'Preliminar',
  final: 'Definitivo',
  rectified: 'Retificado',
  unofficial: 'Extraoficial',
  unavailable: 'Indisponível',
};

function formatDuration(minutes?: number | null): string {
  if (minutes === null || minutes === undefined) {
    return 'Não informada';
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

function formatSubjectRange(subject: ExamSubject): string {
  if (
    subject.startQuestion !== undefined &&
    subject.endQuestion !== undefined
  ) {
    return `${subject.startQuestion} a ${subject.endQuestion}`;
  }

  if (subject.questionNumbers && subject.questionNumbers.length > 0) {
    return subject.questionNumbers.join(', ');
  }

  return 'Não especificado';
}

function QuestionFileStatusRow({
  label,
  resource,
  loadResult,
  isLoadingQuestions,
}: {
  label: string;
  resource: ResourceAvailability;
  loadResult?: QuestionFileLoadResult<unknown> | null;
  isLoadingQuestions?: boolean;
}) {
  const loadedCount =
    loadResult?.status === 'loaded' ? loadResult.questions.length : null;

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="min-w-0">
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="truncate font-mono text-xs text-slate-500">
          {resource.fileName ?? 'Não configurado em files'}
        </p>
        {loadResult?.error && (
          <p className="mt-1 text-xs text-amber-700">{loadResult.error}</p>
        )}
      </div>

      {isLoadingQuestions ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-indigo-50 px-2.5 py-1 text-xs font-medium text-indigo-700">
          <Loader2 className="h-3.5 w-3.5 animate-spin" />
          Carregando...
        </span>
      ) : !resource.isConfigured ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-700">
          Não configurado
        </span>
      ) : loadResult?.status === 'loaded' && loadedCount !== null ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <FileCheck2 className="h-3.5 w-3.5" />
          {loadedCount} {loadedCount === 1 ? 'questão carregada' : 'questões carregadas'}
        </span>
      ) : resource.isAvailable ? (
        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
          <FileCheck2 className="h-3.5 w-3.5" />
          Disponível
        </span>
      ) : (
        <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-1 text-xs font-medium text-amber-700">
          <FileX2 className="h-3.5 w-3.5" />
          Arquivo ausente
        </span>
      )}
    </div>
  );
}

function PdfResourceRow({
  label,
  resource,
  extraInfo,
}: {
  label: string;
  resource: ResourceAvailability;
  extraInfo?: string;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border border-slate-200 bg-slate-50 px-4 py-3">
      <div className="min-w-0 flex-1">
        <p className="text-sm font-medium text-slate-800">{label}</p>
        <p className="truncate font-mono text-xs text-slate-500">
          {resource.fileName ?? 'Não informado'}
        </p>
        {extraInfo && (
          <p className="mt-1 text-xs text-slate-600">{extraInfo}</p>
        )}
      </div>

      {resource.isAvailable && resource.url ? (
        <a
          href={resource.url}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex shrink-0 items-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Abrir PDF
          <ExternalLink className="h-3.5 w-3.5" />
        </a>
      ) : (
        <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-slate-200 px-2.5 py-1 text-xs font-medium text-slate-600">
          PDF não publicado na pasta web
        </span>
      )}
    </div>
  );
}

export function ExamDetailsPage() {
  const { examId } = useParams<{ examId: string }>();
  const navigate = useNavigate();
  const [isDeleteModalOpen, setIsDeleteModalOpen] = useState(false);
  const [attemptRefreshKey, setAttemptRefreshKey] = useState(0);
  const [studyGuide, setStudyGuide] = useState<ExamStudyGuide | null>(null);

  const { exams } = useExamCatalogStore();
  const { details, isLoading, error, loadExamDetails } = useExamDetailsStore();
  const { startNewAttempt, deleteActiveAttempt } = useExamAttemptStore();
  const {
    objectiveQuestions,
    discursiveQuestions,
    objectiveFileResult,
    discursiveFileResult,
    isLoading: isLoadingQuestions,
    loadExamQuestions,
  } = useExamQuestionsStore();

  const canStartExam =
    !isLoadingQuestions &&
    (objectiveQuestions.length > 0 || discursiveQuestions.length > 0);
  const persistedAttempt =
    examId && attemptRefreshKey >= 0 ? readPersistedAttempt(examId) : null;
  const completedResult = examId ? getCompletedExamResult(examId) : null;
  const isPausedAttempt =
    Boolean(persistedAttempt) &&
    !persistedAttempt?.isCompleted &&
    persistedAttempt?.status === 'paused';
  const isInProgressAttempt =
    Boolean(persistedAttempt) &&
    !persistedAttempt?.isCompleted &&
    persistedAttempt?.status === 'in_progress';
  const hasActiveUnfinishedAttempt = isPausedAttempt || isInProgressAttempt;
  const hasCompletedAttempt =
    Boolean(persistedAttempt?.isCompleted) || Boolean(completedResult);
  const [isDutiesExpanded, setIsDutiesExpanded] = useState(false);

  const handleRestartExam = () => {
    if (!examId) {
      return;
    }
    startNewAttempt(examId, details?.metadata.durationMinutes);
    navigate(`/simulado/${examId}`);
  };

  const handleConfirmDeleteAttempt = () => {
    if (!examId) {
      return;
    }
    deleteActiveAttempt(examId);
    setAttemptRefreshKey((prev) => prev + 1);
    setIsDeleteModalOpen(false);
  };

  const catalogItem = exams.find((item) => item.id === examId);

  useEffect(() => {
    if (examId) {
      void loadExamDetails(examId, catalogItem?.path);
    }
  }, [examId, catalogItem?.path, loadExamDetails]);

  useEffect(() => {
    if (!details || details.metadata.id !== examId) {
      setStudyGuide(null);
      return;
    }

    let isCancelled = false;

    const loadGuide = async () => {
      const loaded = await fetchExamStudyGuide(details.basePath);
      if (!isCancelled) {
        setStudyGuide(loaded);
      }
    };

    void loadGuide();

    return () => {
      isCancelled = true;
    };
  }, [details, examId]);

  useEffect(() => {
    if (details) {
      void loadExamQuestions(details.metadata, details.basePath);
    }
  }, [details, loadExamQuestions]);

  if (!examId) {
    return (
      <section className="rounded-xl border border-rose-200 bg-rose-50 p-6">
        <p className="text-sm font-medium text-rose-800">
          Identificador da prova não informado na rota.
        </p>
      </section>
    );
  }

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Link
          to="/provas"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o catálogo
        </Link>

        <section
          className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
          aria-live="polite"
        >
          <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
          <h2 className="mt-4 text-base font-semibold text-slate-900">
            Carregando detalhes da prova
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Lendo metadados e verificando arquivos disponíveis...
          </p>
        </section>
      </div>
    );
  }

  if (error || !details) {
    return (
      <div className="space-y-4">
        <Link
          to="/provas"
          className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 hover:text-slate-900"
        >
          <ArrowLeft className="h-4 w-4" />
          Voltar para o catálogo
        </Link>

        <section
          className="rounded-xl border border-rose-200 bg-rose-50 p-6 shadow-xs"
          role="alert"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-start gap-3">
              <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
              <div>
                <h2 className="text-sm font-semibold text-rose-900">
                  Não foi possível carregar os detalhes da prova
                </h2>
                <p className="mt-1 text-sm text-rose-700">
                  {error ?? 'Metadados indisponíveis.'}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => void loadExamDetails(examId, catalogItem?.path, true)}
              className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-rose-600 px-4 py-2 text-sm font-medium text-white transition-colors hover:bg-rose-700"
            >
              <RefreshCw className="h-4 w-4" />
              Tentar novamente
            </button>
          </div>
        </section>
      </div>
    );
  }

  const { metadata, questionFiles, pdfFiles } = details;
  const answerKeyStatusLabel =
    ANSWER_KEY_STATUS_LABELS[metadata.answerKeyStatus] ??
    metadata.answerKeyStatus;

  const answerKeyExtraInfo = [
    metadata.sources.answerKeyRoleIdentifier
      ? `Cargo no gabarito: ${metadata.sources.answerKeyRoleIdentifier}`
      : null,
    metadata.sources.answerKeyPage
      ? `Página ${metadata.sources.answerKeyPage}`
      : null,
  ]
    .filter(Boolean)
    .join(' · ');

  return (
    <div className="space-y-6">
      <Link
        to="/provas"
        className="inline-flex items-center gap-2 text-sm font-medium text-slate-600 transition-colors hover:text-indigo-700"
      >
        <ArrowLeft className="h-4 w-4" />
        Voltar para o catálogo
      </Link>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-semibold text-indigo-700">
                <Landmark className="h-3.5 w-3.5" />
                {metadata.board}
              </span>

              {metadata.notice && (
                <span className="inline-flex items-center gap-1.5 rounded-md bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-700">
                  Edital {metadata.notice}
                </span>
              )}

              <span className="inline-flex items-center gap-1.5 rounded-md bg-emerald-50 px-2.5 py-1 text-xs font-medium text-emerald-700">
                <CheckCircle2 className="h-3.5 w-3.5" />
                Gabarito: {answerKeyStatusLabel}
              </span>
            </div>

            <h2 className="mt-4 text-xl font-semibold text-slate-900">
              {metadata.title}
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {hasCompletedAttempt && (
              <Link
                to={`/resultado/${examId}`}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg border border-emerald-300 bg-emerald-50 px-4 py-2.5 text-sm font-semibold text-emerald-700 transition-colors hover:bg-emerald-100"
              >
                <CheckCircle2 className="h-4 w-4" />
                Ver resultado
              </Link>
            )}

            {hasActiveUnfinishedAttempt && (
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(true)}
                className="inline-flex shrink-0 items-center gap-2 rounded-lg px-3 py-2 text-sm font-semibold text-rose-700 transition-colors hover:text-rose-800"
              >
                <Trash2 className="h-4 w-4" />
                Excluir tentativa
              </button>
            )}

            {canStartExam ? (
              hasCompletedAttempt && !hasActiveUnfinishedAttempt ? (
                <button
                  type="button"
                  onClick={handleRestartExam}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
                >
                  <RotateCcw className="h-4 w-4" />
                  Refazer prova
                </button>
              ) : (
                <Link
                  to={`/simulado/${examId}`}
                  className="inline-flex shrink-0 items-center gap-2 rounded-lg bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-indigo-700"
                >
                  {isPausedAttempt ? (
                    <PauseCircle className="h-4 w-4" />
                  ) : (
                    <Play className="h-4 w-4 fill-current" />
                  )}
                  {isPausedAttempt
                    ? 'Retomar prova'
                    : isInProgressAttempt
                      ? 'Continuar prova'
                      : 'Iniciar prova'}
                </Link>
              )
            ) : (
              <button
                type="button"
                disabled
                className="inline-flex shrink-0 cursor-not-allowed items-center gap-2 rounded-lg bg-slate-200 px-5 py-2.5 text-sm font-semibold text-slate-500"
              >
                <Play className="h-4 w-4" />
                {isLoadingQuestions ? 'Carregando questões...' : 'Sem questões disponíveis'}
              </button>
            )}
          </div>
        </div>

        <dl className="mt-4 grid grid-cols-1 gap-3 text-sm text-slate-600 sm:grid-cols-2 lg:grid-cols-4">
          <div className="flex items-start gap-2.5">
            <Building2 className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-400">Instituição</dt>
              <dd className="text-slate-800">{metadata.institution}</dd>
            </div>
          </div>

          <div className="flex items-start gap-2.5">
            <Briefcase className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-400">Cargo</dt>
              <dd className="text-slate-800">
                {metadata.role}
                {metadata.roleCode ? ` (${metadata.roleCode})` : ''}
              </dd>
            </div>
          </div>

          {(metadata.careerClass || metadata.educationLevel) && (
            <div className="flex items-start gap-2.5">
              <GraduationCap className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs font-medium text-slate-400">
                  Classe e nível
                </dt>
                <dd className="text-slate-800">
                  {[metadata.careerClass, metadata.educationLevel]
                    .filter(Boolean)
                    .join(' · ')}
                </dd>
              </div>
            </div>
          )}

          <div className="flex items-start gap-2.5">
            <Calendar className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
            <div>
              <dt className="text-xs font-medium text-slate-400">
                Ano do edital
              </dt>
              <dd className="text-slate-800">
                {metadata.noticeYear ?? 'Não informado'}
              </dd>
            </div>
          </div>

          {metadata.initialSalary && (
            <div className="flex items-start gap-2.5">
              <Banknote className="mt-0.5 h-4 w-4 shrink-0 text-slate-400" />
              <div>
                <dt className="text-xs font-medium text-slate-400">
                  Salário inicial
                </dt>
                <dd className="font-medium text-slate-800">
                  {metadata.initialSalary}
                </dd>
              </div>
            </div>
          )}
        </dl>
      </section>

      {metadata.vacanciesByLocation && metadata.vacanciesByLocation.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <MapPin className="h-4 w-4 text-slate-500" />
                <h3 className="text-base font-semibold text-slate-900">
                  Vagas por Localidade
                </h3>
              </div>
              {metadata.vacanciesSource && (
                <p className="text-xs text-slate-500">
                  Fonte: {metadata.vacanciesSource}
                </p>
              )}
            </div>

            {metadata.totalVacancies !== null &&
              metadata.totalVacancies !== undefined && (
                <span className="inline-flex items-center rounded-md bg-slate-100 px-2.5 py-1 text-xs font-semibold text-slate-700">
                  Total: {metadata.totalVacancies}{' '}
                  {metadata.totalVacancies === 1 ? 'vaga' : 'vagas'}
                </span>
              )}
          </div>

          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="pb-3 pr-4">Localidade</th>
                  <th className="pb-3 pr-4">Vagas</th>
                  <th className="pb-3">Distribuição</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metadata.vacanciesByLocation.map((entry) => (
                  <tr key={entry.location}>
                    <td className="py-3 pr-4 font-medium text-slate-800">
                      {entry.location}
                    </td>
                    <td className="py-3 pr-4 font-semibold text-slate-800">
                      {entry.vacancies}
                    </td>
                    <td className="py-3 text-slate-600">
                      {entry.details ?? 'Não detalhado'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      )}

      <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <Clock className="h-4 w-4 text-indigo-600" />
            Duração
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {formatDuration(metadata.durationMinutes)}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <FileText className="h-4 w-4 text-indigo-600" />
            Questões Objetivas
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {metadata.objectiveCount}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <BookOpen className="h-4 w-4 text-indigo-600" />
            Questões Discursivas
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {metadata.discursiveCount}
            {metadata.discursiveMaxScore !== undefined &&
              ` (${metadata.discursiveMaxScore} pts)`}
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <AlertTriangle className="h-4 w-4 text-amber-600" />
            Anuladas
          </div>
          <p className="mt-2 text-lg font-semibold text-slate-900">
            {metadata.annulledQuestions.length}
          </p>
          {metadata.annulledQuestions.length > 0 && (
            <p className="mt-1 text-xs text-slate-500">
              Questões: {metadata.annulledQuestions.join(', ')}
            </p>
          )}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
        <h3 className="text-base font-semibold text-slate-900">Disciplinas</h3>

        {metadata.subjects.length === 0 ? (
          <p className="mt-3 text-sm text-slate-500">
            Nenhuma disciplina cadastrada para esta prova.
          </p>
        ) : (
          <div className="mt-4 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-200 text-xs font-semibold uppercase tracking-wide text-slate-500">
                  <th className="pb-3 pr-4">Disciplina</th>
                  <th className="pb-3 pr-4">Questões</th>
                  <th className="pb-3">Quantidade</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {metadata.subjects.map((subject) => (
                  <tr key={subject.id}>
                    <td className="py-3 pr-4 font-medium text-slate-800">
                      {subject.name}
                    </td>
                    <td className="py-3 pr-4 text-slate-600">
                      {formatSubjectRange(subject)}
                    </td>
                    <td className="py-3 text-slate-600">
                      {subject.questionCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900">
            Arquivos de Questões
          </h3>
          <div className="mt-4 space-y-3">
            <QuestionFileStatusRow
              label="Prova Objetiva"
              resource={questionFiles.objective}
              loadResult={objectiveFileResult}
              isLoadingQuestions={isLoadingQuestions}
            />
            {(metadata.discursiveCount > 0 ||
              questionFiles.discursive.isConfigured) && (
              <QuestionFileStatusRow
                label="Prova Discursiva"
                resource={questionFiles.discursive}
                loadResult={discursiveFileResult}
                isLoadingQuestions={isLoadingQuestions}
              />
            )}
          </div>
        </section>

        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <h3 className="text-base font-semibold text-slate-900">
            Documentos Originais (PDF)
          </h3>
          <div className="mt-4 space-y-3">
            <PdfResourceRow
              label="Caderno de Prova"
              resource={pdfFiles.exam}
            />
            <PdfResourceRow
              label="Gabarito Oficial"
              resource={pdfFiles.answerKey}
              extraInfo={answerKeyExtraInfo || undefined}
            />
            {pdfFiles.notice.isConfigured && (
              <PdfResourceRow
                label="Edital Completo"
                resource={pdfFiles.notice}
              />
            )}
          </div>
        </section>
      </div>

      {metadata.roleDuties && metadata.roleDuties.length > 0 && (
        <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="space-y-1">
              <div className="flex items-center gap-2">
                <Briefcase className="h-4 w-4 text-slate-500" />
                <h3 className="text-base font-semibold text-slate-900">
                  Atribuições Oficiais do Cargo
                </h3>
              </div>
              {metadata.roleDutiesSource && (
                <p className="text-xs text-slate-500">
                  Fonte: {metadata.roleDutiesSource}
                </p>
              )}
            </div>
            <button
              type="button"
              onClick={() => setIsDutiesExpanded((previous) => !previous)}
              aria-expanded={isDutiesExpanded}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-700 transition-colors hover:bg-slate-100"
            >
              {isDutiesExpanded ? (
                <>
                  Recolher
                  <ChevronUp className="h-4 w-4" />
                </>
              ) : (
                <>
                  Visualizar atribuições ({metadata.roleDuties.length})
                  <ChevronDown className="h-4 w-4" />
                </>
              )}
            </button>
          </div>

          {isDutiesExpanded && (
            <ul className="mt-4 space-y-2.5 border-t border-slate-100 pt-4 text-sm leading-relaxed text-slate-700">
              {metadata.roleDuties.map((duty, index) => (
                <li key={index} className="flex items-start gap-2.5">
                  <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-indigo-500" />
                  <span>{duty}</span>
                </li>
              ))}
            </ul>
          )}
        </section>
      )}

      {studyGuide && <ExamStudyGuideSection studyGuide={studyGuide} />}

      {isDeleteModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4 backdrop-blur-xs"
          role="dialog"
          aria-modal="true"
          aria-labelledby="confirm-delete-attempt-title"
        >
          <div className="w-full max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-lg">
            <h3
              id="confirm-delete-attempt-title"
              className="text-lg font-semibold text-slate-900"
            >
              Excluir tentativa em aberto?
            </h3>
            <p className="mt-2 text-sm text-slate-600">
              As respostas, marcações e o tempo restante da tentativa atual serão removidos permanentemente. Questões, arquivos originais e resultados concluídos anteriores serão preservados.
            </p>

            <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setIsDeleteModalOpen(false)}
                className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteAttempt}
                className="rounded-lg bg-rose-600 px-4 py-2 text-sm font-semibold text-white hover:bg-rose-700"
              >
                Excluir permanentemente
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
