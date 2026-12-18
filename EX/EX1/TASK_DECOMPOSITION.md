# TASK DECOMPOSITION — EX1 (EX 1.1, EX 1.2 & Sprint 2)

## Mục tiêu
Xây dựng pipeline upload ảnh trực tiếp có ký số (Signed Direct Media Upload) thay thế GridFS bằng kiến trúc full-stack độc lập trong `EX/EX1` (React 19 + Vite + TypeScript ở `frontend`, Express 5 + TypeScript + Mongoose 8 + MongoDB Local `lab06_ex1` ở `backend`).

## Danh sách Task

1. **Task 1 — Project Scaffold (Done)**
   - Khởi tạo `EX/EX1/frontend` (React 19 + Vite + TypeScript strict) và `EX/EX1/backend` (Express 5 + TypeScript strict + Mongoose 8).
   - Cấu hình `.env.example` trỏ tới MongoDB Local `mongodb://127.0.0.1:27017/lab06_ex1` và `.gitignore` loại trừ `.env`.
   - Cài đặt dependencies cần thiết (`express@5`, `mongoose@8`, `zod`, `multer >= 2.3.0`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `firebase-admin`).

2. **Task 2 — EX 1.2: Express 5 Core, Mongoose 8 Schema & Auth Middleware**
   - Kết nối Mongoose 8 tới `lab06_ex1` (không dùng flags deprecated `useNewUrlParser`, `useUnifiedTopology`, không dùng callback).
   - Định nghĩa `Post` schema (`authorUid`, `mediaUrl`, `caption`, `timestamps: true`, index cho `.sort({ createdAt: -1 })`).
   - Triển khai Firebase Bearer ID Token middleware (thiếu/sai token trả HTTP `401`) và error middleware chuẩn Express 5.

3. **Task 3 — EX 1.1 & Sprint 2: Signing API, Posts API & Multer Guardrails**
   - Triển khai `POST /api/v2/media/sign` validate Zod (`image/jpeg`, `image/png`, `image/webp`, `<= 5MB`, sai trả HTTP `400`), tạo presigned URL / signed params ngắn hạn (`expiresIn <= 300s`, bind `ContentType`).
   - Triển khai `POST /api/v2/posts` & `GET /api/v2/posts` lưu metadata và CDN URL vào MongoDB.
   - Bổ sung Multer v2.3+ memory upload + kiểm tra binary magic bytes + `limits.fileSize <= 5MB` cho avatar proxy (nếu cần).

4. **Task 4 — Sprint 2 Frontend: Reactive `ImageUpload` & Feed Integration**
   - Xây dựng component `ImageUpload` upload trực tiếp binary lên R2/Cloudinary bằng `XMLHttpRequest`/`fetch` kèm progress bar.
   - Gửi metadata + CDN URL về `POST /api/v2/posts` sau khi upload thành công; đảm bảo không rò rỉ storage secret trong bundle frontend.

5. **Task 5 — Verification & Audit**
   - Kiểm tra `tsc --noEmit`, build frontend/backend, test HTTP `400`/`401`, và hoàn thiện `README.md` + `AI_FAILURE_AUDIT.md`.
