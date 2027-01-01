import { Download, Info, X } from 'lucide-react';
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { createPortal } from 'react-dom';

interface InfoPopoverAction {
  label: string;
  href: string;
  download?: string;
}

interface InfoPopoverTitleBadge {
  label: string;
  className?: string;
}

interface InfoPopoverButtonProps {
  title?: string;
  titleBadge?: InfoPopoverTitleBadge;
  badge?: string;
  items: Array<string | null | undefined>;
  ariaLabel?: string;
  align?: 'left' | 'right';
  action?: InfoPopoverAction;
  actions?: InfoPopoverAction[];
}

interface PopoverCoords {
  top: number;
  left: number;
  maxHeight: number;
}

const MOBILE_MEDIA_QUERY = '(max-width: 639px)';
const VIEWPORT_PADDING = 16;
const POPOVER_GAP = 6;
const DESKTOP_POPOVER_WIDTH = 320;

export function InfoPopoverButton({
  title = 'Referência no edital',
  titleBadge,
  badge,
  items,
  ariaLabel = 'Ver referência no edital',
  align = 'left',
  action,
  actions,
}: InfoPopoverButtonProps) {
  const resolvedActions = actions ?? (action ? [action] : []);
  const [isOpen, setIsOpen] = useState(false);
  const [isMobile, setIsMobile] = useState(() =>
    typeof window !== 'undefined'
      ? window.matchMedia(MOBILE_MEDIA_QUERY).matches
      : false
  );
  const [coords, setCoords] = useState<PopoverCoords | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);

  const visibleItems = items
    .map((item) => item?.trim())
    .filter((item): item is string => Boolean(item));

  useEffect(() => {
    const mediaQuery = window.matchMedia(MOBILE_MEDIA_QUERY);
    const handleChange = (event: MediaQueryListEvent) => {
      setIsMobile(event.matches);
    };
    setIsMobile(mediaQuery.matches);
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  const updatePosition = useCallback(() => {
    const button = buttonRef.current;
    if (!button || isMobile) {
      return;
    }

    const rect = button.getBoundingClientRect();
    const viewportWidth = window.innerWidth;
    const viewportHeight = window.innerHeight;
    const popoverWidth = Math.min(
      DESKTOP_POPOVER_WIDTH,
      viewportWidth - VIEWPORT_PADDING * 2
    );

    const rawLeft =
      align === 'right' ? rect.right - popoverWidth : rect.left;
    const left = Math.max(
      VIEWPORT_PADDING,
      Math.min(rawLeft, viewportWidth - popoverWidth - VIEWPORT_PADDING)
    );

    const measuredHeight = popoverRef.current?.offsetHeight ?? 180;
    const spaceBelow = viewportHeight - rect.bottom - POPOVER_GAP - VIEWPORT_PADDING;
    const spaceAbove = rect.top - POPOVER_GAP - VIEWPORT_PADDING;

    let top = rect.bottom + POPOVER_GAP;
    let maxHeight = Math.max(120, spaceBelow);

    if (spaceBelow < measuredHeight && spaceAbove > spaceBelow) {
      maxHeight = Math.max(120, spaceAbove);
      const renderedHeight = Math.min(measuredHeight, maxHeight);
      top = Math.max(VIEWPORT_PADDING, rect.top - POPOVER_GAP - renderedHeight);
    }

    setCoords({ top, left, maxHeight });
  }, [align, isMobile]);

  useLayoutEffect(() => {
    if (!isOpen || isMobile) {
      setCoords(null);
      return;
    }

    updatePosition();
    const rafId = window.requestAnimationFrame(updatePosition);
    return () => window.cancelAnimationFrame(rafId);
  }, [isOpen, isMobile, updatePosition]);

  useEffect(() => {
    if (!isOpen) {
      return;
    }

    const handlePointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (
        buttonRef.current?.contains(target) ||
        popoverRef.current?.contains(target)
      ) {
        return;
      }
      setIsOpen(false);
    };

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        setIsOpen(false);
      }
    };

    const handleScrollOrResize = () => {
      if (!isMobile) {
        updatePosition();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    window.addEventListener('scroll', handleScrollOrResize, true);
    window.addEventListener('resize', handleScrollOrResize);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('scroll', handleScrollOrResize, true);
      window.removeEventListener('resize', handleScrollOrResize);
    };
  }, [isOpen, isMobile, updatePosition]);

  if (visibleItems.length === 0) {
    return null;
  }

  return (
    <div className="relative inline-flex shrink-0 items-center">
      <button
        ref={buttonRef}
        type="button"
        onClick={(event) => {
          event.preventDefault();
          event.stopPropagation();
          setIsOpen((previous) => !previous);
        }}
        aria-expanded={isOpen}
        aria-label={ariaLabel}
        title={ariaLabel}
        className={`inline-flex h-7 w-7 cursor-pointer items-center justify-center rounded-full transition-colors sm:h-6 sm:w-6 ${
          isOpen
            ? 'bg-indigo-50 text-indigo-600'
            : 'text-slate-400 hover:bg-slate-100 hover:text-slate-600'
        }`}
      >
        <Info className="h-4 w-4" />
      </button>

      {isOpen &&
        typeof document !== 'undefined' &&
        createPortal(
          isMobile ? (
            <div
              className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/40 p-4 backdrop-blur-[1px]"
              onClick={(event) => {
                event.preventDefault();
                event.stopPropagation();
                setIsOpen(false);
              }}
              onPointerDown={(event) => event.stopPropagation()}
            >
              <div
                ref={popoverRef}
                role="dialog"
                aria-modal="true"
                aria-label={title}
                onClick={(event) => event.stopPropagation()}
                className="w-full max-w-sm rounded-xl border border-slate-200 bg-white p-4 text-xs leading-relaxed text-slate-600 shadow-xl"
              >
                <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-2.5">
                  <div className="min-w-0 flex-1 space-y-1">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="text-sm font-semibold text-slate-800">
                        {title}
                      </p>
                      {titleBadge && (
                        <span
                          className={`inline-block rounded-md border px-2 py-0.5 text-[11px] font-medium ${
                            titleBadge.className ??
                            'border-slate-200 bg-slate-100 text-slate-600'
                          }`}
                        >
                          {titleBadge.label}
                        </span>
                      )}
                    </div>
                    {badge && (
                      <span className="inline-block rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                        {badge}
                      </span>
                    )}
                  </div>
                  <button
                    type="button"
                    onClick={(event) => {
                      event.preventDefault();
                      event.stopPropagation();
                      setIsOpen(false);
                    }}
                    aria-label="Fechar informações"
                    className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full text-slate-400 transition-colors hover:bg-slate-100 hover:text-slate-600"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>
                <div className="mt-3 max-h-[60vh] space-y-1.5 overflow-y-auto text-sm leading-relaxed text-slate-600">
                  {visibleItems.map((item) => (
                    <p key={item}>{item}</p>
                  ))}
                </div>
                {resolvedActions.length > 0 && (
                  <div className="mt-4 space-y-2 border-t border-slate-100 pt-3">
                    {resolvedActions.map((item) => (
                      <a
                        key={item.href}
                        href={item.href}
                        download={item.download}
                        onClick={(event) => event.stopPropagation()}
                        className="inline-flex w-full items-center justify-center gap-2 rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                      >
                        <Download className="h-3.5 w-3.5" />
                        {item.label}
                      </a>
                    ))}
                  </div>
                )}
              </div>
            </div>
          ) : (
            <div
              ref={popoverRef}
              role="dialog"
              aria-label={title}
              onClick={(event) => event.stopPropagation()}
              style={{
                top: coords?.top ?? -9999,
                left: coords?.left ?? -9999,
                maxHeight: coords?.maxHeight,
                visibility: coords ? 'visible' : 'hidden',
              }}
              className="fixed z-50 w-80 max-w-[calc(100vw-2rem)] overflow-y-auto rounded-lg border border-slate-200 bg-white p-3 text-xs leading-relaxed text-slate-600 shadow-lg"
            >
              {badge || titleBadge ? (
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-2">
                  <div className="flex flex-wrap items-center gap-1.5">
                    <p className="font-semibold text-slate-800">{title}</p>
                    {titleBadge && (
                      <span
                        className={`rounded-md border px-1.5 py-0.5 text-[10px] font-medium ${
                          titleBadge.className ??
                          'border-slate-200 bg-slate-100 text-slate-600'
                        }`}
                      >
                        {titleBadge.label}
                      </span>
                    )}
                  </div>
                  {badge && (
                    <span className="rounded-md bg-slate-100 px-2 py-0.5 text-[11px] font-medium text-slate-600">
                      {badge}
                    </span>
                  )}
                </div>
              ) : (
                <p className="font-semibold text-slate-800">{title}</p>
              )}
              <div
                className={
                  badge || titleBadge ? 'mt-2 space-y-1' : 'mt-1 space-y-1'
                }
              >
                {visibleItems.map((item) => (
                  <p key={item}>{item}</p>
                ))}
              </div>
              {resolvedActions.length > 0 && (
                <div className="mt-3 space-y-2 border-t border-slate-100 pt-2.5">
                  {resolvedActions.map((item) => (
                    <a
                      key={item.href}
                      href={item.href}
                      download={item.download}
                      onClick={(event) => event.stopPropagation()}
                      className="inline-flex w-full items-center justify-center gap-1.5 rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-indigo-700"
                    >
                      <Download className="h-3.5 w-3.5" />
                      {item.label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          ),
          document.body
        )}
    </div>
  );
}
