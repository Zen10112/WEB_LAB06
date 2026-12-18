# Browser QA MCP Integration Guide (`@playwright/mcp` & `chrome-devtools-mcp`)

## 1. Bounded Agent Safeguards (`src/agent/qaAgent.ts`)
- **Loop Containment:** Configured with `stopWhen: isStepCount(20)` so recursive verification loops never exceed 20 steps.
- **Human-in-the-Loop Approval:** State-mutating tool `applyPatch` enforces both `needsApproval: true` and `toolApproval: { applyPatch: 'user-approval' }` so no file is written to disk without explicit developer approval.
- **No Fabricated Runs:** If `GOOGLE_GENERATIVE_AI_API_KEY` (or `GEMINI_API_KEY`) is not set, `runQaAudit()` logs a warning to `stderr` and exits cleanly without fabricating results.

## 2. Connecting `@playwright/mcp` (UI & WCAG Accessibility)
Use `mcp-qa.config.json` in your MCP-compatible host (Cursor, Antigravity, Gemini CLI, Claude Desktop):
- Command: `npx -y @playwright/mcp@latest`
- Core tool: `browser_snapshot` — extracts the structured accessibility tree (roles, labels, `aria-pressed`, `aria-label`) to verify semantic `<button>` and `<dialog>` compliance without expensive multimodal screenshots.

## 3. Connecting `chrome-devtools-mcp` (Performance & Network)
- Command: `npx -y chrome-devtools-mcp@latest`
- Core checks:
  - Runtime Web Vitals traces (`LCP`, `INP`).
  - Network waterfall inspection (CORS headers, response status codes, payload sizes).
  - Browser console error and warning monitoring.

## 4. Streamable HTTP Mode (Localhost Only)
To expose the custom EX2 MCP server over Streamable HTTP for remote/local agent clients:
```bash
MCP_TRANSPORT=http MCP_HTTP_PORT=3100 npm run start
```
The listener binds strictly to `127.0.0.1` and rejects mismatched `Origin` headers with HTTP `403`.
