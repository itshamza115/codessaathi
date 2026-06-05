/**
 * Palette button + popover for switching the whole-app color theme.
 */
import { useEffect, useRef, useState } from 'react';
import { useTheme } from './ThemeProvider';
import { appThemes } from '../utils/themes';

export default function AppThemePicker() {
  const { appTheme, setAppTheme } = useTheme();
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setOpen(false);
      }
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [open]);

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        title="Change app theme"
        aria-haspopup="menu"
        aria-expanded={open}
        className="flex h-9 w-9 items-center justify-center rounded-lg border border-ink-600 bg-ink-800 text-slate-300 transition-colors hover:border-brand-400/60 hover:bg-ink-700 hover:text-white"
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4">
          <path
            d="M12 3a9 9 0 1 0 0 18c.83 0 1.5-.67 1.5-1.5 0-.39-.15-.74-.39-1-.24-.27-.39-.62-.39-1 0-.83.67-1.5 1.5-1.5H16a5 5 0 0 0 5-5c0-4.42-4.03-8-9-8Z"
            stroke="currentColor"
            strokeWidth="1.6"
          />
          <circle cx="7.5" cy="11.5" r="1.1" fill="currentColor" />
          <circle cx="11" cy="7.5" r="1.1" fill="currentColor" />
          <circle cx="15.5" cy="8" r="1.1" fill="currentColor" />
        </svg>
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 z-30 mt-2 w-60 rounded-xl border border-ink-700 bg-ink-850 p-2 shadow-card animate-fade-in"
        >
          <p className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            App theme
          </p>
          {appThemes.map((theme) => {
            const selected = theme.id === appTheme;
            return (
              <button
                key={theme.id}
                type="button"
                role="menuitemradio"
                aria-checked={selected}
                onClick={() => {
                  setAppTheme(theme.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                  selected ? 'bg-brand-500/15 text-brand-200' : 'text-slate-300 hover:bg-ink-700'
                }`}
              >
                <span className="flex items-center gap-2.5">
                  <span className="flex">
                    {theme.swatches.map((color, index) => (
                      <span
                        key={color}
                        className="h-4 w-4 rounded-full border border-black/30"
                        style={{ backgroundColor: color, marginLeft: index === 0 ? 0 : -6 }}
                      />
                    ))}
                  </span>
                  {theme.label}
                </span>
                {selected && (
                  <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                    <path
                      fillRule="evenodd"
                      d="M16.7 5.3a1 1 0 0 1 0 1.4l-7.5 7.5a1 1 0 0 1-1.4 0L3.3 9.7a1 1 0 0 1 1.4-1.4l3.3 3.29 6.8-6.8a1 1 0 0 1 1.4 0Z"
                      clipRule="evenodd"
                    />
                  </svg>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
