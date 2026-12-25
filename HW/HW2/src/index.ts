import { pathToFileURL } from 'node:url';
import { McpServer } from '@modelcontextprotocol/server';
import { registerWcagTool } from './tools/auditWcag.js';
import { registerProposeA11yPatchTool } from './tools/proposeA11yPatch.js';
import { registerScanEnvSecretsTool } from './tools/scanEnvSecrets.js';
import { logStderr, startHttpServer, startStdioServer } from './transport.js';

export function createDevAgentServer(): McpServer {
  const server = new McpServer({
    name: 'hw2-web-dev-mcp-agent',
    version: '0.1.0',
  });

  registerScanEnvSecretsTool(server);
  registerWcagTool(server);
  registerProposeA11yPatchTool(server);

  return server;
}

async function main(): Promise<void> {
  const mode = (process.env.MCP_TRANSPORT ?? 'stdio').toLowerCase();
  if (mode === 'http') {
    await startHttpServer(createDevAgentServer);
    return;
  }

  const server = createDevAgentServer();
  await startStdioServer(server);
}

const isEntrypoint =
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(process.argv[1]).href;

if (isEntrypoint) {
  main().catch((err: unknown) => {
    logStderr(
      `Fatal startup error: ${err instanceof Error ? err.message : String(err)}`
    );
    process.exit(1);
  });
}
