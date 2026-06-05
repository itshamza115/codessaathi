/**
 * Theme catalogue.
 *
 *  - `appThemes`    : whole-app color schemes (swap via <html data-theme>).
 *  - `editorThemes` : Monaco color schemes that mimic popular IDEs/editors.
 */

/* ----------------------------- App themes ----------------------------- */

export interface AppTheme {
  id: string;
  label: string;
  /** [background, primary accent, secondary accent] preview swatches. */
  swatches: [string, string, string];
}

export const appThemes: AppTheme[] = [
  { id: 'aurora', label: 'Aurora', swatches: ['#0a0e1a', '#5b8cff', '#a87bff'] },
  { id: 'ocean', label: 'Ocean', swatches: ['#07101c', '#28a0fa', '#5aaaff'] },
  { id: 'forest', label: 'Forest', swatches: ['#091116', '#26c682', '#2dd4bf'] },
  { id: 'ember', label: 'Ember', swatches: ['#170c0d', '#f85860', '#ff9258'] },
  { id: 'nebula', label: 'Nebula', swatches: ['#110c1b', '#9864fa', '#f472b6'] },
  { id: 'solar', label: 'Solar', swatches: ['#171109', '#faaa32', '#ff8a5c'] },
];

export const DEFAULT_APP_THEME = 'aurora';

export function isAppTheme(id: string): boolean {
  return appThemes.some((theme) => theme.id === id);
}

/* --------------------------- Editor themes ---------------------------- */

export interface MonacoThemeData {
  base: 'vs' | 'vs-dark' | 'hc-black';
  inherit: boolean;
  rules: { token: string; foreground?: string; fontStyle?: string }[];
  colors: Record<string, string>;
}

export interface EditorTheme {
  id: string;
  label: string;
  /** Key understood by <IdeIcon />. */
  icon: string;
  /** When true the theme is rebuilt from the active app theme at runtime. */
  dynamic?: boolean;
  data: MonacoThemeData;
}

/** Registered Monaco theme name for a given editor-theme id. */
export const monacoThemeName = (id: string) => `cs-${id}`;

export const DEFAULT_EDITOR_THEME = 'codesaathi';

