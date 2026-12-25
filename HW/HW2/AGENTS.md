# AGENTS.md — HW2 Custom Web-Dev MCP Server & QA Agent

## 1. Setup & Environment
- Runtime: Node.js 20+ (TypeScript strict, ESM `NodeNext`), `@modelcontextprotocol/server` v2, `zod` v4, `playwright`.
- Install dependencies inside `HW/HW2`:
  ```bash
  cd HW/HW2
  npm install
  ```
- Optional environment variables (copy `.env.example` → `.env`, never commit `.env`):
  - `MCP_TRANSPORT=stdio` (`stdio` default, or `http` for local loopback Streamable HTTP)
  - `MCP_HOST=127.0.0.1`
  - `MCP_PORT=3100`

## 2. Commands (Run & Verify)
- Start MCP server (stdio): `npm run dev`
- TypeScript strict check: `npm run typecheck`
- Production compile: `npm run build`
- Automated tests (tools, transport security, bounded agent): `npm test`

## 3. Transport Security Rules
- **Stdio Discipline:** Standard output (`stdout`) is reserved exclusively for JSON-RPC MCP protocol frames. All diagnostic logs MUST go to `stderr` via `logStderr()` (`process.stderr.write`). Never use `console.log`.
- **Loopback Streamable HTTP:** When `MCP_TRANSPORT=http` is used, the server binds strictly to `127.0.0.1` and validates the HTTP `Origin` header against `127.0.0.1`. Requests with non-`127.0.0.1` origins are rejected with HTTP `403 Forbidden`.

## 4. Tool Permissions & Approval Contract

| Tool Name | `readOnlyHint` | Autonomous Policy | Scope & Safety |
| --- | --- | --- | --- |
| `scan_env_secrets` | `true` | Autonomous permitted | Read-only scan of `.env`, config, and source files for leaked keys/tokens or unignored `.env` files. Masks secret values in output. |
| `audit_wcag_route` | `true` | Autonomous permitted | Launches headless Playwright Chromium to inspect live DOM accessibility tree for unlabeled buttons, missing labels, and broken headings. |
| `propose_a11y_patch` | `false` | **BLOCKED** (`user-approval` required) | Mutating tool that generates a unified diff patch for JSX/HTML accessibility fixes. Cannot modify repository files unless explicit human approval is granted. |

## 5. Bounded Agent Governance (`ToolLoopAgent`)
- Every QA agent run is bounded by `stopWhen: isStepCount(15)` to prevent runaway loops.
- `toolApproval: { propose_a11y_patch: 'user-approval' }` is enforced unconditionally in `src/agent/toolLoopAgent.ts`. Without an explicit `true` decision from the developer approval hook, `propose_a11y_patch` is blocked and returns `stoppedReason: 'approval_denied'` without modifying any file.
