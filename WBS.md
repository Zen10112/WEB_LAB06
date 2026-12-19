Prompt trên GitHub: https://github.com/Zen10112/WEB_LAB06/blob/main/PROMPTS.md
Link repo GitHub: https://github.com/Zen10112/WEB_LAB06

# Work Breakdown Structure (WBS) — WEB-LAB06

## 1. Tổng quan cấu trúc công việc

| WBS ID | Hạng mục (Work Package) | Công việc chi tiết (Tasks) | Sản phẩm bàn giao (Deliverables) | Commit | Trạng thái |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **1.0** | **EX0 — Frontend Hygiene & `#JusticeForHimassTanVuu` Social Evidence Feed** | | | | **Done** |
| 1.1 | Khởi tạo project độc lập | React 19 (`createRoot`), Vite, TypeScript strict, `zod`, `firebase` v10+ Modular SDK, `.env.example`, `.gitignore` | `EX/EX0/package.json`, `tsconfig.json`, `src/main.tsx`, `TASK_DECOMPOSITION.md` | `21b2861` | Done |
| 1.2 | Modular Firebase Auth & Accessible Modal (EX 0.1) | Tree-shakeable Firebase Auth, Zod schemas, native `<dialog>`, `<label htmlFor>` + `useId()`, `onSubmit`, `onAuthStateChanged` subscribe 1 lần | `src/lib/firebase.ts`, `src/schemas/auth.ts`, `src/hooks/useAuth.ts`, `src/components/AuthDialog.tsx` | `50a402f` | Done |
| 1.3 | Typed Social Evidence Feed Shells (Sprint 1) | Strict `StoryProps`/`PostProps`, `<StoriesStrip />`, `<EvidenceUploadForm />` (native `FormData`), `<PostStream />` (`key={post._id}`, WCAG `<button>` + `aria-pressed`/`aria-label`) | `src/types/feed.ts`, `src/components/StoriesStrip.tsx`, `EvidenceUploadForm.tsx`, `PostStream.tsx` | `186dd07` | Done |
| 1.4 | Delta Feed Sync & Documentation (EX 0.2) | Custom hook `usePusherDelta` prepend + deduplicate `_id`, cleanup `unbind_all()`/`unsubscribe()`/`disconnect()`, hướng dẫn chạy bài | `src/hooks/usePusherDelta.ts`, `EX/EX0/README.md` | `7bce894` | Done |
| 1.5 | AI Failure Audit (EX0) | Rà soát 7 hạng mục EX0 theo 3 chuẩn (Hallucination Tracking, Engineering Analysis, Verified Manual Fix) | `EX/EX0/AI_FAILURE_AUDIT.md` | `28193d5` | Done |
| **2.0** | **EX1 — Signed Direct Media Upload Pipeline (No GridFS)** | | | | **Done** |
| 2.1 | Khởi tạo full-stack project độc lập | `EX/EX1/frontend` (React 19 + Vite + TS strict) & `EX/EX1/backend` (Express 5 + Mongoose 8 + TS strict, MongoDB Local `lab06_ex1`) | `EX/EX1/frontend/`, `EX/EX1/backend/`, `TASK_DECOMPOSITION.md` | `d723228` | Done |
| 2.2 | Express 5 Core & Post API (EX 1.2) | Mongoose 8 connection + strict `Post` schema (`timestamps: true`, index `createdAt: -1`), `verifyFirebaseToken` (HTTP `401`), `GET/POST /api/v2/posts` | `backend/src/config/db.ts`, `models/Post.ts`, `middleware/verifyFirebaseToken.ts`, `routes/posts.ts` | `bb1d37a` | Done |
| 2.3 | Presigned Media Signing & Guardrails (EX 1.1, 1.2) | `POST /api/v2/media/sign` (Zod `<= 5MB` + JPEG/PNG/WebP → `400`, R2/Cloudinary `expiresIn <= 300s`), `multer@^2.3.0` + magic bytes check | `backend/src/utils/magicBytes.ts`, `services/mediaSigner.ts`, `routes/media.ts`, `errorHandler.ts` | `9ab64f9` | Done |
| 2.4 | Direct Media Upload UI & Verification (Sprint 2) | `ImageUpload` dùng `XMLHttpRequest` upload trực tiếp kèm progress bar, gọi `POST /api/v2/posts`, verify 400/401/zero bundle leaks | `frontend/src/components/ImageUpload.tsx`, `services/mediaApi.ts`, `EX/EX1/README.md` | `4bfa3a0` | Done |
| 2.5 | AI Failure Audit (EX1) | Rà soát 6 hạng mục EX1 theo 3 chuẩn tiếng Anh | `EX/EX1/AI_FAILURE_AUDIT.md` | `8e7733f` | Done |
| **3.0** | **EX2 — Custom MCP v2 Server & Bounded QA Agent** | | | | **Done** |
| 3.1 | Khởi tạo MCP v2 TypeScript project | `@modelcontextprotocol/server@^2.6.0` (v2 SDK), `zod/v4`, TS strict (`types: ["node"]`) | `EX/EX2/package.json`, `tsconfig.json`, `TASK_DECOMPOSITION.md` | `1b5ec97` | Done |
| 3.2 | Custom MCP v2 Server & Protocol Guards (EX 2.1) | `server.registerTool(...)`, stdio `stderr`-only logging, `{ isError: true }` frame, Streamable HTTP `127.0.0.1` + `Origin` HTTP `403` guard | `src/logger.ts`, `src/server.ts`, `src/httpTransport.ts`, `src/index.ts` | `b40d0e2` | Done |
| 3.3 | Bounded ToolLoopAgent & QA MCP Config (EX 2.2) | `ToolLoopAgent` (`stopWhen: isStepCount(20)`, `toolApproval: { applyPatch: 'user-approval' }`), cấu hình `@playwright/mcp` & `chrome-devtools-mcp` | `src/agent/qaAgent.ts`, `mcp-qa.config.json`, `QA_MCP_GUIDE.md` | `744f38c` | Done |
| 3.4 | MCP Verification Script & README | Script kiểm thử `stdio` JSON-RPC (`tools/list`, valid output, clean `stdout`, `isError: true`) & hướng dẫn chạy | `scripts/verify-mcp.ts`, `EX/EX2/README.md` | `effcebc` | Done |
| 3.5 | AI Failure Audit (EX2) | Ghi nhận lỗi TS7 `"types": ["node"]` thực tế phát sinh & rà soát 5 hạng mục EX2 | `EX/EX2/AI_FAILURE_AUDIT.md` | `7647fd6` | Done |
| **4.0** | **Tài liệu Prompt & Báo cáo WBS** | | | | **Done** |
| 4.1 | Lưu trữ Prompt Log | Ghi lại toàn bộ prompt gốc đã dùng cho EX0, EX1, EX2 | `PROMPTS.md` | `f62da71` | Done |
| 4.2 | Báo cáo WBS & Chụp màn hình Web | Tạo `WBS.md` kèm ảnh chụp giao diện web EX0 và EX1 | `WBS.md`, `docs/screenshots/` | *(current)* | Done |