export const editorThemes: EditorTheme[] = [
  {
    id: 'codesaathi',
    label: 'CodesSaathi',
    icon: 'codesaathi',
    dynamic: true,
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6b7794', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'a87bff' },
        { token: 'string', foreground: '3ddc97' },
        { token: 'number', foreground: 'ffd479' },
        { token: 'type', foreground: '8fabff' },
      ],
      colors: {
        'editor.background': '#0a0e1a',
        'editor.foreground': '#e2e8f0',
        'editorLineNumber.foreground': '#3a466b',
        'editorLineNumber.activeForeground': '#8fabff',
        'editor.selectionBackground': '#27314d',
        'editor.lineHighlightBackground': '#0d1220',
        'editorCursor.foreground': '#5b8cff',
      },
    },
  },
  {
    id: 'vscode-dark',
    label: 'VS Code Dark+',
    icon: 'vscode',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6A9955', fontStyle: 'italic' },
        { token: 'keyword', foreground: '569CD6' },
        { token: 'string', foreground: 'CE9178' },
        { token: 'number', foreground: 'B5CEA8' },
        { token: 'type', foreground: '4EC9B0' },
        { token: 'regexp', foreground: 'D16969' },
      ],
      colors: {
        'editor.background': '#1E1E1E',
        'editor.foreground': '#D4D4D4',
        'editorLineNumber.foreground': '#858585',
        'editor.selectionBackground': '#264F78',
        'editor.lineHighlightBackground': '#2A2A2A',
        'editorCursor.foreground': '#AEAFAD',
      },
    },
  },
  {
    id: 'vscode-light',
    label: 'VS Code Light',
    icon: 'vscode',
    data: {
      base: 'vs',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '008000', fontStyle: 'italic' },
        { token: 'keyword', foreground: '0000FF' },
        { token: 'string', foreground: 'A31515' },
        { token: 'number', foreground: '098658' },
        { token: 'type', foreground: '267F99' },
      ],
      colors: {
        'editor.background': '#FFFFFF',
        'editor.foreground': '#000000',
        'editorLineNumber.foreground': '#237893',
        'editor.selectionBackground': '#ADD6FF',
        'editor.lineHighlightBackground': '#F3F3F3',
        'editorCursor.foreground': '#000000',
      },
    },
  },
  {
    id: 'monokai',
    label: 'Monokai (Sublime)',
    icon: 'sublime',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '75715E', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'F92672' },
        { token: 'string', foreground: 'E6DB74' },
        { token: 'number', foreground: 'AE81FF' },
        { token: 'type', foreground: '66D9EF', fontStyle: 'italic' },
        { token: 'operator', foreground: 'F92672' },
      ],
      colors: {
        'editor.background': '#272822',
        'editor.foreground': '#F8F8F2',
        'editorLineNumber.foreground': '#90908A',
        'editor.selectionBackground': '#49483E',
        'editor.lineHighlightBackground': '#3E3D32',
        'editorCursor.foreground': '#F8F8F0',
      },
    },
  },
  {
    id: 'dracula',
    label: 'Dracula',
    icon: 'dracula',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '6272A4', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'FF79C6' },
        { token: 'string', foreground: 'F1FA8C' },
        { token: 'number', foreground: 'BD93F9' },
        { token: 'type', foreground: '8BE9FD', fontStyle: 'italic' },
        { token: 'operator', foreground: 'FF79C6' },
      ],
      colors: {
        'editor.background': '#282A36',
        'editor.foreground': '#F8F8F2',
        'editorLineNumber.foreground': '#6272A4',
        'editor.selectionBackground': '#44475A',
        'editor.lineHighlightBackground': '#44475A',
        'editorCursor.foreground': '#F8F8F2',
      },
    },
  },
  {
    id: 'one-dark',
    label: 'One Dark (Atom)',
    icon: 'atom',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '5C6370', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'C678DD' },
        { token: 'string', foreground: '98C379' },
        { token: 'number', foreground: 'D19A66' },
        { token: 'type', foreground: 'E5C07B' },
        { token: 'operator', foreground: '56B6C2' },
      ],
      colors: {
        'editor.background': '#282C34',
        'editor.foreground': '#ABB2BF',
        'editorLineNumber.foreground': '#495162',
        'editor.selectionBackground': '#3E4451',
        'editor.lineHighlightBackground': '#2C313A',
        'editorCursor.foreground': '#528BFF',
      },
    },
  },
  {
    id: 'github-dark',
    label: 'GitHub Dark',
    icon: 'github',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '8B949E', fontStyle: 'italic' },
        { token: 'keyword', foreground: 'FF7B72' },
        { token: 'string', foreground: 'A5D6FF' },
        { token: 'number', foreground: '79C0FF' },
        { token: 'type', foreground: 'FFA657' },
        { token: 'regexp', foreground: '7EE787' },
      ],
      colors: {
        'editor.background': '#0D1117',
        'editor.foreground': '#C9D1D9',
        'editorLineNumber.foreground': '#484F58',
        'editor.selectionBackground': '#163356',
        'editor.lineHighlightBackground': '#161B22',
        'editorCursor.foreground': '#C9D1D9',
      },
    },
  },
  {
    id: 'nord',
    label: 'Nord',
    icon: 'nord',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '616E88', fontStyle: 'italic' },
        { token: 'keyword', foreground: '81A1C1' },
        { token: 'string', foreground: 'A3BE8C' },
        { token: 'number', foreground: 'B48EAD' },
        { token: 'type', foreground: '8FBCBB' },
        { token: 'operator', foreground: '81A1C1' },
      ],
      colors: {
        'editor.background': '#2E3440',
        'editor.foreground': '#D8DEE9',
        'editorLineNumber.foreground': '#4C566A',
        'editor.selectionBackground': '#434C5E',
        'editor.lineHighlightBackground': '#3B4252',
        'editorCursor.foreground': '#D8DEE9',
      },
    },
  },
  {
    id: 'solarized-dark',
    label: 'Solarized Dark',
    icon: 'solarized',
    data: {
      base: 'vs-dark',
      inherit: true,
      rules: [
        { token: 'comment', foreground: '586E75', fontStyle: 'italic' },
        { token: 'keyword', foreground: '859900' },
        { token: 'string', foreground: '2AA198' },
        { token: 'number', foreground: 'D33682' },
        { token: 'type', foreground: 'B58900' },
        { token: 'operator', foreground: '859900' },
      ],
      colors: {
        'editor.background': '#002B36',
        'editor.foreground': '#93A1A1',
        'editorLineNumber.foreground': '#586E75',
        'editor.selectionBackground': '#073642',
        'editor.lineHighlightBackground': '#073642',
        'editorCursor.foreground': '#93A1A1',
      },
    },
  },
];

const editorThemeById = new Map(editorThemes.map((theme) => [theme.id, theme]));

export function getEditorTheme(id: string): EditorTheme | undefined {
  return editorThemeById.get(id);
}

export function getEditorThemeLabel(id: string): string {
  return editorThemeById.get(id)?.label ?? id;
}
