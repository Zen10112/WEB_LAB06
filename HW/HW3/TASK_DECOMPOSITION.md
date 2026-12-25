# TASK DECOMPOSITION — HW3: Man Dan FC Streak Tracker, CI/CD & Observability

## Mục tiêu
Xây dựng dashboard **Man Dan FC Crisis & Table Tracker** (`HW/HW3`) bằng React 19 + Vite + TypeScript strict đạt WCAG 2.2 AA, tích hợp Sentry RUM & Core Web Vitals, kiểm thử Vitest + Playwright E2E, và pipeline GitHub Actions CI.

## Danh sách Task

1. **Task 1 — Khởi tạo & Man Dan FC Dashboard (`feat(hw3)`)**
   - Khởi tạo project độc lập `HW/HW3` (React 19 + Vite + TypeScript strict), `.env.example`, `.gitignore`, `TASK_DECOMPOSITION.md`.
   - Xây dựng bộ đếm consecutive losing-streak theo thời gian thực, bảng xếp hạng với 2nd-from-bottom standings delta, và post-match fan reaction stories đạt WCAG 2.2 AA.

2. **Task 2 — Sentry RUM & Core Web Vitals Observability**
   - Triển khai `src/lib/observability.ts` đúng Code Contract (`@sentry/react`, `browserTracingIntegration()`, `tracesSampleRate: 1.0`, `trackCoreWebVitals` cho LCP, INP, CLS).

3. **Task 3 — ESLint, Vitest Regression Tests & Playwright E2E**
   - Cấu hình ESLint, viết Vitest streak-edge regression tests (chuỗi thua, hòa/thắng reset streak, 2nd-from-bottom delta) và Playwright E2E tests.

4. **Task 4 — GitHub Actions CI & Production Portfolio Docs**
   - Cấu hình `.github/workflows/ci.yml` (`typecheck`, `lint`, `test`, Playwright E2E).
   - Hoàn thiện `HW/HW3/README.md` (kiến trúc, hướng dẫn chạy & deploy) và `HW/HW3/AI_FAILURE_AUDIT.md`.
