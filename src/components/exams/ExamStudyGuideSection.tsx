import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { ExamStudyGuide } from '../../types/studyGuide';
import { InfoPopoverButton } from '../common/InfoPopoverButton';

interface ExamStudyGuideSectionProps {
  studyGuide: ExamStudyGuide;
}

export function ExamStudyGuideSection({
  studyGuide,
}: ExamStudyGuideSectionProps) {
  const [expandedDisciplines, setExpandedDisciplines] = useState<
    Record<string, boolean>
  >({});

  const disciplineCount = studyGuide.syllabus.length;
  const topicCount = studyGuide.syllabus.reduce(
    (acc, section) =>
      acc +
      section.groups.reduce(
        (groupAcc, group) => groupAcc + group.items.length,
        0
      ),
    0
  );

  const areAllExpanded =
    studyGuide.syllabus.length > 0 &&
    studyGuide.syllabus.every((section) =>
      Boolean(expandedDisciplines[section.id]),
    );

  const toggleDiscipline = (id: string) => {
    setExpandedDisciplines((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const setAllDisciplinesExpanded = (expanded: boolean) => {
    const next: Record<string, boolean> = {};
    studyGuide.syllabus.forEach((section) => {
      next[section.id] = expanded;
    });
    setExpandedDisciplines(next);
  };

  return (
    <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-xs">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <BookOpen className="h-4 w-4" />
          </div>
          <div className="flex items-center gap-2">
            <h3 className="text-base font-semibold text-slate-900">
              Conteúdo Programático
            </h3>
            <InfoPopoverButton
              title="Referência no edital"
              items={[
                `Tópicos e subtópicos oficiais da prova (${studyGuide.roleCode} · Edital ${studyGuide.notice})`,
                `${disciplineCount} ${disciplineCount === 1 ? 'disciplina' : 'disciplinas'} · ${topicCount} ${topicCount === 1 ? 'tópico' : 'tópicos'}`,
              ]}
              ariaLabel="Ver referência do conteúdo programático"
            />
          </div>
        </div>

        <button
          type="button"
          onClick={() => setAllDisciplinesExpanded(!areAllExpanded)}
          className="self-start rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 sm:self-auto"
        >
          {areAllExpanded ? 'Recolher tudo' : 'Expandir tudo'}
        </button>
      </div>

      <div className="mt-4 space-y-3">
        {studyGuide.syllabus.map((section) => {
          const isExpanded = Boolean(expandedDisciplines[section.id]);

          return (
            <div
              key={section.id}
              className="rounded-xl border border-slate-200"
            >
              <div
                onClick={() => toggleDiscipline(section.id)}
                className={`flex w-full items-center justify-between gap-2 bg-slate-50 px-4 py-3.5 transition-colors hover:bg-slate-100 ${
                  isExpanded ? 'rounded-t-xl' : 'rounded-xl'
                }`}
              >
                <div className="flex min-w-0 items-center gap-2">
                  <button
                    type="button"
                    onClick={(event) => {
                      event.stopPropagation();
                      toggleDiscipline(section.id);
                    }}
                    aria-expanded={isExpanded}
                    className="truncate text-left text-sm font-semibold text-slate-900"
                  >
                    {section.discipline}
                  </button>
                  <InfoPopoverButton
                    title="Referência no edital"
                    items={[section.sourceReference]}
                    ariaLabel={`Ver referência de ${section.discipline}`}
                  />
                </div>
                <button
                  type="button"
                  onClick={(event) => {
                    event.stopPropagation();
                    toggleDiscipline(section.id);
                  }}
                  aria-expanded={isExpanded}
                  aria-label={
                    isExpanded
                      ? `Recolher ${section.discipline}`
                      : `Expandir ${section.discipline}`
                  }
                  className="shrink-0 p-1 text-slate-500"
                >
                  {isExpanded ? (
                    <ChevronDown className="h-4 w-4" />
                  ) : (
                    <ChevronRight className="h-4 w-4" />
                  )}
                </button>
              </div>

              {isExpanded && (
                <div className="space-y-5 rounded-b-xl bg-white p-4">
                  {section.groups.map((group) => (
                    <div key={group.id} className="space-y-3">
                      {section.groups.length > 1 && (
                        <h4 className="border-b border-slate-100 pb-1.5 text-xs font-semibold uppercase tracking-wide text-indigo-700">
                          {group.title}
                        </h4>
                      )}

                      <div className="space-y-2.5">
                        {group.items.map((item) => (
                          <div
                            key={item.id}
                            className="rounded-lg border border-slate-100 bg-slate-50/70 p-3"
                          >
                            <p className="text-sm font-medium text-slate-800">
                              {item.title}
                            </p>
                            {item.subtopics && item.subtopics.length > 0 && (
                              <ul className="mt-2 list-disc space-y-1 pl-5 text-xs leading-relaxed text-slate-600">
                                {item.subtopics.map((subtopic) => (
                                  <li key={subtopic}>{subtopic}</li>
                                ))}
                              </ul>
                            )}
                          </div>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
