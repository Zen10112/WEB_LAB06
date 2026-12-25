# HW2 — Custom Web-Dev MCP Server & QA Agent

Standalone TypeScript MCP v2 server (`@modelcontextprotocol/server`) and bounded QA agent (`ToolLoopAgent`) inside `HW/HW2`.

## 3 Registered MCP Tools
1. `scan_env_secrets` (`readOnlyHint: true`): scans `.env`, config, and source files for exposed API keys/tokens (masked in output) and unignored `.env` files.
2. `audit_wcag_route` (`readOnlyHint: true`): inspects a target URL with headless Playwright to detect `unlabeled-button`, `missing-label`, and `broken-heading`, returning `content` and `structuredContent: { violationCount, violations }`.
3. `propose_a11y_patch` (`readOnlyHint: false`): generates a unified diff patch for WCAG fixes and blocks file writes unless explicit human approval is granted (`toolApproval: { propose_a11y_patch: 'user-approval' }`).

## Setup
```bash
cd HW/HW2
npm install
npx playwright install chromium
```
*(Optional)* Copy `.env.example` to `.env` if switching to loopback Streamable HTTP transport (`MCP_TRANSPORT=http`, `MCP_PORT=3100`).

## Run
- **Stdio transport (default, logs strictly to `stderr`):**
  ```bash
  npm run dev
  ```
- **Loopback Streamable HTTP (`127.0.0.1` only, validates `Origin` header):**
  ```bash
  MCP_TRANSPORT=http npm run dev
  ```

## Typecheck, Build & Test
```bash
npm run typecheck
npm run build
npm test
```
See [AGENTS.md](./AGENTS.md) for transport security rules, tool permission boundaries, and `ToolLoopAgent` (`stopWhen: isStepCount(15)`) governance.
