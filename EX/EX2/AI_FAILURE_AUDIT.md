# AI Failure Audit — EX2 (EX 2.1 & EX 2.2)

## 1. Audit Summary

- **Scope:** Standalone TypeScript Custom MCP v2 Server and Bounded QA Agent in `EX/EX2`.
- **Detected AI Code Failures:** **1** (documented truthfully below with exact compiler evidence; no additional failures were fabricated).
- **Integrity Note:** Legacy anti-patterns referenced in the assignment slides (e.g., v1 `@modelcontextprotocol/sdk`, `stdout` log pollution, uncaught tool crashes, unbounded agent loops, missing `toolApproval`) did not occur in our generated code and are not fabricated as AI failures.

---

## 2. Compliance Checklist Audit

| Check Area | Target Requirement | Audited Files | Status |
| --- | --- | --- | --- |
| MCP v2 SDK & `zod/v4` | Use `@modelcontextprotocol/server` (`^2.6.0`) and `zod/v4`; zero v1 `@modelcontextprotocol/sdk` | `package.json`, `src/server.ts`, `src/index.ts`, `src/httpTransport.ts` | **PASS** |
| Stdio `stdout` Discipline | Only valid JSON-RPC 2.0 frames on `stdout`; all diagnostics routed to `process.stderr.write` | `src/logger.ts`, `src/index.ts`, `scripts/verify-mcp.ts` | **PASS** |
| Error Frame Protocol | Expected runtime errors return `{ isError: true, content: [{ type: 'text', text }] }` without crashing process | `src/server.ts`, `scripts/verify-mcp.ts` | **PASS** |
| Streamable HTTP Security | Bind strictly to `127.0.0.1` and reject mismatched `Origin` headers with HTTP `403` | `src/httpTransport.ts` | **PASS** |
| Bounded QA Loop & Approval Gate | `ToolLoopAgent` configured with `stopWhen: isStepCount(20)` and `toolApproval: { applyPatch: 'user-approval' }` + `needsApproval: true` | `src/agent/qaAgent.ts` | **PASS** |

---

## 3. Recorded AI Failures (3-Standard Evaluation)

### Failure #1 — Missing Explicit `"types": ["node"]` in `tsconfig.json` under TypeScript 7

#### 1. Hallucination Tracking
- **AI Assumption / Faulty Output:** During Task 1 scaffolding, the AI generated `EX/EX2/tsconfig.json` without an explicit `"types": ["node"]` field, assuming `@types/node` installed in `devDependencies` would be auto-loaded globally (legacy TypeScript 5 behavior).
- **Initial Faulty Code (`EX/EX2/tsconfig.json`):**
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "module": "NodeNext",
      "moduleResolution": "NodeNext",
      "strict": true,
      "esModuleInterop": true
    }
  }
  ```
- **Observed Evidence (`npm --prefix EX\EX2 run typecheck`):**
  ```text
  src/index.ts(2,1): error TS2591: Cannot find name 'process'. Do you need to install type definitions for node? Try `npm i --save-dev @types/node` and then add 'node' to the types field in your tsconfig.
  ```

#### 2. Engineering Analysis
- **Root Cause:** TypeScript 7 (`typescript@^7.1.2`) enforces explicit global type inclusion rather than implicitly loading all `@types/*` packages when `"types"` is omitted.
- **Contract Impact:** Blocked `tsc --noEmit` and `tsc` compilation for `src/index.ts` (and every subsequent Node.js module accessing `process.stderr` or `process.env`), violating strict TypeScript build readiness.

#### 3. Verified Manual Fix
- **Corrected Code (`EX/EX2/tsconfig.json`):**
  ```json
  {
    "compilerOptions": {
      "target": "ES2022",
      "module": "NodeNext",
      "moduleResolution": "NodeNext",
      "strict": true,
      "types": ["node"],
      "esModuleInterop": true
    }
  }
  ```
- **Verification Commands & Actual Results:**
  1. `npm --prefix EX\EX2 run typecheck` (`tsc --noEmit`) → **Exit code 0** (0 errors).
  2. `npm --prefix EX\EX2 run build` (`tsc`) → **Exit code 0** (0 errors).
  3. `npm --prefix EX\EX2 run test:mcp` → **PASS** (`passed: true`, 4 valid JSON-RPC frames on `stdout`, `runtimeErrorReturnedIsError: true`, `stderrCaptured: true`).
  4. Streamable HTTP runtime check → bound to `127.0.0.1`, `GET /health -> 200`, `POST /mcp` with `Origin: https://evil.example -> 403`.
