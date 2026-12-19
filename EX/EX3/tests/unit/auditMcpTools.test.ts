import { mkdtemp, rm, writeFile } from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';
import { InMemoryTransport } from '@modelcontextprotocol/server';
import { afterEach, describe, expect, it } from 'vitest';
import { createAuditMcpServer } from '../../src/server.js';

interface JsonRpcCallResponse {
  jsonrpc: string;
  id?: number;
  result?: {
    tools?: Array<{ name: string }>;
    isError?: boolean;
    content?: Array<{ type: string; text?: string }>;
    structuredContent?: {
      targetDir: string;
      scannedFiles: number;
      passed: boolean;
      findings: Array<{ file: string; line: number; rule: string; snippet: string }>;
    };
  };
}

async function callMcpTool(
  toolName: string,
  args: Record<string, unknown>,
): Promise<JsonRpcCallResponse['result']> {
  const server = createAuditMcpServer();
  const [clientTx, serverTx] = InMemoryTransport.createLinkedPair();
  const responses = new Map<number, JsonRpcCallResponse>();

  clientTx.onmessage = (msg) => {
    const response = msg as JsonRpcCallResponse;
    if (typeof response.id === 'number') {
      responses.set(response.id, response);
    }
  };

  await server.connect(serverTx);
  await clientTx.start();

  const waitFor = async (id: number): Promise<JsonRpcCallResponse> => {
    for (let i = 0; i < 100; i += 1) {
      const found = responses.get(id);
      if (found) {
        return found;
      }
      await new Promise((resolve) => setTimeout(resolve, 10));
    }
    throw new Error(`Timed out waiting for response id=${id}`);
  };

  try {
    await clientTx.send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'vitest-mcp-client', version: '0.1.0' },
      },
    });
    await waitFor(1);

    await clientTx.send({
      jsonrpc: '2.0',
      method: 'notifications/initialized',
    });

    await clientTx.send({
      jsonrpc: '2.0',
      id: 2,
      method: 'tools/call',
      params: {
        name: toolName,
        arguments: args,
      },
    });

    const callRes = await waitFor(2);
    return callRes.result;
  } finally {
    await server.close();
  }
}

describe('EX3 Audit MCP v2 Server Tools', () => {
  const createdTempDirs: string[] = [];

  async function createTempFixtureDir(): Promise<string> {
    const dir = await mkdtemp(path.join(os.tmpdir(), 'ex3-audit-fixture-'));
    createdTempDirs.push(dir);
    return dir;
  }

  afterEach(async () => {
    while (createdTempDirs.length > 0) {
      const dir = createdTempDirs.pop();
      if (dir) {
        await rm(dir, { recursive: true, force: true });
      }
    }
  });

  it('check_env_leaks detects planted hardcoded secret and un-gitignored .env with isError: true and structuredContent', async () => {
    const fixtureDir = await createTempFixtureDir();
    const plantedGoogleKey = ['AIza', 'SyA1234567890abcdefghijkLMNOPQRSTUV'].join('');

    await writeFile(path.join(fixtureDir, '.env'), 'SECRET_TOKEN=super_secret_value\n', 'utf8');
    await writeFile(
      path.join(fixtureDir, 'leaked.ts'),
      `export const firebaseApiKey = "${plantedGoogleKey}";\n`,
      'utf8',
    );

    const result = await callMcpTool('check_env_leaks', { targetDir: fixtureDir });

    expect(result?.isError).toBe(true);
    expect(result?.structuredContent?.passed).toBe(false);
    const rules = result?.structuredContent?.findings.map((f) => f.rule) ?? [];
    expect(rules).toContain('un-gitignored-env-file');
    expect(rules).toContain('google-firebase-api-key');
  });

  it('check_env_leaks passes on clean source files with gitignored .env', async () => {
    const fixtureDir = await createTempFixtureDir();
    await writeFile(path.join(fixtureDir, '.gitignore'), '.env\n', 'utf8');
    await writeFile(path.join(fixtureDir, '.env'), 'PORT=3000\n', 'utf8');
    await writeFile(
      path.join(fixtureDir, 'config.ts'),
      'export const apiUrl = process.env.VITE_API_BASE_URL;\n',
      'utf8',
    );

    const result = await callMcpTool('check_env_leaks', { targetDir: fixtureDir });

    expect(result?.isError).toBe(false);
    expect(result?.structuredContent?.passed).toBe(true);
    expect(result?.structuredContent?.findings).toHaveLength(0);
  });

  it('audit_wcag_buttons detects planted clickable <div> and unlabelled <button> with isError: true and structuredContent', async () => {
    const fixtureDir = await createTempFixtureDir();
    await writeFile(
      path.join(fixtureDir, 'BadFeed.tsx'),
      [
        'export function BadFeed() {',
        '  return (',
        '    <section>',
        '      <div className="post__option" onClick={() => {}}>Like</div>',
        '      <button type="button"><svg /></button>',
        '    </section>',
        '  );',
        '}',
      ].join('\n'),
      'utf8',
    );

    const result = await callMcpTool('audit_wcag_buttons', { targetDir: fixtureDir });

    expect(result?.isError).toBe(true);
    expect(result?.structuredContent?.passed).toBe(false);
    const rules = result?.structuredContent?.findings.map((f) => f.rule) ?? [];
    expect(rules).toContain('clickable-non-semantic-element');
    expect(rules).toContain('unlabelled-button');
  });

  it('audit_wcag_buttons passes on accessible semantic <button> components', async () => {
    const fixtureDir = await createTempFixtureDir();
    await writeFile(
      path.join(fixtureDir, 'GoodFeed.tsx'),
      [
        'export function GoodFeed() {',
        '  return (',
        '    <section>',
        '      <button type="button" aria-pressed={false} aria-label="Like post">Like</button>',
        '      <button type="button" aria-label="Close modal"><svg /></button>',
        '    </section>',
        '  );',
        '}',
      ].join('\n'),
      'utf8',
    );

    const result = await callMcpTool('audit_wcag_buttons', { targetDir: fixtureDir });

    expect(result?.isError).toBe(false);
    expect(result?.structuredContent?.passed).toBe(true);
    expect(result?.structuredContent?.findings).toHaveLength(0);
  });
});
