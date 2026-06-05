/**
 * A compact custom dropdown for picking the editor language. Built as a custom
 * popover (rather than a native <select>) so the option list matches the dark
 * theme on every OS. Closes on outside-click and Escape.
 */
import { useEffect, useRef, useState } from 'react';
import { languageOptions, getLanguageLabel } from '../utils/languageOptions';

interface LanguageSelectorProps {
  value: string;
  onChange: (language: string) => void;
}

export default function LanguageSelector({ value, onChange }: LanguageSelectorProps) {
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
        onClick={() => setOpen((current) => !current)}
        className="flex items-center gap-2 rounded-lg border border-ink-600 bg-ink-800 px-3 py-2 text-sm font-medium text-slate-200 transition-colors hover:border-brand-400/60 hover:bg-ink-700"
        aria-haspopup="listbox"
        aria-expanded={open}
      >
        <svg viewBox="0 0 24 24" fill="none" className="h-4 w-4 text-brand-300">
          <path
            d="m8 6-5 6 5 6M16 6l5 6-5 6"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
        </svg>
        <span className="min-w-[5.5rem] text-left">{getLanguageLabel(value)}</span>
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-4 w-4 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
        >
          <path
            fillRule="evenodd"
            d="M5.3 7.3a1 1 0 0 1 1.4 0L10 10.6l3.3-3.3a1 1 0 1 1 1.4 1.4l-4 4a1 1 0 0 1-1.4 0l-4-4a1 1 0 0 1 0-1.4Z"
            clipRule="evenodd"
          />
        </svg>
      </button>

      {open && (
        <div
          role="listbox"
          className="scrollbar-slim absolute right-0 z-30 mt-2 max-h-72 w-56 overflow-y-auto rounded-xl border border-ink-700 bg-ink-850 p-1.5 shadow-card animate-fade-in"
        >
          {languageOptions.map((option) => {
            const selected = option.id === value;
            return (
              <button
                key={option.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  onChange(option.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-lg px-3 py-2 text-left text-sm transition-colors ${
                  selected
                    ? 'bg-brand-500/15 text-brand-200'
                    : 'text-slate-300 hover:bg-ink-700'
                }`}
              >
                <span>{option.label}</span>
                {option.executable ? (
                  <span className="text-[10px] font-semibold uppercase tracking-wide text-accent-green/80">
                    Run
                  </span>
                ) : (
                  <span className="text-[10px] uppercase tracking-wide text-slate-600">
                    Edit
                  </span>
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
