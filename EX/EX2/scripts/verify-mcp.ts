import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const projectDir = path.resolve(__dirname, '..');
const serverEntry = path.join(projectDir, 'dist', 'index.js');

interface JsonRpcResponse {
  jsonrpc: string;
  id?: number;
  result?: {
    tools?: Array<{ name: string; inputSchema?: unknown }>;
    isError?: boolean;
    content?: Array<{ type: string; text?: string }>;
    structuredContent?: Record<string, unknown>;
  };
  error?: { code: number; message: string };
}

async function runVerification(): Promise<void> {
  const child = spawn(process.execPath, [serverEntry], {
    cwd: projectDir,
    env: { ...process.env, MCP_TRANSPORT: 'stdio' },
    stdio: ['pipe', 'pipe', 'pipe'],
  });

  const stdoutLines: string[] = [];
  const stderrChunks: string[] = [];
  const responsesById = new Map<number, JsonRpcResponse>();
  let stdoutBuffer = '';

  child.stdout.setEncoding('utf8');
  child.stdout.on('data', (chunk: string) => {
    stdoutBuffer += chunk;
    const parts = stdoutBuffer.split('\n');
    stdoutBuffer = parts.pop() ?? '';

    for (const rawLine of parts) {
      const line = rawLine.trim();
      if (!line) {
        continue;
      }
      stdoutLines.push(line);

      // Verify stdout contains strictly valid JSON-RPC frames (no log pollution).
      const parsed = JSON.parse(line) as JsonRpcResponse;
      assert.equal(parsed.jsonrpc, '2.0', `Unexpected non-JSON-RPC line on stdout: ${line}`);
      if (typeof parsed.id === 'number') {
        responsesById.set(parsed.id, parsed);
      }
    }
  });

  child.stderr.setEncoding('utf8');
  child.stderr.on('data', (chunk: string) => {
    stderrChunks.push(chunk);
  });

  const send = (payload: Record<string, unknown>) => {
    child.stdin.write(`${JSON.stringify(payload)}\n`);
  };

  const waitForId = async (id: number, timeoutMs = 5000): Promise<JsonRpcResponse> => {
    const start = Date.now();
    while (Date.now() - start < timeoutMs) {
      const found = responsesById.get(id);
      if (found) {
        return found;
      }
      await new Promise((resolve) => setTimeout(resolve, 25));
    }
    throw new Error(`Timed out waiting for JSON-RPC response id=${id}`);
  };

  try {
    // 1. Initialize handshake
    send({
      jsonrpc: '2.0',
      id: 1,
      method: 'initialize',
      params: {
        protocolVersion: '2025-03-26',
        capabilities: {},
        clientInfo: { name: 'ex2-verifier', version: '0.1.0' },
      },
    });
    const initRes = await waitForId(1);
    assert.ok(initRes.result, 'Initialize must return a result');

    send({ jsonrpc: '2.0', method: 'notifications/initialized' });

    // 2. Verify tool registration
    send({ jsonrpc: '2.0', id: 2, method: 'tools/list', params: {} });
    const listRes = await waitForId(2);
    const toolNames = (listRes.result?.tools ?? []).map((t) => t.name);
    assert.ok(toolNames.includes('inspect_workspace_file'), 'inspect_workspace_file must be registered');
    assert.ok(toolNames.includes('check_component_contract'), 'check_component_contract must be registered');

    // 3. Verify valid tool output
    send({
      jsonrpc: '2.0',
      id: 3,
      method: 'tools/call',
      params: {
        name: 'inspect_workspace_file',
        arguments: { filePath: 'package.json', maxLines: 5 },
      },
    });
    const validRes = await waitForId(3);
    assert.notEqual(validRes.result?.isError, true, 'Valid file read must not return isError: true');
    assert.equal(validRes.result?.structuredContent?.filePath, 'package.json');

    // 4. Verify runtime error returns { isError: true, content: [{ type: 'text', text }] } without crashing
    send({
      jsonrpc: '2.0',
      id: 4,
      method: 'tools/call',
      params: {
        name: 'inspect_workspace_file',
        arguments: { filePath: 'NON_EXISTENT_FILE_FOR_TEST.txt' },
      },
    });
    const errorRes = await waitForId(4);
    assert.equal(errorRes.result?.isError, true, 'Missing file must return isError: true');
    assert.equal(errorRes.result?.content?.[0]?.type, 'text', 'Error content must be text');
    assert.equal(child.exitCode, null, 'Server process must remain alive after expected tool error');

    // 5. Verify diagnostics went to stderr, not stdout
    assert.ok(stdoutLines.length >= 4, 'Expected at least 4 valid JSON-RPC frames on stdout');
    assert.ok(stderrChunks.join('').includes('[ex2-mcp]'), 'Expected server logs on stderr');

    process.stdout.write(
      JSON.stringify(
        {
          passed: true,
          registeredTools: toolNames,
          stdoutJsonRpcFrames: stdoutLines.length,
          runtimeErrorReturnedIsError: errorRes.result?.isError === true,
          stderrCaptured: true,
        },
        null,
        2,
      ) + '\n',
    );
  } finally {
    child.stdin.end();
    child.kill();
  }
}

runVerification().catch((error: unknown) => {
  process.stderr.write(`MCP verification failed: ${error instanceof Error ? error.stack : String(error)}\n`);
  process.exit(1);
});
