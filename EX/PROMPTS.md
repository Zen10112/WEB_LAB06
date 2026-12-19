# Prompt Log — WEB-LAB06 (EX0, EX1, EX2, EX3)

Tài liệu ghi lại toàn bộ các prompt gốc đã dùng để triển khai các bài thực hành trong thư mục `EX/` (`EX0`, `EX1`, `EX2`, `EX3`).

---

## EX0 — EX 0.1, EX 0.2 & Sprint 1

### Prompt 0.1 — Khởi tạo project
```text
Đọc đề EX 0.1, EX 0.2, Sprint 1 tôi vừa cung cấp và project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo project độc lập trong folder EX/EX0 bằng React 19 + Vite + TypeScript (strict mode). Tạo EX/EX0/TASK_DECOMPOSITION.md ngắn gọn.
Dùng createRoot từ react-dom/client (không dùng ReactDOM.render), cài zod và firebase v10+ modular SDK. Tạo .env.example với các biến VITE_* và gitignore .env.
Chỉ khởi tạo cấu trúc và dependencies cần thiết trong EX/EX0, chưa làm chức năng chính. Không sửa các folder EX khác.
Commit: chore(ex0): initialize react 19 strict typescript project
```

### Prompt 0.2 — Firebase v10+ Modular Auth & Accessible Modal
```text
Trong EX/EX0, triển khai Firebase v10+ Modular Auth (tree-shakeable imports, không dùng v8 namespace) và modal đăng nhập/đăng ký.
Validate payload bằng TypeScript interfaces + Zod schemas.
Dùng native <dialog>, <label htmlFor={id}> với useId() và form onSubmit (không dùng thẻ <center>, không dùng button onClick thay form submit).
Đảm bảo onAuthStateChanged không bị re-subscribe theo keystroke.
Commit: feat(ex0): implement modular firebase auth and accessible modal
```

### Prompt 0.3 — Typed Social Evidence Feed Shells
```text
Trong EX/EX0, xây dựng các component shell cho #JusticeForHimassTanVuu Social Evidence Feed với strict PostProps và StoryProps:
- <StoriesStrip />
- <EvidenceUploadForm /> (dùng native browser FormData, không cài package form-data của Node)
- <PostStream /> (render với stable key={post._id}, không console.log trong JSX)
Các nút Like, Verify, Share bắt buộc dùng semantic <button> với aria-pressed và aria-label động (không dùng clickable <div>). Giữ giao diện đơn giản, đúng yêu cầu đề.
Commit: feat(ex0): build typed social evidence feed shells
```

### Prompt 0.4 — Delta Feed Sync (`usePusherDelta`) & README
```text
Trong EX/EX0, triển khai custom hook usePusherDelta để nhận bài viết mới từ Pusher, prepend vào state feed và deduplicate theo _id (delta-state sync, không refetch toàn bộ /posts).
Cleanup channel.unbind_all(), unsubscribe và pusher.disconnect() trong return của useEffect.
Chạy tsc --noEmit và build trong EX/EX0, đảm bảo zero console warnings và zero missing key errors. Tạo EX/EX0/README.md ngắn gọn hướng dẫn chạy bài.
Commit: feat(ex0): implement delta feed sync and finalize ex0
```

### Prompt 0.5 — AI Failure Audit (EX0)
```text
Kiểm tra lại EX/EX0 theo đề và tạo EX/EX0/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát các lỗi liên quan đến createRoot, keystroke auth loop, Firebase v8, node form-data, missing key, clickable div và Pusher cleanup.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa, không lấy lỗi legacy trong đề làm lỗi AI nếu không phát sinh; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(ex0): complete ai failure audit
```

---

## EX1 — EX 1.1, EX 1.2 & Sprint 2

### Prompt 1.1 — Khởi tạo project full-stack
```text
Đọc đề EX 1.1, EX 1.2, Sprint 2 tôi vừa cung cấp và project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo project full-stack độc lập trong folder EX/EX1 gồm EX/EX1/frontend (React 19 + Vite + TypeScript) và EX/EX1/backend (Express 5 + TypeScript + Mongoose 8). Tạo EX/EX1/TASK_DECOMPOSITION.md ngắn gọn.
Dùng MongoDB Local database lab06_ex1. Tạo .env.example và gitignore .env.
Chỉ khởi tạo cấu trúc và dependencies cần thiết trong EX/EX1, chưa làm chức năng chính. Không sửa các folder EX khác.
Commit: chore(ex1): initialize signed media upload project
```

