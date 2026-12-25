# HW1 — `#JusticeForHimassTanVuu` Media Social Platform

Full-stack media evidence social platform built with **React 19 + Vite + TypeScript strict** (`HW/HW1/frontend`) and **Express 5 + Mongoose 8 + TypeScript strict** (`HW/HW1/backend`).

## Kiến trúc & Điểm chính
- **Frontend (`HW/HW1/frontend`)**:
  - React 19 (`createRoot`), TypeScript strict, Zod validation cho mọi input & payload.
  - Incident Stories carousel và `EvidencePostCard` đạt WCAG 2.2 AA (`<article>`, `<time>`, `<img loading="lazy">`, semantic `<button aria-pressed>`, stable `_id` keys).
  - Direct upload dùng native `FormData` + progress bar real-time + optimistic update (có rollback khi lỗi).
  - Pusher delta-sync (`evidence-feed` / `post:created`) chống trùng lặp theo `_id` và cleanup khi unmount.
- **Backend (`HW/HW1/backend`)**:
  - MongoDB local database `lab06_hw1`, Mongoose 8 `Post` schema với `timestamps: true` và index `{ createdAt: -1 }`.
  - Firebase v10+ Bearer Token guard (`verifyFirebaseToken`, trả HTTP `401` khi thiếu/sai token).
  - Signed direct media upload (`POST /api/v2/media/sign` và `POST /sign-cloudinary`) dùng Cloudinary signed params với `ttl: 3600`.
  - Không dùng GridFS và chặn URL `*.herokuapp.com`.

## Cấu hình `.env`
1. Đảm bảo MongoDB Community Server đang chạy cục bộ tại `mongodb://127.0.0.1:27017/`.
2. Sao chép file mẫu và điền giá trị thực (không commit `.env`):
   - `HW/HW1/backend/.env.example` → `HW/HW1/backend/.env`
     - `MONGODB_URI=mongodb://127.0.0.1:27017/lab06_hw1`
     - `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
     - `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`
     - `PUSHER_APP_ID`, `PUSHER_KEY`, `PUSHER_SECRET`, `PUSHER_CLUSTER`
   - `HW/HW1/frontend/.env.example` → `HW/HW1/frontend/.env`
     - `VITE_API_BASE_URL=http://127.0.0.1:5000`
     - `VITE_FIREBASE_*` (Web SDK config, **không** đặt private key hay API secret ở frontend)
     - `VITE_PUSHER_KEY`, `VITE_PUSHER_CLUSTER`

## Chạy dự án
### Backend
```bash
cd HW/HW1/backend
npm install
npm run dev
```
Kiểm tra build & test:
```bash
npm run typecheck
npm run build
npm test
```

### Frontend
```bash
cd HW/HW1/frontend
npm install
npm run dev
```
Kiểm tra build:
```bash
npm run typecheck
npm run build
```
