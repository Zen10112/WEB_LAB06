# EX3 — Web-Dev Audit & QA Agent + CI Quality Gates (EX 3.1, EX 3.2 & Sprint 3)

Project TypeScript độc lập trong `EX/EX3` gồm Custom MCP v2 Audit Server (`check_env_leaks`, `audit_wcag_buttons`), file governance [AGENTS.md](./AGENTS.md) và pipeline 4 cổng CI ([.github/workflows/ci.yml](./.github/workflows/ci.yml)).

## 1. Cài đặt & chạy Audit MCP Server

```bash
cd EX/EX3
npm install
npm run build
npm run start
```

Server chạy qua `stdio` (log chỉ ra `stderr`, `stdout` chỉ chứa JSON-RPC 2.0) và expose 2 tools:
- `check_env_leaks` (`{ targetDir }`): quét hardcoded secrets, `.env` chưa nằm trong `.gitignore`, leaked API keys. Trả `structuredContent` và `isError: true` khi phát hiện lỗi.
- `audit_wcag_buttons` (`{ targetDir }`): quét `.tsx`/`.jsx`/`.html` phát hiện clickable `<div>`/`<span>` và `<button>` thiếu nhãn truy cập. Trả `structuredContent` và `isError: true` khi phát hiện lỗi.

## 2. Chạy CI Gates cục bộ

```bash
cd EX/EX3
npm run typecheck   # Gate 1: tsc --noEmit
npm run lint        # Gate 2: eslint .
npm run test        # Gate 3: vitest run (unit & defect-detection tests)
npm run test:e2e    # Gate 4: playwright test (cần chạy `npx playwright install chromium` trước)
```

Hoặc chạy gộp cả 4 cổng:
```bash
npm run ci
```

## 3. Hướng dẫn Playwright MCP `browser_snapshot` Audit lên Social Feed (`EX/EX0`)

1. Khởi động ứng dụng Sprint 1 Social Evidence Feed:
   ```bash
   npm --prefix EX/EX0 run dev -- --port 5173
   ```
2. Cấu hình MCP host kết nối `@playwright/mcp`:
   ```json
   {
     "mcpServers": {
       "playwright": {
         "command": "npx",
         "args": ["-y", "@playwright/mcp@latest"]
       }
     }
   }
   ```
3. Mở `http://localhost:5173` và gọi tool `browser_snapshot` để trích xuất cây accessibility (AXTree), xác minh:
   - Các nút `Like`, `Verify`, `Share`, `Sign In`, `Register` đều có role `button` kèm `aria-pressed` / `aria-label` rõ ràng.
   - Không có clickable `<div>` và `<dialog>` có tiêu đề `aria-labelledby` cùng `<label htmlFor>`.
4. Hoặc chạy Playwright E2E trực tiếp trỏ vào live feed:
   ```bash
   EX0_FEED_URL=http://localhost:5173 npm --prefix EX/EX3 run test:e2e
   ```

## 4. Đối chiếu 6 High-Verification Differentiators (EX 3.2)

| # | Differentiator (EX 3.2) | Cách áp dụng trong LAB 6 |
| :--- | :--- | :--- |
| 1 | **Strict Typing & Runtime Schemas** | TypeScript `strict: true` + `zod` / `zod/v4` validate runtime payload trên cả `EX0`, `EX1`, `EX2`, `EX3`. |
| 2 | **Modern Component Architectures** | React 19 (`createRoot`), Vite, tách rõ client/server boundary và secret isolation (`VITE_*` vs backend `.env`). |
| 3 | **Robust Backend & Security** | Express 5, Mongoose 8, Firebase Bearer Token (`401`), presigned URL `<= 300s`, `multer@^2.3.0` + magic bytes (`EX1`). |
| 4 | **Automated CI/CD & Observability** | 4-stage CI workflow (`tsc --noEmit`, ESLint, Vitest, Playwright E2E) tại `EX/EX3/.github/workflows/ci.yml` + `stderr` diagnostics. |
| 5 | **AI Verification Discipline** | `EX/EX3/AGENTS.md`, bug-reproduction Vitest tests, bounded `ToolLoopAgent` (`stopWhen: isStepCount(20)`, `toolApproval`), và `AI_FAILURE_AUDIT.md` trung thực. |
| 6 | **MCP Tooling & Accessibility** | Custom MCP v2 servers (`@modelcontextprotocol/server`), `check_env_leaks`, `audit_wcag_buttons`, và WCAG 2.2 AA (`<button>`, `<dialog>`, `aria-*`). |
