# TASK DECOMPOSITION — EX2 (EX 2.1 & EX 2.2)

## Mục tiêu
Xây dựng Custom MCP Server (v2 SDK) và cấu hình Agentic QA Loop (ToolLoopAgent + Playwright MCP / Chrome DevTools MCP) độc lập trong `EX/EX2`.

## Danh sách Task

1. **Task 1 — Project Scaffold (Done)**
   - Khởi tạo TypeScript project độc lập trong `EX/EX2` với `strict: true` (`NodeNext`).
   - Cài đặt `@modelcontextprotocol/server` (v2 SDK, không dùng v1 `@modelcontextprotocol/sdk`) và `zod` (`zod/v4`).
   - Thiết lập `.env.example`, `.gitignore` và entrypoint log qua `stderr`.

2. **Task 2 — EX 2.1: Custom MCP Server (v2 SDK) & Transport Security**
   - Đăng ký tools bằng `server.registerTool(name, { description, inputSchema, outputSchema }, handler)` với `zod/v4`.
   - Đảm bảo stdio discipline (chỉ JSON-RPC trên `stdout`, mọi log ra `stderr`), trả lỗi có cấu trúc `{ isError: true, content: [...] }` không làm crash process.
   - Hỗ trợ Streamable HTTP bind tại `127.0.0.1` kèm kiểm tra `Origin` header (trả HTTP `403` khi mismatch).

3. **Task 3 — EX 2.2: Bounded ToolLoopAgent & Browser QA MCP Integration**
   - Cấu hình `ToolLoopAgent` với giới hạn bước `stopWhen: isStepCount(20)` và human-in-the-loop `toolApproval: { applyPatch: 'user-approval' }`.
   - Kết nối cấu hình Playwright MCP (`@playwright/mcp`, `browser_snapshot`) và Chrome DevTools MCP (`chrome-devtools-mcp`) cho kiểm thử WCAG và hiệu năng.

4. **Task 4 — Verification & Audit**
   - Kiểm tra `tsc --noEmit`, `tsc` build, xác minh giao thức JSON-RPC / HTTP Origin `403`, và hoàn thiện `README.md`, `AI_FAILURE_AUDIT.md`.
