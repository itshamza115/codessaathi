/**
 * Monaco-based collaborative editor.
 *
 * The editor is *uncontrolled* — Monaco owns the text. The parent talks to it
 * through an imperative handle (apply remote code, select all, copy, paste,
 * clear). A `suppressRef` flag distinguishes programmatic (remote) edits from
 * genuine local typing so remote updates never re-broadcast.
 *
 * Theming: all IDE color schemes are registered up-front (beforeMount). The
 * active one follows the `editorTheme` from ThemeProvider. The built-in
 * "CodesSaathi" theme is rebuilt from the current app theme's CSS variables so
 * it always harmonizes with the rest of the UI.
 */
import { forwardRef, useEffect, useImperativeHandle, useRef } from 'react';
import MonacoEditor, { type OnMount } from '@monaco-editor/react';
import { useTheme } from './ThemeProvider';
import { editorThemes, monacoThemeName, type MonacoThemeData } from '../utils/themes';

type MonacoEditorInstance = Parameters<OnMount>[0];
type MonacoNamespace = Parameters<OnMount>[1];

export interface EditorHandle {
  applyRemoteCode: (code: string) => void;
  getCode: () => string;
  selectAll: () => void;
  getCopyText: () => string;
  insertText: (text: string) => void;
  focus: () => void;
  clearAll: () => void;
  setContent: (text: string) => void;
}

interface CodeEditorProps {
  language: string;
  defaultValue: string;
  onCodeChange: (code: string) => void;
}

/** Reads a "R G B" CSS variable and returns a #rrggbb string. */
function cssVarToHex(name: string): string | null {
  const raw = getComputedStyle(document.documentElement).getPropertyValue(name).trim();
  if (!raw) return null;
  const parts = raw.split(/\s+/).map(Number);
  if (parts.length < 3 || parts.some((n) => Number.isNaN(n))) return null;
  return (
    '#' +
    parts
      .slice(0, 3)
      .map((n) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, '0'))
      .join('')
  );
}

const noHash = (hex: string) => hex.replace('#', '');

/** Builds the default "CodesSaathi" editor theme from the active app palette. */
function buildDynamicTheme(fallback: MonacoThemeData): MonacoThemeData {
  const ink900 = cssVarToHex('--ink-900');
  if (!ink900) return fallback; // CSS not ready — use the static fallback
  const ink850 = cssVarToHex('--ink-850') ?? '#0d1220';
  const ink600 = cssVarToHex('--ink-600') ?? '#27314d';
  const brand400 = cssVarToHex('--brand-400') ?? '#5b8cff';
  const brand300 = cssVarToHex('--brand-300') ?? '#8fabff';
  const purple = cssVarToHex('--accent-purple') ?? '#a87bff';
  const green = cssVarToHex('--accent-green') ?? '#3ddc97';
  return {
    base: 'vs-dark',
    inherit: true,
    rules: [
      { token: 'comment', foreground: '6b7794', fontStyle: 'italic' },
      { token: 'keyword', foreground: noHash(purple) },
      { token: 'string', foreground: noHash(green) },
      { token: 'number', foreground: 'ffd479' },
      { token: 'type', foreground: noHash(brand300) },
    ],
    colors: {
      'editor.background': ink900,
      'editor.foreground': '#e2e8f0',
      'editorLineNumber.foreground': '#3a466b',
      'editorLineNumber.activeForeground': brand300,
      'editor.selectionBackground': ink600,
      'editor.lineHighlightBackground': ink850,
      'editorCursor.foreground': brand400,
    },
  };
}

function registerThemes(monaco: MonacoNamespace) {
  for (const theme of editorThemes) {
    const data = theme.dynamic ? buildDynamicTheme(theme.data) : theme.data;
    monaco.editor.defineTheme(monacoThemeName(theme.id), data as never);
  }
}

