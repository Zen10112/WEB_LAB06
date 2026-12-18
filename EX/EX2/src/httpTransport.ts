import http, { type IncomingMessage, type Server, type ServerResponse } from 'node:http';
import {
  createMcpHandler,
  localhostAllowedOrigins,
  validateOriginHeader,
} from '@modelcontextprotocol/server';
import { logStderr } from './logger.js';
import { createWebDevMcpServer } from './server.js';

export interface HttpServerOptions {
  host?: string;
  port?: number;
  allowedOriginHostnames?: string[];
  workspaceRoot?: string;
}

async function readIncomingBody(req: IncomingMessage): Promise<Buffer> {
  const chunks: Buffer[] = [];
  for await (const chunk of req) {
    chunks.push(typeof chunk === 'string' ? Buffer.from(chunk) : chunk);
  }
  return Buffer.concat(chunks);
}

function sendJson(res: ServerResponse, statusCode: number, body: Record<string, unknown>): void {
  const payload = JSON.stringify(body);
  res.writeHead(statusCode, {
    'Content-Type': 'application/json',
    'Content-Length': Buffer.byteLength(payload),
  });
  res.end(payload);
}

export async function startStreamableHttpServer(
  options: HttpServerOptions = {},
): Promise<Server> {
  const host = options.host ?? '127.0.0.1';
  const port = options.port ?? Number(process.env.MCP_HTTP_PORT ?? 3100);
  const allowedOriginHostnames = options.allowedOriginHostnames ?? localhostAllowedOrigins();
  const mcpHandler = createMcpHandler(() => createWebDevMcpServer(options.workspaceRoot));

  const server = http.createServer(async (req, res) => {
    const reqUrl = new URL(req.url ?? '/', `http://${host}:${port}`);

    if (reqUrl.pathname === '/health' && req.method === 'GET') {
      sendJson(res, 200, { status: 'ok', transport: 'streamable-http' });
      return;
    }

    if (reqUrl.pathname !== '/mcp') {
      sendJson(res, 404, { error: 'Not found. Use /mcp for MCP Streamable HTTP.' });
      return;
    }

    // Strict Origin header validation returning HTTP 403 on mismatch.
    const originHeader = req.headers.origin;
    if (originHeader !== undefined) {
      const originCheck = validateOriginHeader(originHeader, allowedOriginHostnames);
      if (!originCheck.ok) {
        logStderr('warn', 'Rejected Streamable HTTP request due to Origin mismatch', {
          origin: originHeader,
        });
        sendJson(res, 403, {
          jsonrpc: '2.0',
          error: {
            code: -32000,
            message: `Forbidden: Origin "${originHeader}" is not allowed.`,
          },
          id: null,
        });
        return;
      }
    }

    try {
      const headers = new Headers();
      for (const [key, value] of Object.entries(req.headers)) {
        if (typeof value === 'string') {
          headers.set(key, value);
        } else if (Array.isArray(value)) {
          headers.set(key, value.join(', '));
        }
      }

      const method = req.method ?? 'GET';
      const hasBody = method !== 'GET' && method !== 'HEAD';
      const bodyBuffer = hasBody ? await readIncomingBody(req) : undefined;

      const webRequest = new Request(reqUrl.toString(), {
        method,
        headers,
        body: bodyBuffer && bodyBuffer.length > 0 ? new Uint8Array(bodyBuffer) : undefined,
      });

      const webResponse = await mcpHandler.fetch(webRequest);
      const responseHeaders: Record<string, string> = {};
      webResponse.headers.forEach((value, key) => {
        responseHeaders[key] = value;
      });

      const responseBody = Buffer.from(await webResponse.arrayBuffer());
      res.writeHead(webResponse.status, responseHeaders);
      res.end(responseBody);
    } catch (error: unknown) {
      const reason = error instanceof Error ? error.message : 'Unexpected HTTP transport error';
      logStderr('error', 'Failed handling Streamable HTTP request', { reason });
      sendJson(res, 500, {
        jsonrpc: '2.0',
        error: { code: -32603, message: 'Internal server error' },
        id: null,
      });
    }
  });

  await new Promise<void>((resolve, reject) => {
    server.once('error', reject);
    server.listen(port, host, () => {
      server.off('error', reject);
      resolve();
    });
  });

  logStderr('info', `MCP Streamable HTTP server listening on http://${host}:${port}/mcp`);
  return server;
}
