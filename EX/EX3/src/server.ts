import { McpServer } from '@modelcontextprotocol/server';
import * as z from 'zod/v4';
import { scanEnvLeaks } from './auditors/envLeaks.js';
import { auditWcagButtons } from './auditors/wcagButtons.js';

const findingSchema = z.object({
  file: z.string(),
  line: z.number().int().positive(),
  rule: z.string(),
  snippet: z.string(),
});

const auditOutputSchema = z.object({
  targetDir: z.string(),
  scannedFiles: z.number().int().nonnegative(),
  passed: z.boolean(),
  findings: z.array(findingSchema),
});

export function createAuditMcpServer(): McpServer {
  const server = new McpServer(
    {
      name: 'web-lab06-ex3-audit-agent',
      version: '0.1.0',
    },
    {
      capabilities: {
        tools: {},
      },
    },
  );

  server.registerTool(
    'check_env_leaks',
    {
      description:
        'Scan local source files for hardcoded secrets, un-gitignored .env files, or leaked API keys.',
      inputSchema: z.object({
        targetDir: z.string().min(1, 'targetDir is required'),
      }),
      outputSchema: auditOutputSchema,
    },
    async ({ targetDir }) => {
      try {
        const report = await scanEnvLeaks(targetDir);
        const structuredContent: Record<string, unknown> = { ...report };
        return {
          isError: !report.passed,
          content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
          structuredContent,
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unable to scan directory.';
        return {
          isError: true,
          content: [{ type: 'text', text: `check_env_leaks failed: ${message}` }],
        };
      }
    },
  );

  server.registerTool(
    'audit_wcag_buttons',
    {
      description:
        'Scan frontend component files to ensure interactive elements use semantic <button> with accessible labels instead of clickable <div> tags.',
      inputSchema: z.object({
        targetDir: z.string().min(1, 'targetDir is required'),
      }),
      outputSchema: auditOutputSchema,
    },
    async ({ targetDir }) => {
      try {
        const report = await auditWcagButtons(targetDir);
        const structuredContent: Record<string, unknown> = { ...report };
        return {
          isError: !report.passed,
          content: [{ type: 'text', text: JSON.stringify(report, null, 2) }],
          structuredContent,
        };
      } catch (error: unknown) {
        const message = error instanceof Error ? error.message : 'Unable to audit components.';
        return {
          isError: true,
          content: [{ type: 'text', text: `audit_wcag_buttons failed: ${message}` }],
        };
      }
    },
  );

  return server;
}
