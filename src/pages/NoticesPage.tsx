import { AlertTriangle, Download, FileText, Loader2, Search } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { InfoPopoverButton } from '../components/common/InfoPopoverButton';
import { fetchExamDetails } from '../services/examDetailsService';
import { normalizeSearchQuery } from '../services/studyContentsService';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import type { ExamIndexItem } from '../types/exam';

interface NoticePdfInfo {
  url: string;
  fileName: string;
}

function getInstitutionAcronym(institution: string): string {
  const match = institution.match(/\(([^)]+)\)\s*$/);
  return match ? match[1] : institution;
}

function formatNoticeLabel(notice?: string | null): string {
  if (!notice) {
    return '—';
  }
  return notice.toLowerCase().includes('edital') ? notice : `Edital ${notice}`;
}

function getExamYear(exam: ExamIndexItem): number | null {
  return exam.examYear ?? exam.noticeYear ?? null;
}

function hasDevelopmentFocus(exam: ExamIndexItem): boolean {
  const text = normalizeSearchQuery(`${exam.role} ${exam.title}`);
  return text.includes('desenvolvimento') || text.includes('sistemas');
}

function splitRoleDetails(role: string): {
  mainRole: string;
  extraItems: string[];
} {
  const match = role.match(/^(.*?\bDesenvolvimento)\s*(?:-\s*)?(Linguagem.+)$/i);
  if (!match) {
    return { mainRole: role, extraItems: [] };
  }
  const extraItems = match[2]
    .split(/\s*-\s*/)
    .map((item) => item.trim())
    .filter(Boolean);
  return {
    mainRole: match[1].trim(),
    extraItems,
  };
}

