# EX1 — Signed Direct Media Upload Pipeline (EX 1.1, EX 1.2 & Sprint 2)

Ứng dụng full-stack độc lập thay thế GridFS bằng kiến trúc **Signed Direct Upload** (Express 5 + Mongoose 8 + MongoDB Local `lab06_ex1` ở `backend`; React 19 + Vite + TypeScript ở `frontend`).

## 1. Cấu hình môi trường (`.env`)

### Backend (`EX/EX1/backend/.env`)
Sao chép từ `EX/EX1/backend/.env.example`:
- **MongoDB Local:** `MONGODB_URI=mongodb://127.0.0.1:27017/lab06_ex1`
- **Firebase Admin SDK:** `FIREBASE_PROJECT_ID`, `FIREBASE_CLIENT_EMAIL`, `FIREBASE_PRIVATE_KEY`
- **Storage Provider (`STORAGE_PROVIDER=r2` hoặc `cloudinary`):**
  - Cloudflare R2: `R2_ACCOUNT_ID`, `R2_ACCESS_KEY_ID`, `R2_SECRET_ACCESS_KEY`, `R2_BUCKET_NAME`, `R2_PUBLIC_BASE_URL`
  - Cloudinary: `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`

> Toàn bộ storage secrets chỉ nằm ở `EX/EX1/backend/.env`, tuyệt đối không đặt vào biến `VITE_*`.

### Frontend (`EX/EX1/frontend/.env`)
Sao chép từ `EX/EX1/frontend/.env.example`:
- `VITE_API_BASE_URL=http://localhost:5001`
- `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_APP_ID`

## 2. Cài đặt & chạy

### Backend
```bash
cd EX/EX1/backend
npm install
npm run dev
```

### Frontend
```bash
cd EX/EX1/frontend
npm install
npm run dev
```

## 3. Kiểm tra TypeScript & Build
```bash
npm --prefix EX/EX1/backend run typecheck
npm --prefix EX/EX1/backend run build
npm --prefix EX/EX1/frontend run typecheck
npm --prefix EX/EX1/frontend run build
```

## 4. API Endpoints chính
- `POST /api/v2/media/sign` — Yêu cầu Firebase Bearer Token (`401`), validate Zod (`image/jpeg`, `image/png`, `image/webp`, `<= 5MB` → `400`), trả presigned URL / signed params có `expiresIn <= 300s`.
- `POST /api/v2/media/avatar` — Proxy memory upload nhỏ bằng `multer >= 2.3.0` (`limits.fileSize <= 5MB`) kèm kiểm tra binary magic bytes.
- `GET /api/v2/posts` & `POST /api/v2/posts` — Lưu và truy vấn metadata + CDN URL trong MongoDB (`lab06_ex1`).
