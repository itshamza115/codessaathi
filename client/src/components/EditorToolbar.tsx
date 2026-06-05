/**
 * Slim toolbar above the editor: the IDE theme selector on the left, and quick
 * actions (Select All, Copy, Paste, Delete) on the right.
 */
import EditorThemeSelector from './EditorThemeSelector';

interface EditorToolbarProps {
  onSelectAll: () => void;
  onCopy: () => void;
  onPaste: () => void;
  onDelete: () => void;
}

export default function EditorToolbar({
  onSelectAll,
  onCopy,
  onPaste,
  onDelete,
}: EditorToolbarProps) {
  return (
    <div className="flex items-center justify-between gap-2 border-b border-ink-800 bg-ink-900/60 px-2 py-1.5">
      <EditorThemeSelector />

      <div className="flex items-center gap-1">
        <ToolbarButton label="Select All" onClick={onSelectAll} title="Select all code (Ctrl/⌘ + A)">
          <svg viewBox="0 0 20 20" fill="none" className="h-3.5 w-3.5">
            <rect x="3" y="3" width="14" height="14" rx="2" stroke="currentColor" strokeWidth="1.5" strokeDasharray="2.5 2" />
            <path d="M7 10.5 9 12.5 13.5 8" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </ToolbarButton>

        <ToolbarButton label="Copy" onClick={onCopy} title="Copy code to clipboard (Ctrl/⌘ + C)">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path d="M7 5V3a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-2v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2Zm1 0h4a1 1 0 0 1 1 1v4h2V4H8v1Z" />
          </svg>
        </ToolbarButton>

        <ToolbarButton label="Paste" onClick={onPaste} title="Paste from clipboard (Ctrl/⌘ + V)">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path d="M8 2a2 2 0 0 0-1.9 1.4H5a2 2 0 0 0-2 2V16a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V5.4a2 2 0 0 0-2-2h-1.1A2 2 0 0 0 12 2H8Zm0 2h4v1H8V4Z" />
          </svg>
        </ToolbarButton>

        <span className="mx-0.5 h-4 w-px bg-ink-700" aria-hidden="true" />

        <ToolbarButton label="Delete" onClick={onDelete} title="Clear all code" tone="danger">
          <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
            <path
              fillRule="evenodd"
              d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h12a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm6 6H6l.7 8.1A2 2 0 0 0 8.7 18h2.6a2 2 0 0 0 2-1.9L14 8Z"
              clipRule="evenodd"
            />
          </svg>
        </ToolbarButton>
      </div>
    </div>
  );
}

function ToolbarButton({
  label,
  title,
  onClick,
  children,
  tone = 'default',
}: {
  label: string;
  title: string;
  onClick: () => void;
  children: React.ReactNode;
  tone?: 'default' | 'danger';
}) {
  const toneClass =
    tone === 'danger'
      ? 'text-slate-400 hover:bg-red-500/15 hover:text-red-400'
      : 'text-slate-400 hover:bg-ink-700 hover:text-slate-100';
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      className={`flex items-center gap-1.5 rounded-md px-2 py-1 text-xs font-medium transition-colors ${toneClass}`}
    >
      {children}
      <span className="hidden sm:inline">{label}</span>
    </button>
  );
}
