/**
 * Safe code execution.
 *
 * IMPORTANT: user-submitted code is NEVER run on this server with exec/spawn or
 * any raw system command. Instead we proxy the code to a sandboxed, external
 * execution service that enforces CPU/memory/time limits and process isolation.
 *
 * Two providers are supported (selected with EXECUTION_PROVIDER):
 *   - "wandbox" (default) — https://wandbox.org, free and keyless. Works today.
 *   - "piston"            — https://github.com/engineer-man/piston. The public
 *                           instance became whitelist-only in 2026, so use this
 *                           with a self-hosted PISTON_URL.
 */
import {
  pistonAliases,
  wandboxLanguages,
  nonExecutableLanguages,
  fileNames,
} from './languages';

const PROVIDER = (process.env.EXECUTION_PROVIDER || 'wandbox').toLowerCase();
const WANDBOX_URL = (process.env.WANDBOX_URL || 'https://wandbox.org/api').replace(/\/$/, '');
const PISTON_URL = (process.env.PISTON_URL || 'https://emkc.org/api/v2/piston').replace(/\/$/, '');

const MAX_CODE_LENGTH = 50_000;
const CACHE_TTL_MS = 60 * 60 * 1000; // cache provider metadata for an hour

export type ExecuteStatus = 'success' | 'error';
export type ErrorType = 'compile' | 'runtime' | 'unsupported';

export interface ExecuteResult {
  status: ExecuteStatus;
  output: string;
  error: string;
  executionTime: string;
  language: string;
  errorType?: ErrorType;
}

function unsupported(language: string, elapsed: string): ExecuteResult {
  return {
    status: 'error',
    output: '',
    error: `Execution is not supported for "${language}". Supported languages: ${Object.keys(wandboxLanguages).join(', ')}.`,
    executionTime: elapsed,
    language,
    errorType: 'unsupported',
  };
}

export async function executeCode(
  language: string,
  code: string,
  stdin: string,
): Promise<ExecuteResult> {
  const lang = language.toLowerCase();
  const start = Date.now();
  const elapsed = () => `${((Date.now() - start) / 1000).toFixed(2)}s`;

  if (nonExecutableLanguages.has(lang) || !wandboxLanguages[lang]) {
    return unsupported(language, '0s');
  }
  if (code.length > MAX_CODE_LENGTH) {
    return {
      status: 'error',
      output: '',
      error: `Code is too large to execute (limit ${MAX_CODE_LENGTH} characters).`,
      executionTime: '0s',
      language,
      errorType: 'runtime',
    };
  }
  if (!code.trim()) {
    return { status: 'success', output: '', error: '', executionTime: '0s', language };
  }

  if (PROVIDER === 'piston') {
    return runWithPiston(lang, language, code, stdin, elapsed);
  }
  return runWithWandbox(lang, language, code, stdin, elapsed);
}

/* ------------------------------------------------------------------ */
/* Wandbox provider                                                    */
/* ------------------------------------------------------------------ */

interface WandboxCompiler {
  name: string;
  language: string;
  version: string;
}

let compilersCache: WandboxCompiler[] | null = null;
let compilersFetchedAt = 0;

async function getWandboxCompilers(): Promise<WandboxCompiler[]> {
  const now = Date.now();
  if (compilersCache && now - compilersFetchedAt < CACHE_TTL_MS) {
    return compilersCache;
  }
  const res = await fetch(`${WANDBOX_URL}/list.json`);
  if (!res.ok) {
    throw new Error(`Could not load the compiler list (HTTP ${res.status}).`);
  }
  compilersCache = (await res.json()) as WandboxCompiler[];
  compilersFetchedAt = now;
  return compilersCache;
}

function resolveCompiler(compilers: WandboxCompiler[], language: string): string | null {
  const wanted = wandboxLanguages[language];
  if (!wanted) return null;
  const matches = compilers.filter((c) => c.language === wanted);
  if (matches.length === 0) return null;
  // Prefer a tagged/versioned compiler over an unstable "head" build.
  const stable = matches.find((c) => !/head/i.test(c.name));
  return (stable ?? matches[0]).name;
}

interface WandboxResponse {
  status?: string;
  signal?: string;
  compiler_error?: string;
  compiler_output?: string;
  program_output?: string;
  program_error?: string;
}

