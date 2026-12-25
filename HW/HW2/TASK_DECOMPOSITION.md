# TASK DECOMPOSITION — HW2: Custom Web-Dev MCP Server & QA Agent

## Mục tiêu
Xây dựng MCP Server v2 (`@modelcontextprotocol/server`) và QA Agent (`HW/HW2`) với 3 công cụ typed bằng Zod, giới hạn vòng lặp `ToolLoopAgent`, cơ chế phê duyệt thủ công cho mutating tool, bảo mật transport (`stderr` / `127.0.0.1` Origin) và `AGENTS.md`.

## Danh sách Task

1. **Task 1 — Khởi tạo dự án (`chore(hw2)`)**
   - Khởi tạo TypeScript project độc lập trong `HW/HW2` với `@modelcontextprotocol/server`, `zod`, `playwright`.
   - Cấu hình `tsconfig.json` strict mode, `.gitignore`, `.env.example` và `TASK_DECOMPOSITION.md`.

2. **Task 2 — Triển khai 2 Read-Only MCP Tools**
   - `scan_env_secrets` (`readOnlyHint: true`): quét AST/regex phát hiện API key, token chưa che hoặc `.env` chưa commit trong thư mục mục tiêu.
   - `audit_wcag_route` (`readOnlyHint: true`): dùng Playwright headless lấy accessibility snapshot để phát hiện vi phạm WCAG 2.2 AA (unlabeled buttons, missing labels, broken headings).

3. **Task 3 — Triển khai Mutating Tool & Governance Controller**
   - `propose_a11y_patch` (`readOnlyHint: false`): sinh unified diff patch sửa lỗi a11y, bị chặn chạy tự động và bắt buộc `toolApproval: { propose_a11y_patch: 'user-approval' }`.
   - Xây dựng `ToolLoopAgent` controller với giới hạn bước `stopWhen: isStepCount(15)`.

4. **Task 4 — Transport Security & `AGENTS.md`**
   - Đảm bảo `stdio` chỉ xuất log ra `stderr`; Streamable HTTP kiểm tra `Origin` header khớp `127.0.0.1`.
   - Viết `AGENTS.md` mô tả tool permissions, approval policy và workflow vận hành.

5. **Task 5 — Kiểm thử, Tài liệu & AI Failure Audit**
   - Chạy `tsc --noEmit`, `build` và automated tests cho 3 tools, `isStepCount(15)`, approval gate và Origin validation.
   - Hoàn thiện `HW/HW2/README.md` và `HW/HW2/AI_FAILURE_AUDIT.md`.
