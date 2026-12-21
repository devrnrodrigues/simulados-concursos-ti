import {
  Check,
  CheckCircle2,
  ChevronDown,
  CircleSlash,
  Eye,
  EyeOff,
  MinusCircle,
  Search,
  X,
} from 'lucide-react';
import { useEffect, useMemo, useRef, useState } from 'react';
import { compareExamWithPcctae } from '../../services/pcctaeCompatibilityService';
import {
  normalizeSearchQuery,
  type LoadedExamStudyGuide,
} from '../../services/studyContentsService';
import { useStudyContentsUiStore } from '../../stores/useStudyContentsUiStore';
import { InfoPopoverButton } from '../common/InfoPopoverButton';

interface PcctaeExamComparatorTabProps {
  entries: LoadedExamStudyGuide[];
}

function getCompatibilityColor(percentage: number): {
  text: string;
  bar: string;
  badge: string;
} {
  if (percentage >= 75) {
    return {
      text: 'text-emerald-700',
      bar: 'bg-emerald-500',
      badge: 'bg-emerald-50 text-emerald-700',
    };
  }
  if (percentage >= 50) {
    return {
      text: 'text-amber-700',
      bar: 'bg-amber-500',
      badge: 'bg-amber-50 text-amber-800',
    };
  }
  return {
    text: 'text-slate-700',
    bar: 'bg-slate-400',
    badge: 'bg-slate-100 text-slate-600',
  };
}

