/**
 * Dropdown for choosing the editor (IDE) color scheme. Each option shows a mini
 * IDE icon next to its name so the palette is recognizable at a glance.
 */
import { useEffect, useRef, useState } from 'react';
import { useTheme } from './ThemeProvider';
import { editorThemes, getEditorThemeLabel, getEditorTheme } from '../utils/themes';
import IdeIcon from './IdeIcon';

export default function EditorThemeSelector() {
  const { editorTheme, setEditorTheme } = useTheme();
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

  const currentIcon = getEditorTheme(editorTheme)?.icon ?? 'codesaathi';

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        title="Editor color theme"
        aria-haspopup="listbox"
        aria-expanded={open}
        className="flex items-center gap-2 rounded-md px-2 py-1 text-xs font-medium text-slate-300 transition-colors hover:bg-ink-700 hover:text-white"
      >
        <IdeIcon icon={currentIcon} className="h-4 w-4" />
        <span className="hidden md:inline">{getEditorThemeLabel(editorTheme)}</span>
        <svg
          viewBox="0 0 20 20"
          fill="currentColor"
          className={`h-3.5 w-3.5 text-slate-500 transition-transform ${open ? 'rotate-180' : ''}`}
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
          className="scrollbar-slim absolute left-0 z-30 mt-2 max-h-80 w-60 overflow-y-auto rounded-xl border border-ink-700 bg-ink-850 p-1.5 shadow-card animate-fade-in"
        >
          <p className="px-2 pb-1.5 pt-1 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
            Editor theme
          </p>
          {editorThemes.map((theme) => {
            const selected = theme.id === editorTheme;
            return (
              <button
                key={theme.id}
                type="button"
                role="option"
                aria-selected={selected}
                onClick={() => {
                  setEditorTheme(theme.id);
                  setOpen(false);
                }}
                className={`flex w-full items-center gap-2.5 rounded-lg px-2.5 py-2 text-left text-sm transition-colors ${
                  selected ? 'bg-brand-500/15 text-brand-200' : 'text-slate-300 hover:bg-ink-700'
                }`}
              >
                <IdeIcon icon={theme.icon} className="h-5 w-5 shrink-0" />
                <span className="flex-1">{theme.label}</span>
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
