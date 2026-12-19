# TASK DECOMPOSITION — EX3 (EX 3.1, EX 3.2 & Sprint 3)

## Mục tiêu
Xây dựng Web-Dev Audit & QA Agent độc lập trong `EX/EX3` gồm Custom MCP v2 Server (`check_env_leaks`, `audit_wcag_buttons`), chuẩn governance `AGENTS.md`, và hệ thống Verification CI Gates (`tsc --noEmit`, ESLint, Vitest, Playwright E2E).

## Danh sách Task

1. **Task 1 — Project Scaffold (Done)**
   - Khởi tạo project độc lập trong `EX/EX3` với TypeScript strict (`types: ["node"]`), `@modelcontextprotocol/server`, `zod` (`zod/v4`), ESLint, Vitest và Playwright.
   - Thiết lập cấu hình cơ bản (`tsconfig.json`, `eslint.config.mjs`, `vitest.config.ts`, `playwright.config.ts`, `.gitignore`).

2. **Task 2 — Sprint 3: Custom MCP Audit Server (`check_env_leaks` & `audit_wcag_buttons`)**
   - Xây dựng MCP v2 server đăng ký 2 tools bằng `server.registerTool(...)` với `zod/v4`:
     - `check_env_leaks`: quét hardcoded secrets, `.env` chưa gitignore, leaked API keys.
     - `audit_wcag_buttons`: quét frontend component đảm bảo dùng semantic `<button>` + `aria-*`, phát hiện clickable `<div>` hoặc button thiếu label.
   - Trả về đúng MCP `structuredContent` và `{ isError: true, content: [...] }` khi phát hiện lỗi cố ý chèn vào.

3. **Task 3 — EX 3.1: `AGENTS.md` Governance & CI Quality Gates**
   - Tạo `AGENTS.md` (hướng dẫn setup, lệnh test/lint, coding boundaries, quy tắc PR).
   - Viết Vitest unit tests kiểm thử `check_env_leaks` và `audit_wcag_buttons` (bao gồm defect-detection tests).
   - Viết Playwright E2E / accessibility audit kiểm tra live DOM của Sprint 1 Social Feed.
   - Tạo cấu hình CI (GitHub Actions workflow / local CI script) chạy đủ 4 cổng: `tsc --noEmit`, ESLint, Vitest, Playwright.

4. **Task 4 — Verification & Audit**
   - Chạy toàn bộ local CI gates, hoàn thiện `EX/EX3/README.md` và `EX/EX3/AI_FAILURE_AUDIT.md`.
