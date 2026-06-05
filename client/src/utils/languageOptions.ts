/**
 * The languages offered in the editor. `id` is the Monaco language id (used for
 * syntax highlighting) and also the key sent to the backend, which maps it to a
 * Piston runtime. `executable` flags whether "Run" is available for it.
 */
export interface LanguageOption {
  id: string;
  label: string;
  executable: boolean;
}

export const languageOptions: LanguageOption[] = [
  { id: 'javascript', label: 'JavaScript', executable: true },
  { id: 'typescript', label: 'TypeScript', executable: true },
  { id: 'python', label: 'Python', executable: true },
  { id: 'java', label: 'Java', executable: true },
  { id: 'c', label: 'C', executable: true },
  { id: 'cpp', label: 'C++', executable: true },
  { id: 'csharp', label: 'C#', executable: true },
  { id: 'php', label: 'PHP', executable: true },
  { id: 'go', label: 'Go', executable: true },
  { id: 'rust', label: 'Rust', executable: true },
  { id: 'sql', label: 'SQL', executable: true },
  { id: 'html', label: 'HTML', executable: false },
  { id: 'css', label: 'CSS', executable: false },
  { id: 'json', label: 'JSON', executable: false },
  { id: 'markdown', label: 'Markdown', executable: false },
];

export const DEFAULT_LANGUAGE = 'javascript';

const byId = new Map(languageOptions.map((option) => [option.id, option]));

export function getLanguageOption(id: string): LanguageOption | undefined {
  return byId.get(id);
}

export function getLanguageLabel(id: string): string {
  return byId.get(id)?.label ?? id;
}

export function isExecutable(id: string): boolean {
  return byId.get(id)?.executable ?? false;
}
