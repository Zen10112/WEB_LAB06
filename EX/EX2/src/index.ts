import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';
import { startStreamableHttpServer } from './httpTransport.js';
import { logStderr } from './logger.js';
import { createWebDevMcpServer } from './server.js';

async function main(): Promise<void> {
  const transportMode = (process.env.MCP_TRANSPORT ?? 'stdio').toLowerCase();

  if (transportMode === 'http') {
    await startStreamableHttpServer({
      host: '127.0.0.1',
      port: Number(process.env.MCP_HTTP_PORT ?? 3100),
    });
    return;
  }

  const server = createWebDevMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logStderr('info', 'MCP v2 server connected over stdio transport');
}

main().catch((error: unknown) => {
  const reason = error instanceof Error ? error.message : String(error);
  logStderr('error', 'Fatal startup error', { reason });
  process.exit(1);
});
