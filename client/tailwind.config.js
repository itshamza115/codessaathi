/** @type {import('tailwindcss').Config} */

// Colors resolve to CSS variables (space-separated RGB channels) so the whole
// palette can be re-themed at runtime by swapping the `data-theme` on <html>.
// The `<alpha-value>` placeholder keeps Tailwind's opacity modifiers working
// (e.g. bg-ink-900/80, text-brand-400/50).
const v = (name) => `rgb(var(${name}) / <alpha-value>)`;

export default {
  content: ['./index.html', './src/**/*.{ts,tsx}'],
  theme: {
    extend: {
      colors: {
        ink: {
          950: v('--ink-950'),
          900: v('--ink-900'),
          850: v('--ink-850'),
          800: v('--ink-800'),
          700: v('--ink-700'),
          600: v('--ink-600'),
        },
        brand: {
          DEFAULT: v('--brand-400'),
          50: v('--brand-50'),
          100: v('--brand-100'),
          200: v('--brand-200'),
          300: v('--brand-300'),
          400: v('--brand-400'),
          500: v('--brand-500'),
          600: v('--brand-600'),
          700: v('--brand-700'),
          800: v('--brand-800'),
        },
        accent: {
          purple: v('--accent-purple'),
          green: v('--accent-green'),
        },
      },
      fontFamily: {
        sans: ['Inter', 'system-ui', 'sans-serif'],
        mono: ['"JetBrains Mono"', '"Fira Code"', 'ui-monospace', 'monospace'],
      },
      boxShadow: {
        glow: '0 0 0 1px rgb(var(--brand-400) / 0.18), 0 18px 50px -12px rgb(var(--brand-500) / 0.45)',
        card: '0 10px 40px -15px rgba(0, 0, 0, 0.6)',
      },
      keyframes: {
        'fade-in': {
          '0%': { opacity: '0', transform: 'translateY(6px)' },
          '100%': { opacity: '1', transform: 'translateY(0)' },
        },
        'toast-in': {
          '0%': { opacity: '0', transform: 'translateX(16px)' },
          '100%': { opacity: '1', transform: 'translateX(0)' },
        },
        'pulse-soft': {
          '0%, 100%': { opacity: '1' },
          '50%': { opacity: '0.4' },
        },
      },
      animation: {
        'fade-in': 'fade-in 0.4s ease-out',
        'toast-in': 'toast-in 0.25s ease-out',
        'pulse-soft': 'pulse-soft 1.6s ease-in-out infinite',
      },
    },
  },
  plugins: [],
};
