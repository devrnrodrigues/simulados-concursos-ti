import {
  CheckCircle2,
  ChevronDown,
  Circle,
  Clock,
  GitCompare,
  Layers,
  Loader2,
  Search,
  Target,
} from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { InfoPopoverButton } from '../components/common/InfoPopoverButton';
import { PcctaeLevelESystemsTab } from '../components/contents/PcctaeLevelESystemsTab';
import { usePersistedScroll } from '../hooks/usePersistedScroll';
import {
  buildConsolidatedTopics,
  extractExamTopicKeys,
  loadAllExamStudyGuides,
  normalizeSearchQuery,
  type LoadedExamStudyGuide,
} from '../services/studyContentsService';
import { useExamCatalogStore } from '../stores/useExamCatalogStore';
import { useStudyContentsUiStore } from '../stores/useStudyContentsUiStore';
import {
  readStudyChecklist,
  readSubtopicChecklist,
  saveStudyChecklist,
  saveSubtopicChecklist,
  type StudyChecklistStatus,
} from '../utils/studyChecklistStorage';

const CHECKLIST_STATUS_STYLE: Record<
  StudyChecklistStatus,
  { label: string; className: string }
> = {
  not_started: {
    label: 'Não iniciado',
    className: 'border-slate-200 bg-white text-slate-500 hover:bg-slate-50',
  },
  studying: {
    label: 'Estudando',
    className: 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100',
  },
  completed: {
    label: 'Concluído',
    className:
      'border-emerald-200 bg-emerald-50 text-emerald-700 hover:bg-emerald-100',
  },
};

function getProgressBadgeClass(
  percentage: number,
  status: StudyChecklistStatus
): string {
  if (percentage === 0 && status !== 'studying') {
    return 'bg-slate-100 text-slate-500';
  }
  if (percentage <= 25) {
    return 'bg-amber-50 text-amber-700';
  }
  if (percentage <= 50) {
    return 'bg-amber-100 text-amber-800';
  }
  if (percentage < 75) {
    return 'bg-emerald-50 text-emerald-700';
  }
  if (percentage < 100) {
    return 'bg-emerald-100 text-emerald-700';
  }
  return 'bg-emerald-200 font-semibold text-emerald-900';
}

function ChecklistStatusIcon({ status }: { status: StudyChecklistStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="h-3.5 w-3.5" />;
  }
  if (status === 'studying') {
    return <Clock className="h-3.5 w-3.5" />;
  }
  return <Circle className="h-3.5 w-3.5" />;
}

