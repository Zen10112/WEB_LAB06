# Prompt Log — WEB-LAB06 (HW1, HW2, HW3)

Tài liệu ghi lại toàn bộ các prompt gốc đã dùng để triển khai 3 bài Homework trong thư mục `HW/` (`HW1`, `HW2`, `HW3`).

---

## HW1 — `#JusticeForHimassTanVuu` Media Social Platform

### Prompt 1.1 — Khởi tạo project full-stack
```text
Đọc đề HW1 (và slide Code Contract Signed Media Social Platform) tôi vừa cung cấp cùng project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo project full-stack độc lập trong HW/HW1 gồm HW/HW1/frontend (React 19 + Vite + TypeScript strict, dùng createRoot) và HW/HW1/backend (Express 5 + TypeScript + Mongoose 8). Tạo HW/HW1/TASK_DECOMPOSITION.md ngắn gọn.
Dùng MongoDB Local database lab06_hw1, cài zod và firebase v10+ modular SDK. Tạo .env.example và gitignore .env.
Chỉ khởi tạo cấu trúc và dependencies cần thiết trong HW/HW1, không cài GridFS, không sửa các folder khác.
Commit: chore(hw1): initialize media social platform project
```

### Prompt 1.2 — Auth Guard, Post API & Signed Media Route
```text
Trong HW/HW1/backend, triển khai Mongoose 8 Post schema có index { createdAt: -1 } và timestamps: true (không dùng GridFS, không dùng dead *.herokuapp.com endpoints).
Thêm middleware verifyFirebaseToken bảo vệ mọi mutation route (trả HTTP 401 nếu thiếu/sai Bearer token) và API GET/POST /api/v2/posts.
Triển khai route ký upload trực tiếp (POST /api/v2/media/sign hoặc /sign-cloudinary theo code contract cloudinarySign.ts) dùng Cloudinary signed params (hoặc R2/S3 presigned PUT) với TTL ngắn (3600s), validate input bằng Zod và giữ toàn bộ secret ở backend .env.
Commit: feat(hw1): implement auth guard, post api and signed media route
```

### Prompt 1.3 — Stories Carousel & Accessible EvidencePostCard
```text
Trong HW/HW1/frontend, xây dựng giao diện Newsfeed gồm Stories carousel và component src/components/EvidencePostCard.tsx đúng theo code contract trong đề (<article>, <time>, <img loading="lazy">, semantic <button aria-pressed={verified}>, stable _id keys, zero console warnings).
Validate toàn bộ input người dùng bằng Zod. Giữ giao diện gọn, responsive, đạt WCAG 2.2 AA và không thêm tính năng ngoài đề.
Commit: feat(hw1): build stories carousel and accessible evidence post card
```

### Prompt 1.4 — Direct Upload Progress, Optimistic Update & Pusher Delta Sync
```text
Trong HW/HW1/frontend, triển khai giao diện upload dùng native browser FormData hiển thị progress bar theo thời gian thực và optimistic update khi đăng bài mới.
Tích hợp Pusher delta-sync để nhận bài mới, tránh trùng lặp theo _id và cleanup đầy đủ khi unmount.
Chạy tsc --noEmit và build cho HW/HW1, kiểm tra không có console warnings hay lộ secret. Tạo HW/HW1/README.md ngắn gọn hướng dẫn cấu hình .env và chạy bài.
Commit: feat(hw1): integrate direct upload progress and pusher delta sync
```

### Prompt 1.5 — AI Failure Audit (HW1)
```text
Kiểm tra lại HW/HW1 theo đề và tạo HW/HW1/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát ReactDOM.render, GridFS legacy, thiếu 401 Bearer guard, lộ Cloudinary/R2 secret ở client, thiếu stable _id key, console warnings và Pusher cleanup.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(hw1): complete ai failure audit
```

---

## HW2 — Custom Web-Dev MCP Server & QA Agent

