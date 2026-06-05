/**
 * A small, accessible confirmation modal. Supports a destructive ("danger")
 * tone and an optional "Don't ask me again" checkbox whose state is handed back
 * to `onConfirm` so the caller can persist the preference.
 *
 * Closes on Escape or backdrop click (treated as cancel).
 */
import { useEffect, useRef, useState, type ReactNode } from 'react';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  message: ReactNode;
  confirmLabel?: string;
  cancelLabel?: string;
  tone?: 'danger' | 'default';
  showDontAskAgain?: boolean;
  dontAskAgainLabel?: string;
  onConfirm: (dontAskAgain: boolean) => void;
  onCancel: () => void;
}

export default function ConfirmDialog({
  open,
  title,
  message,
  confirmLabel = 'Confirm',
  cancelLabel = 'Cancel',
  tone = 'default',
  showDontAskAgain = false,
  dontAskAgainLabel = "Don't ask me again",
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const [dontAskAgain, setDontAskAgain] = useState(false);
  const cancelRef = useRef<HTMLButtonElement>(null);

  // Reset the checkbox and focus a safe default each time the dialog opens.
  useEffect(() => {
    if (open) {
      setDontAskAgain(false);
      const id = window.setTimeout(() => cancelRef.current?.focus(), 0);
      return () => window.clearTimeout(id);
    }
  }, [open]);

  // Close on Escape.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onCancel();
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [open, onCancel]);

  if (!open) return null;

  const confirmClass =
    tone === 'danger'
      ? 'btn bg-red-500/90 text-white hover:bg-red-500 focus-visible:ring-red-400/70'
      : 'btn-primary';

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 px-4 backdrop-blur-sm"
      onMouseDown={onCancel}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirm-title"
        className="w-full max-w-md animate-fade-in rounded-2xl border border-ink-700 bg-ink-850 p-6 shadow-card"
        onMouseDown={(event) => event.stopPropagation()}
      >
        <div className="flex items-start gap-3">
          {tone === 'danger' && (
            <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-red-500/15 text-red-400">
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-5 w-5">
                <path
                  fillRule="evenodd"
                  d="M8.5 2.8a1.7 1.7 0 0 1 3 0l6.1 11a1.7 1.7 0 0 1-1.5 2.5H3.9a1.7 1.7 0 0 1-1.5-2.5l6.1-11ZM10 7a.9.9 0 0 0-.9.9v3a.9.9 0 0 0 1.8 0v-3A.9.9 0 0 0 10 7Zm0 7.5a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z"
                  clipRule="evenodd"
                />
              </svg>
            </span>
          )}
          <div className="flex-1">
            <h2 id="confirm-title" className="text-base font-semibold text-white">
              {title}
            </h2>
            <p className="mt-1.5 text-sm text-slate-400">{message}</p>
          </div>
        </div>

        {showDontAskAgain && (
          <label className="mt-4 flex cursor-pointer select-none items-center gap-2.5 text-sm text-slate-300">
            <input
              type="checkbox"
              checked={dontAskAgain}
              onChange={(event) => setDontAskAgain(event.target.checked)}
              className="h-4 w-4 rounded border-ink-600 bg-ink-800 text-brand-500 accent-brand-500 focus:ring-brand-400/40"
            />
            {dontAskAgainLabel}
          </label>
        )}

        <div className="mt-6 flex justify-end gap-2.5">
          <button ref={cancelRef} type="button" onClick={onCancel} className="btn-secondary">
            {cancelLabel}
          </button>
          <button type="button" onClick={() => onConfirm(dontAskAgain)} className={confirmClass}>
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
