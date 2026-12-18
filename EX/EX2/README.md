# EX2 — Custom MCP v2 Server & Bounded QA Agent (EX 2.1 & EX 2.2)

Project TypeScript độc lập trong `EX/EX2` xây dựng Custom MCP Server dùng `@modelcontextprotocol/server` (v2 SDK) + `zod/v4` và Bounded QA Agent (`ToolLoopAgent`) kèm cấu hình kết nối `@playwright/mcp` và `chrome-devtools-mcp`.

## 1. Cài đặt & Build

```bash
cd EX/EX2
npm install
npm run typecheck
npm run build
```

## 2. Chạy Custom MCP Server

### Stdio Transport (mặc định — cho MCP host cục bộ)
```bash
npm run start
```
Toàn bộ log chẩn đoán xuất ra `stderr`; `stdout` chỉ chứa các frame JSON-RPC 2.0 hợp lệ.

### Streamable HTTP Transport (localhost-only)
```bash
MCP_TRANSPORT=http MCP_HTTP_PORT=3100 npm run start
```
Bind cố định trên `127.0.0.1` tại `/mcp` và trả **HTTP `403`** nếu `Origin` header không nằm trong danh sách localhost cho phép.

## 3. Chạy kiểm thử MCP Protocol

```bash
npm run test:mcp
```
Script `scripts/verify-mcp.ts` kiểm tra:
- Tool registration (`inspect_workspace_file`, `check_component_contract`)
- Valid output & `structuredContent`
- `stdout` không bị lẫn log (100% JSON-RPC 2.0; log ở `stderr`)
- Lỗi runtime dự kiến trả `{ isError: true, content: [{ type: 'text', text }] }` mà không làm crash process.

## 4. Cấu hình Playwright MCP & Chrome DevTools MCP
Xem [mcp-qa.config.json](./mcp-qa.config.json) và [QA_MCP_GUIDE.md](./QA_MCP_GUIDE.md):
- `@playwright/mcp` (`browser_snapshot`) — kiểm tra cây accessibility (WCAG 2.2 AA).
- `chrome-devtools-mcp` — kiểm tra LCP/INP, network waterfall (CORS) và console errors.
- `src/agent/qaAgent.ts` — `ToolLoopAgent` giới hạn `stopWhen: isStepCount(20)` và `toolApproval: { applyPatch: 'user-approval' }`.
