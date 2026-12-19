import { readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export interface WcagFinding {
  file: string;
  line: number;
  rule: string;
  snippet: string;
}

export interface WcagAuditReport {
  targetDir: string;
  scannedFiles: number;
  passed: boolean;
  findings: WcagFinding[];
}

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  'playwright-report',
  'test-results',
  '.vite',
]);

const COMPONENT_EXTENSIONS = new Set(['.tsx', '.jsx', '.html']);

function lineNumberAt(source: string, index: number): number {
  return source.slice(0, index).split(/\r?\n/).length;
}

async function collectComponentFiles(dir: string, out: string[]): Promise<void> {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        await collectComponentFiles(fullPath, out);
      }
      continue;
    }
    if (COMPONENT_EXTENSIONS.has(path.extname(entry.name).toLowerCase())) {
      out.push(fullPath);
    }
  }
}

export async function auditWcagButtons(targetDir: string): Promise<WcagAuditReport> {
  const resolvedRoot = path.resolve(targetDir);
  const files: string[] = [];
  const findings: WcagFinding[] = [];

  await collectComponentFiles(resolvedRoot, files);

  for (const filePath of files) {
    const relPath = path.relative(resolvedRoot, filePath).replace(/\\/g, '/');
    const source = await readFile(filePath, 'utf8');

    // Rule 1: Detect clickable <div> or <span> elements instead of semantic <button>.
    const clickableNonSemantic = /<(div|span)\b[^>]*\bonClick\s*=/gi;
    let match: RegExpExecArray | null;
    while ((match = clickableNonSemantic.exec(source)) !== null) {
      findings.push({
        file: relPath,
        line: lineNumberAt(source, match.index),
        rule: 'clickable-non-semantic-element',
        snippet: match[0].trim().slice(0, 120),
      });
    }

    // Rule 2: Detect <button> elements with no visible text and missing aria-label / aria-labelledby.
    const buttonPattern = /<button\b([^>]*)>([\s\S]*?)<\/button>/gi;
    while ((match = buttonPattern.exec(source)) !== null) {
      const attrs = match[1] ?? '';
      const inner = match[2] ?? '';
      const hasAriaLabel = /\baria-label(?:ledby)?\s*=/.test(attrs);
      const visibleText = inner
        .replace(/<[^>]+>/g, '')
        .replace(/\s+/g, ' ')
        .trim();

      if (!visibleText && !hasAriaLabel) {
        findings.push({
          file: relPath,
          line: lineNumberAt(source, match.index),
          rule: 'unlabelled-button',
          snippet: match[0].replace(/\s+/g, ' ').trim().slice(0, 120),
        });
      }
    }
  }

  return {
    targetDir: resolvedRoot,
    scannedFiles: files.length,
    passed: findings.length === 0,
    findings,
  };
}