### Prompt 1.2 — Express 5 Backend & Post API
```text
Trong EX/EX1/backend, triển khai backend cơ bản bằng Express 5 và Mongoose 8 (không dùng Mongoose 5 callbacks hay useNewUrlParser/useUnifiedTopology).
Tạo strict Post schema gồm authorUid, mediaUrl, caption, timestamps: true và index cho .sort({ createdAt: -1 }).
Thêm middleware verifyFirebaseToken (trả HTTP 401 nếu thiếu/sai Bearer token) và API GET/POST /api/v2/posts dùng native async/await của Express 5.
Commit: feat(ex1): implement express 5 backend and post api
```

### Prompt 1.3 — Presigned Media Endpoint & Security Guardrails
```text
Trong EX/EX1/backend, triển khai endpoint POST /api/v2/media/sign (không dùng GridFS).
Bảo vệ bằng Firebase Bearer token middleware (401) và validate payload bằng Zod: chỉ chấp nhận image/jpeg, image/png, image/webp và size <= 5MB (trả HTTP 400 nếu sai).
Trả về presigned upload URL / signed params (Cloudflare R2 hoặc Cloudinary) có ràng buộc ContentType và expiresIn <= 300s. Giữ toàn bộ storage secret ở EX/EX1/backend/.env.
Nếu có route proxy avatar nhỏ trong memory, dùng multer >= 2.3.0, limits.fileSize <= 5MB và kiểm tra magic bytes.
Commit: feat(ex1): add presigned media endpoint and security guardrails
```

### Prompt 1.4 — Direct Media Upload Frontend & README
```text
Trong EX/EX1/frontend, xây dựng component ImageUpload dùng XMLHttpRequest hoặc fetch để upload binary trực tiếp lên R2/Cloudinary kèm progress bar, sau đó gọi POST /api/v2/posts lưu caption và CDN URL vào MongoDB.
Kiểm tra 3 tiêu chí Sprint 2: payload > 5MB hoặc sai MIME trả 400, thiếu token trả 401, và client bundle không lộ storage secret.
Chạy build và tạo EX/EX1/README.md ngắn gọn hướng dẫn cấu hình .env (R2/Cloudinary, Firebase, MongoDB) và chạy EX/EX1. Chỉ báo cáo kết quả kiểm thử thực tế.
Commit: feat(ex1): integrate direct media upload pipeline
```

### Prompt 1.5 — AI Failure Audit (EX1)
```text
Kiểm tra lại EX/EX1 theo đề và tạo EX/EX1/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát GridFS legacy, Mongoose 5 callbacks, Multer < 2.3.0, thiếu magic bytes/size validation, lộ secret ra client bundle và Express 5 error handling.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(ex1): complete ai failure audit
```

---

## EX2 — EX 2.1 & EX 2.2

### Prompt 2.1 — Khởi tạo MCP v2 Server Project
```text
Đọc đề EX 2.1, EX 2.2 tôi vừa cung cấp và project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo TypeScript project độc lập trong folder EX/EX2 với @modelcontextprotocol/server (v2 SDK, không dùng v1 @modelcontextprotocol/sdk) và zod/v4. Tạo EX/EX2/TASK_DECOMPOSITION.md ngắn gọn.
Chỉ khởi tạo cấu trúc, strict TS config và dependencies cần thiết trong EX/EX2, chưa làm chức năng chính. Không sửa các folder EX khác.
Commit: chore(ex2): initialize mcp v2 server project
```

### Prompt 2.2 — Custom MCP v2 Server & Protocol Guards
```text
Trong EX/EX2, xây dựng custom MCP server sử dụng @modelcontextprotocol/server và zod/v4.
Đăng ký tool rõ ràng bằng server.registerTool(name, { description, inputSchema, outputSchema }, handler).
Tuân thủ stdio discipline: chỉ ghi JSON-RPC hợp lệ ra stdout, toàn bộ log đẩy sang stderr. Với lỗi runtime dự kiến, trả về { isError: true, content: [{ type: 'text', text }] } thay vì crash process.
Nếu hỗ trợ Streamable HTTP transport, bind 127.0.0.1 và kiểm tra strict Origin header (trả HTTP 403 nếu mismatch).
Commit: feat(ex2): implement custom mcp v2 server with protocol guards
```

### Prompt 2.3 — Bounded ToolLoopAgent & QA MCP Config
```text
Trong EX/EX2, triển khai bounded QA agent bằng ToolLoopAgent (AI SDK hoặc @google/genai SDK) với giới hạn bắt buộc stopWhen: isStepCount(20).
Thêm toolApproval gate cho mọi hành động ghi file/sửa state (ví dụ applyPatch: 'user-approval') yêu cầu xác nhận trước khi thực thi.
Tạo file cấu hình/hướng dẫn kết nối @playwright/mcp (browser_snapshot) và chrome-devtools-mcp để phục vụ kiểm thử UI/accessibility/performance. Không bịa kết quả chạy nếu chưa có API key.
Commit: feat(ex2): add bounded tool loop agent and qa mcp config
```