export function StudyContentsPage() {
  const { exams, hasLoaded, isLoading: isLoadingCatalog, loadExamCatalog } =
    useExamCatalogStore();

  const [entries, setEntries] = useState<LoadedExamStudyGuide[]>([]);
  const [isLoadingGuides, setIsLoadingGuides] = useState(false);
  const {
    activeTab,
    searchQuery,
    selectedBoard,
    selectedLevel,
    compareLeftId,
    compareRightId,
    expandedSections,
    setActiveTab,
    setSearchQuery,
    setSelectedBoard,
    setSelectedLevel,
    setCompareLeftId,
    setCompareRightId,
    setExpandedSection,
  } = useStudyContentsUiStore();
  const [checklist, setChecklist] = useState<Record<string, StudyChecklistStatus>>(
    () => readStudyChecklist()
  );
  const [subtopicChecklist, setSubtopicChecklist] = useState<
    Record<string, boolean>
  >(() => readSubtopicChecklist());

  usePersistedScroll(!isLoadingCatalog && !isLoadingGuides && entries.length > 0);

  useEffect(() => {
    if (!hasLoaded) {
      void loadExamCatalog();
    }
  }, [hasLoaded, loadExamCatalog]);

  useEffect(() => {
    if (exams.length === 0) {
      return;
    }

    let isCancelled = false;
    const loadGuides = async () => {
      setIsLoadingGuides(true);
      const loaded = await loadAllExamStudyGuides(exams);
      if (!isCancelled) {
        setEntries(loaded);
        setIsLoadingGuides(false);
      }
    };

    void loadGuides();
    return () => {
      isCancelled = true;
    };
  }, [exams]);

  useEffect(() => {
    if (entries.length === 0) {
      return;
    }
    if (!compareLeftId || !entries.some((entry) => entry.exam.id === compareLeftId)) {
      setCompareLeftId(entries[0].exam.id);
    }
  }, [entries, compareLeftId]);

  const availableBoards = useMemo(
    () =>
      Array.from(new Set(entries.map((entry) => entry.exam.board))).sort(
        (a, b) => a.localeCompare(b, 'pt-BR')
      ),
    [entries]
  );

  const availableLevels = useMemo(
    () =>
      Array.from(
        new Set(
          entries
            .map((entry) => entry.exam.educationLevel)
            .filter((level): level is string => Boolean(level))
        )
      ).sort((a, b) => a.localeCompare(b, 'pt-BR')),
    [entries]
  );

  const filteredEntries = useMemo(
    () =>
      entries.filter((entry) => {
        if (selectedBoard !== 'all' && entry.exam.board !== selectedBoard) {
          return false;
        }
        if (
          selectedLevel !== 'all' &&
          entry.exam.educationLevel !== selectedLevel
        ) {
          return false;
        }
        return true;
      }),
    [entries, selectedBoard, selectedLevel]
  );

  const normalizedQuery = useMemo(
    () => normalizeSearchQuery(searchQuery),
    [searchQuery]
  );

  const consolidatedTopics = useMemo(
    () => buildConsolidatedTopics(filteredEntries),
    [filteredEntries]
  );

  const visibleTopics = useMemo(() => {
    if (!normalizedQuery) {
      return consolidatedTopics;
    }
    return consolidatedTopics.filter((topic) =>
      topic.searchText.includes(normalizedQuery)
    );
  }, [consolidatedTopics, normalizedQuery]);

  const getTopicUniqueSubtopics = (
    topic: (typeof consolidatedTopics)[number]
  ): string[] =>
    Array.from(
      new Set(
        topic.occurrences.flatMap((occ) =>
          occ.subtopics.length > 0 ? occ.subtopics : [occ.originalTitle]
        )
      )
    );

  const getTopicProgress = (topic: (typeof consolidatedTopics)[number]) => {
    const uniqueSubtopics = getTopicUniqueSubtopics(topic);
    const totalSubtopics = uniqueSubtopics.length;
    const completedSubtopics = uniqueSubtopics.filter((subtopic) =>
      Boolean(subtopicChecklist[`${topic.key}::${subtopic}`])
    ).length;

    let status: StudyChecklistStatus = checklist[topic.key] ?? 'not_started';
    if (totalSubtopics > 0) {
      if (completedSubtopics === totalSubtopics) {
        status = 'completed';
      } else if (completedSubtopics > 0) {
        status = 'studying';
      } else if (status === 'completed') {
        status = 'not_started';
      }
    }

    const percentage =
      totalSubtopics > 0
        ? Math.round((completedSubtopics / totalSubtopics) * 100)
        : status === 'completed'
          ? 100
          : 0;

    return {
      uniqueSubtopics,
      totalSubtopics,
      completedSubtopics,
      status,
      percentage,
    };
  };

  const checklistSummary = useMemo(() => {
    const total = consolidatedTopics.length;
    const completed = consolidatedTopics.filter(
      (topic) => getTopicProgress(topic).status === 'completed'
    ).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percentage };
  }, [consolidatedTopics, checklist, subtopicChecklist]);

  const specificTopics = useMemo(
    () => visibleTopics.filter((topic) => topic.category === 'specific'),
    [visibleTopics]
  );

  const basicTopics = useMemo(
    () => visibleTopics.filter((topic) => topic.category === 'basic'),
    [visibleTopics]
  );

  const handleToggleChecklistByKey = (
    topicKey: string,
    totalSubtopics: number,
    completedSubtopics: number
  ) => {
    if (totalSubtopics > 0 && completedSubtopics === totalSubtopics) {
      return;
    }

    setChecklist((previous) => {
      const next: Record<string, StudyChecklistStatus> = {
        ...previous,
        [topicKey]:
          previous[topicKey] === 'studying' ? 'not_started' : 'studying',
      };
      saveStudyChecklist(next);
      return next;
    });
  };

  const handleToggleChecklist = (topic: (typeof consolidatedTopics)[number]) => {
    const { totalSubtopics, completedSubtopics } = getTopicProgress(topic);
    handleToggleChecklistByKey(topic.key, totalSubtopics, completedSubtopics);
  };

  const handleToggleSubtopic = (topicKey: string, subtopic: string) => {
    const subKey = `${topicKey}::${subtopic}`;
    setSubtopicChecklist((previous) => {
      const next = {
        ...previous,
        [subKey]: !previous[subKey],
      };
      saveSubtopicChecklist(next);
      return next;
    });
  };

  const searchedEntries = useMemo(() => {
    if (!normalizedQuery) {
      return filteredEntries;
    }

    return filteredEntries
      .map((entry) => {
        const matchingSyllabus = entry.studyGuide.syllabus
          .map((section) => {
            const disciplineMatches = normalizeSearchQuery(
              section.discipline
            ).includes(normalizedQuery);

            const matchingGroups = section.groups
              .map((group) => ({
                ...group,
                items: disciplineMatches
                  ? group.items
                  : group.items.filter((item) => {
                      const text = normalizeSearchQuery(
                        [item.title, ...(item.subtopics ?? [])].join(' ')
                      );
                      return text.includes(normalizedQuery);
                    }),
              }))
              .filter((group) => group.items.length > 0);

            return {
              ...section,
              groups: matchingGroups,
            };
          })
          .filter((section) => section.groups.length > 0);

        return {
          ...entry,
          studyGuide: {
            ...entry.studyGuide,
            syllabus: matchingSyllabus,
          },
        };
      })
      .filter((entry) => entry.studyGuide.syllabus.length > 0);
  }, [filteredEntries, normalizedQuery]);

  const comparisonResult = useMemo(() => {
    const leftEntry = entries.find((entry) => entry.exam.id === compareLeftId);
    if (!leftEntry) {
      return null;
    }

    const leftMap = extractExamTopicKeys(leftEntry);
    const rightLabel =
      compareRightId === 'pre_edital'
        ? `Base Pré-Edital (${entries.length} editais)`
        : entries.find((entry) => entry.exam.id === compareRightId)?.exam
            .title ?? '';

    const rightMap = new Map<
      string,
      { title: string; details: string[] }
    >();

    if (compareRightId === 'pre_edital') {
      for (const topic of buildConsolidatedTopics(entries)) {
        if (topic.recurrenceCount >= 2 || entries.length <= 2) {
          rightMap.set(topic.key, {
            title: topic.title,
            details: [
              `Presente em ${topic.recurrenceCount} de ${entries.length} editais (${topic.recurrencePercentage}%).`,
            ],
          });
        }
      }
    } else {
      const rightEntry = entries.find(
        (entry) => entry.exam.id === compareRightId
      );
      if (!rightEntry) {
        return null;
      }
      for (const [key, data] of extractExamTopicKeys(rightEntry).entries()) {
        rightMap.set(key, {
          title: data.title,
          details: data.occurrences.map(
            (occ) => `${occ.discipline}: ${occ.originalTitle}`
          ),
        });
      }
    }

    const common: Array<{
      key: string;
      title: string;
      leftDetails: string[];
      rightDetails: string[];
    }> = [];
    const onlyLeft: Array<{
      key: string;
      title: string;
      details: string[];
    }> = [];
    const onlyRight: Array<{
      key: string;
      title: string;
      details: string[];
    }> = [];

    for (const [key, leftData] of leftMap.entries()) {
      const leftDetails = leftData.occurrences.map(
        (occ) => `${occ.discipline}: ${occ.originalTitle}`
      );
      const rightData = rightMap.get(key);
      if (rightData) {
        common.push({
          key,
          title: leftData.title,
          leftDetails,
          rightDetails: rightData.details,
        });
      } else {
        onlyLeft.push({
          key,
          title: leftData.title,
          details: leftDetails,
        });
      }
    }

    for (const [key, rightData] of rightMap.entries()) {
      if (!leftMap.has(key)) {
        onlyRight.push({
          key,
          title: rightData.title,
          details: rightData.details,
        });
      }
    }

    return {
      leftLabel: leftEntry.exam.title,
      rightLabel,
      common,
      onlyLeft,
      onlyRight,
    };
  }, [entries, compareLeftId, compareRightId]);

  const isLoading = isLoadingCatalog || isLoadingGuides;

  if (isLoading && entries.length === 0) {
    return (
      <div className="flex min-h-[280px] items-center justify-center rounded-xl border border-slate-200 bg-white p-8">
        <div className="flex items-center gap-2.5 text-sm text-slate-600">
          <Loader2 className="h-4 w-4 animate-spin text-indigo-600" />
          Carregando conteúdos dos editais...
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <section className="rounded-xl border border-slate-200 bg-white p-4 shadow-xs sm:p-5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="search"
              value={searchQuery}
              onChange={(event) => setSearchQuery(event.target.value)}
              placeholder="Buscar tema, tecnologia ou lei (ex.: SQL, Docker, LGPD)..."
              className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <select
              value={selectedLevel}
              onChange={(event) => setSelectedLevel(event.target.value)}
              aria-label="Filtrar por nível"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none"
            >
              <option value="all">Todos os níveis</option>
              {availableLevels.map((level) => (
                <option key={level} value={level}>
                  {level}
                </option>
              ))}
            </select>

            <select
              value={selectedBoard}
              onChange={(event) => setSelectedBoard(event.target.value)}
              aria-label="Filtrar por banca"
              className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 focus:border-indigo-600 focus:outline-none"
            >
              <option value="all">Todas as bancas</option>
              {availableBoards.map((board) => (
                <option key={board} value={board}>
                  {board}
                </option>
              ))}
            </select>
          </div>
        </div>

        <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
          <div className="inline-flex flex-wrap rounded-lg bg-slate-100 p-1">
            <button
              type="button"
              onClick={() => setActiveTab('pre_edital')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'pre_edital'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="h-3.5 w-3.5" />
              Base Pré-Edital
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('pcctae_e_sistemas')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'pcctae_e_sistemas'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Target className="h-3.5 w-3.5" />
              PCCTAE Nível E · Sistemas
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('all_exams')}
              className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'all_exams'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              Todos os Editais ({filteredEntries.length})
            </button>
            <button
              type="button"
              onClick={() => setActiveTab('compare')}
              className={`inline-flex items-center gap-1.5 rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                activeTab === 'compare'
                  ? 'bg-white text-slate-900 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <GitCompare className="h-3.5 w-3.5" />
              Comparador
            </button>
          </div>

          <span className="text-xs text-slate-500">
            {filteredEntries.length}{' '}
            {filteredEntries.length === 1 ? 'edital' : 'editais'} considerados
          </span>
        </div>
      </section>

      {activeTab === 'pcctae_e_sistemas' && (
        <PcctaeLevelESystemsTab
          searchQuery={searchQuery}
          checklist={checklist}
          subtopicChecklist={subtopicChecklist}
          expandedSections={expandedSections}
          onToggleTopic={handleToggleChecklistByKey}
          onToggleSubtopic={handleToggleSubtopic}
          onToggleSection={setExpandedSection}
        />
      )}

      {activeTab === 'pre_edital' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div className="flex items-center gap-2">
              <h2 className="text-base font-semibold text-slate-900">
                Base Pré-Edital
              </h2>
              <InfoPopoverButton
                title="Como a base é montada"
                items={[
                  'Agrupa automaticamente os temas de todos os editais filtrados, ordenados do mais recorrente ao mais específico.',
                  'Com o cadastro de novos editais no sistema, a base e os percentuais são atualizados automaticamente.',
                  'Clique no status à esquerda de cada tema para alternar entre Não iniciado, Estudando e Concluído.',
                ]}
                ariaLabel="Como funciona a base pré-edital"
              />
            </div>

            <div className="flex items-center gap-3">
              <span className="text-xs font-medium text-slate-600">
                {checklistSummary.completed} de {checklistSummary.total}{' '}
                concluídos ({checklistSummary.percentage}%)
              </span>
              <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
                <div
                  className="h-full bg-emerald-500 transition-all"
                  style={{ width: `${checklistSummary.percentage}%` }}
                />
              </div>
            </div>
          </div>

          {visibleTopics.length === 0 ? (
            <p className="py-8 text-center text-sm text-slate-500">
              Nenhum tema encontrado para os filtros informados.
            </p>
          ) : (
            <div className="mt-4 space-y-5">
              {[
                {
                  id: 'specific',
                  heading: 'Conhecimentos Específicos (TI)',
                  topics: specificTopics,
                },
                {
                  id: 'basic',
                  heading: 'Conhecimentos Básicos',
                  topics: basicTopics,
                },
              ]
                .filter((group) => group.topics.length > 0)
                .map((group) => (
                  <div key={group.id} className="space-y-1">
                    <h3 className="px-2 text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {group.heading}
                    </h3>
                    <div className="divide-y divide-slate-100">
                      {group.topics.map((topic) => {
                        const {
                          uniqueSubtopics,
                          totalSubtopics,
                          completedSubtopics,
                          status,
                          percentage,
                        } = getTopicProgress(topic);
                        const statusConfig = CHECKLIST_STATUS_STYLE[status];
                        const examLabels = Array.from(
                          new Set(
                            topic.occurrences.map((occ) => {
                              const details = [
                                occ.notice ? `Edital ${occ.notice}` : null,
                                occ.roleCode ? `Cargo ${occ.roleCode}` : null,
                              ]
                                .filter(Boolean)
                                .join(' · ');
                              return details
                                ? `${occ.examTitle} (${details})`
                                : occ.examTitle;
                            })
                          )
                        );

                        return (
                          <details
                            key={topic.key}
                            open={Boolean(expandedSections[`pre:${topic.key}`])}
                            onToggle={(event) =>
                              setExpandedSection(
                                `pre:${topic.key}`,
                                event.currentTarget.open
                              )
                            }
                            className="group py-2"
                          >
                            <summary className="flex cursor-pointer list-none items-start justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50 sm:items-center">
                              <div className="flex min-w-0 flex-1 items-start gap-2.5 sm:items-center">
                                <div className="group/status relative inline-flex shrink-0 items-center">
                                  <button
                                    type="button"
                                    onClick={(event) => {
                                      event.preventDefault();
                                      event.stopPropagation();
                                      handleToggleChecklist(topic);
                                    }}
                                    aria-label={statusConfig.label}
                                    className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-colors ${statusConfig.className}`}
                                  >
                                    <ChecklistStatusIcon status={status} />
                                  </button>
                                  <span className="pointer-events-none absolute bottom-full left-0 z-20 mb-1.5 hidden whitespace-nowrap rounded-md bg-slate-900 px-2 py-1 text-[11px] font-medium text-white shadow-xs group-hover/status:block">
                                    {statusConfig.label}
                                  </span>
                                </div>

                                <span className="break-words text-sm font-medium leading-snug text-slate-900">
                                  {topic.title}
                                </span>
                              </div>

                              <div className="flex shrink-0 items-center gap-2 pt-0.5 sm:pt-0">
                                {totalSubtopics > 0 && (
                                  <span
                                    title={`${completedSubtopics} de ${totalSubtopics} subtópicos concluídos`}
                                    className={`rounded-md px-2 py-0.5 text-xs font-medium transition-colors ${getProgressBadgeClass(
                                      percentage,
                                      status
                                    )}`}
                                  >
                                    {percentage}%
                                  </span>
                                )}
                                <InfoPopoverButton
                                  align="right"
                                  title="Editais que cobraram"
                                  badge={`${topic.recurrenceCount}/${filteredEntries.length} ${
                                    filteredEntries.length === 1
                                      ? 'edital'
                                      : 'editais'
                                  } · ${topic.recurrencePercentage}%`}
                                  items={examLabels}
                                  ariaLabel={`Ver editais que cobraram ${topic.title}`}
                                />
                                <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                              </div>
                            </summary>

                            <div className="mt-2 rounded-lg bg-slate-50 px-4 py-3">
                              <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                                {uniqueSubtopics.map((subtopic) => {
                                  const isChecked = Boolean(
                                    subtopicChecklist[
                                      `${topic.key}::${subtopic}`
                                    ]
                                  );
                                  return (
                                    <li
                                      key={subtopic}
                                      className="flex items-start gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-slate-100"
                                    >
                                      <button
                                        type="button"
                                        onClick={() =>
                                          handleToggleSubtopic(
                                            topic.key,
                                            subtopic
                                          )
                                        }
                                        aria-label={
                                          isChecked
                                            ? `Desmarcar ${subtopic}`
                                            : `Marcar ${subtopic} como concluído`
                                        }
                                        title={
                                          isChecked
                                            ? 'Desmarcar subtópico'
                                            : 'Marcar como concluído'
                                        }
                                        className="mt-0.5 shrink-0 cursor-pointer rounded-full text-slate-400 transition-colors hover:text-emerald-600"
                                      >
                                        {isChecked ? (
                                          <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
                                        ) : (
                                          <Circle className="h-3.5 w-3.5" />
                                        )}
                                      </button>
                                      <span
                                        className={`select-text ${
                                          isChecked
                                            ? 'text-slate-400 line-through'
                                            : 'text-slate-700'
                                        }`}
                                      >
                                        {subtopic}
                                      </span>
                                    </li>
                                  );
                                })}
                              </ul>
                            </div>
                          </details>
                        );
                      })}
                    </div>
                  </div>
                ))}
            </div>
          )}
        </section>
      )}

      {activeTab === 'all_exams' && (
        <section className="space-y-3">
          {searchedEntries.length === 0 ? (
            <div className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
              Nenhum edital ou tópico encontrado para os filtros informados.
            </div>
          ) : (
            searchedEntries.map((entry) => {
              const totalTopics = entry.studyGuide.syllabus.reduce(
                (sum, section) =>
                  sum +
                  section.groups.reduce(
                    (groupSum, group) => groupSum + group.items.length,
                    0
                  ),
                0
              );

              return (
                <details
                  key={entry.exam.id}
                  open={
                    Boolean(normalizedQuery) ||
                    Boolean(expandedSections[`exam:${entry.exam.id}`])
                  }
                  onToggle={(event) =>
                    setExpandedSection(
                      `exam:${entry.exam.id}`,
                      event.currentTarget.open
                    )
                  }
                  className="group rounded-xl border border-slate-200 bg-white shadow-xs"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-3 px-5 py-4 transition-colors hover:bg-slate-50 sm:items-center">
                    <div className="flex min-w-0 flex-1 items-start gap-2 sm:items-center">
                      <span className="break-words text-sm font-semibold leading-snug text-slate-900">
                        {entry.exam.title}
                      </span>
                      <InfoPopoverButton
                        title="Detalhes do edital"
                        items={[
                          `${entry.exam.board} · Edital ${entry.studyGuide.notice}`,
                          entry.exam.educationLevel
                            ? `${entry.exam.educationLevel} · Cargo ${entry.studyGuide.roleCode}`
                            : `Cargo ${entry.studyGuide.roleCode}`,
                        ]}
                        ariaLabel={`Ver detalhes de ${entry.exam.title}`}
                      />
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      <span className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-600">
                        {entry.studyGuide.syllabus.length} disciplinas ·{' '}
                        {totalTopics} tópicos
                      </span>
                      <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                    </div>
                  </summary>

                  <div className="space-y-2 border-t border-slate-100 p-4">
                    {entry.studyGuide.syllabus.map((section) => (
                      <details
                        key={section.id}
                        open={
                          Boolean(normalizedQuery) ||
                          Boolean(
                            expandedSections[
                              `section:${entry.exam.id}:${section.id}`
                            ]
                          )
                        }
                        onToggle={(event) =>
                          setExpandedSection(
                            `section:${entry.exam.id}:${section.id}`,
                            event.currentTarget.open
                          )
                        }
                        className="group/sec rounded-lg border border-slate-200"
                      >
                        <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-slate-50 px-3.5 py-2.5 text-xs font-semibold text-slate-800 hover:bg-slate-100">
                          <div className="flex items-center gap-2">
                            <span>{section.discipline}</span>
                            <InfoPopoverButton
                              title="Referência no edital"
                              items={[section.sourceReference]}
                              ariaLabel={`Ver referência de ${section.discipline}`}
                            />
                          </div>
                          <ChevronDown className="h-3.5 w-3.5 text-slate-400 transition-transform group-open/sec:rotate-180" />
                        </summary>

                        <div className="space-y-2 p-3 text-xs">
                          {section.groups.map((group) => (
                            <div key={group.id} className="space-y-1.5">
                              {section.groups.length > 1 && (
                                <p className="font-semibold text-indigo-700">
                                  {group.title}
                                </p>
                              )}
                              {group.items.map((item) => (
                                <div
                                  key={item.id}
                                  className="rounded-md bg-slate-50 px-3 py-2"
                                >
                                  <p className="font-medium text-slate-800">
                                    {item.title}
                                  </p>
                                  {item.subtopics && item.subtopics.length > 0 && (
                                    <ul className="mt-1 space-y-0.5 pl-3 text-slate-600">
                                      {item.subtopics.map((subtopic) => (
                                        <li
                                          key={subtopic}
                                          className="flex items-start gap-1.5"
                                        >
                                          <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-slate-400" />
                                          <span>{subtopic}</span>
                                        </li>
                                      ))}
                                    </ul>
                                  )}
                                </div>
                              ))}
                            </div>
                          ))}
                        </div>
                      </details>
                    ))}
                  </div>
                </details>
              );
            })
          )}
        </section>
      )}

      {activeTab === 'compare' && (
        <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label
                htmlFor="compare-left"
                className="block text-xs font-medium text-slate-500"
              >
                Edital A
              </label>
              <select
                id="compare-left"
                value={compareLeftId}
                onChange={(event) => setCompareLeftId(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              >
                {entries.map((entry) => (
                  <option key={entry.exam.id} value={entry.exam.id}>
                    {entry.exam.title}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="compare-right"
                className="block text-xs font-medium text-slate-500"
              >
                Comparar com
              </label>
              <select
                id="compare-right"
                value={compareRightId}
                onChange={(event) => setCompareRightId(event.target.value)}
                className="mt-1 w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm text-slate-900 focus:border-indigo-600 focus:outline-none"
              >
                <option value="pre_edital">
                  Base Pré-Edital (Núcleo Comum)
                </option>
                {entries.map((entry) => (
                  <option key={entry.exam.id} value={entry.exam.id}>
                    {entry.exam.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {comparisonResult && (
            <div className="mt-5 space-y-3">
              <div className="flex flex-wrap gap-2 text-xs">
                <span className="rounded-md bg-emerald-50 px-2.5 py-1 font-medium text-emerald-700">
                  {comparisonResult.common.length} em comum
                </span>
                <span className="rounded-md bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700">
                  {comparisonResult.onlyLeft.length} exclusivos de A
                </span>
                <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-700">
                  {comparisonResult.onlyRight.length} exclusivos da comparação
                </span>
              </div>

              <details
                open={expandedSections['compare:common'] ?? true}
                onToggle={(event) =>
                  setExpandedSection('compare:common', event.currentTarget.open)
                }
                className="group rounded-lg border border-slate-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800">
                  <span>Em comum ({comparisonResult.common.length})</span>
                  <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="divide-y divide-slate-100 px-4 py-2">
                  {comparisonResult.common.length === 0 ? (
                    <p className="py-2 text-xs text-slate-500">
                      Nenhum tema em comum.
                    </p>
                  ) : (
                    comparisonResult.common.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 py-2 text-sm text-slate-800"
                      >
                        <span>{item.title}</span>
                        <InfoPopoverButton
                          align="right"
                          title="Como aparece nos dois"
                          items={[
                            `A: ${item.leftDetails.join(' | ')}`,
                            `B: ${item.rightDetails.join(' | ')}`,
                          ]}
                          ariaLabel={`Ver detalhes de ${item.title}`}
                        />
                      </div>
                    ))
                  )}
                </div>
              </details>

              <details
                open={Boolean(expandedSections['compare:onlyLeft'])}
                onToggle={(event) =>
                  setExpandedSection(
                    'compare:onlyLeft',
                    event.currentTarget.open
                  )
                }
                className="group rounded-lg border border-slate-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800">
                  <span>
                    Exclusivos de {comparisonResult.leftLabel} (
                    {comparisonResult.onlyLeft.length})
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="divide-y divide-slate-100 px-4 py-2">
                  {comparisonResult.onlyLeft.length === 0 ? (
                    <p className="py-2 text-xs text-slate-500">
                      Nenhum tema exclusivo.
                    </p>
                  ) : (
                    comparisonResult.onlyLeft.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 py-2 text-sm text-slate-800"
                      >
                        <span>{item.title}</span>
                        <InfoPopoverButton
                          align="right"
                          title="Detalhes no Edital A"
                          items={item.details}
                          ariaLabel={`Ver detalhes de ${item.title}`}
                        />
                      </div>
                    ))
                  )}
                </div>
              </details>

              <details
                open={Boolean(expandedSections['compare:onlyRight'])}
                onToggle={(event) =>
                  setExpandedSection(
                    'compare:onlyRight',
                    event.currentTarget.open
                  )
                }
                className="group rounded-lg border border-slate-200"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between bg-slate-50 px-4 py-2.5 text-sm font-semibold text-slate-800">
                  <span>
                    Exclusivos de {comparisonResult.rightLabel} (
                    {comparisonResult.onlyRight.length})
                  </span>
                  <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                </summary>
                <div className="divide-y divide-slate-100 px-4 py-2">
                  {comparisonResult.onlyRight.length === 0 ? (
                    <p className="py-2 text-xs text-slate-500">
                      Nenhum tema exclusivo.
                    </p>
                  ) : (
                    comparisonResult.onlyRight.map((item) => (
                      <div
                        key={item.key}
                        className="flex items-center justify-between gap-2 py-2 text-sm text-slate-800"
                      >
                        <span>{item.title}</span>
                        <InfoPopoverButton
                          align="right"
                          title="Detalhes"
                          items={item.details}
                          ariaLabel={`Ver detalhes de ${item.title}`}
                        />
                      </div>
                    ))
                  )}
                </div>
              </details>
            </div>
          )}
        </section>
      )}
    </div>
  );
}
