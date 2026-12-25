import http from 'node:http';
import {
  type McpServer,
  WebStandardStreamableHTTPServerTransport,
} from '@modelcontextprotocol/server';
import { StdioServerTransport } from '@modelcontextprotocol/server/stdio';

export function logStderr(message: string): void {
  process.stderr.write(`[hw2-mcp] ${message}\n`);
}

export function isAllowedLocalOrigin(origin: string | undefined): boolean {
  if (origin === undefined) {
    return true;
  }
  try {
    const parsed = new URL(origin);
    return (
      (parsed.protocol === 'http:' || parsed.protocol === 'https:') &&
      parsed.hostname === '127.0.0.1'
    );
  } catch {
    return false;
  }
}

export async function startStdioServer(server: McpServer): Promise<void> {
  const transport = new StdioServerTransport();
  await server.connect(transport);
  logStderr('MCP server connected over stdio transport');
}

export function createLoopbackHttpServer(
  createServer: () => McpServer
): http.Server {
  return http.createServer(async (req, res) => {
    const origin = req.headers.origin;
    if (!isAllowedLocalOrigin(origin)) {
      res.writeHead(403, { 'Content-Type': 'application/json' });
      res.end(
        JSON.stringify({
          error: 'Forbidden: Origin header must match 127.0.0.1',
        })
      );
      return;
    }

    if (req.url !== '/mcp') {
      res.writeHead(404, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ error: 'Not Found' }));
      return;
    }

    const chunks: Buffer[] = [];
    for await (const chunk of req) {
      chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
    }
    const rawBody = Buffer.concat(chunks);

    const headers = new Headers();
    for (const [key, value] of Object.entries(req.headers)) {
      if (typeof value === 'string') {
        headers.set(key, value);
      } else if (Array.isArray(value)) {
        headers.set(key, value.join(', '));
      }
    }

    const requestInit: RequestInit = {
      method: req.method ?? 'POST',
      headers,
    };
    if (req.method !== 'GET' && req.method !== 'HEAD' && rawBody.length > 0) {
      requestInit.body = rawBody;
    }

    const webRequest = new Request(`http://127.0.0.1${req.url}`, requestInit);
    const server = createServer();
    const transport = new WebStandardStreamableHTTPServerTransport({
      sessionIdGenerator: undefined,
    });
    await server.connect(transport);

    const webResponse = await transport.handleRequest(webRequest);
    res.writeHead(
      webResponse.status,
      Object.fromEntries(webResponse.headers.entries())
    );
    const responseBody = Buffer.from(await webResponse.arrayBuffer());
    res.end(responseBody);
  });
}

export async function startHttpServer(
  createServer: () => McpServer,
  port = Number(process.env.MCP_PORT ?? 3100)
): Promise<http.Server> {
  const httpServer = createLoopbackHttpServer(createServer);
  await new Promise<void>((resolve) => {
    httpServer.listen(port, '127.0.0.1', () => resolve());
  });
  logStderr(`MCP Streamable HTTP server listening on http://127.0.0.1:${port}/mcp`);
  return httpServer;
}
