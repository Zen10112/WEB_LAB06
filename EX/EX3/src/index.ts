import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { createAuditMcpServer } from './server.js';

async function main(): Promise<void> {
  const server = createAuditMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  process.stderr.write('[ex3-mcp] Audit MCP v2 server connected over stdio.\n');
}

main().catch((error: unknown) => {
  const message = error instanceof Error ? error.message : String(error);
  process.stderr.write(`[ex3-mcp] Fatal startup error: ${message}\n`);
  process.exit(1);
});
