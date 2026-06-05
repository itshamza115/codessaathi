/**
 * Holds the active app color theme and editor (IDE) theme, persists both to
 * localStorage, and applies the app theme to <html data-theme> (with
 * useLayoutEffect so there's no flash of the default theme on load).
 */
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react';
import {
  DEFAULT_APP_THEME,
  DEFAULT_EDITOR_THEME,
  isAppTheme,
  getEditorTheme,
} from '../utils/themes';

const APP_KEY = 'codesaathi:app-theme';
const EDITOR_KEY = 'codesaathi:editor-theme';

function readStored(key: string, fallback: string, isValid: (value: string) => boolean): string {
  try {
    const value = localStorage.getItem(key);
    if (value && isValid(value)) return value;
  } catch {
    /* storage unavailable */
  }
  return fallback;
}

interface ThemeContextValue {
  appTheme: string;
  setAppTheme: (id: string) => void;
  editorTheme: string;
  setEditorTheme: (id: string) => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function ThemeProvider({ children }: { children: ReactNode }) {
  const [appTheme, setAppThemeState] = useState(() =>
    readStored(APP_KEY, DEFAULT_APP_THEME, isAppTheme),
  );
  const [editorTheme, setEditorThemeState] = useState(() =>
    readStored(EDITOR_KEY, DEFAULT_EDITOR_THEME, (value) => Boolean(getEditorTheme(value))),
  );

  useLayoutEffect(() => {
    document.documentElement.dataset.theme = appTheme;
  }, [appTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(APP_KEY, appTheme);
    } catch {
      /* ignore */
    }
  }, [appTheme]);

  useEffect(() => {
    try {
      localStorage.setItem(EDITOR_KEY, editorTheme);
    } catch {
      /* ignore */
    }
  }, [editorTheme]);

  const setAppTheme = useCallback((id: string) => setAppThemeState(id), []);
  const setEditorTheme = useCallback((id: string) => setEditorThemeState(id), []);

  const value = useMemo(
    () => ({ appTheme, setAppTheme, editorTheme, setEditorTheme }),
    [appTheme, setAppTheme, editorTheme, setEditorTheme],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a <ThemeProvider>.');
  }
  return ctx;
}