### Prompt 2.1 — Khởi tạo project MCP Server v2
```text
Đọc đề HW2 (và slide Code Contract 3-Tool MCP Dev Agent) tôi vừa cung cấp cùng project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo TypeScript project độc lập trong HW/HW2 với @modelcontextprotocol/server (v2 SDK), zod và playwright. Tạo HW/HW2/TASK_DECOMPOSITION.md ngắn gọn.
Chỉ khởi tạo cấu trúc, strict TS config và dependencies cần thiết trong HW/HW2, chưa làm chức năng chính. Không sửa các folder khác.
Commit: chore(hw2): initialize custom mcp dev agent project
```

### Prompt 2.2 — Triển khai 3 Typed Dev-Agent MCP Tools
```text
Trong HW/HW2, xây dựng MCP server v2 đăng ký đúng 3 tools bằng server.registerTool theo code contract:
1. scan_env_secrets (readOnlyHint: true): quét AST/regex trên .env, config và source files tìm API key/token lộ hoặc .env chưa gitignore.
2. audit_wcag_route (readOnlyHint: true): đúng mẫu auditWcag.ts, dùng headless Playwright page.accessibility.snapshot() phát hiện unlabeled buttons, missing labels, broken headings; trả về content và structuredContent: { violationCount, violations }.
3. propose_a11y_patch (readOnlyHint: false): phân tích lỗi a11y và tạo unified diff patch, bắt buộc yêu cầu human approval trước khi ghi file.
Tuân thủ stdio discipline (mọi log đẩy sang stderr; nếu có Streamable HTTP thì bind 127.0.0.1 và kiểm tra Origin header).
Commit: feat(hw2): implement three typed dev-agent mcp tools
```

### Prompt 2.3 — Bounded ToolLoopAgent & `AGENTS.md` Governance
```text
Trong HW/HW2, triển khai ToolLoopAgent controller với giới hạn bắt buộc stopWhen: isStepCount(15) và cấu hình toolApproval: { propose_a11y_patch: 'user-approval' } để chặn mọi sửa đổi file tự động khi chưa có xác nhận người dùng.
Tạo HW/HW2/AGENTS.md đầy đủ, ngắn gọn mô tả cách setup, lệnh chạy/test, quy tắc bảo mật transport và phạm vi quyền của 3 tools.
Commit: feat(hw2): add bounded tool loop agent and agents.md governance
```

### Prompt 2.4 — Verification Tests & README
```text
Trong HW/HW2, viết script/test ngắn gọn kiểm tra: scan_env_secrets phát hiện secret mẫu, audit_wcag_route trả đúng structuredContent, propose_a11y_patch bị chặn khi chưa approval, và stdout stdio không bị lẫn log.
Chạy tsc --noEmit và test thực tế (không giả mạo kết quả Playwright nếu môi trường chưa cài browser). Tạo HW/HW2/README.md ngắn gọn hướng dẫn chạy và test HW/HW2.
Commit: test(hw2): verify mcp tools, approval gate and add readme
```

### Prompt 2.5 — AI Failure Audit (HW2)
```text
Kiểm tra lại HW/HW2 theo đề và tạo HW/HW2/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát nhầm v1 MCP SDK, stdout pollution, thiếu readOnlyHint/toolApproval, thiếu stopWhen: isStepCount(15) và rò rỉ browser instance trong audit_wcag_route (quên browser.close() khi lỗi).
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(hw2): complete ai failure audit
```

---

## HW3 — Man Dan FC Streak Tracker, CI/CD & Observability

