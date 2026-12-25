import type { McpServer } from '@modelcontextprotocol/server';
import { chromium, type Page } from 'playwright';
import { z } from 'zod';

type PageWithLegacyAccessibility = Page & {
  accessibility?: {
    snapshot: () => Promise<AccessibilityNode | null>;
  };
};

async function captureAccessibilitySnapshot(
  page: Page
): Promise<AccessibilityNode | null> {
  const legacyPage = page as PageWithLegacyAccessibility;
  if (typeof legacyPage.accessibility?.snapshot === 'function') {
    return legacyPage.accessibility.snapshot();
  }

  return page.evaluate((): AccessibilityNode => {
    const children: AccessibilityNode[] = [];
    const elements = document.querySelectorAll(
      'button, [role="button"], input, textarea, select, h1, h2, h3, h4, h5, h6, [role="heading"]'
    );

    elements.forEach((el) => {
      const tag = el.tagName.toLowerCase();
      const ariaLabel = el.getAttribute('aria-label')?.trim() ?? '';
      const ariaLabelledBy = el.getAttribute('aria-labelledby');
      const labelledByText = ariaLabelledBy
        ? document.getElementById(ariaLabelledBy)?.textContent?.trim() ?? ''
        : '';
      const id = el.getAttribute('id');
      const associatedLabel = id
        ? document.querySelector(`label[for="${CSS.escape(id)}"]`)?.textContent?.trim() ?? ''
        : '';
      const textName = (el.textContent ?? '').trim();
      const name = ariaLabel || labelledByText || associatedLabel || textName;

      if (tag === 'button' || el.getAttribute('role') === 'button') {
        children.push({ role: 'button', name });
      } else if (/^h[1-6]$/.test(tag) || el.getAttribute('role') === 'heading') {
        const levelAttr = Number(el.getAttribute('aria-level'));
        const level = /^h[1-6]$/.test(tag)
          ? Number(tag.slice(1))
          : Number.isFinite(levelAttr) && levelAttr > 0
            ? levelAttr
            : 0;
        children.push({ role: 'heading', level, name });
      } else if (tag === 'input' || tag === 'textarea' || tag === 'select') {
        const inputType = (el.getAttribute('type') ?? 'text').toLowerCase();
        const role =
          tag === 'select'
            ? 'combobox'
            : inputType === 'checkbox'
              ? 'checkbox'
              : inputType === 'radio'
                ? 'radio'
                : inputType === 'search'
                  ? 'searchbox'
                  : 'textbox';
        children.push({ role, name });
      }
    });

    return {
      role: 'WebArea',
      name: document.title,
      children,
    };
  });
}

export interface AccessibilityNode {
  role?: string;
  name?: string;
  level?: number;
  children?: AccessibilityNode[];
}

export interface A11yViolation {
  rule: 'unlabeled-button' | 'missing-label' | 'broken-heading';
  role: string;
  message: string;
  level?: number;
}

const LABEL_REQUIRED_ROLES = new Set([
  'textbox',
  'searchbox',
  'combobox',
  'checkbox',
  'radio',
  'slider',
  'spinbutton',
]);

export function parseA11ySnapshot(
  snapshot: AccessibilityNode | null
): A11yViolation[] {
  if (!snapshot) {
    return [];
  }

  const violations: A11yViolation[] = [];
  let lastHeadingLevel = 0;

  function visit(node: AccessibilityNode): void {
    const role = (node.role ?? '').toLowerCase();
    const name = (node.name ?? '').trim();

    if (role === 'button' && name.length === 0) {
      violations.push({
        rule: 'unlabeled-button',
        role: 'button',
        message: 'Interactive button is missing an accessible name.',
      });
    }

    if (LABEL_REQUIRED_ROLES.has(role) && name.length === 0) {
      violations.push({
        rule: 'missing-label',
        role,
        message: `Form control with role "${role}" is missing an accessible label.`,
      });
    }

    if (role === 'heading') {
      const level = typeof node.level === 'number' ? node.level : 0;
      if (name.length === 0) {
        violations.push({
          rule: 'broken-heading',
          role: 'heading',
          level,
          message: `Heading (level ${level || 'unknown'}) has empty accessible text.`,
        });
      }
      if (lastHeadingLevel > 0 && level > lastHeadingLevel + 1) {
        violations.push({
          rule: 'broken-heading',
          role: 'heading',
          level,
          message: `Heading level skipped from h${lastHeadingLevel} to h${level}.`,
        });
      }
      if (level > 0) {
        lastHeadingLevel = level;
      }
    }

    if (Array.isArray(node.children)) {
      for (const child of node.children) {
        visit(child);
      }
    }
  }

  visit(snapshot);
  return violations;
}

export type AuditWcagResult = {
  content: [{ type: 'text'; text: string }];
  structuredContent: {
    violationCount: number;
    violations: A11yViolation[];
  };
};

export async function runAuditWcagRoute(url: string): Promise<AuditWcagResult> {
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(url, { waitUntil: 'domcontentloaded' });
    const snapshot = await captureAccessibilitySnapshot(page);
    const violations = parseA11ySnapshot(snapshot);
    return {
      content: [{ type: 'text', text: JSON.stringify(violations) }],
      structuredContent: {
        violationCount: violations.length,
        violations,
      },
    };
  } finally {
    await browser.close();
  }
}

export function registerWcagTool(server: McpServer): void {
  server.registerTool(
    'audit_wcag_route',
    {
      description:
        'Inspects DOM accessibility tree snapshot for unlabeled buttons, missing labels, and broken headings.',
      inputSchema: z.object({ url: z.string().url() }),
      annotations: {
        readOnlyHint: true,
      },
    },
    async ({ url }) => runAuditWcagRoute(url)
  );
}
