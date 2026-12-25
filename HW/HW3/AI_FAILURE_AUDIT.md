# AI Failure Audit — HW3 (Man Dan FC Streak Tracker, CI/CD & Observability)

This audit evaluates `HW/HW3` against the HW3 specification and Code Contract using the three required criteria: **Hallucination Tracking**, **Engineering Analysis**, and **Verified Manual Fix**. In strict compliance with `project-rules.md`, no defects were fabricated or intentionally introduced, and no Lighthouse scores were invented.

## Summary of Recorded AI Failures
- **Actual AI failures observed during `HW/HW3` development:** 0
- **Audit checklist violations found after verification:** 0

---

## 1. Hallucination Tracking
- **No AI failure detected.** All `HW/HW3` implementation steps (`src/lib/streak.ts`, `src/lib/observability.ts`, `src/App.tsx`, `src/components/FanReactionStories.tsx`, `src/lib/streak.test.ts`, `e2e/streak-tracker.spec.ts`, and `.github/workflows/ci.yml`) passed `tsc --noEmit`, `eslint .`, `vitest run`, `playwright test`, and `vite build` on the first run without hallucinated APIs, type errors, or contract mismatches.

## 2. Engineering Analysis
- Carrying forward verified constraints from earlier tasks (explicit `typeRoots: ["./node_modules/@types"]`, strict TypeScript compiler flags, separated Vitest/Playwright test globs via `vitest.config.ts`, and guarded `VITE_SENTRY_DSN` initialization) prevented configuration and runtime failures.
- No Code Contract clause was violated across Sentry RUM, streak-edge domain logic, CI pipeline steps, Playwright E2E assertions, or WCAG 2.2 AA markup.

## 3. Verified Manual Fix
- **Status:** No manual bug fixes were required for AI defects in `HW/HW3`.
- **Verification Commands & Actual Local Results:**
  - `npm.cmd run --prefix HW\HW3 typecheck` → exit code `0` (`tsc --noEmit`).
  - `npm.cmd run --prefix HW\HW3 lint` → exit code `0` (`eslint .`, 0 errors/warnings).
  - `npm.cmd run --prefix HW\HW3 test` → exit code `0` (`vitest run`: **8/8 tests passed** in `src/lib/streak.test.ts`).
  - `npm.cmd run --prefix HW\HW3 test:e2e` → exit code `0` (`playwright test`: **2/2 E2E tests passed** in `e2e/streak-tracker.spec.ts`).
  - `npm.cmd run --prefix HW\HW3 build` → exit code `0` (`vite build` succeeded).

---

## HW3 Contract & Quality Gate Audit Checklist

| Audit Area | Status | Verification Evidence |
| --- | --- | --- |
| Sentry `browserTracingIntegration` & `setMeasurement` | **No AI failure detected** | `HW/HW3/src/lib/observability.ts` configures `Sentry.init({ dsn, integrations: [Sentry.browserTracingIntegration()], tracesSampleRate: 1.0, tracePropagationTargets: ['localhost', /^https:\/\/api\.s3t-lab6\.uit\.edu\.vn/] })`, guards against empty `VITE_SENTRY_DSN` locally, and reports LCP, INP, and CLS via `trackCoreWebVitals` calling `Sentry.setMeasurement(metric.name, metric.value, 'millisecond')`. |
| Consecutive losing-streak & standings delta edge cases | **No AI failure detected** | `HW/HW3/src/lib/streak.test.ts` (8/8 passed) verifies empty history (`0`), baseline streak (`5`), immediate reset to `0` on `W`/`D`, non-accumulation across earlier losses separated by a `D`, all-loss arrays, `isSecondFromBottom` flag, safety/bottom deltas, and unknown `clubId` handling. |
| GitHub Actions CI workflow steps | **No AI failure detected** | `HW/HW3/.github/workflows/ci.yml` matches the Code Contract: `actions/checkout@v4`, `actions/setup-node@v4` (Node 20, `cache: 'npm'`), `npm ci`, `npm run typecheck`, `npm run lint`, `npm run test`, `npx playwright install --with-deps`, and `npx playwright test`. |
| Playwright E2E assertions | **No AI failure detected** | `HW/HW3/e2e/streak-tracker.spec.ts` (2/2 passed locally) verifies baseline `5` streak, `2nd from Bottom`, `-4 pts` safety delta, `Record Loss` → `6`, `Record Win` → `0` & `-1 pts`, `Reset` → `5`, and fan reaction mood filtering with `aria-pressed="true"`. |
| WCAG 2.2 AA & Lighthouse Accessibility | **No AI failure detected (static/E2E); Live Lighthouse pending deploy** | `HW/HW3/index.html`, `src/App.tsx`, `src/components/FanReactionStories.tsx`, and `src/styles.css` implement `<html lang="en">`, `<meta name="description">`, skip link, semantic landmarks (`<header>`, `<main>`, `<section>`, `<article>`), sequential headings (`h1`→`h2`→`h3`), `<table>` with `<caption>` and `<th scope="col">`, `aria-live="polite"`, `aria-pressed`, ≥ 44px touch targets, and high contrast. Live Lighthouse Accessibility score (target ≥ 95) has not been measured yet and is left to be recorded in `HW/HW3/README.md` after deployment. |