### Prompt 3.1 — Khởi tạo & Man Dan FC Dashboard
```text
Đọc đề HW3 (và slide Code Contract GitHub Actions CI & Sentry Observability) tôi vừa cung cấp cùng project-rules.md ở thư mục gốc WEB-LAB06.
Khởi tạo project độc lập trong HW/HW3 bằng React 19 + Vite + TypeScript strict. Tạo HW/HW3/TASK_DECOMPOSITION.md ngắn gọn.
Xây dựng Man Dan FC Crisis & Table Tracker gồm: bộ đếm consecutive losing-streak theo thời gian thực, 2nd-from-bottom standings delta và post-match fan reaction stories.
Đảm bảo giao diện sạch, responsive và đạt WCAG 2.2 AA (semantic HTML, contrast tốt, keyboard accessible). Tạo .env.example và gitignore .env.
Commit: feat(hw3): initialize man dan fc streak tracker dashboard
```

### Prompt 3.2 — Sentry RUM & Core Web Vitals Tracking
```text
Trong HW/HW3, cài đặt @sentry/react (và web-vitals nếu cần) rồi triển khai src/lib/observability.ts đúng theo code contract trong đề:
- Sentry.init() đọc VITE_SENTRY_DSN, gắn Sentry.browserTracingIntegration(), tracesSampleRate: 1.0 và tracePropagationTargets.
- Hàm trackCoreWebVitals gọi Sentry.setMeasurement(metric.name, metric.value, 'millisecond') để theo dõi LCP (< 2.5s), INP (< 200ms) và CLS (< 0.1).
Tích hợp vào entry point của app an toàn (không crash nếu chưa điền VITE_SENTRY_DSN ở local).
Commit: feat(hw3): integrate sentry rum and core web vitals tracking
```

### Prompt 3.3 — Vitest Regression Tests, Playwright E2E & CI Workflow
```text
Trong HW/HW3, cấu hình đủ scripts trong package.json (typecheck, lint, test) và tạo:
- Vitest streak-edge regression tests (kiểm thử các edge case của bộ đếm chuỗi thua liên tiếp và standings delta).
- Playwright E2E tests kiểm tra luồng hiển thị streak-edge và tương tác chính.
- Workflow HW/HW3/.github/workflows/ci.yml bám sát code contract (checkout, setup-node 20, npm ci, typecheck, lint, test, playwright install --with-deps, playwright test).
Chạy thử typecheck, lint, vitest ở local và báo kết quả thực tế.
Commit: ci(hw3): add vitest regression tests, playwright e2e and ci workflow
```

### Prompt 3.4 — Production Deployment & Architecture README
```text
Kiểm tra production build và cấu hình deploy cho HW/HW3 (ví dụ Vercel/Netlify) để tôi có thể deploy lên Live URL, đảm bảo .env.example ghi rõ VITE_SENTRY_DSN và không lộ secrets.
Rà soát WCAG 2.2 AA (mục tiêu Lighthouse Accessibility >= 95), hướng dẫn tôi tự chạy Lighthouse trên bản deploy, không tự bịa điểm số.
Tạo HW/HW3/README.md ngắn gọn mô tả kiến trúc, cách chạy local, CI gates, Sentry RUM và chừa sẵn mục điền Live URL sau khi tôi deploy.
Commit: docs(hw3): prepare production deployment and architecture readme
```

### Prompt 3.5 — AI Failure Audit (HW3)
```text
Kiểm tra lại HW/HW3 theo đề và tạo HW/HW3/AI_FAILURE_AUDIT.md bằng tiếng Anh theo 3 tiêu chuẩn: Hallucination Tracking, Engineering Analysis và Verified Manual Fix.
Rà soát cấu hình Sentry browserTracingIntegration/setMeasurement, edge case của streak counter, CI workflow steps, Playwright assertions và WCAG 2.2 AA.
Ghi nhận khoảng 3 lỗi AI tiêu biểu nếu thực sự có (kèm code lỗi ban đầu, nguyên nhân, code đã sửa và kết quả xác minh). Tuyệt đối không bịa lỗi, không cố tình tạo lỗi để sửa hoặc giả mạo kết quả test/Lighthouse; không có lỗi thì ghi rõ không phát hiện.
Commit: docs(hw3): complete ai failure audit
```
