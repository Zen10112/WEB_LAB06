# AI Failure Audit — HW2 (Custom Web-Dev MCP Server & QA Agent)

This audit documents actual AI-induced defects encountered during the development of `HW/HW2` along with direct verification of all HW2 contract and security requirements. No synthetic or fabricated defects are included.

## Summary of Recorded AI Failures
- **Actual AI failures observed:** 3
- **Audit checklist violations found after verification:** 0

---

## Incident 1: Zod v3 Installed Against MCP v2 SDK (`StandardSchemaWithJSON` Mismatch)

### 1. Hallucination Tracking
- **AI Assumption / Defective Output:** When initializing `HW/HW2/package.json`, the AI installed `zod@^3.24.2` alongside `@modelcontextprotocol/server@^2.6.0`, assuming `z.object(...)` from Zod v3 satisfied the v2 SDK's `server.registerTool` `inputSchema` contract.
- **Initial Defective Configuration (`HW/HW2/package.json`):**
  ```json
  "dependencies": {
    "@modelcontextprotocol/server": "^2.6.0",
    "playwright": "^1.50.1",
    "zod": "^3.24.2"
  }
  ```
- **Observed Evidence (`npm.cmd run --prefix HW\HW2 typecheck`):**
  ```text
  src/tools/auditWcag.ts(99,7): error TS2769: No overload matches this call.
    Type 'ZodObject<{ url: ZodString; }, ...>' is not assignable to type 'StandardSchemaWithJSON<unknown, unknown>'.
      Property 'jsonSchema' is missing in type 'Props<{ url: string; }, { url: string; }>' but required in type 'Props<unknown, unknown>'.
  src/tools/proposeA11yPatch.ts(161,7): error TS2769: No overload matches this call.
  src/tools/scanEnvSecrets.ts(215,7): error TS2769: No overload matches this call.
  ```

### 2. Engineering Analysis
- **Root Cause:** `@modelcontextprotocol/server@2.6.0` (v2 SDK) requires schemas passed to `registerTool({ inputSchema })` to implement `StandardSchemaWithJSON` (`~standard.jsonSchema`), which is provided natively by Zod v4 (`zod@^4.0.0`) rather than Zod v3.
- **Contract Impact:** Broke strict TypeScript compilation across all three MCP tools (`scan_env_secrets`, `audit_wcag_route`, `propose_a11y_patch`).

### 3. Verified Manual Fix
- **Fix Applied:** Upgraded `zod` to `^4.0.0` in `HW/HW2/package.json` and reinstalled dependencies (`npm.cmd install --prefix HW\HW2`).
- **Verification:** `npm.cmd run --prefix HW\HW2 typecheck` and `npm.cmd run --prefix HW\HW2 build` both exited with code `0`.

---

## Incident 2: Direct `page.accessibility.snapshot()` Call Incompatible with Newer Playwright `Page` Types

### 1. Hallucination Tracking
- **AI Assumption / Defective Output:** Following the slide code snippet literally, the AI called `await page.accessibility.snapshot()` directly on Playwright's `Page` type in `src/tools/auditWcag.ts` without checking whether the installed Playwright version still exposed `page.accessibility`.
- **Initial Defective Code (`HW/HW2/src/tools/auditWcag.ts`):**
  ```ts
  await page.goto(url, { waitUntil: 'domcontentloaded' });
  const snapshot = (await page.accessibility.snapshot()) as AccessibilityNode | null;
  ```
- **Observed Evidence (`npm.cmd run --prefix HW\HW2 typecheck`):**
  ```text
  src/tools/auditWcag.ts(109,38): error TS2339: Property 'accessibility' does not exist on type 'Page'.
  ```

### 2. Engineering Analysis
- **Root Cause:** `playwright@^1.50.1` resolved to a newer Playwright release where the legacy `page.accessibility` property was removed from the `Page` type definition and runtime API.
- **Contract Impact:** Caused `audit_wcag_route` to fail strict TypeScript checks and would throw a runtime `TypeError` on Playwright versions without `page.accessibility`.

