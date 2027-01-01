import { CheckCircle2, ChevronDown, Circle, Clock, Eye, EyeOff } from 'lucide-react';
import { useMemo } from 'react';
import {
  PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES,
  type PcctaeTopic,
  type StudyPriorityTier,
} from '../../data/pcctaeLevelESystemsPlan';
import { normalizeSearchQuery } from '../../services/studyContentsService';
import { useStudyContentsUiStore } from '../../stores/useStudyContentsUiStore';
import type { StudyChecklistStatus } from '../../utils/studyChecklistStorage';
import { InfoPopoverButton } from '../common/InfoPopoverButton';

interface PcctaeLevelESystemsTabProps {
  searchQuery: string;
  checklist: Record<string, StudyChecklistStatus>;
  subtopicChecklist: Record<string, boolean>;
  expandedSections: Record<string, boolean>;
  onToggleTopic: (
    topicKey: string,
    subtopicKeys: string[],
    currentStatus: StudyChecklistStatus
  ) => void;
  onToggleSubtopic: (topicKey: string, subtopicKey: string) => void;
  onToggleSection: (sectionKey: string, isOpen: boolean) => void;
}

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

const PRIORITY_BADGE_STYLE: Record<
  StudyPriorityTier,
  { label: string; className: string }
> = {
  P1: {
    label: 'Muito alta',
    className: 'border-rose-200 bg-rose-50 text-rose-700',
  },
  P2: {
    label: 'Alta',
    className: 'border-amber-200 bg-amber-50 text-amber-700',
  },
  P3: {
    label: 'Média',
    className: 'border-sky-200 bg-sky-50 text-sky-700',
  },
  P4: {
    label: 'Baixa',
    className: 'border-slate-200 bg-slate-100 text-slate-600',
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

function StatusIcon({ status }: { status: StudyChecklistStatus }) {
  if (status === 'completed') {
    return <CheckCircle2 className="h-3.5 w-3.5" />;
  }
  if (status === 'studying') {
    return <Clock className="h-3.5 w-3.5" />;
  }
  return <Circle className="h-3.5 w-3.5" />;
}

export function PcctaeLevelESystemsTab({
  searchQuery,
  checklist,
  subtopicChecklist,
  expandedSections,
  onToggleTopic,
  onToggleSubtopic,
  onToggleSection,
}: PcctaeLevelESystemsTabProps) {
  const ignoreEventualInProgress = useStudyContentsUiStore(
    (state) => state.ignoreEventualInProgress
  );
  const setIgnoreEventualInProgress = useStudyContentsUiStore(
    (state) => state.setIgnoreEventualInProgress
  );

  const getTopicProgress = (topic: PcctaeTopic) => {
    const totalSubtopics = topic.subtopics.length;
    const completedSubtopics = topic.subtopics.filter((subtopic) =>
      Boolean(subtopicChecklist[`${topic.key}::${subtopic.id}`])
    ).length;

    let status: StudyChecklistStatus;
    if (totalSubtopics > 0 && completedSubtopics === totalSubtopics) {
      status = 'completed';
    } else if (completedSubtopics > 0) {
      status = 'studying';
    } else if (checklist[topic.key] === 'studying') {
      status = 'studying';
    } else {
      status = 'not_started';
    }

    const percentage =
      totalSubtopics > 0
        ? Math.round((completedSubtopics / totalSubtopics) * 100)
        : 0;

    return {
      totalSubtopics,
      completedSubtopics,
      status,
      percentage,
    };
  };

  const overallSummary = useMemo(() => {
    const countedDisciplines = ignoreEventualInProgress
      ? PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.filter(
          (discipline) => discipline.id !== 'eventuais-governanca-basicas'
        )
      : PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES;
    const allTopics = countedDisciplines.flatMap(
      (discipline) => discipline.topics
    );
    const total = allTopics.length;
    const completed = allTopics.filter(
      (topic) => getTopicProgress(topic).status === 'completed'
    ).length;
    const percentage = total > 0 ? Math.round((completed / total) * 100) : 0;
    return { total, completed, percentage };
  }, [checklist, subtopicChecklist, ignoreEventualInProgress]);

  const normalizedQuery = normalizeSearchQuery(searchQuery);

  const filteredDisciplines = useMemo(() => {
    if (!normalizedQuery) {
      return PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES;
    }

    return PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.map((discipline) => {
      const disciplineMatchesQuery = normalizeSearchQuery(
        discipline.title
      ).includes(normalizedQuery);

      if (disciplineMatchesQuery) {
        return discipline;
      }

      const matchingTopics = discipline.topics.filter((topic) => {
        const topicText = normalizeSearchQuery(
          [
            topic.title,
            ...topic.subtopics.map((subtopic) => subtopic.title),
          ].join(' ')
        );
        return topicText.includes(normalizedQuery);
      });

      return {
        ...discipline,
        topics: matchingTopics,
      };
    }).filter((discipline) => discipline.topics.length > 0);
  }, [normalizedQuery]);

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <h2 className="text-base font-semibold text-slate-900">
            PCCTAE Nível E · Governança de Dados e TI
          </h2>
          <InfoPopoverButton
            title="Como o roteiro foi montado"
            badge="Decreto nº 13.141/2026 · Versão 3 enxuta"
            items={[
              'Aderente ao novo cargo Analista em Educação: Governança de Dados e Tecnologia da Informação (substitui Analista de TI, CBO 2124-05).',
              'Alvo principal: UFF (COSEAC) e secundário: IFRJ. Foco no núcleo de alto retorno com blocos de 1h ou 1h30.',
              'Use os ícones (i) em cada disciplina, tópico ou subtópico para consultar recorrência e dicas de estudo.',
              'Clique no status à esquerda de cada tópico para alternar entre Não iniciado, Estudando e Concluído.',
            ]}
            ariaLabel="Como funciona a preparação pré-edital PCCTAE Nível E Governança de Dados e TI"
            actions={[
              {
                label: 'Baixar PDF do plano de estudos',
                href: '/materiais-de-estudo/pre-edital-pcctae-nivel-e-governanca-dados-ti.pdf',
                download: 'pre-edital-pcctae-nivel-e-governanca-dados-ti.pdf',
              },
              {
                label: 'Baixar PDF de resumo concursos TI',
                href: '/materiais-de-estudo/resumo-concursos-ti-rj.pdf',
                download: 'resumo-concursos-ti-rj.pdf',
              },
            ]}
          />
        </div>

        <div className="flex items-center gap-3">
          <span className="text-xs font-medium text-slate-600">
            {overallSummary.completed} de {overallSummary.total} concluídos (
            {overallSummary.percentage}%)
          </span>
          <div className="h-2 w-24 overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full bg-emerald-500 transition-all"
              style={{ width: `${overallSummary.percentage}%` }}
            />
          </div>
        </div>
      </div>

      {filteredDisciplines.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-500">
          Nenhum tema encontrado para os filtros informados.
        </p>
      ) : (
        <div className="mt-4 space-y-4">
          {filteredDisciplines.map((discipline) => {
            const disciplineNumber =
              PCCTAE_LEVEL_E_SYSTEMS_DISCIPLINES.findIndex(
                (item) => item.id === discipline.id
              ) + 1;
            const isDisciplineOpen =
              expandedSections[`pcctae-disc:${discipline.id}`] ?? true;

            return (
              <details
                key={discipline.id}
                open={isDisciplineOpen}
                onToggle={(event) =>
                  onToggleSection(
                    `pcctae-disc:${discipline.id}`,
                    event.currentTarget.open
                  )
                }
                className="group/disc space-y-1"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-2 rounded-lg px-2 py-1.5 transition-colors hover:bg-slate-50">
                  <div className="flex items-center gap-1.5">
                    <h3 className="text-xs font-semibold uppercase tracking-wide text-slate-400">
                      {disciplineNumber}. {discipline.title}
                    </h3>
                    <InfoPopoverButton
                      title={discipline.infoTitle}
                      badge={`${discipline.recurrenceBadge} · ${discipline.weeklyShareLabel}`}
                      items={discipline.infoItems}
                      ariaLabel={`Ver recorrência de ${discipline.title}`}
                    />
                    {discipline.id === 'eventuais-governanca-basicas' && (
                      <button
                        type="button"
                        aria-pressed={ignoreEventualInProgress}
                        aria-label={
                          ignoreEventualInProgress
                            ? 'Incluir Disciplinas Eventuais e Pós-Edital no cálculo de progresso'
                            : 'Ignorar Disciplinas Eventuais e Pós-Edital no cálculo de progresso'
                        }
                        title={
                          ignoreEventualInProgress
                            ? 'Ignorada no cálculo de progresso (clique para incluir)'
                            : 'Incluída no cálculo de progresso (clique para ignorar)'
                        }
                        onClick={(event) => {
                          event.preventDefault();
                          event.stopPropagation();
                          setIgnoreEventualInProgress(
                            !ignoreEventualInProgress
                          );
                        }}
                        className={`inline-flex h-5 w-5 shrink-0 items-center justify-center rounded-full transition-colors ${
                          ignoreEventualInProgress
                            ? 'text-slate-400 hover:bg-slate-200/70 hover:text-slate-700'
                            : 'bg-amber-100 text-amber-700 hover:bg-amber-200'
                        }`}
                      >
                        {ignoreEventualInProgress ? (
                          <EyeOff className="h-3.5 w-3.5" />
                        ) : (
                          <Eye className="h-3.5 w-3.5" />
                        )}
                      </button>
                    )}
                  </div>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400 transition-transform group-open/disc:rotate-180" />
                </summary>

                <div className="divide-y divide-slate-100">
                {discipline.topics.map((topic) => {
                  const {
                    totalSubtopics,
                    completedSubtopics,
                    status,
                    percentage,
                  } = getTopicProgress(topic);
                  const statusConfig = CHECKLIST_STATUS_STYLE[status];

                  return (
                    <details
                      key={topic.key}
                      open={Boolean(
                        expandedSections[`pcctae:${topic.key}`]
                      )}
                      onToggle={(event) =>
                        onToggleSection(
                          `pcctae:${topic.key}`,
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
                                onToggleTopic(
                                  topic.key,
                                  topic.subtopics.map((subtopic) => subtopic.id),
                                  status
                                );
                              }}
                              aria-label={statusConfig.label}
                              className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full border transition-colors ${statusConfig.className}`}
                            >
                              <StatusIcon status={status} />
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
                            title={topic.infoTitle}
                            titleBadge={PRIORITY_BADGE_STYLE[topic.priority]}
                            badge={topic.recurrenceBadge}
                            items={topic.infoItems}
                            ariaLabel={`Ver recorrência de ${topic.title}`}
                          />
                          <ChevronDown className="h-4 w-4 text-slate-400 transition-transform group-open:rotate-180" />
                        </div>
                      </summary>

                      <div className="mt-2 rounded-lg bg-slate-50 px-4 py-3">
                        <ul className="space-y-1.5 text-xs leading-relaxed text-slate-700">
                          {topic.subtopics.map((subtopic) => {
                            const isChecked = Boolean(
                              subtopicChecklist[
                                `${topic.key}::${subtopic.id}`
                              ]
                            );
                            return (
                              <li
                                key={subtopic.id}
                                className="flex items-start justify-between gap-2 rounded-md px-1.5 py-1 transition-colors hover:bg-slate-100"
                              >
                                <div className="flex min-w-0 flex-1 items-start gap-2">
                                  <button
                                    type="button"
                                    onClick={() =>
                                      onToggleSubtopic(topic.key, subtopic.id)
                                    }
                                    aria-label={
                                      isChecked
                                        ? `Desmarcar ${subtopic.title}`
                                        : `Marcar ${subtopic.title} como concluído`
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
                                    {subtopic.title}
                                  </span>
                                </div>

                                {subtopic.infoItems &&
                                  subtopic.infoItems.length > 0 && (
                                    <div className="shrink-0">
                                      <InfoPopoverButton
                                        align="right"
                                        title={
                                          subtopic.infoTitle ?? 'Dica de estudo'
                                        }
                                        badge={subtopic.infoBadge}
                                        items={subtopic.infoItems}
                                        ariaLabel={`Ver informações úteis sobre ${subtopic.title}`}
                                      />
                                    </div>
                                  )}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </details>
                  );
                })}
              </div>
            </details>
            );
          })}
        </div>
      )}
    </section>
  );
}