### Prompt 2.4 — MCP Protocol Verification Script & README
```text
Trong EX/EX2, viết script kiểm thử ngắn gọn cho MCP server: kiểm tra tool registration, valid output, stdout không bị lẫn log và trả về isError: true khi gặp lỗi runtime.
Chạy tsc --noEmit và script kiểm thử. Tạo EX/EX2/README.md ngắn gọn hướng dẫn chạy MCP server và cấu hình Playwright/DevTools MCP.
Commit: test(ex2): verify mcp server protocol and add readme
```

### Prompt 2.5 — AI Failure Audit (EX2)
```text
Kiểm tra lại EX/EX2 theo đề và tạo EX/EX2/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát nhầm v1 @modelcontextprotocol/sdk, stdout pollution trên stdio, thiếu isError frame, thiếu stopWhen limit hoặc thiếu toolApproval gate.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(ex2): complete ai failure audit
```

---

## EX3 — EX 3.1, EX 3.2 & Sprint 3

### Prompt 3.1 — Khởi tạo Audit Agent & CI Gates Project
```text
Đọc đề EX 3.1, EX 3.2, Sprint 3 tôi vừa cung cấp và project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo project độc lập trong folder EX/EX3 với TypeScript, @modelcontextprotocol/server, zod/v4, ESLint, Vitest và Playwright. Tạo EX/EX3/TASK_DECOMPOSITION.md ngắn gọn.
Có thể tham khảo cấu trúc MCP từ EX/EX2 nhưng không sửa EX/EX0, EX/EX1, EX/EX2 và giữ EX/EX3 chạy độc lập.
Chỉ khởi tạo cấu trúc và dependencies cần thiết trong EX/EX3, chưa làm chức năng chính.
Commit: chore(ex3): initialize audit agent and ci gates project
```

### Prompt 3.2 — Env Leak & WCAG Audit MCP Tools
```text
Trong EX/EX3, triển khai TypeScript MCP server với 2 custom tools theo Sprint 3, dùng server.registerTool và trả về structuredContent đúng chuẩn MCP:
1. check_env_leaks: quét source files tìm hardcoded secrets, file .env chưa gitignore hoặc leaked API keys.
2. audit_wcag_buttons: quét frontend components kiểm tra phần tử tương tác dùng semantic <button> + aria attributes thay vì clickable <div>.
Viết test kiểm chứng 2 tool phát hiện được fixture lỗi cố ý (hardcoded secret / clickable div) và trả về isError: true cùng structuredContent, sau đó dọn sạch fixture tạm nếu cần.
Commit: feat(ex3): implement env leak and wcag audit mcp tools
```

### Prompt 3.3 — `AGENTS.md` & Four-Stage CI Quality Gates
```text
Trong EX/EX3, tạo file EX/EX3/AGENTS.md (mô tả rõ cấu trúc repo root / monorepo scoping) gồm hướng dẫn setup, lệnh test/lint, code style, boundary rules và PR guidelines.
Tạo GitHub Actions workflow tại EX/EX3/.github/workflows/ci.yml thực thi đủ 4 quality gates:
1. tsc --noEmit
2. ESLint
3. Vitest unit suite (kèm unit test tái hiện lỗi/kiểm thử logic chính)
4. Playwright E2E suite (kèm test flow cơ bản)
Commit: ci(ex3): add agents.md and four-stage ci quality gates
```

### Prompt 3.4 — Verify Local CI Gates & EX3 README
```text
Trong EX/EX3, chạy các lệnh kiểm tra CI local (tsc --noEmit, ESLint, Vitest) và báo kết quả thực tế.
Tạo EX/EX3/README.md ngắn gọn gồm: hướng dẫn chạy audit tools, lệnh chạy CI local, hướng dẫn thực hiện Playwright MCP browser_snapshot audit lên Social Feed (EX/EX0), và bảng ngắn đối chiếu 6 High-Verification Differentiators của EX 3.2 đã áp dụng.
Không tự chạy browser hoặc giả mạo kết quả Playwright nếu môi trường chưa hỗ trợ.
Commit: docs(ex3): verify local ci gates and add ex3 documentation
```

### Prompt 3.5 — AI Failure Audit (EX3)
```text
Kiểm tra lại EX/EX3 theo đề và tạo EX/EX3/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát MCP v2 SDK, structuredContent, isError: true, cấu hình CI 4 gates, AGENTS.md và độ chính xác của 2 tool audit.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa, không tính fixture test cố ý của Sprint 3 là AI failure; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(ex3): complete ai failure audit
```
