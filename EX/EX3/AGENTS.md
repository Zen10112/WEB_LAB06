# AGENTS.md — EX3 Web-Dev Audit & QA Agent (AAIF Standard)

## 1. Repository Root & Monorepo Scoping Hierarchy
- This file follows the **Linux Foundation AAIF `AGENTS.md` standard** for deterministic agent context boundaries.
- In a multi-package repository (`WEB-LAB06/EX/EX0`, `EX/EX1`, `EX/EX2`, `EX/EX3`), a root-level `AGENTS.md` defines repository-wide defaults, while localized `AGENTS.md` files closest to a sub-package take precedence over root rules.
- This file (`EX/EX3/AGENTS.md`) governs all development, auditing, and CI tasks inside `EX/EX3`.

## 2. Environment Setup
- **Runtime:** Node.js `>= 20` (ESM `"type": "module"`).
- **Install dependencies:**
  ```bash
  cd EX/EX3
  npm install
  npx playwright install chromium
  ```

## 3. Verification Commands (4 CI Quality Gates)
Run all four gates locally before opening a PR or defending the lab:
1. **Static Type Checking:** `npm run typecheck` (`tsc --noEmit`)
2. **Linting:** `npm run lint` (`eslint .`)
3. **Vitest Unit Suite:** `npm run test` (`vitest run`)
4. **Playwright E2E Suite:** `npm run test:e2e` (`playwright test`)
5. **Combined Local CI:** `npm run ci`

## 4. Code Style & Protocol Rules
- **TypeScript Strict Mode:** `strict: true`, `noUnusedLocals`, `noUnusedParameters`, `noUncheckedIndexedAccess`, explicit `"types": ["node"]`.
- **MCP v2 SDK Only:** Use `@modelcontextprotocol/server` + `zod/v4` with `server.registerTool(name, { description, inputSchema, outputSchema }, handler)`. Never import legacy v1 `@modelcontextprotocol/sdk`.
- **Stdio Discipline:** Zero `console.log` calls (`no-console: error` in ESLint). Write diagnostics strictly to `process.stderr.write(...)` so `stdout` carries only valid JSON-RPC 2.0 frames.
- **Structured Error Protocol:** Return `{ isError: true, content: [{ type: 'text', text }], structuredContent }` on detected defects or expected runtime failures; never crash the MCP process.

## 5. Boundary Restrictions
- **Package Isolation:** Do NOT edit files inside `EX/EX0`, `EX/EX1`, or `EX/EX2` when working on `EX/EX3`.
- **Zero Secret Leaks:** Never hardcode API keys, private keys, or credentials. Keep `.env` gitignored at all times.
- **Clean Fixtures:** Any test creating intentional defects (leaked secrets, clickable `<div>`, unlabelled `<button>`) must create them in `os.tmpdir()` and remove them in `afterEach`.

## 6. Pull Request Guidelines
- Use atomic **Conventional Commits** (`feat(ex3): ...`, `fix(ex3): ...`, `ci(ex3): ...`, `docs(ex3): ...`).
- Every bug fix must include a **Vitest bug-reproduction unit test** that fails before the fix and passes after.
- All 4 CI quality gates (`tsc --noEmit`, ESLint, Vitest, Playwright E2E) must pass with zero warnings/errors before merge.
