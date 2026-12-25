import fs from 'node:fs/promises';
import path from 'node:path';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

export interface SecretFinding {
  file: string;
  line: number;
  rule: string;
  severity: 'high' | 'medium';
  preview: string;
}

export interface ScanEnvSecretsResult {
  findingCount: number;
  findings: SecretFinding[];
}

const IGNORED_DIRS = new Set([
  'node_modules',
  '.git',
  'dist',
  'dist-ssr',
  '.vite',
  'coverage',
]);

const SCANNABLE_EXTENSIONS = new Set([
  '.ts',
  '.tsx',
  '.js',
  '.jsx',
  '.mjs',
  '.cjs',
  '.json',
  '.env',
  '.yaml',
  '.yml',
  '.toml',
]);

const MAX_FILE_SIZE_BYTES = 512 * 1024;

interface SecretPattern {
  rule: string;
  severity: 'high' | 'medium';
  regex: RegExp;
}

const SECRET_PATTERNS: SecretPattern[] = [
  {
    rule: 'private-key-block',
    severity: 'high',
    regex: /-----BEGIN (?:RSA |EC |OPENSSH |DSA )?PRIVATE KEY-----/,
  },
  {
    rule: 'aws-access-key-id',
    severity: 'high',
    regex: /\bAKIA[0-9A-Z]{16}\b/,
  },
  {
    rule: 'github-token',
    severity: 'high',
    regex: /\b(?:ghp_[A-Za-z0-9]{36}|github_pat_[A-Za-z0-9_]{22,})\b/,
  },
  {
    rule: 'google-api-key',
    severity: 'high',
    regex: /\bAIza[0-9A-Za-z_-]{35}\b/,
  },
  {
    rule: 'openai-api-key',
    severity: 'high',
    regex: /\bsk-[A-Za-z0-9_-]{20,}\b/,
  },
  {
    rule: 'hardcoded-secret-assignment',
    severity: 'medium',
    regex:
      /\b(?:API_SECRET|API_KEY|SECRET_KEY|PRIVATE_KEY|ACCESS_TOKEN|JWT_SECRET|CLOUDINARY_API_SECRET|PUSHER_SECRET)\b\s*[:=]\s*['"]?([A-Za-z0-9/_+=.-]{12,})['"]?/i,
  },
];

const PLACEHOLDER_PATTERN =
  /^(?:your[-_]|example|changeme|placeholder|dummy|fake|xxx|\.\.\.)/i;

function maskValue(raw: string): string {
  const trimmed = raw.trim();
  if (trimmed.length <= 6) {
    return '***';
  }
  return `${trimmed.slice(0, 3)}****${trimmed.slice(-2)}`;
}

function isDotEnvFile(fileName: string): boolean {
  return (
    fileName === '.env' ||
    (fileName.startsWith('.env.') && !fileName.endsWith('.example'))
  );
}

function isScannableFile(fileName: string): boolean {
  if (fileName.startsWith('.env')) {
    return !fileName.endsWith('.example');
  }
  return SCANNABLE_EXTENSIONS.has(path.extname(fileName).toLowerCase());
}

async function loadGitignoreContent(rootDir: string): Promise<string> {
  try {
    return await fs.readFile(path.join(rootDir, '.gitignore'), 'utf8');
  } catch {
    return '';
  }
}

function isEnvGitignored(gitignoreContent: string, envFileName: string): boolean {
  const lines = gitignoreContent
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0 && !line.startsWith('#'));

  return lines.some((pattern) => {
    if (pattern === '.env' && envFileName === '.env') return true;
    if (pattern === envFileName) return true;
    if (pattern === '.env*' || pattern === '.env.*') return true;
    if (pattern === '.env.*.local' && envFileName.endsWith('.local')) return true;
    return false;
  });
}

async function collectFiles(dir: string, out: string[]): Promise<void> {
  const entries = await fs.readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    if (IGNORED_DIRS.has(entry.name)) {
      continue;
    }
    const fullPath = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      await collectFiles(fullPath, out);
    } else if (entry.isFile() && isScannableFile(entry.name)) {
      out.push(fullPath);
    }
  }
}

export async function scanEnvSecrets(targetDir: string): Promise<ScanEnvSecretsResult> {
  const resolvedRoot = path.resolve(targetDir);
  const gitignoreContent = await loadGitignoreContent(resolvedRoot);
  const files: string[] = [];
  await collectFiles(resolvedRoot, files);

  const findings: SecretFinding[] = [];

  for (const filePath of files) {
    const relativeFile = path.relative(resolvedRoot, filePath).replace(/\\/g, '/');
    const baseName = path.basename(filePath);

    if (isDotEnvFile(baseName) && !isEnvGitignored(gitignoreContent, baseName)) {
      findings.push({
        file: relativeFile,
        line: 1,
        rule: 'unignored-dotenv-file',
        severity: 'high',
        preview: `${baseName} is not ignored by .gitignore`,
      });
    }

    const stat = await fs.stat(filePath);
    if (stat.size > MAX_FILE_SIZE_BYTES) {
      continue;
    }

    const content = await fs.readFile(filePath, 'utf8');
    const lines = content.split(/\r?\n/);

    for (let i = 0; i < lines.length; i += 1) {
      const line = lines[i] ?? '';
      if (line.trim().startsWith('//') || line.trim().startsWith('#')) {
        continue;
      }

      for (const pattern of SECRET_PATTERNS) {
        const match = pattern.regex.exec(line);
        if (!match) {
          continue;
        }
        const captured = match[1] ?? match[0];
        if (PLACEHOLDER_PATTERN.test(captured)) {
          continue;
        }
        findings.push({
          file: relativeFile,
          line: i + 1,
          rule: pattern.rule,
          severity: pattern.severity,
          preview: maskValue(captured),
        });
      }
    }
  }

  return {
    findingCount: findings.length,
    findings,
  };
}

export function registerScanEnvSecretsTool(server: McpServer): void {
  server.registerTool(
    'scan_env_secrets',
    {
      description:
        'Read-only scanner inspecting .env, config, and source files to detect exposed API keys, unmasked tokens, or unignored .env files.',
      inputSchema: z.object({
        targetDir: z.string().min(1).describe('Directory path to scan'),
      }),
      annotations: {
        readOnlyHint: true,
      },
    },
    async ({ targetDir }) => {
      const result = await scanEnvSecrets(targetDir);
      return {
        content: [{ type: 'text', text: JSON.stringify(result.findings) }],
        structuredContent: {
          findingCount: result.findingCount,
          findings: result.findings,
        },
      };
    }
  );
}
