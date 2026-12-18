# AI Failure Audit — EX1 (EX 1.1, EX 1.2 & Sprint 2)

## 1. Audit Summary

- **Scope:** Full-stack Signed Direct Media Upload pipeline in `EX/EX1` (`EX/EX1/backend` with Express 5 + Mongoose 8 + TypeScript strict; `EX/EX1/frontend` with React 19 + Vite + TypeScript strict).
- **Detected AI Code Failures:** **0**
- **Integrity Note:** Legacy issues described in the Lab 6 slides (e.g., `gridfs-stream`, `multer-gridfs-storage`, Mongoose 5 error-first callbacks, `useNewUrlParser`/`useUnifiedTopology`, `multer < 2.3.0` / `GHSA-qvfw-j98x-7q72`, missing magic-bytes checks, or client-side secret leaks) are **not** counted as AI failures because they originated from the legacy specification rather than AI code-generation errors. No defects were fabricated, injected, or falsified.

---

## 2. Compliance Checklist Audit

| Check Area | Target Requirement | Audited Files | Status |
| --- | --- | --- | --- |
| No Legacy GridFS | Zero `gridfs-stream` or `multer-gridfs-storage`; direct presigned R2/Cloudinary upload | `backend/package.json`, `backend/src/services/mediaSigner.ts` | **PASS** |
| Mongoose 8 Hygiene | Zero Mongoose 5 callbacks; zero `useNewUrlParser`/`useUnifiedTopology`; strict `Post` schema with `timestamps: true` and `.sort({ createdAt: -1 })` index | `backend/src/config/db.ts`, `backend/src/models/Post.ts` | **PASS** |
| Multer Vulnerability Patch | `multer >= 2.3.0` (`^2.3.0` installed) with `memoryStorage()` and `limits.fileSize <= 5MB` | `backend/package.json`, `backend/src/routes/media.ts` | **PASS** |
| Magic Bytes & Size Validation | Zod validation (`image/jpeg`, `image/png`, `image/webp`, `<= 5MB` → HTTP `400`); binary header check rejecting disguised executables | `backend/src/utils/magicBytes.ts`, `backend/src/routes/media.ts`, `frontend/src/components/ImageUpload.tsx` | **PASS** |
| Zero Client Bundle Secret Leaks | All storage and Firebase Admin secrets isolated to `EX/EX1/backend/.env`; zero matches in built `EX/EX1/frontend/dist/assets/*.js` | `backend/.env.example`, `frontend/.env.example`, `frontend/dist/assets/*.js` | **PASS** |
| Express 5 Error Handling & Auth | Native `async/await` routes forwarding rejections to 4-arg `errorHandler` (including `MulterError -> 400`); `verifyFirebaseToken` returns HTTP `401` on missing/invalid Bearer token | `backend/src/middleware/verifyFirebaseToken.ts`, `backend/src/middleware/errorHandler.ts`, `backend/src/routes/posts.ts`, `backend/src/routes/media.ts` | **PASS** |

---

## 3. AI Failure Log (3-Standard Evaluation)

### Hallucination Tracking
- **Status:** No AI hallucinations or code-generation defects were detected during the implementation of `EX/EX1`.
- **Evidence:**
  - All backend and frontend TypeScript strict checks (`tsc --noEmit`) and production builds (`tsc`, `vite build`) succeeded on the first pass with 0 errors.
  - All external SDK APIs (`express@^5.3.0`, `mongoose@^8.24.15`, `multer@^2.3.0`, `zod@^4.6.7`, `firebase-admin@^14.7.0`, `@aws-sdk/client-s3`, `@aws-sdk/s3-request-presigner`, `react@^19.3.1`, `firebase@^13.5.1`) matched their actual type definitions and runtime signatures without deprecated calls.

### Engineering Analysis
- **Status:** No Code Contract violations occurred in `EX/EX1`.
- **Preventive Controls Applied:**
  - Kept `PRESIGN_EXPIRES_IN_SECONDS = 300` (`<= 300s`) and bound both `ContentType` and `ContentLength` in `PutObjectCommand` for R2 presigned URLs.
  - Enforced server-side object key generation (`evidence/${authorUid}/${crypto.randomUUID()}.${ext}`) to prevent path traversal from untrusted client filenames.
  - Added `AbortController` cleanup on unmount in `EX/EX1/frontend/src/components/ImageUpload.tsx` and `App.tsx` to prevent memory leaks and state updates after unmount.

### Verified Manual Fix
- **Status:** Not applicable — no AI-introduced bugs required manual remediation.
- **Verification Commands Executed:**
  1. `npm --prefix EX\EX1\backend run typecheck` and `npm --prefix EX\EX1\backend run build` → **Exit code 0**.
  2. `npm --prefix EX\EX1\frontend run typecheck` and `npm --prefix EX\EX1\frontend run build` → **Exit code 0**.
  3. Runtime HTTP & schema verification:
     - `POST /api/v2/media/sign` without Bearer token → **HTTP 401**.
     - `POST /api/v2/posts` without Bearer token → **HTTP 401**.
     - `mediaSignSchema.safeParse` rejected `6MB` (`> 5MB`) and `image/gif`, accepted `image/webp` (`1024B`).
     - `detectImageMimeFromMagicBytes` accepted valid PNG header and rejected PE executable (`MZ`) bytes.
  4. Bundle secret scan on `EX/EX1/frontend/dist/assets/*.js` → **0 matches** for `R2_SECRET_ACCESS_KEY`, `R2_ACCESS_KEY_ID`, `CLOUDINARY_API_SECRET`, `FIREBASE_PRIVATE_KEY`, `r2.cloudflarestorage.com`.
