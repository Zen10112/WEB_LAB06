# AI Failure Audit — HW1 (`#JusticeForHimassTanVuu` Media Social Platform)

This audit records actual AI-induced defects observed during the implementation of `HW/HW1` and reports the verification status of every HW1 acceptance criterion. No synthetic or fabricated defects are included.

## Summary of Recorded AI Failures
- **Actual AI failures observed:** 1
- **Audit checklist violations found after verification:** 0

---

## Incident 1: Unscoped TypeScript `typeRoots` Causing `TS6053` Parent Directory Leakage

### 1. Hallucination Tracking
- **AI Assumption / Defective Output:** When scaffolding `HW/HW1/frontend/tsconfig.json` and `HW/HW1/backend/tsconfig.json`, the AI assumed `tsc --noEmit` would resolve ambient `@types/*` packages solely from each sub-project's local `node_modules/@types` directory without explicitly setting `typeRoots`.
- **Initial Defective Code (`HW/HW1/frontend/tsconfig.json`):**
  ```json
  {
    "compilerOptions": {
      "skipLibCheck": true,
      "moduleResolution": "bundler",
      "strict": true
    }
  }
  ```
- **Observed Evidence (`npm.cmd run --prefix HW\HW1\frontend typecheck`):**
  ```text
  error TS6053: File 'C:/Users/PC/node_modules/@types/webidl-conversions/index.d.ts' not found.
    The file is in the program because:
      Entry point for implicit type library 'webidl-conversions'
  error TS6053: File 'C:/Users/PC/node_modules/@types/whatwg-url/index.d.ts' not found.
    The file is in the program because:
      Entry point for implicit type library 'whatwg-url'
  ```

### 2. Engineering Analysis
- **Root Cause:** By default, TypeScript walks upward through ancestor directories to discover `node_modules/@types`. Because a broken/partial `@types` directory existed in an ancestor folder (`C:/Users/PC/node_modules/@types`), `tsc` attempted to load missing declaration files from outside the `WEB-LAB06` workspace.
- **Contract / Rule Impact:** Violates standalone project isolation for `HW/HW1` and breaks the TypeScript strict build gate (`tsc --noEmit`).

### 3. Verified Manual Fix
- **Fix Applied:** Explicitly scoped `typeRoots` to the local `node_modules/@types` in both `HW/HW1/frontend/tsconfig.json` and `HW/HW1/backend/tsconfig.json`:
  ```json
  "skipLibCheck": true,
  "typeRoots": ["./node_modules/@types"],
  ```
- **Verification Commands & Actual Results:**
  - `npm.cmd run --prefix HW\HW1\frontend typecheck` → exit code `0` (`tsc --noEmit` passed).
  - `npm.cmd run --prefix HW\HW1\frontend build` → exit code `0` (`vite build` succeeded).
  - `npm.cmd run --prefix HW\HW1\backend typecheck` → exit code `0` (`tsc --noEmit` passed).
  - `npm.cmd run --prefix HW\HW1\backend build` → exit code `0` (`tsc` passed).

---

## HW1 Contract & Security Audit Checklist

All required HW1 areas were inspected directly against the codebase (`HW/HW1/frontend` and `HW/HW1/backend`):

| Audit Check | Status | Verification Evidence |
| --- | --- | --- |
| Legacy `ReactDOM.render` | **No AI failure detected** | `HW/HW1/frontend/src/main.tsx` uses React 19 `createRoot` from `react-dom/client`; `Select-String` found 0 occurrences of `ReactDOM.render`. |
| Legacy GridFS / dead `*.herokuapp.com` endpoints | **No AI failure detected** | Zero GridFS packages or imports in `HW/HW1`. Both `HW/HW1/backend/src/schemas/hw1.ts` and `HW/HW1/frontend/src/schemas/feed.ts` reject `*.herokuapp.com` via Zod; verified by `backend.test.ts` (HTTP `400`). |
| Missing HTTP `401` Bearer token guard | **No AI failure detected** | All mutation routes (`POST /api/v2/posts`, `POST /api/v2/media/sign`, `POST /sign-cloudinary`) are guarded by `verifyFirebaseToken` in `HW/HW1/backend/src/middleware/auth.ts`. Verified by `backend.test.ts` returning HTTP `401` for missing and invalid tokens. |
| Exposed Cloudinary / R2 / Firebase / Pusher secrets on client | **No AI failure detected** | `Select-String` across `HW/HW1/frontend/src` returned 0 matches for `CLOUDINARY_API_SECRET`, `FIREBASE_PRIVATE_KEY`, `PUSHER_SECRET`, and `BEGIN PRIVATE KEY`. Signed upload responses omit `apiSecret` (verified in `backend.test.ts`). |
| Missing stable `_id` React keys | **No AI failure detected** | `HW/HW1/frontend/src/App.tsx` renders `<EvidencePostCard key={post._id} post={post} />` and `HW/HW1/frontend/src/components/StoriesCarousel.tsx` renders `key={story._id}`. |
| Frontend console warnings / debug logs | **No AI failure detected** | `Select-String` across `HW/HW1/frontend/src` returned 0 `console.*` calls; `EvidencePostCard.tsx` uses semantic `<article>`, `<time>`, `<img loading="lazy">`, and `<button type="button" aria-pressed={verified}>`. |
| Missing Pusher subscription cleanup | **No AI failure detected** | `HW/HW1/frontend/src/lib/pusher.ts` returns a cleanup callback invoking `channel.unbind`, `pusher.unsubscribe`, and `pusher.disconnect`, executed on unmount in `HW/HW1/frontend/src/App.tsx`. |

### Automated Test Summary
- `npm.cmd run --prefix HW\HW1\backend test`: **4/4 tests passed** (`Post` schema index/timestamps, HTTP `401` Bearer guard, Cloudinary signed params with `ttl: 3600` & Zod validation, `*.herokuapp.com` rejection).
