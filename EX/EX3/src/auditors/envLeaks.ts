import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';

export interface EnvLeakFinding {
  file: string;
  line: number;
  rule: string;
  snippet: string;
}

export interface EnvLeakReport {
  targetDir: string;
  scannedFiles: number;
  passed: boolean;
  findings: EnvLeakFinding[];
}

const IGNORED_DIRS = new Set([
  'node_modules',
  'dist',
  '.git',
  'playwright-report',
  'test-results',
  '.vite',
]);

const SOURCE_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
]);

const SECRET_RULES: ReadonlyArray<{ rule: string; regex: RegExp }> = [
  { rule: 'aws-access-key-id', regex: /\bAKIA[0-9A-Z]{16}\b/ },
  { rule: 'google-firebase-api-key', regex: /\bAIza[0-9A-Za-z\-_]{35}\b/ },
  { rule: 'sk-secret-key', regex: /\bsk-(?:live|proj|test)?[A-Za-z0-9_-]{20,}\b/ },
  { rule: 'private-key-pem', regex: /-----BEGIN (?:RSA |EC |OPENSSH )?PRIVATE KEY-----/ },
  {
    rule: 'hardcoded-secret-assignment',
    regex:
      /\b(?:api[_-]?key|secret[_-]?key|client[_-]?secret|cloudinary_api_secret|r2_secret_access_key|private[_-]?key)\b\s*[:=]\s*['"](?!your_|example|placeholder|changeme|dummy)[^'"\s]{8,}['"]/i,
  },
];

async function fileExists(filePath: string): Promise<boolean> {
  try {
    await access(filePath);
    return true;
  } catch {
    return false;
  }
}

async function isEnvGitignored(dirPath: string): Promise<boolean> {
  const gitignorePath = path.join(dirPath, '.gitignore');
  if (!(await fileExists(gitignorePath))) {
    return false;
  }
  const content = await readFile(gitignorePath, 'utf8');
  return content
    .split(/\r?\n/)
    .map((line) => line.trim())
    .some((line) => line === '.env' || line === '.env*' || line === '*.env');
}

async function walkDirectory(
  currentDir: string,
  rootDir: string,
  findings: EnvLeakFinding[],
  sourceFiles: string[],
): Promise<void> {
  const entries = await readdir(currentDir, { withFileTypes: true });

  for (const entry of entries) {
    if (entry.isDirectory()) {
      if (!IGNORED_DIRS.has(entry.name)) {
        await walkDirectory(path.join(currentDir, entry.name), rootDir, findings, sourceFiles);
      }
      continue;
    }

    const fullPath = path.join(currentDir, entry.name);
    const relPath = path.relative(rootDir, fullPath).replace(/\\/g, '/');

    if (entry.name === '.env' || entry.name === '.env.local') {
      const ignored = (await isEnvGitignored(currentDir)) || (await isEnvGitignored(rootDir));
      if (!ignored) {
        findings.push({
          file: relPath,
          line: 1,
          rule: 'un-gitignored-env-file',
          snippet: `${relPath} is not ignored by .gitignore`,
        });
      }
      continue;
    }

    if (entry.name === 'package-lock.json' || entry.name === '.env.example') {
      continue;
    }

    const ext = path.extname(entry.name).toLowerCase();
    if (SOURCE_EXTENSIONS.has(ext)) {
      sourceFiles.push(fullPath);
    }
  }
}

export async function scanEnvLeaks(targetDir: string): Promise<EnvLeakReport> {
  const resolvedRoot = path.resolve(targetDir);
  const findings: EnvLeakFinding[] = [];
  const sourceFiles: string[] = [];

  await walkDirectory(resolvedRoot, resolvedRoot, findings, sourceFiles);

  for (const filePath of sourceFiles) {
    const relPath = path.relative(resolvedRoot, filePath).replace(/\\/g, '/');
    const content = await readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    lines.forEach((lineText, idx) => {
      for (const { rule, regex } of SECRET_RULES) {
        if (regex.test(lineText)) {
          findings.push({
            file: relPath,
            line: idx + 1,
            rule,
            snippet: lineText.trim().slice(0, 120),
          });
        }
      }
    });
  }

  return {
    targetDir: resolvedRoot,
    scannedFiles: sourceFiles.length,
    passed: findings.length === 0,
    findings,
  };
}
