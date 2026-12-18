import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { logStderr } from './logger.js';

function resolveWorkspacePath(targetPath: string, baseDir: string = process.cwd()): string | null {
  const resolvedBase = path.resolve(baseDir);
  const resolvedTarget = path.resolve(resolvedBase, targetPath);
  const relative = path.relative(resolvedBase, resolvedTarget);
  if (relative.startsWith('..') || path.isAbsolute(relative)) {
    return null;
  }
  return resolvedTarget;
}

export function createWebDevMcpServer(workspaceRoot: string = process.cwd()): McpServer {
  const server = new McpServer(
    {
      name: 'web-lab06-ex2-mcp',
      version: '0.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  server.registerTool(
    'inspect_workspace_file',
    {
      description: 'Read a text file inside the current workspace with line limiting and structured error reporting.',
      inputSchema: z.object({
        filePath: z.string().min(1, 'filePath is required'),
        maxLines: z.number().int().min(1).max(200).optional(),
      }),
      outputSchema: z.object({
        filePath: z.string(),
        lineCount: z.number().int().nonnegative(),
        preview: z.string(),
      }),
    },
    async ({ filePath, maxLines }) => {
      const safePath = resolveWorkspacePath(filePath, workspaceRoot);
      if (!safePath) {
        logStderr('warn', 'Blocked path traversal attempt in inspect_workspace_file', { filePath });
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Access denied: "${filePath}" resolves outside the workspace root.`,
            },
          ],
        };
      }

      try {
        const raw = await readFile(safePath, 'utf8');
        const lines = raw.split(/\r?\n/);
        const limit = maxLines ?? 50;
        const preview = lines.slice(0, limit).join('\n');
        const structuredContent = {
          filePath,
          lineCount: lines.length,
          preview,
        };

        return {
          content: [{ type: 'text', text: JSON.stringify(structuredContent, null, 2) }],
          structuredContent,
        };
      } catch (error: unknown) {
        const reason = error instanceof Error ? error.message : 'Unable to read file.';
        logStderr('warn', 'Runtime error in inspect_workspace_file', { filePath, reason });
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Failed to read "${filePath}": ${reason}`,
            },
          ],
        };
      }
    },
  );

  server.registerTool(
    'check_component_contract',
    {
      description: 'Audit a frontend source file for legacy ReactDOM.render, <center>, console.log, or clickable <div> tags.',
      inputSchema: z.object({
        filePath: z.string().min(1, 'filePath is required'),
      }),
      outputSchema: z.object({
        filePath: z.string(),
        passed: z.boolean(),
        findings: z.array(z.string()),
      }),
    },
    async ({ filePath }) => {
      const safePath = resolveWorkspacePath(filePath, workspaceRoot);
      if (!safePath) {
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Access denied: "${filePath}" resolves outside the workspace root.`,
            },
          ],
        };
      }

      try {
        const source = await readFile(safePath, 'utf8');
        const findings: string[] = [];

        if (/ReactDOM\.render\s*\(/.test(source)) {
          findings.push('Deprecated ReactDOM.render detected; use createRoot from react-dom/client.');
        }
        if (/<center[\s>]/i.test(source)) {
          findings.push('Obsolete HTML4 <center> tag detected.');
        }
        if (/console\.log\s*\(/.test(source)) {
          findings.push('Debugging console.log call detected.');
        }
        if (/<div\b[^>]*onClick\s*=/i.test(source)) {
          findings.push('Clickable <div> detected; replace with semantic <button>.');
        }

        const structuredContent = {
          filePath,
          passed: findings.length === 0,
          findings,
        };

        return {
          content: [{ type: 'text', text: JSON.stringify(structuredContent, null, 2) }],
          structuredContent,
        };
      } catch (error: unknown) {
        const reason = error instanceof Error ? error.message : 'Unable to read file.';
        return {
          isError: true,
          content: [
            {
              type: 'text',
              text: `Failed to audit "${filePath}": ${reason}`,
            },
          ],
        };
      }
    },
  );

  return server;
}
