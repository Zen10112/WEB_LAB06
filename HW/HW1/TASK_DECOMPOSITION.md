# TASK DECOMPOSITION — HW1: `#JusticeForHimassTanVuu` Media Social Platform

## Mục tiêu
Xây dựng nền tảng mạng xã hội chia sẻ media full-stack (`HW/HW1/frontend` + `HW/HW1/backend`) sử dụng React 19, TypeScript strict, Zod, Express 5, Mongoose 8 (`lab06_hw1`), Firebase v10+ Auth, Cloudinary signed direct upload và Pusher real-time sync. Không dùng GridFS hay endpoint Heroku cũ.

## Danh sách Task

1. **Task 1 — Khởi tạo dự án (`chore(hw1)`)**
   - Khởi tạo `HW/HW1/frontend` (React 19 + Vite + TypeScript strict + `createRoot` + `zod` + `firebase` v10+ modular SDK + `pusher-js`).
   - Khởi tạo `HW/HW1/backend` (Express 5 + TypeScript strict + Mongoose 8 + `zod` + `firebase-admin` + `cloudinary` + `pusher`).
   - Cấu hình `.env.example` (MongoDB local `mongodb://127.0.0.1:27017/lab06_hw1`), `.gitignore` (ignore `.env`) và `TASK_DECOMPOSITION.md`.

2. **Task 2 — Backend Data Model & Seed (`lab06_hw1`)**
   - Định nghĩa Mongoose 8 `Post` schema với `timestamps: true` và index `{ createdAt: -1 }`.
   - Định nghĩa Zod schemas validate payload đầu vào.
   - Tạo seed script idempotent (chạy nhiều lần không trùng lặp, chỉ thao tác trên `lab06_hw1`).

3. **Task 3 — Auth Middleware & Signed Direct Upload Route**
   - Triển khai middleware `verifyFirebaseToken` (Firebase Bearer Token, trả HTTP `401` khi thiếu/sai token).
   - Triển khai `POST /api/v2/media/sign` (và contract `/sign-cloudinary`) ký Cloudinary upload với `ttl: 3600`.
   - Triển khai API tạo/đọc/xác minh bài đăng (`Post`) có bảo vệ auth và phát sự kiện delta-sync qua Pusher.

4. **Task 4 — Frontend Auth, Evidence Feed & Stories Carousel**
   - Tích hợp Firebase v10+ modular SDK authentication phía client.
   - Xây dựng `EvidencePostCard` đạt WCAG 2.2 AA (`<article>`, `<button>`, `aria-pressed`, `loading="lazy"`, key `_id` ổn định, zero console warnings).
   - Xây dựng Incident Stories carousel và newsfeed validate dữ liệu bằng Zod.

5. **Task 5 — Native FormData Upload & Real-Time Pusher Sync**
   - Triển khai luồng ký URL + upload trực tiếp bằng `FormData` có thanh tiến trình real-time và optimistic updates.
   - Triển khai Pusher delta-sync subscription có automatic cleanup và chống trùng lặp bài đăng theo `_id`.

6. **Task 6 — Kiểm thử, Tài liệu & AI Failure Audit**
   - Kiểm tra TypeScript strict, build, test API/UI và tiêu chí WCAG 2.2 AA.
   - Hoàn thiện `HW/HW1/README.md` và `HW/HW1/AI_FAILURE_AUDIT.md`.