export function NoticesPage() {
  const { exams, isLoading, error, loadExamCatalog } = useExamCatalogStore();
  const [searchQuery, setSearchQuery] = useState('');
  const [noticePdfByExamId, setNoticePdfByExamId] = useState<
    Record<string, NoticePdfInfo>
  >({});

  useEffect(() => {
    void loadExamCatalog();
  }, [loadExamCatalog]);

  useEffect(() => {
    if (exams.length === 0) {
      return;
    }

    let isCancelled = false;

    const loadNoticePdfs = async () => {
      const entries = await Promise.all(
        exams.map(async (exam): Promise<[string, NoticePdfInfo] | null> => {
          try {
            const details = await fetchExamDetails(exam.id, exam.path);
            if (
              !details.pdfFiles.notice.isAvailable ||
              !details.pdfFiles.notice.url
            ) {
              return null;
            }
            const fileName =
              details.metadata.sources.noticeFile ?? `${exam.id}-edital.pdf`;
            return [exam.id, { url: details.pdfFiles.notice.url, fileName }];
          } catch {
            return null;
          }
        })
      );

      if (isCancelled) {
        return;
      }

      const map: Record<string, NoticePdfInfo> = {};
      for (const entry of entries) {
        if (entry) {
          map[entry[0]] = entry[1];
        }
      }
      setNoticePdfByExamId(map);
    };

    void loadNoticePdfs();

    return () => {
      isCancelled = true;
    };
  }, [exams]);

  const sortedAndFilteredExams = useMemo(() => {
    const normalizedQuery = normalizeSearchQuery(searchQuery);

    return [...exams]
      .sort((a, b) => {
        const focusDiff =
          Number(hasDevelopmentFocus(b)) - Number(hasDevelopmentFocus(a));
        if (focusDiff !== 0) {
          return focusDiff;
        }
        const instA = getInstitutionAcronym(a.institution);
        const instB = getInstitutionAcronym(b.institution);
        const instDiff = instA.localeCompare(instB, 'pt-BR');
        if (instDiff !== 0) {
          return instDiff;
        }
        const yearDiff = (getExamYear(b) ?? 0) - (getExamYear(a) ?? 0);
        if (yearDiff !== 0) {
          return yearDiff;
        }
        return a.role.localeCompare(b.role, 'pt-BR');
      })
      .filter((exam) => {
        if (!normalizedQuery) {
          return true;
        }
        const searchable = normalizeSearchQuery(
          [
            exam.institution,
            getInstitutionAcronym(exam.institution),
            getExamYear(exam) ?? '',
            exam.notice ?? '',
            exam.board,
            exam.role,
          ].join(' ')
        );
        return searchable.includes(normalizedQuery);
      });
  }, [exams, searchQuery]);

  if (isLoading) {
    return (
      <section
        className="flex flex-col items-center justify-center rounded-xl border border-slate-200 bg-white p-12 text-center shadow-xs"
        aria-live="polite"
      >
        <Loader2 className="h-8 w-8 animate-spin text-indigo-600" />
        <h2 className="mt-4 text-base font-semibold text-slate-900">
          Carregando editais
        </h2>
      </section>
    );
  }

  if (error) {
    return (
      <section
        className="rounded-xl border border-rose-200 bg-rose-50 p-6"
        role="alert"
      >
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
          <div>
            <h2 className="text-sm font-semibold text-rose-900">
              Erro ao carregar os editais cadastrados
            </h2>
            <p className="mt-1 text-sm text-rose-700">{error}</p>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section className="rounded-xl border border-slate-200 bg-white shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 px-5 py-4">
        <div className="flex items-center gap-2 text-sm text-slate-600">
          <FileText className="h-4 w-4 text-slate-400" />
          <span>
            <strong className="font-semibold text-slate-900">
              {sortedAndFilteredExams.length}
            </strong>{' '}
            {sortedAndFilteredExams.length === 1
              ? 'edital cadastrado'
              : 'editais cadastrados'}
          </span>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-slate-400" />
          <input
            type="search"
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            placeholder="Buscar"
            className="w-full rounded-lg border border-slate-200 bg-slate-50/60 py-1.5 pl-8 pr-3 text-xs text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:bg-white focus:ring-1 focus:ring-indigo-600 focus:outline-none"
          />
        </div>
      </div>

      {sortedAndFilteredExams.length === 0 ? (
        <p className="px-5 py-10 text-center text-sm text-slate-500">
          Nenhum edital encontrado.
        </p>
      ) : (
        <>
          <ul className="divide-y divide-slate-100 md:hidden">
            {sortedAndFilteredExams.map((exam) => {
              const year = getExamYear(exam);
              const { mainRole, extraItems } = splitRoleDetails(exam.role);
              const noticePdf = noticePdfByExamId[exam.id];
              const acronym = getInstitutionAcronym(exam.institution);

              return (
                <li key={exam.id} className="space-y-1.5 px-4 py-3.5 text-sm">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Link
                        to={`/provas/${exam.id}`}
                        className="font-semibold text-slate-900 hover:text-indigo-700"
                      >
                        {acronym}
                      </Link>
                      <span className="text-xs text-slate-500">
                        {year ?? '—'}
                      </span>
                    </div>

                    {noticePdf && (
                      <a
                        href={noticePdf.url}
                        download={noticePdf.fileName}
                        target="_blank"
                        rel="noopener noreferrer"
                        title="Baixar PDF do edital"
                        aria-label={`Baixar edital em PDF de ${acronym} ${year ?? ''}`}
                        className="inline-flex shrink-0 items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        <span>PDF</span>
                      </a>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-1 text-sm text-slate-700">
                    <span>{mainRole}</span>
                    {extraItems.length > 0 && (
                      <InfoPopoverButton
                        title="Especificação da área"
                        items={extraItems}
                        align="right"
                        ariaLabel={`Ver especificação de ${mainRole}`}
                      />
                    )}
                  </div>

                  <p className="text-xs text-slate-500">
                    {formatNoticeLabel(exam.notice)} · {exam.board}
                  </p>
                </li>
              );
            })}
          </ul>

          <div className="hidden overflow-x-auto md:block">
            <table className="w-full min-w-[680px] border-collapse text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-medium uppercase tracking-wide text-slate-400">
                  <th className="px-5 py-3">Instituição</th>
                  <th className="px-3 py-3">Ano</th>
                  <th className="px-3 py-3">Edital</th>
                  <th className="px-3 py-3">Banca</th>
                  <th className="px-3 py-3">Cargo</th>
                  <th className="px-5 py-3 text-right">PDF</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {sortedAndFilteredExams.map((exam) => {
                  const year = getExamYear(exam);
                  const { mainRole, extraItems } = splitRoleDetails(exam.role);
                  const noticePdf = noticePdfByExamId[exam.id];

                  return (
                    <tr
                      key={exam.id}
                      className="transition-colors hover:bg-slate-50/80"
                    >
                      <td className="px-5 py-2.5 font-medium whitespace-nowrap text-slate-900">
                        <Link
                          to={`/provas/${exam.id}`}
                          className="hover:text-indigo-700"
                        >
                          {getInstitutionAcronym(exam.institution)}
                        </Link>
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                        {year ?? '—'}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                        {formatNoticeLabel(exam.notice)}
                      </td>
                      <td className="px-3 py-2.5 whitespace-nowrap text-slate-600">
                        {exam.board}
                      </td>
                      <td className="px-3 py-2.5 text-slate-700">
                        <span className="inline-flex items-center gap-1.5">
                          <span>{mainRole}</span>
                          {extraItems.length > 0 && (
                            <InfoPopoverButton
                              title="Especificação da área"
                              items={extraItems}
                              align="right"
                              ariaLabel={`Ver especificação de ${mainRole}`}
                            />
                          )}
                        </span>
                      </td>
                      <td className="px-5 py-2.5 text-right whitespace-nowrap">
                        {noticePdf ? (
                          <a
                            href={noticePdf.url}
                            download={noticePdf.fileName}
                            target="_blank"
                            rel="noopener noreferrer"
                            title="Baixar PDF do edital"
                            aria-label={`Baixar edital em PDF de ${getInstitutionAcronym(exam.institution)} ${year ?? ''}`}
                            className="inline-flex items-center gap-1 rounded-md border border-slate-200 bg-white px-2.5 py-1 text-xs font-medium text-slate-600 transition-colors hover:border-indigo-200 hover:bg-indigo-50 hover:text-indigo-700"
                          >
                            <Download className="h-3.5 w-3.5" />
                            <span>PDF</span>
                          </a>
                        ) : (
                          <span className="text-xs text-slate-400">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </>
      )}
    </section>
  );
}
