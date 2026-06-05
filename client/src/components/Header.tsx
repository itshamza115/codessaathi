/**
 * Room editor header: brand/home link, room key + copy controls, connection and
 * presence indicators, language selector, share-output toggle and Run button.
 */
import { Link } from 'react-router-dom';
import LanguageSelector from './LanguageSelector';
import AppThemePicker from './AppThemePicker';

interface HeaderProps {
  roomId: string;
  users: number;
  connected: boolean;
  language: string;
  onLanguageChange: (language: string) => void;
  onRun: () => void;
  isRunning: boolean;
  runnable: boolean;
  shareOutput: boolean;
  onToggleShare: () => void;
  onCopyLink: () => void;
  onCopyKey: () => void;
}

export default function Header({
  roomId,
  users,
  connected,
  language,
  onLanguageChange,
  onRun,
  isRunning,
  runnable,
  shareOutput,
  onToggleShare,
  onCopyLink,
  onCopyKey,
}: HeaderProps) {
  return (
    <header className="relative z-30 flex flex-wrap items-center gap-x-4 gap-y-3 border-b border-ink-700 bg-ink-900/90 px-4 py-3 backdrop-blur">
      {/* Brand */}
      <Link to="/" className="group flex items-center gap-2">
        <Logo />
        <span className="text-lg font-extrabold tracking-tight text-white">
          Codes<span className="text-brand-400">Saathi</span>
        </span>
      </Link>

      {/* Room key + copy controls */}
      <div className="flex items-center gap-2">
        <div className="pill border-brand-400/30 bg-brand-500/10">
          <span className="text-[10px] uppercase tracking-wider text-slate-400">Room</span>
          <span className="font-mono text-sm font-semibold tracking-widest text-brand-200">
            {roomId}
          </span>
        </div>
        <button type="button" onClick={onCopyKey} className="btn-ghost px-2.5 py-1.5 text-xs" title="Copy room key">
          <CopyIcon /> Key
        </button>
        <button type="button" onClick={onCopyLink} className="btn-ghost px-2.5 py-1.5 text-xs" title="Copy room link">
          <LinkIcon /> Link
        </button>
      </div>

      {/* Right cluster */}
      <div className="ml-auto flex flex-wrap items-center gap-2 sm:gap-3">
        {/* Connection + presence */}
        <div className="pill" title={connected ? 'Connected to server' : 'Disconnected — reconnecting…'}>
          <span
            className={`h-2 w-2 rounded-full ${
              connected ? 'bg-accent-green shadow-[0_0_8px_#3ddc97]' : 'animate-pulse-soft bg-red-500'
            }`}
          />
          <span className="text-slate-300">
            {users} {users === 1 ? 'user' : 'users'} online
          </span>
        </div>

        <LanguageSelector value={language} onChange={onLanguageChange} />

        <AppThemePicker />

        {/* Share output toggle */}
        <button
          type="button"
          onClick={onToggleShare}
          className={`pill transition-colors ${
            shareOutput ? 'border-accent-green/50 text-accent-green' : 'hover:border-brand-400/40'
          }`}
          title="Share execution output with everyone in the room"
          aria-pressed={shareOutput}
        >
          <span
            className={`relative h-3.5 w-6 rounded-full transition-colors ${
              shareOutput ? 'bg-accent-green/70' : 'bg-ink-600'
            }`}
          >
            <span
              className={`absolute top-0.5 h-2.5 w-2.5 rounded-full bg-white transition-all ${
                shareOutput ? 'left-3' : 'left-0.5'
              }`}
            />
          </span>
          Share output
        </button>

        {/* Run */}
        <button
          type="button"
          onClick={onRun}
          disabled={isRunning || !runnable}
          className="btn-primary px-4 py-2"
          title={runnable ? 'Run the code' : 'This language cannot be executed'}
        >
          {isRunning ? (
            <>
              <svg viewBox="0 0 24 24" className="h-4 w-4 animate-spin" fill="none">
                <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="3" opacity="0.25" />
                <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="3" strokeLinecap="round" />
              </svg>
              Running
            </>
          ) : (
            <>
              <svg viewBox="0 0 20 20" fill="currentColor" className="h-4 w-4">
                <path d="M6.3 3.3A1 1 0 0 0 5 4.2v11.6a1 1 0 0 0 1.5.9l9.5-5.8a1 1 0 0 0 0-1.7L6.3 3.3Z" />
              </svg>
              Run Code
            </>
          )}
        </button>
      </div>
    </header>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-7 w-7" aria-hidden="true">
      <defs>
        <linearGradient id="hg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5b8cff" />
          <stop offset="100%" stopColor="#a87bff" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="8" fill="#111729" />
      <path d="M12 11 7 16l5 5" fill="none" stroke="url(#hg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 11l5 5-5 5" fill="none" stroke="url(#hg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="1.6" fill="#3ddc97" />
    </svg>
  );
}

function CopyIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
      <path d="M7 5V3a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v8a1 1 0 0 1-1 1h-2v2a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1h2Zm1 0h4a1 1 0 0 1 1 1v4h2V4H8v1Z" />
    </svg>
  );
}

function LinkIcon() {
  return (
    <svg viewBox="0 0 20 20" fill="currentColor" className="h-3.5 w-3.5">
      <path d="M8.5 11.5a3 3 0 0 0 4.24 0l2.83-2.83a3 3 0 1 0-4.24-4.24l-1.3 1.3a1 1 0 0 0 1.42 1.42l1.29-1.3a1 1 0 1 1 1.42 1.42l-2.83 2.82a1 1 0 0 1-1.42 0 1 1 0 0 0-1.41 1.42Z" />
      <path d="M11.5 8.5a3 3 0 0 0-4.24 0L4.43 11.33a3 3 0 1 0 4.24 4.24l1.3-1.3a1 1 0 0 0-1.42-1.42l-1.29 1.3a1 1 0 1 1-1.42-1.42l2.83-2.82a1 1 0 0 1 1.42 0 1 1 0 0 0 1.41-1.42Z" />
    </svg>
  );
}
