/**
 * Landing page: hero, create/join controls and a short feature overview.
 */
import RoomJoinForm from '../components/RoomJoinForm';
import AppThemePicker from '../components/AppThemePicker';

const FEATURES = [
  {
    title: 'Real-time editing',
    description: 'Every keystroke syncs instantly between everyone in the room over WebSockets.',
    icon: (
      <path
        d="M4 7h16M4 12h10M4 17h7"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    ),
  },
  {
    title: '15+ languages',
    description: 'Full Monaco syntax highlighting for JavaScript, Python, Go, Rust, C++ and more.',
    icon: (
      <path
        d="m9 7-5 5 5 5M15 7l5 5-5 5"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    ),
  },
  {
    title: 'Run code safely',
    description: 'Execute your code in a sandboxed runtime and see output in a built-in terminal.',
    icon: (
      <path
        d="M6 4l12 8-12 8V4Z"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
    ),
  },
];

export default function LandingPage() {
  return (
    <div className="relative min-h-full overflow-hidden">
      <div className="absolute inset-0 grid-bg opacity-60" aria-hidden="true" />
      <div className="absolute inset-x-0 top-0 h-[520px] hero-glow" aria-hidden="true" />

      <div className="relative mx-auto flex min-h-screen max-w-5xl flex-col items-center px-5 py-10">
        {/* Nav */}
        <nav className="flex w-full items-center justify-between">
          <div className="flex items-center gap-2">
            <Logo />
            <span className="text-lg font-extrabold tracking-tight text-white">
              Codes<span className="text-brand-400">Saathi</span>
            </span>
          </div>
          <div className="flex items-center gap-2">
            <a
              href="https://wandbox.org"
              target="_blank"
              rel="noreferrer"
              className="pill hidden hover:border-brand-400/40 sm:inline-flex"
            >
              <span className="h-2 w-2 rounded-full bg-accent-green" />
              Powered by sandboxed execution
            </a>
            <AppThemePicker />
          </div>
        </nav>

        {/* Hero */}
        <div className="mt-16 flex flex-col items-center text-center sm:mt-24">
          <span className="pill mb-6 animate-fade-in border-brand-400/30 bg-brand-500/10 text-brand-200">
            Collaborative code editor
          </span>
          <h1 className="max-w-3xl text-4xl font-extrabold leading-tight tracking-tight text-white sm:text-6xl">
            Code together,
            <span className="bg-gradient-to-r from-brand-400 to-accent-purple bg-clip-text text-transparent">
              {' '}
              in real time.
            </span>
          </h1>
          <p className="mt-5 max-w-xl text-base text-slate-400 sm:text-lg">
            CodesSaathi is a shared code editor for pair programming, interviews and teaching.
            Create a room, send the key to a partner, and edit the same document together — then run
            it in a built-in terminal.
          </p>
        </div>

        {/* Create / Join card */}
        <div className="mt-10 w-full max-w-md animate-fade-in">
          <div className="card p-6 sm:p-7">
            <RoomJoinForm />
          </div>
          <p className="mt-3 text-center text-xs text-slate-600">
            No sign-up required · Rooms are private to anyone with the key
          </p>
        </div>

        {/* Features */}
        <div className="mt-16 grid w-full gap-4 sm:grid-cols-3">
          {FEATURES.map((feature) => (
            <div key={feature.title} className="card p-5">
              <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-xl border border-brand-400/30 bg-brand-500/10 text-brand-300">
                <svg viewBox="0 0 24 24" fill="none" className="h-5 w-5">
                  {feature.icon}
                </svg>
              </div>
              <h3 className="text-sm font-semibold text-slate-100">{feature.title}</h3>
              <p className="mt-1 text-sm text-slate-400">{feature.description}</p>
            </div>
          ))}
        </div>

        <footer className="mt-auto pt-16 text-center text-xs text-slate-600">
          Built with React, TypeScript, Socket.IO &amp; Monaco · A portfolio project.
        </footer>
      </div>
    </div>
  );
}

function Logo() {
  return (
    <svg viewBox="0 0 32 32" className="h-8 w-8" aria-hidden="true">
      <defs>
        <linearGradient id="lg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5b8cff" />
          <stop offset="100%" stopColor="#a87bff" />
        </linearGradient>
      </defs>
      <rect width="32" height="32" rx="9" fill="#111729" />
      <path d="M12 11 7 16l5 5" fill="none" stroke="url(#lg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <path d="M20 11l5 5-5 5" fill="none" stroke="url(#lg)" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
      <circle cx="16" cy="16" r="1.6" fill="#3ddc97" />
    </svg>
  );
}
