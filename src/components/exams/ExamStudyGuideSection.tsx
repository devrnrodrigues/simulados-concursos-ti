import { BookOpen, ChevronDown, ChevronRight } from 'lucide-react';
import { useState } from 'react';
import type { ExamStudyGuide } from '../../types/studyGuide';

interface ExamStudyGuideSectionProps {
  studyGuide: ExamStudyGuide;
}

export function ExamStudyGuideSection({
  studyGuide,
}: ExamStudyGuideSectionProps) {
  const [expandedDisciplines, setExpandedDisciplines] = useState<
    Record<string, boolean>
  >(() => {
    const initial: Record<string, boolean> = {};
    studyGuide.syllabus.forEach((section, index) => {
      initial[section.id] = index === 0;
    });
    return initial;
  });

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
        <div className="flex items-start gap-3">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-indigo-50 text-indigo-600">
            <BookOpen className="h-4 w-4" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-slate-900">
              Conteúdo Programático
            </h3>
            <p className="text-xs text-slate-500">
              Tópicos e subtópicos oficiais da prova ({studyGuide.roleCode} ·
              Edital {studyGuide.notice})
            </p>
          </div>
        </div>

        <div className="flex gap-2">
          <button
            type="button"
            onClick={() => setAllDisciplinesExpanded(true)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Expandir tudo
          </button>
          <button
            type="button"
            onClick={() => setAllDisciplinesExpanded(false)}
            className="rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Recolher tudo
          </button>
        </div>
      </div>

      <div className="mt-4 space-y-3">
        {studyGuide.syllabus.map((section) => {
          const isExpanded = Boolean(expandedDisciplines[section.id]);

          return (
            <div
              key={section.id}
              className="overflow-hidden rounded-xl border border-slate-200"
            >
              <button
                type="button"
                onClick={() => toggleDiscipline(section.id)}
                aria-expanded={isExpanded}
                className="flex w-full items-center justify-between gap-3 bg-slate-50 px-4 py-3.5 text-left transition-colors hover:bg-slate-100"
              >
                <div>
                  <p className="text-sm font-semibold text-slate-900">
                    {section.discipline}
                  </p>
                  <p className="text-xs text-slate-500">
                    {section.sourceReference}
                  </p>
                </div>
                {isExpanded ? (
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-500" />
                ) : (
                  <ChevronRight className="h-4 w-4 shrink-0 text-slate-500" />
                )}
              </button>

              {isExpanded && (
                <div className="space-y-5 bg-white p-4">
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
