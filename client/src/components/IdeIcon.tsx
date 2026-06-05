/**
 * Mini icons for the editor-theme dropdown. Each is a rounded tile in the
 * IDE's signature color with a simple emblem — recognizable at 16px without
 * shipping full brand logos.
 */
interface IdeIconProps {
  icon: string;
  className?: string;
}

export default function IdeIcon({ icon, className = 'h-5 w-5' }: IdeIconProps) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {ICONS[icon] ?? ICONS.codesaathi}
    </svg>
  );
}

const ICONS: Record<string, JSX.Element> = {
  codesaathi: (
    <>
      <defs>
        <linearGradient id="ide-cs" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#5b8cff" />
          <stop offset="100%" stopColor="#a87bff" />
        </linearGradient>
      </defs>
      <rect width="24" height="24" rx="6" fill="#0a0e1a" />
      <path d="M9 8 6 12l3 4M15 8l3 4-3 4" fill="none" stroke="url(#ide-cs)" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </>
  ),
  vscode: (
    <>
      <rect width="24" height="24" rx="6" fill="#1F2A3A" />
      <path
        d="M17.5 5.2 11 11l-3.2-2.6-1.4 1 2.8 2.6-2.8 2.6 1.4 1L11 13l6.5 5.8 1.7-.8V6l-1.7-.8Zm-.3 3.1v7.4L12.7 12l4.5-3.7Z"
        fill="#3B9EF0"
      />
    </>
  ),
  sublime: (
    <>
      <rect width="24" height="24" rx="6" fill="#241F1B" />
      <path d="M6 7.5 18 5v3.2L6 10.7V7.5Z" fill="#FF9800" />
      <path d="M6 13.3 18 10.8V14L6 16.5v-3.2Z" fill="#FFC766" />
    </>
  ),
  dracula: (
    <>
      <rect width="24" height="24" rx="6" fill="#282A36" />
      <path
        d="M12 8.5c1.4-2 3.6-2.4 5-1.6-.7.5-1 1.2-1 2.2 1 .2 1.7.7 2 1.6-1.8.3-2.8 1.4-3.4 2.8-.6-1-1.5-1.6-2.6-1.6s-2 .6-2.6 1.6c-.6-1.4-1.6-2.5-3.4-2.8.3-.9 1-1.4 2-1.6 0-1-.3-1.7-1-2.2 1.4-.8 3.6-.4 5 1.6Z"
        fill="#FF79C6"
      />
      <circle cx="9.7" cy="9.6" r="0.7" fill="#BD93F9" />
      <circle cx="14.3" cy="9.6" r="0.7" fill="#BD93F9" />
    </>
  ),
  atom: (
    <>
      <rect width="24" height="24" rx="6" fill="#161B22" />
      <circle cx="12" cy="12" r="1.7" fill="#61AFEF" />
      <g fill="none" stroke="#C678DD" strokeWidth="1.2">
        <ellipse cx="12" cy="12" rx="6.5" ry="2.7" />
        <ellipse cx="12" cy="12" rx="6.5" ry="2.7" transform="rotate(60 12 12)" />
        <ellipse cx="12" cy="12" rx="6.5" ry="2.7" transform="rotate(120 12 12)" />
      </g>
    </>
  ),
  github: (
    <>
      <rect width="24" height="24" rx="6" fill="#24292E" />
      <path
        d="M12 5.3a6.7 6.7 0 0 0-2.1 13.1c.33.06.46-.15.46-.33v-1.2c-1.86.4-2.25-.8-2.25-.8-.3-.78-.74-.98-.74-.98-.6-.42.05-.4.05-.4.67.04 1.02.69 1.02.69.6 1.02 1.57.73 1.95.56.06-.43.23-.73.42-.9-1.48-.17-3.04-.74-3.04-3.3 0-.73.26-1.32.69-1.79-.07-.17-.3-.85.06-1.78 0 0 .57-.18 1.85.68a6.4 6.4 0 0 1 3.36 0c1.28-.86 1.84-.68 1.84-.68.37.93.14 1.61.07 1.78.43.47.69 1.06.69 1.79 0 2.57-1.56 3.13-3.05 3.29.24.21.45.62.45 1.25v1.85c0 .18.12.39.46.32A6.7 6.7 0 0 0 12 5.3Z"
        fill="#fff"
      />
    </>
  ),
  nord: (
    <>
      <rect width="24" height="24" rx="6" fill="#3B4252" />
      <g stroke="#88C0D0" strokeWidth="1.2" strokeLinecap="round">
        <path d="M12 5v14M5 12h14M7.2 7.2l9.6 9.6M16.8 7.2 7.2 16.8" />
      </g>
    </>
  ),
  solarized: (
    <>
      <rect width="24" height="24" rx="6" fill="#073642" />
      <circle cx="12" cy="12" r="3" fill="#B58900" />
      <g stroke="#B58900" strokeWidth="1.3" strokeLinecap="round">
        <path d="M12 4.5v2M12 17.5v2M4.5 12h2M17.5 12h2M6.8 6.8l1.4 1.4M15.8 15.8l1.4 1.4M17.2 6.8l-1.4 1.4M8.2 15.8l-1.4 1.4" />
      </g>
    </>
  ),
};
