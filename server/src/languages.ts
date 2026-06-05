/**
 * Maps the Monaco editor language id used by the client to the candidate
 * language aliases understood by the Piston execution API. We keep a list of
 * aliases per language because Piston's public instance occasionally renames
 * runtimes; the resolver picks the first alias that matches an available
 * runtime, so execution keeps working without code changes.
 */
export const pistonAliases: Record<string, string[]> = {
  javascript: ['javascript', 'node', 'js'],
  typescript: ['typescript', 'ts'],
  python: ['python', 'python3', 'py'],
  java: ['java'],
  c: ['c'],
  cpp: ['c++', 'cpp'],
  csharp: ['csharp', 'cs', 'mono', 'csharp.net'],
  php: ['php'],
  go: ['go', 'golang'],
  rust: ['rust', 'rs'],
  sql: ['sqlite3', 'sqlite', 'sql'],
  bash: ['bash', 'sh'],
};

/**
 * Maps the Monaco editor language id to the Wandbox `language` field. Wandbox
 * (https://wandbox.org) is a free, keyless, sandboxed compile/run service used
 * as the default execution provider. The exact compiler is resolved at runtime
 * from Wandbox's compiler list, so versions don't need to be hard-coded.
 */
export const wandboxLanguages: Record<string, string> = {
  javascript: 'JavaScript',
  typescript: 'TypeScript',
  python: 'Python',
  java: 'Java',
  c: 'C',
  cpp: 'C++',
  csharp: 'C#',
  php: 'PHP',
  go: 'Go',
  rust: 'Rust',
  sql: 'SQL',
  bash: 'Bash script',
};

/** Languages that have meaning in the editor but cannot be "executed". */
export const nonExecutableLanguages = new Set<string>([
  'html',
  'css',
  'json',
  'markdown',
]);

/**
 * Filenames passed to Piston. Compiled languages (Java, C#, ...) can be picky
 * about the source filename, so we provide sensible defaults per language.
 */
export const fileNames: Record<string, string> = {
  javascript: 'main.js',
  typescript: 'main.ts',
  python: 'main.py',
  java: 'Main.java',
  c: 'main.c',
  cpp: 'main.cpp',
  csharp: 'main.cs',
  php: 'main.php',
  go: 'main.go',
  rust: 'main.rs',
  sql: 'main.sql',
  bash: 'main.sh',
};

export function isExecutable(language: string): boolean {
  const lang = language.toLowerCase();
  return !nonExecutableLanguages.has(lang) && Boolean(pistonAliases[lang]);
}