---

## 2. Chụp màn hình giao diện Web

### 2.1. EX0 — `#JusticeForHimassTanVuu` Social Evidence Feed (`http://localhost:5173`)
Hiển thị đầy đủ header auth (`Sign In` / `Register`), `Incident Logs` (`<StoriesStrip />`), form `Submit Evidence` (`<EvidenceUploadForm />`) và `Evidence Feed` (`<PostStream />` với các nút semantic `<button>` Like, Verify, Share).

![EX0 — #JusticeForHimassTanVuu Social Evidence Feed](docs/screenshots/ex0-social-evidence-feed.png)

### 2.2. EX1 — Signed Direct Media Upload Pipeline (`http://localhost:5174`)
Hiển thị phần đăng nhập lấy Firebase Bearer Token, form `Direct Signed Image Upload` (`<ImageUpload />` chọn JPEG/PNG/WebP `<= 5MB` và upload trực tiếp kèm progress bar) và danh sách `Published Posts`.

![EX1 — Signed Direct Media Upload Pipeline](docs/screenshots/ex1-signed-media-upload.png)

### 2.3. EX2 — Custom MCP v2 Server (`http://127.0.0.1:3100/health` & Stdio Protocol Check)
`EX2` là Custom MCP v2 Server (`@modelcontextprotocol/server` + `zod/v4`) và Bounded QA Agent (`ToolLoopAgent`) không có giao diện frontend riêng; bên dưới là ảnh chụp thực tế endpoint Streamable HTTP đang chạy trên `127.0.0.1:3100/health` và kết quả chạy `npm --prefix EX\EX2 run test:mcp`:

![EX2 — Custom MCP v2 Streamable HTTP Health](docs/screenshots/ex2-mcp-http-health.png)

```json
{
  "passed": true,
  "registeredTools": [
    "inspect_workspace_file",
    "check_component_contract"
  ],
  "stdoutJsonRpcFrames": 4,
  "runtimeErrorReturnedIsError": true,
  "stderrCaptured": true
}
```