### 3. Verified Manual Fix
- **Fix Applied:** Added `captureAccessibilitySnapshot(page)` in `HW/HW2/src/tools/auditWcag.ts` using a typed `PageWithLegacyAccessibility` guard: it invokes `page.accessibility.snapshot()` when present and falls back to DOM accessibility extraction via `page.evaluate(...)`, feeding the normalized tree into `parseA11ySnapshot(snapshot)`.
- **Verification:** `npm.cmd run --prefix HW\HW2 test` executed headless Playwright against a live local test page (`audit_wcag_route returns structuredContent { violationCount, violations } via headless Playwright`) and passed (`violationCount: 3`: `unlabeled-button`, `missing-label`, `broken-heading`).

---

## Incident 3: `interface AuditWcagResult` Missing Index Signature for MCP `CallToolResult`

### 1. Hallucination Tracking
- **AI Assumption / Defective Output:** When extracting `runAuditWcagRoute` for direct testing, the AI declared its return type as `export interface AuditWcagResult` and returned it directly from the `server.registerTool` callback.
- **Initial Defective Code (`HW/HW2/src/tools/auditWcag.ts`):**
  ```ts
  export interface AuditWcagResult {
    content: [{ type: 'text'; text: string }];
    structuredContent: {
      violationCount: number;
      violations: A11yViolation[];
    };
  }
  ```
- **Observed Evidence (`npm.cmd run --prefix HW\HW2 typecheck`):**
  ```text
  src/tools/auditWcag.ts(189,10): error TS2769: No overload matches this call.
    Index signature for type 'string' is missing in type 'AuditWcagResult'.
  ```

### 2. Engineering Analysis
- **Root Cause:** In TypeScript, `interface` declarations are open to declaration merging and therefore do not receive an implicit `[x: string]: unknown` index signature, whereas MCP SDK's `CallToolResult` expects an indexable object type.
- **Contract Impact:** Broke `tsc --noEmit` on `registerWcagTool`.

### 3. Verified Manual Fix
- **Fix Applied:** Converted `export interface AuditWcagResult` to a closed `export type AuditWcagResult = { ... };` in `HW/HW2/src/tools/auditWcag.ts`.
- **Verification:** `npm.cmd run --prefix HW\HW2 typecheck`, `npm.cmd run --prefix HW\HW2 build`, and `npm.cmd run --prefix HW\HW2 test` all exited with code `0` (`9/9` tests passed).

---

## HW2 Contract & Security Audit Checklist

| Audit Check | Status | Verification Evidence |
| --- | --- | --- |
| Legacy v1 MCP SDK (`@modelcontextprotocol/sdk`) | **No AI failure detected** | `HW/HW2/package.json` uses `@modelcontextprotocol/server@^2.6.0` (v2 SDK); `Select-String` across `HW/HW2/src` found 0 occurrences of `@modelcontextprotocol/sdk`. |
| `stdout` pollution in `stdio` transport | **No AI failure detected** | `Select-String` across `HW/HW2/src` found 0 `console.log` calls; all logs use `logStderr()` (`process.stderr.write`). Verified by spawning `dist/index.js` in `stdio-and-wcag.test.ts` (all `stdout` lines are valid JSON-RPC 2.0, startup log goes to `stderr`). |
| Missing `readOnlyHint` or `toolApproval` policy | **No AI failure detected** | `scan_env_secrets` and `audit_wcag_route` declare `annotations: { readOnlyHint: true }`; `propose_a11y_patch` declares `annotations: { readOnlyHint: false }` and blocks writes without `humanApproved: true`. `ToolLoopAgent` unconditionally enforces `toolApproval: { propose_a11y_patch: 'user-approval' }`. Verified in `tools.test.ts` and `agent.test.ts`. |
| Missing `stopWhen: isStepCount(15)` bound | **No AI failure detected** | `ToolLoopAgent` defaults to `stopWhen: isStepCount(15)` and `createDefaultQaAgent` passes `stopWhen: isStepCount(15)`. Verified in `agent.test.ts` (halts strictly at step 15 with `stoppedReason: 'step_limit_reached'`). |
| Browser instance leak in `audit_wcag_route` | **No AI failure detected** | `runAuditWcagRoute` wraps `page.goto` and snapshot capture in `try { ... } finally { await browser.close(); }` in `HW/HW2/src/tools/auditWcag.ts`. |

### Automated Test Summary
- `npm.cmd run --prefix HW\HW2 typecheck`: pass (`tsc --noEmit`).
- `npm.cmd run --prefix HW\HW2 build`: pass (`tsc`).
- `npm.cmd run --prefix HW\HW2 test`: **9/9 passed, 0 failed, 0 skipped**.
