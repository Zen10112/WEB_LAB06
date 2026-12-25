# HW3 — Man Dan FC Streak Tracker, CI/CD & Observability

Production-ready React 19 + Vite + TypeScript strict dashboard tracking **Man Dan FC**'s consecutive losing streak, 2nd-from-bottom relegation standings delta, and post-match fan reaction stories, backed by Sentry RUM observability and a 4-stage CI quality pipeline.

## Live Deployment
- **Live URL:** `TODO: <paste-your-vercel-or-netlify-url-here>`
- **Lighthouse Accessibility Score (target ≥ 95):** `TODO: <record-after-running-lighthouse-on-live-url>`

## Architecture
- **UI Layer (`src/App.tsx`, `src/components/FanReactionStories.tsx`, `src/styles.css`):**
  - React 19 (`createRoot`), WCAG 2.2 AA semantic HTML (`<header>`, `<main>`, `<section>`, `<article>`, accessible `<table>` with `<caption>` and `<th scope="col">`, skip link, `aria-live="polite"`, `aria-pressed`, ≥ 44px touch targets, high contrast).
- **Domain Logic (`src/lib/streak.ts`):**
  - Pure, regression-tested functions `calculateConsecutiveLosingStreak`, `calculateRelegationDelta`, and `applyMatchOutcomeToStandings`.
- **Observability (`src/lib/observability.ts`):**
  - `@sentry/react` (`browserTracingIntegration()`, `tracesSampleRate: 1.0`, `tracePropagationTargets`) + `web-vitals` reporting LCP (< 2.5s), INP (< 200ms), and CLS (< 0.1) via `Sentry.setMeasurement`. Safely no-ops when `VITE_SENTRY_DSN` is unset locally.
- **CI Quality Pipeline (`.github/workflows/ci.yml`):**
  - Runs on every `push` and `pull_request`: `npm run typecheck` → `npm run lint` → `npm run test` (Vitest) → `npx playwright test` (headless E2E).

## Local Setup & Commands
1. Copy `.env.example` to `.env` (never commit `.env`):
   - `VITE_SENTRY_DSN` — optional Sentry browser DSN for RUM tracing.
   - `VITE_API_BASE_URL` — optional backend API origin.
2. Install and run:
   ```bash
   cd HW/HW3
   npm install
   npm run dev
   ```
3. Run quality gates locally:
   ```bash
   npm run typecheck
   npm run lint
   npm run test
   npm run test:e2e
   npm run build
   ```

## Deploying to Vercel or Netlify
- **Vercel:** Import the repo, set **Root Directory** to `HW/HW3`, add `VITE_SENTRY_DSN` in Project Environment Variables (optional), and deploy (`vercel.json` is preconfigured).
- **Netlify:** Connect the repo, set **Base directory** to `HW/HW3` (`netlify.toml` sets `npm run build` and `dist`), add `VITE_SENTRY_DSN` in Site Environment Variables (optional), and deploy.

## How to Verify Lighthouse Accessibility (Target ≥ 95)
After deploying your Live URL:
1. Open the Live URL in Chrome Incognito → **DevTools → Lighthouse** → select **Accessibility** (Desktop & Mobile) → **Analyze page load**.
2. Or run via CLI:
   ```bash
   npx lighthouse <YOUR_LIVE_URL> --only-categories=accessibility --view
   ```
3. Record the real measured score in the **Live Deployment** section above.