async function runWithWandbox(
  lang: string,
  displayLanguage: string,
  code: string,
  stdin: string,
  elapsed: () => string,
): Promise<ExecuteResult> {
  const compilers = await getWandboxCompilers();
  const compiler = resolveCompiler(compilers, lang);
  if (!compiler) {
    return unsupported(displayLanguage, elapsed());
  }

  // Wandbox compiles Java as "prog.java", so a top-level `public class Foo`
  // fails ("should be declared in a file named Foo.java"). Drop the `public`
  // modifier on the class so the idiomatic `public class Main { ... }` still
  // runs. Java only allows one public top-level class, so this is safe.
  const sourceCode =
    lang === 'java'
      ? code.replace(/\bpublic\s+(final\s+|abstract\s+)?class\b/g, (_m, mod) => `${mod ?? ''}class`)
      : code;

  const res = await fetch(`${WANDBOX_URL}/compile.json`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ compiler, code: sourceCode, stdin: stdin ?? '' }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Execution service returned HTTP ${res.status}. ${detail}`.trim());
  }

  const data = (await res.json()) as WandboxResponse;
  const exitCode = data.status !== undefined ? Number.parseInt(data.status, 10) : 0;
  const compilerError = (data.compiler_error ?? '').trim();
  const programOutput = data.program_output ?? '';
  const programError = data.program_error ?? '';
  const ranSomething = programOutput.length > 0 || programError.length > 0;

  // Compilation failed and the program never ran.
  if (compilerError && !ranSomething && exitCode !== 0) {
    return {
      status: 'error',
      output: '',
      error: compilerError,
      executionTime: elapsed(),
      language: displayLanguage,
      errorType: 'compile',
    };
  }

  if (data.signal) {
    return {
      status: 'error',
      output: programOutput,
      error: programError || `Process terminated by signal ${data.signal} (likely a timeout).`,
      executionTime: elapsed(),
      language: displayLanguage,
      errorType: 'runtime',
    };
  }

  if (exitCode !== 0) {
    return {
      status: 'error',
      output: programOutput,
      error: programError || compilerError || `Process exited with code ${exitCode}.`,
      executionTime: elapsed(),
      language: displayLanguage,
      errorType: 'runtime',
    };
  }

  return {
    status: 'success',
    output: programOutput,
    error: programError,
    executionTime: elapsed(),
    language: displayLanguage,
  };
}

/* ------------------------------------------------------------------ */
/* Piston provider (for self-hosted instances)                         */
/* ------------------------------------------------------------------ */

interface Runtime {
  language: string;
  version: string;
  aliases: string[];
}

let runtimesCache: Runtime[] | null = null;
let runtimesFetchedAt = 0;

async function getRuntimes(): Promise<Runtime[]> {
  const now = Date.now();
  if (runtimesCache && now - runtimesFetchedAt < CACHE_TTL_MS) {
    return runtimesCache;
  }
  const res = await fetch(`${PISTON_URL}/runtimes`);
  if (!res.ok) {
    throw new Error(`Could not load execution runtimes (HTTP ${res.status}).`);
  }
  runtimesCache = (await res.json()) as Runtime[];
  runtimesFetchedAt = now;
  return runtimesCache;
}

function resolveRuntime(runtimes: Runtime[], language: string): Runtime | null {
  const wanted = (pistonAliases[language] ?? []).map((a) => a.toLowerCase());
  if (wanted.length === 0) return null;
  for (const rt of runtimes) {
    const names = [rt.language, ...(rt.aliases ?? [])].map((s) => s.toLowerCase());
    if (names.some((n) => wanted.includes(n))) return rt;
  }
  return null;
}

async function runWithPiston(
  lang: string,
  displayLanguage: string,
  code: string,
  stdin: string,
  elapsed: () => string,
): Promise<ExecuteResult> {
  const runtimes = await getRuntimes();
  const runtime = resolveRuntime(runtimes, lang);
  if (!runtime) {
    return unsupported(displayLanguage, elapsed());
  }

  const res = await fetch(`${PISTON_URL}/execute`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      language: runtime.language,
      version: runtime.version,
      files: [{ name: fileNames[lang] ?? 'main', content: code }],
      stdin: stdin ?? '',
      compile_timeout: 10_000,
      run_timeout: 5_000,
      compile_memory_limit: -1,
      run_memory_limit: -1,
    }),
  });

  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Execution service returned HTTP ${res.status}. ${detail}`.trim());
  }

  const data = (await res.json()) as {
    compile?: { stdout?: string; stderr?: string; output?: string; code?: number };
    run?: { stdout?: string; stderr?: string; output?: string; code?: number; signal?: string | null };
  };

  if (data.compile && typeof data.compile.code === 'number' && data.compile.code !== 0) {
    return {
      status: 'error',
      output: data.compile.stdout ?? '',
      error: data.compile.stderr || data.compile.output || 'Compilation failed.',
      executionTime: elapsed(),
      language: displayLanguage,
      errorType: 'compile',
    };
  }

  const stdout = data.run?.stdout ?? '';
  const stderr = data.run?.stderr ?? '';

  if (data.run?.signal) {
    return {
      status: 'error',
      output: stdout,
      error: stderr || `Process terminated by signal ${data.run.signal}.`,
      executionTime: elapsed(),
      language: displayLanguage,
      errorType: 'runtime',
    };
  }
  if (data.run && typeof data.run.code === 'number' && data.run.code !== 0) {
    return {
      status: 'error',
      output: stdout,
      error: stderr || `Process exited with code ${data.run.code}.`,
      executionTime: elapsed(),
      language: displayLanguage,
      errorType: 'runtime',
    };
  }

  return {
    status: 'success',
    output: stdout,
    error: stderr,
    executionTime: elapsed(),
    language: displayLanguage,
  };
}
