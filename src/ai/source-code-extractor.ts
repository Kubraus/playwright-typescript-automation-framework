import { readFile, realpath } from 'node:fs/promises';
import { resolve, relative, sep, extname } from 'node:path';

export interface SourceLocation {
  filePath: string;
  line: number;
  column: number;
}

export function extractSourceLocation(stackTrace: string): SourceLocation | null {
  const lines = stackTrace.split('\n');
  for (const line of lines) {
    // Support both stack trace formats: at function (file:line:column) and at file:line:column.
    const match = line.match(/\((.*):(\d+):(\d+)/) ?? line.match(/at (.*):(\d+):(\d+)/);
    if (match !== null) {
      return {
        filePath: match[1],
        line: Number(match[2]),
        column: Number(match[3]),
      };
    }
  }
  return null;
}

export async function extractSourceCode(location: SourceLocation): Promise<string | undefined> {
  let sourceCode: string;

  try {
    // Resolve symbolic links before validating the source file path.
    const projectRoot = await realpath(process.cwd());
    const fullPath = await realpath(resolve(process.cwd(), location.filePath));
    const relativePath = relative(projectRoot, fullPath);

    // Restrict source extraction to project TypeScript files to prevent access to sensitive files.
    const isAllowedSource =
      relativePath.startsWith(`src${sep}`) ||
      relativePath.startsWith(`tests${sep}`) ||
      relativePath === 'playwright.config.ts';

    if (!isAllowedSource || extname(fullPath) !== '.ts') {
      console.error('[AI Analyzer] Source file is not allowed');
      return undefined;
    }

    sourceCode = await readFile(fullPath, 'utf8');
  } catch {
    console.error('[AI Analyzer] Unable to read source file');
    return undefined;
  }

  const lines = sourceCode.split('\n');
  const errorLineIndex = location.line - 1;
  if (errorLineIndex < 0 || errorLineIndex >= lines.length) {
    console.log(`[AI Analyzer] Source line ${location.line} is outside the file`);
    return undefined;
  }
  // Include 3 lines before and after the failing line for context.
  const start = Math.max(0, errorLineIndex - 3);
  const end = Math.min(lines.length, errorLineIndex + 4);
  return lines
    .slice(start, end)
    .map((line, index) =>
      start + index === errorLineIndex
        ? `> ${start + index + 1} | ${line}`
        : `  ${start + index + 1} | ${line}`,
    )
    .join('\n');
}