export function PcctaeExamComparatorTab({
  entries,
}: PcctaeExamComparatorTabProps) {
  const compareLeftId = useStudyContentsUiStore((state) => state.compareLeftId);
  const setCompareLeftId = useStudyContentsUiStore(
    (state) => state.setCompareLeftId
  );
  const includePostEditalInCompare = useStudyContentsUiStore(
    (state) => state.includePostEditalInCompare
  );
  const setIncludePostEditalInCompare = useStudyContentsUiStore(
    (state) => state.setIncludePostEditalInCompare
  );
  const expandedSections = useStudyContentsUiStore(
    (state) => state.expandedSections
  );
  const setExpandedSection = useStudyContentsUiStore(
    (state) => state.setExpandedSection
  );

  const [examSearchQuery, setExamSearchQuery] = useState('');
  const [selectedLevelFilter, setSelectedLevelFilter] = useState<
    'all' | 'superior' | 'medio'
  >('all');
  const [isExamDropdownOpen, setIsExamDropdownOpen] = useState(false);
  const comboboxRef = useRef<HTMLDivElement>(null);

  const sortedEntries = useMemo(
    () =>
      [...entries].sort((a, b) => {
        const yearA = a.exam.examYear ?? a.exam.noticeYear ?? 0;
        const yearB = b.exam.examYear ?? b.exam.noticeYear ?? 0;
        if (yearB !== yearA) {
          return yearB - yearA;
        }
        return a.exam.title.localeCompare(b.exam.title, 'pt-BR');
      }),
    [entries]
  );

  const formatEntryMeta = (entry: LoadedExamStudyGuide) => {
    const year = entry.exam.examYear ?? entry.exam.noticeYear;
    return [
      entry.exam.board,
      year ? String(year) : null,
      entry.exam.educationLevel,
    ]
      .filter(Boolean)
      .join(' · ');
  };

  const levelFilteredEntries = useMemo(() => {
    if (selectedLevelFilter === 'all') {
      return sortedEntries;
    }
    return sortedEntries.filter((entry) => {
      const normalizedLevel = normalizeSearchQuery(
        entry.exam.educationLevel ?? ''
      );
      if (selectedLevelFilter === 'superior') {
        return normalizedLevel.includes('superior');
      }
      return normalizedLevel.includes('medio');
    });
  }, [sortedEntries, selectedLevelFilter]);

  const filteredExamEntries = useMemo(() => {
    const normalized = normalizeSearchQuery(examSearchQuery);
    if (!normalized) {
      return levelFilteredEntries;
    }
    return levelFilteredEntries.filter((entry) => {
      const year = entry.exam.examYear ?? entry.exam.noticeYear;
      const haystack = normalizeSearchQuery(
        [
          entry.exam.title,
          entry.exam.board,
          entry.exam.institution,
          entry.exam.role,
          entry.exam.roleCode ?? '',
          entry.exam.notice ?? '',
          entry.exam.educationLevel ?? '',
          year ? String(year) : '',
        ].join(' ')
      );
      return haystack.includes(normalized);
    });
  }, [levelFilteredEntries, examSearchQuery]);

  useEffect(() => {
    if (!isExamDropdownOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      if (
        comboboxRef.current &&
        !comboboxRef.current.contains(event.target as Node)
      ) {
        setIsExamDropdownOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsExamDropdownOpen(false);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isExamDropdownOpen]);

  useEffect(() => {
    if (levelFilteredEntries.length === 0) {
      return;
    }
    if (
      !compareLeftId ||
      !levelFilteredEntries.some((entry) => entry.exam.id === compareLeftId)
    ) {
      setCompareLeftId(levelFilteredEntries[0].exam.id);
    }
  }, [levelFilteredEntries, compareLeftId, setCompareLeftId]);

  const selectedEntry = useMemo(
    () =>
      levelFilteredEntries.find((entry) => entry.exam.id === compareLeftId) ??
      null,
    [levelFilteredEntries, compareLeftId]
  );

  const result = useMemo(() => {
    if (!selectedEntry) {
      return null;
    }
    return compareExamWithPcctae(selectedEntry, includePostEditalInCompare);
  }, [selectedEntry, includePostEditalInCompare]);

  const coveredByDiscipline = useMemo(() => {
    if (!result) {
      return [];
    }
    const groups = new Map<string, typeof result.covered>();
    for (const item of result.covered) {
      const existing = groups.get(item.discipline);
      if (existing) {
        existing.push(item);
      } else {
        groups.set(item.discipline, [item]);
      }
    }
    return Array.from(groups.entries());
  }, [result]);

  const uncoveredByDiscipline = useMemo(() => {
    if (!result) {
      return [];
    }
    const groups = new Map<string, typeof result.uncovered>();
    for (const item of result.uncovered) {
      const existing = groups.get(item.discipline);
      if (existing) {
        existing.push(item);
      } else {
        groups.set(item.discipline, [item]);
      }
    }
    return Array.from(groups.entries());
  }, [result]);

  const unmatchedPlanByDiscipline = useMemo(() => {
    if (!result) {
      return [];
    }
    const groups = new Map<string, typeof result.unmatchedPlanTopics>();
    for (const topic of result.unmatchedPlanTopics) {
      const existing = groups.get(topic.disciplineTitle);
      if (existing) {
        existing.push(topic);
      } else {
        groups.set(topic.disciplineTitle, [topic]);
      }
    }
    return Array.from(groups.entries());
  }, [result]);

  if (sortedEntries.length === 0) {
    return (
      <section className="rounded-xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
        Nenhum edital com conteúdo programático disponível para comparar.
      </section>
    );
  }

  const colors = getCompatibilityColor(result?.compatibilityPercentage ?? 0);

  return (
    <section className="space-y-4">
      <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div ref={comboboxRef} className="relative min-w-0 flex-1">
            <label
              htmlFor="pcctae-compare-exam"
              className="block text-xs font-medium text-slate-500"
            >
              Comparar pré-edital PCCTAE Nível E com (
              {levelFilteredEntries.length}{' '}
              {levelFilteredEntries.length === 1 ? 'edital' : 'editais'})
            </label>
            <div className="relative mt-1.5">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                id="pcctae-compare-exam"
                type="text"
                role="combobox"
                aria-expanded={isExamDropdownOpen}
                aria-controls="pcctae-compare-exam-listbox"
                aria-autocomplete="list"
                value={examSearchQuery}
                placeholder="Pesquisar"
                onFocus={() => {
                  setIsExamDropdownOpen(true);
                }}
                onChange={(event) => {
                  setExamSearchQuery(event.target.value);
                  setIsExamDropdownOpen(true);
                }}
                className="w-full rounded-lg border border-slate-200 bg-white py-2 pl-9 pr-16 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600 focus:outline-none"
              />
              <div className="absolute right-2 top-1/2 flex -translate-y-1/2 items-center gap-0.5">
                {examSearchQuery && (
                  <button
                    type="button"
                    aria-label="Limpar busca"
                    onClick={() => setExamSearchQuery('')}
                    className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
                <button
                  type="button"
                  aria-label={
                    isExamDropdownOpen
                      ? 'Fechar lista de editais'
                      : 'Abrir lista de editais'
                  }
                  onClick={() => {
                    setIsExamDropdownOpen((previous) => !previous);
                  }}
                  className="inline-flex h-6 w-6 items-center justify-center rounded-md text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                >
                  <ChevronDown
                    className={`h-4 w-4 transition-transform ${
                      isExamDropdownOpen ? 'rotate-180' : ''
                    }`}
                  />
                </button>
              </div>
            </div>

            {isExamDropdownOpen && (
              <ul
                id="pcctae-compare-exam-listbox"
                role="listbox"
                aria-label="Editais disponíveis para comparação"
                className="absolute z-30 mt-1.5 max-h-96 w-full overflow-y-auto rounded-lg border border-slate-200 bg-white p-1 shadow-lg"
              >
                {filteredExamEntries.length === 0 ? (
                  <li className="px-3 py-2.5 text-center text-xs text-slate-500">
                    Nenhum edital encontrado para "{examSearchQuery}".
                  </li>
                ) : (
                  filteredExamEntries.map((entry) => {
                    const isSelected = entry.exam.id === compareLeftId;
                    return (
                      <li key={entry.exam.id} role="option" aria-selected={isSelected}>
                        <button
                          type="button"
                          onClick={() => {
                            setCompareLeftId(entry.exam.id);
                            setIsExamDropdownOpen(false);
                          }}
                          className={`flex w-full items-start justify-between gap-2 rounded-md px-3 py-2 text-left transition-colors ${
                            isSelected
                              ? 'bg-indigo-50 text-indigo-900'
                              : 'text-slate-700 hover:bg-slate-50'
                          }`}
                        >
                          <div className="min-w-0">
                            <p className="truncate text-sm font-medium">
                              {entry.exam.title}
                            </p>
                            <p className="text-xs text-slate-500">
                              {formatEntryMeta(entry)}
                            </p>
                          </div>
                          {isSelected && (
                            <Check className="mt-0.5 h-4 w-4 shrink-0 text-indigo-600" />
                          )}
                        </button>
                      </li>
                    );
                  })
                )}
              </ul>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <div
              role="group"
              aria-label="Filtrar editais por nível"
              className="inline-flex shrink-0 rounded-lg bg-slate-100 p-0.5"
            >
              {(
                [
                  { id: 'all', label: 'Todos' },
                  { id: 'superior', label: 'Superior' },
                  { id: 'medio', label: 'Médio' },
                ] as const
              ).map((option) => (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={selectedLevelFilter === option.id}
                  onClick={() => setSelectedLevelFilter(option.id)}
                  className={`rounded-md px-2.5 py-1.5 text-xs font-semibold transition-colors ${
                    selectedLevelFilter === option.id
                      ? 'bg-white text-slate-900 shadow-xs'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {option.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-pressed={includePostEditalInCompare}
              onClick={() =>
                setIncludePostEditalInCompare(!includePostEditalInCompare)
              }
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-semibold transition-colors ${
                includePostEditalInCompare
                  ? 'border-amber-200 bg-amber-50 text-amber-800 hover:bg-amber-100'
                  : 'border-slate-200 bg-white text-slate-600 hover:bg-slate-50'
              }`}
            >
              {includePostEditalInCompare ? (
                <Eye className="h-3.5 w-3.5" />
              ) : (
                <EyeOff className="h-3.5 w-3.5" />
              )}
              {includePostEditalInCompare
                ? 'Pós-Edital incluído'
                : 'Incluir Pós-Edital'}
            </button>
          </div>
        </div>

        {result && (
          <div className="mt-5 border-t border-slate-100 pt-5">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div>
                <p className="text-xs font-medium uppercase tracking-wide text-slate-500">
                  Compatibilidade com o edital{' '}
                  <span className="font-semibold normal-case text-slate-700">
                    {result.examTitle}
                    {selectedEntry &&
                      (selectedEntry.exam.examYear ??
                        selectedEntry.exam.noticeYear) &&
                      ` (${selectedEntry.exam.examYear ?? selectedEntry.exam.noticeYear})`}
                  </span>
                </p>
                <div className="mt-1 flex items-baseline gap-2.5">
                  <span
                    className={`text-3xl font-bold tabular-nums ${colors.text}`}
                  >
                    {result.compatibilityPercentage}%
                  </span>
                  <span className="text-xs text-slate-500">
                    {result.coveredItemsCount} de {result.totalExamItems}{' '}
                    {result.totalExamItems === 1
                      ? 'subtópico coberto'
                      : 'subtópicos cobertos'}
                  </span>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs">
                <span className={`rounded-md px-2.5 py-1 font-medium ${colors.badge}`}>
                  {result.coveredByCoreCount} pelo núcleo principal
                </span>
                {includePostEditalInCompare &&
                  result.coveredByPostEditalCount > 0 && (
                    <span className="rounded-md bg-amber-50 px-2.5 py-1 font-medium text-amber-800">
                      +{result.coveredByPostEditalCount} via Pós-Edital
                    </span>
                  )}
                {!includePostEditalInCompare &&
                  result.potentialPostEditalCount > 0 && (
                    <span className="rounded-md bg-slate-100 px-2.5 py-1 font-medium text-slate-600">
                      +{result.potentialPostEditalCount} disponíveis no Pós-Edital
                    </span>
                  )}
              </div>
            </div>

            <div className="mt-3 h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
              <div
                className={`h-full transition-all duration-300 ${colors.bar}`}
                style={{ width: `${result.compatibilityPercentage}%` }}
              />
            </div>
          </div>
        )}
      </div>

      {result && (
        <div className="space-y-3">
          <details
            open={expandedSections['pcctae-compare:covered'] ?? true}
            onToggle={(event) =>
              setExpandedSection(
                'pcctae-compare:covered',
                event.currentTarget.open
              )
            }
            className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100/80">
              <span className="inline-flex min-w-0 items-center gap-2">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span>
                  Disciplinas e tópicos correspondentes (
                  {result.coveredItemsCount})
                </span>
                <InfoPopoverButton
                  title="Como ler as correspondências"
                  items={[
                    'Cada linha avaliada é um subtópico individual do edital escolhido (o título acima identifica o tópico-pai no edital).',
                    'Etiquetas azuis abaixo: tópico(s) do núcleo principal do pré-edital PCCTAE Nível E que cobrem esse subtópico.',
                    'Etiquetas amarelas (Pós-Edital): conteúdos cobertos apenas pelos tópicos de Pós-Edital, exibidos quando o botão de Pós-Edital está ativo.',
                  ]}
                  ariaLabel="Entender correspondências entre edital e pré-edital"
                />
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>

            <div className="divide-y divide-slate-100 px-4 py-3">
              {coveredByDiscipline.length === 0 ? (
                <p className="py-2 text-xs text-slate-500">
                  Nenhum tópico correspondente encontrado para a seleção atual.
                </p>
              ) : (
                coveredByDiscipline.map(([discipline, items]) => (
                  <div key={discipline} className="space-y-2 py-3 first:pt-1 last:pb-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {discipline} ({items.length})
                    </h3>
                    <ul className="space-y-2">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
                        >
                          {item.parentTitle !== item.discipline && (
                            <p className="mb-0.5 text-[11px] font-medium text-slate-400">
                              {item.parentTitle}
                            </p>
                          )}
                          <p className="text-sm font-medium text-slate-800">
                            {item.itemTitle}
                          </p>
                          <div className="mt-2 flex flex-wrap gap-1.5">
                            {item.matches.map((match) => (
                              <span
                                key={`${item.id}-${match.topicKey}`}
                                className={`inline-flex items-center rounded-md px-2 py-0.5 text-[11px] font-medium ${
                                  match.isPostEdital
                                    ? 'bg-amber-50 text-amber-800'
                                    : 'bg-indigo-50 text-indigo-700'
                                }`}
                              >
                                {match.topicTitle}
                                {match.isPostEdital ? ' (Pós-Edital)' : ''}
                              </span>
                            ))}
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </details>

          <details
            open={Boolean(expandedSections['pcctae-compare:uncovered'])}
            onToggle={(event) =>
              setExpandedSection(
                'pcctae-compare:uncovered',
                event.currentTarget.open
              )
            }
            className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100/80">
              <span className="inline-flex items-center gap-2">
                <CircleSlash className="h-4 w-4 text-slate-400" />
                Não cobertos pelo plano atual ({result.uncoveredItemsCount})
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>

            <div className="divide-y divide-slate-100 px-4 py-3">
              {uncoveredByDiscipline.length === 0 ? (
                <p className="py-2 text-xs text-slate-500">
                  Todos os tópicos deste edital possuem correspondência no plano selecionado.
                </p>
              ) : (
                uncoveredByDiscipline.map(([discipline, items]) => (
                  <div key={discipline} className="space-y-2 py-3 first:pt-1 last:pb-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {discipline} ({items.length})
                    </h3>
                    <ul className="space-y-1.5">
                      {items.map((item) => (
                        <li
                          key={item.id}
                          className="rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-sm text-slate-700"
                        >
                          {item.parentTitle !== item.discipline && (
                            <p className="mb-0.5 text-[11px] font-medium text-slate-400">
                              {item.parentTitle}
                            </p>
                          )}
                          <p>{item.itemTitle}</p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </details>

          <details
            open={Boolean(expandedSections['pcctae-compare:unmatchedPlan'])}
            onToggle={(event) =>
              setExpandedSection(
                'pcctae-compare:unmatchedPlan',
                event.currentTarget.open
              )
            }
            className="group overflow-hidden rounded-xl border border-slate-200 bg-white shadow-xs"
          >
            <summary className="flex cursor-pointer list-none items-center justify-between gap-2 bg-slate-50 px-4 py-3 text-sm font-semibold text-slate-800 transition-colors hover:bg-slate-100/80">
              <span className="inline-flex items-center gap-2">
                <MinusCircle className="h-4 w-4 text-slate-400" />
                Tópicos do plano que não caíram neste edital (
                {result.unmatchedPlanTopicsCount})
              </span>
              <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open:rotate-180" />
            </summary>

            <div className="divide-y divide-slate-100 px-4 py-3">
              {unmatchedPlanByDiscipline.length === 0 ? (
                <p className="py-2 text-xs text-slate-500">
                  Todos os tópicos do plano selecionado apareceram neste edital.
                </p>
              ) : (
                unmatchedPlanByDiscipline.map(([discipline, topics]) => (
                  <div key={discipline} className="space-y-2 py-3 first:pt-1 last:pb-1">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {discipline} ({topics.length})
                    </h3>
                    <ul className="space-y-1.5">
                      {topics.map((topic) => (
                        <li
                          key={topic.topicKey}
                          className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50/50 px-3 py-2 text-sm text-slate-700"
                        >
                          <span>{topic.topicTitle}</span>
                          {topic.isPostEdital && (
                            <span className="rounded-md bg-amber-50 px-2 py-0.5 text-[11px] font-medium text-amber-800">
                              Pós-Edital
                            </span>
                          )}
                        </li>
                      ))}
                    </ul>
                  </div>
                ))
              )}
            </div>
          </details>
        </div>
      )}
    </section>
  );
}
