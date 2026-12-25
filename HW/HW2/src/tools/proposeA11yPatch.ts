import fs from 'node:fs/promises';
import path from 'node:path';
import type { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod';

const violationInputSchema = z.object({
  rule: z.enum(['unlabeled-button', 'missing-label', 'broken-heading']),
  message: z.string().min(1),
  suggestedLabel: z.string().trim().min(1).optional(),
  fromLevel: z.number().int().min(2).max(6).optional(),
  toLevel: z.number().int().min(1).max(6).optional(),
});

export const proposeA11yPatchInputSchema = z.object({
  filePath: z.string().min(1).describe('Path to the JSX/HTML source file'),
  violations: z.array(violationInputSchema).min(1),
  apply: z.boolean().optional().default(false),
  humanApproved: z
    .boolean()
    .optional()
    .default(false)
    .describe('Explicit human developer approval required before writing file'),
});

export type ProposeA11yPatchInput = z.infer<typeof proposeA11yPatchInputSchema>;

export interface ProposeA11yPatchResult {
  status: 'proposed' | 'approval_required' | 'applied';
  applied: boolean;
  requiresApproval: boolean;
  toolApprovalPolicy: 'user-approval';
  filePath: string;
  diff: string;
  changesCount: number;
}

export function buildUnifiedDiff(
  fileLabel: string,
  original: string,
  patched: string
): { diff: string; changesCount: number } {
  const oldLines = original.split(/\r?\n/);
  const newLines = patched.split(/\r?\n/);
  const maxLen = Math.max(oldLines.length, newLines.length);
  const hunkLines: string[] = [];
  let changesCount = 0;

  for (let i = 0; i < maxLen; i += 1) {
    const oldLine = oldLines[i];
    const newLine = newLines[i];
    if (oldLine === newLine) {
      if (oldLine !== undefined) {
        hunkLines.push(` ${oldLine}`);
      }
      continue;
    }
    changesCount += 1;
    if (oldLine !== undefined) {
      hunkLines.push(`-${oldLine}`);
    }
    if (newLine !== undefined) {
      hunkLines.push(`+${newLine}`);
    }
  }

  const diff = [
    `--- a/${fileLabel}`,
    `+++ b/${fileLabel}`,
    `@@ -1,${oldLines.length} +1,${newLines.length} @@`,
    ...hunkLines,
  ].join('\n');

  return { diff, changesCount };
}

function applyA11yTransformations(
  source: string,
  violations: ProposeA11yPatchInput['violations']
): string {
  let updated = source;

  for (const violation of violations) {
    if (violation.rule === 'unlabeled-button') {
      const label = violation.suggestedLabel ?? 'Action button';
      updated = updated.replace(
        /<button(?![^>]*aria-label=)([^>]*)>\s*<\/button>/i,
        `<button type="button" aria-label="${label}"$1></button>`
      );
    } else if (violation.rule === 'missing-label') {
      const label = violation.suggestedLabel ?? 'Input field';
      updated = updated.replace(
        /<input(?![^>]*aria-label=)([^>]*)\/?>/i,
        `<input aria-label="${label}"$1 />`
      );
    } else if (violation.rule === 'broken-heading') {
      const from = violation.fromLevel ?? 3;
      const to = violation.toLevel ?? Math.max(1, from - 1);
      const headingRegex = new RegExp(
        `<h${from}([^>]*)>([\\s\\S]*?)<\\/h${from}>`,
        'i'
      );
      updated = updated.replace(headingRegex, `<h${to}$1>$2</h${to}>`);
    }
  }

  return updated;
}

export async function proposeA11yPatch(
  rawInput: ProposeA11yPatchInput
): Promise<ProposeA11yPatchResult> {
  const input = proposeA11yPatchInputSchema.parse(rawInput);
  const resolvedPath = path.resolve(input.filePath);
  const original = await fs.readFile(resolvedPath, 'utf8');
  const patched = applyA11yTransformations(original, input.violations);
  const fileLabel = path.basename(resolvedPath);
  const { diff, changesCount } = buildUnifiedDiff(fileLabel, original, patched);

  if (input.apply && !input.humanApproved) {
    return {
      status: 'approval_required',
      applied: false,
      requiresApproval: true,
      toolApprovalPolicy: 'user-approval',
      filePath: resolvedPath,
      diff,
      changesCount,
    };
  }

  if (input.apply && input.humanApproved) {
    await fs.writeFile(resolvedPath, patched, 'utf8');
    return {
      status: 'applied',
      applied: true,
      requiresApproval: false,
      toolApprovalPolicy: 'user-approval',
      filePath: resolvedPath,
      diff,
      changesCount,
    };
  }

  return {
    status: 'proposed',
    applied: false,
    requiresApproval: true,
    toolApprovalPolicy: 'user-approval',
    filePath: resolvedPath,
    diff,
    changesCount,
  };
}

export function registerProposeA11yPatchTool(server: McpServer): void {
  server.registerTool(
    'propose_a11y_patch',
    {
      description:
        'Mutating tool that analyzes detected WCAG accessibility flaws and generates a unified diff patch; strictly gated behind explicit human approval before writing files.',
      inputSchema: proposeA11yPatchInputSchema,
      annotations: {
        readOnlyHint: false,
      },
    },
    async (args) => {
      const result = await proposeA11yPatch(args);
      return {
        content: [{ type: 'text', text: result.diff }],
        structuredContent: { ...result },
      };
    }
  );
}
