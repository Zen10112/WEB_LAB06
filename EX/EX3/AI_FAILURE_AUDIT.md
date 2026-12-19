# AI Failure Audit — EX3 (EX 3.1, EX 3.2 & Sprint 3)

## 1. Audit Summary

- **Scope:** Standalone Web-Dev Audit & QA Agent MCP v2 Server, `AGENTS.md` governance contract, and 4-stage CI Quality Gates in `EX/EX3`.
- **Detected AI Code Failures:** **0**
- **Integrity Note:** Intentionally planted Sprint 3 test fixtures (hardcoded API key, un-gitignored `.env`, clickable `<div>`, unlabelled `<button>`) and environment setup prerequisites (initial `npx playwright install chromium` download before running Playwright locally) are **not** counted as AI failures. No defects were fabricated, intentionally injected into source code, or falsified.

---

## 2. Compliance Checklist Audit

| Check Area | Target Requirement | Audited Files | Status |
| --- | --- | --- | --- |
| MCP v2 SDK & `zod/v4` | Use `@modelcontextprotocol/server` (`^2.6.0`) and `zod/v4` with `server.registerTool`; zero legacy v1 `@modelcontextprotocol/sdk` | `package.json`, `src/server.ts`, `src/index.ts` | **PASS** |
| MCP `structuredContent` | Both `check_env_leaks` and `audit_wcag_buttons` define `outputSchema` and return valid `structuredContent` (`targetDir`, `scannedFiles`, `passed`, `findings`) | `src/server.ts`, `tests/unit/auditMcpTools.test.ts` | **PASS** |
| `isError: true` Error Frame | Both tools return `isError: true` alongside `structuredContent` when defects are detected, and `{ isError: true, content: [...] }` on runtime errors | `src/server.ts`, `tests/unit/auditMcpTools.test.ts` | **PASS** |
| 4-Stage CI Workflow | GitHub Actions executes `tsc --noEmit`, ESLint, Vitest unit suite, and Playwright E2E suite | `.github/workflows/ci.yml`, `package.json` | **PASS** |
| `AGENTS.md` Governance | Documents repo root / monorepo scoping hierarchy, setup, test/lint commands, code style, boundary restrictions, and PR guidelines | `AGENTS.md` | **PASS** |
| Audit Tool Accuracy | `check_env_leaks` and `audit_wcag_buttons` catch planted defects and pass clean fixtures without false positives; zero `console.log` (`no-console: error`) | `src/auditors/envLeaks.ts`, `src/auditors/wcagButtons.ts`, `eslint.config.mjs` | **PASS** |

---

## 3. AI Failure Log (3-Standard Evaluation)

### Hallucination Tracking
- **Status:** No AI hallucinations or code-generation defects were detected during the implementation of `EX/EX3`.
- **Evidence:**
  - The lesson learned from `EX/EX2` (explicit `"types": ["node"]` in `tsconfig.json`) was applied proactively in `EX/EX3/tsconfig.json`, preventing `TS2591` errors.
  - All TypeScript strict checks (`tsc --noEmit`), ESLint (`eslint .` with `no-console: error`), Vitest unit tests (`4/4`), and Playwright E2E tests (`1/1`) passed without hallucinated APIs or type mismatches.

### Engineering Analysis
- **Status:** No Code Contract violations occurred in `EX/EX3`.
- **Preventive Controls Applied:**
  - Separated Vitest (`tests/unit/**/*.test.ts`) and Playwright (`tests/e2e`) in `vitest.config.ts` and `playwright.config.ts` so test runners do not conflict.
  - Created temporary defect fixtures strictly inside `os.tmpdir()` via `mkdtemp` and cleaned them up in `afterEach`, preventing fixture leakage into the repository.
  - Constructed the synthetic API key string dynamically in `tests/unit/auditMcpTools.test.ts` so static secret scanners do not trigger false positives on the test file itself.

### Verified Manual Fix
- **Status:** Not applicable — no AI-introduced code bugs required manual remediation.
- **Verification Commands & Actual Results:**
  1. `npm --prefix EX\EX3 run typecheck` (`tsc --noEmit`) → **Exit code 0** (0 errors).
  2. `npm --prefix EX\EX3 run lint` (`eslint .`) → **Exit code 0** (0 errors).
  3. `npm --prefix EX\EX3 run test` (`vitest run`) → **Exit code 0** (`4/4` tests passed in `1.14s`).
  4. `npm --prefix EX\EX3 run test:e2e` (`playwright test` on headless Chromium) → **Exit code 0** (`1/1` passed in `2.2s`).
  5. `npm --prefix EX\EX3 run build` (`tsc`) → **Exit code 0**.
