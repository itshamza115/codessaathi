/**
 * Terminal-style output panel. Renders the result of a code run: program
 * output, compilation/runtime errors, status, language and timing. Includes an
 * optional stdin box and a clear button.
 */
import { useState } from 'react';
import type { ExecuteResult } from '../utils/execute';
import { getLanguageLabel } from '../utils/languageOptions';

interface TerminalProps {
  result: ExecuteResult | null;
  isRunning: boolean;
  language: string;
  stdin: string;
  onStdinChange: (value: string) => void;
  onClear: () => void;
  onCollapse?: () => void;
}

interface StatusBadge {
  label: string;
  className: string;
}

function getStatusBadge(result: ExecuteResult | null, isRunning: boolean): StatusBadge {
  if (isRunning) {
    return { label: 'Running…', className: 'border-brand-400/40 bg-brand-500/10 text-brand-300' };
  }
  if (!result) {
    return { label: 'Idle', className: 'border-ink-600 bg-ink-800 text-slate-400' };
  }
  if (result.errorType === 'unsupported') {
    return { label: 'Not Supported', className: 'border-amber-500/40 bg-amber-500/10 text-amber-300' };
  }
  if (result.errorType === 'compile') {
    return { label: 'Compilation Error', className: 'border-red-500/40 bg-red-500/10 text-red-400' };
  }
  if (result.status === 'error' || result.errorType === 'runtime') {
    return { label: 'Runtime Error', className: 'border-red-500/40 bg-red-500/10 text-red-400' };
  }
  if (!result.output.trim() && !result.error.trim()) {
    return { label: 'No output', className: 'border-ink-600 bg-ink-800 text-slate-400' };
  }
  return { label: 'Success', className: 'border-accent-green/40 bg-accent-green/10 text-accent-green' };
}

export default function Terminal({
  result,
  isRunning,
  language,
  stdin,
  onStdinChange,
  onClear,
  onCollapse,
}: TerminalProps) {
  const [showStdin, setShowStdin] = useState(false);
  const badge = getStatusBadge(result, isRunning);

  return (
    <div className="flex h-full flex-col bg-ink-950">
      {/* Header */}
      <div className="flex items-center gap-3 border-b border-ink-700 bg-ink-900/80 px-4 py-2">
        <div className="flex items-center gap-2 text-sm font-semibold text-slate-200">
          <span className="flex gap-1.5">
            <span className="h-2.5 w-2.5 rounded-full bg-red-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-500/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-accent-green/80" />
          </span>
          <span className="ml-1">Output</span>
        </div>

        <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${badge.className}`}>
          {badge.label}
        </span>

        {result && !isRunning && (
          <span className="hidden text-xs text-slate-500 sm:inline">
            {getLanguageLabel(result.language || language)} · {result.executionTime}
          </span>
        )}

        <div className="ml-auto flex items-center gap-1">
          <button
            type="button"
            onClick={() => setShowStdin((value) => !value)}
            className={`btn-ghost px-2.5 py-1.5 text-xs ${showStdin ? 'text-brand-300' : ''}`}
            title="Toggle standard input"
          >
            stdin
          </button>
          <button
            type="button"
            onClick={onClear}
            className="btn-ghost px-2.5 py-1.5 text-xs"
            title="Clear the terminal"
          >
            <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
              <path
                fillRule="evenodd"
                d="M8 2a1 1 0 0 0-1 1v1H4a1 1 0 0 0 0 2h12a1 1 0 1 0 0-2h-3V3a1 1 0 0 0-1-1H8Zm6 6H6l.7 8.1A2 2 0 0 0 8.7 18h2.6a2 2 0 0 0 2-1.9L14 8Z"
                clipRule="evenodd"
              />
            </svg>
            Clear
          </button>
          {onCollapse && (
            <button
              type="button"
              onClick={onCollapse}
              className="btn-ghost px-2 py-1.5 text-xs"
              title="Hide the terminal"
              aria-label="Hide the terminal"
            >
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
                <path
                  fillRule="evenodd"
                  d="M5.3 12.7a1 1 0 0 1 0-1.4l4-4a1 1 0 0 1 1.4 0l4 4a1 1 0 0 1-1.4 1.4L10 9.42l-3.3 3.3a1 1 0 0 1-1.4 0Z"
                  clipRule="evenodd"
                />
              </svg>
            </button>
          )}
        </div>
      </div>

      {/* Optional stdin */}
      {showStdin && (
        <div className="border-b border-ink-700 bg-ink-900/60 px-4 py-2">
          <label className="mb-1 block text-[11px] uppercase tracking-wide text-slate-500">
            Standard input (stdin)
          </label>
          <textarea
            value={stdin}
            onChange={(event) => onStdinChange(event.target.value)}
            rows={2}
            placeholder="Optional input passed to the program…"
            className="scrollbar-slim w-full resize-none rounded-lg border border-ink-700 bg-ink-850 px-3 py-2 font-mono text-xs text-slate-200 placeholder:text-slate-600 focus:border-brand-400 focus:outline-none"
            spellCheck={false}
          />
        </div>
      )}

      {/* Output body */}
      <div className="scrollbar-slim flex-1 overflow-auto px-4 py-3 font-mono text-[13px] leading-relaxed">
        {isRunning ? (
          <div className="flex items-center gap-2 text-brand-300">
            <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none">
              <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
              <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
            </svg>
            Running your code…
          </div>
        ) : !result ? (
          <p className="text-slate-600">
            <span className="text-brand-400">$</span> Press{' '}
            <span className="text-slate-400">Run</span> to execute your code. Output, errors and
            execution status will appear here.
          </p>
        ) : (
          <div className="space-y-2 whitespace-pre-wrap break-words">
            {result.output && <pre className="m-0 whitespace-pre-wrap text-slate-100">{result.output}</pre>}
            {result.error && (
              <pre className="m-0 whitespace-pre-wrap text-red-400">{result.error}</pre>
            )}
            {!result.output.trim() && !result.error.trim() && (
              <p className="text-slate-600">No output.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
