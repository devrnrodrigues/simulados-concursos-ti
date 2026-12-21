import { Info } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';

interface InfoPopoverButtonProps {
  title?: string;
  badge?: string;
  items: Array<string | null | undefined>;
  ariaLabel?: string;
  align?: 'left' | 'right';
}

export function InfoPopoverButton({
  title = 'Referência no edital',
  badge,
  items,
  ariaLabel = 'Ver referência no edital',
  align = 'left',
}: InfoPopoverButtonProps) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const visibleItems = items
    .map((item) => item?.trim())
    .filter((item): item is string => Boolean(item));

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleMouseDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handleMouseDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <div ref={containerRef} className="relative inline-flex items-center">
      <button
        type="button"
        onClick={(event) => {
          event.stopPropagation();
          setIsOpen((previous) => !previous);
        }}
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`inline-flex h-6 w-6 cursor-pointer items-center justify-center rounded-full transition-colors ${
          isOpen
            ? 'bg-indigo-50 text-indigo-600'
            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
        }`}
      >
        <Info className="h-4 w-4" />
      </button>

      {isOpen && (
        <div
          role="dialog"
          aria-label={title}
          className={`fixed inset-x-4 z-20 mt-2 rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-600 shadow-lg sm:absolute sm:inset-x-auto sm:top-full sm:mt-1.5 sm:w-80 sm:max-w-[calc(100vw-2rem)] ${
            align === 'right' ? 'sm:right-0' : 'sm:left-0'
          }`}
        >
          {badge ? (
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
              <p className="font-semibold text-slate-800">{title}</p>
              <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                {badge}
              </span>
            </div>
          ) : (
            <p className="font-semibold text-slate-800">{title}</p>
          )}
          <div className={badge ? 'mt-2 space-y-1' : 'mt-1 space-y-1'}>
            {visibleItems.map((item) => (
              <p key={item}>{item}</p>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
