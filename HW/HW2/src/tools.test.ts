import assert from 'node:assert/strict';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import test from 'node:test';
import type { AddressInfo } from 'node:net';
import { createDevAgentServer } from './index.js';
import { parseA11ySnapshot } from './tools/auditWcag.js';
import { proposeA11yPatch } from './tools/proposeA11yPatch.js';
import { scanEnvSecrets } from './tools/scanEnvSecrets.js';
import { createLoopbackHttpServer, isAllowedLocalOrigin } from './transport.js';

test('scan_env_secrets detects unignored .env and exposed secrets while masking values', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hw2-secrets-'));
  try {
    await fs.writeFile(
      path.join(tmpDir, '.env'),
      'API_SECRET=super_real_secret_token_987654\n',
      'utf8'
    );
    await fs.writeFile(
      path.join(tmpDir, 'config.ts'),
      'export const key = "AKIAIOSFODNN7EXAMPLE";\n',
      'utf8'
    );

    const result = await scanEnvSecrets(tmpDir);
    assert.ok(result.findingCount >= 3);
    assert.ok(result.findings.some((f) => f.rule === 'unignored-dotenv-file'));
    assert.ok(result.findings.some((f) => f.rule === 'aws-access-key-id'));
    assert.ok(
      result.findings.every((f) => !f.preview.includes('super_real_secret_token_987654'))
    );
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('parseA11ySnapshot detects unlabeled buttons, missing labels, and broken headings', () => {
  const violations = parseA11ySnapshot({
    role: 'WebArea',
    name: 'Test Page',
    children: [
      { role: 'heading', level: 1, name: 'Main Title' },
      { role: 'heading', level: 3, name: 'Skipped Heading' },
      { role: 'button', name: '' },
      { role: 'textbox', name: '' },
    ],
  });

  assert.equal(violations.length, 3);
  assert.ok(violations.some((v) => v.rule === 'broken-heading'));
  assert.ok(violations.some((v) => v.rule === 'unlabeled-button'));
  assert.ok(violations.some((v) => v.rule === 'missing-label'));
});

test('propose_a11y_patch generates unified diff and blocks writes without humanApproved', async () => {
  const tmpDir = await fs.mkdtemp(path.join(os.tmpdir(), 'hw2-patch-'));
  const targetFile = path.join(tmpDir, 'Card.tsx');
  const initialSource = 'export function Card() {\n  return <button></button>;\n}\n';

  try {
    await fs.writeFile(targetFile, initialSource, 'utf8');

    const blocked = await proposeA11yPatch({
      filePath: targetFile,
      violations: [
        {
          rule: 'unlabeled-button',
          message: 'Button missing label',
          suggestedLabel: 'Verify evidence',
        },
      ],
      apply: true,
      humanApproved: false,
    });

    assert.equal(blocked.status, 'approval_required');
    assert.equal(blocked.applied, false);
    assert.ok(blocked.diff.includes('aria-label="Verify evidence"'));
    assert.equal(await fs.readFile(targetFile, 'utf8'), initialSource);

    const applied = await proposeA11yPatch({
      filePath: targetFile,
      violations: [
        {
          rule: 'unlabeled-button',
          message: 'Button missing label',
          suggestedLabel: 'Verify evidence',
        },
      ],
      apply: true,
      humanApproved: true,
    });

    assert.equal(applied.status, 'applied');
    assert.equal(applied.applied, true);
    const updatedSource = await fs.readFile(targetFile, 'utf8');
    assert.ok(updatedSource.includes('aria-label="Verify evidence"'));
  } finally {
    await fs.rm(tmpDir, { recursive: true, force: true });
  }
});

test('HTTP transport binds 127.0.0.1 and rejects non-127.0.0.1 Origin headers with 403', async () => {
  assert.equal(isAllowedLocalOrigin('http://127.0.0.1:5173'), true);
  assert.equal(isAllowedLocalOrigin('https://evil.example.com'), false);

  const server = createLoopbackHttpServer(createDevAgentServer);
  await new Promise<void>((resolve) => server.listen(0, '127.0.0.1', () => resolve()));
  const address = server.address() as AddressInfo;

  try {
    const res = await fetch(`http://127.0.0.1:${address.port}/mcp`, {
      method: 'POST',
      headers: {
        Origin: 'https://evil.example.com',
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({}),
    });
    assert.equal(res.status, 403);
  } finally {
    await new Promise<void>((resolve, reject) =>
      server.close((err) => (err ? reject(err) : resolve()))
    );
  }
});