const CodeEditor = forwardRef<EditorHandle, CodeEditorProps>(function CodeEditor(
  { language, defaultValue, onCodeChange },
  ref,
) {
  const editorRef = useRef<MonacoEditorInstance | null>(null);
  const monacoRef = useRef<MonacoNamespace | null>(null);
  const suppressRef = useRef(false);
  const { editorTheme, appTheme } = useTheme();

  useImperativeHandle(
    ref,
    () => ({
      applyRemoteCode(code: string) {
        const editor = editorRef.current;
        if (!editor) return;
        const model = editor.getModel();
        if (!model || model.getValue() === code) return;
        suppressRef.current = true;
        const selections = editor.getSelections();
        model.pushEditOperations(
          selections,
          [{ range: model.getFullModelRange(), text: code, forceMoveMarkers: true }],
          () => selections,
        );
        suppressRef.current = false;
      },
      getCode() {
        return editorRef.current?.getModel()?.getValue() ?? '';
      },
      selectAll() {
        const editor = editorRef.current;
        const model = editor?.getModel();
        if (!editor || !model) return;
        editor.setSelection(model.getFullModelRange());
        editor.focus();
      },
      getCopyText() {
        const editor = editorRef.current;
        const model = editor?.getModel();
        if (!editor || !model) return '';
        const selection = editor.getSelection();
        if (selection && !selection.isEmpty()) {
          return model.getValueInRange(selection);
        }
        return model.getValue();
      },
      insertText(text: string) {
        const editor = editorRef.current;
        if (!editor) return;
        const selection = editor.getSelection();
        if (!selection) return;
        editor.executeEdits('paste-button', [
          { range: selection, text, forceMoveMarkers: true },
        ]);
        editor.focus();
      },
      focus() {
        editorRef.current?.focus();
      },
      clearAll() {
        const editor = editorRef.current;
        const model = editor?.getModel();
        if (!editor || !model || model.getValue() === '') return;
        editor.executeEdits('clear-all', [
          { range: model.getFullModelRange(), text: '', forceMoveMarkers: true },
        ]);
        editor.focus();
      },
      setContent(text: string) {
        const editor = editorRef.current;
        const model = editor?.getModel();
        if (!editor || !model || model.getValue() === text) return;
        // Not suppressed: a genuine local change, so it broadcasts to the room.
        editor.executeEdits('set-content', [
          { range: model.getFullModelRange(), text, forceMoveMarkers: true },
        ]);
      },
    }),
    [],
  );

  const handleBeforeMount = (monaco: MonacoNamespace) => {
    monacoRef.current = monaco;
    registerThemes(monaco);
  };

  const handleMount: OnMount = (editor, monaco) => {
    editorRef.current = editor;
    monacoRef.current = monaco;
  };

  // Re-apply the theme when the editor theme changes, and rebuild the dynamic
  // "CodesSaathi" theme whenever the app palette changes.
  useEffect(() => {
    const monaco = monacoRef.current;
    if (!monaco) return;
    const dynamic = editorThemes.find((theme) => theme.dynamic);
    if (dynamic) {
      monaco.editor.defineTheme(monacoThemeName(dynamic.id), buildDynamicTheme(dynamic.data) as never);
    }
    monaco.editor.setTheme(monacoThemeName(editorTheme));
  }, [editorTheme, appTheme]);

  const handleChange = (value: string | undefined) => {
    if (suppressRef.current) return;
    onCodeChange(value ?? '');
  };

  return (
    <MonacoEditor
      language={language}
      defaultValue={defaultValue}
      theme={monacoThemeName(editorTheme)}
      beforeMount={handleBeforeMount}
      onMount={handleMount}
      onChange={handleChange}
      loading={
        <div className="flex h-full items-center justify-center text-sm text-slate-500">
          Loading editor…
        </div>
      }
      options={{
        fontSize: 14,
        fontFamily: '"JetBrains Mono", "Fira Code", monospace',
        fontLigatures: true,
        minimap: { enabled: false },
        lineNumbers: 'on',
        roundedSelection: true,
        scrollBeyondLastLine: false,
        smoothScrolling: true,
        cursorBlinking: 'smooth',
        cursorSmoothCaretAnimation: 'on',
        automaticLayout: true,
        padding: { top: 16, bottom: 16 },
        tabSize: 2,
        renderLineHighlight: 'line',
        scrollbar: { verticalScrollbarSize: 10, horizontalScrollbarSize: 10 },
      }}
    />
  );
});

export default CodeEditor;
