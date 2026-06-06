/**
 * The languages offered in the editor. `id` is the Monaco language id (used for
 * syntax highlighting) and also the key sent to the backend, which maps it to a
 * runtime. `executable` flags whether "Run" is available. `starter` is the
 * demo snippet shown when you pick the language (each prints "Hello Dunya").
 */
export interface LanguageOption {
  id: string;
  label: string;
  executable: boolean;
  starter: string;
}

export const languageOptions: LanguageOption[] = [
  {
    id: 'javascript',
    label: 'JavaScript',
    executable: true,
    starter: `// Welcome to CodesSaathi - edit together, run, and share.
console.log("Hello Dunya");
`,
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    executable: true,
    starter: `const message: string = "Hello Dunya";
console.log(message);
`,
  },
  {
    id: 'python',
    label: 'Python',
    executable: true,
    starter: `print("Hello Dunya")
`,
  },
  {
    id: 'java',
    label: 'Java',
    executable: true,
    starter: `public class Main {
    public static void main(String[] args) {
        System.out.println("Hello Dunya");
    }
}
`,
  },
  {
    id: 'c',
    label: 'C',
    executable: true,
    starter: `#include <stdio.h>

int main() {
    printf("Hello Dunya\\n");
    return 0;
}
`,
  },
  {
    id: 'cpp',
    label: 'C++',
    executable: true,
    starter: `#include <iostream>

int main() {
    std::cout << "Hello Dunya" << std::endl;
    return 0;
}
`,
  },
  {
    id: 'csharp',
    label: 'C#',
    executable: true,
    starter: `using System;

class Program {
    static void Main() {
        Console.WriteLine("Hello Dunya");
    }
}
`,
  },
  {
    id: 'php',
    label: 'PHP',
    executable: true,
    starter: `<?php
echo "Hello Dunya\\n";
?>
`,
  },
  {
    id: 'go',
    label: 'Go',
    executable: true,
    starter: `package main

import "fmt"

func main() {
    fmt.Println("Hello Dunya")
}
`,
  },
  {
    id: 'rust',
    label: 'Rust',
    executable: true,
    starter: `fn main() {
    println!("Hello Dunya");
}
`,
  },
  {
    id: 'sql',
    label: 'SQL',
    executable: true,
    starter: `SELECT 'Hello Dunya' AS greeting;
`,
  },
  {
    id: 'bash',
    label: 'Bash',
    executable: true,
    starter: `echo "Hello Dunya"
`,
  },
  {
    id: 'html',
    label: 'HTML',
    executable: false,
    starter: `<!doctype html>
<html>
  <body>
    <h1>Hello Dunya</h1>
  </body>
</html>
`,
  },
  {
    id: 'css',
    label: 'CSS',
    executable: false,
    starter: `/* Hello Dunya */
body {
  font-family: sans-serif;
  color: #5b8cff;
}
`,
  },
  {
    id: 'json',
    label: 'JSON',
    executable: false,
    starter: `{
  "message": "Hello Dunya"
}
`,
  },
  {
    id: 'markdown',
    label: 'Markdown',
    executable: false,
    starter: `# Hello Dunya

Welcome to **CodesSaathi**.
`,
  },
];

export const DEFAULT_LANGUAGE = 'javascript';

const byId = new Map(languageOptions.map((option) => [option.id, option]));

/** Trimmed set of every starter snippet — used to detect "untouched" demo code. */
const starterSet = new Set(languageOptions.map((option) => option.starter.trim()));

export function getLanguageOption(id: string): LanguageOption | undefined {
  return byId.get(id);
}

export function getLanguageLabel(id: string): string {
  return byId.get(id)?.label ?? id;
}

export function isExecutable(id: string): boolean {
  return byId.get(id)?.executable ?? false;
}

export function getStarter(id: string): string {
  return byId.get(id)?.starter ?? '';
}

/**
 * True when the editor only contains demo/starter code (or nothing) — meaning it
 * is safe to swap in a different language's starter without losing real work.
 */
export function isStarterOrEmpty(code: string): boolean {
  const trimmed = code.trim();
  return trimmed === '' || starterSet.has(trimmed);
}
