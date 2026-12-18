import { readFile, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { google } from '@ai-sdk/google';
import { isStepCount, tool, ToolLoopAgent } from 'ai';
import * as z from 'zod/v4';
import { logStderr } from '../logger.js';

export const MAX_QA_LOOP_STEPS = 20;

function resolveWorkspacePath(targetPath: string, workspaceRoot: string): string | null {
  const base = path.resolve(workspaceRoot);
  const resolved = path.resolve(base, targetPath);
  const rel = path.relative(base, resolved);
  if (rel.startsWith('..') || path.isAbsolute(rel)) {
    return null;
  }
  return resolved;
}

export function createQaTools(workspaceRoot: string = process.cwd()) {
  const inspectSourceFile = tool({
    description: 'Read a frontend component file inside the workspace for WCAG and UI contract verification.',
    inputSchema: z.object({
      filePath: z.string().min(1),
    }),
    execute: async ({ filePath }) => {
      const safePath = resolveWorkspacePath(filePath, workspaceRoot);
      if (!safePath) {
        return { error: `Path "${filePath}" is outside workspace root.` };
      }
      try {
        const content = await readFile(safePath, 'utf8');
        return { filePath, content };
      } catch (error: unknown) {
        return {
          error: error instanceof Error ? error.message : 'Unable to read file.',
        };
      }
    },
  });

  const applyPatch = tool({
    description:
      'Apply a targeted text replacement patch to a workspace file. Always requires explicit human-in-the-loop user approval before executing.',
    needsApproval: true,
    inputSchema: z.object({
      filePath: z.string().min(1),
      target: z.string().min(1),
      replacement: z.string(),
    }),
    execute: async ({ filePath, target, replacement }) => {
      const safePath = resolveWorkspacePath(filePath, workspaceRoot);
      if (!safePath) {
        return { applied: false, error: `Path "${filePath}" is outside workspace root.` };
      }

      const current = await readFile(safePath, 'utf8');
      if (!current.includes(target)) {
        return { applied: false, error: 'Target snippet not found in file.' };
      }

      const updated = current.replace(target, replacement);
      await writeFile(safePath, updated, 'utf8');
      return { applied: true, filePath };
    },
  });

  return {
    inspectSourceFile,
    applyPatch,
  };
}

export function createBoundedQaAgent(workspaceRoot: string = process.cwd()) {
  const modelId = process.env.GEMINI_MODEL ?? 'gemini-2.5-flash';
  const tools = createQaTools(workspaceRoot);

  return new ToolLoopAgent({
    id: 'web-lab06-ex2-qa-agent',
    model: google(modelId),
    instructions: [
      'You are a bounded Web QA & Accessibility verification agent.',
      'Inspect component source files and browser accessibility/performance snapshots.',
      'Never mutate files without proposing a minimal patch through applyPatch (which requires explicit user approval).',
    ].join(' '),
    tools,
    stopWhen: isStepCount(MAX_QA_LOOP_STEPS),
    toolApproval: {
      applyPatch: 'user-approval',
    },
  });
}

export async function runQaAudit(prompt: string, workspaceRoot: string = process.cwd()): Promise<void> {
  const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY ?? process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey.startsWith('your_')) {
    logStderr(
      'warn',
      'Skipping live LLM QA run: GOOGLE_GENERATIVE_AI_API_KEY / GEMINI_API_KEY is not configured.',
    );
    return;
  }

  if (!process.env.GOOGLE_GENERATIVE_AI_API_KEY) {
    process.env.GOOGLE_GENERATIVE_AI_API_KEY = apiKey;
  }

  const agent = createBoundedQaAgent(workspaceRoot);
  const result = await agent.generate({ prompt });
  logStderr('info', 'Bounded QA agent completed run', {
    steps: result.steps.length,
    finishReason: result.finishReason,
  });
}
