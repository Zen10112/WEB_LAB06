export type LogLevel = 'info' | 'warn' | 'error';

/**
 * Strictly writes diagnostic logs to stderr so stdout remains reserved
 * exclusively for valid JSON-RPC frames when running over stdio transport.
 */
export function logStderr(level: LogLevel, message: string, meta?: Record<string, unknown>): void {
  const payload = meta ? ` ${JSON.stringify(meta)}` : '';
  process.stderr.write(`[ex2-mcp][${level}] ${message}${payload}\n`);
}
