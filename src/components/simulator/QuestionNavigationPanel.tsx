import { Bookmark } from 'lucide-react';

export interface SimulatorNavItem {
  id: string;
  index: number;
  label: string;
  kind: 'objective' | 'discursive';
  isAnswered: boolean;
  isMarkedForReview: boolean;
}

interface QuestionNavigationPanelProps {
  items: SimulatorNavItem[];
  currentIndex: number;
  onSelectIndex: (index: number) => void;
}

export function QuestionNavigationPanel({
  items,
  currentIndex,
  onSelectIndex,
}: QuestionNavigationPanelProps) {
  const objectiveItems = items.filter((item) => item.kind === 'objective');
  const discursiveItems = items.filter((item) => item.kind === 'discursive');

  const renderGrid = (groupItems: SimulatorNavItem[]) => (
    <div className="grid grid-cols-5 gap-2 sm:grid-cols-8 lg:grid-cols-5">
      {groupItems.map((item) => {
        const isCurrent = item.index === currentIndex;

        let buttonClasses =
          'border-slate-200 bg-white text-slate-700 hover:border-slate-300 hover:bg-slate-50';

        if (item.isAnswered) {
          buttonClasses =
            'border-emerald-300 bg-emerald-50 text-emerald-800 hover:bg-emerald-100';
        } else if (item.isMarkedForReview) {
          buttonClasses =
            'border-amber-300 bg-amber-50 text-amber-800 hover:bg-amber-100';
        }

        if (isCurrent) {
          buttonClasses = `${buttonClasses} ring-2 ring-indigo-600 ring-offset-1 font-semibold`;
        }

        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onSelectIndex(item.index)}
            aria-current={isCurrent ? 'step' : undefined}
            aria-label={`Questão ${item.label}${
              item.isAnswered ? ', respondida' : ', não respondida'
            }${item.isMarkedForReview ? ', marcada para revisão' : ''}`}
            className={`relative flex h-9 items-center justify-center rounded-lg border text-xs font-medium transition-all ${buttonClasses}`}
          >
            <span>{item.label}</span>
            {item.isMarkedForReview && (
              <span
                className="absolute -top-1 -right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-amber-500 text-white"
                aria-hidden="true"
              >
                <Bookmark className="h-2 w-2 fill-current" />
              </span>
            )}
          </button>
        );
      })}
    </div>
  );

  return (
    <aside className="rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
      <h2 className="text-sm font-semibold text-slate-900">
        Navegação das Questões
      </h2>

      <div className="mt-3 grid grid-cols-2 gap-2 text-xs text-slate-600">
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-indigo-600 ring-1 ring-indigo-600" />
          <span>Atual</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-emerald-300 bg-emerald-50" />
          <span>Respondida</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-slate-200 bg-white" />
          <span>Não respondida</span>
        </div>
        <div className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded-full bg-amber-500" />
          <span>Revisão</span>
        </div>
      </div>

      <div className="mt-5 space-y-5">
        {objectiveItems.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Objetivas ({objectiveItems.length})
            </p>
            {renderGrid(objectiveItems)}
          </div>
        )}

        {discursiveItems.length > 0 && (
          <div>
            <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
              Discursivas ({discursiveItems.length})
            </p>
            {renderGrid(discursiveItems)}
          </div>
        )}
      </div>
    </aside>
  );
}
