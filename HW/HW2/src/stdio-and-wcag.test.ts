import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import http from 'node:http';
import path from 'node:path';
import test from 'node:test';
import type { AddressInfo } from 'node:net';
import { runAuditWcagRoute } from './tools/auditWcag.js';

test('stdio server writes logs only to stderr and keeps stdout strictly JSON-RPC', async () => {
  const entry = path.resolve(process.cwd(), 'dist', 'index.js');
  const child = spawn(process.execPath, [entry], {
    env: { ...process.env, MCP_TRANSPORT: 'stdio' },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  let stdoutData = '';
  let stderrData = '';

  child.stdout.on('data', (chunk: Buffer) => {
    stdoutData += chunk.toString('utf8');
  });
  child.stderr.on('data', (chunk: Buffer) => {
    stderrData += chunk.toString('utf8');
  });

  const initRequest = JSON.stringify({
    jsonrpc: '2.0',
    id: 1,
    method: 'initialize',
    params: {
      protocolVersion: '2025-03-26',
      capabilities: {},
      clientInfo: { name: 'hw2-verifier', version: '0.1.0' },
    },
  });

  child.stdin.write(`${initRequest}\n`);

  await new Promise<void>((resolve) => {
    const timer = setTimeout(resolve, 1200);
    child.stdout.on('data', () => {
      if (stdoutData.includes('\n')) {
        clearTimeout(timer);
        resolve();
      }
    });
  });

  child.kill();

  assert.ok(stderrData.includes('[hw2-mcp]'), 'Expected startup log on stderr');
  const stdoutLines = stdoutData
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);
  assert.ok(stdoutLines.length >= 1, 'Expected JSON-RPC response on stdout');

  for (const line of stdoutLines) {
    assert.doesNotMatch(line, /\[hw2-mcp\]/);
    const parsed = JSON.parse(line) as { jsonrpc?: string };
    assert.equal(parsed.jsonrpc, '2.0');
  }
});

test('audit_wcag_route returns structuredContent { violationCount, violations } via headless Playwright', async (t) => {
  const htmlServer = http.createServer((_req, res) => {
    res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
    res.end(
      '<!doctype html><html lang="en"><body><h1>Title</h1><h3>Skipped</h3><button></button><input type="text" /></body></html>'
    );
  });

  await new Promise<void>((resolve) =>
    htmlServer.listen(0, '127.0.0.1', () => resolve())
  );
  const address = htmlServer.address() as AddressInfo;
  const url = `http://127.0.0.1:${address.port}/`;

  try {
    const result = await runAuditWcagRoute(url);
    assert.equal(result.content[0].type, 'text');
    assert.equal(
      result.structuredContent.violationCount,
      result.structuredContent.violations.length
    );
    assert.equal(result.structuredContent.violationCount, 3);
    assert.ok(
      result.structuredContent.violations.some((v) => v.rule === 'unlabeled-button')
    );
    assert.ok(
      result.structuredContent.violations.some((v) => v.rule === 'missing-label')
    );
    assert.ok(
      result.structuredContent.violations.some((v) => v.rule === 'broken-heading')
    );
  } catch (error: unknown) {
    const message = error instanceof Error ? error.message : String(error);
    if (
      message.includes("Executable doesn't exist") ||
      message.includes('Please run the following command to download new browsers')
    ) {
      t.skip(`Playwright Chromium browser not installed in this environment: ${message.split('\n')[0]}`);
      return;
    }
    throw error;
  } finally {
    await new Promise<void>((resolve, reject) =>
      htmlServer.close((err) => (err ? reject(err) : resolve()))
    );
  }
});
